import * as THREE from 'three';
import { PROFILE_META, CREDENTIALS_DATA } from '../data/studioData';

const textureRegistry = new Map();
let fontsHookAttached = false;

function ensureFontRedrawHook() {
  if (fontsHookAttached || typeof document === 'undefined' || !document.fonts?.ready) return;
  fontsHookAttached = true;
  document.fonts.ready.then(() => {
    textureRegistry.forEach((entry) => {
      const ctx = entry.canvas.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
      entry.draw(ctx, entry.canvas.width, entry.canvas.height);
      entry.tex.needsUpdate = true;
    });
  });
}

function getOrCreateTexture(key, width, height, drawFn) {
  ensureFontRedrawHook();
  const existing = textureRegistry.get(key);
  if (existing) return existing.tex;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  textureRegistry.set(key, { tex, canvas, draw: drawFn });
  return tex;
}

function redrawTexture(key, newDrawFn) {
  const entry = textureRegistry.get(key);
  if (!entry) return;
  if (newDrawFn) entry.draw = newDrawFn;
  const ctx = entry.canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
  entry.draw(ctx, entry.canvas.width, entry.canvas.height);
  entry.tex.needsUpdate = true;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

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
  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, y);
  }
  return y;
}

function drawMotif(ctx, motif, accent, w, h) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2.5;

  const cx = w * 0.5;
  const cy = h * 0.4;

  if (motif === 'waves') {
    for (let r = 42; r <= 260; r += 34) {
      ctx.beginPath();
      ctx.arc(cx - 56, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 66, cy, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (motif === 'arches') {
    for (let i = 0; i < 6; i++) {
      const rw = 205 - i * 26;
      ctx.beginPath();
      ctx.arc(cx, cy + 44, rw, Math.PI, 0);
      ctx.lineTo(cx + rw, cy + 184);
      ctx.moveTo(cx - rw, cy + 44);
      ctx.lineTo(cx - rw, cy + 184);
      ctx.stroke();
    }
  } else if (motif === 'spotlight') {
    const topY = cy - 170;
    const baseY = cy + 148;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx + i * 44, baseY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(cx, baseY, 215, 32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.38;
    ctx.beginPath();
    ctx.arc(cx, cy + 18, 34, 0, Math.PI * 2);
    ctx.fill();
  } else if (motif === 'steps') {
    for (let i = 0; i < 6; i++) {
      const bw = 46;
      const bh = 60 + i * 40;
      const bx = cx - 165 + i * 56;
      const by = cy + 168 - bh;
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
 * Portrait Monolith Front (900x1200, exact 3:4).
 * Immediately renders an architectural AB monogram placeholder, then seamlessly
 * updates in-place once the portrait image loads.
 */
let loadedPortraitImg = null;
let portraitLoadStarted = false;

function drawPortraitFace(ctx, cw, ch) {
  const boxH = 975;
  ctx.fillStyle = '#151817';
  ctx.fillRect(0, 0, cw, ch);

  if (loadedPortraitImg) {
    const scale = Math.max(cw / loadedPortraitImg.width, boxH / loadedPortraitImg.height);
    const dw = loadedPortraitImg.width * scale;
    const dh = loadedPortraitImg.height * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cw, boxH);
    ctx.clip();
    ctx.drawImage(loadedPortraitImg, (cw - dw) / 2, (boxH - dh) / 2, dw, dh);
    // Subtle bottom vignette for seamless transition into nameplate
    const vig = ctx.createLinearGradient(0, boxH - 170, 0, boxH);
    vig.addColorStop(0, 'rgba(18, 21, 20, 0)');
    vig.addColorStop(1, 'rgba(18, 21, 20, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, boxH - 170, cw, 170);
    ctx.restore();
  } else {
    const bgGrad = ctx.createRadialGradient(cw / 2, boxH * 0.44, 40, cw / 2, boxH * 0.48, 560);
    bgGrad.addColorStop(0, '#234a39');
    bgGrad.addColorStop(1, '#12221b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, boxH);

    ctx.strokeStyle = 'rgba(197, 160, 89, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cw / 2, boxH * 0.48, 170, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#c5a059';
    ctx.font = '500 132px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('AB', cw / 2, boxH * 0.53);
    ctx.textAlign = 'left';
  }

  // Architectural brass nameplate
  ctx.fillStyle = '#171a18';
  ctx.fillRect(0, boxH, cw, ch - boxH);
  ctx.fillStyle = '#c5a059';
  ctx.fillRect(0, boxH, cw, 4);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4efe6';
  ctx.font = '500 52px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('AMIT BEDI', cw / 2, boxH + 92);
  ctx.fillStyle = '#c5a059';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('COMMUNICATION & L&D CONSULTANT', cw / 2, boxH + 144);
  ctx.fillStyle = 'rgba(244, 239, 230, 0.55)';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText('20+ YEARS · NASSCOM MASTER TRAINER', cw / 2, boxH + 184);
  ctx.textAlign = 'left';
}

export function getPortraitMonolithTexture() {
  const key = 'studio-portrait-front-v3';
  const tex = getOrCreateTexture(key, 900, 1200, drawPortraitFace);

  if (!portraitLoadStarted && typeof Image !== 'undefined') {
    portraitLoadStarted = true;
    const rawPath = PROFILE_META.portraitUrl || '/images/amit-portrait.jpg';
    const base = import.meta.env.BASE_URL || '/';
    const resolvedSrc = rawPath.startsWith('http')
      ? rawPath
      : `${base}${rawPath.replace(/^\/+/, '')}`;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedPortraitImg = img;
      redrawTexture(key, drawPortraitFace);
    };
    img.onerror = () => {
      // Retain clean monogram fallback
    };
    img.src = resolvedSrc;
  }

  return tex;
}

/**
 * Portrait Monolith Back (900x1200, exact 3:4).
 */
export function getPortraitMonolithBackTexture() {
  return getOrCreateTexture('studio-portrait-back-v3', 900, 1200, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1a3f2f');
    grad.addColorStop(1, '#10251c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(197, 160, 89, 0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.lineWidth = 1;
    ctx.strokeRect(58, 58, w - 116, h - 116);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#c5a059';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText('THE COMMUNICATION ATELIER', w / 2, 168);

    // Emblem ring
    ctx.strokeStyle = '#c5a059';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w / 2, 360, 96, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f4efe6';
    ctx.font = '500 84px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('AB', w / 2, 386);

    ctx.fillStyle = '#f4efe6';
    ctx.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
    wrapText(
      ctx,
      '“Confidence grows through practice. Every learner already has something worth saying.”',
      w / 2,
      575,
      w - 190,
      58,
      4
    );

    ctx.strokeStyle = 'rgba(197, 160, 89, 0.45)';
    ctx.beginPath();
    ctx.moveTo(260, 875);
    ctx.lineTo(w - 260, 875);
    ctx.stroke();

    ctx.fillStyle = '#c5a059';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText('IBM DAKSH · CONVERGYS · VAĒSO', w / 2, 945);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.78)';
    ctx.font = '400 24px Inter, system-ui, sans-serif';
    ctx.fillText('NIIT · Neemrana University · Rajasthan', w / 2, 998);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.5)';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    ctx.fillText('CLICK TO EXPLORE PROGRAMS', w / 2, h - 98);
    ctx.textAlign = 'left';
  });
}

/**
 * Program Folio Front & Back Textures (900x1200, exact 3:4).
 */
export function getProgramTexture(program, side = 'front') {
  const key = `prog-${program.id}-${side}-v3`;
  return getOrCreateTexture(key, 900, 1200, (ctx, w, h) => {
    if (side === 'front') {
      ctx.fillStyle = program.coverBg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural light vignette
      const sheen = ctx.createRadialGradient(w * 0.72, h * 0.22, 40, w * 0.5, h * 0.48, 860);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      sheen.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);

      // Book spine groove & shadow
      const spineGrad = ctx.createLinearGradient(0, 0, 48, 0);
      spineGrad.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
      spineGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.08)');
      spineGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spineGrad;
      ctx.fillRect(0, 0, 48, h);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.lineTo(46, h);
      ctx.stroke();

      // Inner champagne/gold frame
      ctx.strokeStyle = program.coverAccent;
      ctx.globalAlpha = 0.48;
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 42, w - 98, h - 84);
      ctx.globalAlpha = 1;

      drawMotif(ctx, program.motif, program.coverAccent, w, h);

      // Eyebrow
      ctx.fillStyle = program.coverAccent;
      ctx.font = '600 24px Inter, system-ui, sans-serif';
      ctx.fillText(program.eyebrow.toUpperCase(), 88, 114);

      // Audience pill badge
      ctx.font = '500 21px Inter, system-ui, sans-serif';
      const bw = ctx.measureText(program.badge).width + 38;
      ctx.strokeStyle = program.coverAccent;
      ctx.lineWidth = 1.8;
      drawRoundedRectPath(ctx, w - 74 - bw, 82, bw, 42, 21);
      ctx.stroke();
      ctx.fillStyle = program.coverFg;
      ctx.fillText(program.badge, w - 74 - bw + 19, 110);

      // Large editorial serif title
      ctx.fillStyle = program.coverFg;
      ctx.font = '500 72px "Cormorant Garamond", Georgia, serif';
      const lastY = wrapText(ctx, program.title, 88, h - 348, w - 166, 76, 2);

      // Subtitle
      ctx.fillStyle = 'rgba(245, 242, 235, 0.84)';
      ctx.font = '400 29px Inter, system-ui, sans-serif';
      wrapText(ctx, program.subtitle, 88, lastY + 58, w - 166, 40, 2);

      // Footer rule & metadata
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(88, h - 116);
      ctx.lineTo(w - 74, h - 116);
      ctx.stroke();

      ctx.fillStyle = 'rgba(245, 242, 235, 0.76)';
      ctx.font = '500 23px Inter, system-ui, sans-serif';
      ctx.fillText(program.duration, 88, h - 72);

      ctx.fillStyle = program.coverAccent;
      ctx.textAlign = 'right';
      ctx.font = '600 23px Inter, system-ui, sans-serif';
      ctx.fillText('INSPECT FOLIO →', w - 74, h - 72);
      ctx.textAlign = 'left';
    } else {
      // Back side: Warm cotton-ivory syllabus sheet
      ctx.fillStyle = '#f6f2e9';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = program.coverBg;
      ctx.fillRect(0, 0, w, 20);

      ctx.strokeStyle = 'rgba(21, 23, 22, 0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 46, w - 84, h - 88);

      ctx.fillStyle = program.coverBg;
      ctx.font = '600 23px Inter, system-ui, sans-serif';
      ctx.fillText('CURRICULUM OVERVIEW', 78, 118);

      ctx.fillStyle = '#151716';
      ctx.font = '500 62px "Cormorant Garamond", Georgia, serif';
      wrapText(ctx, program.backTitle, 78, 198, w - 156, 68, 2);

      program.backLines.forEach((line, idx) => {
        const y = 352 + idx * 144;
        const cardX = 78;
        const cardY = y - 56;
        const cardW = w - 156;
        const cardH = 104;

        ctx.save();
        drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip();

        // Clipped left accent bar (no sharp corner overhang!)
        ctx.fillStyle = program.coverBg;
        ctx.fillRect(cardX, cardY, 12, cardH);
        ctx.restore();

        drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 16);
        ctx.strokeStyle = 'rgba(21, 23, 22, 0.12)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#151716';
        ctx.font = '500 31px Inter, system-ui, sans-serif';
        ctx.fillText(line, cardX + 38, y + 6);
      });

      ctx.strokeStyle = 'rgba(21, 23, 22, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(78, h - 116);
      ctx.lineTo(w - 78, h - 116);
      ctx.stroke();

      ctx.fillStyle = '#615e57';
      ctx.font = '500 22px Inter, system-ui, sans-serif';
      ctx.fillText('AMIT BEDI · COMMUNICATION ATELIER', 78, h - 72);
      ctx.textAlign = 'right';
      ctx.fillStyle = program.coverBg;
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillText(program.eyebrow.toUpperCase(), w - 78, h - 72);
      ctx.textAlign = 'left';
    }
  });
}

/**
 * Credentials NASSCOM Plaque Front (900x1125, exact 4:5).
 */
export function getCredentialSealTexture() {
  return getOrCreateTexture('nasscom-seal-v3', 900, 1125, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1d4534');
    grad.addColorStop(1, '#11291f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c5a059';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, w - 80, h - 80);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, w - 116, h - 116);

    // Seal crest
    ctx.beginPath();
    ctx.arc(w / 2, 315, 130, 0, Math.PI * 2);
    ctx.strokeStyle = '#c5a059';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, 315, 108, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#c5a059';
    ctx.font = '600 23px Inter, system-ui, sans-serif';
    ctx.fillText('VERIFIED CREDENTIAL', w / 2, 298);
    ctx.fillStyle = '#f4efe6';
    ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('NASSCOM', w / 2, 354);

    ctx.fillStyle = '#f4efe6';
    ctx.font = '500 68px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Master Trainer', w / 2, 565);
    ctx.fillText('Certified', w / 2, 642);

    ctx.strokeStyle = 'rgba(197, 160, 89, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(250, 704);
    ctx.lineTo(w - 250, 704);
    ctx.stroke();

    ctx.fillStyle = 'rgba(244, 239, 230, 0.85)';
    ctx.font = '400 27px Inter, system-ui, sans-serif';
    ctx.fillText('Skill Development & Training Delivery', w / 2, 772);
    ctx.fillText('B.A. English Lit · Shobhit University', w / 2, 832);
    ctx.fillText('20+ Years Corporate & Campus L&D', w / 2, 892);

    ctx.fillStyle = '#c5a059';
    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.fillText('DRAG TO TILT & FLIP PLAQUE ↻', w / 2, h - 86);
    ctx.textAlign = 'left';
  });
}

/**
 * Credentials Plaque Back (900x1125, exact 4:5).
 */
export function getCredentialBackTexture() {
  return getOrCreateTexture('nasscom-seal-back-v3', 900, 1125, (ctx, w, h) => {
    ctx.fillStyle = '#f5f0e7';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c5a059';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#183c2d';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText('TEACHING PHILOSOPHY', w / 2, 148);

    ctx.fillStyle = '#151716';
    ctx.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
    wrapText(ctx, `“${PROFILE_META.philosophy}”`, w / 2, 240, w - 180, 58, 5);

    ctx.strokeStyle = 'rgba(24, 60, 45, 0.2)';
    ctx.beginPath();
    ctx.moveTo(160, 560);
    ctx.lineTo(w - 160, 560);
    ctx.stroke();

    ctx.fillStyle = '#183c2d';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText('ACADEMIC FOUNDATION', w / 2, 635);

    CREDENTIALS_DATA.education.forEach((ed, idx) => {
      const y = 715 + idx * 128;
      ctx.fillStyle = '#151716';
      ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(ed.school, w / 2, y);
      ctx.fillStyle = '#615e57';
      ctx.font = '400 23px Inter, system-ui, sans-serif';
      wrapText(ctx, ed.detail, w / 2, y + 42, w - 180, 32, 2);
    });

    ctx.fillStyle = '#183c2d';
    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.fillText('AMIT BEDI · RAJASTHAN, INDIA', w / 2, h - 86);
    ctx.textAlign = 'left';
  });
}

/**
 * Executive Calling Card Front & Back (1100x640).
 */
export function getCallingCardTexture(side = 'front') {
  return getOrCreateTexture(`calling-card-${side}-v3`, 1100, 640, (ctx, w, h) => {
    if (side === 'front') {
      ctx.fillStyle = '#f6f2e9';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#183c2d';
      ctx.fillRect(0, 0, 28, h);

      ctx.strokeStyle = '#c5a059';
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 46, w - 106, h - 92);

      ctx.fillStyle = '#183c2d';
      ctx.font = '600 23px Inter, system-ui, sans-serif';
      ctx.fillText('VISITING FACULTY · L&D CONSULTANT', 96, 128);

      ctx.fillStyle = '#141615';
      ctx.font = '500 94px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(PROFILE_META.name, 96, 260);

      ctx.fillStyle = '#5a5750';
      ctx.font = '400 29px Inter, system-ui, sans-serif';
      ctx.fillText('Communication Mastery · Public Speaking · Executive Presence', 96, 328);

      ctx.strokeStyle = 'rgba(20, 22, 21, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(96, 418);
      ctx.lineTo(w - 96, 418);
      ctx.stroke();

      ctx.fillStyle = '#141615';
      ctx.font = '600 30px Inter, system-ui, sans-serif';
      ctx.fillText(PROFILE_META.phone, 96, 490);
      ctx.fillStyle = '#5a5750';
      ctx.font = '400 25px Inter, system-ui, sans-serif';
      ctx.fillText('Rajasthan, India · On-Site & Virtual', 96, 536);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#183c2d';
      ctx.font = '600 23px Inter, system-ui, sans-serif';
      ctx.fillText('DRAG TO FLIP CARD ↻', w - 96, 536);
      ctx.textAlign = 'left';
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#191d1b');
      grad.addColorStop(1, '#111413');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#c5a059';
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, w - 96, h - 96);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#c5a059';
      ctx.font = '600 23px Inter, system-ui, sans-serif';
      ctx.fillText('PHILOSOPHY', w / 2, 158);

      ctx.fillStyle = '#f4efe6';
      ctx.font = 'italic 44px "Cormorant Garamond", Georgia, serif';
      wrapText(
        ctx,
        '“Great communication creates great opportunities. Confidence grows through practice.”',
        w / 2,
        262,
        w - 220,
        58,
        3
      );

      ctx.fillStyle = '#88bfa4';
      ctx.font = '500 26px Inter, system-ui, sans-serif';
      ctx.fillText('linkedin.com/in/learning-amithbedi', w / 2, 512);
      ctx.textAlign = 'left';
    }
  });
}

/**
 * Journey Milestone Monolith Textures (760x480) — warm ivory & forest-bronze.
 */
export function getMilestoneTexture(milestone) {
  return getOrCreateTexture(`milestone-${milestone.id}-v4`, 760, 480, (ctx, w, h) => {
    ctx.fillStyle = '#faf7f0';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#183c2d';
    ctx.fillRect(0, 0, w, 14);

    ctx.strokeStyle = 'rgba(21, 23, 22, 0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 32, w - 52, h - 58);

    ctx.fillStyle = '#183c2d';
    ctx.font = '600 32px Inter, system-ui, sans-serif';
    ctx.fillText(milestone.year, 56, 100);

    ctx.fillStyle = '#9c7c46';
    ctx.textAlign = 'right';
    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.fillText(milestone.era.toUpperCase(), w - 56, 98);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#151716';
    ctx.font = '500 50px "Cormorant Garamond", Georgia, serif';
    const nextY = wrapText(ctx, milestone.role, 56, 198, w - 112, 56, 2);

    ctx.fillStyle = '#5f5c55';
    ctx.font = '400 26px Inter, system-ui, sans-serif';
    wrapText(ctx, milestone.org, 56, nextY + 54, w - 112, 34, 2);
  });
}