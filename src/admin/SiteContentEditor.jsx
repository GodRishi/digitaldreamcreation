import React from 'react';
import { Save, Plus, Trash2, Upload } from 'lucide-react';

export default function SiteContentEditor({
  settings,
  setSettings,
  onSave,
  saving,
  onUploadEditorPhoto,
  uploadingEditorPhoto,
  uploadProgress,
}) {
  if (!settings) return null;

  const updateField = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const updateArrayItem = (arrayKey, idx, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [arrayKey]: prev[arrayKey].map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addArrayItem = (arrayKey, template) => {
    setSettings((prev) => ({
      ...prev,
      [arrayKey]: [...(prev[arrayKey] || []), template],
    }));
  };

  const removeArrayItem = (arrayKey, idx) => {
    setSettings((prev) => ({
      ...prev,
      [arrayKey]: prev[arrayKey].filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-8">
      {/* Top Save Bar */}
      <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono-code text-xs text-[#D9B36C]">Full website control</p>
          <h2 className="font-display text-2xl text-[#F4F0E8]">
            Hero, Contacts, Editor Bio, Services, Process &amp; FAQ
          </h2>
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="btn-cinema inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E4C382] text-[#0A0A0B] text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" strokeWidth={1.5} />
          <span>{saving ? 'Saving...' : 'Save all site content'}</span>
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-5">
        <h3 className="font-display text-2xl text-[#F4F0E8] border-b border-[rgba(244,240,232,0.08)] pb-3">
          Hero &amp; Studio Stats
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
              Top eyebrow
            </label>
            <input
              type="text"
              value={settings.heroEyebrow || ''}
              onChange={(e) => updateField('heroEyebrow', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
              Top right tagline
            </label>
            <input
              type="text"
              value={settings.heroTagline || ''}
              onChange={(e) => updateField('heroTagline', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
              Headline line 1
            </label>
            <input
              type="text"
              value={settings.heroHeadlineLine1 || ''}
              onChange={(e) => updateField('heroHeadlineLine1', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                Headline line 2
              </label>
              <input
                type="text"
                value={settings.heroHeadlineLine2 || ''}
                onChange={(e) => updateField('heroHeadlineLine2', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
              />
            </div>
            <div>
              <label className="block font-mono-code text-xs text-[#D9B36C] mb-1.5">
                Gold accent word
              </label>
              <input
                type="text"
                value={settings.heroAccentWord || ''}
                onChange={(e) => updateField('heroAccentWord', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
              />
            </div>
          </div>
        </div>
        <div>
          <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
            Hero subheadline
          </label>
          <textarea
            rows={2}
            value={settings.heroSubheadline || ''}
            onChange={(e) => updateField('heroSubheadline', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C] resize-none"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
              Films edited stat
            </label>
            <input
              type="text"
              value={settings.filmsEdited || ''}
              onChange={(e) => updateField('filmsEdited', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
              Experience stat
            </label>
            <input
              type="text"
              value={settings.experienceYears || ''}
              onChange={(e) => updateField('experienceYears', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
        </div>
      </div>

      {/* Contact & Editor Profile */}
      <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-5">
        <h3 className="font-display text-2xl text-[#F4F0E8] border-b border-[rgba(244,240,232,0.08)] pb-3">
          Contact Details &amp; Editor Profile
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">Email</label>
            <input
              type="email"
              value={settings.email || ''}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">Phone</label>
            <input
              type="text"
              value={settings.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
          <div>
            <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
              WhatsApp
            </label>
            <input
              type="text"
              value={settings.whatsapp || ''}
              onChange={(e) => updateField('whatsapp', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 items-start">
          <div className="lg:col-span-4 space-y-3">
            <label className="block font-mono-code text-xs text-[#898782]">
              Editor portrait
            </label>
            <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.1)]">
              <img
                src={settings.editorImageUrl}
                alt={settings.editorName}
                className="w-full h-full object-cover object-[68%_25%]"
              />
            </div>
            {uploadingEditorPhoto ? (
              <div className="p-2.5 rounded-xl bg-[#0A0A0B] border border-[#D9B36C]/40 font-mono-code text-xs text-[#D9B36C]">
                Uploading... {uploadProgress}%
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-dashed border-[rgba(244,240,232,0.18)] hover:border-[#D9B36C] bg-[#0A0A0B] text-xs text-[#F4F0E8] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#D9B36C]" strokeWidth={1.5} />
                <span>Upload editor photo</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) onUploadEditorPhoto(e.target.files[0]);
                  }}
                />
              </label>
            )}
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                  Editor name
                </label>
                <input
                  type="text"
                  value={settings.editorName || ''}
                  onChange={(e) => updateField('editorName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                />
              </div>
              <div>
                <label className="block font-mono-code text-xs text-[#898782] mb-1.5">Role</label>
                <input
                  type="text"
                  value={settings.role || ''}
                  onChange={(e) => updateField('role', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                />
              </div>
              <div>
                <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={settings.location || ''}
                  onChange={(e) => updateField('location', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C]"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                Editorial quote
              </label>
              <textarea
                rows={2}
                value={settings.editorQuote || ''}
                onChange={(e) => updateField('editorQuote', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C] resize-none"
              />
            </div>
            <div>
              <label className="block font-mono-code text-xs text-[#898782] mb-1.5">
                Bio paragraph
              </label>
              <textarea
                rows={3}
                value={settings.editorBio || ''}
                onChange={(e) => updateField('editorBio', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:outline-none focus:border-[#D9B36C] resize-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[rgba(244,240,232,0.08)] pb-3">
          <h3 className="font-display text-2xl text-[#F4F0E8]">
            Services ({(settings.services || []).length})
          </h3>
          <button
            type="button"
            onClick={() =>
              addArrayItem('services', {
                id: `service-${Date.now()}`,
                index: String((settings.services || []).length + 1).padStart(2, '0'),
                title: 'New Editing Service',
                summary: '',
                clientProvides: '',
                studioDelivers: '',
                value: '',
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add service</span>
          </button>
        </div>

        <div className="space-y-4">
          {(settings.services || []).map((srv, idx) => (
            <div
              key={srv.id || idx}
              className="p-4 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.09)] space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={srv.title}
                  onChange={(e) => updateArrayItem('services', idx, 'title', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8]"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('services', idx)}
                  className="p-2 rounded-lg border border-[rgba(244,240,232,0.12)] text-[#898782] hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={srv.summary}
                onChange={(e) => updateArrayItem('services', idx, 'summary', e.target.value)}
                placeholder="Summary"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8]"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={srv.clientProvides}
                  onChange={(e) =>
                    updateArrayItem('services', idx, 'clientProvides', e.target.value)
                  }
                  placeholder="What you provide"
                  className="px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8]"
                />
                <input
                  type="text"
                  value={srv.studioDelivers}
                  onChange={(e) =>
                    updateArrayItem('services', idx, 'studioDelivers', e.target.value)
                  }
                  placeholder="What we deliver"
                  className="px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8]"
                />
                <input
                  type="text"
                  value={srv.value}
                  onChange={(e) => updateArrayItem('services', idx, 'value', e.target.value)}
                  placeholder="Studio value"
                  className="px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-[#111113] border border-[rgba(244,240,232,0.09)] rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[rgba(244,240,232,0.08)] pb-3">
          <h3 className="font-display text-2xl text-[#F4F0E8]">
            FAQs ({(settings.faqs || []).length})
          </h3>
          <button
            type="button"
            onClick={() => addArrayItem('faqs', { q: 'New question?', a: 'Answer here.' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D9B36C] text-[#D9B36C] hover:bg-[#D9B36C] hover:text-[#0A0A0B] text-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-4">
          {(settings.faqs || []).map((faq, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#0A0A0B] border border-[rgba(244,240,232,0.09)] space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={faq.q}
                  onChange={(e) => updateArrayItem('faqs', idx, 'q', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8]"
                />
                <button
                  type="button"
                  onClick={() => removeArrayItem('faqs', idx)}
                  className="p-2 rounded-lg border border-[rgba(244,240,232,0.12)] text-[#898782] hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.a}
                onChange={(e) => updateArrayItem('faqs', idx, 'a', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[rgba(244,240,232,0.12)] text-xs text-[#F4F0E8] resize-none"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
