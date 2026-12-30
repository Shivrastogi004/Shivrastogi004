import * as T from './vendor/three.module.min.js';
import { C, toon, part, makeShiv } from './shiv.js';
import { makeDots } from './dots.js';
import { FACTS, MORE, search } from './facts.js';

const $ = s => document.querySelector(s), say = $('#say'), canvas = $('#c'), params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
const SHOTS = { fintrack: 'shots/fintrack.webp', finsim: 'shots/finsim.webp', broll: 'shots/broll.webp' };
const REPO = 'https://github.com/Shivrastogi004/';
const INFO = {
  reports: ['RAG on real reports', 'RAG', 'At MarketsandMarkets I build RAG over the research reports the company has already published, so the AI answers from that research.'],
  chat: ['GrowthIQ chat', 'Chat widget', 'You ask a market question and the answer streams back live. I built the chat widget and the backend behind it.'],
  agents: ['Agents on a schedule', 'AI agents', 'Set a schedule once. My agents do the research, produce micro-artifacts in minutes, and tell you when the market changes.'],
  speed: ['70% less time', 'Speed', 'Market sizing was done by hand. I turned the rules into an engine, then cut its processing time by 70% with gevent and Redis.'],
  drone: ['Teaching drones to see', 'Drone vision', 'At CSIR-CSIO I spent 16 months researching deep learning that finds objects in drone images and video.'],
  hoop: ['Reading every shot', 'Basketball AI', 'A team project that classifies basketball shots in real time with 92% accuracy. We filed a patent application for it.', REPO + 'Basketball_Shooting_analysis', 'See the code'],
};
const RED = '#b0162f', GREY = '#d3d3d5', PALE = '#f1f1f2';
const PAGES = [['top', RED], ['career', GREY], ['reports', RED], ['chat', GREY], ['agents', PALE], ['speed', RED], ['drone', GREY], ['hoop', RED], ['projects', GREY], ['research', RED], ['ask', PALE], ['play', GREY], ['end', RED]];
const secs = PAGES.map(([id]) => document.getElementById(id)), rail = $('.rail'), next = $('.next');
secs.forEach((el, i) => { const a = document.createElement('a'); a.href = '#' + el.id; a.setAttribute('aria-label', el.querySelector('h1,h2').innerText.replace(/\s+/g, ' ')); rail.append(a); });
let slow = false; const go = el => el.scrollIntoView({ behavior: calm || slow ? 'instant' : 'smooth' });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go($(a.getAttribute('href'))); } });
const pageNow = () => { let b = 0, d = 1e9; secs.forEach((el, i) => { const k = Math.abs(el.getBoundingClientRect().top); if (k < d) { d = k; b = i; } }); return b; };
function mark(i) {   // everything on the page that follows the current chapter
  document.body.dataset.at = PAGES[i][0]; document.body.classList.toggle('red', PAGES[i][1] === RED);
  secs.forEach((el, j) => el.classList.toggle('in', j === i)); [...rail.children].forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (i < PAGES.length - 1) { next.href = '#' + PAGES[i + 1][0]; next.firstChild.textContent = { top: 'Walk with me', research: 'Ask me anything', ask: 'Your turn' }[PAGES[i][0]] || 'Next'; }
}
const greet = () => { say.innerHTML = `<h3>Your turn.</h3><p>${touch ? 'Tap' : 'Point at'} anything around me and I'll go and show you.</p>`; for (const c in chips) chips[c].setAttribute('aria-pressed', 'false'); };
let choose = () => {};
const nav = $('#chips'), chips = {};
for (const [k, v] of Object.entries(INFO)) { const b = chips[k] = document.createElement('button'); b.type = 'button'; b.textContent = v[1]; b.setAttribute('aria-pressed', 'false'); b.onclick = () => choose(k); nav.append(b); }
function speak(k) {
  const [h, , p, url, label] = INFO[k]; say.replaceChildren(Object.assign(document.createElement('h3'), { textContent: h }), Object.assign(document.createElement('p'), { textContent: p }));
  if (url) say.append(Object.assign(document.createElement('a'), { href: url, textContent: label }));
  for (const c in chips) chips[c].setAttribute('aria-pressed', c === k);
}
nav.append(Object.assign(document.createElement('a'), { href: '#end', textContent: 'Finish' }));
choose = speak; greet(); mark(0);

// ---- details, stage mode and the search box: all work without 3D too
const ACT = {}, on3d = { hits() {}, talk() {}, real() {} };
const dlg = $('#more'); dlg.querySelector('button').onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
document.querySelectorAll('[data-more]').forEach(b => b.onclick = () => { const [t, ...rows] = MORE[b.dataset.more]; $('#mt').textContent = t; dlg.querySelector('dl').replaceChildren(...rows.flatMap(([a, c]) => [Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: c })])); dlg.showModal(); dlg.scrollTop = 0; });
document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => ACT[b.dataset.act]?.());
let toastT; const toast = m => { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('on'), 5000); };
let aim = null, aimT; const jump = d => { const i = Math.max(0, Math.min(secs.length - 1, (aim ?? pageNow()) + d)); aim = i; clearTimeout(aimT); aimT = setTimeout(() => aim = null, 900); go(secs[i]); };
let autoT = null; const TIMES = { top: 6.5, career: 12.5, reports: 11, chat: 8, agents: 10, speed: 12, drone: 8, hoop: 9, projects: 10, research: 7, ask: 15, play: 9, end: 0 };
function stopAuto() { if (!autoT) return; clearTimeout(autoT); autoT = null; $('#auto').textContent = 'Play the story'; }
function autoStep() { const id = PAGES[pageNow()][0]; clearTimeout(autoT); if (!TIMES[id]) return stopAuto(); setTimeout(() => { if (autoT && PAGES[pageNow()][0] === id) id === 'ask' ? ask('Why should we hire you?') : id === 'play' ? choose('hoop') : ACT[id]?.(); }, 2600); autoT = setTimeout(() => { jump(1); autoT = setTimeout(autoStep, 900); }, TIMES[id] * 1000); }
$('#auto').onclick = () => { if (autoT) return stopAuto(); $('#auto').textContent = 'Stop'; toast('Playing by itself. Scroll or press any key to take over.'); jump(1); autoT = setTimeout(autoStep, 900); };
const present = () => { const on = document.body.classList.toggle('stage'); $('#present').textContent = on ? 'Exit' : 'Present'; if (on) { document.documentElement.requestFullscreen?.().catch(() => {}); toast('Arrow keys or a clicker move. A plays it for you. Esc leaves.'); } else if (document.fullscreenElement) document.exitFullscreen(); };
$('#present').onclick = present; document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('stage')) present(); });
for (const ev of ['wheel', 'touchstart']) addEventListener(ev, stopAuto, { passive: true });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || dlg.open || e.target.matches('input')) return; const k = e.key;
  if (k === 'a' || k === 'A') return $('#auto').click(); if (k === 'p' || k === 'P') return present(); stopAuto();
  if (k === ' ' && e.target.matches('button,a')) return;
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Home: -99, End: 99 }[k]; if (d) { e.preventDefault(); jump(d); }
});
const out = $('#answer'), qbox = $('#q'), synth = window.speechSynthesis; let voice = false, typeT;
['Why should we hire you?', 'What is your RAG experience?', 'What was your hardest problem?', 'What did you do at Samsung?'].forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); $('#tries').append(b); });
if (synth) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Voice off'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { voice = !voice; b.textContent = voice ? 'Voice on' : 'Voice off'; b.setAttribute('aria-pressed', voice); if (!voice) synth.cancel(); else read("Voice on. Ask me anything."); }; $('#tries').append(b); }
function read(text) { if (!voice || !synth) return; synth.cancel(); const u = new SpeechSynthesisUtterance(text), vs = synth.getVoices(); u.voice = vs.find(v => /Ravi|Prabhat|Rishi|Hemant/.test(v.name)) || vs.find(v => /Google UK English Male|David|Mark|Guy|Daniel/.test(v.name)) || vs.find(v => /^en/.test(v.lang)) || null; u.rate = 1.03; synth.speak(u); }
function ask(q) {
  q = q.trim(); if (!q) return qbox.focus(); qbox.value = q; const found = search(q); clearInterval(typeT); on3d.hits(found);
  const text = found.length ? FACTS[found[0].i][2] : "I don't have that one here. Email me and I'll answer it myself."; read(text); on3d.talk(1.2 + text.length / 17);
  const p = document.createElement('div'), s = document.createElement('small'), ws = text.split(' '); let n = calm ? ws.length : 0; p.textContent = calm ? text : ''; out.replaceChildren(p, s); $('#ask').classList.add('asked');
  s.textContent = found.length ? `Searched ${FACTS.length} facts. Best match: ${FACTS[found[0].i][0]} (${found[0].score.toFixed(2)})${found[1] ? ', then ' + found.slice(1, 3).map(f => FACTS[f.i][0]).join(' and ') : ''}. This is live retrieval, running in your browser.` : `Searched ${FACTS.length} facts and found no real match, so I won't guess.`;
  if (!calm) typeT = setInterval(() => { p.textContent = ws.slice(0, ++n).join(' '); if (n >= ws.length) clearInterval(typeT); }, 65);
}
$('#askform').onsubmit = e => { e.preventDefault(); ask(qbox.value); };

let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: params.has('still') }); } catch { document.body.classList.add('flat');  }
if (renderer) start(); else { secs.forEach((el, i) => { el.style.background = i % 2 ? '#17161a' : RED; el.classList.add('in'); }); document.documentElement.dataset.ready = '1'; }

function start() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), rgb = h => new T.Vector3(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const wipe = { a: { value: rgb(RED) }, b: { value: rgb(RED) }, p: { value: 1 }, res: { value: new T.Vector2(1, 1) } };
  const WIPE = `uniform vec3 a,b;uniform float p;uniform vec2 res;vec3 bg(){float s=res.y/22.;vec2 g=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/s;float r=clamp(p*2.3-1.05*gl_FragCoord.y/res.y,0.,1.)*.84-.05;return mix(a,b,1.-smoothstep(r-.03,r+.03,length(fract(g)-.5)));}`;
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: wipe, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: WIPE + 'void main(){gl_FragColor=vec4(bg(),1.);}' })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const cam = new T.PerspectiveCamera(30, 1, .1, 90);
  scene.add(new T.HemisphereLight('#ffffff', '#b9b3b6', 1.7)); const sun = new T.DirectionalLight('#fff', 2.1); sun.position.set(-5, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -6 }); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  // floor with the pocket-square dots
  const floor = new T.Mesh(new T.PlaneGeometry(220, 90), new T.ShaderMaterial({ uniforms: wipe, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: WIPE + 'varying vec3 w;void main(){vec2 g=mat2(.707,-.707,.707,.707)*w.xz/.8;float d=length(fract(g)-.5),f=fwidth(d);float o=(1.-smoothstep(.19-f,.19+f,d))*(1.-smoothstep(3.,16.,-w.z));gl_FragColor=vec4(bg()*(1.-.12*o),1.);}' })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = -9; scene.add(floor);
  const sh = new T.Mesh(new T.PlaneGeometry(220, 60), new T.ShadowMaterial({ opacity: .22 })); sh.rotation.x = -Math.PI / 2; sh.position.y = .004; sh.receiveShadow = true; scene.add(sh);

  const mouse = new T.Vector2(0, .1), ray = new T.Raycaster(); let hoverT, moved = -1e5, page = 0;
  const v0 = new T.Vector3(), box = (w, h, d) => new T.BoxGeometry(w, h, d), S = {}, hits = [];
  const X = { reports: -6.5, chat: -4.15, agents: -1.85, speed: 1.9, drone: 4.2, hoop: 6.45, projects: 10, research: 13.5, ask: 17.5 }, SOLO = ['projects', 'research', 'ask'];
  for (const k in X) {
    const g = new T.Group(); g.position.set(X[k], 0, -1.5); scene.add(g);
    const pad = new T.Mesh(new T.CylinderGeometry(1.12, 1.12, .07, 48), toon('#ffffff')); pad.position.y = .035; pad.receiveShadow = true; g.add(pad);
    const hit = new T.Mesh(box(2.5, 3.4, 2.4), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 1.6; hit.userData.k = k; if (!SOLO.includes(k)) { g.add(hit); hits.push(hit); } S[k] = { g, pad, on: 0, size: 0, vel: 0, tick() {} };
  }
  const add = (k, ...m) => S[k].g.add(...m);

  { // published reports, and the pages that fly out of them
    const tones = [C.red, C.ink, C.white, C.red, C.suit2, C.white, C.ink];
    tones.forEach((c, i) => { const b = part(box(1.25, .19, .86), c, (i * 37 % 5 - 2) * .03, .17 + i * .2, 0); b.rotation.y = (i * 53 % 7 - 3) * .05; b.add(part(box(1.17, .12, .8), '#f4f4f5', .05, 0, .04, false)); add('reports', b); });
    const pages = [...Array(18)].map((_, i) => { const m = part(box(.24, .32, .012), i % 4 ? C.white : C.red, 0, 0, 0); for (let j = 0; j < 4; j++) m.add(part(box(j ? .16 - j * .015 : .1, j ? .018 : .032, .004), j ? '#a9a9ae' : C.ink, j ? 0 : -.03, .1 - j * .055, .009, false)); add('reports', m); return m; });
    let seek = 9, pickd = [3, 7, 14]; S.reports.tick = (t, on, dt) => { seek += dt; const e = T.MathUtils.smoothstep(seek, 0, .9) * (1 - T.MathUtils.smoothstep(seek, 7, 8)) * on, f = T.MathUtils.smoothstep(seek, 1.9, 2.6) * e; pages.forEach((m, i) => { const a = i * 2.4 + t * (.35 + on * .9), r = (.3 + .5 * ((i * 7 % 9) / 9)) * on; m.position.set(Math.cos(a) * r, 1.6 + on * (.35 + (i % 6) * .24), Math.sin(a) * r); m.rotation.set(a * .4, -a, .2); m.scale.setScalar(Math.max(.001, on));
      const hit = pickd.indexOf(i), gx = (i % 6 - 2.5) * .38, gy = 3.35 - Math.floor(i / 6) * .5, scan = Math.max(0, 1 - Math.abs(seek * 11 - 6 - i) / 2) * e;
      m.position.lerp(v0.set(hit < 0 ? gx : gx + ((hit - 1) * .72 - gx) * f, hit < 0 ? gy : gy + (2.55 - gy) * f, .1 + scan * .25 + (hit < 0 ? -f * .5 : f * 1.15)), e); m.rotation.x *= 1 - e; m.rotation.y *= 1 - e; m.rotation.z *= 1 - e; m.scale.multiplyScalar(1 + scan * .25 + (hit < 0 ? -.35 : 1.1) * f); m.material.color.set(e > .3 ? hit < 0 && f > .3 ? '#d4606f' : C.white : i % 4 ? C.white : C.red); }); };
    ACT.reports = () => { seek = 0; pickd = [...pages.keys()].sort(() => Math.random() - .5).slice(0, 3); const n = $('#n-reports'); n.textContent = 'Checking 18 pages.'; clearTimeout(ACT.r); ACT.r = setTimeout(() => n.textContent = '3 of 18 pages match. Only those go to the AI, so it answers from the source.', calm ? 0 : 2100); };
  }
  { // chat screen
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 560; const g = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; let seen = -1;
    const words = 'I found the published data and applied the sizing rules. Here is the market size.'.split(' ');
    const rr = (c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    const draw = n => { if (n === seen) return; seen = n; rr('#fff', 0, 0, 800, 560, 0); g.fillStyle = C.red; g.fillRect(0, 0, 800, 100); g.fillStyle = '#fff'; g.font = '700 44px Archivo, sans-serif'; g.fillText('Ask about a market', 36, 66); rr(C.ink, 250, 128, 520, 88, 34); g.fillStyle = '#fff'; g.font = '500 40px Archivo, sans-serif'; g.fillText('How big is this market?', 286, 185);
      if (n > 0) { rr('#e6e6e8', 30, 244, 660, 284, 34); g.fillStyle = C.ink; let x = 64, y = 306; words.slice(0, n).forEach(w => { const l = g.measureText(w + ' ').width; if (x + l > 670) { x = 64; y += 58; } g.fillText(w, x, y); x += l; }); } tx.needsUpdate = true; };
    draw(words.length); document.fonts?.load('700 44px Archivo').then(() => { seen = -1; draw(words.length); });
    add('chat', part(box(2.1, 1.52, .12), C.ink, 0, 1.72, 0), part(new T.CylinderGeometry(.09, .09, .9, 16), C.ink, 0, .55, 0), part(new T.CylinderGeometry(.48, .52, .08, 32), C.ink, 0, .11, 0));
    const scr = new T.Mesh(new T.PlaneGeometry(1.96, 1.372), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); scr.position.set(0, 1.72, .065); add('chat', scr); let t0 = 0;
    S.chat.tick = (t, on) => { if (on < .3) { t0 = t; draw(words.length); } else draw(Math.min(words.length, Math.floor((t - t0) * 5))); };
  }
  { // three small agents around a clock
    add('agents', part(new T.CylinderGeometry(.5, .5, .12, 40).rotateX(Math.PI / 2), C.red, 0, 1.0, 0), part(new T.CylinderGeometry(.4, .4, .13, 40).rotateX(Math.PI / 2), C.white, 0, 1.0, .01, false), part(new T.CylinderGeometry(.06, .06, .5, 12), C.ink, 0, .3, 0));
    const hand = (w, l) => { const p = new T.Group(); p.position.set(0, 1.0, .1); p.add(part(box(w, l, .03), C.ink, 0, l / 2, 0, false)); add('agents', p); return p; }, h1 = hand(.045, .3), h2 = hand(.06, .2);
    const bots = [0, 1, 2].map(i => { const b = new T.Group(); b.add(part(new T.SphereGeometry(.22, 24, 18), i === 1 ? C.red : C.ink), part(new T.CapsuleGeometry(.07, .1, 4, 12).rotateZ(Math.PI / 2), C.white, 0, .02, .17, false), part(new T.CylinderGeometry(.012, .012, .16, 8), C.ink, 0, .28, 0, false), part(new T.SphereGeometry(.04, 12, 10), C.red, 0, .37, 0, false)); const c = part(box(.3, .22, .02), C.white, 0, -.36, .06); c.add(...[0, 1, 2].map(j => part(box(.05, .05 + j * .04, .01), C.red, -.08 + j * .08, -.06 + j * .02, .015, false))); b.add(c); b.card = c; add('agents', b); return b; });
    S.agents.tick = (t, on, dt) => { h1.rotation.z = -t * (1 + on * 6); h2.rotation.z = -t * (.1 + on * .8); bots.forEach((b, i) => { const a = i * 2.09 + t * (.4 + on * .9); b.position.set(Math.cos(a) * .86, 1.75 + .12 * Math.sin(t * 2 + i) + on * .25, Math.sin(a) * .55); b.card.scale.setScalar(Math.max(.001, on * (.75 + .25 * Math.sin(t * 3 + i * 2)))); });
      made.forEach((m, i) => { m.age += dt; const q = m.live ? T.MathUtils.smoothstep(m.age, 0, .9) : 0, b = bots[i % 3].position; m.o.visible = on > .5 && m.live; m.o.position.set(b.x + ((i % 3 - 1) * .78 - b.x) * q, b.y + (3.62 - Math.floor(i / 3) * .62 - b.y) * q + Math.sin(q * Math.PI) * .5, b.z + (.15 - b.z) * q); m.o.rotation.y = (1 - q) * 9; m.o.scale.setScalar(.35 + .65 * q); }); };
    const KIND = ['market summary', 'trend chart', 'comparison table', 'player list', 'forecast note', 'change alert']; let runs = 0;
    const made = KIND.map((_, i) => { const o = new T.Group(); o.add(part(box(.66, .5, .03), C.white)); if (i % 3 === 1) for (let j = 0; j < 4; j++) o.add(part(box(.08, .08 + j * .07, .02), C.red, -.2 + j * .13, -.13 + j * .035, .02, false)); else for (let j = 0; j < 4; j++) o.add(part(box(j ? .44 - j * .05 : .3, j ? .035 : .06, .02), j ? '#a9a9ae' : i === 5 ? C.red : C.ink, j ? -j * .025 : -.07, .14 - j * .1, .02, false)); add('agents', o); return { o, age: 0, live: false }; });
    ACT.agents = () => { if (runs === 6) { made.forEach(m => m.live = false); runs = 0; } const m = made[runs]; m.live = true; m.age = calm ? 9 : 0; $('#n-agents').textContent = `Example ${KIND[runs++]} ready. User notified.`; burst(X.agents, 2.6, -1, 26); };
  }
  { // stopwatch, with a bar that shrinks to 30%
    add('speed', part(new T.CylinderGeometry(.82, .82, .2, 48).rotateX(Math.PI / 2), C.ink, 0, 1.12, 0), part(new T.CylinderGeometry(.68, .68, .21, 48).rotateX(Math.PI / 2), C.white, 0, 1.12, .01, false), part(new T.CylinderGeometry(.1, .1, .2, 16), C.red, 0, 2.04, 0));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; add('speed', part(new T.SphereGeometry(.032, 10, 8), C.ink, Math.sin(a) * .56, 1.12 + Math.cos(a) * .56, .12, false)); }
    const n = new T.Group(); n.position.set(0, 1.12, .14); n.add(part(box(.05, .52, .03), C.red, 0, .22, 0, false), part(new T.SphereGeometry(.07, 14, 10), C.red, 0, 0, 0, false)); add('speed', n);
    const back = part(box(1.8, .16, .1), C.ink, 0, 2.5, 0), bar = part(box(1.7, .1, .12).translate(.85, 0, 0), C.red, -.85, 2.5, .01, false); add('speed', back, bar); let k = 1;
    S.speed.tick = (t, on) => { n.rotation.z = -t * (.6 + on * 9); k += ((on > .5 ? .3 : 1) - k) * .05; bar.scale.x = k; };
  }
  { // drone
    const d = new T.Group(); d.add(part(new T.SphereGeometry(.26, 24, 18).scale(1.25, .62, 1), C.ink), part(new T.SphereGeometry(.09, 16, 12), C.red, 0, -.06, .25)); const rot = [];
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const arm = part(box(.5, .05, .06), C.ink, x * .3, .04, z * .24); arm.rotation.y = -x * z * .7; const r = part(box(.56, .016, .06), C.white, x * .5, .15, z * .4); rot.push(r); d.add(arm, r, part(new T.CylinderGeometry(.03, .03, .12, 10), C.red, x * .5, .1, z * .4, false)); }
    const cone = new T.Mesh(new T.ConeGeometry(.75, 1.5, 32, 1, true).translate(0, -.8, 0), new T.MeshBasicMaterial({ color: C.red, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false })); d.add(cone); add('drone', d);
    const objs = [[-.55, .2, C.white], [.1, -.1, C.red], [.6, .3, C.ink]].map(([x, z, c]) => { const m = part(box(.26, .26, .26), c, x, .2, z); const f = new T.LineSegments(new T.EdgesGeometry(box(.4, .4, .4)), new T.LineBasicMaterial({ color: C.red })); m.add(f); m.f = f; add('drone', m); return m; });
    let fx = 0; S.drone.tick = (t, on, dt) => { let to = Math.sin(t * 1.3) * .6; if (PAGES[page][0] === 'drone' && performance.now() - moved < 2500) { ray.setFromCamera(mouse, cam); const k = (-1.5 - ray.ray.origin.z) / ray.ray.direction.z; to = T.MathUtils.clamp(ray.ray.origin.x + ray.ray.direction.x * k - X.drone - .2, -.95, .75); } const was = fx; fx += (to * on - fx) * Math.min(1, dt * 5); const x = fx; d.position.set(x + on * .2, .78 + on * 1.25 + Math.sin(t * 2.2) * .05, 0); d.rotation.z = T.MathUtils.clamp((was - fx) / Math.max(dt, .01) * .16, -.4, .4); rot.forEach(r => r.rotation.y = t * (3 + on * 30)); cone.visible = on > .4; objs.forEach(o => { o.f.visible = on > .5 && Math.abs(o.position.x - x - .2) < .42; }); };
  }
  { // projector screen with real screenshots
    const mat = new T.MeshBasicMaterial({ color: '#17161a' }), load = new T.TextureLoader(), pics = ['fintrack', 'finsim', 'broll'].map(n => load.load(new URL(SHOTS[n], location.href).href, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; }));
    const scr = new T.Group(); scr.position.set(.15, 1.85, 0); scr.add(part(box(2.75, 1.66, .12), C.ink)); const face = new T.Mesh(new T.PlaneGeometry(2.58, 1.47), mat); face.position.z = .065; scr.add(face); add('projects', scr, part(new T.CylinderGeometry(.08, .08, 1, 16), C.ink, .15, .55, -.02), part(new T.CylinderGeometry(.5, .55, .08, 32), C.ink, .15, .11, 0));
    let hold = -1, flip = 0; document.querySelectorAll('[data-shot]').forEach(li => { li.onpointerenter = li.onfocusin = () => { hold = +li.dataset.shot; flip = 0; }; li.onpointerleave = li.onfocusout = () => hold = -1; });
    S.projects.tick = (t, on, dt) => { flip += dt; const n = hold >= 0 ? hold : Math.floor(Math.max(0, t) / 2.6) % 3, f = calm ? 1 : Math.min(1, (hold >= 0 ? flip : t % 2.6) * 3.2); if (pics[n].image) { if (mat.map !== pics[n]) { mat.map = pics[n]; mat.color.set('#fff'); mat.needsUpdate = true; } } scr.scale.x = .06 + .94 * f; };
  }
  { // trophy, with two papers circling it
    const gold = '#e0a83a', cup = new T.Group(); cup.add(part(new T.LatheGeometry([[.001, 1], [.16, 1], [.1, 1.12], [.08, 1.3], [.3, 1.5], [.46, 1.85], [.5, 2.25], [.44, 2.25], [.38, 1.9], [.001, 1.6]].map(p => new T.Vector2(...p)), 36), toon(gold, { side: T.DoubleSide })));
    for (const s of [-1, 1]) cup.add(part(new T.TorusGeometry(.2, .045, 10, 28), gold, s * .56, 1.96, 0)); add('research', cup, part(box(.95, .3, .95), C.ink, 0, .22, 0), part(box(.7, .6, .7), C.white, 0, .68, 0));
    const one = document.createElement('canvas'); one.width = one.height = 128; const g = one.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = C.ink; g.font = '850 96px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText('1', 64, 98); const ot = new T.CanvasTexture(one); ot.colorSpace = T.SRGBColorSpace; const pl = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ map: ot })); pl.position.set(0, .68, .356); add('research', pl);
    const papers = [0, 1].map(i => { const m = part(box(.42, .56, .02), C.white); for (let j = 0; j < 4; j++) m.add(part(box(j ? .28 : .3, j ? .03 : .07, .01), j ? '#a9a9ae' : C.red, 0, .18 - j * .1, .016, false)); add('research', m); return m; });
    S.research.tick = (t, on) => { cup.rotation.y = t * .8 * on; papers.forEach((m, i) => { const a = t * .9 + i * Math.PI; m.position.set(Math.cos(a) * .98, 1.75 + Math.sin(t * 2 + i) * .1, Math.sin(a) * .5); m.rotation.y = -Math.cos(a) * .3; m.scale.setScalar(Math.max(.001, on)); }); };
  }
  { // every fact I know, as a cloud; a question pulls the matching ones forward
    const n = FACTS.length, cloud = new T.Group(), mats = [toon(C.ink), toon(C.red)], tag = i => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.font = '700 46px Archivo, sans-serif'; const w = Math.min(500, g.measureText(FACTS[i][0]).width + 48); g.fillStyle = C.red; g.beginPath(); g.roundRect(256 - w / 2, 8, w, 80, 40); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(FACTS[i][0], 256, 64, 460); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: x, transparent: true, depthTest: false })); s.scale.set(1.5, .28, 1); s.renderOrder = 5; return s; };
    cloud.position.set(.35, 2.05, .1); add('ask', cloud); const core = part(new T.SphereGeometry(.17, 24, 18), C.red); cloud.add(core);
    const nodes = FACTS.map((_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, m = part(new T.SphereGeometry(.085, 16, 12), mats[0], Math.cos(a) * r * 1.3, y * 1.2, Math.sin(a) * r * 1.3); m.home = m.position.clone(); m.rank = -1; m.k = 0; cloud.add(m); return m; });
    const lp = new Float32Array(n * 6), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); cloud.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#b9b8bf' }))); const hl = new Float32Array(24), hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(hl, 3)); const hot = new T.LineSegments(hg, new T.LineBasicMaterial({ color: C.red })); hot.frustumCulled = false; cloud.add(hot); let spin = 0, tags = [];
    on3d.hits = f => { nodes.forEach((m, i) => { m.rank = f.findIndex(q => q.i === i); m.material = mats[m.rank >= 0 ? 1 : 0]; }); tags.forEach(s => { cloud.remove(s); s.material.map.dispose(); }); tags = f.slice(0, 3).map(q => { const s = tag(q.i); s.of = nodes[q.i]; cloud.add(s); return s; }); if (f.length) burst(X.ask + .35, 2.05, -1.2, 34); };
    S.ask.tick = (t, on, dt) => { spin += dt * (calm ? 0 : tags.length ? .1 : .28); cloud.rotation.y = 0; core.scale.setScalar(1 + .12 * Math.sin(t * 4)); hl.fill(0); const c = Math.cos(spin), s = Math.sin(spin);
      nodes.forEach((m, i) => { m.k += ((m.rank >= 0 ? 1 : 0) - m.k) * Math.min(1, dt * 5); const h = m.home, x = h.x * c + h.z * s, z = -h.x * s + h.z * c, q = m.rank; m.position.set(x, h.y, z); if (q >= 0) m.position.lerp(v0.set([.15, -.72, .85, 0][q], [.98, -.72, -.62, -1.05][q], .95), m.k); m.scale.setScalar(1 + m.k * (q === 0 ? 1.5 : .8)); lp.set([0, 0, 0, m.position.x, m.position.y, m.position.z], i * 6); if (q >= 0) hl.set([0, 0, 0, m.position.x, m.position.y, m.position.z], q * 6); });
      tags.forEach(s => { s.position.copy(s.of.position); s.position.y += s.of.rank ? -.27 : .33; s.position.z += .2; s.material.opacity = Math.max(0, s.of.k * 1.6 - .6); }); lg.attributes.position.needsUpdate = hg.attributes.position.needsUpdate = true; lg.computeBoundingSphere(); };
  }
  // confetti
  const CN = 260, conf = new T.InstancedMesh(new T.PlaneGeometry(.1, .065), new T.MeshBasicMaterial({ side: T.DoubleSide }), CN), bits = [...Array(CN)].map(() => ({ p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), l: 0 })), O = new T.Object3D(); conf.frustumCulled = false; scene.add(conf); let ci = 0;
  bits.forEach((_, i) => conf.setColorAt(i, new T.Color([C.white, C.ink, '#e0a83a', '#ec5268'][i % 4])));
  function burst(x, y, z, n = 90) { if (calm) return; for (let k = 0; k < n; k++) { const b = bits[ci++ % CN]; b.p.set(x, y, z); const a = Math.random() * 6.283, s = 1 + Math.random() * 3; b.v.set(Math.cos(a) * s, 2 + Math.random() * 3.4, Math.sin(a) * s * .7 + .6); b.r.set(Math.random() * 6, Math.random() * 6, 0); b.l = 2.6; } }
  function confetti(dt) { bits.forEach((b, i) => { if (b.l > 0) { b.l -= dt; b.v.y -= 5.2 * dt; b.v.multiplyScalar(1 - dt * .9); b.p.addScaledVector(b.v, dt); if (b.p.y < .03) { b.p.y = .03; b.v.set(0, 0, 0); } else { b.r.x += dt * 7; b.r.y += dt * 5; } } O.position.copy(b.p); O.rotation.copy(b.r); O.scale.setScalar(b.l > 0 ? Math.min(1, b.l * 2) : 0); O.updateMatrix(); conf.setMatrixAt(i, O.matrix); }); conf.instanceMatrix.needsUpdate = true; }
  let ballM; { // hoop
    add('hoop', part(new T.CylinderGeometry(.07, .09, 2.5, 16), C.ink, .5, 1.25, -.4), part(box(1.35, .92, .08), C.white, .1, 2.72, -.3), part(box(.5, .36, .02), C.red, .1, 2.62, -.25, false), part(box(.4, .26, .03), C.white, .1, 2.62, -.245, false));
    const ring = part(new T.TorusGeometry(.28, .032, 12, 36).rotateX(Math.PI / 2), C.red, .1, 2.42, .06); add('hoop', ring);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = part(new T.CylinderGeometry(.009, .009, .4, 5), C.white, .1 + Math.cos(a) * .225, 2.22, .06 + Math.sin(a) * .225, false); l.rotation.set(-Math.sin(a) * .28, 0, Math.cos(a) * .28 * -1); add('hoop', l); }
    ballM = part(new T.SphereGeometry(.19, 28, 20), '#d9682b'); for (const r of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) { const s = part(new T.TorusGeometry(.19, .008, 6, 36), C.ink, 0, 0, 0, false); s.rotation.set(...r, 0); ballM.add(s); } scene.add(ballM);
  }

  // a stepping stone for every month, with a ball for every role held that month
  const ROLES = [['Samsung PRISM, computer vision intern', 0, 5, C.ink], ['CSIR-CSIO, project intern', 6, 22, C.suit2], ['Intel, AI research intern', 6, 8, C.white], ['MarketsandMarkets, technology intern', 13, 22, C.red], ['MarketsandMarkets, full-stack AI engineer', 23, 28, C.red]];
  const sx = i => -26 + i * .6, months = [...Array(29)].map((_, i) => {
    const g = new T.Group(); g.position.set(sx(i), 0, -.55); scene.add(g); const st = part(new T.CylinderGeometry(.25, .25, .1, 28), C.white, 0, .05, 0), up = new T.Group(); up.position.y = .1; g.add(st, up); up.scale.setScalar(.001);
    const now = ROLES.filter(q => i >= q[1] && i <= q[2]); now.forEach((q, j) => up.add(part(new T.SphereGeometry(.24, 24, 18), q[3], 0, .27 + j * .5, 0))); return { g, up, now, v: 0, s: 0 };
  });
  const NAMES = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), when = $('#when'); let shown = -1, walkX = 0;
  months.forEach((m, i) => { const h = new T.Mesh(box(.58, 1.7, .9), new T.MeshBasicMaterial({ visible: false })); h.position.y = .75; h.userData.m = i; m.g.add(h); m.hit = h; m.up0 = 0; });
  let peek = -1; function month(i) { if (i === shown) return; shown = i; const m = i + 7, b = document.createElement('b'); b.textContent = `${NAMES[m % 12]} ${2024 + Math.floor(m / 12)}`; when.replaceChildren(b, ...months[i].now.flatMap((q, j) => j ? [document.createElement('br'), q[0]] : [q[0]])); }

  // ---- the dot portrait: opens the story, celebrates the 70%, and closes it
  let dots = null, faceOn = false, vis = 0, visV = 0, fall = 0, intro = 0; const FACE = () => [-30, .02, .3, narrow ? 2.85 : 3.4], LAST = () => [23.2, .02, -.2, narrow ? 3.7 : 3.75];
  const real = $('#real'); on3d.real = on => { faceOn = on; real.setAttribute('aria-pressed', on); real.textContent = on ? 'Back to 3D' : 'See the real me'; if (!dots) return; if (on) dots.to('me', FACE(), { from: ['cloud', [-30, 2, .5, 3.4]], spread: .5, speed: .55 }); else { dots.to('gone', [-30, 2, 1.6, 4.5], { spread: .4, speed: .8 }); fall = 1; burst(-30, 2, .8, 60); } };
  real.onclick = () => { intro = 0; on3d.real(!faceOn); };
  makeDots(scene, wipe.res).then(async d => { try { await document.fonts.load('850 100px Archivo'); } catch {} dots = d; const id = PAGES[page][0]; d.to('gone', [-30, 2, 0, 3], { now: true });
    if (id === 'end') d.to('me', LAST(), { from: ['cloud', [23.5, 2, 0, 3.4]], now: calm }); else if (id === 'top' && !calm && (!params.has('still') || params.has('intro'))) { on3d.real(true); intro = 4.4; vis = 0; } document.documentElement.dataset.dots = '1'; }).catch(() => {});
  // ---- Shiv
  const shiv = makeShiv(), J = shiv.J, me = shiv.root; me.position.set(-30, 0, .45); me.scale.setScalar(.92); scene.add(me);
  const selfHit = new T.Mesh(box(1.4, 3.2, 1.2), new T.MeshBasicMaterial({ visible: false })); selfHit.position.y = 1.6; selfHit.userData.me = true; me.add(selfHit);
  const spot = k => { const s = X[k] < 0 ? 1 : -1; return new T.Vector3(X[k] + s * (k === 'hoop' ? 1.6 : k === 'agents' ? 1.6 : 1.3), 0, .45); };
  let at = null, want = null, arrived = false, since = 0, hop = 0, talkT = 0;
    choose = k => { if (PAGES[page][0] !== 'play' || k === want) return; want = k; at = spot(k); arrived = false; speak(k); talkT = 0; };
  function enter(i) {
    page = i; mark(i); const [id, bg] = PAGES[i]; peek = -1; shotT = 0; scored = false; intro = 0; if (id !== 'ask') synth?.cancel();
    if (dots) { if (id === 'end') dots.to('me', LAST(), { from: ['cloud', [23.5, 2, 0, 3.6]], spread: .5, speed: .5, now: calm }); else if (faceOn) on3d.real(false); else dots.to('gone', [id === 'top' ? -30 : view.x || 0, 2, -1, 3], { speed: 1.1 }); } wipe.a.value = wipe.b.value; wipe.b.value = rgb(bg); wipe.p.value = 0; arrived = false; talkT = 0; walkX = 0;
    if (id in X) { want = id; at = new T.Vector3(X[id] + (X[id] < 0 ? 1 : -1) * (id === 'hoop' ? 1.95 : id === 'projects' ? 2.05 : 1.8), 0, .3); }
    else if (id === 'career') { want = id; at = new T.Vector3(sx(0), 0, .6); }
    else { want = null; at = id === 'play' ? new T.Vector3(0, 0, 1.5) : id === 'end' ? new T.Vector3(narrow ? 19 : 21, 0, 1) : new T.Vector3(-30, 0, .45); if (id === 'play') greet(); }
  }
  const skipUI = e => e.target.closest?.('a,button,input,dialog,#say'); let shotT = 0, scored = false, score = 0;
  const pick = e => { mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); moved = performance.now(); if (skipUI(e)) return null; ray.setFromCamera(mouse, cam); if (PAGES[page][0] === 'career') { const m = walkX >= 16.8 && ray.intersectObjects(months.map(m => m.hit))[0]; peek = m ? m.object.userData.m : -1; } const h = ray.intersectObjects(PAGES[page][0] === 'play' ? [...hits, selfHit] : [selfHit])[0]?.object.userData; document.body.classList.toggle('hot', !!h); return h; };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const h = pick(e); clearTimeout(hoverT); if (h?.k) hoverT = setTimeout(() => choose(h.k), 110); });
  addEventListener('click', e => { const h = pick(e); if (skipUI(e)) return; if (h?.k) choose(h.k); else if (h?.me) { hop = 1; burst(me.position.x, 2.4, me.position.z, 50); } else if (PAGES[page][0] === 'hoop') ACT.hoop(); });
  let talkFor = 4.5; on3d.talk = s => { talkT = 0; talkFor = s; };
  ACT.hoop = () => { if (shotT >= 2.6 || calm) { shotT = 0; scored = false; if (calm) swish(); } }; const swish = () => { score++; $('#n-hoop').textContent = score === 1 ? '1 shot, 1 basket. Click anywhere to shoot again.' : `${score} baskets in a row.`; burst(X.hoop + .1, 2.5, -1.3, 70); };
  let raceT; ACT.speed = () => { const bs = document.querySelectorAll('.race b'), go = (b, ms) => b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: calm ? 1 : ms, easing: 'linear' }); go(bs[0], 5000); go(bs[1], 1500); dots?.to('gone', [X.speed, 2, -3, 3], { now: true }); clearTimeout(raceT); raceT = setTimeout(() => { if (PAGES[page][0] !== 'speed') return; dots?.to('text', ['70%', X.speed + .55, 3.0, -4.2, 1.45], { from: ['cloud', [X.speed, 2.6, -3.5, 4]], plain: true, spread: .6, speed: .75, now: calm }); burst(X.speed, 2.3, -1.2, 70); hop = 1; }, calm ? 0 : 1500); };

  const pose = { aRx: 0, aRz: .12, fR: -.25, aLx: 0, aLz: -.12, fL: -.25 }, now = { ...pose };
  const POSES = {
    career: t => ({ aLx: 0, aLz: -2.5, fL: -.3, aRx: 0, aRz: 2.5, fR: -.3 }),
    hello: t => ({ aRx: -.2, aRz: 2.5, fR: -.35 + Math.sin(t * 7) * .32, aLx: 0, aLz: -.12, fL: -.25 }),
    reports: t => ({ aLx: -1.5 + Math.sin(t * 2) * .2, aLz: -.75, fL: -.5, aRx: -1.1 + Math.sin(t * 2 + 1) * .2, aRz: .3, fR: -.9 }),
    chat: t => ({ aLx: -1.45, aLz: -.7 + Math.sin(t * 3) * .05, fL: -.12, aRx: 0, aRz: .15, fR: -.3 }),
    agents: t => ({ aLx: -2.1 + Math.sin(t * 4) * .3, aLz: -.5, fL: -.6, aRx: -2.1 - Math.sin(t * 4) * .3, aRz: .5, fR: -.6 }),
    speed: t => ({ aLx: Math.sin(t * 15) * 1, aLz: -.1, fL: -1.6, aRx: -Math.sin(t * 15) * 1, aRz: .1, fR: -1.6 }),
    projects: t => ({ aRx: -1.45, aRz: .7 + Math.sin(t * 3) * .05, fR: -.12, aLx: 0, aLz: -.15, fL: -.3 }),
    research: t => ({ aLx: 0, aLz: -2.5 + Math.sin(t * 6) * .12, fL: -.3, aRx: 0, aRz: 2.5 - Math.sin(t * 6) * .12, fR: -.3 }),
    ask: t => ({ aRx: -1.1 + Math.sin(t * 2.6) * .22, aRz: .5, fR: -.75, aLx: -.55 + Math.sin(t * 2.1) * .18, aLz: -.3, fL: -1 }),
    drone: t => ({ aRx: -2.35, aRz: -.1, fR: -.15, aLx: -.2, aLz: -.75, fL: -1.7 }),
    hoop: (t, u) => u < .3 ? { aLx: -1.5, aLz: .12, fL: -1.5, aRx: -1.5, aRz: -.12, fR: -1.5 } : { aLx: -2.7, aLz: .05, fL: -.15, aRx: -2.7, aRz: -.05, fR: -.15 },
  };
  const view = {}, look = new T.Vector3(), v = new T.Vector3(); let W, Hh, narrow;
  function size() { W = innerWidth; Hh = innerHeight; narrow = W < 760; renderer.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  let started = false, yaw = 0, step = 0, prev = performance.now(), T0 = 0, moodNow = 'smile', bx = null, by = 0;

  function frame(dt, draw = true) {
    const pn = pageNow(); if (pn !== page || !started) { started = true; enter(pn); } const id = PAGES[page][0]; wipe.p.value = calm ? 1 : Math.min(1, wipe.p.value + dt / .95);
    T0 += dt; const t = calm ? 1 : T0; since += dt; talkT += dt; let walk = 0, face = 0;
    if (at && !arrived) {
      v.copy(at).sub(me.position); const d = v.length(), sp = Math.max(5.6, d * 2.4) * dt;
      if (calm || d <= sp) { me.position.copy(at); arrived = true; since = 0; } else { me.position.addScaledVector(v.normalize(), sp); face = Math.atan2(v.x, v.z); walk = 1; }
    }
    if (id === 'career' && arrived) {
      const was = walkX; walkX = calm ? 16.8 : Math.min(16.8, walkX + dt * 2); me.position.x = sx(0) + walkX; month(peek >= 0 ? peek : Math.min(28, Math.floor(walkX / .6 + .01))); if (was < 16.8 && walkX >= 16.8) burst(me.position.x, 2.4, .6, 110); if (walkX < 16.8) { walk = 1; face = 1.15; }
    } else if (arrived && want) { const s = X[want] < 0 ? -1 : 1; face = want === 'speed' ? s * -.35 : s * .62; }
    if (want === 'hoop' && arrived) face = 2.2;
    if (!want && !walk) face = calm ? 0 : mouse.x * .25;
    yaw += (face - yaw) * Math.min(1, dt * 11); me.rotation.y = yaw;
    // legs
    step += dt * (id === 'career' && arrived ? 9 : 13); const run = arrived && want === 'speed' && !calm, g = walk || run ? 1 : 0, sw = Math.sin(run ? T0 * 15 : step) * g;
    const L = (o, a, x) => { o.rotation.x += (x - o.rotation.x) * Math.min(1, dt * 18); };
    L(J.legL, 0, -sw * .8); L(J.legR, 0, sw * .8); L(J.shinL, 0, g * Math.max(0, sw) * 1.1); L(J.shinR, 0, g * Math.max(0, -sw) * 1.1);
    hop = Math.max(0, hop - dt * 1.7); if (id === 'hoop' && arrived) shotT += dt; const shot = want === 'hoop' && arrived ? (calm ? .75 : id === 'hoop' ? (shotT < 2.6 ? shotT / 2.6 : 0) : since % 2.6 / 2.6) : 0; if (id === 'hoop' && !scored && shot >= .72) { scored = true; if (!calm) swish(); }
    if (id === 'research' && arrived && since === 0) burst(X.research, 2.4, -1, 130);
    if (intro > 0 && (intro -= dt) <= 0) on3d.real(false); { const to = faceOn && id === 'top' ? 0 : 1; if (calm) vis = to; else { visV += ((to - vis) * 130 - visV * 13) * dt; vis += visV * dt; } me.scale.setScalar(Math.max(.001, .92 * vis)); fall = Math.max(0, fall - dt * 1.9); }
    const jump = Math.sin(hop * Math.PI) * .7 + (shot > .28 && shot < .5 && !calm ? Math.sin((shot - .28) / .22 * Math.PI) * .32 : 0);
    me.position.y = jump + fall * fall * 5; shiv.hips.position.y = g ? Math.abs(Math.cos(run ? T0 * 15 : step)) * .06 : Math.sin(t * 2) * .012;
    // arms
    const target = walk ? { aLx: sw * .9, aLz: -.12, fL: -.7, aRx: -sw * .9, aRz: .12, fR: -.7 } : hop > 0 ? { aLx: 0, aLz: -2.6, fL: -.2, aRx: 0, aRz: 2.6, fR: -.2 } : (POSES[want || 'hello'])(t, shot);
    for (const k in now) now[k] += (target[k] - now[k]) * Math.min(1, dt * (run ? 24 : 12));
    J.armL.rotation.set(now.aLx, 0, now.aLz); J.armR.rotation.set(now.aRx, 0, now.aRz); J.foreL.rotation.x = now.fL; J.foreR.rotation.x = now.fR; if (!want && !walk) { J.foreR.rotation.set(0, 0, now.fR * .9 + .2); } else J.foreR.rotation.z = 0;
    J.fingerL.visible = !walk && (want === 'chat' || want === 'reports'); J.fingerR.visible = !walk && (want === 'drone' || want === 'projects');
    // head follows the pointer, or what he is showing
    const up = want === 'drone' && arrived ? -.34 : want === 'hoop' && arrived ? -.28 : 0;
    J.head.rotation.y += ((walk ? 0 : want === 'hoop' ? 0 : (calm ? 0 : mouse.x * .4) - yaw * .55) - J.head.rotation.y) * Math.min(1, dt * 8);
    J.head.rotation.x += ((up || (calm ? 0 : -mouse.y * .16)) - J.head.rotation.x) * Math.min(1, dt * 8); J.head.rotation.z = Math.sin(t * 1.4) * .035;
    moodNow = hop > 0 || (want === 'agents' || want === 'career' || want === 'research') && arrived && !walk ? 'happy' : (walk || run || want === 'hoop' && shot < .5) ? 'focus' : 'smile';
    const talking = talkT < talkFor && !calm; if (!talking) talkFor = 4.5; shiv.face.draw({ mood: moodNow, blink: !calm && T0 % 3.7 > 3.58, open: talking ? Math.round((.5 + .5 * Math.sin(T0 * 14)) * 4) / 5 : moodNow === 'focus' ? 0 : .8, lx: calm ? 0 : T.MathUtils.clamp(mouse.x * 9 - yaw * 4, -5, 5), ly: calm ? 0 : -mouse.y * 4 });
    // things
    for (const k in S) { const s = S[k], to = k === want && arrived ? 1 : 0, big = k === id || id === 'play' && !SOLO.includes(k) ? 1 : 0;
      if (calm) s.size = big; else { s.vel += ((big - s.size) * 110 - s.vel * 12) * dt; s.size += s.vel * dt; } s.g.visible = s.size > .02; s.g.scale.setScalar(Math.max(.001, s.size)); s.on = calm ? to : s.on + (to - s.on) * Math.min(1, dt * 5); s.tick(t, s.on, dt); s.pad.material.color.set(k === want && id === 'play' ? C.red : '#ffffff'); }
    months.forEach((m, i) => { const to = id === 'career' && arrived && i <= walkX / .6 + .01 ? 1 : 0; if (calm) m.s = to; else { m.v += ((to - m.s) * 130 - m.v * 11) * dt; m.s += m.v * dt; } m.up.scale.setScalar(Math.max(.001, m.s)); m.up0 += ((peek === i ? 1 : 0) - m.up0) * Math.min(1, dt * 12); m.up.position.y = .1 + m.up0 * .35; m.g.visible = page < 2; });
    confetti(dt); if (dots) { dots.tick(dt); const hnd = dots.u.hand.value, on = (faceOn || id === 'end') && performance.now() - moved < 1800 && !calm; ray.setFromCamera(mouse, cam); const k = ((id === 'end' ? -.2 : .3) - ray.ray.origin.z) / ray.ray.direction.z; hnd.x = ray.ray.origin.x + ray.ray.direction.x * k; hnd.y = ray.ray.origin.y + ray.ray.direction.y * k; hnd.z += ((on ? 1 : 0) - hnd.z) * Math.min(1, dt * 6); }
    ballM.visible = S.hoop.size > .6;
    if (want === 'hoop' && arrived) {
      const a = me.localToWorld(v.set(0, shot < .3 ? 1.95 : 3.0, .5)), hx = X.hoop + .1, hz = -1.44, u = shot;
      if (u < .38) ballM.position.copy(a); else if (u < .72) { const q = (u - .38) / .34; if (!ballM.from) ballM.from = a.clone(); const f = ballM.from; ballM.position.set(f.x + (hx - f.x) * q, f.y + (2.45 - f.y) * q + Math.sin(q * Math.PI) * 1.1, f.z + (hz - f.z) * q); } else { const q = (u - .72) / .28; ballM.position.set(hx, Math.max(.26, 2.45 - 5.2 * q * q * 1.6), hz + q * .5); }
      if (u < .38) ballM.from = null; ballM.rotation.x -= dt * 6;
    } else { ballM.position.set(X.hoop - .55, .26, -.95); ballM.from = null; }
    // camera: close on each chapter, wide for the last one
    const play = id === 'play', st = id in X; let gx, gy, fy, gd, ox, oy;
    if (play) { gd = narrow ? 15.5 : Math.max(13.5, 8.35 / Math.tan(T.MathUtils.degToRad(15)) / cam.aspect * .93); gx = narrow ? me.position.x * .9 + (want ? X[want] * .1 : 0) : calm ? 0 : mouse.x * .5; gy = 3.9; fy = narrow ? 1.75 : 2.35; ox = oy = 0; }
    else { gx = st ? (X[id] + at.x) / 2 : id === 'career' ? me.position.x + (arrived ? walkX >= 16.8 && !calm ? Math.min(0, mouse.x + .15) * 13 : 0 : (at.x - me.position.x) * .5) : id === 'end' ? narrow ? 23.2 : 22.4 : -30; gd = id === 'top' ? 8 : id === 'career' ? 11.5 : id === 'end' ? 9.6 : 10; if (narrow) gd *= id === 'projects' ? 1.95 : id === 'end' ? 1.5 : st ? 1.6 : 1.35; else gd *= Math.max(1, 1.5 / cam.aspect); gy = 2.7; fy = 1.62; ox = narrow ? 0 : id === 'top' || id === 'end' ? .23 : .21; oy = narrow ? id === 'ask' ? .2 : .19 : id === 'career' ? .15 : .02; }
    const e = (o, k, to, v) => { o[k] = o[k] === undefined || calm ? to : o[k] + (to - o[k]) * Math.min(1, dt * v); };
    e(view, 'x', gx, id === 'career' && arrived ? 6 : 3.4); e(view, 'y', gy, 3.4); e(view, 'f', fy, 3.4); e(view, 'd', gd, 3); e(view, 'ox', ox, 3); e(view, 'oy', oy, 3);
    const sway = calm || play ? 0 : mouse.x * .45; cam.position.set(view.x + sway, view.y + (calm ? 0 : mouse.y * .3), view.d); look.set(play && !narrow ? view.x * .4 : view.x, view.f, 0); cam.lookAt(look);
    cam.setViewOffset(W, Hh, -W * view.ox, -Hh * view.oy, W, Hh); cam.updateMatrixWorld(); sun.position.set(view.x - 5, 11, 9); sun.target.position.set(view.x, 0, 0);
    renderer.getDrawingBufferSize(wipe.res.value);
    if (draw) renderer.render(scene, cam);
    if (!narrow && play) {
      const h = v.set(me.position.x, jump + 3.42, me.position.z).project(cam), px = (h.x * .5 + .5) * W, py = (.5 - h.y * .5) * Hh, w = say.offsetWidth, hh = say.offsetHeight;
      const x = T.MathUtils.clamp(px - w / 2, 16, W - w - 16), y = Math.max(px - w / 2 < 420 ? 116 : 64, py - hh - 14); bx = bx === null ? x : bx + (x - bx) * Math.min(1, dt * 14); by = by ? by + (y - by) * Math.min(1, dt * 14) : y;
      say.style.transform = `translate(${bx}px,${by}px)`; say.style.setProperty('--tail', T.MathUtils.clamp(px - bx, 32, w - 32) + 'px');
    }
  }
  // keep it smooth on weak laptops and projectors: drop sharpness first, then shadows
  let sum = 0, cnt = 0, level = 0; const RATIO = [Math.min(devicePixelRatio, 2), 1.25, 1, .75];
  function pace(ms) {
    if (document.hidden || ms > 1500) return; sum += ms; if (++cnt < 24 && sum < 1200) return; const avg = sum / cnt; sum = cnt = 0; if (avg < 30 || level >= 4) return;
    level = Math.min(4, level + (avg > 70 ? 3 : 1)); if (level < 4) { renderer.setPixelRatio(Math.min(RATIO[0], RATIO[level])); size(); } else sun.castShadow = false; slow ||= avg > 70; document.documentElement.dataset.quality = level;
  }
  function loop(n) { pace(n - prev); const dt = Math.max(0, Math.min(.05, (n - prev) / 1000)); /* the first frame can be stamped before prev */ prev = n; frame(dt); requestAnimationFrame(loop); }
  const show = params.get('show'), first = (params.has('page') && secs[+params.get('page')]) || (show in INFO ? $('#play') : location.hash && $(location.hash)); if (first) first.scrollIntoView({ behavior: 'instant' });
  if (show in INFO) { frame(.01, false); choose(show); }
  const skip = +params.get('t'); if (skip) for (let i = 0; i < skip * 30; i++) frame(1 / 30, i > skip * 30 - 2);   // ?show=chat&t=4 jumps ahead, used for previews
  if (!params.has('still')) requestAnimationFrame(loop);
  if (params.has('still')) window.demo = { act: k => ACT[k]?.(), ask, real: on => on3d.real(on), choose: k => choose(k), page: i => secs[i].scrollIntoView({ behavior: 'instant' }), step(n) { while (n--) frame(1 / 30, !n); } };
  document.documentElement.dataset.ready = '1';
}
