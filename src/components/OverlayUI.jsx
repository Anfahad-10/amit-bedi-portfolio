import React, { useState, useEffect, useRef } from 'react';
import { SECTIONS, SECTION_MAP } from '../data/sections';
import { PROGRAMS, MILESTONES, CREDENTIALS_DATA, PROFILE_META } from '../data/studioData';

const VIEW_MODES = [
  { id: 'front', label: 'Cover', angle: 0 },
  { id: 'angle', label: '3D Angle', angle: 0.45 },
  { id: 'back', label: 'Syllabus', angle: Math.PI },
];

export function OverlayUI({
  activeSection,
  onSelectSection,
  programIdx,
  onSelectProgramIdx,
  openedProgram,
  onOpenProgram,
  onCloseProgram,
  inspectTurn,
  onSelectInspectTurn,
  journeyIdx,
  onSelectJourneyIdx,
  brief,
  drawerOpen,
  onSetDrawerOpen,
  onFlyTrigger,
}) {
  const [selectedFormat, setSelectedFormat] = useState(null);
  const [formatError, setFormatError] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Brief drawer inputs
  const [senderName, setSenderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [notes, setNotes] = useState('');

  // Quick Connect tab booking inputs
  const [quickName, setQuickName] = useState('');
  const [quickOrg, setQuickOrg] = useState('');
  const [quickTopic, setQuickTopic] = useState(PROGRAMS[0].title);

  const briefBtnRef = useRef(null);
  const flyAnchorRef = useRef(null);

  useEffect(() => {
    setFormatError(false);
    if (!openedProgram) {
      setSelectedFormat(null);
      return;
    }
    setSelectedFormat(openedProgram.formats?.length === 1 ? openedProgram.formats[0] : null);
  }, [openedProgram?.id]);

  const activeSecMeta = SECTION_MAP[activeSection] || SECTION_MAP.studio;
  const isDarkTheme = activeSecMeta.darkNav && !openedProgram;
  const focusedProgram = PROGRAMS[programIdx] || PROGRAMS[0];
  const focusedMilestone = MILESTONES[journeyIdx] || MILESTONES[0];

  const launchFlyToBrief = (program) => {
    const dest = briefBtnRef.current?.getBoundingClientRect();
    const src = flyAnchorRef.current?.getBoundingClientRect();
    if (!dest || !src) return;

    const isMobile = window.innerWidth < 820;
    const flyer = document.createElement('div');
    flyer.className = 'brief-flyer';
    flyer.style.background = program.coverBg;
    flyer.textContent = program.title;
    document.body.appendChild(flyer);

    const startX = src.left - 70;
    const startY = src.top - 22;
    const endX = dest.left + dest.width / 2 - 70;
    const endY = dest.top + dest.height / 2 - 22;

    const midX = (startX + endX) / 2;
    const midY = isMobile
      ? Math.max(dest.top + 14, (startY + endY) / 2)
      : Math.min(startY, endY) - 65;

    const anim = flyer.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(1)`, opacity: 0.96 },
        { transform: `translate(${midX}px, ${midY}px) scale(0.66)`, opacity: 0.9, offset: 0.55 },
        { transform: `translate(${endX}px, ${endY}px) scale(0.24)`, opacity: 0.15 },
      ],
      { duration: 780, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' }
    );

    onFlyTrigger(true);
    anim.onfinish = () => {
      flyer.remove();
      onFlyTrigger(false);
    };
  };

  const handleAddProgram = () => {
    if (!openedProgram) return;
    if (!selectedFormat) {
      setFormatError(true);
      setTimeout(() => setFormatError(false), 650);
      return;
    }
    launchFlyToBrief(openedProgram);
    setTimeout(() => brief.addItem(openedProgram, selectedFormat), 580);
  };

  const handleStepProgram = (dir) => {
    const next = (programIdx + dir + PROGRAMS.length) % PROGRAMS.length;
    onSelectProgramIdx(next);
    if (openedProgram) {
      onOpenProgram(PROGRAMS[next].id);
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      `Inquiry Brief for ${PROFILE_META.name}`,
      ...brief.items.map((i, idx) => `${idx + 1}. ${i.title} (${i.format}) x${i.sessions}`),
    ];
    if (senderName || organization) lines.push(`From: ${senderName} ${organization}`);
    if (notes) lines.push(`Notes: ${notes}`);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const quickWhatsAppUrl = () => {
    const msg = [
      `Hello ${PROFILE_META.name}, I would like to discuss: ${quickTopic}.`,
      quickName || quickOrg ? `From: ${[quickName, quickOrg].filter(Boolean).join(' · ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${PROFILE_META.phoneRaw}?text=${encodeURIComponent(msg)}`;
  };

  const activeViewId =
    Math.abs(inspectTurn - Math.PI) < 0.7
      ? 'back'
      : Math.abs(inspectTurn - 0.45) < 0.25
      ? 'angle'
      : 'front';

  return (
    <div className={`overlay-root ${isDarkTheme ? 'theme-dark' : 'theme-light'}`}>
      {/* TOP HEADER — cleanly separated from all 3D geometry */}
      <header className="studio-header">
        <div className="header-slot left">
          {openedProgram ? (
            <button type="button" className="glass-btn" onClick={onCloseProgram}>
              ← All Programs
            </button>
          ) : activeSection !== 'studio' ? (
            <button
              type="button"
              className="glass-btn"
              onClick={() => onSelectSection('studio')}
            >
              ← Studio
            </button>
          ) : (
            <div className="status-chip">
              <span className="dot" /> 20+ Yrs · Rajasthan
            </div>
          )}
        </div>

        <button
          type="button"
          className="wordmark"
          onClick={() => {
            onCloseProgram();
            onSelectSection('studio');
          }}
        >
          AMIT <em>Bedi</em>
        </button>

        <div className="header-slot right">
          <button
            ref={briefBtnRef}
            type="button"
            className={`glass-btn brief-trigger ${brief.justLanded ? 'is-popping' : ''}`}
            onClick={() => onSetDrawerOpen(true)}
            aria-label="Open Inquiry Brief"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 12h6M9 16h4" />
            </svg>
            <span className="brief-text">Brief</span>
            {brief.totalCount > 0 && <span className="brief-badge">{brief.totalCount}</span>}
          </button>
        </div>
      </header>

      {/* =====================================================================
          PAGE 1: STUDIO (Editorial Hero + Interactive Portrait Monolith)
         ===================================================================== */}
      {activeSection === 'studio' && (
        <section className="hero-panel" aria-label="Introduction">
          <span className="eyebrow">Visiting Faculty · L&amp;D Consultant</span>
          <h1 className="hero-title">
            Speak with clarity.
            <em>Command the room.</em>
          </h1>
          <p className="hero-copy">{PROFILE_META.aboutLead}</p>
          <div className="hero-proof-strip">
            <span>IBM Daksh</span>
            <span>Convergys</span>
            <span>NASSCOM Certified</span>
            <span>vaēso</span>
            <span>NIIT &amp; Neemrana Univ.</span>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-pill"
              onClick={() => onSelectSection('programs')}
            >
              Explore Programs →
            </button>
            <button
              type="button"
              className="secondary-pill"
              onClick={() => onSelectSection('connect')}
            >
              Book Consultation
            </button>
          </div>
          <p className="drag-whisper">Tip: Drag the 3D portrait to orbit</p>
        </section>
      )}

      {/* =====================================================================
          PAGE 2: PROGRAMS (3D Swipe Carousel & Opened Inspector)
         ===================================================================== */}
      {activeSection === 'programs' && !openedProgram && (
        <>
          <div className="section-top-caption">
            <span>Signature Programs · {programIdx + 1} of {PROGRAMS.length}</span>
            <small>Drag or swipe left/right to browse · Click centered folio to inspect</small>
          </div>

          <div className="browse-arrows">
            <button
              type="button"
              className="carousel-arrow"
              onClick={() => handleStepProgram(-1)}
              aria-label="Previous program"
            >
              ‹
            </button>
            <button
              type="button"
              className="carousel-arrow"
              onClick={() => handleStepProgram(1)}
              aria-label="Next program"
            >
              ›
            </button>
          </div>

          <div className="program-dock">
            <div className="dock-info">
              <span className="dock-cat">{focusedProgram.badge} · {focusedProgram.duration}</span>
              <h2>{focusedProgram.title}</h2>
              <p>{focusedProgram.subtitle}</p>
            </div>
            <button
              type="button"
              className="primary-pill dock-cta"
              onClick={() => onOpenProgram(focusedProgram.id)}
            >
              Inspect &amp; Enquire →
            </button>
          </div>
        </>
      )}

      {activeSection === 'programs' && openedProgram && (
        <>
          <div ref={flyAnchorRef} className="fly-origin-anchor" aria-hidden="true" />

          <div className="view-switcher" role="group" aria-label="Rotate 3D folio">
            {VIEW_MODES.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`view-thumb ${activeViewId === v.id ? 'is-active' : ''}`}
                onClick={() => onSelectInspectTurn(v.angle)}
              >
                <span className="thumb-shape" data-mode={v.id} />
                <small>{v.label}</small>
              </button>
            ))}
          </div>

          <div className="carousel-controls">
            <button
              type="button"
              className="carousel-arrow"
              onClick={() => handleStepProgram(-1)}
              aria-label="Previous program"
            >
              ‹
            </button>
            <button
              type="button"
              className="carousel-arrow"
              onClick={() => handleStepProgram(1)}
              aria-label="Next program"
            >
              ›
            </button>
          </div>

          <aside className="detail-card" aria-label="Program details">
            <div className="detail-head">
              <span className="detail-cat">{openedProgram.eyebrow}</span>
              <span className="detail-counter">
                {programIdx + 1} / {PROGRAMS.length}
              </span>
            </div>

            <h2 className="detail-title">{openedProgram.title}</h2>
            <p className="detail-subtitle">{openedProgram.subtitle}</p>

            <div className="detail-meta-row">
              <span className="meta-pill">{openedProgram.badge}</span>
              <span className="meta-pill muted">{openedProgram.duration}</span>
            </div>

            <p className="detail-summary">{openedProgram.summary}</p>

            <ul className="detail-highlights">
              {openedProgram.highlights.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>

            <div className="format-picker">
              <div className={`format-label ${formatError ? 'is-error' : ''}`}>
                <span>{formatError ? 'Select a format first' : 'Select engagement format'}</span>
                <small>Drag 3D book to flip</small>
              </div>
              <div className={`format-grid ${formatError ? 'shake' : ''}`}>
                {openedProgram.formats.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className={`format-chip ${selectedFormat === fmt ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSelectedFormat(fmt);
                      setFormatError(false);
                    }}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className={`primary-pill ${
                  brief.hasItem(openedProgram.id, selectedFormat) ? 'is-added' : ''
                }`}
                onClick={handleAddProgram}
              >
                {brief.hasItem(openedProgram.id, selectedFormat)
                  ? 'Added to Inquiry Brief ✓'
                  : 'Add to Inquiry Brief'}
              </button>
              {brief.totalCount > 0 && (
                <button
                  type="button"
                  className="text-link view-brief-link"
                  onClick={() => onSetDrawerOpen(true)}
                >
                  Review Inquiry Brief ({brief.totalCount}) →
                </button>
              )}
            </div>
          </aside>
        </>
      )}

      {/* =====================================================================
          PAGE 3: JOURNEY (Dark Architectural Timeline + Year Scrubber)
         ===================================================================== */}
      {activeSection === 'journey' && (
        <>
          <div className="journey-years" role="tablist" aria-label="Career milestones">
            {MILESTONES.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                className={`year-chip ${idx === journeyIdx ? 'is-active' : ''}`}
                onClick={() => onSelectJourneyIdx(idx)}
              >
                {m.year}
              </button>
            ))}
          </div>

          <div className="journey-story-card">
            <div className="story-meta">
              <span>{focusedMilestone.year} · {focusedMilestone.era}</span>
              <small>Drag left/right along timeline</small>
            </div>
            <h2>{focusedMilestone.role}</h2>
            <p className="story-org">{focusedMilestone.org}</p>
            <p className="story-desc">{focusedMilestone.summary}</p>
            <div className="story-tags">
              {focusedMilestone.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </>
      )}

      {/* =====================================================================
          PAGE 4: CREDENTIALS (Tiltable NASSCOM Seal + Proof & Philosophy Panel)
         ===================================================================== */}
      {activeSection === 'credentials' && (
        <aside className="side-panel light" aria-label="Credentials and philosophy">
          <span className="eyebrow">Verified Proof &amp; Approach</span>
          <h2 className="panel-title">Built on 20 years of real-room facilitation.</h2>
          <p className="drag-inline-note">Drag the 3D NASSCOM plaque on the left to inspect</p>

          <div className="proof-block">
            <h3>{CREDENTIALS_DATA.certification.title}</h3>
            <p>{CREDENTIALS_DATA.certification.description}</p>
          </div>

          <div className="proof-block">
            <h3>Academic Foundation</h3>
            {CREDENTIALS_DATA.education.map((ed) => (
              <div key={ed.school} className="edu-row">
                <strong>{ed.school}</strong>
                <span>{ed.detail}</span>
              </div>
            ))}
          </div>

          <div className="proof-block">
            <h3>Verified Skills &amp; Toolkit</h3>
            <div className="skill-cloud">
              {CREDENTIALS_DATA.skills.map((sk) => (
                <span key={sk.name} className="skill-pill">
                  {sk.name} <em>{sk.badge}</em>
                </span>
              ))}
            </div>
          </div>

          <div className="proof-block">
            <h3>Why Learn With Amit</h3>
            <div className="pillar-grid">
              {CREDENTIALS_DATA.pillars.map((p) => (
                <div key={p.title} className="pillar-mini">
                  <strong>{p.title}</strong>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}

      {/* =====================================================================
          PAGE 5: CONNECT (Flippable 3D Calling Card + Instant Consultation Panel)
         ===================================================================== */}
      {activeSection === 'connect' && (
        <aside className="side-panel dark" aria-label="Contact and booking">
          <span className="eyebrow gold">Direct Consultation</span>
          <h2 className="panel-title">Let’s design a session for your team or campus.</h2>
          <p className="drag-inline-note">Drag the 3D calling card to flip front &amp; back</p>

          <div className="connect-links">
            <a
              href={`https://wa.me/${PROFILE_META.phoneRaw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-pill emerald"
            >
              Message on WhatsApp · {PROFILE_META.phone}
            </a>
            <div className="connect-two-col">
              <a href={`tel:${PROFILE_META.phoneRaw}`} className="secondary-pill on-dark">
                Call Directly
              </a>
              <a
                href={PROFILE_META.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary-pill on-dark"
              >
                LinkedIn Profile
              </a>
            </div>
          </div>

          <div className="quick-form">
            <h3>Send a Quick Enquiry</h3>
            <input
              type="text"
              placeholder="Your name"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Company or University"
              value={quickOrg}
              onChange={(e) => setQuickOrg(e.target.value)}
            />
            <select value={quickTopic} onChange={(e) => setQuickTopic(e.target.value)}>
              {PROGRAMS.map((p) => (
                <option key={p.id} value={p.title}>
                  {p.title}
                </option>
              ))}
              <option value="Custom Corporate / Campus Training">
                Custom Corporate / Campus Training
              </option>
            </select>
            <a
              href={quickWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-pill gold-btn"
            >
              Send Enquiry via WhatsApp →
            </a>
          </div>

          <p className="location-note">
            Based in <strong>{PROFILE_META.location}</strong> · Available on-site &amp; virtual
          </p>
        </aside>
      )}

      {/* BOTTOM PILL BAR */}
      {!openedProgram && (
        <nav className="bottom-pill-bar" aria-label="Portfolio sections">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`nav-pill ${activeSection === sec.id ? 'is-active' : ''}`}
              onClick={() => onSelectSection(sec.id)}
            >
              {sec.label}
            </button>
          ))}
          <button
            type="button"
            className="nav-pill info-pill"
            onClick={() => setInfoOpen(true)}
            aria-label="Guide"
          >
            i
          </button>
        </nav>
      )}

      {/* SLIDE-IN INQUIRY BRIEF DRAWER */}
      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => onSetDrawerOpen(false)}>
          <div className="brief-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <span className="detail-cat">Custom Proposal</span>
                <h3>Inquiry Brief</h3>
              </div>
              <button
                type="button"
                className="icon-close"
                onClick={() => onSetDrawerOpen(false)}
                aria-label="Close drawer"
              >
                ✕
              </button>
            </div>

            {brief.items.length === 0 ? (
              <div className="drawer-empty">
                <p>No programs added yet.</p>
                <p className="muted">
                  Open any program in the <strong>Programs</strong> tab, choose your format, and add
                  it to build a custom WhatsApp brief.
                </p>
                <button
                  type="button"
                  className="primary-pill"
                  onClick={() => {
                    onSetDrawerOpen(false);
                    onCloseProgram();
                    onSelectSection('programs');
                  }}
                >
                  Browse Programs
                </button>
              </div>
            ) : (
              <>
                <div className="drawer-list">
                  {brief.items.map((item) => (
                    <div key={`${item.id}-${item.format}`} className="drawer-item">
                      <div
                        className="drawer-swatch"
                        style={{ backgroundColor: item.coverBg || '#193d2e' }}
                      />
                      <div className="drawer-item-info">
                        <strong>{item.title}</strong>
                        <span>{item.format}</span>
                        <div className="stepper-row">
                          <div className="stepper">
                            <button
                              type="button"
                              onClick={() => brief.updateSessions(item.id, item.format, -1)}
                              aria-label="Decrease sessions"
                            >
                              −
                            </button>
                            <span>{item.sessions}</span>
                            <button
                              type="button"
                              onClick={() => brief.updateSessions(item.id, item.format, 1)}
                              aria-label="Increase sessions"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="remove-link"
                            onClick={() => brief.removeItem(item.id, item.format)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="drawer-form">
                  <input
                    type="text"
                    placeholder="Your name"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Company / University (optional)"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                  <textarea
                    rows={2}
                    placeholder="Preferred dates, batch size, or goals..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="drawer-footer">
                  <div className="drawer-summary-line">
                    <span>Selected Modules</span>
                    <strong>{brief.totalCount} session(s)</strong>
                  </div>
                  <a
                    href={brief.buildWhatsAppUrl(senderName, organization, notes)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary-pill"
                  >
                    Send Brief via WhatsApp
                  </a>
                  <div className="drawer-secondary-row">
                    <button type="button" className="text-link" onClick={handleCopySummary}>
                      {copied ? 'Copied ✓' : 'Copy summary'}
                    </button>
                    <button type="button" className="text-link" onClick={brief.clearBrief}>
                      Clear brief
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* HOW TO EXPLORE MODAL */}
      {infoOpen && (
        <div className="drawer-backdrop center" onClick={() => setInfoOpen(false)}>
          <div className="info-modal" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <span className="detail-cat">Navigation Guide</span>
                <h3>How to Explore</h3>
              </div>
              <button
                type="button"
                className="icon-close"
                onClick={() => setInfoOpen(false)}
                aria-label="Close guide"
              >
                ✕
              </button>
            </div>
            <ul className="guide-list">
              <li>
                <strong>Studio:</strong> Drag the 3D portrait monolith to orbit; tap{' '}
                <em>Explore Programs</em> to view offerings.
              </li>
              <li>
                <strong>Programs:</strong> Drag/swipe left &amp; right through the 5 folios; click a
                centered folio to inspect &amp; flip its back syllabus.
              </li>
              <li>
                <strong>Journey:</strong> Drag/swipe or tap years (<code>2005</code> to{' '}
                <code>2024–Now</code>) to trace Amit’s 20-year career.
              </li>
              <li>
                <strong>Credentials &amp; Connect:</strong> Drag the NASSCOM plaque or Amit’s 3D
                calling card to tilt and flip them.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
