import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { PROGRAMS, MILESTONES, PROFILE_META } from '../data/studioData';
import {
  getProgramTexture,
  getCredentialSealTexture,
  getCallingCardTexture,
  getMilestoneTexture,
} from '../utils/cardTextures';

/**
 * Shared studio softbox lighting + neutral backdrop matching active section.
 */
export function SceneAtmosphere({ bgColor, isDark }) {
  return (
    <>
      <color attach="background" args={[bgColor]} />
      <ambientLight intensity={isDark ? 0.75 : 1.05} color="#fffcf6" />
      <directionalLight
        position={[2.5, 4.2, 3.2]}
        intensity={isDark ? 1.45 : 1.15}
        color="#fffaf0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3.0, 2.2, 2.0]} intensity={0.6} color="#dcebe3" />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fffaf2"
          position={[0, 4, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f4f8f5"
          position={[3.5, 1.5, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#fdf6ea"
          position={[-3.5, 1.5, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 3, 1]}
        />
      </Environment>
      <ContactShadows
        position={[0, -1.12, 0]}
        opacity={isDark ? 0.45 : 0.25}
        scale={10}
        blur={2.4}
        far={4}
      />
    </>
  );
}

/**
 * 1. STUDIO HERO SCENE:
 * Sculptural framed portrait monolith of Amit Bedi flanked by slowly breathing
 * acoustic brass/emerald voice rings. Drag anywhere to orbit smoothly.
 */
export function StudioHeroScene({ dragRef, onNavigatePrograms }) {
  const { size } = useThree();
  const isMobile = size.width < 820;
  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  const [portraitTex, setPortraitTex] = useState(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive) return;
      const cw = 900;
      const ch = 1200;
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#141615';
      ctx.fillRect(0, 0, cw, ch);

      // Cover-crop square portrait into upper 980px without distortion
      const boxH = 980;
      const scale = Math.max(cw / img.width, boxH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, cw, boxH);
      ctx.clip();
      ctx.drawImage(img, (cw - dw) / 2, (boxH - dh) / 2, dw, dh);
      ctx.restore();

      // Subtle architectural nameplate strip below portrait
      ctx.fillStyle = '#181b19';
      ctx.fillRect(0, boxH, cw, ch - boxH);
      ctx.fillStyle = '#c49e5b';
      ctx.fillRect(0, boxH, cw, 4);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5f1e8';
      ctx.font = '500 50px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('AMIT BEDI', cw / 2, boxH + 92);
      ctx.fillStyle = '#c49e5b';
      ctx.font = '600 21px Inter, system-ui, sans-serif';
      ctx.fillText('COMMUNICATION & L&D CONSULTANT', cw / 2, boxH + 142);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      setPortraitTex(tex);
    };
    img.src = PROFILE_META.portraitUrl;
    return () => {
      alive = false;
    };
  }, []);

  const rot = useRef({ y: -0.18, x: 0.02 });

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const targetY = -0.18 + d.yaw * 0.85;
    const targetX = THREE.MathUtils.clamp(0.02 + d.pitch * 0.45, -0.35, 0.35);

    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetY, 6, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetX, 6, dt);

    if (groupRef.current) {
      groupRef.current.rotation.y = rot.current.y;
      groupRef.current.rotation.x = rot.current.x;
      groupRef.current.position.y = (isMobile ? 0.36 : 0.05) + Math.sin(t * 1.1) * 0.025;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.14;
      ring1Ref.current.rotation.y = Math.sin(t * 0.6) * 0.25;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.1;
      ring2Ref.current.rotation.x = 0.38 + Math.cos(t * 0.5) * 0.15;
    }
  });

  const posX = isMobile ? 0 : 1.18;
  const scale = isMobile ? 0.72 : 1.02;

  return (
    <group position={[posX, 0, 0]} scale={scale}>
      <group ref={groupRef}>
        {/* Acoustic Voice Rings */}
        <mesh ref={ring1Ref} position={[0, 0, -0.16]}>
          <torusGeometry args={[1.18, 0.011, 16, 80]} />
          <meshStandardMaterial color="#c49e5b" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh ref={ring2Ref} position={[0, 0, -0.22]}>
          <torusGeometry args={[1.38, 0.008, 14, 90]} />
          <meshStandardMaterial color="#1f4a38" metalness={0.45} roughness={0.35} />
        </mesh>

        {/* Travertine base plinth */}
        <mesh position={[0, -0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.16, 0.1, 0.34]} />
          <meshStandardMaterial color="#ded7ca" roughness={0.55} />
        </mesh>

        {/* Matte charcoal portrait monolith */}
        <mesh
          position={[0, -0.02, 0]}
          castShadow
          onClick={(e) => {
            if (dragRef.current.suppressClick) return;
            e.stopPropagation();
            onNavigatePrograms();
          }}
          onPointerOver={() => (document.body.style.cursor = 'grab')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
        >
          <boxGeometry args={[1.22, 1.62, 0.075]} />
          <meshStandardMaterial color="#181a19" roughness={0.35} metalness={0.22} />
        </mesh>

        {/* Brushed gold bezel */}
        <mesh position={[0, -0.02, 0.038]}>
          <boxGeometry args={[1.15, 1.54, 0.01]} />
          <meshStandardMaterial color="#c49e5b" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Real Portrait Face */}
        {portraitTex && (
          <mesh position={[0, -0.02, 0.045]}>
            <planeGeometry args={[1.11, 1.5]} />
            <meshBasicMaterial map={portraitTex} toneMapped={false} />
          </mesh>
        )}

        {/* Back architectural emblem */}
        <mesh position={[0, -0.02, -0.04]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.1, 1.48]} />
          <meshStandardMaterial color="#193d2e" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Single 3D Program Book/Folio in the Programs Carousel or Opened Inspector.
 */
function ProgramBookMesh({ program }) {
  const frontTex = useMemo(() => getProgramTexture(program, 'front'), [program]);
  const backTex = useMemo(() => getProgramTexture(program, 'back'), [program]);

  return (
    <group>
      {/* Solid colored folio spine & edges */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.12, 1.5, 0.055]} />
        <meshStandardMaterial color={program.coverBg} roughness={0.4} metalness={0.14} />
      </mesh>
      {/* Gold spine edge */}
      <mesh position={[-0.562, 0, 0]}>
        <boxGeometry args={[0.012, 1.5, 0.058]} />
        <meshStandardMaterial color={program.coverAccent} metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Front artwork */}
      <mesh position={[0, 0, 0.029]}>
        <planeGeometry args={[1.09, 1.47]} />
        <meshBasicMaterial map={frontTex} toneMapped={false} />
      </mesh>
      {/* Back syllabus */}
      <mesh position={[0, 0, -0.029]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.09, 1.47]} />
        <meshBasicMaterial map={backTex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * 2. PROGRAMS CAROUSEL / INSPECTOR SCENE:
 * - Browse mode: 5 rich 3D book-folios arranged in a curved tactile carousel.
 *   Drag left/right (or use arrow buttons) to glide cleanly between programs!
 * - Opened mode: Focused folio floats into inspection space where dragging
 *   rotates it 360° smoothly to read the syllabus back.
 */
export function ProgramsCarouselScene({
  activeIdx,
  onSelectIdx,
  openedProgram,
  onOpenProgram,
  inspectTurn,
  dragRef,
}) {
  const { size } = useThree();
  const isMobile = size.width < 820;

  const itemRefs = useRef([]);
  const inspectRef = useRef();
  const smoothScroll = useRef(activeIdx);
  const smoothInspectTurn = useRef(0);

  useEffect(() => {
    if (openedProgram) {
      smoothInspectTurn.current = -0.35;
    }
  }, [openedProgram?.id]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const d = dragRef.current;

    if (openedProgram) {
      const targetTurn = inspectTurn + d.inspectTurnOffset;
      smoothInspectTurn.current = THREE.MathUtils.damp(
        smoothInspectTurn.current,
        targetTurn,
        8,
        dt
      );
      if (inspectRef.current) {
        inspectRef.current.rotation.y = smoothInspectTurn.current;
        inspectRef.current.position.x = isMobile ? 0 : -0.78;
        inspectRef.current.position.y = isMobile ? 0.54 : 0.08;
        const s = isMobile ? 0.8 : 1.15;
        inspectRef.current.scale.setScalar(s);
      }
      return;
    }

    // Carousel mode: combine target index with live drag offset
    const targetIdx = activeIdx + d.carouselOffset;
    smoothScroll.current = THREE.MathUtils.damp(smoothScroll.current, targetIdx, 8, dt);

    const spacing = isMobile ? 1.25 : 1.42;

    for (let i = 0; i < PROGRAMS.length; i++) {
      const grp = itemRefs.current[i];
      if (!grp) continue;
      const delta = i - smoothScroll.current;
      const absD = Math.abs(delta);

      grp.position.x = delta * spacing;
      grp.position.z = -absD * 0.55 + (absD < 0.35 ? 0.25 : 0);
      grp.position.y = (isMobile ? 0.28 : 0.14) - absD * 0.06;
      grp.rotation.y = THREE.MathUtils.clamp(-delta * 0.32, -0.75, 0.75);
      const scale = Math.max(0.72, (isMobile ? 0.84 : 0.96) - absD * 0.14);
      grp.scale.setScalar(scale);
    }
  });

  if (openedProgram) {
    return (
      <group
        ref={inspectRef}
        onPointerOver={() => (document.body.style.cursor = 'grab')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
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
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = 'auto')}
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
 * 3. JOURNEY TIMELINE SCENE:
 * Dramatic dark charcoal gallery with an ascending brass timeline rail and
 * 5 glowing milestone monoliths. Drag left/right to scrub through 2005 -> Present.
 */
export function JourneyTimelineScene({ activeIdx, onSelectIdx, dragRef }) {
  const { size } = useThree();
  const isMobile = size.width < 820;

  const trackRef = useRef();
  const itemRefs = useRef([]);
  const smoothScroll = useRef(activeIdx);

  const textures = useMemo(() => MILESTONES.map((m) => getMilestoneTexture(m)), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const d = dragRef.current;

    const target = activeIdx + d.carouselOffset;
    smoothScroll.current = THREE.MathUtils.damp(smoothScroll.current, target, 8, dt);

    const spacing = isMobile ? 1.55 : 1.75;
    if (trackRef.current) {
      trackRef.current.position.x = -smoothScroll.current * spacing;
      trackRef.current.position.y = isMobile ? 0.44 : 0.34;
    }

    for (let i = 0; i < MILESTONES.length; i++) {
      const grp = itemRefs.current[i];
      if (!grp) continue;
      const dist = Math.abs(i - smoothScroll.current);
      const scale = Math.max(0.76, (isMobile ? 0.82 : 1.0) - dist * 0.14);
      grp.scale.setScalar(scale);
      grp.position.z = dist < 0.45 ? 0.35 : -dist * 0.25;
    }
  });

  const spacing = isMobile ? 1.55 : 1.75;

  return (
    <group ref={trackRef}>
      {/* Ascending brushed-brass timeline bar */}
      <mesh
        position={[((MILESTONES.length - 1) * spacing) / 2, -0.35, -0.05]}
        rotation={[0, 0, 0.085]}
      >
        <boxGeometry args={[(MILESTONES.length - 1) * spacing + 1.4, 0.016, 0.016]} />
        <meshStandardMaterial color="#c9a66b" metalness={0.85} roughness={0.22} />
      </mesh>

      {MILESTONES.map((m, idx) => {
        const yStep = idx * 0.14 - 0.18;
        return (
          <group
            key={m.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            position={[idx * spacing, yStep, 0]}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = 'auto')}
            onClick={(e) => {
              if (dragRef.current.suppressClick) return;
              e.stopPropagation();
              onSelectIdx(idx);
            }}
          >
            {/* Brass node connector dot */}
            <mesh position={[0, -0.45, -0.05]}>
              <sphereGeometry args={[0.045, 20, 20]} />
              <meshStandardMaterial
                color={idx === activeIdx ? '#d8b679' : '#655a45'}
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>

            {/* Dark architectural milestone monolith */}
            <mesh castShadow>
              <boxGeometry args={[1.38, 0.88, 0.05]} />
              <meshStandardMaterial color="#1f2321" roughness={0.4} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0, 0.027]}>
              <planeGeometry args={[1.34, 0.85]} />
              <meshBasicMaterial map={textures[idx]} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * 4. CREDENTIALS SCENE:
 * Interactive floating 3D NASSCOM Brass & Emerald Certificate Plaque.
 * Drag to tilt & catch light reflections.
 */
export function CredentialsScene({ dragRef }) {
  const { size } = useThree();
  const isMobile = size.width < 820;
  const plaqueRef = useRef();
  const sealTex = useMemo(() => getCredentialSealTexture(), []);
  const rot = useRef({ y: 0.15, x: -0.04 });

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const targetY = 0.15 + d.yaw * 0.9;
    const targetX = THREE.MathUtils.clamp(-0.04 + d.pitch * 0.65, -0.45, 0.45);
    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetY, 6.5, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetX, 6.5, dt);

    if (plaqueRef.current) {
      plaqueRef.current.rotation.y = rot.current.y;
      plaqueRef.current.rotation.x = rot.current.x;
      plaqueRef.current.position.y = (isMobile ? 0.58 : 0.04) + Math.sin(t * 1.2) * 0.025;
    }
  });

  return (
    <group position={[isMobile ? 0 : -1.12, 0, 0]} scale={isMobile ? 0.64 : 0.96}>
      <group
        ref={plaqueRef}
        onPointerOver={() => (document.body.style.cursor = 'grab')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        {/* Solid brass plaque frame */}
        <mesh castShadow>
          <boxGeometry args={[1.18, 1.46, 0.052]} />
          <meshStandardMaterial color="#c49e5b" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[1.12, 1.4]} />
          <meshBasicMaterial map={sealTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.12, 1.4]} />
          <meshStandardMaterial color="#193d2e" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 5. CONNECT SCENE:
 * Physical 3D Executive Calling Card for Amit Bedi that visitors can drag to
 * spin and flip 360° while using the direct consultation panel beside it.
 */
export function ConnectCardScene({ dragRef }) {
  const { size } = useThree();
  const isMobile = size.width < 820;
  const cardRef = useRef();

  const frontTex = useMemo(() => getCallingCardTexture('front'), []);
  const backTex = useMemo(() => getCallingCardTexture('back'), []);
  const rot = useRef({ y: -0.22, x: 0.06 });

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = dragRef.current;

    const targetY = -0.22 + d.yaw * 1.4;
    const targetX = THREE.MathUtils.clamp(0.06 + d.pitch * 0.65, -0.45, 0.45);
    rot.current.y = THREE.MathUtils.damp(rot.current.y, targetY, 6.5, dt);
    rot.current.x = THREE.MathUtils.damp(rot.current.x, targetX, 6.5, dt);

    if (cardRef.current) {
      cardRef.current.rotation.y = rot.current.y;
      cardRef.current.rotation.x = rot.current.x;
      cardRef.current.position.y = (isMobile ? 0.64 : 0.06) + Math.sin(t * 1.15) * 0.02;
    }
  });

  return (
    <group position={[isMobile ? 0 : -1.06, 0, 0]} scale={isMobile ? 0.72 : 1.0}>
      <group
        ref={cardRef}
        onPointerOver={() => (document.body.style.cursor = 'grab')}
        onPointerOut={() => (document.body.style.cursor = 'auto')}
      >
        <mesh castShadow>
          <boxGeometry args={[1.82, 1.06, 0.026]} />
          <meshStandardMaterial color="#c49e5b" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[1.79, 1.03]} />
          <meshBasicMaterial map={frontTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.015]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.79, 1.03]} />
          <meshBasicMaterial map={backTex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
