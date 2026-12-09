import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send, Check, Copy } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export default function ContactSection() {
  const { settings } = useSiteData();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studioName: '',
    projectType: 'Cinematic Highlight Film',
    footageDuration: '',
    deliverables: '',
    deadline: '',
    referenceLink: '',
    message: '',
  });
  const [briefReady, setBriefReady] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const composedBrief = [
    `Name: ${formData.name}`,
    `Email: ${formData.email}`,
    formData.studioName ? `Studio / Business: ${formData.studioName}` : null,
    `Project Type: ${formData.projectType}`,
    formData.footageDuration ? `Approx. Footage Duration: ${formData.footageDuration}` : null,
    formData.deliverables ? `Expected Deliverables: ${formData.deliverables}` : null,
    formData.deadline ? `Target Deadline: ${formData.deadline}` : null,
    formData.referenceLink ? `Reference Link: ${formData.referenceLink}` : null,
    `Project Notes: ${formData.message}`,
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = `mailto:${settings.email}?subject=${encodeURIComponent(
    `Project Enquiry — ${formData.projectType} (${formData.name || 'Studio'})`
  )}&body=${encodeURIComponent(composedBrief)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBriefReady(true);
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(composedBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      id="contact"
      className="py-24 md:py-32 px-6 md:px-12 bg-[#111113] hairline-t"
    >
      <div className="max-w-[1440px] mx-auto space-y-16">
        {/* Final Dramatic CTA Header */}
        <div className="max-w-4xl space-y-5">
          <p className="font-mono-code text-xs text-[#D9B36C]">
            Chapter 08 · Start your project
          </p>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] leading-[1.03] text-[#F4F0E8]">
            Let’s turn your footage into something{' '}
            <span className="text-[#D9B36C]">unforgettable</span>
          </h2>
          <p className="text-base sm:text-lg text-[#898782] font-light max-w-2xl leading-relaxed">
            Have a wedding film project in mind? Let’s create something worth watching again and again.
          </p>
        </div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Studio Details */}
          <div className="lg:col-span-4 space-y-6">
            <div className="surface-charcoal p-7 space-y-6">
              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#D9B36C] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782]">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm text-[#F4F0E8] hover:text-[#D9B36C] transition-colors mt-1 block break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#D9B36C] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div className="space-y-1.5">
                  <p className="font-mono-code text-xs text-[#898782]">
                    Phone &amp; WhatsApp
                  </p>
                  <a
                    href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                    className="text-sm text-[#F4F0E8] hover:text-[#D9B36C] transition-colors block"
                  >
                    Phone: {settings.phone}
                  </a>
                  <a
                    href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#F4F0E8] hover:text-[#D9B36C] transition-colors block"
                  >
                    WhatsApp: {settings.whatsapp}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#D9B36C] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <p className="font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782]">
                    Editing Studio
                  </p>
                  <p className="text-sm text-[#F4F0E8] mt-1">{settings.location}</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#898782] font-light leading-relaxed">
              Post-production services only. We accept cloud footage transfers worldwide from wedding filmmakers, studios, and independent creators.
            </p>
          </div>

          {/* Right Enquiry Form */}
          <div className="lg:col-span-8 surface-charcoal p-7 sm:p-10">
            {briefReady ? (
              <div className="space-y-6">
                <div className="space-y-2 border-b border-[rgba(244,240,232,0.09)] pb-5">
                  <p className="font-mono-code text-xs text-[#D9B36C] uppercase tracking-[0.12em]">
                    Project Brief Prepared
                  </p>
                  <h3 className="font-display text-3xl text-[#F4F0E8]">
                    Send your enquiry directly
                  </h3>
                  <p className="text-sm text-[#898782] font-light">
                    Your project brief is formatted below. Open your email client to send it to {settings.email}, or copy the brief to share via WhatsApp.
                  </p>
                </div>

                <pre className="p-5 bg-[#0A0A0B] border border-[rgba(244,240,232,0.09)] text-xs font-mono-code text-[#F4F0E8]/90 whitespace-pre-wrap leading-relaxed">
                  {composedBrief}
                </pre>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={mailtoHref}
                    className="btn-cinema inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#D9B36C] text-[#0A0A0B] hover:bg-[#E4C382] text-xs font-semibold tracking-[0.08em] uppercase"
                  >
                    <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Open Email Client</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="btn-cinema inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[rgba(244,240,232,0.2)] text-[#F4F0E8] hover:border-[#D9B36C] hover:text-[#D9B36C] text-xs uppercase tracking-[0.08em] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D9B36C]" strokeWidth={1.5} />
                        <span>Copied Brief</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Copy Brief</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setBriefReady(false)}
                    className="text-xs text-[#898782] hover:text-[#F4F0E8] underline cursor-pointer ml-auto"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Your Name *
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Full name"
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Email Address *
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@studio.com"
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="enquiry-studio"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Studio or Business Name
                    </label>
                    <input
                      id="enquiry-studio"
                      type="text"
                      name="studioName"
                      value={formData.studioName}
                      onChange={handleChange}
                      placeholder="Optional"
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-type"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Project Type *
                    </label>
                    <select
                      id="enquiry-type"
                      name="projectType"
                      value={formData.projectType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:border-[#D9B36C] focus:outline-none"
                    >
                      <option value="Cinematic Highlight Film">Cinematic Highlight Film</option>
                      <option value="Full Wedding Feature Edit">Full Wedding Feature Edit</option>
                      <option value="Colour Grading & Look Development">
                        Colour Grading &amp; Look Development
                      </option>
                      <option value="Social Media & Teaser Edit">Social Media &amp; Teaser Edit</option>
                      <option value="Rice Ceremony / Birthday Edit">
                        Rice Ceremony / Birthday Edit
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label
                      htmlFor="enquiry-footage"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Approx. Footage Duration
                    </label>
                    <input
                      id="enquiry-footage"
                      type="text"
                      name="footageDuration"
                      value={formData.footageDuration}
                      onChange={handleChange}
                      placeholder="e.g. 4 hours / 180 GB"
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-deliverables"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Expected Deliverables
                    </label>
                    <input
                      id="enquiry-deliverables"
                      type="text"
                      name="deliverables"
                      value={formData.deliverables}
                      onChange={handleChange}
                      placeholder="e.g. 5 min highlight + teaser"
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-deadline"
                      className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                    >
                      Target Deadline
                    </label>
                    <input
                      id="enquiry-deadline"
                      type="date"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] focus:border-[#D9B36C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-reference"
                    className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                  >
                    Reference Link (Optional)
                  </label>
                  <input
                    id="enquiry-reference"
                    type="url"
                    name="referenceLink"
                    value={formData.referenceLink}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block font-mono-code text-xs uppercase tracking-[0.1em] text-[#898782] mb-2"
                  >
                    Project Notes *
                  </label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Describe your camera profiles, music direction, or any specific storytelling notes..."
                    className="w-full px-4 py-3 bg-[#0A0A0B] border border-[rgba(244,240,232,0.12)] text-sm text-[#F4F0E8] placeholder-[#898782]/50 focus:border-[#D9B36C] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-cinema w-full sm:w-auto px-8 py-4 rounded-lg bg-[#D9B36C] text-[#0A0A0B] hover:bg-[#E4C382] text-xs font-semibold inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>Prepare project brief</span>
                  <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
