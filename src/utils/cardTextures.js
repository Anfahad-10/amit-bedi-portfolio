import * as THREE from 'three';
import { PROFILE_META } from '../data/studioData';

const textureCache = new Map();

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = text.split(' ');
  let line = '';
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      linesDrawn += 1;
      if (linesDrawn >= maxLines) return y;
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y;
}

function drawMotif(ctx, motif, accent, w, h) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 3;

  const cx = w * 0.5;
  const cy = h * 0.42;

  if (motif === 'waves') {
    for (let r = 42; r <= 260; r += 32) {
      ctx.beginPath();
      ctx.arc(cx - 58, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 68, cy, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (motif === 'arches') {
    for (let i = 0; i < 6; i++) {
      const rw = 205 - i * 26;
      ctx.beginPath();
      ctx.arc(cx, cy + 50, rw, Math.PI, 0);
      ctx.lineTo(cx + rw, cy + 190);
      ctx.moveTo(cx - rw, cy + 50);
      ctx.lineTo(cx - rw, cy + 190);
      ctx.stroke();
    }
  } else if (motif === 'spotlight') {
    const topY = cy - 170;
    const baseY = cy + 150;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx + i * 44, baseY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(cx, baseY, 220, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.arc(cx, cy + 20, 36, 0, Math.PI * 2);
    ctx.fill();
  } else if (motif === 'steps') {
    for (let i = 0; i < 6; i++) {
      const bw = 46;
      const bh = 60 + i * 42;
      const bx = cx - 165 + i * 56;
      const by = cy + 170 - bh;
      ctx.strokeRect(bx, by, bw, bh);
    }
  } else {
    const sx = cx - 190;
    const sy = cy - 140;
    for (let gx = 0; gx <= 380; gx += 47.5) {
      ctx.beginPath();
      ctx.moveTo(sx + gx, sy);
      ctx.lineTo(sx + gx, sy + 285);
      ctx.stroke();
    }
    for (let gy = 0; gy <= 285; gy += 47.5) {
      ctx.beginPath();
      ctx.moveTo(sx, sy + gy);
      ctx.lineTo(sx + 380, sy + gy);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Generates rich, high-contrast architectural book/folio cover textures
 * for each Program (front & syllabus back).
 */
export function getProgramTexture(program, side = 'front') {
  const key = `prog-${program.id}-${side}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 900;
  const h = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (side === 'front') {
    ctx.fillStyle = program.coverBg;
    ctx.fillRect(0, 0, w, h);

    // Subtle left book-spine shadow strip
    const spineGrad = ctx.createLinearGradient(0, 0, 44, 0);
    spineGrad.addColorStop(0, 'rgba(0,0,0,0.28)');
    spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 44, h);

    // Inner gold/champagne frame
    ctx.strokeStyle = program.coverAccent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.globalAlpha = 1;

    drawMotif(ctx, program.motif, program.coverAccent, w, h);

    // Eyebrow
    ctx.fillStyle = program.coverAccent;
    ctx.font = '600 26px Inter, system-ui, sans-serif';
    ctx.fillText(program.eyebrow.toUpperCase(), 74, 112);

    // Audience badge
    ctx.font = '500 22px Inter, system-ui, sans-serif';
    const bw = ctx.measureText(program.badge).width + 40;
    ctx.strokeStyle = program.coverAccent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w - 74 - bw, 80, bw, 44, 22);
    ctx.stroke();
    ctx.fillStyle = program.coverFg;
    ctx.fillText(program.badge, w - 74 - bw + 20, 110);

    // Large, super legible serif title
    ctx.fillStyle = program.coverFg;
    ctx.font = '500 72px "Cormorant Garamond", Georgia, serif';
    const lastY = wrapText(ctx, program.title, 74, h - 340, w - 148, 78, 2);

    // Subtitle
    ctx.fillStyle = 'rgba(245, 242, 235, 0.8)';
    ctx.font = '400 30px Inter, system-ui, sans-serif';
    wrapText(ctx, program.subtitle, 74, lastY + 62, w - 148, 40, 2);

    // Footer bar
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(74, h - 115);
    ctx.lineTo(w - 74, h - 115);
    ctx.stroke();

    ctx.fillStyle = 'rgba(245,242,235,0.72)';
    ctx.font = '500 24px Inter, system-ui, sans-serif';
    ctx.fillText(program.duration, 74, h - 70);

    ctx.fillStyle = program.coverAccent;
    ctx.textAlign = 'right';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText('OPEN FOLIO →', w - 74, h - 70);
    ctx.textAlign = 'left';
  } else {
    // Back side: Warm ivory paper syllabus sheet
    ctx.fillStyle = '#f6f2e9';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = program.coverBg;
    ctx.fillRect(0, 0, w, 18);

    ctx.strokeStyle = 'rgba(22, 24, 22, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 42, w - 76, h - 80);

    ctx.fillStyle = program.coverBg;
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText('CURRICULUM OVERVIEW', 74, 114);

    ctx.fillStyle = '#151716';
    ctx.font = '500 62px "Cormorant Garamond", Georgia, serif';
    wrapText(ctx, program.backTitle, 74, 194, w - 148, 68, 2);

    program.backLines.forEach((line, idx) => {
      const y = 355 + idx * 145;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(22, 24, 22, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(74, y - 58, w - 148, 102, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = program.coverBg;
      ctx.fillRect(74, y - 58, 12, 102);

      ctx.fillStyle = '#151716';
      ctx.font = '500 32px Inter, system-ui, sans-serif';
      ctx.fillText(line, 112, y + 4);
    });

    ctx.fillStyle = '#65635d';
    ctx.font = '500 24px Inter, system-ui, sans-serif';
    ctx.fillText('AMIT BEDI · COMMUNICATION ATELIER', 74, h - 72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates crisp metallic certificate seal texture for Credentials 3D object.
 */
export function getCredentialSealTexture() {
  const key = 'nasscom-seal-v2';
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 900;
  const h = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#193d2e';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#c9a66b';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, w - 80, h - 80);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 56, w - 112, h - 112);

  // Seal crest circle
  ctx.beginPath();
  ctx.arc(w / 2, 320, 125, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a66b';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, 320, 104, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a66b';
  ctx.font = '600 26px Inter, system-ui, sans-serif';
  ctx.fillText('VERIFIED CREDENTIAL', w / 2, 304);
  ctx.fillStyle = '#f5f1e8';
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('NASSCOM', w / 2, 358);

  ctx.fillStyle = '#f5f1e8';
  ctx.font = '500 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Master Trainer', w / 2, 575);
  ctx.fillText('Certified', w / 2, 650);

  ctx.strokeStyle = 'rgba(201, 166, 107, 0.45)';
  ctx.beginPath();
  ctx.moveTo(260, 710);
  ctx.lineTo(w - 260, 710);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 241, 232, 0.8)';
  ctx.font = '400 28px Inter, system-ui, sans-serif';
  ctx.fillText('Skill Development & Training Delivery', w / 2, 775);
  ctx.fillText('B.A. English Lit · Shobhit University', w / 2, 835);
  ctx.fillText('20+ Years Corporate & Campus L&D', w / 2, 895);

  ctx.fillStyle = '#c9a66b';
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  ctx.fillText('DRAG TO TILT & INSPECT', w / 2, h - 85);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates Amit Bedi's physical 3D executive calling card (front & back) for Connect.
 */
export function getCallingCardTexture(side = 'front') {
  const key = `calling-card-${side}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 1100;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (side === 'front') {
    ctx.fillStyle = '#f6f2e9';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#193d2e';
    ctx.fillRect(0, 0, 26, h);

    ctx.strokeStyle = '#c9a66b';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 48, w - 104, h - 96);

    ctx.fillStyle = '#193d2e';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText('VISITING FACULTY · L&D CONSULTANT', 96, 130);

    ctx.fillStyle = '#141615';
    ctx.font = '500 94px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(PROFILE_META.name, 96, 265);

    ctx.fillStyle = '#5e5c56';
    ctx.font = '400 30px Inter, system-ui, sans-serif';
    ctx.fillText('Communication Mastery · Public Speaking · Executive Presence', 96, 332);

    ctx.strokeStyle = 'rgba(20, 22, 21, 0.14)';
    ctx.beginPath();
    ctx.moveTo(96, 420);
    ctx.lineTo(w - 96, 420);
    ctx.stroke();

    ctx.fillStyle = '#141615';
    ctx.font = '600 30px Inter, system-ui, sans-serif';
    ctx.fillText(PROFILE_META.phone, 96, 492);
    ctx.fillStyle = '#5e5c56';
    ctx.font = '400 26px Inter, system-ui, sans-serif';
    ctx.fillText('Rajasthan, India · On-Site & Virtual', 96, 538);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#193d2e';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText('DRAG TO FLIP CARD ↻', w - 96, 538);
  } else {
    ctx.fillStyle = '#171918';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c9a66b';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9a66b';
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    ctx.fillText('PHILOSOPHY', w / 2, 165);

    ctx.fillStyle = '#f5f1e8';
    ctx.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
    wrapText(
      ctx,
      '“Great communication creates great opportunities. Confidence grows through practice.”',
      w / 2,
      270,
      w - 220,
      58,
      3
    );

    ctx.fillStyle = '#7fb59b';
    ctx.font = '500 26px Inter, system-ui, sans-serif';
    ctx.fillText('linkedin.com/in/learning-amithbedi', w / 2, 515);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates milestone monolith textures for Journey.
 */
export function getMilestoneTexture(milestone) {
  const key = `milestone-${milestone.id}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const w = 720;
  const h = 460;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#202422';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = milestone.accent;
  ctx.fillRect(0, 0, w, 12);

  ctx.strokeStyle = 'rgba(243, 239, 230, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 28, w - 48, h - 52);

  ctx.fillStyle = milestone.accent;
  ctx.font = '600 32px Inter, system-ui, sans-serif';
  ctx.fillText(milestone.year, 54, 96);

  ctx.fillStyle = 'rgba(243, 239, 230, 0.6)';
  ctx.textAlign = 'right';
  ctx.font = '500 22px Inter, system-ui, sans-serif';
  ctx.fillText(milestone.era.toUpperCase(), w - 54, 94);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f3efe6';
  ctx.font = '500 50px "Cormorant Garamond", Georgia, serif';
  const nextY = wrapText(ctx, milestone.role, 54, 195, w - 108, 56, 2);

  ctx.fillStyle = 'rgba(243, 239, 230, 0.72)';
  ctx.font = '400 26px Inter, system-ui, sans-serif';
  wrapText(ctx, milestone.org, 54, nextY + 54, w - 108, 34, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

export function getContactShadowTexture() {
  const key = 'contact-shadow-v2';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(18, 20, 18, 0.36)');
  grad.addColorStop(0.55, 'rgba(18, 20, 18, 0.12)');
  grad.addColorStop(1, 'rgba(18, 20, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  textureCache.set(key, tex);
  return tex;
}
