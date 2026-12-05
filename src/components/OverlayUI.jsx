import React, { useState, useEffect, useRef } from 'react';
import { SECTIONS, SECTION_MAP } from '../data/sections';
import { PROGRAMS, MILESTONES, CREDENTIALS_DATA, PROFILE_META } from '../data/studioData';

const VIEW_MODES = [
  { id: 'front', label: 'Cover', angle: 0 },
  { id: 'angle', label: '3D Angle', angle: 0.45 },
  { id: 'back', label: 'Syllabus', angle: Math.PI },
];

async function copyTextReliable(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function normalizeAnglePi(rad) {
  const twoPi = Math.PI * 2;
  let a = ((rad % twoPi) + twoPi) % twoPi;
  if (a > Math.PI) a -= twoPi;
  return a;
}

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
  infoOpen,
  onSetInfoOpen,
  onFlipCallingCard,
}) {
  const [selectedFormat, setSelectedFormat] = useState(null);
  const [formatError, setFormatError] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [addingLock, setAddingLock] = useState(false);

  // Brief drawer inputs
  const [senderName, setSenderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [notes, setNotes] = useState('');

  // Quick Connect tab inputs
  const [quickName, setQuickName] = useState('');
  const [quickOrg, setQuickOrg] = useState('');
  const [quickTopic, setQuickTopic] = useState(PROGRAMS[0].title);

  const briefBtnRef = useRef(null);
  const flyAnchorRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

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
      { duration: 740, easing: 'cubic-bezier(0.45, 0, 0.25, 1)', fill: 'forwards' }
    );

    anim.onfinish = () => flyer.remove();
  };

  const handleAddProgram = () => {
    if (!openedProgram || addingLock) return;
    if (!selectedFormat) {
      setFormatError(true);
      setTimeout(() => setFormatError(false), 650);
      return;
    }
    setAddingLock(true);
    launchFlyToBrief(openedProgram);
    const progSnapshot = openedProgram;
    const fmtSnapshot = selectedFormat;
    setTimeout(() => {
      brief.addItem(progSnapshot, fmtSnapshot);
      setAddingLock(false);
      showToast(`Added "${progSnapshot.title}" to Inquiry Brief`);
    }, 540);
  };

  const handleStepProgram = (dir) => {
    const next = (programIdx + dir + PROGRAMS.length) % PROGRAMS.length;
    onSelectProgramIdx(next);
    if (openedProgram) {
      onOpenProgram(PROGRAMS[next].id);
    }
  };

  const handleStepJourney = (dir) => {
    const next = Math.min(MILESTONES.length - 1, Math.max(0, journeyIdx + dir));
    onSelectJourneyIdx(next);
  };

  const handleCopySummary = async () => {
    const text = brief.buildSummaryText(senderName, organization, notes);
    const ok = await copyTextReliable(text);
    showToast(ok ? 'Brief copied to clipboard ✓' : 'Could not copy automatically');
  };

  const buildQuickEnquiryText = () => {
    const fromParts = [quickName.trim(), quickOrg.trim()].filter(Boolean);
    return [
      `Hello ${PROFILE_META.name}, I would like to discuss: ${quickTopic}.`,
      fromParts.length ? `From: ${fromParts.join(' · ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const quickWhatsAppUrl = () =>
    `https://wa.me/${PROFILE_META.whatsappRaw}?text=${encodeURIComponent(buildQuickEnquiryText())}`;

  const handleCopyQuickEnquiry = async () => {
    const ok = await copyTextReliable(buildQuickEnquiryText());
    showToast(ok ? 'Enquiry message copied ✓' : 'Could not copy automatically');
  };

  // Properly normalized modulo 2π view indicator
  const normTurn = normalizeAnglePi(inspectTurn);
  const activeViewId =
    Math.abs(Math.abs(normTurn) - Math.PI) < 0.72
      ? 'back'
      : Math.abs(normTurn - 0.45) < 0.28
      ? 'angle'
      : 'front';

  const currentSelectionSessions = openedProgram
    ? brief.getItemSessions(openedProgram.id, selectedFormat)
    : 0;

  return (
    <div className={`overlay-root ${isDarkTheme ? 'theme-dark' : 'theme-light'}`}>
      {/* TOP HEADER */}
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
            aria-expanded={drawerOpen}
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

      {/* TOAST FEEDBACK */}
      {toastMsg && (
        <div className="studio-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}

      {/* PAGE 1: STUDIO */}
      {activeSection === 'studio' && (
        <section className="hero-panel" aria-label="Introduction">
          <span className="eyebrow">Visiting Faculty · L&amp;D Consultant</span>
          <h1 className="hero-title">
            Speak with clarity.
            <em>Command the room.</em>
          </h1>
          <p className="hero-mobile-meta">
            20+ Yrs · NASSCOM Master Trainer · NIIT &amp; Neemrana Univ.
          </p>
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
          <p className="drag-whisper">Tip: Drag the 3D portrait to orbit &amp; flip</p>
        </section>
      )}

      {/* PAGE 2: PROGRAMS (BROWSE) */}
      {activeSection === 'programs' && !openedProgram && (
        <>
          <div className="section-top-caption">
            <span>
              Signature Programs · {programIdx + 1} of {PROGRAMS.length}
            </span>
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
              <span className="dock-cat">
                {focusedProgram.badge} · {focusedProgram.duration}
              </span>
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

      {/* PAGE 2: PROGRAMS (OPENED INSPECTOR) */}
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
                disabled={addingLock}
                className={`primary-pill ${currentSelectionSessions > 0 ? 'is-added' : ''}`}
                onClick={handleAddProgram}
              >
                {currentSelectionSessions > 0
                  ? `In Brief (${currentSelectionSessions}) · + Add Session`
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

      {/* PAGE 3: JOURNEY */}
      {activeSection === 'journey' && (
        <>
          <div className="journey-years" role="tablist" aria-label="Career milestones">
            {MILESTONES.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={idx === journeyIdx}
                className={`year-chip ${idx === journeyIdx ? 'is-active' : ''}`}
                onClick={() => onSelectJourneyIdx(idx)}
              >
                {m.year}
              </button>
            ))}
          </div>

          <div className="browse-arrows journey-arrows">
            <button
              type="button"
              className="carousel-arrow on-dark"
              onClick={() => handleStepJourney(-1)}
              disabled={journeyIdx === 0}
              aria-label="Previous milestone"
            >
              ‹
            </button>
            <button
              type="button"
              className="carousel-arrow on-dark"
              onClick={() => handleStepJourney(1)}
              disabled={journeyIdx === MILESTONES.length - 1}
              aria-label="Next milestone"
            >
              ›
            </button>
          </div>

          <div className="journey-story-card">
            <div className="story-meta">
              <span>
                {focusedMilestone.year} · {focusedMilestone.era}
              </span>
              <small>Drag or use arrows along timeline</small>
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

      {/* PAGE 4: CREDENTIALS */}
      {activeSection === 'credentials' && (
        <aside className="side-panel light" aria-label="Credentials and philosophy">
          <span className="eyebrow">Verified Proof &amp; Approach</span>
          <h2 className="panel-title">Built on 20 years of real-room facilitation.</h2>
          <p className="drag-inline-note">
            Drag the 3D NASSCOM plaque to tilt &amp; flip for philosophy
          </p>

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

      {/* PAGE 5: CONNECT */}
      {activeSection === 'connect' && (
        <aside className="side-panel light connect-panel" aria-label="Contact and booking">
          <div className="panel-top-row">
            <span className="eyebrow">Direct Consultation</span>
            <button type="button" className="mini-flip-btn light-flip" onClick={onFlipCallingCard}>
              Flip Card ↻
            </button>
          </div>
          <h2 className="panel-title">Let’s design a session for your team or campus.</h2>
          <p className="drag-inline-note">Drag the 3D calling card to rotate &amp; flip</p>

          <div className="connect-links">
            <a
              href={`https://wa.me/${PROFILE_META.whatsappRaw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-pill emerald"
            >
              Message on WhatsApp · {PROFILE_META.whatsapp}
            </a>
            <div className="connect-two-col">
              <a href={`tel:+${PROFILE_META.phoneRaw}`} className="secondary-pill">
                Call Directly
              </a>
              <a
                href={PROFILE_META.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary-pill"
              >
                LinkedIn Profile
              </a>
            </div>
          </div>

          <div className="quick-form light-form">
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
            <div className="select-wrap light-select">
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
            </div>
            <div className="quick-form-actions">
              <a
                href={quickWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="primary-pill"
              >
                Send via WhatsApp →
              </a>
              <button
                type="button"
                className="secondary-pill copy-mini-btn"
                onClick={handleCopyQuickEnquiry}
              >
                Copy Message
              </button>
            </div>
          </div>

          <p className="location-note light-note">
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
              aria-current={activeSection === sec.id ? 'page' : undefined}
              className={`nav-pill ${activeSection === sec.id ? 'is-active' : ''}`}
              onClick={() => onSelectSection(sec.id)}
            >
              {sec.label}
            </button>
          ))}
          <button
            type="button"
            className="nav-pill info-pill"
            onClick={() => onSetInfoOpen(true)}
            aria-label="Navigation guide"
          >
            i
          </button>
        </nav>
      )}

      {/* SLIDE-IN INQUIRY BRIEF DRAWER */}
      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => onSetDrawerOpen(false)}>
          <div className="brief-drawer" role="dialog" aria-modal="true" aria-label="Inquiry Brief" onClick={(e) => e.stopPropagation()}>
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
                        style={{ backgroundColor: item.coverBg || '#183c2d' }}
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
                      Copy summary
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
        <div className="drawer-backdrop center" onClick={() => onSetInfoOpen(false)}>
          <div className="info-modal" role="dialog" aria-modal="true" aria-label="How to Explore" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <span className="detail-cat">Navigation Guide</span>
                <h3>How to Explore</h3>
              </div>
              <button
                type="button"
                className="icon-close"
                onClick={() => onSetInfoOpen(false)}
                aria-label="Close guide"
              >
                ✕
              </button>
            </div>
            <ul className="guide-list">
              <li>
                <strong>Studio:</strong> Drag the 3D portrait monolith to orbit &amp; flip; tap{' '}
                <em>Explore Programs</em> to view offerings.
              </li>
              <li>
                <strong>Programs:</strong> Drag/swipe or use arrow keys through the 5 folios; click
                a centered folio to inspect &amp; flip its back syllabus.
              </li>
              <li>
                <strong>Journey:</strong> Drag/swipe, use arrows, or tap years (<code>2005</code> to{' '}
                <code>2024–Now</code>) to trace Amit’s 20-year career.
              </li>
              <li>
                <strong>Credentials &amp; Connect:</strong> Drag the NASSCOM plaque or Amit’s 3D
                calling card to tilt and flip both sides.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}