/* Vive TV Noticias (app mobile). Sin login: lee data/noticias.json, que actualiza una tarea automática. */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const VOLS = ['ROSARIO', 'SANTA FE', 'REGIÓN', 'ARGENTINA', 'POLICIALES', 'POLÍTICA', 'ECONOMÍA', 'ESPECTÁCULOS', 'FÚTBOL', 'CLIMA', 'TRÁNSITO', 'SALUD', 'EDUCACIÓN', 'CULTURA'];
const TANDAS = Array.from({ length: 24 }, (_, h) => h).filter(h => h === 0 || h >= 6).map(h => String(h).padStart(2, '0') + ':12'); // cada hora salvo de 1 a 5 (pausa nocturna); publica solo si hay noticias nuevas
const MAX_REEL = 90;   // segundos máximos de un reel
const MAX_SLIDE_VID = 15; // segundos máximos de una lámina con video

let FEED = { items: [] }, FILTER = 'todas', S = null, SHOW_OLD = false;
const cv = $('cv'), cx = cv.getContext('2d');

function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => e.classList.remove('on'), 2600); }
function vHold() { let h = $('vh'); if (!h) { h = document.createElement('div'); h.id = 'vh'; document.body.appendChild(h); } return h; }
function ago(iso) {
  const d = (Date.now() - new Date(iso)) / 60000; if (!isFinite(d)) return '';
  if (d < 60) return `hace ${Math.max(1, Math.round(d))} min`; if (d < 1440) return `hace ${Math.round(d / 60)} h`; return `hace ${Math.round(d / 1440)} d`;
}
function nextTanda() { const n = new Date(); const hm = n.getHours() * 60 + n.getMinutes(); for (const t of TANDAS) { const [h, m] = t.split(':').map(Number); if (h * 60 + m > hm) return t; } return TANDAS[0]; }

/* ================= LISTA ================= */
async function loadFeed(force) {
  $('upd').textContent = 'Buscando noticias…';
  try {
    const r = await fetch('data/noticias.json' + (force ? '?t=' + Date.now() : ''), { cache: force ? 'reload' : 'no-cache' });
    if (!r.ok) throw new Error(r.status); FEED = await r.json();
  } catch (e) { if (!FEED.items.length) { $('upd').textContent = 'Sin conexión y sin noticias guardadas.'; return; } }
  $('upd').innerHTML = `Última tanda: <b>${esc(new Date(FEED.actualizado).toLocaleString('es-AR', { weekday: 'short', hour: '2-digit', minute: '2-digit' }))}</b> · próxima a las ${nextTanda()}`;
  renderFilters(); renderList();
}
function renderFilters() {
  const opts = [{ id: 'todas', label: 'Todas', bg: '#2a2a32', fg: '#fff' }, ...CATS.map(c => ({ id: c.id, label: c.label, bg: c.bg, fg: c.fg }))];
  const cnt = id => (FEED.items || []).filter(it => id === 'todas' || it.cat === id).length;
  $('filters').innerHTML = opts.map(o => `<button class="chip${FILTER === o.id ? ' on' : ''}" data-k="${o.id}" style="background:${o.bg};color:${o.fg}">${esc(o.label)}${(FEED.items || []).length ? ` · ${cnt(o.id)}` : ''}</button>`).join('');
  $('filters').querySelectorAll('button').forEach(b => b.onclick = () => { FILTER = b.dataset.k; renderFilters(); renderList(); });
}
function itemFormats(it) {
  const vids = (it.media || []).filter(m => m.kind === 'video'), imgs = (it.media || []).filter(m => m.kind === 'image');
  const f = []; if (vids.length || it.video) f.push(vids.length ? 'Reel' : 'Reel (bajar video)'); if (imgs.length || vids.some(v => v.w > v.h)) f.push('Carrusel'); return f;
}
/* Qué trae cada noticia: fotos, video directo o video sugerido para bajar */
function mediaTags(it) {
  const ms = it.media || [], nI = ms.filter(m => m.kind === 'image').length, nV = ms.filter(m => m.kind === 'video').length, t = [];
  if (nI) t.push(`<span class="mtag">📷 ${nI} ${nI > 1 ? 'fotos' : 'foto'}</span>`);
  if (nV) t.push(`<span class="mtag v">▶ ${nV > 1 ? nV + ' videos' : 'Video'}</span>`);
  if (it.video) t.push(`<span class="mtag v">▶ Video de ${esc(it.video.plataforma || 'redes')}</span>`);
  if (!t.length) t.push('<span class="mtag no">Sin foto ni video</span>');
  return t.join('');
}
/* ================= PEGAR UN LINK ================= */
/* Sin IA: r.jina.ai lee la nota (título, bajada, fotos y párrafos) y la app arma una publicación editable. */
const DAY = 864e5; // las tarjetas duran 1 día: después desaparecen solas
let MIS = []; try { MIS = JSON.parse(localStorage.getItem('misLinks') || '[]').filter(it => Date.now() - new Date(it.fecha) < DAY); } catch (e) {}
let HID = {}; try { HID = JSON.parse(localStorage.getItem('ocultas') || '{}'); for (const k in HID) if (Date.now() - HID[k] > 2 * DAY) delete HID[k]; } catch (e) {}
const saveHid = () => { try { localStorage.setItem('ocultas', JSON.stringify(HID)); } catch (e) {} };
function tandaTime(t) { const m = String(t || '').match(/^(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})$/); return m ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00-03:00`).getTime() : NaN; }
function vigente(it) { const t = tandaTime(it.tanda); return isNaN(t) || Date.now() - t < DAY; }
const saveMis = () => { try { localStorage.setItem('misLinks', JSON.stringify(MIS.slice(0, 15))); } catch (e) {} };
const SECC = [[/deport|ovacion|futbol|ole\.|tycsports|newell|central/i, 'deporte', 'DEPORTE'], [/espect|show|cultura|zoom|musica/i, 'noticias-am', 'ESPECTÁCULOS'], [/policial|seguridad/i, 'noticias', 'POLICIALES'], [/politic/i, 'noticias', 'POLÍTICA'], [/econom/i, 'noticias', 'ECONOMÍA'], [/la-ciudad|rosario/i, 'noticias', 'ROSARIO']];
function cutText(t, max) { t = t.replace(/\s+/g, ' ').trim(); if (t.length <= max) return t; const s = t.slice(0, max); const k = Math.max(s.lastIndexOf('. '), s.lastIndexOf('? '), s.lastIndexOf('! ')); return k > max * 0.45 ? s.slice(0, k + 1) : s.slice(0, s.lastIndexOf(' ')) + '…'; }
function boldKey(t) { // pone en negrita cifras y nombres propios (hasta 2), sin inventar nada
  let n = 0; return t.replace(/(\$?\d[\d.,]*\s?(%|millones|mil|kilos|años|horas|km\/h)?|[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)+)/g, m => (n++ < 2 && m.length > 2 ? `**${m.trim()}**` : m));
}
/* Videos: TikTok, Instagram, X, YouTube, Facebook, Dailymotion o un MP4. Se proponen como "video sugerido" para bajar con SaveFrom. */
const VID_RX = [
  [/https?:\/\/(?:www\.|m\.)?tiktok\.com\/@([\w.-]+)\/video\/(\d+)/, m => ({ url: `https://www.tiktok.com/@${m[1]}/video/${m[2]}`, plataforma: 'TikTok', autor: '@' + m[1] })],
  [/https?:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/, m => ({ url: `https://www.instagram.com/${m[1] === 'p' ? 'p' : 'reel'}/${m[2]}/`, plataforma: 'Instagram' })],
  [/https?:\/\/(?:www\.|mobile\.)?(?:twitter|x)\.com\/(\w+)\/status\/(\d+)/, m => ({ url: `https://x.com/${m[1]}/status/${m[2]}`, plataforma: 'X', autor: '@' + m[1] })],
  [/https?:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^"'\s]*?&(?:amp;)?)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/, m => ({ url: `https://www.youtube.com/watch?v=${m[1]}`, plataforma: 'YouTube' })],
  [/https?:\/\/(?:www\.|geo\.)?dailymotion\.com\/(?:video\/|embed\/video\/|player\/[\w.]+\?(?:[^"'\s]*?&(?:amp;)?)?video=)([a-z0-9]+)/i, m => ({ url: `https://www.dailymotion.com/video/${m[1]}`, plataforma: 'Dailymotion' })],
  [/https?:\/\/(?:www\.|m\.)?facebook\.com\/(?:[\w.]+\/videos\/[\w.-]*\/?\d+|watch\/?\?v=\d+|reel\/\d+)/, m => ({ url: m[0], plataforma: 'Facebook' })],
  [/https?:\/\/[^"'\s<>]+?\.mp4(?:\?[^"'\s<>]*)?/i, m => ({ url: m[0].replace(/&amp;/g, '&'), plataforma: 'MP4' })],
];
function findVideo(text) {
  let best = null;
  for (const [rx, f] of VID_RX) { const m = text.match(rx); if (m && (!best || m.index < best.i)) best = { i: m.index, v: f(m) }; }
  return best ? best.v : null;
}
async function videoInPage(url, title) {
  try {
    const r = await fetch('https://r.jina.ai/' + url, { headers: { 'X-Return-Format': 'html' } }); if (!r.ok) return null;
    let h = await r.text();
    const og = h.match(/<meta[^>]+property=["']og:video(?::secure_url|:url)?["'][^>]+content=["']([^"']+)/i); if (og) { const v = findVideo(og[1]); if (v) return v; }
    // desde el título de la nota, para no tomar videos de la portada o del menú
    const t = title.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const k = h.search(new RegExp('<h1[^>]*>[^<]*' + t)); if (k > 0) h = h.slice(k);
    h = h.slice(0, 60000); // los perfiles sueltos no cuentan: cada patrón pide el id del post
    return findVideo(h);
  } catch (e) { return null; }
}
async function fromLink(url) {
  const direct = findVideo(url);
  const r = await fetch('https://r.jina.ai/' + url, { headers: { Accept: 'application/json', 'X-With-Images-Summary': 'all' } });
  if (!r.ok && !direct) throw new Error(r.status === 429 ? 'Muchos pedidos seguidos: probá en un minuto.' : 'No se pudo leer esa página.');
  const d = r.ok ? ((await r.json()).data || {}) : {}; const md = d.metadata || {}; const c = d.content || '';
  let title = (md['og:title'] || d.title || '').trim();
  if (direct) { // "Cuenta on Instagram: "texto"" → autor y texto del post
    const m = title.match(/^(.+?) (?:on|en) (?:Instagram|TikTok|X|Facebook)\s*:?\s*[“"]?([\s\S]*?)[”"]?$/i);
    if (m) { if (!direct.autor) direct.autor = m[1].trim(); title = m[2].trim(); }
    if (!title || /^(tiktok|instagram|x|youtube)\b/i.test(title)) title = md['og:description'] || `Video de ${direct.plataforma}${direct.autor ? ' de ' + direct.autor : ''}`;
  }
  if (!title) throw new Error('La página no tiene una nota legible.');
  const video = direct || await videoInPage(url, title);
  if (video) { video.credito = `Video: ${video.autor || md['og:site_name'] || new URL(url).hostname.replace(/^www\./, '')}${video.plataforma !== 'MP4' ? ' en ' + video.plataforma : ''}`; video.nota = direct ? 'El link que pegaste es un video.' : 'Video que aparece en la nota. Fijate que no tenga zócalos ni logos de otro medio.'; }
  // zona de la nota: desde el título principal
  let start = c.indexOf('# ' + title.slice(0, 25)); if (start < 0) start = c.search(/^# /m); if (start < 0) start = 0;
  const body = c.slice(start, start + 12000);
  // fotos: og:image + las del cuerpo de la nota, sin íconos, miniaturas ni publicidad
  const bad = /\.svg|blob:|scorecard|pixel|logo|icon|avatar|112x62|314x176|150x|100x|adzone|doubleclick|gravatar/i;
  const fname = u => u.split('?')[0].split('/').pop().toLowerCase();
  const imgs = []; const add = u => { if (u && /^https?:/.test(u) && !bad.test(u) && !imgs.some(x => fname(x) === fname(u))) imgs.push(u); };
  add(md['og:image'] || md['twitter:image']);
  // solo fotos de esta nota: el texto alternativo comparte palabras con el título, o están pegadas al comienzo
  const words = s => new Set(String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9ñ]+/).filter(w => w.length > 3));
  const tw = words(title + ' ' + (md['og:description'] || ''));
  for (const m of body.matchAll(/!\[([^\]]*)\]\((https?:[^)\s]+)\)/g)) {
    const alt = m[1].replace(/^Image \d+(,\d+)*:?\s*/, ''); const near = m.index < 2500;
    const common = [...words(alt)].filter(w => tw.has(w)).length;
    if ((alt && common >= 2 && near) || (alt && common >= 3) || (!alt && near)) add(m[2]);
  }
  // párrafos de texto corrido
  const desc = (md['og:description'] || d.description || '').slice(0, 40);
  const paras = body.split('\n').map(l => l.trim()).filter(l => l.length > 90 && !/^[!#*|>\[-]/.test(l) && !/^\d+ de \w+ \d{4}/.test(l) && !/cookies|suscrib|newsletter|publicidad/i.test(l) && !(desc && l.includes(desc)));
  const host = new URL(d.url || url).hostname.replace(/^www\./, ''); const sec = SECC.find(s => s[0].test(url)) || [null, 'noticias', 'ROSARIO'];
  const slide = (et, p) => p ? { etiqueta: et, titular: '', texto: boldKey(cutText(p, 200)) } : null;
  return {
    id: 'link-' + Date.now(), mio: true, cat: sec[1], volanta: sec[2], titulo: cutText(title, 90), resumen: cutText(md['og:description'] || d.description || paras[0] || '', 180),
    fuente: md['og:site_name'] || host, url: d.url || url, fecha: new Date().toISOString(),
    media: imgs.slice(0, 6).map(src => ({ kind: 'image', src, fuente: md['og:site_name'] || host })),
    carrusel: [slide('Qué pasó', paras[0]), slide('Más datos', paras[1])].filter(Boolean),
    ...(video ? { video } : {}),
  };
}
function linkModal() {
  modal(`<h3>Armar desde un link</h3><p class="small">Pegá el link de una nota. Traigo el título, la bajada, las fotos y los primeros párrafos. Los textos salen tal cual de la nota (se arman sin IA): <b>reescribilos con tus palabras antes de publicar</b> y cambiá las fotos del medio por una libre u oficial si podés.</p>
    <input id="lnk" type="url" inputmode="url" placeholder="https://…" style="width:100%;font-size:16px;padding:12px;border:1px solid var(--line);border-radius:10px;background:#0f0f12;margin:12px 0">
    <div class="col"><button class="btn p" id="lnkGo">Armar publicación</button><button class="btn" id="mClose">Cancelar</button></div><p class="warn" id="lnkErr" hidden></p>`);
  $('mClose').onclick = closeModal;
  navigator.clipboard?.readText?.().then(t => { if (/^https?:\/\//.test(t) && !$('lnk').value) $('lnk').value = t.trim(); }).catch(() => {});
  $('lnkGo').onclick = async () => {
    const u = $('lnk').value.trim(); if (!/^https?:\/\/\S+\.\S+/.test(u)) { $('lnkErr').hidden = false; $('lnkErr').textContent = 'Eso no parece un link.'; return; }
    $('lnkGo').disabled = true; $('lnkGo').textContent = 'Leyendo la nota…';
    try { const it = await fromLink(u); MIS.unshift(it); saveMis(); closeModal(); renderList(); openItem(it); if (!it.media.length) toast('La nota no trae fotos: subí una.'); }
    catch (e) { $('lnkErr').hidden = false; $('lnkErr').textContent = e.message || 'No se pudo leer esa página.'; $('lnkGo').disabled = false; $('lnkGo').textContent = 'Armar publicación'; }
  };
}
function renderList() {
  const all = (FEED.items || []).filter(it => (FILTER === 'todas' || it.cat === FILTER) && vigente(it));
  const items = all.filter(it => !HID[it.id]), nHid = all.length - items.length;
  $('empty').hidden = !!items.length; $('nextT').textContent = nextTanda();
  const card = it => {
    const k = catById(it.cat), th = (it.media || []).find(m => m.kind === 'image') || (it.media || [])[0];
    const ts = th ? (th.kind === 'image' ? th.src : th.poster) : '';
    // miniatura: la primera foto que no sea de un medio (libre u oficial) si hay; una sola descarga por tarjeta
    const lib = (it.media || []).find(m => m.kind === 'image' && (m.licencia === 'libre' || m.licencia === 'oficial'));
    const thumb = ts ? `url('${esc(proxied(lib ? lib.src : ts, 320))}')` : '';
    const f = itemFormats(it);
    return `<button class="card" data-id="${esc(it.id)}"><span class="xbtn" role="button" data-x="${esc(it.id)}" title="${it.mio ? 'Eliminar' : 'Ocultar'}" aria-label="${it.mio ? 'Eliminar' : 'Ocultar'}">✕</span>
      <div class="th" style="background-image:${thumb || 'none'}">${(it.media || []).some(m => m.kind === 'video') || it.video ? `<span class="vid">▶ ${it.video ? esc(it.video.plataforma || 'VIDEO').toUpperCase() : 'VIDEO'}</span>` : ''}</div>
      <div class="meta"><div class="k"><span class="tag" style="background:${k.bg};color:${k.fg}">${esc(k.name)}</span><span class="vola">${esc(it.volanta || '')}</span>${it.mio ? '<span class="redes">TU LINK</span>' : ''}${it.soloRedes ? '<span class="redes">SOLO REDES</span>' : ''}${it.primicia ? '<span class="redes prim">PRIMICIA</span>' : ''}</div>
      <h4>${esc(it.titulo)}</h4><div class="res">${esc(it.resumen || '')}</div>
      <div class="mt">${mediaTags(it)}</div>
      <div class="fm">${it.fuente ? `<b>${esc(it.fuente)}</b> · ` : ''}${f.length ? f.join(' · ') : 'Subí tu foto o video'} · ${esc(ago(it.fecha || FEED.actualizado))}</div></div></button>`;
  };
  const isNew = it => !it.tanda || it.tanda === FEED.tanda; // sin tanda = de la última
  const nuevas = items.filter(isNew), viejas = items.filter(it => !isNew(it));
  const mis = MIS.filter(it => FILTER === 'todas' || it.cat === FILTER);
  $('list').innerHTML = (mis.length ? `<div class="lsec">Tus links · ${mis.length}</div>` + mis.map(card).join('') : '') +
    (nuevas.length && (viejas.length || mis.length) ? `<div class="lsec">Nuevas · ${nuevas.length}</div>` : '') + nuevas.map(card).join('') +
    (viejas.length ? `<button class="more" id="moreBtn">${SHOW_OLD ? 'Ocultar anteriores' : `Ver anteriores (${viejas.length})`}</button>` + (SHOW_OLD ? viejas.map(card).join('') : '') : '') +
    (nHid ? `<button class="more" id="unhideBtn">Volver a mostrar las ocultas (${nHid})</button>` : '');
  if ($('unhideBtn')) $('unhideBtn').onclick = () => { for (const it of all) delete HID[it.id]; saveHid(); renderList(); };
  $('list').querySelectorAll('.xbtn').forEach(x => x.onclick = e => {
    e.stopPropagation(); const id = x.dataset.x;
    if (MIS.some(it => it.id === id)) { MIS = MIS.filter(it => it.id !== id); saveMis(); toast('Tarjeta eliminada.'); }
    else { HID[id] = Date.now(); saveHid(); toast('Tarjeta oculta. Podés volver a mostrarla abajo de todo.'); }
    renderList();
  });
  if ($('moreBtn')) $('moreBtn').onclick = () => { SHOW_OLD = !SHOW_OLD; renderList(); };
  $('list').querySelectorAll('.card').forEach(b => b.onclick = () => openItem([...MIS, ...FEED.items].find(x => x.id === b.dataset.id)));
}

/* ================= MEDIA ================= */
const elCache = new Map();
function loadMedia(m) {
  return new Promise(res => {
    if (!m) return res(null);
    if (m.el) return res(m);
    if (m.kind === 'video') {
      const el = document.createElement('video'); el.muted = true; el.loop = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'auto'; el.crossOrigin = 'anonymous';
      el.src = m.url; vHold().appendChild(el);
      const done = () => { m.el = el; m.w = el.videoWidth; m.h = el.videoHeight; res(m); };
      const to = setTimeout(() => res(null), 20000);
      el.addEventListener('loadeddata', () => { clearTimeout(to); done(); }, { once: true }); el.addEventListener('error', () => { clearTimeout(to); res(null); }, { once: true });
      el.play().catch(() => {});
    } else {
      const el = new Image(); el.crossOrigin = 'anonymous'; el.decoding = 'async';
      let tried = false, fin = false; const end = v => { if (fin) return; fin = true; clearTimeout(to); res(v); };
      const to = setTimeout(() => end(null), 10000); // una foto trabada no puede congelar el editor
      el.onload = () => { m.el = el; m.w = el.naturalWidth; m.h = el.naturalHeight; end(m); };
      el.onerror = () => { if (m.alt && !tried) { tried = true; el.src = m.alt; return; } end(null); }; el.src = m.url;
    }
  });
}
const mk = (kind, url, extra = {}) => ({ kind, url, z: 1, ox: 0, oy: 0, ...extra });
/* Las fotos de las notas viven en otros sitios: pasan por wsrv.nl, que las achica y permite exportarlas.
   Si wsrv falla (por ejemplo, Wikimedia le limita las descargas), se prueba la foto directa: sirve si el sitio permite CORS. */
const wsrv = (src, w) => `https://wsrv.nl/?url=${encodeURIComponent(src)}&w=${w || 1600}&we&output=jpg&q=88`;
/* Sitios que permiten CORS y no conviene pasar por wsrv (Wikimedia le limita las descargas): van directo. */
const DIRECT = /^https:\/\/(upload\.wikimedia\.org|api\.openverse\.org|images\.unsplash\.com|images\.pexels\.com)\//i;
const proxied = (src, w) => !/^https?:/i.test(src) || src.startsWith(location.origin) || DIRECT.test(src) ? src : wsrv(src, w);
/* Segunda opción si la primera falla: la directa si pasó por wsrv, o wsrv si iba directa. */
const altSrc = (src, w) => !/^https?:/i.test(src) || src.startsWith(location.origin) ? null : DIRECT.test(src) ? wsrv(src, w) : src;
const isH = m => m && m.w > m.h;

/* ================= ESTADO DE LA PUBLICACIÓN ================= */
async function openItem(it) {
  if (!it) return;
  showView('vEdit'); $('ttl').textContent = it.volanta || 'Nueva publicación';
  cx.clearRect(0, 0, cv.width, cv.height); S = null; $('loading').hidden = false;
  const tok = openItem._tok = (openItem._tok || 0) + 1; // si se abre otra noticia mientras carga, esta se descarta
  const media = await Promise.all((it.media || []).map(m => loadMedia(mk(m.kind, m.kind === 'image' ? proxied(m.src) : m.src, { credit: m.credito, fuente: m.fuente, licencia: m.licencia, alt: m.kind === 'image' ? altSrc(m.src) : null }))));
  if (tok !== openItem._tok) return;
  $('loading').hidden = true;
  const failed = media.length - media.filter(Boolean).length;
  if (failed) toast(failed === 1 ? '1 foto no cargó: elegí otra de las opciones.' : `${failed} fotos no cargaron: elegí otras de las opciones.`);
  const ok = media.filter(Boolean);
  const vids = ok.filter(m => m.kind === 'video'), imgs = ok.filter(m => m.kind === 'image');
  const slideMedia = [...imgs, ...vids.filter(isH)];
  const car = (it.carrusel || []).slice(0, 2);
  S = {
    item: it, cat: it.cat || 'noticias', volanta: it.volanta || '', titulo: it.titulo || '', size: 62, sizeC: 68,
    main: vids[0] || null, frame: null, frameT: 0, trimA: 0, trimB: 0, audio: true,
    pages: Math.min(3, 1 + car.length), cur: 0, sel: 0,
    slides: [{ m: slideMedia[0] || null }, ...[0, 1].map(i => ({ etiqueta: car[i]?.etiqueta || '', titular: car[i]?.titular || '', texto: car[i]?.texto || '', m: null }))],
    pool: slideMedia,
    bajada: it.carruselBajada || (car.length ? 'Deslizá y enterate de más' : ''),
  };
  // al menos una imagen por lámina: si faltan fotos, se reutiliza otra con un encuadre distinto
  for (let i = 1; i < 3; i++) {
    const src = slideMedia[i] || slideMedia[(i) % Math.max(1, slideMedia.length)] || null;
    S.slides[i].m = src ? cloneMedia(src, slideMedia[i] ? 1 : 1.35 + 0.15 * i) : null;
  }
  if (S.slides[0].m) S.slides[0].m = cloneMedia(S.slides[0].m, 1);
  setMainVideo(S.main);
  S.fmt = S.main || it.video || !slideMedia.length ? 'reel' : 'carrusel';
  if (!S.main && !it.video && !slideMedia.length) S.fmt = 'carrusel';
  if (!S.main) S.reelVar = 'negro';
  syncUI(true); loop();
}
function cloneMedia(m, z) { const c = { ...m, z: z || 1, ox: 0, oy: 0 }; if (z > 1) c.ox = (z - 1) * 60; return c; }
function setMainVideo(m) {
  S.main = m; if (!m) return;
  S.reelVar = isH(m) ? 'split' : 'negro';
  const D = m.el.duration || 0; S.trimA = 0; S.trimB = Math.min(D, MAX_REEL); S.frameT = Math.min(D * 0.3, D);
  if (S.reelVar === 'split') grabFrame();
}
/* Frame congelado: se toma del mismo video (no se puede cargar una imagen propia) */
let frameVid = null;
function grabFrame() {
  const m = S.main; if (!m) return;
  if (!frameVid || frameVid._src !== m.url) { frameVid = document.createElement('video'); frameVid.muted = true; frameVid.playsInline = true; frameVid.preload = 'auto'; frameVid.crossOrigin = 'anonymous'; frameVid.src = m.url; frameVid._src = m.url; vHold().appendChild(frameVid); }
  const t = S.frameT;
  const snap = () => {
    const c = document.createElement('canvas'); c.width = frameVid.videoWidth; c.height = frameVid.videoHeight; c.getContext('2d').drawImage(frameVid, 0, 0);
    const prev = S.frame; S.frame = { kind: 'frame', el: c, w: c.width, h: c.height, z: prev ? prev.z : 1, ox: prev ? prev.ox : 0, oy: prev ? prev.oy : 0 }; draw();
  };
  const go = () => { frameVid.addEventListener('seeked', snap, { once: true }); try { frameVid.currentTime = Math.max(0.05, t); } catch (e) {} };
  if (frameVid.readyState >= 1) go(); else frameVid.addEventListener('loadedmetadata', go, { once: true });
}

/* ================= DIBUJO Y VISTA PREVIA ================= */
function size() { return S.fmt === 'reel' ? [1080, 1920] : [1080, 1350]; }
function draw() {
  if (!S) return; OVF = false;
  const [W, H] = size(); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  if (S.fmt === 'reel') renderReel(cx, S); else renderSlide(cx, S, S.cur);
  $('ovf').hidden = !OVF; syncCopy();
}
let raf = 0;
function loop() {
  cancelAnimationFrame(raf);
  const tick = () => {
    if (!S || !$('vEdit').classList.contains('on')) return;
    if (S.fmt === 'reel' && S.main && !TRIM_DRAG) { const v = S.main.el; if (v.currentTime < S.trimA - 0.2 || v.currentTime >= S.trimB) { try { v.currentTime = S.trimA; } catch (e) {} } if (v.paused && !EXPORTING) v.play().catch(() => {}); if (!$('trimBox').hidden) $('tph').style.left = (v.currentTime / (v.duration || 1) * 100) + '%'; }
    const vid = S.fmt === 'reel' ? !!S.main : !!(S.slides[S.cur] && S.slides[S.cur].m && S.slides[S.cur].m.kind === 'video');
    const now = performance.now(); if (!EXPORTING && (vid || now - (tick._t || 0) > 250)) { tick._t = now; draw(); }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
function regions() { return S.fmt === 'reel' ? reelRegions(S) : slideRegions(S, S.cur); }
function regMedia(r) { if (S.fmt === 'reel') return r.k === 'frame' ? S.frame : S.main; return S.slides[S.cur].m; }
function selRegion() { const rs = regions(); return rs[Math.min(S.sel, rs.length - 1)] || rs[0]; }

/* arrastrar para encuadrar */
let drag = null;
cv.addEventListener('pointerdown', e => {
  if (!S) return; const b = cv.getBoundingClientRect(), k = cv.width / b.width;
  const x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k;
  const rs = regions(); const i = rs.findIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h); if (i < 0) return;
  S.sel = i; const m = regMedia(rs[i]); if (!m) return; syncMediaUI();
  drag = { x: e.clientX, y: e.clientY, ox: m.ox, oy: m.oy, k, m }; cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => { if (!drag) return; drag.m.ox = drag.ox + (e.clientX - drag.x) * drag.k; drag.m.oy = drag.oy + (e.clientY - drag.y) * drag.k; draw(); });
cv.addEventListener('pointerup', () => { drag = null; });
cv.addEventListener('pointercancel', () => { drag = null; });

/* ================= CONTROLES ================= */
function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === id));
  $('back').hidden = id === 'vList'; $('refresh').hidden = id !== 'vList';
  if (id === 'vList') { $('ttl').textContent = 'Noticias'; cancelAnimationFrame(raf); if (S && S.main) { S.main.el.pause(); S.main.el.muted = true; } SND = false; }
  window.scrollTo(0, 0);
}
function canReel() { return !!S.main || !!S.item.video; }
function canCar() { return true; }
function syncUI(first) {
  // formato
  $('fmt').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.k === S.fmt); b.disabled = b.dataset.k === 'reel' ? !canReel() : !canCar(); });
  $('fmtNote').textContent = !S.main && S.item.video ? 'Hay un video sugerido: bajalo con SaveFrom y subilo acá abajo para armar el reel.' : !S.main ? 'Esta noticia no trae video, por eso solo sale como carrusel. Si subís un video, se habilita el reel.'
    : S.fmt === 'reel' ? (S.reelVar === 'split' ? 'Video horizontal: va en pantalla dividida, con un frame congelado abajo.' : 'Video vertical: va con la plantilla de sombra negra.') : 'Carrusel sólido, sin lámina final.';
  // categorías
  $('cats').innerHTML = CATS.map(c => `<button class="chip${S.cat === c.id ? ' on' : ''}" data-k="${c.id}" style="background:${c.bg};color:${c.fg}">${esc(c.label)}</button>`).join('');
  $('cats').querySelectorAll('button').forEach(b => b.onclick = () => { S.cat = b.dataset.k; syncUI(); draw(); });
  // láminas
  const car = S.fmt === 'carrusel';
  $('secPages').hidden = !car;
  $('pages').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.k === S.pages));
  if (S.cur >= (car ? S.pages : 1)) S.cur = 0;
  $('dots').innerHTML = car && S.pages > 1 ? Array.from({ length: S.pages }, (_, i) => `<button data-i="${i}" class="${i === S.cur ? 'on' : ''}">${i + 1}</button>`).join('') : '';
  $('dots').querySelectorAll('button').forEach(b => b.onclick = () => { S.cur = +b.dataset.i; S.sel = 0; syncUI(); draw(); });
  cv.style.height = car ? 'min(48vh,520px)' : 'min(52vh,560px)';
  // textos
  const portada = !car || S.cur === 0;
  $('secText').hidden = !portada; $('secSlide').hidden = portada;
  $('bajBox').hidden = !(car && S.cur === 0 && S.pages > 1);
  if (first || portada) {
    $('vol').value = S.volanta; $('tit').value = S.titulo; $('baj').value = S.bajada || '';
    const sz = car ? S.sizeC : S.size; $('size').min = car ? 52 : 48; $('size').max = car ? 96 : 90; $('size').value = sz; $('sizeV').textContent = sz;
  }
  if (!portada) { const sl = S.slides[S.cur]; $('sEt').value = sl.etiqueta; $('sTi').value = sl.titular; $('sTx').value = sl.texto; }
  syncSug();
  syncMediaUI();
  // fuente
  const it = S.item;
  $('srcBox').innerHTML = it.url ? `Fuente: <a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.fuente || new URL(it.url).hostname)}</a>${it.resumen ? `<br>${esc(it.resumen)}` : ''}` : esc(it.resumen || '');
  if (it.soloRedes) $('srcBox').innerHTML += '<br><b>⚠ Solo en redes:</b> no lo vimos en ningún medio. Revisalo antes de publicar.';
  if (it.primicia) $('srcBox').innerHTML += '<br><b>⚡ Primicia:</b> sale de una fuente oficial y no la vimos todavía en los medios locales. Confirmala y publicala rápido.';
  const an = it.angulo || {};
  if (an.pregunta || an.datoLocal || an.ideaNota) $('srcBox').innerHTML += '<div class="ang"><b>Ángulo propio</b>' +
    (an.pregunta ? `<div><span>Pregunta para la audiencia</span>${esc(an.pregunta)}</div>` : '') +
    (an.datoLocal ? `<div><span>Para el rosarino</span>${esc(an.datoLocal)}</div>` : '') +
    (an.ideaNota ? `<div><span>Idea de nota propia</span>${esc(an.ideaNota)}</div>` : '') + '</div>';
}
function syncMediaUI() {
  const car = S.fmt === 'carrusel';
  const r = selRegion(); const m = r ? regMedia(r) : null;
  $('mediaLbl').textContent = car ? (S.cur === 0 ? 'Foto o video de la portada' : `Foto de la lámina ${S.cur + 1}`) : (r && r.k === 'frame' ? 'Frame congelado' : 'Video');
  $('fileTxt').textContent = car ? 'Cambiar foto o video' : 'Cambiar video';
  // opciones de foto de la noticia (de la fuente y de otros medios)
  const pool = car ? (S.pool || []) : [], cur = S.slides[S.cur] && S.slides[S.cur].m;
  $('pick').hidden = pool.length < 2;
  if (pool.length > 1) {
    $('pick').innerHTML = pool.map((p, j) => `<button class="${cur && cur.url === p.url ? 'on' : ''}" data-j="${j}" aria-label="Foto ${j + 1}" style="background-image:url('${esc(p.url)}')">${p.licencia ? `<i class="lic ${esc(p.licencia)}">${p.licencia === 'libre' ? 'LIBRE' : p.licencia === 'oficial' ? 'OFICIAL' : 'MEDIO'}</i>` : ''}${p.fuente ? `<span>${esc(p.fuente)}</span>` : ''}</button>`).join('');
    $('pick').querySelectorAll('button').forEach(b => b.onclick = () => { S.slides[S.cur].m = cloneMedia(pool[+b.dataset.j], 1); syncMediaUI(); draw(); });
  }
  const cm = car && cur && (cur.credit || cur.licencia);
  $('credBox').hidden = !cm;
  if (cm) $('credTxt').innerHTML = (cur.licencia === 'medio' ? '<b>⚠ Foto de un medio, con derechos de autor.</b> Mejor usá una libre u oficial. ' : cur.licencia === 'libre' ? '<b>Foto libre:</b> poné el crédito en el copy. ' : cur.licencia === 'oficial' ? '<b>Foto oficial:</b> citá la fuente en el copy. ' : '') + esc(cur.credit || cur.fuente || '');
  $('file').accept = car ? 'image/*,video/*' : 'video/*';
  $('zoom').value = m ? m.z : 1; $('zoom').disabled = !m;
  const split = !car && S.reelVar === 'split' && S.main;
  $('frameBox').hidden = !split;
  if (split) { const D = S.main.el.duration || 1; $('frameT').max = D; $('frameT').value = S.frameT; $('frameV').textContent = fmtT(S.frameT); }
  $('trimBox').hidden = car || !S.main;
  if (!car && S.main) { trimUpd(); $('audio').checked = S.audio; sndUpd(); }
  $('mediaNote').textContent = split ? 'Tocá la mitad de arriba o la de abajo para ajustar cada una.' : car ? 'Fotos o videos horizontales.' : '';
  $('hint').textContent = car && S.cur > 0 ? 'Arrastrá la foto para encuadrarla dentro del recuadro' : 'Arrastrá la imagen para encuadrarla';
}
/* Video sugerido: link de TikTok, X o Instagram para bajar con SaveFrom y subir */
function credito(v) { return v.credito || `Video: ${v.autor || ''}${v.plataforma ? ' en ' + v.plataforma : ''}`.trim(); }
function syncSug() {
  const v = S.item.video; $('secSug').hidden = !v; if (!v) return;
  $('sugInfo').innerHTML = `<b>${esc(v.plataforma || 'Video')}</b>${v.autor ? ' · ' + esc(v.autor) : ''}${v.nota ? '<br>' + esc(v.nota) : ''}${S.main ? '<br>✓ Ya subiste un video.' : ''}`;
  $('sugOpen').href = v.url;
}
$('sugDl').onclick = () => {
  const v = S && S.item.video; if (!v) return;
  try { navigator.clipboard.writeText(v.url); } catch (e) {}
  window.open('https://es.savefrom.net/#url=' + encodeURIComponent(v.url), '_blank', 'noopener');
  toast('Copié el link por si SaveFrom te lo pide.');
};
$('sugCopy').onclick = async () => { try { await navigator.clipboard.writeText(credito(S.item.video)); toast('Crédito copiado: pegalo en el copy.'); } catch (e) { toast(credito(S.item.video)); } };
$('sugUp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const m = await loadMedia(mk('video', URL.createObjectURL(f))); if (!m) { toast('No se pudo abrir ese video.'); return; }
  if (S.main && S.main.el !== m.el) S.main.el.pause();
  setMainVideo(m); S.fmt = 'reel'; S.sel = 0; syncUI(true); draw();
};
const fmtT = t => { t = Math.max(0, t || 0); return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; };

/* Créditos de las fotos y del video que van en la publicación */
function creditos() {
  if (!S) return '';
  const used = S.fmt === 'carrusel' ? S.slides.slice(0, S.pages).map(s => s.m) : [S.main, S.frame && S.main];
  const fotos = [...new Set(used.filter(m => m && m.kind === 'image' && (m.credit || m.fuente)).map(m => m.credit ? (/foto/i.test(m.credit) ? m.credit : 'Foto: ' + m.credit) : 'Foto: ' + m.fuente))];
  const v = S.item.video && S.main && S.fmt === 'reel' ? [credito(S.item.video)] : [];
  return [...fotos, ...v].join(' · ');
}
/* Texto del posteo: título, resumen, pregunta, créditos y hashtags. Se rearma solo hasta que lo edites. */
const tagify = t => '#' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9ñÑ ]/g, '').split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
function postText() {
  const it = S.item, an = it.angulo || {}, k = catById(S.cat);
  const tags = [...new Set(['#ViveTV', '#Rosario', S.volanta && tagify(S.volanta), k.id === 'deporte' && '#Deportes'].filter(t => t && t.length > 2))];
  const cr = creditos();
  return [S.titulo, it.resumen, an.pregunta && '💬 ' + an.pregunta, cr && '📷 ' + cr, it.fuente && !it.mio && 'Fuente: ' + it.fuente, '📺 Canal 64 de Claro TV', tags.join(' ')].filter(Boolean).join('\n\n');
}
function syncCopy(force) { if (!S || (!force && S.copyEdited)) return; const t = postText(); if ($('copyTx').value !== t) $('copyTx').value = t; }
$('copyTx').oninput = () => { if (S) S.copyEdited = true; };
$('copyRe').onclick = () => { if (!S) return; S.copyEdited = false; syncCopy(true); toast('Texto rearmado.'); };
$('copyBtn').onclick = async () => { const t = $('copyTx').value; try { await navigator.clipboard.writeText(t); toast('Texto copiado: pegalo en Instagram o TikTok.'); } catch (e) { $('copyTx').select(); toast('Mantené apretado el texto para copiarlo.'); } };
/* Créditos de las fotos que van en la publicación, para pegar en el copy */
$('credCopy').onclick = async () => {
  if (!S) return;
  const t = creditos();
  if (!t) { toast('Estas fotos no traen crédito.'); return; }
  try { await navigator.clipboard.writeText(t); toast('Créditos copiados: pegalos en el copy.'); } catch (e) { toast(t); }
};
$('back').onclick = () => showView('vList');
$('linkBtn').onclick = linkModal;
$('refresh').onclick = () => loadFeed(true);
$('fmt').querySelectorAll('button').forEach(b => b.onclick = () => { if (b.disabled) return; S.fmt = b.dataset.k; S.cur = 0; S.sel = 0; syncUI(true); draw(); });
$('pages').querySelectorAll('button').forEach(b => b.onclick = () => { S.pages = +b.dataset.k; syncUI(); draw(); });
$('vol').oninput = e => { S.volanta = e.target.value; draw(); };
$('baj').oninput = e => { S.bajada = e.target.value.replace(/\*/g, ''); draw(); };
$('vol').onblur = e => { S.volanta = e.target.value.toLocaleUpperCase('es'); e.target.value = S.volanta; draw(); };
$('tit').oninput = e => { S.titulo = e.target.value.replace(/\*/g, ''); draw(); };
$('size').oninput = e => { const v = +e.target.value; if (S.fmt === 'carrusel') S.sizeC = v; else S.size = v; $('sizeV').textContent = v; draw(); };
$('sEt').oninput = e => { S.slides[S.cur].etiqueta = e.target.value; draw(); };
$('sTi').oninput = e => { S.slides[S.cur].titular = e.target.value; draw(); };
$('sTx').oninput = e => { S.slides[S.cur].texto = e.target.value; draw(); };
$('zoom').oninput = e => { const r = selRegion(); const m = r && regMedia(r); if (m) { m.z = +e.target.value; draw(); } };
$('frameT').oninput = e => { S.frameT = +e.target.value; $('frameV').textContent = fmtT(S.frameT); clearTimeout(grabFrame._t); grabFrame._t = setTimeout(grabFrame, 60); };
/* Recorte: misma barra que el Editor de redes VIVE TV (manijas amarillas) */
let TRIM_DRAG = false;
function trimUpd() {
  if (!S || !S.main) return; const D = S.main.el.duration || 1, pc = t => (t / D * 100) + '%';
  $('tA').textContent = fmtT(S.trimA); $('tB').textContent = fmtT(S.trimB); $('tL').textContent = 'Duración: ' + fmtT(S.trimB - S.trimA);
  $('tsel').style.left = pc(S.trimA); $('tsel').style.width = pc(S.trimB - S.trimA); $('thA').style.left = pc(S.trimA); $('thB').style.left = pc(S.trimB);
  $('tdL').style.width = pc(S.trimA); $('tdR').style.width = pc(D - S.trimB); $('tph').style.left = pc(S.main.el.currentTime || 0);
}
function trimDrag(h, isA) {
  h.onpointerdown = e => {
    if (!S || !S.main) return; e.preventDefault(); h.setPointerCapture(e.pointerId); TRIM_DRAG = true; const v = S.main.el; v.pause();
    const D = v.duration || 1, MIN = Math.min(1, D);
    h.onpointermove = ev => {
      const r = $('ttrk').getBoundingClientRect(); const t = Math.max(0, Math.min(D, (ev.clientX - r.left) / r.width * D));
      if (isA) { S.trimA = Math.min(t, S.trimB - MIN); if (S.trimB - S.trimA > MAX_REEL) S.trimB = S.trimA + MAX_REEL; v.currentTime = S.trimA; }
      else { S.trimB = Math.max(t, S.trimA + MIN); if (S.trimB - S.trimA > MAX_REEL) S.trimA = S.trimB - MAX_REEL; v.currentTime = S.trimB; }
      trimUpd(); draw();
    };
    h.onpointerup = h.onpointercancel = () => { h.onpointermove = null; TRIM_DRAG = false; try { v.currentTime = S.trimA; } catch (x) {} };
  };
}
trimDrag($('thA'), true); trimDrag($('thB'), false);
$('tPlay').onclick = () => { if (!S || !S.main) return; S.main.el.currentTime = S.trimA; S.main.el.play().catch(() => {}); };
/* Sonido en la vista previa: arranca en silencio (los celus no dejan reproducir con sonido solo) */
let SND = false;
function sndRoute(v) { // si el video ya pasó por la exportación, el sonido va por el AudioContext
  const s = srcMap.get(v); if (!s || !actx) return; try { s.disconnect(); } catch (e) {} s.connect(actx.destination); actx.resume().catch(() => {});
}
function sndUpd() { if (!S || !S.main) return; $('sndBtn').textContent = SND ? '🔊 Silenciar' : '🔇 Escuchar'; S.main.el.muted = !SND; if (SND) sndRoute(S.main.el); }
$('sndBtn').onclick = () => { SND = !SND; sndUpd(); if (SND && S.main.el.paused) S.main.el.play().catch(() => {}); };
$('audio').onchange = e => { S.audio = e.target.checked; };
$('resetM').onclick = () => { const r = selRegion(); const m = r && regMedia(r); if (m) { m.z = 1; m.ox = 0; m.oy = 0; syncMediaUI(); draw(); } };
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const kind = f.type.startsWith('video') ? 'video' : 'image';
  const m = await loadMedia(mk(kind, URL.createObjectURL(f)));
  if (!m) { toast('No se pudo abrir ese archivo.'); return; }
  if (S.fmt === 'reel' || (S.fmt === 'carrusel' && !S.main && kind === 'video' && !isH(m) && false)) {
    if (kind !== 'video') { toast('Para el reel elegí un video.'); return; }
    if (S.main && S.main.el !== m.el) S.main.el.pause();
    setMainVideo(m); S.sel = 0; syncUI(); draw(); return;
  }
  // carrusel
  if (kind === 'video' && !isH(m)) {
    // un video vertical no entra en el carrusel, pero habilita el reel
    if (confirmReel(m)) return;
    toast('En el carrusel van fotos o videos horizontales.'); return;
  }
  S.slides[S.cur].m = m; if (kind === 'video' && !S.main) { setMainVideo(m); }
  syncUI(); draw();
};
function confirmReel(m) { if (!S.main) { setMainVideo(m); S.fmt = 'reel'; S.sel = 0; syncUI(true); draw(); toast('Ese video es vertical: lo pasé a reel.'); return true; } return false; }

/* ================= EXPORTAR ================= */
let EXPORTING = false, actx = null; const srcMap = new Map();
function pickMime() { const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']; for (const m of c) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} } return ''; }
let CANCEL = false;
async function recordClip(W, H, v, a, b, paint, onProg, audio) {
  const mime = pickMime(); if (!mime) throw new Error('Este celu no puede grabar video desde el navegador. Actualizá Chrome o Safari.');
  const off = document.createElement('canvas'); off.width = W; off.height = H; const oc = off.getContext('2d');
  const dur = Math.max(0.5, b - a);
  const stream = off.captureStream(30);
  if (audio) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); await actx.resume(); const dest = actx.createMediaStreamDestination();
      let s = srcMap.get(v); if (!s) { s = actx.createMediaElementSource(v); srcMap.set(v, s); } s.disconnect(); s.connect(dest);
      dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    } catch (e) { console.warn('audio', e); }
  }
  const bps = Math.max(2500000, Math.min(8000000, Math.floor(17 * 8 * 1024 * 1024 / dur)));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bps, audioBitsPerSecond: 128000 }); const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  EXPORTING = true; v.pause(); v.loop = false; v.muted = !audio;
  await new Promise(r => { const t = setTimeout(r, 1500); v.addEventListener('seeked', () => { clearTimeout(t); r(); }, { once: true }); v.currentTime = a; });
  paint(oc);
  await v.play().catch(() => {});
  const t0 = performance.now(); rec.start(1000);
  await new Promise(res => {
    let fin = false, last = 0; const RF = 'requestVideoFrameCallback' in v;
    const step = () => {
      if (fin) return; last = performance.now(); paint(oc);
      const vt = v.currentTime - a; onProg && onProg(Math.min(1, vt / dur));
      if (CANCEL || v.ended || v.currentTime >= b - 0.02 || (last - t0) / 1000 > dur * 2 + 10) { fin = true; clearInterval(wd); res(); return; }
      if (v.paused) v.play().catch(() => {});
    };
    const rf = () => { if (fin) return; v.requestVideoFrameCallback(() => { step(); rf(); }); };
    if (RF) rf();
    // respaldo: si el navegador no avisa cada cuadro (video oculto, celu lento), se dibuja igual
    const wd = setInterval(() => { if (performance.now() - last > (RF ? 60 : 30)) step(); }, RF ? 40 : 33);
    step();
  });
  await new Promise(r => { rec.onstop = r; rec.stop(); });
  EXPORTING = false; v.loop = true;
  { const s = srcMap.get(v); if (s) { try { s.disconnect(); } catch (e) {} s.connect(actx.destination); } }
  v.muted = !(SND && S && S.main && S.main.el === v); v.play().catch(() => {});
  if (CANCEL) throw new Error('cancel');
  const type = mime.split(';')[0];
  return { blob: await fixMp4(new Blob(chunks, { type })), ext: type === 'video/mp4' ? 'mp4' : 'webm', video: true };
}
const slug = s => String(s || 'publicacion').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
async function doExport() {
  if (!S) return; CANCEL = false; let lock = null;
  try { lock = await navigator.wakeLock?.request('screen'); } catch (e) {}
  modal(`<h3>Exportando…</h3><p class="small" id="exTxt">No bloquees el celu ni cambies de app mientras se graba.</p><div class="prog"><i id="pg"></i></div><button class="btn" id="exCancel" style="width:100%">Cancelar</button>`);
  $('exCancel').onclick = () => { CANCEL = true; };
  const prog = p => { const e = $('pg'); if (e) e.style.width = Math.round(p * 100) + '%'; };
  const base = 'vivetv-' + slug(S.titulo);
  try {
    await document.fonts.ready;
    const out = [];
    if (S.fmt === 'reel') {
      if (!S.main) throw new Error('Falta el video.');
      const r = await recordClip(1080, 1920, S.main.el, S.trimA, S.trimB, oc => renderReel(oc, S), prog, S.audio);
      out.push({ ...r, name: `${base}-reel.${r.ext}`, reel: true });
    } else {
      const n = S.pages;
      for (let i = 0; i < n; i++) {
        if (CANCEL) throw new Error('cancel');
        const sl = S.slides[i]; $('exTxt').textContent = `Lámina ${i + 1} de ${n}`;
        if (sl.m && sl.m.kind === 'video') {
          const D = sl.m.el.duration || 8;
          const r = await recordClip(1080, 1350, sl.m.el, 0, Math.min(D, MAX_SLIDE_VID), oc => renderSlide(oc, S, i), p => prog((i + p) / n), true);
          out.push({ ...r, name: `${base}-${i + 1}.${r.ext}` });
        } else {
          const c = document.createElement('canvas').getContext('2d'); c.canvas.width = 1080; c.canvas.height = 1350; renderSlide(c, S, i);
          const blob = await new Promise(r => c.canvas.toBlob(r, 'image/jpeg', 0.92));
          out.push({ blob, ext: 'jpg', video: false, name: `${base}-${i + 1}.jpg` });
        }
        prog((i + 1) / n);
      }
    }
    showResults(out);
  } catch (e) {
    if (e.message === 'cancel') { closeModal(); toast('Exportación cancelada.'); }
    else modal(`<h3>No se pudo exportar</h3><p class="warn">${esc(e.message || e)}</p><button class="btn" id="mClose" style="width:100%">Cerrar</button>`), $('mClose').onclick = closeModal;
  } finally { EXPORTING = false; try { lock && lock.release(); } catch (e) {} }
}
function showResults(out) {
  const files = out.map(o => new File([o.blob], o.name, { type: o.blob.type }));
  const urls = out.map(o => URL.createObjectURL(o.blob));
  const canShare = !!(navigator.canShare && navigator.canShare({ files }));
  modal(`<h3>¡Listo!</h3><p class="small">${out.length > 1 ? `${out.length} archivos, en orden.` : '1 archivo.'} ${canShare ? 'Tocá Compartir y elegí Instagram, TikTok o Guardar.' : 'Descargalos y subilos desde la galería.'}</p>
    <div class="outs">${out.map((o, i) => `<div class="o${o.reel ? ' r' : ''}">${o.video ? `<video src="${urls[i]}" muted playsinline autoplay loop></video>` : `<img src="${urls[i]}" alt="Lámina ${i + 1}">`}</div>`).join('')}</div>
    <div class="col">${canShare ? '<button class="btn p" id="share">Compartir</button>' : ''}
    ${out.map((o, i) => `<a class="btn" href="${urls[i]}" download="${esc(o.name)}">Descargar ${out.length > 1 ? 'lámina ' + (i + 1) : (o.video ? 'video' : 'imagen')}</a>`).join('')}
    <button class="btn" id="mClose">Cerrar</button></div>`);
  $('mClose').onclick = closeModal;
  if (canShare) $('share').onclick = async () => { try { await navigator.share({ files, title: S.titulo }); } catch (e) { if (e.name !== 'AbortError') toast('No se pudo compartir. Probá con Descargar.'); } };
}
function modal(h) { $('mbox').innerHTML = h; $('modal').classList.add('on'); }
function closeModal() { $('modal').classList.remove('on'); }
$('export').onclick = doExport;

/* ================= INSTALAR ================= */
// Pantalla de bienvenida que explica cómo instalar según el celu y el navegador.
// Si el link se abrió dentro de WhatsApp/Instagram/Facebook, primero hay que pasar a Chrome o Safari.
const UA = navigator.userAgent;
const IS_IOS = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_AND = /android/i.test(UA);
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const APP_URL = location.origin + location.pathname.replace(/index\.html$/, '');
const INAPP_NAME = /WhatsApp/i.test(UA) ? 'WhatsApp' : /Instagram/i.test(UA) ? 'Instagram' : /FBAN|FBAV|FB_IAB|FBIOS/i.test(UA) ? 'Facebook' : /TikTok|musical_ly|BytedanceWebview/i.test(UA) ? 'TikTok' : /Telegram/i.test(UA) ? 'Telegram' : /Line\//i.test(UA) ? 'Line' : /Twitter/i.test(UA) ? 'X' : /LinkedInApp/i.test(UA) ? 'LinkedIn' : '';
const IN_APP = !!INAPP_NAME || (IS_AND && /; wv\)/.test(UA)) || (IS_IOS && !/Safari\//.test(UA));
const IOS_OTHER = IS_IOS && /CriOS|FxiOS|EdgiOS|OPiOS/.test(UA);
const ICO = {
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
  add: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>'
};
let deferred = null;
const step = (n, html) => `<li><span class="n">${n}</span><span>${html}</span></li>`;
function gateHTML() {
  const linkBox = `<button class="glink" id="gCopy">📋 Copiar link de la app</button>`;
  if (IN_APP && IS_AND) {
    const intent = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(APP_URL)};end`;
    return `<p class="gwarn">Estás viendo la app adentro de <b>${INAPP_NAME || 'WhatsApp u otra app'}</b>. Desde acá no se puede instalar: primero abrila en Chrome.</p>
      <a class="gbig" href="${intent}">Abrir en Chrome</a>
      <ol class="gsteps">${step(1, 'Si el botón no anda, tocá los <span class="ic">⋮</span> de arriba a la derecha.')}${step(2, 'Elegí <b>Abrir en Chrome</b> (o “Abrir en el navegador”).')}${step(3, 'Ya en Chrome, vas a ver el botón <b>Instalar</b>.')}</ol>${linkBox}`;
  }
  if (IN_APP && IS_IOS) {
    return `<p class="gwarn">Estás viendo la app adentro de <b>${INAPP_NAME || 'WhatsApp u otra app'}</b>. Para instalarla en el iPhone primero hay que abrirla en <b>Safari</b>.</p>
      <ol class="gsteps">${step(1, 'Tocá el menú del navegador de ' + (INAPP_NAME || 'la app') + ': <span class="ic">≡</span> o <span class="ic">⋯</span> (abajo o arriba a la derecha).')}${step(2, 'Elegí <b>Abrir en Safari</b> (o “Abrir en el navegador”).')}${step(3, 'En Safari te aparecen los pasos para instalarla.')}</ol>
      <p class="gdone">¿No encontrás la opción? Copiá el link, abrí Safari y pegalo arriba.</p>${linkBox}`;
  }
  if (IS_IOS) {
    const br = IOS_OTHER ? 'este navegador' : 'Safari';
    return `<p class="glead">Instalala en tu iPhone en <b>3 pasos</b> y abrila desde la pantalla de inicio, como cualquier app.</p>
      <ol class="gsteps">${step(1, `En ${br}, tocá <span class="ic">⋯</span> al lado de la barra de la dirección y después <b>Compartir</b> <span class="ic">${ICO.share}</span>.<small>En iPhones más viejos el botón <span class="ic">${ICO.share}</span> está directo en la barra de abajo.</small>`)}${step(2, `Bajá y tocá <b>Agregar a pantalla de inicio</b> <span class="ic">${ICO.add}</span>.<small>Si no la ves, tocá “Ver más”. Si tampoco está, abriste el link desde WhatsApp: tocá el ícono de Safari 🧭 y repetí.</small>`)}${step(3, 'Tocá <b>Agregar</b> arriba a la derecha. Listo: buscá el ícono de Vive TV en tu pantalla.')}</ol>`;
  }
  if (IS_AND) {
    if (deferred) return `<p class="glead">Instalala en tu celu con <b>un toque</b> y abrila desde la pantalla de inicio, como cualquier app.</p>
      <button class="gbig" id="gInstall">📲 Instalar app</button>`;
    return `<p class="glead">Instalala en tu celu en <b>3 pasos</b> y abrila desde la pantalla de inicio, como cualquier app.</p>
      <ol class="gsteps">${step(1, 'Tocá los <span class="ic">⋮</span> de arriba a la derecha de Chrome.')}${step(2, 'Elegí <b>Instalar app</b> (o “Agregar a la pantalla principal”).')}${step(3, 'Confirmá con <b>Instalar</b>. Listo: buscá el ícono de Vive TV.')}</ol>`;
  }
  if (deferred) return `<p class="glead">Instalala en la compu y abrila como una app.</p><button class="gbig" id="gInstall">Instalar app</button>`;
  return '';
}
function renderGate() {
  $('gBody').innerHTML = gateHTML();
  const ib = $('gInstall'); if (ib) ib.onclick = doInstall;
  const cb = $('gCopy'); if (cb) cb.onclick = async () => {
    try { await navigator.clipboard.writeText(APP_URL); cb.textContent = '✓ Link copiado: pegalo en ' + (IS_IOS ? 'Safari' : 'Chrome'); }
    catch { cb.textContent = APP_URL; }
  };
}
function openGate() { renderGate(); if ($('gBody').innerHTML) $('gate').hidden = false; }
function closeGate() { $('gate').hidden = true; }
async function doInstall() { if (!deferred) return openGate(); deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (r && r.outcome === 'accepted') { closeGate(); $('install').hidden = true; } else renderGate(); }
$('gSkip').onclick = () => { localStorage.setItem('gateSkip', Date.now()); closeGate(); };
$('install').onclick = () => (IS_AND && deferred ? doInstall() : openGate());
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!STANDALONE) $('install').hidden = false; if (!$('gate').hidden) renderGate(); });
window.addEventListener('appinstalled', () => { deferred = null; closeGate(); $('install').hidden = true; toast('¡Listo! Ya está en tu pantalla de inicio.'); });
(function installHint() {
  if (STANDALONE) return;
  const mobile = IS_IOS || IS_AND;
  if (mobile) $('install').hidden = false;
  const skipped = +localStorage.getItem('gateSkip') || 0;
  // En el celu se muestra al entrar; si eligió “seguir sin instalar”, vuelve a aparecer a los 2 días.
  // Dentro de WhatsApp/Instagram se muestra siempre: ahí no se puede instalar.
  if (mobile && (IN_APP || Date.now() - skipped > 2 * 864e5)) openGate();
})();
if ('serviceWorker' in navigator) {
  const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } }); // versión nueva: recarga sola
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {}));
}

/* ================= INICIO ================= */
$('vols').innerHTML = VOLS.map(v => `<option value="${v}">`).join('');
renderFilters();
document.fonts.load('900 40px Montserrat').then(() => document.fonts.load('italic 700 40px Poppins')).finally(() => loadFeed());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && $('vList').classList.contains('on')) loadFeed(); });
