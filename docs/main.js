import * as T from './vendor/three.module.min.js';
import { C, toon, part, makeShiv } from './shiv.js';

const $ = s => document.querySelector(s), say = $('#say'), canvas = $('#c'), params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
const REPO = 'https://github.com/Shivrastogi004/';
const INFO = {
  reports: ['RAG on real reports', 'RAG', 'At MarketsandMarkets I build RAG over the research reports the company has already published, so the AI answers from that research.'],
  chat: ['GrowthIQ chat', 'Chat widget', 'You ask a market question and the answer streams back live. I built the chat widget and the backend behind it.'],
  agents: ['Agents on a schedule', 'AI agents', 'Set a schedule once. My agents do the research, produce micro-artifacts in minutes, and tell you when the market changes.'],
  speed: ['70% less time', 'Speed', 'Market sizing was done by hand. I turned the rules into an engine, then cut its processing time by 70% with gevent and Redis.'],
  drone: ['Teaching drones to see', 'Drone vision', 'At CSIR-CSIO I spent 16 months researching deep learning that finds objects in drone images and video.'],
  hoop: ['Reading every shot', 'Basketball AI', 'A team project that classifies basketball shots in real time with 92% accuracy. We filed a patent application for it.', REPO + 'Basketball_Shooting_analysis', 'See the code'],
};
if (touch) say.querySelector('p').textContent = "Tap anything around me and I'll go and show you.";
let choose = () => {};
const nav = $('nav'), chips = {};
for (const [k, v] of Object.entries(INFO)) { const b = chips[k] = document.createElement('button'); b.type = 'button'; b.textContent = v[1]; b.setAttribute('aria-pressed', 'false'); b.onclick = () => choose(k); nav.append(b); }
function speak(k) {
  const [h, , p, url, label] = INFO[k]; say.replaceChildren(Object.assign(document.createElement('h2'), { textContent: h }), Object.assign(document.createElement('p'), { textContent: p }));
  if (url) say.append(Object.assign(document.createElement('a'), { href: url, textContent: label }));
  for (const c in chips) chips[c].setAttribute('aria-pressed', c === k);
}
choose = speak;   // works even if 3D cannot start

let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: params.has('still') }); } catch { document.body.classList.add('flat'); say.querySelector('p').textContent = 'Pick a topic below and I will tell you about it.'; }
if (renderer) start();

function start() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color(C.grey); scene.fog = new T.Fog(C.grey, 24, 44);
  const cam = new T.PerspectiveCamera(30, 1, .1, 90);
  scene.add(new T.HemisphereLight('#ffffff', '#b9b3b6', 1.7)); const sun = new T.DirectionalLight('#fff', 2.1); sun.position.set(-5, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -6 }); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
  // floor with the pocket-square dots
  const dc = document.createElement('canvas'); dc.width = dc.height = 128; const dg = dc.getContext('2d'); dg.fillStyle = C.grey; dg.fillRect(0, 0, 128, 128); dg.fillStyle = '#bcbcc1'; for (const [x, y] of [[32, 32], [96, 96]]) { dg.beginPath(); dg.arc(x, y, 9, 0, 7); dg.fill(); }
  const dt = new T.CanvasTexture(dc); dt.colorSpace = T.SRGBColorSpace; dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.repeat.set(80, 80); dt.anisotropy = 8;
  const floor = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshBasicMaterial({ map: dt })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const sh = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .22 })); sh.rotation.x = -Math.PI / 2; sh.position.y = .004; sh.receiveShadow = true; scene.add(sh);

  const box = (w, h, d) => new T.BoxGeometry(w, h, d), S = {}, hits = [];
  const X = { reports: -6.5, chat: -4.15, agents: -1.85, speed: 1.9, drone: 4.2, hoop: 6.45 };
  for (const k in X) {
    const g = new T.Group(); g.position.set(X[k], 0, -1.5); scene.add(g);
    const pad = new T.Mesh(new T.CylinderGeometry(1.12, 1.12, .07, 48), toon('#ffffff')); pad.position.y = .035; pad.receiveShadow = true; g.add(pad);
    const hit = new T.Mesh(box(2.5, 3.4, 2.4), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 1.6; hit.userData.k = k; g.add(hit); hits.push(hit); S[k] = { g, pad, on: 0, tick() {} };
  }
  const add = (k, ...m) => S[k].g.add(...m);

  { // published reports, and the pages that fly out of them
    const tones = [C.red, C.ink, C.white, C.red, C.suit2, C.white, C.ink];
    tones.forEach((c, i) => { const b = part(box(1.25, .19, .86), c, (i * 37 % 5 - 2) * .03, .17 + i * .2, 0); b.rotation.y = (i * 53 % 7 - 3) * .05; b.add(part(box(1.17, .12, .8), '#f4f4f5', .05, 0, .04, false)); add('reports', b); });
    const pages = [...Array(18)].map((_, i) => { const m = part(box(.24, .32, .012), i % 4 ? C.white : C.red, 0, 0, 0); add('reports', m); return m; });
    S.reports.tick = (t, on) => pages.forEach((m, i) => { const a = i * 2.4 + t * (.35 + on * .9), r = (.3 + .5 * ((i * 7 % 9) / 9)) * on; m.position.set(Math.cos(a) * r, 1.6 + on * (.35 + (i % 6) * .24), Math.sin(a) * r); m.rotation.set(a * .4, -a, .2); m.scale.setScalar(Math.max(.001, on)); });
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
    S.agents.tick = (t, on) => { h1.rotation.z = -t * (1 + on * 6); h2.rotation.z = -t * (.1 + on * .8); bots.forEach((b, i) => { const a = i * 2.09 + t * (.4 + on * .9); b.position.set(Math.cos(a) * .86, 1.75 + .12 * Math.sin(t * 2 + i) + on * .25, Math.sin(a) * .55); b.card.scale.setScalar(Math.max(.001, on * (.75 + .25 * Math.sin(t * 3 + i * 2)))); }); };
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
    S.drone.tick = (t, on) => { const x = Math.sin(t * 1.3) * .6 * on; d.position.set(x + on * .2, .78 + on * 1.25 + Math.sin(t * 2.2) * .05, 0); d.rotation.z = -Math.cos(t * 1.3) * .14 * on; rot.forEach(r => r.rotation.y = t * (3 + on * 30)); cone.visible = on > .4; objs.forEach(o => { o.f.visible = on > .5 && Math.abs(o.position.x - x - .2) < .42; }); };
  }
  let ballM; { // hoop
    add('hoop', part(new T.CylinderGeometry(.07, .09, 2.5, 16), C.ink, .5, 1.25, -.4), part(box(1.35, .92, .08), C.white, .1, 2.72, -.3), part(box(.5, .36, .02), C.red, .1, 2.62, -.25, false), part(box(.4, .26, .03), C.white, .1, 2.62, -.245, false));
    const ring = part(new T.TorusGeometry(.28, .032, 12, 36).rotateX(Math.PI / 2), C.red, .1, 2.42, .06); add('hoop', ring);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = part(new T.CylinderGeometry(.009, .009, .4, 5), C.white, .1 + Math.cos(a) * .225, 2.22, .06 + Math.sin(a) * .225, false); l.rotation.set(-Math.sin(a) * .28, 0, Math.cos(a) * .28 * -1); add('hoop', l); }
    ballM = part(new T.SphereGeometry(.19, 28, 20), '#d9682b'); for (const r of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) { const s = part(new T.TorusGeometry(.19, .008, 6, 36), C.ink, 0, 0, 0, false); s.rotation.set(...r, 0); ballM.add(s); } scene.add(ballM);
  }

  // ---- Shiv
  const shiv = makeShiv(), J = shiv.J, me = shiv.root; me.position.set(0, 0, 1.5); me.scale.setScalar(.92); scene.add(me);
  const selfHit = new T.Mesh(box(1.4, 3.2, 1.2), new T.MeshBasicMaterial({ visible: false })); selfHit.position.y = 1.6; selfHit.userData.me = true; me.add(selfHit);
  const spot = k => { const s = X[k] < 0 ? 1 : -1; return new T.Vector3(X[k] + s * (k === 'hoop' ? 1.6 : k === 'agents' ? 1.6 : 1.3), 0, .45); };
  let at = null, want = null, arrived = false, since = 0, hop = 0, talkT = 0;
  const mouse = new T.Vector2(0, .1), ray = new T.Raycaster(); let hoverT;
  choose = k => { if (k === want) return; want = k; at = spot(k); arrived = false; speak(k); talkT = 0; };
  const pick = e => { mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mouse, cam); const h = ray.intersectObjects([...hits, selfHit])[0]?.object.userData; canvas.classList.toggle('hot', !!h); return h; };
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const h = pick(e); clearTimeout(hoverT); if (h?.k) hoverT = setTimeout(() => choose(h.k), 110); });
  canvas.addEventListener('pointerleave', () => clearTimeout(hoverT));
  canvas.addEventListener('click', e => { const h = pick(e); if (h?.k) choose(h.k); else if (h?.me) hop = 1; });

  const pose = { aRx: 0, aRz: .12, fR: -.25, aLx: 0, aLz: -.12, fL: -.25 }, now = { ...pose };
  const POSES = {
    hello: t => ({ aRx: -.2, aRz: 2.5, fR: -.35 + Math.sin(t * 7) * .32, aLx: 0, aLz: -.12, fL: -.25 }),
    reports: t => ({ aLx: -1.5 + Math.sin(t * 2) * .2, aLz: -.75, fL: -.5, aRx: -1.1 + Math.sin(t * 2 + 1) * .2, aRz: .3, fR: -.9 }),
    chat: t => ({ aLx: -1.45, aLz: -.7 + Math.sin(t * 3) * .05, fL: -.12, aRx: 0, aRz: .15, fR: -.3 }),
    agents: t => ({ aLx: -2.1 + Math.sin(t * 4) * .3, aLz: -.5, fL: -.6, aRx: -2.1 - Math.sin(t * 4) * .3, aRz: .5, fR: -.6 }),
    speed: t => ({ aLx: Math.sin(t * 15) * 1, aLz: -.1, fL: -1.6, aRx: -Math.sin(t * 15) * 1, aRz: .1, fR: -1.6 }),
    drone: t => ({ aRx: -2.35, aRz: -.1, fR: -.15, aLx: -.2, aLz: -.75, fL: -1.7 }),
    hoop: (t, u) => u < .3 ? { aLx: -1.5, aLz: .12, fL: -1.5, aRx: -1.5, aRz: -.12, fR: -1.5 } : { aLx: -2.7, aLz: .05, fL: -.15, aRx: -2.7, aRz: -.05, fR: -.15 },
  };
  const camX = { v: 0 }, look = new T.Vector3(), v = new T.Vector3(); let W, Hh, narrow;
  function size() { W = innerWidth; Hh = innerHeight; narrow = W < 760; renderer.setSize(W, Hh, false); cam.aspect = W / Hh; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  let yaw = 0, step = 0, prev = performance.now(), T0 = 0, moodNow = 'smile', bx = null, by = 0;

  function frame(dt, draw = true) {
    T0 += dt; const t = calm ? 1 : T0; since += dt; talkT += dt; let walk = 0, face = 0;
    if (at && !arrived) {
      v.copy(at).sub(me.position); const d = v.length(), sp = 5.6 * dt;
      if (calm || d <= sp) { me.position.copy(at); arrived = true; since = 0; } else { me.position.addScaledVector(v.normalize(), sp); face = Math.atan2(v.x, v.z); walk = 1; }
    }
    if (arrived) { const s = X[want] < 0 ? -1 : 1; face = want === 'speed' ? s * -.35 : s * .62; }
    if (want === 'hoop' && arrived) face = 2.2;
    if (!want) face = calm ? 0 : mouse.x * .25;
    yaw += (face - yaw) * Math.min(1, dt * 11); me.rotation.y = yaw;
    // legs
    step += dt * 13; const run = arrived && want === 'speed' && !calm, g = walk || run ? 1 : 0, sw = Math.sin(run ? T0 * 15 : step) * g;
    const L = (o, a, x) => { o.rotation.x += (x - o.rotation.x) * Math.min(1, dt * 18); };
    L(J.legL, 0, -sw * .8); L(J.legR, 0, sw * .8); L(J.shinL, 0, g * Math.max(0, sw) * 1.1); L(J.shinR, 0, g * Math.max(0, -sw) * 1.1);
    hop = Math.max(0, hop - dt * 1.7); const shot = want === 'hoop' && arrived ? (calm ? .75 : since % 2.6 / 2.6) : 0;
    const jump = Math.sin(hop * Math.PI) * .7 + (shot > .28 && shot < .5 && !calm ? Math.sin((shot - .28) / .22 * Math.PI) * .32 : 0);
    me.position.y = jump; shiv.hips.position.y = g ? Math.abs(Math.cos(run ? T0 * 15 : step)) * .06 : Math.sin(t * 2) * .012;
    // arms
    const target = walk ? { aLx: sw * .9, aLz: -.12, fL: -.7, aRx: -sw * .9, aRz: .12, fR: -.7 } : hop > 0 ? { aLx: 0, aLz: -2.6, fL: -.2, aRx: 0, aRz: 2.6, fR: -.2 } : (POSES[want || 'hello'])(t, shot);
    for (const k in now) now[k] += (target[k] - now[k]) * Math.min(1, dt * (run ? 24 : 12));
    J.armL.rotation.set(now.aLx, 0, now.aLz); J.armR.rotation.set(now.aRx, 0, now.aRz); J.foreL.rotation.x = now.fL; J.foreR.rotation.x = now.fR; if (!want && !walk) { J.foreR.rotation.set(0, 0, now.fR * .9 + .2); } else J.foreR.rotation.z = 0;
    J.fingerL.visible = !walk && (want === 'chat' || want === 'reports'); J.fingerR.visible = !walk && want === 'drone';
    // head follows the pointer, or what he is showing
    const up = want === 'drone' && arrived ? -.34 : want === 'hoop' && arrived ? -.28 : 0;
    J.head.rotation.y += ((walk ? 0 : want === 'hoop' ? 0 : (calm ? 0 : mouse.x * .4) - yaw * .55) - J.head.rotation.y) * Math.min(1, dt * 8);
    J.head.rotation.x += ((up || (calm ? 0 : -mouse.y * .16)) - J.head.rotation.x) * Math.min(1, dt * 8); J.head.rotation.z = Math.sin(t * 1.4) * .035;
    moodNow = hop > 0 || want === 'agents' && arrived ? 'happy' : (walk || run || want === 'hoop' && shot < .5) ? 'focus' : 'smile';
    const talking = talkT < 4.5 && !calm; shiv.face.draw({ mood: moodNow, blink: !calm && T0 % 3.7 > 3.58, open: talking ? Math.round((.5 + .5 * Math.sin(T0 * 14)) * 4) / 5 : moodNow === 'focus' ? 0 : .8, lx: calm ? 0 : T.MathUtils.clamp(mouse.x * 9 - yaw * 4, -5, 5), ly: calm ? 0 : -mouse.y * 4 });
    // things
    for (const k in S) { const s = S[k], to = k === want && arrived ? 1 : 0; s.on = calm ? to : s.on + (to - s.on) * Math.min(1, dt * 5); s.tick(t, s.on); s.pad.material.color.set(k === want ? C.red : '#ffffff'); }
    if (want === 'hoop' && arrived) {
      const a = me.localToWorld(v.set(0, shot < .3 ? 1.95 : 3.0, .5)), hx = X.hoop + .1, hz = -1.44, u = shot; ballM.visible = true;
      if (u < .38) ballM.position.copy(a); else if (u < .72) { const q = (u - .38) / .34; if (!ballM.from) ballM.from = a.clone(); const f = ballM.from; ballM.position.set(f.x + (hx - f.x) * q, f.y + (2.45 - f.y) * q + Math.sin(q * Math.PI) * 1.1, f.z + (hz - f.z) * q); } else { const q = (u - .72) / .28; ballM.position.set(hx, Math.max(.26, 2.45 - 5.2 * q * q * 1.6), hz + q * .5); }
      if (u < .38) ballM.from = null; ballM.rotation.x -= dt * 6;
    } else { ballM.position.set(X.hoop - .55, .26, -.95); ballM.from = null; }
    // camera: wide on desktop, follows him on phones
    const dist = narrow ? 15.5 : Math.max(13.5, 8.35 / Math.tan(T.MathUtils.degToRad(15)) / cam.aspect * .93); const goal = narrow ? me.position.x * .9 + (want ? X[want] * .1 : 0) : calm ? 0 : mouse.x * .5;
    camX.v += (goal - camX.v) * (calm ? 1 : Math.min(1, dt * 4)); cam.position.set(camX.v, 3.9 + (calm ? 0 : mouse.y * .3), dist); look.set(narrow ? camX.v : camX.v * .4, narrow ? 1.75 : 2.35, 0); cam.lookAt(look);
    if (draw) renderer.render(scene, cam);
    if (!narrow) {
      const h = v.set(me.position.x, jump + 3.42, me.position.z).project(cam), px = (h.x * .5 + .5) * W, py = (.5 - h.y * .5) * Hh, w = say.offsetWidth, hh = say.offsetHeight;
      const x = T.MathUtils.clamp(px - w / 2, 16, W - w - 16), y = Math.max(px - w / 2 < 420 ? 116 : 64, py - hh - 14); bx = bx === null ? x : bx + (x - bx) * Math.min(1, dt * 14); by = by ? by + (y - by) * Math.min(1, dt * 14) : y;
      say.style.transform = `translate(${bx}px,${by}px)`; say.style.setProperty('--tail', T.MathUtils.clamp(px - bx, 32, w - 32) + 'px');
    }
  }
  function loop(n) { const dt = Math.min(.05, (n - prev) / 1000); prev = n; frame(dt); requestAnimationFrame(loop); }
  const show = params.get('show'); if (show in INFO) choose(show);
  const skip = +params.get('t'); if (skip) for (let i = 0; i < skip * 30; i++) frame(1 / 30, i > skip * 30 - 2);   // ?show=chat&t=4 jumps ahead, used for previews
  if (!params.has('still')) requestAnimationFrame(loop);
  if (params.has('still')) window.demo = { choose: k => choose(k), step(n) { while (n--) frame(1 / 30, !n); } };
  document.documentElement.dataset.ready = '1';
}
