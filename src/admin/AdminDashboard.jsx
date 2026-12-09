import React, { useState, useEffect } from 'react';
import {
  Upload,
  LogOut,
  Film,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Globe,
  Save,
  Plus,
  Trash2,
  SlidersHorizontal,
  BookOpen,
  ExternalLink,
  MoveHorizontal,
  X,
  Zap,
  LayoutTemplate,
} from 'lucide-react';
import { INITIAL_FILMS, FILM_CATEGORIES, ALBUM_DESIGNS } from '../data/studioData';
import SiteContentEditor from './SiteContentEditor';

const DEFAULT_CATEGORIES = FILM_CATEGORIES.filter((c) => c !== 'All');

const FALLBACK_SLOTS = INITIAL_FILMS.map((f) => ({
  slotKey: f.slotKey,
  title: f.title,
  category: f.category,
  location: f.location,
  duration: f.duration,
  year: f.year,
  tagline: f.tagline,
  videoUrl: f.videoUrl,
  thumbnailUrl: f.thumbnail,
}));

function formatEmbedUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();

  const watchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=)([^&]+)/);
  if (watchMatch?.[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}?autoplay=1`;
  }

  const shortMatch = trimmed.match(/(?:youtu\.be\/)([^?&]+)/);
  if (shortMatch?.[1]) {
    return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=1`;
  }

  const driveMatch = trimmed.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  return trimmed;
}

// Automatically downscale oversized images (>2.5MB) client-side so Vercel's 4.5MB limit is never hit
async function prepareImageForUpload(file) {
  if (file.size <= 2.5 * 1024 * 1024) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.88
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('videos');
  const [instantLive, setInstantLive] = useState(true);
  const [draftSlots, setDraftSlots] = useState(FALLBACK_SLOTS);
  const [draftCategories, setDraftCategories] = useState(DEFAULT_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [draftAlbums, setDraftAlbums] = useState(ALBUM_DESIGNS);
  const [draftSettings, setDraftSettings] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [transformation, setTransformation] = useState({
    rawImageUrl: '/assets/frames/frame-072.webp',
    gradedImageUrl: '/assets/frames/frame-072.webp',
    rawLabel: 'RAW LOG ORIGINAL',
    gradedLabel: 'FINAL FILMIC GRADE',
    caption: '24.00 FPS · 10-BIT 4:2:2',
  });
  const [previewSplit, setPreviewSplit] = useState(50);

  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const [publishedAt, setPublishedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  const [uploadingState, setUploadingState] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [savingSlot, setSavingSlot] = useState(null);
  const [deletingSlot, setDeletingSlot] = useState(null);
  const [addingVideo, setAddingVideo] = useState(false);
  const [addingAlbum, setAddingAlbum] = useState(false);
  const [deletingAlbumIdx, setDeletingAlbumIdx] = useState(null);
  const [savingTransformation, setSavingTransformation] = useState(false);
  const [savingAlbumIdx, setSavingAlbumIdx] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/videos?mode=admin', { credentials: 'include' });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.draftSlots) && data.draftSlots.length > 0) {
          setDraftSlots(data.draftSlots);
        }
        if (Array.isArray(data.draftCategories)) {
          setDraftCategories(data.draftCategories);
        }
        if (data.draftTransformation) {
          setTransformation(data.draftTransformation);
        }
        if (Array.isArray(data.draftAlbums)) {
          setDraftAlbums(data.draftAlbums);
        }
        if (data.draftSettings) {
          setDraftSettings(data.draftSettings);
        }
        setHasUnpublishedChanges(!!data.hasUnpublishedChanges);
        setPublishedAt(data.publishedAt || null);
      }
    } catch {
      showToast('error', 'Failed to load studio data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    onLogout();
  };

  const publishNowIfInstant = async (successMsg) => {
    if (!instantLive) {
      setHasUnpublishedChanges(true);
      showToast('success', `${successMsg} (Saved to draft)`);
      return;
    }
    try {
      const pubRes = await fetch('/api/publish', { method: 'POST', credentials: 'include' });
      if (pubRes.ok) {
        const pubData = await pubRes.json();
        setHasUnpublishedChanges(false);
        setPublishedAt(pubData.publishedAt);
        showToast('success', `${successMsg} Live on website now!`);
      } else {
        setHasUnpublishedChanges(true);
        showToast('success', `${successMsg} (Click Publish to go live)`);
      }
    } catch {
      setHasUnpublishedChanges(true);
      showToast('success', `${successMsg} (Saved to draft)`);
    }
  };

  const handleSaveCategories = async (nextCategories) => {
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-categories', categories: nextCategories }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setDraftCategories(data.categories);
        await publishNowIfInstant('Categories updated.');
      } else {
        showToast('error', data.error || 'Failed to update categories.');
      }
    } catch {
      showToast('error', 'Network error updating categories.');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed || trimmed.toLowerCase() === 'all') return;
    if (draftCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      showToast('error', 'Category already exists.');
      return;
    }
    setNewCategoryName('');
    await handleSaveCategories([...draftCategories, trimmed]);
  };

  const handleRemoveCategory = async (catToRemove) => {
    if (draftCategories.length <= 1) {
      showToast('error', 'At least one category must remain.');
      return;
    }
    await handleSaveCategories(draftCategories.filter((c) => c !== catToRemove));
  };

  const handleSaveSiteSettings = async () => {
    if (!draftSettings) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-settings', settings: draftSettings }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.settings) setDraftSettings(data.settings);
        await publishNowIfInstant('Site content saved.');
      } else {
        showToast('error', data.error || 'Failed to save site content.');
      }
    } catch {
      showToast('error', 'Network error saving site content.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePublishToLive = async () => {
    setPublishing(true);
    try {
      const res = await fetch('/api/publish', { method: 'POST', credentials: 'include' });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setHasUnpublishedChanges(false);
        setPublishedAt(data.publishedAt);
        showToast('success', 'All changes published to the live website.');
      } else {
        showToast('error', data.error || 'Failed to publish changes.');
      }
    } catch {
      showToast('error', 'Network error while publishing.');
    } finally {
      setPublishing(false);
    }
  };

  const handleSlotChange = (slotKey, field, value) => {
    setDraftSlots((prev) =>
      prev.map((slot) => (slot.slotKey === slotKey ? { ...slot, [field]: value } : slot))
    );
  };

  const handleSaveSlot = async (slotKey) => {
    const slot = draftSlots.find((s) => s.slotKey === slotKey);
    if (!slot) return;

    const formattedVideoUrl = formatEmbedUrl(slot.videoUrl || '');
    if (formattedVideoUrl !== slot.videoUrl) {
      handleSlotChange(slotKey, 'videoUrl', formattedVideoUrl);
    }

    setSavingSlot(slotKey);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotKey: slot.slotKey,
          title: slot.title,
          category: slot.category,
          location: slot.location,
          duration: slot.duration,
          year: slot.year,
          tagline: slot.tagline,
          videoUrl: formattedVideoUrl,
          thumbnailUrl: slot.thumbnailUrl,
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        await publishNowIfInstant(`"${slot.title || slot.slotKey}" saved.`);
      } else {
        showToast('error', data.error || 'Failed to save video slot.');
      }
    } catch {
      showToast('error', 'Network error saving video slot.');
    } finally {
      setSavingSlot(null);
    }
  };

  const handleAddVideoSlot = async () => {
    setAddingVideo(true);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add' }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success && data.slot) {
        setDraftSlots((prev) => [...prev, data.slot]);
        await publishNowIfInstant(`Added ${data.slot.slotKey}.`);
      } else {
        showToast('error', data.error || 'Failed to add video slot.');
      }
    } catch {
      showToast('error', 'Network error adding video slot.');
    } finally {
      setAddingVideo(false);
    }
  };

  const handleDeleteVideoSlot = async (slotKey) => {
    if (draftSlots.length <= 1) {
      showToast('error', 'At least one video slot must remain.');
      return;
    }
    setDeletingSlot(slotKey);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', slotKey }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.slots)) {
        setDraftSlots(data.slots);
        await publishNowIfInstant('Video slot removed.');
      } else {
        showToast('error', data.error || 'Failed to remove video slot.');
      }
    } catch {
      showToast('error', 'Network error removing video slot.');
    } finally {
      setDeletingSlot(null);
    }
  };

  const handleSaveTransformation = async () => {
    setSavingTransformation(true);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-transformation', ...transformation }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.transformation) setTransformation(data.transformation);
        await publishNowIfInstant('Before & After updated.');
      } else {
        showToast('error', data.error || 'Failed to save Before & After.');
      }
    } catch {
      showToast('error', 'Network error saving Before & After.');
    } finally {
      setSavingTransformation(false);
    }
  };

  const handleAddAlbumSection = async () => {
    setAddingAlbum(true);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add-album' }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success && data.album) {
        setDraftAlbums((prev) => [...prev, data.album]);
        await publishNowIfInstant(`Added "${data.album.title}".`);
      } else {
        showToast('error', data.error || 'Failed to add album section.');
      }
    } catch {
      showToast('error', 'Network error adding album section.');
    } finally {
      setAddingAlbum(false);
    }
  };

  const handleDeleteAlbumSection = async (albumIndex) => {
    setDeletingAlbumIdx(albumIndex);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-album', albumIndex }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.albums)) {
        setDraftAlbums(data.albums);
        await publishNowIfInstant('Album section removed.');
      } else {
        showToast('error', data.error || 'Failed to delete album section.');
      }
    } catch {
      showToast('error', 'Network error deleting album section.');
    } finally {
      setDeletingAlbumIdx(null);
    }
  };

  const handleSaveAlbum = async (albumIndex) => {
    const album = draftAlbums[albumIndex];
    if (!album) return;
    setSavingAlbumIdx(albumIndex);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-album',
          albumIndex,
          title: album.title,
          subtitle: album.subtitle,
          description: album.description,
          spreads: album.spreads,
        }),
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        await publishNowIfInstant(`"${album.title}" saved.`);
      } else {
        showToast('error', data.error || 'Failed to save album.');
      }
    } catch {
      showToast('error', 'Network error saving album.');
    } finally {
      setSavingAlbumIdx(null);
    }
  };

  const handleUpload = async (slotKey, rawFile, targetType = 'thumbnail') => {
    if (!rawFile) return;

    const ext = rawFile.name.slice(rawFile.name.lastIndexOf('.')).toLowerCase();

    if (targetType === 'thumbnail') {
      if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        showToast('error', 'Only .jpg, .jpeg, .png, and .webp images are accepted.');
        return;
      }
    } else {
      if (!['.mp4', '.webm', '.mov'].includes(ext)) {
        showToast('error', 'Only .mp4, .webm, and .mov videos are accepted.');
        return;
      }
      if (rawFile.size > 4.2 * 1024 * 1024) {
        showToast(
          'error',
          'Direct video upload is capped at 4MB on Vercel. Paste a Google Drive or YouTube link instead.'
        );
        return;
      }
    }

    setUploadingState({ slotKey, targetType });
    setUploadProgress(0);

    const fileToUpload =
      targetType === 'thumbnail' ? await prepareImageForUpload(rawFile) : rawFile;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.withCredentials = true;
    xhr.setRequestHeader('x-slot-key', slotKey);
    xhr.setRequestHeader('x-target-type', targetType);
    xhr.setRequestHeader('x-filename', fileToUpload.name);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = async () => {
      setUploadingState(null);
      setUploadProgress(0);
      if (xhr.status === 401) {
        onLogout();
        return;
      }
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status === 200 && res.success) {
          if (slotKey === 'editor-portrait') {
            if (res.slot?.editorImageUrl) {
              setDraftSettings((prev) =>
                prev ? { ...prev, editorImageUrl: res.slot.editorImageUrl } : prev
              );
            }
          } else if (slotKey === 'transformation-raw' || slotKey === 'transformation-graded') {
            if (res.slot) setTransformation(res.slot);
          } else if (slotKey.startsWith('album-') && res.slot?.album) {
            setDraftAlbums((prev) =>
              prev.map((a, idx) => (idx === res.slot.albumIndex ? res.slot.album : a))
            );
          } else if (res.slot) {
            setDraftSlots((prev) =>
              prev.map((s) => (s.slotKey === slotKey ? { ...s, ...res.slot } : s))
            );
          }
          await publishNowIfInstant('Photo uploaded.');
        } else {
          showToast('error', res.error || 'Upload failed.');
        }
      } catch {
        showToast('error', 'Server error during upload.');
      }
    };

    xhr.onerror = () => {
      setUploadingState(null);
      setUploadProgress(0);
      showToast('error', 'Network error during upload.');
    };

    xhr.send(fileToUpload);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F0E8] pb-24">
      {/* Top Sticky Studio Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-[rgba(244,240,232,0.08)] px-6 md:px-10 py-4">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/images/brand-logo.png"
              alt="Digital Dream Creation logo"
              className="w-9 h-9 rounded-full object-cover border border-[rgba(217,179,108,0.4)] bg-[#F4F0E8] shrink-0"
            />
            <div>
              <h1 className="font-display text-xl sm:text-2xl text-[#F4F0E8]">
                Digital Dream Creation · Studio CMS
              </h1>
              <p className="font-mono-code text-[11px] text-[#898782]">
                {publishedAt
                  ? `Last published: ${new Date(publishedAt).toLocaleString()}`
                  : 'Manage portfolio films, Before & After grades, and album spreads'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setInstantLive((prev) => !prev)}
              className={`px-3.5 py-2 rounded-lg border font-mono-code text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                instantLive
                  ? 'bg-[#D9B36C]/15 border-[#D9B36C]/50 text-[#D9B36C]'
                  : 'bg-[#111113] border-[rgba(244,240,232,0.14)] text-[#898782]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Instant Live: {instantLive ? 'ON' : 'OFF'}</span>
            </button>

            {hasUnpublishedChanges ? (
              <span className="px-3.5 py-2 rounded-lg bg-[#D9B36C]/15 border border-[#D9B36C]/40 text-[#D9B36C] font-mono-code text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9B36C]" />
                <span>Draft changes pending</span>
              </span>
            ) : (
              <span className="px-3.5 py-2 rounded-lg bg-emerald-950/50 border border-emerald-500/35 text-emerald-300 font-mono-code text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Live site up to date</span>
              </span>
            )}

            <button
              type="button"
              onClick={handlePublishToLive}
              disabled={publishing}
              className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] font-semibold text-xs cursor-pointer disabled:opacity-50"
            >
              <Globe className="w-4 h-4" strokeWidth={1.5} />
              <span>{publishing ? 'Publishing...' : 'Publish to live site'}</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cinema inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[rgba(244,240,232,0.14)] text-xs text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C]"
            >
              <span>View site</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-cinema inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[rgba(244,240,232,0.14)] text-xs text-[#898782] hover:border-red-500/50 hover:text-red-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl border shadow-2xl flex items-center gap-3 text-xs max-w-md ${
            toast.type === 'success'
              ? 'bg-[#111113] border-emerald-500/50 text-emerald-200'
              : 'bg-[#111113] border-red-500/50 text-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" strokeWidth={1.5} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-8 space-y-8">
        {/* Section Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(244,240,232,0.09)] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'videos', label: `Screening Room (${draftSlots.length})`, icon: Film },
              { id: 'transformation', label: 'Before & After Grade', icon: SlidersHorizontal },
              { id: 'albums', label: `Album Designs (${draftAlbums.length})`, icon: BookOpen },
              { id: 'site', label: 'Site & Content', icon: LayoutTemplate },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#D9B36C] text-[#0A0A0B] border-[#D9B36C] font-semibold'
                      : 'bg-[#111113] text-[#898782] border-[rgba(244,240,232,0.1)] hover:text-[#F4F0E8]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'videos' && (
            <button
              type="button"
              onClick={handleAddVideoSlot}
              disabled={addingVideo}
              className="btn-cinema inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>{addingVideo ? 'Adding...' : 'Add new video'}</span>
            </button>
          )}

          {activeTab === 'albums' && (
            <button
              type="button"
              onClick={handleAddAlbumSection}
              disabled={addingAlbum}
              className="btn-cinema inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>{addingAlbum ? 'Adding...' : 'Add album section'}</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-24 text-center font-mono-code text-xs text-[#898782]">
            <RefreshCw className="w-5 h-5 text-[#D9B36C] animate-spin mx-auto mb-3" />
            <span>Loading studio data...</span>
          </div>
        ) : (
          <>
            {/* TAB 1: SCREENING ROOM VIDEOS + CATEGORIES */}
            {activeTab === 'videos' && (
              <div className="space-y-8">
                {/* Category Manager */}
                <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-mono-code text-xs text-[#D9B36C]">
                        Portfolio categories
                      </p>
                      <p className="text-xs text-[#898782]">
                        Add or remove filter categories shown on the Screening Room section.
                      </p>
                    </div>
                    <form onSubmit={handleAddCategory} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="New category name..."
                        className="px-3.5 py-2 rounded-lg bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                      />
                      <button
                        type="submit"
                        className="btn-cinema inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Add</span>
                      </button>
                    </form>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {draftCategories.map((cat) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8]"
                      >
                        <span>{cat}</span>
                        {draftCategories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveCategory(cat)}
                            aria-label={`Remove category ${cat}`}
                            className="text-[#898782] hover:text-red-400 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {draftSlots.map((slot, idx) => {
                  const isUploadingThumb =
                    uploadingState?.slotKey === slot.slotKey &&
                    uploadingState?.targetType === 'thumbnail';
                  const isSaving = savingSlot === slot.slotKey;
                  const isDeleting = deletingSlot === slot.slotKey;

                  return (
                    <div
                      key={slot.slotKey}
                      className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-6"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(244,240,232,0.08)]">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-lg bg-[#0A0A0B] border border-[rgba(217,179,108,0.35)] font-mono-code text-xs text-[#D9B36C] flex items-center justify-center">
                            0{idx + 1}
                          </span>
                          <div>
                            <p className="font-mono-code text-[11px] text-[#D9B36C]">
                              {slot.category} · {slot.slotKey}
                            </p>
                            <h2 className="font-display text-2xl text-[#F4F0E8]">
                              {slot.title || 'Untitled Film'}
                            </h2>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleSaveSlot(slot.slotKey)}
                            disabled={isSaving}
                            className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>{isSaving ? 'Saving...' : 'Save changes'}</span>
                          </button>

                          {draftSlots.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteVideoSlot(slot.slotKey)}
                              disabled={isDeleting}
                              aria-label={`Delete ${slot.title}`}
                              className="w-9 h-9 rounded-lg border border-[rgba(244,240,232,0.12)] text-[#898782] hover:border-red-500/50 hover:text-red-400 flex items-center justify-center cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Left: Cover Image Preview & Upload */}
                        <div className="lg:col-span-5 space-y-3">
                          <label className="block font-mono-code text-xs text-[#898782]">
                            Cover thumbnail
                          </label>
                          <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.1)]">
                            <img
                              src={slot.thumbnailUrl}
                              alt={slot.title}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {isUploadingThumb ? (
                            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#D9B36C]/40 space-y-2">
                              <div className="flex justify-between font-mono-code text-xs text-[#D9B36C]">
                                <span>Uploading image...</span>
                                <span>{uploadProgress}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-[#171717] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#D9B36C]"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[rgba(244,240,232,0.18)] hover:border-[#D9B36C] bg-[#0A0A0B] text-xs text-[#F4F0E8] cursor-pointer">
                              <Upload className="w-4 h-4 text-[#D9B36C]" strokeWidth={1.5} />
                              <span>Upload cover photo (.jpg, .png, .webp)</span>
                              <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleUpload(slot.slotKey, e.target.files[0], 'thumbnail');
                                  }
                                }}
                              />
                            </label>
                          )}

                          <input
                            type="text"
                            value={slot.thumbnailUrl || ''}
                            onChange={(e) =>
                              handleSlotChange(slot.slotKey, 'thumbnailUrl', e.target.value)
                            }
                            placeholder="Or paste cover image URL"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                          />
                        </div>

                        {/* Right: Metadata & Video Link */}
                        <div className="lg:col-span-7 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                                Film title
                              </label>
                              <input
                                type="text"
                                value={slot.title || ''}
                                onChange={(e) =>
                                  handleSlotChange(slot.slotKey, 'title', e.target.value)
                                }
                                placeholder="e.g. Rumela Wedding Trailer"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                              />
                            </div>

                            <div>
                              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                                Category (matches main website)
                              </label>
                              <select
                                value={slot.category || 'Weddings'}
                                onChange={(e) =>
                                  handleSlotChange(slot.slotKey, 'category', e.target.value)
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                              >
                                {draftCategories.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                                Location
                              </label>
                              <input
                                type="text"
                                value={slot.location || ''}
                                onChange={(e) =>
                                  handleSlotChange(slot.slotKey, 'location', e.target.value)
                                }
                                placeholder="Kolkata"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                              />
                            </div>

                            <div>
                              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                                Duration
                              </label>
                              <input
                                type="text"
                                value={slot.duration || ''}
                                onChange={(e) =>
                                  handleSlotChange(slot.slotKey, 'duration', e.target.value)
                                }
                                placeholder="04:20"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                              />
                            </div>

                            <div>
                              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                                Year
                              </label>
                              <input
                                type="text"
                                value={slot.year || ''}
                                onChange={(e) =>
                                  handleSlotChange(slot.slotKey, 'year', e.target.value)
                                }
                                placeholder="2024"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                              Video link (Google Drive, YouTube, or MP4)
                            </label>
                            <input
                              type="text"
                              value={slot.videoUrl || ''}
                              onChange={(e) =>
                                handleSlotChange(slot.slotKey, 'videoUrl', e.target.value)
                              }
                              placeholder="https://drive.google.com/file/d/.../view"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                            />
                          </div>

                          <div>
                            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                              Story description
                            </label>
                            <textarea
                              rows={2}
                              value={slot.tagline || ''}
                              onChange={(e) =>
                                handleSlotChange(slot.slotKey, 'tagline', e.target.value)
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C] resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: BEFORE & AFTER GRADE */}
            {activeTab === 'transformation' && (
              <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(244,240,232,0.08)]">
                  <div>
                    <p className="font-mono-code text-xs text-[#D9B36C]">
                      Transformation section
                    </p>
                    <h2 className="font-display text-3xl text-[#F4F0E8]">
                      Before &amp; After Colour Grade
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveTransformation}
                    disabled={savingTransformation}
                    className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" strokeWidth={1.5} />
                    <span>{savingTransformation ? 'Saving...' : 'Save Before & After'}</span>
                  </button>
                </div>

                {/* Live Interactive Split Preview */}
                <div className="space-y-2">
                  <p className="font-mono-code text-xs text-[#898782]">
                    Live split preview (drag slider)
                  </p>
                  <div className="relative aspect-[16/9] max-w-3xl overflow-hidden rounded-xl border border-[rgba(244,240,232,0.12)] bg-[#0A0A0B] select-none">
                    <img
                      src={transformation.gradedImageUrl}
                      alt="After graded frame"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - previewSplit}% 0 0)` }}
                    >
                      <img
                        src={transformation.rawImageUrl}
                        alt="Before raw log frame"
                        className={`w-full h-full object-cover ${
                          transformation.rawImageUrl === transformation.gradedImageUrl
                            ? 'grayscale-[55%] contrast-[0.68] brightness-[1.08]'
                            : ''
                        }`}
                      />
                    </div>
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0A0A0B]/85 border border-[rgba(244,240,232,0.14)] font-mono-code text-[11px] text-[#898782]">
                      {transformation.rawLabel}
                    </span>
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0A0A0B]/85 border border-[rgba(217,179,108,0.45)] font-mono-code text-[11px] text-[#D9B36C]">
                      {transformation.gradedLabel}
                    </span>
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 w-[2px] bg-[#D9B36C] pointer-events-none"
                      style={{ left: `${previewSplit}%` }}
                    >
                      <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0A0A0B] border border-[#D9B36C] flex items-center justify-center text-[#D9B36C]">
                        <MoveHorizontal className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={previewSplit}
                      onChange={(e) => setPreviewSplit(Number(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {[
                    {
                      key: 'transformation-raw',
                      label: 'Before photo (Raw Log)',
                      urlField: 'rawImageUrl',
                      badgeField: 'rawLabel',
                    },
                    {
                      key: 'transformation-graded',
                      label: 'After photo (Final Grade)',
                      urlField: 'gradedImageUrl',
                      badgeField: 'gradedLabel',
                    },
                  ].map((side) => {
                    const isUploading = uploadingState?.slotKey === side.key;
                    return (
                      <div key={side.key} className="space-y-3">
                        <label className="block font-mono-code text-xs text-[#D9B36C]">
                          {side.label}
                        </label>
                        {isUploading ? (
                          <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#D9B36C]/40 font-mono-code text-xs text-[#D9B36C]">
                            Uploading... {uploadProgress}%
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[rgba(244,240,232,0.18)] hover:border-[#D9B36C] bg-[#0A0A0B] text-xs text-[#F4F0E8] cursor-pointer">
                            <Upload className="w-4 h-4 text-[#D9B36C]" strokeWidth={1.5} />
                            <span>Upload {side.label} (.jpg, .png, .webp)</span>
                            <input
                              type="file"
                              accept=".jpg,.jpeg,.png,.webp"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleUpload(side.key, e.target.files[0], 'thumbnail');
                                }
                              }}
                            />
                          </label>
                        )}
                        <input
                          type="text"
                          value={transformation[side.urlField]}
                          onChange={(e) =>
                            setTransformation((prev) => ({
                              ...prev,
                              [side.urlField]: e.target.value,
                            }))
                          }
                          placeholder="Image URL"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                        />
                        <input
                          type="text"
                          value={transformation[side.badgeField]}
                          onChange={(e) =>
                            setTransformation((prev) => ({
                              ...prev,
                              [side.badgeField]: e.target.value,
                            }))
                          }
                          placeholder="Badge label"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                        />
                      </div>
                    );
                  })}
                </div>

                <div>
                  <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                    Technical caption
                  </label>
                  <input
                    type="text"
                    value={transformation.caption}
                    onChange={(e) =>
                      setTransformation((prev) => ({ ...prev, caption: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: ALBUM DESIGNS */}
            {activeTab === 'albums' && (
              <div className="space-y-8">
                {draftAlbums.length === 0 ? (
                  <div className="bg-[#111113] border border-dashed border-[rgba(244,240,232,0.16)] rounded-2xl p-12 text-center space-y-4">
                    <BookOpen className="w-8 h-8 text-[#D9B36C] mx-auto" strokeWidth={1.5} />
                    <div className="space-y-1">
                      <h2 className="font-display text-2xl text-[#F4F0E8]">
                        No album sections configured
                      </h2>
                      <p className="text-xs text-[#898782]">
                        The Album Designs section will be hidden on the live site until you add an album section.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddAlbumSection}
                      disabled={addingAlbum}
                      className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.5} />
                      <span>Add album section</span>
                    </button>
                  </div>
                ) : (
                  draftAlbums.map((album, albumIdx) => (
                    <div
                      key={album.id || albumIdx}
                      className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-6"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(244,240,232,0.08)]">
                        <div>
                          <p className="font-mono-code text-xs text-[#D9B36C]">
                            Album edition 0{albumIdx + 1} · {(album.spreads || []).length} spreads
                          </p>
                          <h2 className="font-display text-2xl text-[#F4F0E8]">{album.title}</h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleSaveAlbum(albumIdx)}
                            disabled={savingAlbumIdx === albumIdx}
                            className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <Save className="w-4 h-4" strokeWidth={1.5} />
                            <span>
                              {savingAlbumIdx === albumIdx ? 'Saving...' : 'Save album changes'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAlbumSection(albumIdx)}
                            disabled={deletingAlbumIdx === albumIdx}
                            aria-label={`Delete ${album.title}`}
                            className="w-9 h-9 rounded-lg border border-[rgba(244,240,232,0.12)] text-[#898782] hover:border-red-500/50 hover:text-red-400 flex items-center justify-center cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                            Album title
                          </label>
                          <input
                            type="text"
                            value={album.title}
                            onChange={(e) =>
                              setDraftAlbums((prev) =>
                                prev.map((a, i) =>
                                  i === albumIdx ? { ...a, title: e.target.value } : a
                                )
                              )
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                            Subtitle
                          </label>
                          <input
                            type="text"
                            value={album.subtitle}
                            onChange={(e) =>
                              setDraftAlbums((prev) =>
                                prev.map((a, i) =>
                                  i === albumIdx ? { ...a, subtitle: e.target.value } : a
                                )
                              )
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={album.description || ''}
                          onChange={(e) =>
                            setDraftAlbums((prev) =>
                              prev.map((a, i) =>
                                i === albumIdx ? { ...a, description: e.target.value } : a
                              )
                            )
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C] resize-none"
                        />
                      </div>

                      {/* Spreads Header + Add Photo Button */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <span className="font-mono-code text-xs text-[#898782]">
                          Spread photos ({(album.spreads || []).length})
                        </span>
                        <label className="btn-cinema inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs font-medium cursor-pointer">
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Add spread photo</span>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                const nextIdx = (album.spreads || []).length;
                                handleUpload(
                                  `album-${albumIdx}-spread-${nextIdx}`,
                                  e.target.files[0],
                                  'thumbnail'
                                );
                              }
                            }}
                          />
                        </label>
                      </div>

                      {(album.spreads || []).length === 0 ? (
                        <div className="p-8 rounded-xl border border-dashed border-[rgba(244,240,232,0.14)] text-center font-mono-code text-xs text-[#898782]">
                          No spread photos yet. Click &quot;Add spread photo&quot; above to upload one.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {(album.spreads || []).map((spreadUrl, spreadIdx) => {
                            const spreadKey = `album-${albumIdx}-spread-${spreadIdx}`;
                            const isUploading = uploadingState?.slotKey === spreadKey;
                            return (
                              <div key={spreadIdx} className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono-code text-xs text-[#D9B36C]">
                                    Spread 0{spreadIdx + 1}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDraftAlbums((prev) =>
                                        prev.map((a, i) =>
                                          i === albumIdx
                                            ? {
                                                ...a,
                                                spreads: a.spreads.filter(
                                                  (_, si) => si !== spreadIdx
                                                ),
                                              }
                                            : a
                                        )
                                      );
                                      setHasUnpublishedChanges(true);
                                    }}
                                    aria-label={`Remove spread ${spreadIdx + 1}`}
                                    className="text-xs text-[#898782] hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    <span>Remove</span>
                                  </button>
                                </div>
                                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.1)]">
                                  <img
                                    src={spreadUrl}
                                    alt={`${album.title} spread ${spreadIdx + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                {isUploading ? (
                                  <div className="p-2.5 rounded-xl bg-[#0A0A0B] border border-[#D9B36C]/40 font-mono-code text-xs text-[#D9B36C]">
                                    Uploading... {uploadProgress}%
                                  </div>
                                ) : (
                                  <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-[rgba(244,240,232,0.18)] hover:border-[#D9B36C] bg-[#0A0A0B] text-xs text-[#F4F0E8] cursor-pointer">
                                    <Upload className="w-3.5 h-3.5 text-[#D9B36C]" strokeWidth={1.5} />
                                    <span>Replace Spread 0{spreadIdx + 1}</span>
                                    <input
                                      type="file"
                                      accept=".jpg,.jpeg,.png,.webp"
                                      className="hidden"
                                      onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                          handleUpload(spreadKey, e.target.files[0], 'thumbnail');
                                        }
                                      }}
                                    />
                                  </label>
                                )}
                                <input
                                  type="text"
                                  value={spreadUrl}
                                  onChange={(e) =>
                                    setDraftAlbums((prev) =>
                                      prev.map((a, i) =>
                                        i === albumIdx
                                          ? {
                                              ...a,
                                              spreads: a.spreads.map((s, si) =>
                                                si === spreadIdx ? e.target.value : s
                                              ),
                                            }
                                          : a
                                      )
                                    )
                                  }
                                  placeholder="Or paste spread image URL"
                                  className="w-full px-3 py-2 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
            {/* TAB 4: SITE & CONTENT */}
            {activeTab === 'site' && (
              <SiteContentEditor
                settings={draftSettings}
                setSettings={setDraftSettings}
                onSave={handleSaveSiteSettings}
                saving={savingSettings}
                onUploadEditorPhoto={(file) => handleUpload('editor-portrait', file, 'thumbnail')}
                uploadingEditorPhoto={uploadingState?.slotKey === 'editor-portrait'}
                uploadProgress={uploadProgress}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
