import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PROGRAMS, MILESTONES } from '../data/studioData';
import {
  getPortraitMonolithTexture,
  getPortraitMonolithBackTexture,
  getProgramTexture,
  getCredentialSealTexture,
  getCredentialBackTexture,
  getCallingCardTexture,
  getMilestoneTexture,
} from '../utils/cardTextures';

function setCursor(type) {
  if (typeof document !== 'undefined') {
    document.body.style.cursor = type;
  }
}

/**
 * Shared studio softbox lighting + smoothly interpolated daylight backdrop.
 */
export function SceneAtmosphere({ bgColor }) {
  const { scene } = useThree();
  const targetColor = useMemo(() => new THREE.Color(bgColor), [bgColor]);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      scene.background = new THREE.Color(bgColor);
      initialized.current = true;
    }
  }, [scene, bgColor]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(targetColor, 1 - Math.exp(-8 * dt));
    }
  });

  return (
    <>
      <ambientLight intensity={1.18} color="#fffdf8" />
      <directionalLight
        position={[2.4, 3.8, 4.4]}
        intensity={1.22}
        color="#fffaf0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3.2, 2.0, 3.2]} intensity={0.68} color="#e2f0e8" />
      <directionalLight position={[0, 2.4, -3.6]} intensity={0.55} color="#f5ead6" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fffaf2"
          position={[0, 4, 2.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f4f8f5"
          position={[3.5, 1.5, 2.2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#fdf6ea"
          position={[-3.5, 1.5, 2.2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
      </Environment>

      <ContactShadows
        position={[0, -1.16, 0]}
        opacity={0.24}
        resolution={256}
        scale={10}
        blur={2.5}
        far={4}
      />
    </>
  );
}

/**
 * 1. STUDIO HERO SCENE
 * Framed 3:4 portrait monolith flanked by brass & emerald acoustic voice rings.
 */
export function StudioHeroScene({ dragRef, onNavigatePrograms }) {
  const { size, viewport } = useThree();
  const isMobile = size.width < 820;

  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const rot = useRef({ y: -0.18, x: 0.02 });

  const portraitTex = useMemo(() => getPortraitMonolithTexture(), []);
  const backTex = useMemo(() => getPortraitMonolithBackTexture(), []);

  useEffect(() => () => setCursor('auto'), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const targetY = -0.18 + d.yaw * 0.9;
    const targetX = THREE.MathUtils.clamp(0.02 + d.pitch * 0.45, -0.35, 0.35);

    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetY, 6, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetX, 6, dt);

    if (groupRef.current) {
      groupRef.current.rotation.y = rot.current.y;
      groupRef.current.rotation.x = rot.current.x;
      groupRef.current.position.y = (isMobile ? 0.4 : 0.05) + Math.sin(t * 1.1) * 0.025;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.14;
      ring1Ref.current.rotation.y = Math.sin(t * 0.6) * 0.24;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.1;
      ring2Ref.current.rotation.x = 0.36 + Math.cos(t * 0.5) * 0.14;
    }
  });

  // Dynamic placement so the monolith never overlaps the left hero panel or clips on narrow phones
  const posX = isMobile ? 0 : THREE.MathUtils.clamp(viewport.width * 0.23, 0.92, 1.55);
  const scale = isMobile
    ? Math.min(0.66, viewport.width / 2.95)
    : THREE.MathUtils.clamp(viewport.width / 5.4, 0.84, 1.04);

  return (
    <group position={[posX, 0, 0]} scale={scale}>
      <group ref={groupRef}>
        {/* Acoustic Voice Rings */}
        <mesh ref={ring1Ref} position={[0, 0, -0.16]}>
          <torusGeometry args={[1.18, 0.011, 16, 90]} />
          <meshStandardMaterial color="#c5a059" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh ref={ring2Ref} position={[0, 0, -0.22]}>
          <torusGeometry args={[1.36, 0.008, 14, 96]} />
          <meshStandardMaterial color="#183c2d" metalness={0.45} roughness={0.35} />
        </mesh>

        {/* Travertine base plinth + brass inlay */}
        <mesh position={[0, -0.98, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.1, 0.34]} />
          <meshStandardMaterial color="#dfd8cb" roughness={0.58} />
        </mesh>
        <mesh position={[0, -0.928, 0.155]}>
          <boxGeometry args={[1.18, 0.012, 0.035]} />
          <meshStandardMaterial color="#c5a059" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Matte charcoal monolith body */}
        <mesh
          position={[0, -0.02, 0]}
          castShadow
          onClick={(e) => {
            if (dragRef.current.suppressClick) return;
            e.stopPropagation();
            onNavigatePrograms();
          }}
          onPointerOver={() => setCursor('grab')}
          onPointerOut={() => setCursor('auto')}
        >
          <boxGeometry args={[1.25, 1.64, 0.08]} />
          <meshStandardMaterial color="#171a19" roughness={0.36} metalness={0.22} />
        </mesh>

        {/* Brushed gold bezel */}
        <mesh position={[0, -0.02, 0.041]}>
          <boxGeometry args={[1.18, 1.56, 0.008]} />
          <meshStandardMaterial color="#c5a059" metalness={0.86} roughness={0.22} />
        </mesh>

        {/* Front Portrait Face (exact 3:4 = 1.14 x 1.52) */}
        <mesh position={[0, -0.02, 0.047]}>
          <planeGeometry args={[1.14, 1.52]} />
          <meshStandardMaterial
            map={portraitTex}
            roughness={0.62}
            metalness={0.04}
            envMapIntensity={0.45}
          />
        </mesh>

        {/* Designed Back Emblem Face (exact 3:4) */}
        <mesh position={[0, -0.02, -0.042]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.14, 1.52]} />
          <meshStandardMaterial
            map={backTex}
            roughness={0.55}
            metalness={0.08}
            envMapIntensity={0.55}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Tactile 3D Hardcover Program Folio (exact 3:4 cover & syllabus + cream page block).
 */
function ProgramBookMesh({ program }) {
  const frontTex = useMemo(() => getProgramTexture(program, 'front'), [program]);
  const backTex = useMemo(() => getProgramTexture(program, 'back'), [program]);

  return (
    <group>
      {/* Recessed ivory paper page block */}
      <mesh position={[0.015, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.07, 1.43, 0.046]} />
        <meshStandardMaterial color="#f1ebe0" roughness={0.78} metalness={0.02} />
      </mesh>

      {/* Front hardcover board */}
      <mesh position={[0, 0, 0.027]} castShadow receiveShadow>
        <boxGeometry args={[1.12, 1.48, 0.009]} />
        <meshStandardMaterial color={program.coverBg} roughness={0.42} metalness={0.14} />
      </mesh>

      {/* Back hardcover board */}
      <mesh position={[0, 0, -0.027]} castShadow receiveShadow>
        <boxGeometry args={[1.12, 1.48, 0.009]} />
        <meshStandardMaterial color={program.coverBg} roughness={0.42} metalness={0.14} />
      </mesh>

      {/* Spine wrap + brass trim */}
      <mesh position={[-0.556, 0, 0]} castShadow>
        <boxGeometry args={[0.018, 1.48, 0.064]} />
        <meshStandardMaterial color={program.coverBg} roughness={0.4} metalness={0.16} />
      </mesh>
      <mesh position={[-0.566, 0, 0]}>
        <boxGeometry args={[0.006, 1.46, 0.066]} />
        <meshStandardMaterial color={program.coverAccent} metalness={0.84} roughness={0.24} />
      </mesh>

      {/* Front cover artwork (exact 3:4 = 1.08 x 1.44) */}
      <mesh position={[0, 0, 0.033]}>
        <planeGeometry args={[1.08, 1.44]} />
        <meshStandardMaterial
          map={frontTex}
          roughness={0.58}
          metalness={0.06}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Back syllabus sheet (exact 3:4 = 1.08 x 1.44) */}
      <mesh position={[0, 0, -0.033]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.08, 1.44]} />
        <meshStandardMaterial
          map={backTex}
          roughness={0.68}
          metalness={0.03}
          envMapIntensity={0.4}
        />
      </mesh>
    </group>
  );
}

/**
 * 2. PROGRAMS CAROUSEL / INSPECTOR SCENE
 */
export function ProgramsCarouselScene({
  activeIdx,
  onSelectIdx,
  openedProgram,
  onOpenProgram,
  inspectTurn,
  dragRef,
}) {
  const { size, viewport } = useThree();
  const isMobile = size.width < 820;

  const itemRefs = useRef([]);
  const inspectRef = useRef();
  const smoothScroll = useRef(activeIdx);
  const smoothInspectTurn = useRef(0);

  useEffect(() => () => setCursor('auto'), []);

  useEffect(() => {
    if (openedProgram) {
      smoothInspectTurn.current = inspectTurn - 0.35;
    }
  }, [openedProgram?.id]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    if (openedProgram) {
      const targetTurn = inspectTurn + d.inspectTurnOffset;
      smoothInspectTurn.current = THREE.MathUtils.damp(
        smoothInspectTurn.current,
        targetTurn,
        8.5,
        dt
      );
      if (inspectRef.current) {
        // Center horizontally inside the unobstructed stage between view switcher (86px) & detail card (404px)
        const stageCenterOffsetPx = -159;
        const desktopX = (stageCenterOffsetPx / Math.max(size.width, 820)) * viewport.width;

        inspectRef.current.rotation.y = smoothInspectTurn.current;
        inspectRef.current.position.x = isMobile ? 0 : desktopX;
        inspectRef.current.position.y = (isMobile ? 0.58 : 0.06) + Math.sin(t * 1.2) * 0.018;

        const maxOpenWidth = isMobile
          ? viewport.width * 0.56
          : ((size.width - 520) / size.width) * viewport.width * 0.62;
        const targetScale = isMobile
          ? Math.min(0.76, maxOpenWidth / 1.12)
          : THREE.MathUtils.clamp(maxOpenWidth / 1.12, 0.85, 1.16);
        inspectRef.current.scale.setScalar(targetScale);
      }
      return;
    }

    const targetIdx = activeIdx + d.carouselOffset;
    smoothScroll.current = THREE.MathUtils.damp(smoothScroll.current, targetIdx, 8.5, dt);

    const spacing = isMobile ? Math.min(1.22, viewport.width * 0.66) : 1.44;
    const baseScale = isMobile ? Math.min(0.8, viewport.width / 2.2) : 0.96;

    for (let i = 0; i < PROGRAMS.length; i++) {
      const grp = itemRefs.current[i];
      if (!grp) continue;
      const delta = i - smoothScroll.current;
      const absD = Math.abs(delta);
      const isCentered = absD < 0.35;

      grp.position.x = delta * spacing;
      grp.position.z = -absD * 0.55 + (isCentered ? 0.26 : 0);
      grp.position.y =
        (isMobile ? 0.3 : 0.14) - absD * 0.06 + (isCentered ? Math.sin(t * 1.4) * 0.015 : 0);
      grp.rotation.y = THREE.MathUtils.clamp(-delta * 0.32, -0.72, 0.72);
      const scale = Math.max(0.68, baseScale - absD * 0.14);
      grp.scale.setScalar(scale);
    }
  });

  if (openedProgram) {
    return (
      <group
        ref={inspectRef}
        onPointerOver={() => setCursor('grab')}
        onPointerOut={() => setCursor('auto')}
      >
        <ProgramBookMesh program={openedProgram} />
      </group>
    );
  }

  return (
    <group>
      {PROGRAMS.map((prog, idx) => (
        <group
          key={prog.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          onPointerOver={() => setCursor('pointer')}
          onPointerOut={() => setCursor('auto')}
          onClick={(e) => {
            if (dragRef.current.suppressClick) return;
            e.stopPropagation();
            if (idx === activeIdx) {
              onOpenProgram(prog.id);
            } else {
              onSelectIdx(idx);
            }
          }}
        >
          <ProgramBookMesh program={prog} />
        </group>
      ))}
    </group>
  );
}

/**
 * 3. JOURNEY TIMELINE SCENE
 * Precision-aligned brass timeline rail with vertically tracked active monoliths.
 */
export function JourneyTimelineScene({ activeIdx, onSelectIdx, dragRef }) {
  const { size, viewport } = useThree();
  const isMobile = size.width < 820;

  const trackRef = useRef();
  const cardRefs = useRef([]);
  const smoothScroll = useRef(activeIdx);

  const textures = useMemo(() => MILESTONES.map((m) => getMilestoneTexture(m)), []);

  useEffect(() => () => setCursor('auto'), []);

  const spacing = isMobile ? Math.min(1.56, viewport.width * 0.82) : 1.78;
  const yStep = 0.14;
  const nodeOffsetY = -0.56;
  const totalSpanX = (MILESTONES.length - 1) * spacing;
  const totalSpanY = (MILESTONES.length - 1) * yStep;
  const railLength = Math.hypot(totalSpanX, totalSpanY) + 1.2;
  const railAngle = Math.atan2(yStep, spacing);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const d = dragRef.current;

    const target = activeIdx + d.carouselOffset;
    smoothScroll.current = THREE.MathUtils.damp(smoothScroll.current, target, 8.5, dt);

    if (trackRef.current) {
      trackRef.current.position.x = -smoothScroll.current * spacing;
      // Track active card vertically so 2005 and 2024–Now stay equally centered
      trackRef.current.position.y =
        (isMobile ? 0.34 : 0.22) - smoothScroll.current * yStep;
    }

    const activeScale = isMobile ? Math.min(0.84, viewport.width / 1.95) : 1.0;

    for (let i = 0; i < MILESTONES.length; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const dist = Math.abs(i - smoothScroll.current);
      const scale = Math.max(0.74, activeScale - dist * 0.14);
      card.scale.setScalar(scale);
      card.position.z = dist < 0.45 ? 0.32 : -dist * 0.24;
    }
  });

  return (
    <group ref={trackRef}>
      {/* Precision-aligned ascending brushed-brass timeline bar */}
      <mesh position={[totalSpanX / 2, totalSpanY / 2 + nodeOffsetY, -0.04]} rotation={[0, 0, railAngle]}>
        <boxGeometry args={[railLength, 0.016, 0.016]} />
        <meshStandardMaterial color="#c5a059" metalness={0.86} roughness={0.22} />
      </mesh>

      {MILESTONES.map((m, idx) => {
        const isCurrent = idx === activeIdx;
        return (
          <group key={m.id} position={[idx * spacing, idx * yStep, 0]}>
            {/* Brass node connector locked directly onto the rail (unscaled) */}
            <mesh position={[0, nodeOffsetY, -0.04]}>
              <sphereGeometry args={[isCurrent ? 0.052 : 0.04, 24, 24]} />
              <meshStandardMaterial
                color={isCurrent ? '#e3c485' : '#6f6249'}
                emissive={isCurrent ? '#c5a059' : '#000000'}
                emissiveIntensity={isCurrent ? 0.35 : 0}
                metalness={0.82}
                roughness={0.22}
              />
            </mesh>
            {isCurrent && (
              <mesh position={[0, nodeOffsetY, -0.04]}>
                <torusGeometry args={[0.088, 0.008, 12, 36]} />
                <meshStandardMaterial color="#c5a059" metalness={0.86} roughness={0.2} />
              </mesh>
            )}

            {/* Scaled milestone monolith */}
            <group
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onPointerOver={() => setCursor('pointer')}
              onPointerOut={() => setCursor('auto')}
              onClick={(e) => {
                if (dragRef.current.suppressClick) return;
                e.stopPropagation();
                onSelectIdx(idx);
              }}
            >
              <mesh castShadow>
                <boxGeometry args={[1.4, 0.9, 0.052]} />
                <meshStandardMaterial color="#d8d1c4" roughness={0.44} metalness={0.14} />
              </mesh>
              <mesh position={[0, 0, 0.028]}>
                <planeGeometry args={[1.36, 0.86]} />
                <meshStandardMaterial
                  map={textures[idx]}
                  roughness={0.58}
                  metalness={0.04}
                  envMapIntensity={0.4}
                />
              </mesh>
              <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.36, 0.86]} />
                <meshStandardMaterial color="#183c2d" roughness={0.55} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/**
 * 4. CREDENTIALS SCENE
 * Tiltable & flippable 3D NASSCOM Brass & Emerald Certificate Plaque.
 */
export function CredentialsScene({ dragRef }) {
  const { size, viewport } = useThree();
  const isMobile = size.width < 820;
  const plaqueRef = useRef();

  const sealTex = useMemo(() => getCredentialSealTexture(), []);
  const backTex = useMemo(() => getCredentialBackTexture(), []);
  const rot = useRef({ y: 0.16, x: -0.04 });

  useEffect(() => () => setCursor('auto'), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const targetY = 0.16 + d.yaw * 1.15;
    const targetX = THREE.MathUtils.clamp(-0.04 + d.pitch * 0.65, -0.45, 0.45);
    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetY, 6.5, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetX, 6.5, dt);

    if (plaqueRef.current) {
      plaqueRef.current.rotation.y = rot.current.y;
      plaqueRef.current.rotation.x = rot.current.x;
      plaqueRef.current.position.y = (isMobile ? 0.6 : 0.04) + Math.sin(t * 1.2) * 0.022;
    }
  });

  const panelW = Math.min(460, size.width * 0.46) + Math.min(56, Math.max(20, size.width * 0.04));
  const posX = isMobile ? 0 : (-panelW / 2 / Math.max(size.width, 820)) * viewport.width;
  const scale = isMobile
    ? Math.min(0.62, viewport.width / 2.2)
    : THREE.MathUtils.clamp(viewport.width / 5.5, 0.82, 1.0);

  return (
    <group position={[posX, 0, 0]} scale={scale}>
      <group
        ref={plaqueRef}
        onPointerOver={() => setCursor('grab')}
        onPointerOut={() => setCursor('auto')}
      >
        {/* Layered brushed brass frame */}
        <mesh castShadow>
          <boxGeometry args={[1.2, 1.48, 0.052]} />
          <meshStandardMaterial color="#c5a059" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.15, 1.43, 0.058]} />
          <meshStandardMaterial color="#183c2d" roughness={0.45} metalness={0.18} />
        </mesh>
        {/* Front NASSCOM seal (exact 4:5 = 1.12 x 1.40) */}
        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[1.12, 1.4]} />
          <meshStandardMaterial
            map={sealTex}
            roughness={0.42}
            metalness={0.14}
            envMapIntensity={0.75}
          />
        </mesh>
        {/* Back Philosophy & Education plate (exact 4:5) */}
        <mesh position={[0, 0, -0.031]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.12, 1.4]} />
          <meshStandardMaterial
            map={backTex}
            roughness={0.62}
            metalness={0.05}
            envMapIntensity={0.45}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 5. CONNECT SCENE
 * Flippable 3D Executive Calling Card with gilded brass edges.
 */
export function ConnectCardScene({ dragRef, cardFlipAngle = 0 }) {
  const { size, viewport } = useThree();
  const isMobile = size.width < 820;
  const cardRef = useRef();

  const frontTex = useMemo(() => getCallingCardTexture('front'), []);
  const backTex = useMemo(() => getCallingCardTexture('back'), []);
  const rot = useRef({ y: -0.22, x: 0.06 });

  useEffect(() => () => setCursor('auto'), []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const targetY = -0.22 + cardFlipAngle + d.yaw * 1.35;
    const targetX = THREE.MathUtils.clamp(0.06 + d.pitch * 0.65, -0.45, 0.45);
    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetY, 6.5, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetX, 6.5, dt);

    if (cardRef.current) {
      cardRef.current.rotation.y = rot.current.y;
      cardRef.current.rotation.x = rot.current.x;
      cardRef.current.position.y = (isMobile ? 0.64 : 0.05) + Math.sin(t * 1.15) * 0.02;
    }
  });

  const panelW = Math.min(460, size.width * 0.46) + Math.min(56, Math.max(20, size.width * 0.04));
  const posX = isMobile ? 0 : (-panelW / 2 / Math.max(size.width, 820)) * viewport.width;
  const scale = isMobile
    ? Math.min(0.7, viewport.width / 2.25)
    : THREE.MathUtils.clamp(viewport.width / 5.4, 0.82, 1.02);

  return (
    <group position={[posX, 0, 0]} scale={scale}>
      <group
        ref={cardRef}
        onPointerOver={() => setCursor('grab')}
        onPointerOut={() => setCursor('auto')}
      >
        <mesh castShadow>
          <boxGeometry args={[1.82, 1.07, 0.026]} />
          <meshStandardMaterial color="#c5a059" metalness={0.84} roughness={0.24} />
        </mesh>
        {/* Exact 1100:640 ratio (1.7875 x 1.04) */}
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[1.7875, 1.04]} />
          <meshStandardMaterial
            map={frontTex}
            roughness={0.62}
            metalness={0.05}
            envMapIntensity={0.5}
          />
        </mesh>
        <mesh position={[0, 0, -0.015]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.7875, 1.04]} />
          <meshStandardMaterial
            map={backTex}
            roughness={0.48}
            metalness={0.12}
            envMapIntensity={0.65}
          />
        </mesh>
      </group>
    </group>
  );
}