import React, { useState, useEffect } from 'react';
import { Upload, LogOut, Film, CheckCircle2, AlertCircle, RefreshCw, Clock, Sparkles, Image as ImageIcon, Globe, Save, Edit3, Link as LinkIcon, Plus, SlidersHorizontal, BookOpen } from 'lucide-react';

const FALLBACK_DEFAULT_SLOTS = [
  { slotKey: 'portfolio-video-1', title: 'Aarav & Ananya', category: 'Weddings', location: 'Royal Bengal Palace, Kolkata', duration: '4:20 Min', year: '2024', tagline: 'A royal traditional Bengali celebration brimming with rich color, emotion, and sacred heritage.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', thumbnailUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80' },
  { slotKey: 'portfolio-video-2', title: 'Vikram & Meera', category: 'Weddings', location: 'Vedic Village Resort, Rajarhat', duration: '5:15 Min', year: '2024', tagline: 'Lakeside vows framed by sunset gold, acoustic sitar melodies, and intimate family moments.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', thumbnailUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80' },
  { slotKey: 'portfolio-video-3', title: 'Rohan & Shreya', category: 'Engagements', location: 'Princep Ghat & Hooghly River, Kolkata', duration: '2:50 Min', year: '2024', tagline: 'Vintage colonial romance framed along Kolkata’s iconic riverfront architecture.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', thumbnailUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80' },
  { slotKey: 'portfolio-video-4', title: 'Dev & Pooja', category: 'Weddings', location: 'ITC Sonar, Kolkata', duration: '6:10 Min', year: '2023', tagline: 'Grand royal wedding featuring bespoke orchestral scoring and rich filmic color grading.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', thumbnailUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80' },
  { slotKey: 'portfolio-video-5', title: 'Karan & Riya', category: 'Engagements', location: 'Eco Park Glass House, New Town', duration: '3:05 Min', year: '2023', tagline: 'Modern minimalist love story bathed in golden hour reflections and quiet dialogue.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', thumbnailUrl: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80' },
  { slotKey: 'portfolio-video-6', title: 'Siddharth & Priya', category: 'Weddings', location: 'The Oberoi Grand, Kolkata', duration: '4:45 Min', year: '2023', tagline: 'Timeless luxury meets vibrant modern festivities under grand courtyard crystal chandeliers.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1', thumbnailUrl: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80' }
];

// Helper to convert standard YouTube URLs to Embed URLs
function formatEmbedUrl(url) {
  if (!url) return '';
  let trimmed = url.trim();

  // YouTube watch link: youtube.com/watch?v=ID
  const watchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=)([^&]+)/);
  if (watchMatch && watchMatch[1]) {
    return `https://www.youtube.com/embed/${watchMatch[1]}?autoplay=1`;
  }

  // Shortened link: youtu.be/ID
  const shortMatch = trimmed.match(/(?:youtu\.be\/)([^?&]+)/);
  if (shortMatch && shortMatch[1]) {
    return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=1`;
  }

  // Google Drive file link: drive.google.com/file/d/ID/view or open?id=ID
  const driveMatch = trimmed.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  return trimmed;
}

export default function AdminDashboard({ onLogout }) {
  const [draftSlots, setDraftSlots] = useState([]);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const [publishedAt, setPublishedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  
  // Track uploading state: { slotKey, targetType: 'video' | 'thumbnail' }
  const [uploadingState, setUploadingState] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [toast, setToast] = useState(null);
  const [savingTextSlot, setSavingTextSlot] = useState(null);
  const [addingVideo, setAddingVideo] = useState(false);
  const [savingTransformation, setSavingTransformation] = useState(false);
  const [savingAlbumIdx, setSavingAlbumIdx] = useState(null);
  const [draftAlbums, setDraftAlbums] = useState([]);
  const [transformation, setTransformation] = useState({
    rawImageUrl: '/assets/frames/frame-072.webp',
    gradedImageUrl: '/assets/frames/frame-072.webp',
    rawLabel: 'RAW LOG ORIGINAL',
    gradedLabel: 'FINAL FILMIC GRADE',
    caption: '24.00 FPS · 10-BIT 4:2:2',
  });

  // Fetch draft & published status
  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/videos?mode=admin');
      const data = await res.json();
      if (res.ok) {
        let slots = [];
        if (Array.isArray(data)) {
          slots = data;
        } else if (data.draftSlots && Array.isArray(data.draftSlots) && data.draftSlots.length > 0) {
          slots = data.draftSlots;
        } else if (data.slots && Array.isArray(data.slots) && data.slots.length > 0) {
          slots = data.slots;
        }

        if (!slots || slots.length === 0) {
          slots = FALLBACK_DEFAULT_SLOTS;
        }

        setDraftSlots(slots);
        if (data.draftTransformation) {
          setTransformation(data.draftTransformation);
        }
        if (Array.isArray(data.draftAlbums) && data.draftAlbums.length > 0) {
          setDraftAlbums(data.draftAlbums);
        }
        setHasUnpublishedChanges(!!data.hasUnpublishedChanges);
        setPublishedAt(data.publishedAt || null);
      } else {
        setDraftSlots(FALLBACK_DEFAULT_SLOTS);
      }
    } catch (err) {
      setDraftSlots(FALLBACK_DEFAULT_SLOTS);
      showToast('error', 'Failed to load video slots.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch (err) {}
    onLogout();
  };

  // Add a new portfolio video slot
  const handleAddVideoSlot = async () => {
    setAddingVideo(true);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add' }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.slot) {
        setDraftSlots((prev) => [...prev, data.slot]);
        setHasUnpublishedChanges(true);
        showToast('success', `Added ${data.slot.slotKey} to working draft! Edit details and click "Publish To Main Website".`);
      } else {
        showToast('error', data.error || 'Failed to add new video slot.');
      }
    } catch (err) {
      showToast('error', 'Network error while adding video slot.');
    } finally {
      setAddingVideo(false);
    }
  };

  // Save Before & After Transformation section
  const handleSaveTransformation = async () => {
    setSavingTransformation(true);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-transformation',
          ...transformation,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.transformation) setTransformation(data.transformation);
        setHasUnpublishedChanges(true);
        showToast('success', 'Before & After section saved to working draft!');
      } else {
        showToast('error', data.error || 'Failed to save Before & After section.');
      }
    } catch (err) {
      showToast('error', 'Network error while saving Before & After section.');
    } finally {
      setSavingTransformation(false);
    }
  };

  // Save Album Design spreads & metadata
  const handleSaveAlbum = async (albumIndex) => {
    const album = draftAlbums[albumIndex];
    if (!album) return;
    setSavingAlbumIdx(albumIndex);
    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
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
      const data = await res.json();
      if (res.ok && data.success) {
        setHasUnpublishedChanges(true);
        showToast('success', `"${album.title}" saved to working draft!`);
      } else {
        showToast('error', data.error || 'Failed to save album changes.');
      }
    } catch (err) {
      showToast('error', 'Network error while saving album.');
    } finally {
      setSavingAlbumIdx(null);
    }
  };

  // Text field change handler
  const handleTextChange = (slotKey, field, value) => {
    setDraftSlots(prev => prev.map(slot => {
      if (slot.slotKey === slotKey) {
        return { ...slot, [field]: value };
      }
      return slot;
    }));
  };

  // Save Text Metadata Handler
  const handleSaveText = async (slotKey) => {
    const slot = draftSlots.find(s => s.slotKey === slotKey);
    if (!slot) return;

    setSavingTextSlot(slotKey);

    try {
      const formattedVideoUrl = formatEmbedUrl(slot.videoUrl);

      const res = await fetch('/api/save-draft', {
        method: 'POST',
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
          thumbnailUrl: slot.thumbnailUrl
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        showToast('success', `Saved draft information for ${slot.title || slotKey}!`);
        setHasUnpublishedChanges(true);
        if (formattedVideoUrl !== slot.videoUrl) {
          handleTextChange(slotKey, 'videoUrl', formattedVideoUrl);
        }
      } else {
        showToast('error', data.error || 'Failed to save text changes.');
      }
    } catch (err) {
      showToast('error', 'Network error saving draft text.');
    } finally {
      setSavingTextSlot(null);
    }
  };

  // Apply Direct Video URL
  const handleApplyDirectVideoUrl = async (slotKey) => {
    const slot = draftSlots.find(s => s.slotKey === slotKey);
    if (!slot || !slot.videoUrl) {
      showToast('error', 'Please enter a valid video or YouTube URL first.');
      return;
    }

    const formattedUrl = formatEmbedUrl(slot.videoUrl);
    handleTextChange(slotKey, 'videoUrl', formattedUrl);

    try {
      const res = await fetch('/api/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotKey: slot.slotKey,
          title: slot.title,
          category: slot.category,
          location: slot.location,
          duration: slot.duration,
          year: slot.year,
          tagline: slot.tagline,
          videoUrl: formattedUrl,
          thumbnailUrl: slot.thumbnailUrl
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'Applied direct video link to draft!');
        setHasUnpublishedChanges(true);
      } else {
        showToast('error', data.error || 'Failed to apply video URL.');
      }
    } catch (err) {
      showToast('error', 'Network error applying video link.');
    }
  };

  // Publish All Changes to Main Website
  const handlePublishToLive = async () => {
    setPublishing(true);

    try {
      const res = await fetch('/api/publish', { method: 'POST' });
      const data = await res.json();

      if (res.ok && data.success) {
        showToast('success', '🚀 Published all draft changes to the main live website!');
        setHasUnpublishedChanges(false);
        setPublishedAt(data.publishedAt);
      } else {
        showToast('error', data.error || 'Failed to publish to live site.');
      }
    } catch (err) {
      showToast('error', 'Network error publishing to live site.');
    } finally {
      setPublishing(false);
    }
  };

  // File Upload Handler
  const handleUpload = (slotKey, file, targetType = 'video') => {
    if (!file) return;

    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();

    if (targetType === 'thumbnail') {
      if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        showToast('error', `Invalid thumbnail image type (${ext}). Only .jpg, .jpeg, .png, and .webp images are accepted.`);
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        showToast('error', `Thumbnail size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the 15MB limit.`);
        return;
      }
    } else {
      if (!['.mp4', '.webm', '.mov'].includes(ext)) {
        showToast('error', `Invalid video file type (${ext}). Only .mp4, .webm, and .mov video files are accepted.`);
        return;
      }
      if (file.size > 150 * 1024 * 1024) {
        showToast('error', `Video size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the 150MB limit.`);
        return;
      }
    }

    setUploadingState({ slotKey, targetType });
    setUploadProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.withCredentials = true;

    xhr.setRequestHeader('x-slot-key', slotKey);
    xhr.setRequestHeader('x-target-type', targetType);
    xhr.setRequestHeader('x-filename', file.name);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        setUploadProgress(percent);
      }
    };

    xhr.onload = () => {
      setUploadingState(null);
      setUploadProgress(0);

      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status === 200 && res.success) {
          if (slotKey === 'transformation-raw' || slotKey === 'transformation-graded') {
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
          showToast('success', `${targetType === 'thumbnail' ? 'Cover thumbnail' : 'Video file'} saved to working draft! Click "Publish to Main Website" when ready to go live.`);
          setHasUnpublishedChanges(true);
          fetchAdminData();
        } else {
          showToast('error', res.error || 'Failed to upload file.');
        }
      } catch (err) {
        showToast('error', 'Server error parsing upload response.');
      }
    };

    xhr.onerror = () => {
      setUploadingState(null);
      setUploadProgress(0);
      showToast('error', 'Network error during file upload.');
    };

    xhr.send(file);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#F5F5F7] p-6 md:p-12 relative">
      {/* Background Lighting */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-radial from-[#D9B36C]/10 via-transparent to-transparent blur-[180px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Top Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[#2C2C2E] mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full apple-glass text-[10px] uppercase font-cinzel tracking-[0.25em] text-[#D9B36C] mb-2 font-bold">
              <Sparkles className="w-3 h-3" />
              <span>Studio Management</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif text-[#F5F5F7]">
              Video, Media & Text Content Studio
            </h1>
            <p className="text-xs text-[#86868B] font-light mt-1">
              Edit video text, cover thumbnails, and video links/files. Hit "Publish to Main Website" to update the live site.
            </p>
          </div>

          {/* Action Buttons & Status Badge */}
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Status Indicator */}
            {hasUnpublishedChanges ? (
              <div className="px-4 py-2 rounded-full bg-[#D9B36C]/15 border border-[#D9B36C]/40 text-[#D9B36C] text-xs font-mono flex items-center gap-2 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-[#D9B36C]" />
                <span>Draft Changes Pending</span>
              </div>
            ) : (
              <div className="px-4 py-2 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-xs font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Live Site Up To Date</span>
              </div>
            )}

            {/* PUBLISH TO MAIN WEBSITE BUTTON */}
            <button
              onClick={handlePublishToLive}
              disabled={publishing}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D9B36C] hover:bg-[#E4C382] text-[#000000] font-bold text-xs font-cinzel tracking-[0.15em] uppercase shadow-xl shadow-[#D9B36C]/20 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
            >
              {publishing ? (
                <span>Publishing...</span>
              ) : (
                <>
                  <Globe className="w-4 h-4" />
                  <span>Publish To Main Website</span>
                </>
              )}
            </button>

            {/* LOG OUT BUTTON */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#1C1C1E] border border-[#2C2C2E] text-xs font-cinzel tracking-widest text-[#F5F5F7] hover:border-red-500/50 hover:text-red-400 transition-all cursor-pointer shadow-lg shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </header>

        {/* Toast Alert */}
        {toast && (
          <div
            className={`fixed top-8 right-8 z-50 p-4 rounded-2xl border shadow-2xl backdrop-blur-2xl flex items-center gap-3 text-xs max-w-md animate-fadeIn ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
                : 'bg-red-950/90 border-red-500/50 text-red-100'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <span className="leading-relaxed">{toast.message}</span>
          </div>
        )}

        {/* Instruction Note + Add Video Button */}
        <div className="mb-10 p-5 rounded-2xl bg-[#111113] border border-[#D9B36C]/30 text-xs text-[#86868B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Film className="w-5 h-5 text-[#D9B36C] shrink-0 mt-0.5" />
            <div>
              <p className="text-[#F5F5F7] font-medium mb-0.5">Video File Upload &amp; Direct Link Modes</p>
              <p className="leading-relaxed">
                Upload a video file (.mp4, .webm, .mov), paste a YouTube / Google Drive link, or click <span className="text-[#D9B36C] font-semibold">+ Add Video</span> to expand the showcase. Click <span className="text-[#D9B36C] font-semibold">&quot;Publish To Main Website&quot;</span> when ready.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddVideoSlot}
            disabled={addingVideo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#D9B36C] hover:bg-[#E4C382] text-[#000000] text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{addingVideo ? 'Adding...' : 'Add Video'}</span>
          </button>
        </div>

        {/* Video Slots List */}
        {loading ? (
          <div className="py-20 text-center text-xs text-[#86868B] font-cinzel tracking-widest uppercase">
            <RefreshCw className="w-6 h-6 text-[#D9B36C] animate-spin mx-auto mb-3" />
            <span>Loading Media Studio...</span>
          </div>
        ) : (
          <div className="space-y-12">
            {draftSlots.map((slot) => {
              const isUploadingVideo = uploadingState?.slotKey === slot.slotKey && uploadingState?.targetType === 'video';
              const isUploadingThumb = uploadingState?.slotKey === slot.slotKey && uploadingState?.targetType === 'thumbnail';
              const isSavingText = savingTextSlot === slot.slotKey;

              return (
                <div
                  key={slot.slotKey}
                  className="rounded-3xl bg-[#111113] border border-[#2C2C2E] p-6 md:p-8 shadow-2xl relative overflow-hidden space-y-8"
                >
                  {/* Slot Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-[#2C2C2E]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#000000] border border-[#D9B36C]/40 text-[#D9B36C] flex items-center justify-center font-mono font-bold text-xs">
                        {slot.slotKey.replace('portfolio-video-', '#')}
                      </div>
                      <div>
                        <span className="text-[9px] font-cinzel tracking-widest uppercase text-[#D9B36C] font-bold">
                          {slot.category} • Slot Key: {slot.slotKey}
                        </span>
                        <h3 className="text-2xl font-serif text-[#F5F5F7]">
                          {slot.title || 'Untitled Film Slot'}
                        </h3>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleSaveText(slot.slotKey)}
                      disabled={isSavingText}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#000000] border border-[#D9B36C]/60 text-xs text-[#D9B36C] font-cinzel uppercase tracking-wider hover:bg-[#D9B36C] hover:bg-[#E4C382] hover:text-[#000000] transition-all cursor-pointer shadow-lg shrink-0 disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingText ? 'Saving...' : 'Save Text Changes'}</span>
                    </button>
                  </div>

                  {/* 1. TEXT EDITING SECTION */}
                  <div className="p-6 rounded-2xl bg-[#000000]/80 border border-[#2C2C2E]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#D9B36C] uppercase font-cinzel tracking-wider mb-4">
                      <Edit3 className="w-4 h-4" />
                      <span>Video Information & Metadata</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
                      {/* Title */}
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] mb-1.5 font-semibold">
                          Couple / Project Title *
                        </label>
                        <input
                          type="text"
                          value={slot.title || ''}
                          onChange={(e) => handleTextChange(slot.slotKey, 'title', e.target.value)}
                          placeholder="e.g. Aarav & Ananya"
                          className="w-full px-4 py-3 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-sm focus:outline-none focus:border-[#D9B36C] transition-colors"
                        />
                      </div>

                      {/* Category Dropdown */}
                      <div>
                        <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] mb-1.5 font-semibold">
                          Category *
                        </label>
                        <select
                          value={slot.category || 'Weddings'}
                          onChange={(e) => handleTextChange(slot.slotKey, 'category', e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-sm focus:outline-none focus:border-[#D9B36C] transition-colors cursor-pointer"
                        >
                          <option value="Weddings">Weddings</option>
                          <option value="Engagements">Engagements</option>
                          <option value="Rice Ceremony">Rice Ceremony</option>
                          <option value="Birthday Celebrations">Birthday Celebrations</option>
                          <option value="Pre-Weddings">Pre-Weddings</option>
                          <option value="Films">Films</option>
                        </select>
                      </div>

                      {/* Year */}
                      <div>
                        <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] mb-1.5 font-semibold">
                          Year *
                        </label>
                        <input
                          type="text"
                          value={slot.year || ''}
                          onChange={(e) => handleTextChange(slot.slotKey, 'year', e.target.value)}
                          placeholder="e.g. 2024"
                          className="w-full px-4 py-3 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-sm focus:outline-none focus:border-[#D9B36C] transition-colors"
                        />
                      </div>

                      {/* Location */}
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] mb-1.5 font-semibold">
                          Venue / Location
                        </label>
                        <input
                          type="text"
                          value={slot.location || ''}
                          onChange={(e) => handleTextChange(slot.slotKey, 'location', e.target.value)}
                          placeholder="e.g. Royal Bengal Palace, Kolkata"
                          className="w-full px-4 py-3 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-sm focus:outline-none focus:border-[#D9B36C] transition-colors"
                        />
                      </div>

                      {/* Duration */}
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] mb-1.5 font-semibold">
                          Film Duration
                        </label>
                        <input
                          type="text"
                          value={slot.duration || ''}
                          onChange={(e) => handleTextChange(slot.slotKey, 'duration', e.target.value)}
                          placeholder="e.g. 4:20 Min"
                          className="w-full px-4 py-3 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-sm focus:outline-none focus:border-[#D9B36C] transition-colors"
                        />
                      </div>
                    </div>

                    {/* Tagline / Story */}
                    <div>
                      <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] mb-1.5 font-semibold">
                        Tagline / Cinematic Story Summary
                      </label>
                      <textarea
                        rows={2}
                        value={slot.tagline || ''}
                        onChange={(e) => handleTextChange(slot.slotKey, 'tagline', e.target.value)}
                        placeholder="Write a short description of the film..."
                        className="w-full px-4 py-3 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-sm focus:outline-none focus:border-[#D9B36C] transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* 2. MEDIA SECTION (Video File / Direct Link & Thumbnail) */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* VIDEO COLUMN */}
                    <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#000000]/70 border border-[#2C2C2E] space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-semibold text-[#F5F5F7] flex items-center gap-2">
                            <Film className="w-4 h-4 text-[#D9B36C]" /> Showcase Video File / Link
                          </span>
                          <span className="text-[10px] text-[#86868B] font-mono">File or Direct URL</span>
                        </div>

                        {/* Video Preview */}
                        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#000000] border border-[#2C2C2E] mb-4">
                          {slot.videoUrl && (slot.videoUrl.includes('youtube.com') || slot.videoUrl.includes('vimeo.com') || slot.videoUrl.includes('youtu.be')) ? (
                            <iframe
                              src={slot.videoUrl}
                              title={slot.title}
                              className="w-full h-full border-0 pointer-events-none"
                            />
                          ) : (
                            <video
                              src={slot.videoUrl}
                              controls
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </div>

                      {/* Video File Upload Dropzone */}
                      <div className="space-y-4">
                        {isUploadingVideo ? (
                          <div className="p-4 rounded-xl bg-[#000000] border border-[#D9B36C]/50 text-center">
                            <div className="flex items-center justify-between text-xs text-[#D9B36C] font-cinzel uppercase tracking-wider mb-2 font-bold">
                              <span>Uploading Video File...</span>
                              <span>{uploadProgress}%</span>
                            </div>
                            <div className="w-full h-2 bg-[#1C1C1E] rounded-full overflow-hidden border border-[#2C2C2E]">
                              <div
                                className="h-full bg-[#D9B36C] hover:bg-[#E4C382] transition-all duration-200"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <label className="group flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-[#2C2C2E] hover:border-[#D9B36C] bg-[#000000] hover:bg-[#161412] transition-all cursor-pointer text-center">
                            <Upload className="w-5 h-5 text-[#86868B] group-hover:text-[#D9B36C] transition-colors shrink-0" />
                            <div>
                              <span className="text-xs font-semibold text-[#F5F5F7] group-hover:text-[#D9B36C] transition-colors block">
                                Upload Video File (.mp4, .webm, .mov)
                              </span>
                            </div>
                            <input
                              type="file"
                              accept=".mp4,.webm,.mov"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleUpload(slot.slotKey, e.target.files[0], 'video');
                                }
                              }}
                            />
                          </label>
                        )}

                        {/* DIRECT VIDEO / YOUTUBE URL FIELD */}
                        <div className="pt-3 border-t border-[#2C2C2E]/60 space-y-2">
                          <label className="block text-[10px] uppercase font-cinzel tracking-[0.2em] text-[#86868B] flex items-center gap-1.5">
                            <LinkIcon className="w-3 h-3 text-[#D9B36C]" />
                            <span>Or Paste Direct Video / YouTube URL</span>
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="url"
                              value={slot.videoUrl || ''}
                              onChange={(e) => handleTextChange(slot.slotKey, 'videoUrl', e.target.value)}
                              placeholder="e.g. https://www.youtube.com/watch?v=... or https://example.com/film.mp4"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#161412] border border-[#2C2C2E] text-[#F5F5F7] text-xs focus:outline-none focus:border-[#D9B36C] font-mono"
                            />
                            <button
                              onClick={() => handleApplyDirectVideoUrl(slot.slotKey)}
                              className="px-4 py-2.5 rounded-xl bg-[#000000] border border-[#D9B36C]/60 text-xs text-[#D9B36C] font-cinzel uppercase font-bold hover:bg-[#D9B36C] hover:bg-[#E4C382] hover:text-[#000000] transition-all shrink-0 cursor-pointer shadow-lg"
                            >
                              Apply Link
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* THUMBNAIL COVER COLUMN */}
                    <div className="flex flex-col justify-between p-5 rounded-2xl bg-[#000000]/70 border border-[#2C2C2E]">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-semibold text-[#F5F5F7] flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-[#D9B36C]" /> Card Cover Thumbnail Image
                          </span>
                          <span className="text-[10px] text-[#86868B] font-mono">Max 15MB</span>
                        </div>

                        {/* Thumbnail Preview */}
                        <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#000000] border border-[#2C2C2E] mb-4">
                          {slot.thumbnailUrl ? (
                            <img
                              src={slot.thumbnailUrl}
                              alt={slot.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-[#86868B] text-xs">
                              <ImageIcon className="w-8 h-8 text-[#2C2C2E] mb-1" />
                              <span>No custom thumbnail</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Thumbnail Upload Dropzone */}
                      {isUploadingThumb ? (
                        <div className="p-4 rounded-xl bg-[#000000] border border-[#D9B36C]/50 text-center">
                          <div className="flex items-center justify-between text-xs text-[#D9B36C] font-cinzel uppercase tracking-wider mb-2 font-bold">
                            <span>Uploading Cover Image...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full h-2 bg-[#1C1C1E] rounded-full overflow-hidden border border-[#2C2C2E]">
                            <div
                              className="h-full bg-[#D9B36C] hover:bg-[#E4C382] transition-all duration-200"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <label className="group flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-[#2C2C2E] hover:border-[#D9B36C] bg-[#000000] hover:bg-[#161412] transition-all cursor-pointer text-center">
                          <Upload className="w-5 h-5 text-[#86868B] group-hover:text-[#D9B36C] transition-colors shrink-0" />
                          <div>
                            <span className="text-xs font-semibold text-[#F5F5F7] group-hover:text-[#D9B36C] transition-colors block">
                              Replace Cover Thumbnail
                            </span>
                            <span className="text-[9px] text-[#86868B] font-mono block">
                              (.jpg, .jpeg, .png, .webp)
                            </span>
                          </div>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleUpload(slot.slotKey, e.target.files[0], 'thumbnail');
                              }
                            }}
                          />
                        </label>
                      )}
                    </div>

                  </div>

                </div>
              );
            })}

            {/* Add More Video Card (+ Icon) */}
            <button
              type="button"
              onClick={handleAddVideoSlot}
              disabled={addingVideo}
              className="w-full py-10 rounded-3xl border-2 border-dashed border-[#2C2C2E] hover:border-[#D9B36C] bg-[#111113]/50 hover:bg-[#111113] transition-colors flex flex-col items-center justify-center gap-3 text-[#86868B] hover:text-[#D9B36C] cursor-pointer disabled:opacity-50"
            >
              <span className="w-12 h-12 rounded-full border border-[#D9B36C]/50 bg-[#000000] flex items-center justify-center text-[#D9B36C]">
                <Plus className="w-6 h-6" />
              </span>
              <span className="text-sm font-serif text-[#F5F5F7]">
                {addingVideo ? 'Adding New Video Slot...' : 'Add Another Video to Showcase'}
              </span>
              <span className="text-xs text-[#86868B]">
                Creates a new portfolio slot ready for Google Drive, YouTube, or file upload
              </span>
            </button>

            {/* Before & After Colour Grade Showcase Editor */}
            <div className="rounded-3xl bg-[#111113] border border-[#2C2C2E] p-6 md:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2C2C2E]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#000000] border border-[#D9B36C]/40 text-[#D9B36C] flex items-center justify-center">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] tracking-widest uppercase text-[#D9B36C] font-bold">
                      Transformation Section
                    </span>
                    <h3 className="text-2xl font-serif text-[#F5F5F7]">
                      Before &amp; After Photo Comparison
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveTransformation}
                  disabled={savingTransformation}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D9B36C] hover:bg-[#E4C382] text-[#000000] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingTransformation ? 'Saving...' : 'Save Before & After'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Before (Raw) Photo */}
                <div className="space-y-4">
                  <label className="block text-xs uppercase tracking-wider text-[#D9B36C] font-semibold">
                    Before Photo (Raw Log)
                  </label>
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#000000] border border-[#2C2C2E]">
                    <img
                      src={transformation.rawImageUrl}
                      alt="Before raw log preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={transformation.rawImageUrl}
                    onChange={(e) =>
                      setTransformation((prev) => ({ ...prev, rawImageUrl: e.target.value }))
                    }
                    placeholder="Paste image URL or upload below"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                  />
                  <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#2C2C2E] hover:border-[#D9B36C] bg-[#000000] text-xs text-[#F5F5F7] cursor-pointer">
                    <Upload className="w-4 h-4 text-[#D9B36C]" />
                    <span>Upload Before Photo (.jpg, .png, .webp)</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleUpload('transformation-raw', e.target.files[0], 'thumbnail');
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={transformation.rawLabel}
                    onChange={(e) =>
                      setTransformation((prev) => ({ ...prev, rawLabel: e.target.value }))
                    }
                    placeholder="Before badge label"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                  />
                </div>

                {/* After (Graded) Photo */}
                <div className="space-y-4">
                  <label className="block text-xs uppercase tracking-wider text-[#D9B36C] font-semibold">
                    After Photo (Final Grade)
                  </label>
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#000000] border border-[#2C2C2E]">
                    <img
                      src={transformation.gradedImageUrl}
                      alt="After final grade preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    type="text"
                    value={transformation.gradedImageUrl}
                    onChange={(e) =>
                      setTransformation((prev) => ({ ...prev, gradedImageUrl: e.target.value }))
                    }
                    placeholder="Paste image URL or upload below"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                  />
                  <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-[#2C2C2E] hover:border-[#D9B36C] bg-[#000000] text-xs text-[#F5F5F7] cursor-pointer">
                    <Upload className="w-4 h-4 text-[#D9B36C]" />
                    <span>Upload After Photo (.jpg, .png, .webp)</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleUpload('transformation-graded', e.target.files[0], 'thumbnail');
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={transformation.gradedLabel}
                    onChange={(e) =>
                      setTransformation((prev) => ({ ...prev, gradedLabel: e.target.value }))
                    }
                    placeholder="After badge label"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#86868B] mb-2">
                  Technical Caption
                </label>
                <input
                  type="text"
                  value={transformation.caption}
                  onChange={(e) =>
                    setTransformation((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  placeholder="e.g. 24.00 FPS · 10-BIT 4:2:2"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                />
              </div>
            </div>

            {/* Album Designs Showcase Editor */}
            {draftAlbums.length > 0 && (
              <div className="rounded-3xl bg-[#111113] border border-[#2C2C2E] p-6 md:p-8 shadow-2xl space-y-8">
                <div className="flex items-center gap-3 pb-6 border-b border-[#2C2C2E]">
                  <div className="w-10 h-10 rounded-xl bg-[#000000] border border-[#D9B36C]/40 text-[#D9B36C] flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] tracking-widest uppercase text-[#D9B36C] font-bold">
                      Album Design Craft
                    </span>
                    <h3 className="text-2xl font-serif text-[#F5F5F7]">
                      Album Spreads &amp; Showcase Photos
                    </h3>
                  </div>
                </div>

                <div className="space-y-10">
                  {draftAlbums.map((album, albumIdx) => (
                    <div
                      key={album.id || albumIdx}
                      className="p-6 rounded-2xl bg-[#000000]/60 border border-[#2C2C2E] space-y-6"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#D9B36C]">
                            Album Edition 0{albumIdx + 1}
                          </span>
                          <h4 className="text-xl font-serif text-[#F5F5F7]">{album.title}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSaveAlbum(albumIdx)}
                          disabled={savingAlbumIdx === albumIdx}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D9B36C] hover:bg-[#E4C382] text-[#000000] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          <Save className="w-4 h-4" />
                          <span>
                            {savingAlbumIdx === albumIdx ? 'Saving...' : 'Save Album Changes'}
                          </span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                          placeholder="Album Title"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                        />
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
                          placeholder="Album Subtitle"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {(album.spreads || []).map((spreadUrl, spreadIdx) => (
                          <div key={spreadIdx} className="space-y-3">
                            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#D9B36C]">
                              Spread 0{spreadIdx + 1}
                            </span>
                            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#000000] border border-[#2C2C2E]">
                              <img
                                src={spreadUrl}
                                alt={`${album.title} spread ${spreadIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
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
                              placeholder="Paste spread image URL"
                              className="w-full px-3 py-2 rounded-xl bg-[#000000] border border-[#2C2C2E] text-xs text-[#F5F5F7] focus:outline-none focus:border-[#D9B36C]"
                            />
                            <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-[#2C2C2E] hover:border-[#D9B36C] bg-[#000000] text-xs text-[#F5F5F7] cursor-pointer">
                              <Upload className="w-3.5 h-3.5 text-[#D9B36C]" />
                              <span>Upload Spread 0{spreadIdx + 1}</span>
                              <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleUpload(
                                      `album-${albumIdx}-spread-${spreadIdx}`,
                                      e.target.files[0],
                                      'thumbnail'
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
