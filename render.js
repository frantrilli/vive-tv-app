/* Vive TV Publicaciones · motor de dibujo.
   Las plantillas de reel (sombra negra y pantalla dividida) y la portada sólida del carrusel
   replican las del Editor de redes VIVE TV. Las láminas 2 y 3 del carrusel son propias de esta app. */

const CATS = [
  { id: 'noticias', name: 'NOTICIAS', bg: '#1800ad', fg: '#ffffff', icon: false, label: 'Noticias azul' },
  { id: 'noticias-am', name: 'NOTICIAS', bg: '#ffef00', fg: '#222222', icon: false, label: 'Noticias amarillo' },
  { id: 'viral', name: 'VIRAL', bg: '#9b00ff', fg: '#ffffff', icon: false, label: 'Viral' },
  { id: 'ahora', name: 'AHORA', bg: '#ed0000', fg: '#ffffff', icon: true, label: 'Ahora' },
  { id: 'alerta', name: 'ALERTA', bg: '#ed0000', fg: '#ffffff', icon: true, label: 'Alerta' },
  { id: 'deporte', name: 'DEPORTE', bg: '#ff7301', fg: '#ffffff', icon: false, label: 'Deporte' },
];
const catById = id => CATS.find(c => c.id === id) || CATS[0];

const imgEl = src => { const i = new Image(); i.src = src; return i; };
const LG = { l: imgEl('logo_l.png'), d: imgEl('logo_d.png') };

const fT = s => `900 ${s}px Montserrat, sans-serif`;
const fB = s => `400 ${s}px Montserrat, sans-serif`;
const fBb = s => `700 ${s}px Montserrat, sans-serif`;
const fP = s => `italic 700 ${s}px Poppins, sans-serif`;

const dims = el => el ? [el.videoWidth || el.naturalWidth || el.width || 0, el.videoHeight || el.naturalHeight || el.height || 0] : [0, 0];

function setLS(c, v) { try { c.letterSpacing = v; } catch (e) {} }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
function grad(c, x, y, w, h, from, to) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, from); g.addColorStop(1, to); c.fillStyle = g; c.fillRect(x, y, w, h); }

/* m: {el, z, ox, oy}. r: {x,y,w,h}. Siempre "cover", sin deformar. */
function drawMedia(c, m, r) {
  if (!m || !m.el) return false; const [iw, ih] = dims(m.el); if (!iw) return false;
  const s = Math.max(r.w / iw, r.h / ih) * (m.z || 1), dw = iw * s, dh = ih * s;
  clampM(m, r);
  const dx = r.x + (r.w - dw) / 2 + (m.ox || 0), dy = r.y + (r.h - dh) / 2 + (m.oy || 0);
  c.save(); c.beginPath(); if (r.rad) { rr(c, r.x, r.y, r.w, r.h, r.rad); } else c.rect(r.x, r.y, r.w, r.h); c.clip();
  c.drawImage(m.el, dx, dy, dw, dh); c.restore(); return true;
}
function clampM(m, r) {
  if (!m || !m.el) return; const [iw, ih] = dims(m.el); if (!iw) return;
  const s = Math.max(r.w / iw, r.h / ih) * (m.z || 1), ex = Math.max(0, (iw * s - r.w) / 2), ey = Math.max(0, (ih * s - r.h) / 2);
  m.ox = Math.max(-ex, Math.min(ex, m.ox || 0)); m.oy = Math.max(-ey, Math.min(ey, m.oy || 0));
}

/* ---------- texto del título (como el editor, sin destacados) ---------- */
function layoutWords(c, ws, size, maxW, font) {
  c.font = font(size); setLS(c, (-0.02 * size) + 'px'); const lines = []; let line = [], w = 0; const sp = c.measureText(' ').width;
  for (const wd of ws) {
    if (wd.br) { lines.push(line); line = []; w = 0; continue; }
    const ww = c.measureText(wd.t).width;
    if (line.length && w + sp + ww > maxW) { lines.push(line); line = []; w = 0; }
    line.push({ ...wd, w: ww }); w += (line.length > 1 ? sp : 0) + ww;
  }
  if (line.length) lines.push(line); setLS(c, '0px'); return { lines, sp };
}
function plainWords(txt, caps) {
  const out = []; for (const part of String(txt || '').replace(/\*/g, '').split('\n')) {
    if (out.length) out.push({ br: true });
    for (const t of part.split(/\s+/).filter(Boolean)) out.push({ t: caps ? t.toLocaleUpperCase('es') : t });
  } return out;
}
let OVF = false;
function drawTitle(c, txt, o) {
  const ws = plainWords(txt, o.caps); if (!ws.length) return 0;
  let size = o.size, L; const minS = Math.min(o.size, o.min || o.size * 0.55);
  for (;;) { L = layoutWords(c, ws, size, o.w, o.font); const fits = L.lines.length <= o.maxLines && (!o.maxH || L.lines.length * size * o.lh <= o.maxH); if (fits || size <= minS) break; size -= 2; }
  if (L.lines.length > o.maxLines) { L.lines = L.lines.slice(0, o.maxLines); OVF = true; }
  const lh = size * o.lh, H = L.lines.length * lh;
  let y = o.anchor === 'center' ? o.y - H / 2 : o.anchor === 'bottom' ? o.y - H : o.y;
  c.font = o.font(size); c.textBaseline = 'alphabetic'; setLS(c, (-0.02 * size) + 'px'); c.fillStyle = o.color;
  for (const ln of L.lines) {
    const lw = ln.reduce((a, b) => a + b.w, 0) + L.sp * (ln.length - 1);
    let x = o.align === 'center' ? o.x + (o.w - lw) / 2 : o.x;
    for (const wd of ln) { c.fillText(wd.t, x, y + size * 0.86); x += wd.w + L.sp; }
    y += lh;
  }
  setLS(c, '0px'); return H;
}
function measureTitle(txt, o) { MC.canvas.width = 10; MC.canvas.height = 10; return drawTitle(MC, txt, { ...o, y: 0 }); }
const MC = document.createElement('canvas').getContext('2d');

/* ---------- texto rico para las láminas automáticas: **negrita** ---------- */
function richWords(txt) {
  // separa en palabras; ** cambia a negrita. Un signo pegado a la negrita ("**vía**.") queda pegado (glue).
  const out = []; let bold = false, cur = '', glue = false;
  const push = () => { if (cur) { out.push({ t: cur, b: bold, glue }); cur = ''; } glue = false; };
  const s = String(txt || '');
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '*' && s[i + 1] === '*') { const had = !!cur; push(); bold = !bold; i++; glue = had || (out.length && i + 1 < s.length && !/\s/.test(s[i + 1]) && !/\s/.test(s[i - 2] || ' ')); continue; }
    if (s[i] === '\n') { push(); out.push({ br: true }); continue; }
    if (/\s/.test(s[i])) { push(); continue; }
    cur += s[i];
  }
  push(); return out;
}
function layoutRich(c, ws, size, maxW, fonts) {
  const lines = []; let line = [], w = 0; c.font = fonts.n(size); const sp = c.measureText(' ').width;
  for (const wd of ws) {
    if (wd.br) { lines.push(line); line = []; w = 0; continue; }
    c.font = wd.b ? fonts.b(size) : fonts.n(size); const ww = c.measureText(wd.t).width;
    const g = wd.glue && line.length;
    if (!g && line.length && w + sp + ww > maxW) { lines.push(line); line = []; w = 0; }
    line.push({ ...wd, w: ww, g: !!(wd.glue && line.length) }); w += (line.length > 1 && !(wd.glue) ? sp : 0) + ww;
  }
  if (line.length) lines.push(line); return { lines, sp };
}
/* Devuelve la altura. Si draw es false solo mide. */
function richText(c, txt, o, draw = true) {
  const ws = richWords(txt); if (!ws.length) return { h: 0, size: o.size };
  let size = o.size, L;
  for (;;) { L = layoutRich(c, ws, size, o.w, o.fonts); if (L.lines.length <= o.maxLines || size <= o.min) break; size -= 1; }
  if (L.lines.length > o.maxLines) { L.lines = L.lines.slice(0, o.maxLines); OVF = true; }
  const lh = size * o.lh, H = L.lines.length * lh;
  if (draw) {
    let y = o.y; c.textBaseline = 'alphabetic';
    for (const ln of L.lines) {
      let x = o.x;
      ln.forEach((wd, j) => { if (j && !wd.g) x += L.sp; c.font = wd.b ? o.fonts.b(size) : o.fonts.n(size); c.fillStyle = wd.b ? (o.bcolor || o.color) : o.color; c.fillText(wd.t, x, y + size * 0.82); x += wd.w; });
      y += lh;
    }
  }
  return { h: H, size };
}

/* ---------- piezas de marca (idénticas al editor) ---------- */
function pill(c, x, y, h, text, font, bg, fg, o = {}) {
  c.font = font; setLS(c, '-1px'); let tw = c.measureText(text).width; const pad = o.pad ?? h * 0.45, ic = o.icon ? h * 0.62 + 12 : 0;
  if (o.maxW && o.fit) { let fs = o.size; while (tw + pad * 2 + ic > o.maxW && fs > o.size * 0.6) { fs -= 2; c.font = o.fit(fs); tw = c.measureText(text).width; } }
  let w = Math.max(o.minW || 0, tw + pad * 2 + ic); if (o.right != null) x = o.right - w;
  c.fillStyle = bg; rr(c, x, y, w, h, o.radius ?? h / 2); c.fill();
  if (o.icon) { const r = h * 0.31, cx = x + pad * 0.75 + r, cy = y + h / 2; c.strokeStyle = fg; c.lineWidth = h * 0.07; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.fillStyle = fg; c.fillRect(cx - h * 0.035, cy - r * 0.55, h * 0.07, r * 0.75); c.beginPath(); c.arc(cx, cy + r * 0.48, h * 0.045, 0, 7); c.fill(); }
  c.fillStyle = fg; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(text, x + ic + (w - ic) / 2, y + h / 2 + (o.dy || 2)); c.textAlign = 'left'; setLS(c, '0px');
  return w;
}
function canal(c, y, dark) {
  c.strokeStyle = '#999'; c.lineWidth = 2; rr(c, 45, y, 389, 59, 29.5); c.stroke();
  c.fillStyle = dark ? '#040404' : '#fdfdfd'; c.font = `700 27px Poppins, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Canal 64 de Claro TV', 45 + 389 / 2, y + 31); c.textAlign = 'left';
}
function logo(c, x, y, w, h, dark) { const im = dark ? LG.d : LG.l; if (!im.complete || !im.naturalWidth) return; const s = Math.min(w / im.naturalWidth, h / im.naturalHeight); const dw = im.naturalWidth * s, dh = im.naturalHeight * s; c.drawImage(im, x + (w - dw), y + (h - dh) / 2, dw, dh); }
function catPill(c, k, y, h, fs, right) { pill(c, 0, y, h, k.name, fP(fs), k.bg, k.fg, { right, minW: h * 3.1, icon: k.icon, pad: h * 0.38 }); }
function placeholder(c, r, txt) {
  c.save(); c.fillStyle = '#2d2d33'; if (r.rad) { rr(c, r.x, r.y, r.w, r.h, r.rad); c.fill(); } else c.fillRect(r.x, r.y, r.w, r.h);
  c.fillStyle = '#8a8a94'; c.font = '700 38px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, r.x + r.w / 2, r.y + r.h / 2); c.restore();
}

/* ---------- REEL 9:16 ---------- */
/* S: estado de la publicación (ver app.js) */
function reelRegions(S) {
  if (S.reelVar === 'split') return [{ k: 'main', x: 0, y: 0, w: 1080, h: 960 }, { k: 'frame', x: 0, y: 960, w: 1080, h: 960 }];
  return [{ k: 'main', x: 0, y: 0, w: 1080, h: 1920 }];
}
function renderReel(c, S) {
  const k = catById(S.cat);
  const title = S.titulo || 'Escribí el título';
  if (S.reelVar === 'split') {
    const [a, b] = reelRegions(S); c.fillStyle = '#222'; c.fillRect(0, 0, 1080, 1920);
    if (!drawMedia(c, S.main, a)) placeholder(c, a, 'Video');
    if (!drawMedia(c, S.frame, b)) placeholder(c, b, 'Elegí el frame');
    grad(c, 0, 0, 1080, 229, '#222222', 'rgba(0,0,0,0)');
    grad(c, 0, 700, 1080, 262, 'rgba(0,0,0,0)', '#222222'); grad(c, 0, 958, 1080, 262, '#222222', 'rgba(0,0,0,0)');
    grad(c, 0, 1560, 1080, 360, 'rgba(0,0,0,0)', '#222222');
    catPill(c, k, 180, 102, 53, 1010);
    const tO = { x: 40, y: 960, w: 1000, size: S.size, lh: 0.95, align: 'center', color: '#fdfdfd', maxLines: 4, caps: true, font: fT, anchor: 'center', min: 56 };
    const th = drawTitle(c, title, tO);
    if (S.volanta) { c.font = fT(46); setLS(c, '-1px'); const vw = Math.min(760, c.measureText(S.volanta.toLocaleUpperCase('es')).width + 64); setLS(c, '0px'); pill(c, (1080 - vw) / 2, 960 - th / 2 - 104, 78, S.volanta.toLocaleUpperCase('es'), fT(46), k.bg, k.fg, { pad: 32, fit: fT, size: 46, maxW: 760 }); }
    canal(c, 1829, false); logo(c, 764, 1812, 246, 81, false); return;
  }
  // sombra negra
  const tO = { x: 56, w: 968, size: S.size, lh: 1.06, align: 'left', color: '#fdfdfd', maxLines: 4, caps: true, font: fT, min: 56 };
  const ty = Math.min(1468, 1795 - measureTitle(title, tO));
  c.fillStyle = '#222'; c.fillRect(0, 0, 1080, 1920);
  const r = reelRegions(S)[0]; if (!drawMedia(c, S.main, r)) placeholder(c, r, 'Video vertical');
  grad(c, 0, 0, 1080, 229, '#222222', 'rgba(0,0,0,0)');
  grad(c, 0, ty - 238, 1080, 1920 - (ty - 238), 'rgba(0,0,0,0)', '#222222'); c.fillStyle = 'rgba(34,34,34,.35)'; c.fillRect(0, 1700, 1080, 220);
  catPill(c, k, 180, 102, 53, 1010);
  if (S.volanta) pill(c, 51, ty - 110, 89, S.volanta.toLocaleUpperCase('es'), fT(52), k.bg, k.fg, { pad: 36, fit: fT, size: 52, maxW: 760 });
  drawTitle(c, title, { ...tO, y: ty });
  canal(c, 1829, false); logo(c, 764, 1812, 246, 81, false);
}

/* ---------- CARRUSEL 4:5 ---------- */
const BOX_ACCENT = 0; // antes el acento iba desplazado; ahora es un contorno
function slideRegions(S, i) {
  const sl = S.slides[i]; if (!sl) return [];
  if (i === 0) return [{ k: 'm', x: 0, y: 0, w: 1080, h: 940 }];
  const L = sl._L || layoutInner(S, i); return [{ k: 'm', ...L.box }];
}
function renderSlide(c, S, i) {
  const k = catById(S.cat), sl = S.slides[i];
  c.fillStyle = '#222'; c.fillRect(0, 0, 1080, 1350);
  if (i === 0) {
    // portada "sólido" del editor; con más de una lámina lleva una bajada con flecha que invita a deslizar
    const r = { x: 0, y: 0, w: 1080, h: 940 }; if (!drawMedia(c, sl.m, r)) placeholder(c, r, 'Foto de portada');
    grad(c, 0, 0, 1080, 140, '#222222', 'rgba(0,0,0,0)'); grad(c, 0, 730, 1080, 212, 'rgba(0,0,0,0)', '#222222'); c.fillStyle = '#222'; c.fillRect(0, 926, 1080, 424);
    catPill(c, k, 46, 89, 46, 1038);
    if (S.volanta) pill(c, 63, 879, 82, S.volanta.toLocaleUpperCase('es'), fT(50), k.bg, k.fg, { pad: 34, fit: fT, size: 50, maxW: 560 });
    const baj = S.pages > 1 && (S.bajada || '').trim();
    const th = drawTitle(c, S.titulo || 'Escribí el título', { x: 72, y: 990, w: 936, size: S.sizeC, lh: 1.0, align: 'left', color: '#ffffff', maxLines: baj ? 3 : 4, caps: true, font: fT, min: 48, maxH: baj ? 172 : 232 });
    if (baj) swipeHint(c, baj, Math.min(990 + th + 28, 1168), k);
    if (S.pages > 1) counter(c, 0, S.pages);
    canal(c, 1258, false); logo(c, 759, 1230, 261, 86, false); return;
  }
  const L = layoutInner(S, i); sl._L = L;
  // fondo: la misma foto de la lámina, desenfocada y detrás de una capa gris translúcida
  if (sl.m && sl.m.el) {
    c.save(); try { c.filter = 'blur(10px)'; } catch (e) {}
    drawMedia(c, { el: sl.m.el, z: 1.08, ox: 0, oy: 0 }, { x: 0, y: 0, w: 1080, h: 1350 });
    c.restore(); c.fillStyle = 'rgba(30,30,34,.82)'; c.fillRect(0, 0, 1080, 1350);
  }
  catPill(c, k, 46, 89, 46, 1038);
  counter(c, i, S.pages);
  // recuadro de foto con contorno del color de la categoría
  const b = L.box;
  if (!drawMedia(c, sl.m, b)) placeholder(c, b, 'Foto de la lámina');
  c.strokeStyle = k.bg; c.lineWidth = 8; rr(c, b.x - 4, b.y - 4, b.w + 8, b.h + 8, b.rad + 4); c.stroke();
  // etiqueta
  if (sl.etiqueta) pill(c, L.tag.x, L.tag.y, 64, sl.etiqueta.toLocaleUpperCase('es'), fT(34), k.bg, k.fg, { pad: 28, radius: 12, fit: fT, size: 34, maxW: 700 });
  // titular suelto
  if (sl.titular) richText(c, sl.titular, { ...L.tit, fonts: { n: fT, b: fT }, color: '#ffffff', lh: 1.02, maxLines: 3, min: 40 });
  // texto en contenedor
  if (sl.texto) {
    const t = L.txt;
    if (L.inv) { c.fillStyle = '#fdfdfd'; rr(c, t.bx, t.by, t.bw, t.bh, 22); c.fill(); }
    else { c.fillStyle = 'rgba(255,255,255,.08)'; rr(c, t.bx, t.by, t.bw, t.bh, 22); c.fill(); c.fillStyle = k.bg; rr(c, t.bx, t.by, 12, t.bh, [22, 0, 0, 22]); c.fill(); }
    richText(c, sl.texto, { x: t.x, y: t.y, w: t.w, size: t.size, lh: 1.22, maxLines: 7, min: 28, fonts: { n: fB, b: fBb }, color: L.inv ? '#3a3a40' : '#d9d9de', bcolor: L.inv ? '#0a0a0a' : '#ffffff' });
  }
  canal(c, 1258, false); logo(c, 759, 1230, 261, 86, false);
}
/* Bajada de portada + flecha: invita a pasar a la lámina siguiente */
function swipeHint(c, txt, y, k) {
  const X = 72, AW = 64, GAP = 22; let size = 38;
  c.textBaseline = 'middle';
  for (; size > 26; size -= 2) { c.font = fBb(size); if (c.measureText(txt).width <= 936 - AW - GAP) break; }
  c.font = fBb(size); let t = txt; while (c.measureText(t).width > 936 - AW - GAP && t.length > 4) t = t.slice(0, -2).trimEnd() + '…';
  const tw = c.measureText(t).width, cy = y + 26;
  c.fillStyle = '#e8e8ec'; c.fillText(t, X, cy);
  // flecha en círculo del color de la categoría
  const ax = X + tw + GAP + AW / 2;
  c.fillStyle = k.bg; c.beginPath(); c.arc(ax, cy, AW / 2, 0, Math.PI * 2); c.fill();
  c.strokeStyle = k.fg; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(ax - 14, cy); c.lineTo(ax + 13, cy); c.moveTo(ax + 2, cy - 12); c.lineTo(ax + 14, cy); c.lineTo(ax + 2, cy + 12); c.stroke();
  c.lineCap = 'butt'; c.lineJoin = 'miter';
}
function counter(c, i, n) {
  c.font = fP(30); c.fillStyle = 'rgba(255,255,255,.7)'; c.textBaseline = 'middle'; c.fillText(`${String(i + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}`, 63, 46 + 44.5);
}
/* Calcula la grilla de las láminas 2 y 3. Margen 63, columna 954, zona útil y=160..1205 */
function layoutInner(S, i) {
  const sl = S.slides[i]; const X = 63, W = 954 - BOX_ACCENT, TOP = 168, BOT = 1200;
  const tw = W - 80; // ancho de texto dentro del contenedor (padding 44 + barra)
  const measure = (size) => richText(MC, sl.texto || '', { x: 0, y: 0, w: tw, size, lh: 1.22, maxLines: 7, min: 28, fonts: { n: fB, b: fBb } }, false);
  const titH = sl.titular ? richText(MC, sl.titular, { x: 0, y: 0, w: W, size: 56, lh: 1.02, maxLines: 3, min: 40, fonts: { n: fT, b: fT } }, false).h : 0;
  let tsz = 36, tm = measure(tsz);
  const tagH = sl.etiqueta ? 64 : 0;
  if (i === 1) {
    // A: foto arriba, etiqueta montada sobre el borde, titular suelto y texto en contenedor oscuro
    let txtBlock = sl.texto ? tm.h + 72 : 0;
    let boxH = BOT - TOP - (tagH ? tagH / 2 + 30 : 30) - titH - (sl.titular ? 28 : 0) - txtBlock;
    while (boxH < 420 && tsz > 28) { tsz -= 2; tm = measure(tsz); txtBlock = sl.texto ? tm.h + 72 : 0; boxH = BOT - TOP - (tagH ? tagH / 2 + 30 : 30) - titH - (sl.titular ? 28 : 0) - txtBlock; }
    boxH = Math.min(620, Math.max(360, boxH));
    const box = { x: X, y: TOP, w: W, h: boxH, rad: 26 };
    let y = TOP + boxH;
    const tag = { x: X + 32, y: y - 32 };
    y += tagH ? tagH / 2 + 30 : 30;
    const tit = { x: X, y, w: W, size: 56 };
    y += titH + (sl.titular ? 28 : 0);
    const txt = { bx: X, by: y, bw: W, bh: tm.h + 72, x: X + 48, y: y + 36, w: tw, size: tm.size };
    // centrar verticalmente el bloque inferior si sobra aire
    const spare = BOT - (y + (sl.texto ? tm.h + 72 : 0)); if (spare > 0) { const d = Math.min(spare, 40); tit.y += d / 2; txt.by += d / 2; txt.y += d / 2; }
    return { box, tag, tit, txt, inv: false };
  }
  // B: etiqueta y titular arriba, texto en contenedor claro, foto abajo
  let y = TOP;
  const tag = { x: X, y };
  y += tagH ? tagH + 26 : 0;
  const tit = { x: X, y, w: W, size: 56 };
  y += titH + (sl.titular ? 30 : 0);
  let txtH = sl.texto ? tm.h + 72 : 0;
  let boxH = BOT - y - txtH - (sl.texto ? 30 : 0);
  while (boxH < 400 && tsz > 28) { tsz -= 2; tm = measure(tsz); txtH = sl.texto ? tm.h + 72 : 0; boxH = BOT - y - txtH - (sl.texto ? 30 : 0); }
  boxH = Math.max(320, boxH);
  const txt = { bx: X, by: y, bw: W, bh: txtH, x: X + 44, y: y + 36, w: tw + 8, size: tm.size };
  y += txtH + (sl.texto ? 30 : 0);
  const box = { x: X, y, w: W, h: Math.min(boxH, BOT - y), rad: 26 };
  return { box, tag, tit, txt, inv: true };
}

/* ---------- MP4 sin fragmentar (copiado del editor) ---------- */
function fmp4ToMp4(buf) {
  const d = new DataView(buf), u8 = new Uint8Array(buf), L = buf.byteLength;
  const str = o => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
  const kids = (s, e) => { const r = []; let o = s; while (o + 8 <= e) { let sz = d.getUint32(o), h = 8; const t = str(o + 4); if (sz === 1) { sz = Number(d.getBigUint64(o + 8)); h = 16; } else if (sz === 0) sz = e - o; if (sz < h || o + sz > e) break; r.push({ t, o, s: o + h, e: o + sz }); o += sz; } return r; };
  const find = (arr, t) => arr.find(b => b.t === t), all = (arr, t) => arr.filter(b => b.t === t);
  const top = kids(0, L); const moov = find(top, 'moov'); if (!moov) throw new Error('no moov');
  const mk = kids(moov.s, moov.e); const mvex = find(mk, 'mvex'); if (!mvex) return null;
  const trex = {}; for (const b of all(kids(mvex.s, mvex.e), 'trex')) { const id = d.getUint32(b.s + 4); trex[id] = { sdi: d.getUint32(b.s + 8), dur: d.getUint32(b.s + 12), size: d.getUint32(b.s + 16), flags: d.getUint32(b.s + 20) }; }
  const raw = b => u8.subarray(b.o, b.e);
  const tracks = {}; const order = [];
  for (const tb of all(mk, 'trak')) {
    const tk = kids(tb.s, tb.e); const tkhd = find(tk, 'tkhd'); const v = u8[tkhd.s]; const id = d.getUint32(tkhd.s + (v ? 20 : 12));
    const wh = u8.slice(tkhd.e - 8, tkhd.e); const mdia = find(tk, 'mdia'); const mk2 = kids(mdia.s, mdia.e); const mdhd = find(mk2, 'mdhd'); const mv = u8[mdhd.s]; const ts = d.getUint32(mdhd.s + (mv ? 20 : 12));
    const lang = d.getUint16(mdhd.s + (mv ? 32 : 20)); const hdlr = find(mk2, 'hdlr'); const htype = str(hdlr.s + 8); const minf = find(mk2, 'minf'); const mi = kids(minf.s, minf.e);
    const stbl = find(mi, 'stbl'); const stsd = find(kids(stbl.s, stbl.e), 'stsd');
    tracks[id] = { id, wh, ts, lang, htype, hdlr: raw(hdlr), mhd: raw(mi.find(b => b.t === 'vmhd' || b.t === 'smhd' || b.t === 'nmhd') || { o: 0, e: 0 }), dinf: find(mi, 'dinf') ? raw(find(mi, 'dinf')) : null, stsd: raw(stsd), samples: [], next: null }; order.push(id);
  }
  for (const mf of all(top, 'moof')) {
    for (const tf of all(kids(mf.s, mf.e), 'traf')) {
      const tk = kids(tf.s, tf.e); const th = find(tk, 'tfhd'); const fl = d.getUint32(th.s) & 0xffffff; let p = th.s + 4; const id = d.getUint32(p); p += 4;
      const T = tracks[id]; if (!T) continue; const X = trex[id] || { dur: 0, size: 0, flags: 0 };
      let base = mf.o; if (fl & 1) { base = Number(d.getBigUint64(p)); p += 8; } if (fl & 2) p += 4; let ddur = X.dur, dsz = X.size, dfl = X.flags; if (fl & 8) { ddur = d.getUint32(p); p += 4; } if (fl & 0x10) { dsz = d.getUint32(p); p += 4; } if (fl & 0x20) { dfl = d.getUint32(p); p += 4; }
      const tfdt = find(tk, 'tfdt'); let dts = null; if (tfdt) { dts = u8[tfdt.s] ? Number(d.getBigUint64(tfdt.s + 4)) : d.getUint32(tfdt.s + 4); }
      if (dts == null) dts = T.next || 0;
      if (T.samples.length && T.next != null && dts !== T.next) { const ls = T.samples[T.samples.length - 1]; const nd = dts - ls.dts; if (nd > 0) ls.dur = nd; }
      let off = base;
      for (const tr of all(tk, 'trun')) {
        const tv = u8[tr.s]; const tfl = d.getUint32(tr.s) & 0xffffff; let q = tr.s + 4; const n = d.getUint32(q); q += 4;
        if (tfl & 1) { off = base + d.getInt32(q); q += 4; } let ffl = null; if (tfl & 4) { ffl = d.getUint32(q); q += 4; }
        for (let i = 0; i < n; i++) {
          let du = ddur, sz = dsz, sf = dfl, ct = 0; if (tfl & 0x100) { du = d.getUint32(q); q += 4; } if (tfl & 0x200) { sz = d.getUint32(q); q += 4; } if (tfl & 0x400) { sf = d.getUint32(q); q += 4; } else if (i === 0 && ffl != null) sf = ffl;
          if (tfl & 0x800) { ct = tv ? d.getInt32(q) : d.getUint32(q); q += 4; }
          T.samples.push({ off, sz, dur: du, dts, ct, sync: !(sf & 0x10000) }); off += sz; dts += du;
        }
      }
      T.next = dts;
    }
  }
  for (const id of order) { const S = tracks[id].samples; for (let i = 0; i < S.length - 1; i++) if (S[i].dur <= 0) { let j = i + 1; while (j < S.length && S[j].dur <= 1) j++; if (j < S.length) { S[i].dur = 1; S[j].dur -= 1; } } }
  const ids = order.filter(id => tracks[id].samples.length); if (!ids.length) return null;
  const be32 = n => { const a = new Uint8Array(4); new DataView(a.buffer).setUint32(0, n >>> 0); return a; };
  const box = (t, ...cs) => { let n = 8; for (const c of cs) n += c.length; const a = new Uint8Array(n); const v = new DataView(a.buffer); v.setUint32(0, n); for (let i = 0; i < 4; i++) a[4 + i] = t.charCodeAt(i); let o = 8; for (const c of cs) { a.set(c, o); o += c.length; } return a; };
  const fb = (t, ver, flags, ...cs) => box(t, be32(((ver & 255) << 24) | flags), ...cs);
  const u32a = arr => { const a = new Uint8Array(arr.length * 4); const v = new DataView(a.buffer); arr.forEach((x, i) => v.setUint32(i * 4, x >>> 0)); return a; };
  const i32a = arr => { const a = new Uint8Array(arr.length * 4); const v = new DataView(a.buffer); arr.forEach((x, i) => v.setInt32(i * 4, x | 0)); return a; };
  const matrix = u32a([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000]);
  const all2 = []; for (const id of ids) { const T = tracks[id]; T.samples.forEach(s => all2.push({ T, s, t: s.dts / T.ts })); }
  all2.sort((a, b) => a.t - b.t);
  const ftyp = box('ftyp', new Uint8Array([105, 115, 111, 109]), be32(512), new Uint8Array([105, 115, 111, 109, 105, 115, 111, 50, 97, 118, 99, 49, 109, 112, 52, 49]));
  let dataSize = 0; for (const x of all2) dataSize += x.s.sz;
  const big = dataSize + 16 > 0xffffffff;
  const build = (mdatStart) => {
    let o = mdatStart + (big ? 16 : 8); const offs = new Map(); for (const x of all2) { offs.set(x.s, o); o += x.s.sz; }
    let movDur = 0; const traks = [];
    for (const id of ids) {
      const T = tracks[id]; const S = T.samples; const tdur = S.reduce((a, s) => a + s.dur, 0); const md = Math.round(tdur / T.ts * 1000); movDur = Math.max(movDur, md);
      const st = []; for (const s of S) { const l = st.length; if (l && st[l - 1] === s.dur) st[l - 2]++; else st.push(1, s.dur); }
      const stts = fb('stts', 0, 0, u32a([st.length / 2, ...st]));
      let ctts = null; if (S.some(s => s.ct)) { const neg = S.some(s => s.ct < 0); const c = []; for (const s of S) { const l = c.length; if (l && c[l - 1] === s.ct) c[l - 2]++; else c.push(1, s.ct); } ctts = fb('ctts', neg ? 1 : 0, 0, i32a([c.length / 2, ...c])); }
      let stss = null; if (T.htype === 'vide' && S.some(s => !s.sync)) { const k = []; S.forEach((s, i) => { if (s.sync) k.push(i + 1); }); stss = fb('stss', 0, 0, u32a([k.length, ...k])); }
      const stsc = fb('stsc', 0, 0, u32a([1, 1, 1, 1])); const stsz = fb('stsz', 0, 0, u32a([0, S.length, ...S.map(s => s.sz)]));
      let stco; if (big) { const a = new Uint8Array(8 + S.length * 8); const v = new DataView(a.buffer); v.setUint32(4, S.length); S.forEach((s, i) => v.setBigUint64(8 + i * 8, BigInt(offs.get(s)))); stco = box('co64', a); } else stco = fb('stco', 0, 0, u32a([S.length, ...S.map(s => offs.get(s))]));
      const stbl = box('stbl', T.stsd, stts, ...(ctts ? [ctts] : []), ...(stss ? [stss] : []), stsc, stsz, stco);
      const minf = box('minf', ...(T.mhd.length ? [T.mhd] : []), T.dinf || box('dinf', fb('dref', 0, 0, be32(1), fb('url ', 0, 1))), stbl);
      const mdhd = fb('mdhd', 0, 0, u32a([0, 0, T.ts, tdur]), new Uint8Array([T.lang >> 8, T.lang & 255, 0, 0]));
      const mdia = box('mdia', mdhd, T.hdlr, minf);
      const tkhd = fb('tkhd', 0, 3, u32a([0, 0, T.id, 0, md, 0, 0]), new Uint8Array([0, 0, 0, 0, T.htype === 'soun' ? 1 : 0, 0, 0, 0]), matrix, T.wh);
      const S0 = S[0].dts; let edts = []; if (S0 > 0) { const e = fb('elst', 0, 0, u32a([2, Math.round(S0 / T.ts * 1000), 0xffffffff, 0x10000, md, 0, 0x10000])); edts = [box('edts', e)]; }
      traks.push(box('trak', tkhd, ...edts, mdia));
    }
    const mvhd = fb('mvhd', 0, 0, u32a([0, 0, 1000, movDur, 0x10000]), new Uint8Array([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), matrix, new Uint8Array(24), be32(Math.max(...ids) + 1));
    return box('moov', mvhd, ...traks);
  };
  let moovB = build(0); moovB = build(ftyp.length + moovB.length);
  const mdh = big ? (() => { const a = new Uint8Array(16); const v = new DataView(a.buffer); v.setUint32(0, 1); a.set([109, 100, 97, 116], 4); v.setBigUint64(8, BigInt(dataSize + 16)); return a; })() : box('mdat').slice(0, 8);
  if (!big) new DataView(mdh.buffer).setUint32(0, dataSize + 8);
  const out = [ftyp, moovB, mdh]; for (const x of all2) out.push(u8.subarray(x.s.off, x.s.off + x.s.sz));
  return out;
}
async function fixMp4(b) { if (!b || b.type !== 'video/mp4') return b; try { const parts = fmp4ToMp4(await b.arrayBuffer()); return parts ? new Blob(parts, { type: 'video/mp4' }) : b; } catch (e) { console.warn('remux', e); return b; } }
