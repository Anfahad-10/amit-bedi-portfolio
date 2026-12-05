import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { SECTION_MAP } from './data/sections';
import { PROGRAMS, MILESTONES } from './data/studioData';
import { useInquiryBrief } from './hooks/useInquiryBrief';
import {
  SceneAtmosphere,
  StudioHeroScene,
  ProgramsCarouselScene,
  JourneyTimelineScene,
  CredentialsScene,
  ConnectCardScene,
} from './components/Scenes3D';
import { OverlayUI } from './components/OverlayUI';

function dismissSplash() {
  const el = document.getElementById('splash-loader');
  if (el && !el.classList.contains('is-ready')) {
    el.classList.add('is-ready');
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState('studio');
  const [programIdx, setProgramIdx] = useState(0);
  const [openedProgramId, setOpenedProgramId] = useState(null);
  const [inspectTurn, setInspectTurn] = useState(0);
  const [journeyIdx, setJourneyIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isFlying, setIsFlying] = useState(false);

  const brief = useInquiryBrief();

  const openedProgram = openedProgramId
    ? PROGRAMS.find((p) => p.id === openedProgramId) || null
    : null;

  const secMeta = SECTION_MAP[activeSection] || SECTION_MAP.studio;

  // High-frequency drag state read directly inside R3F useFrame (zero React lag)
  const dragRef = useRef({
    yaw: 0,
    pitch: 0,
    carouselOffset: 0,
    inspectTurnOffset: 0,
    suppressClick: false,
  });

  const ptrRef = useRef({
    down: false,
    id: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  const lastWheelAt = useRef(0);

  // Reset per-view drag offsets gently when switching tabs
  useEffect(() => {
    dragRef.current.yaw = 0;
    dragRef.current.pitch = 0;
    dragRef.current.carouselOffset = 0;
    dragRef.current.inspectTurnOffset = 0;
  }, [activeSection, openedProgramId]);

  const handleSelectSection = useCallback((secId) => {
    setOpenedProgramId(null);
    setInspectTurn(0);
    setActiveSection(secId);
  }, []);

  const handleOpenProgram = useCallback((id) => {
    const idx = PROGRAMS.findIndex((p) => p.id === id);
    if (idx >= 0) setProgramIdx(idx);
    setOpenedProgramId(id);
    setInspectTurn(0);
  }, []);

  const handleCloseProgram = useCallback(() => {
    setOpenedProgramId(null);
    setInspectTurn(0);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (drawerOpen) setDrawerOpen(false);
        else if (openedProgramId) handleCloseProgram();
      } else if (activeSection === 'programs') {
        if (e.key === 'ArrowRight') {
          const next = (programIdx + 1) % PROGRAMS.length;
          setProgramIdx(next);
          if (openedProgramId) setOpenedProgramId(PROGRAMS[next].id);
        } else if (e.key === 'ArrowLeft') {
          const prev = (programIdx - 1 + PROGRAMS.length) % PROGRAMS.length;
          setProgramIdx(prev);
          if (openedProgramId) setOpenedProgramId(PROGRAMS[prev].id);
        }
      } else if (activeSection === 'journey') {
        if (e.key === 'ArrowRight') {
          setJourneyIdx((i) => Math.min(MILESTONES.length - 1, i + 1));
        } else if (e.key === 'ArrowLeft') {
          setJourneyIdx((i) => Math.max(0, i - 1));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, openedProgramId, activeSection, programIdx, handleCloseProgram]);

  useEffect(() => {
    const timer = setTimeout(dismissSplash, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Universal Pointer-Capture Drag Handlers (mouse, touch laptop & mobile phone)
  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    ptrRef.current = {
      down: true,
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    const p = ptrRef.current;
    if (!p.down || p.id !== e.pointerId) return;

    const totalDist = Math.hypot(e.clientX - p.startX, e.clientY - p.startY);
    if (!p.moved && totalDist > 5) {
      p.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture error if pointer already left
      }
    }
    if (!p.moved) return;

    const dx = e.clientX - p.lastX;
    const dy = e.clientY - p.lastY;
    p.lastX = e.clientX;
    p.lastY = e.clientY;

    const d = dragRef.current;

    if (activeSection === 'programs' && openedProgram) {
      d.inspectTurnOffset += dx * 0.011;
    } else if (activeSection === 'programs' || activeSection === 'journey') {
      const sensitivity = window.innerWidth < 820 ? 175 : 220;
      d.carouselOffset -= dx / sensitivity;
    } else {
      d.yaw += dx * 0.0085;
      d.pitch = THREE.MathUtils.clamp(d.pitch + dy * 0.006, -0.55, 0.55);
    }
  };

  const finishDrag = (e) => {
    const p = ptrRef.current;
    if (!p.down) return;
    p.down = false;

    try {
      if (e.currentTarget.hasPointerCapture(p.id)) {
        e.currentTarget.releasePointerCapture(p.id);
      }
    } catch {
      // Ignore
    }

    if (!p.moved) return;

    const d = dragRef.current;
    d.suppressClick = true;
    setTimeout(() => {
      d.suppressClick = false;
    }, 110);

    if (activeSection === 'programs' && openedProgram) {
      setInspectTurn((t) => t + d.inspectTurnOffset);
      d.inspectTurnOffset = 0;
    } else if (activeSection === 'programs') {
      const snapped = THREE.MathUtils.clamp(
        Math.round(programIdx + d.carouselOffset),
        0,
        PROGRAMS.length - 1
      );
      d.carouselOffset = 0;
      setProgramIdx(snapped);
    } else if (activeSection === 'journey') {
      const snapped = THREE.MathUtils.clamp(
        Math.round(journeyIdx + d.carouselOffset),
        0,
        MILESTONES.length - 1
      );
      d.carouselOffset = 0;
      setJourneyIdx(snapped);
    }
  };

  const onWheel = (e) => {
    if (drawerOpen) return;
    if (activeSection !== 'programs' && activeSection !== 'journey') return;
    if (openedProgram) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;

    const now = performance.now();
    if (now - lastWheelAt.current < 260) return;
    lastWheelAt.current = now;

    const dir = delta > 0 ? 1 : -1;
    if (activeSection === 'programs') {
      setProgramIdx((i) => THREE.MathUtils.clamp(i + dir, 0, PROGRAMS.length - 1));
    } else {
      setJourneyIdx((i) => THREE.MathUtils.clamp(i + dir, 0, MILESTONES.length - 1));
    }
  };

  return (
    <div className="studio-viewport" style={{ background: secMeta.bgColor }}>
      <div
        className="canvas-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onWheel={onWheel}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 44, near: 0.1, far: 30, position: [0, 0.12, 4.2] }}
          gl={{
            antialias: true,
            toneMapping: THREE.NeutralToneMapping,
            toneMappingExposure: 1.05,
          }}
          onCreated={() => requestAnimationFrame(dismissSplash)}
        >
          <Suspense fallback={null}>
            <SceneAtmosphere bgColor={secMeta.bgColor} isDark={secMeta.darkNav} />

            {activeSection === 'studio' && (
              <StudioHeroScene
                dragRef={dragRef}
                onNavigatePrograms={() => handleSelectSection('programs')}
              />
            )}

            {activeSection === 'programs' && (
              <ProgramsCarouselScene
                activeIdx={programIdx}
                onSelectIdx={setProgramIdx}
                openedProgram={openedProgram}
                onOpenProgram={handleOpenProgram}
                inspectTurn={inspectTurn}
                dragRef={dragRef}
              />
            )}

            {activeSection === 'journey' && (
              <JourneyTimelineScene
                activeIdx={journeyIdx}
                onSelectIdx={setJourneyIdx}
                dragRef={dragRef}
              />
            )}

            {activeSection === 'credentials' && <CredentialsScene dragRef={dragRef} />}

            {activeSection === 'connect' && <ConnectCardScene dragRef={dragRef} />}
          </Suspense>
        </Canvas>
      </div>

      <OverlayUI
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        programIdx={programIdx}
        onSelectProgramIdx={setProgramIdx}
        openedProgram={openedProgram}
        onOpenProgram={handleOpenProgram}
        onCloseProgram={handleCloseProgram}
        inspectTurn={inspectTurn}
        onSelectInspectTurn={(ang) => {
          dragRef.current.inspectTurnOffset = 0;
          setInspectTurn(ang);
        }}
        journeyIdx={journeyIdx}
        onSelectJourneyIdx={setJourneyIdx}
        brief={brief}
        drawerOpen={drawerOpen}
        onSetDrawerOpen={setDrawerOpen}
        onFlyTrigger={setIsFlying}
      />
    </div>
  );
}
