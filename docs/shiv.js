// A 3D Shiv built from code: no model files. Face art is painted on the head so he can blink, talk and look around.
import * as T from './vendor/three.module.min.js';
export const C = { ink: '#17161a', suit: '#2d2c35', suit2: '#474553', skin: '#d39a6c', shade: '#b0744a', red: '#b0162f', white: '#ffffff', hair: '#1c1a21', grey: '#d3d3d5' };

const ramp = new T.DataTexture(new Uint8Array([150, 215, 255].flatMap(v => [v, v, v, 255])), 3, 1);
ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
export const toon = (color, extra = {}) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...extra });

const edge = w => new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: w } },
  vertexShader: 'uniform float w;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*w,1.);}',
  fragmentShader: 'void main(){gl_FragColor=vec4(.09,.086,.1,1.);\n#include <colorspace_fragment>\n}' });
const EDGE = edge(.022);
export function part(geo, mat, x = 0, y = 0, z = 0, line = true) {
  const m = new T.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat); m.position.set(x, y, z); m.castShadow = true;
  if (line) m.add(new T.Mesh(geo, EDGE)); return m;
}
const ball = (rx, ry, rz) => new T.SphereGeometry(1, 28, 20).scale(rx, ry, rz);

// ---- painted face, in the same coordinates as the README character
function face() {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const g = cv.getContext('2d');
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const P = d => new Path2D(d), fill = (d, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fill(P(d)); g.globalAlpha = 1; };
  const line = (d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(P(d)); };
  let last = '';
  function draw({ mood = 'smile', blink = false, open = 0, lx = 0, ly = 0 }) {
    const key = [mood, blink, open.toFixed(1), lx.toFixed(0), ly.toFixed(0)].join(); if (key === last) return; last = key;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.skin; g.fillRect(0, 0, 2048, 1024);
    g.setTransform(4.5, 0, 0, 3.75, 512, 482);
    fill('M-95 14C-74 44-62 58-47 64C-38 58-32 52-22 51C-10 47-5 50 0 50.5C5 50 10 47 22 51C32 52 38 58 47 64C62 58 74 44 95 14V150H-95Z', '#9b6a47');
    fill('M-31 60C-18 55 18 55 31 60C31 80 16 93 0 93C-16 93-31 80-31 60Z', C.skin);
    fill('M-28 60C-18 51-6 51 0 54C6 51 18 51 28 60C16 57-14 57-28 60Z', '#7d5438'); fill('M-10 95C-4 91 5 91 10 95L6 103H-6Z', '#7d5438');
    for (const s of [-1, 1]) {
      g.fillStyle = '#c4775a'; g.globalAlpha = .5; g.beginPath(); g.ellipse(50 * s, 44, 13, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.save(); g.translate(33 * s, 16);
      if (blink || mood === 'happy') line(blink ? 'M-18 4C-8 9 8 9 18 4' : 'M-18 5C-10-12 10-12 18 5', C.ink, 6.5);
      else {
        g.scale(s, 1); const h = mood === 'focus' ? 13 : 18, w = `M-19 1C-14-${h} 12-${h + 2} 19-1C17 ${h - 1} 8 ${h + 1} 0 ${h + 1}C-10 ${h + 1}-17 ${h - 4}-19 1Z`;
        g.save(); g.fillStyle = '#fff'; g.fill(P(w)); g.clip(P(w)); g.scale(s, 1); g.translate(lx, ly);
        const el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
        el(0, 0, 12.5, 16, '#4a2a1a'); el(0, 5, 9, 9, '#8a5030'); el(0, 0, 6, 8.5, C.ink); el(-4.5, -7, 4.6, 4.6, '#fff'); el(5, 7, 2.2, 2.2, '#fff'); g.restore();
        line(`M-20 2C-14-${h + 1} 12-${h + 3} 20-1L24-6`, C.ink, 6);
      }
      g.restore(); g.save(); g.translate(34 * s, mood === 'focus' ? -10 : mood === 'happy' ? -22 : -18); g.scale(s, 1); if (mood === 'focus') g.rotate(-.2);
      fill('M-23 3C-10-7 10-9 27 4C10 1-8 5-22 13Z', C.hair); line('M-23 3C-10-7 10-9 27 4C10 1-8 5-22 13Z', C.hair, 3); g.restore();
    }
    if (open > .1) { const k = 63 + 24 * open; fill(`M-20 62C-8 66 10 66 21 61C20 ${k} 10 ${k + 3} 0 ${k + 3}C-10 ${k + 3}-19 ${k}-20 62Z`, '#6d1f24'); fill(`M-17 65C-6 68 8 68 18 64C17 ${66 + 7 * open} 10 ${68 + 6 * open} 0 ${68 + 6 * open}C-9 ${68 + 6 * open}-16 ${66 + 7 * open}-17 65Z`, '#fff'); line(`M-20 62C-8 66 10 66 21 61C20 ${k} 10 ${k + 3} 0 ${k + 3}C-10 ${k + 3}-19 ${k}-20 62Z`, C.ink, 3); }
    else line(mood === 'focus' ? 'M-13 69C-4 67 8 67 15 68' : 'M-22 64C-10 76 12 76 24 62', C.ink, 4.5);
    tex.needsUpdate = true;
  }
  draw({}); return { tex, draw };
}

function suitTexture() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); };
  g.fillStyle = C.suit; g.fillRect(0, 0, 1024, 512); const m = 512;
  poly('#201f26', [m - 105, 40], [m + 105, 40], [m + 40, 512], [m - 40, 512]);
  poly(C.white, [m - 95, 0], [m + 95, 0], [m + 60, 120], [m, 300], [m - 60, 120]); poly(C.skin, [m - 46, 0], [m + 46, 0], [m, 150]);
  for (const s of [-1, 1]) { poly(C.white, [m + s * 40, 0], [m + s * 105, 0], [m + s * 84, 120], [m, 168]); poly(C.suit2, [m + s * 92, 0], [m + s * 190, 0], [m + s * 178, 130], [m + s * 206, 150], [m + s * 44, 460], [m + s * 72, 160]); }
  g.fillStyle = C.suit2; for (const y of [345, 400, 455]) { g.beginPath(); g.arc(m, y, 7, 0, 7); g.fill(); }
  poly(C.red, [m + 222, 232], [m + 228, 186], [m + 246, 206], [m + 262, 172], [m + 278, 202], [m + 298, 190], [m + 296, 232]);
  g.fillStyle = '#fff'; for (const [x, y] of [[238, 216], [256, 210], [274, 218], [262, 190], [288, 208]]) { g.beginPath(); g.arc(m + x, y, 3.6, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function makeShiv() {
  const root = new T.Group(), hips = new T.Group(); root.add(hips); const J = {};
  // torso: a lathe, so the suit can be painted flat and wrapped round
  const prof = [[.30, .92], [.40, .96], [.42, 1.1], [.43, 1.3], [.48, 1.5], [.50, 1.64], [.44, 1.76], [.27, 1.85], [.16, 1.88]].map(p => new T.Vector2(...p));
  const tg = new T.LatheGeometry(prof, 40); tg.rotateY(Math.PI); tg.scale(1, 1, .66); tg.computeVertexNormals();
  hips.add(part(tg, toon('#fff', { map: suitTexture() })));
  hips.add(part(new T.CylinderGeometry(.13, .15, .26, 20), C.shade, 0, 1.92, 0));
  for (const s of [-1, 1]) { const c = part(new T.ConeGeometry(.12, .2, 3).scale(1, 1, .35), C.white, s * .125, 1.86, .19); c.rotation.set(-.35, 0, Math.PI - s * .55); hips.add(c); }

  // head
  const head = J.head = new T.Group(); head.position.set(0, 1.98, 0); hips.add(head); const H = new T.Group(); H.position.y = .58; head.add(H);
  const hg = new T.SphereGeometry(1, 64, 48), p = hg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1 - .24 * Math.pow(-y, 1.6) : 1; p.setXYZ(i, p.getX(i) * .61 * k, y * .66, p.getZ(i) * .58 * (y < 0 ? 1 - .1 * -y : 1)); }
  hg.computeVertexNormals(); const F = face(); H.add(part(hg, toon('#fff', { map: F.tex })));
  H.add(part(ball(.05, .055, .06), C.skin, 0, -.1, .57, false));
  for (const s of [-1, 1]) H.add(part(ball(.075, .13, .09), C.skin, s * .61, -.06, -.02));
  // hair: a cap that dives under the skin wherever the face should show
  const cg = new T.SphereGeometry(1, 72, 56), q = cg.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), y = q.getY(i), z = q.getZ(i), side = Math.abs(x);
    const lineY = z > -.1 ? .50 + .07 * Math.sin(x * 11 + 1) - Math.max(0, side - .72) * 2.2 : -.38 - .1 * Math.sin(x * 14);
    const r = y > lineY ? 1.09 + .13 * Math.max(0, y) + .035 * Math.sin(x * 9 + z * 5) : .86; q.setXYZ(i, x * .61 * r, y * .66 * r + (y > lineY ? .02 : 0), z * .58 * r);
  }
  cg.computeVertexNormals(); H.add(part(cg, C.hair));
  const tuft = (x, y, z, len, rad, tilt, lean, bend) => {
    len *= .8; rad *= 1.22; bend *= 1.15; y -= .035;
    const g = new T.ConeGeometry(rad, len, 9, 7), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const t = a.getY(i) / len + .5; a.setX(i, a.getX(i) * (1 + .5 * Math.sin(t * Math.PI)) + bend * t * t); a.setZ(i, a.getZ(i) * .8); }
    g.translate(0, len * .3, 0); g.computeVertexNormals(); const m = part(g, C.hair, x, y, z); m.rotation.set(lean, 0, tilt); H.add(m);
  };
  [[-.42, .42, .28, .42, .17, .75, .3, .12], [-.24, .56, .34, .46, .19, .35, .4, .2], [0, .6, .36, .5, .2, -.1, .45, .26], [.24, .56, .34, .48, .19, -.5, .4, .22], [.44, .42, .26, .42, .17, -.95, .3, .16],
   [-.52, .26, .1, .36, .16, 1.15, .05, .05], [.55, .24, .08, .38, .16, -1.35, .05, .1], [-.32, .66, .02, .42, .19, .5, 0, .16], [-.06, .74, .04, .46, .2, .1, 0, .24], [.22, .7, .02, .46, .2, -.35, 0, .22], [.44, .54, -.06, .4, .18, -.85, 0, .14],
   [-.4, .5, -.26, .4, .18, .8, -.4, .1], [-.1, .66, -.26, .42, .2, .2, -.5, .18], [.22, .62, -.28, .42, .19, -.4, -.5, .16], [.48, .3, -.3, .36, .17, -1.2, -.4, .08], [-.5, .1, -.26, .32, .16, 1.5, -.3, 0]].forEach(a => tuft(...a));

  // limbs
  const limb = (parent, x, y, len, rad, mat) => { const j = new T.Group(); j.position.set(x, y, 0); j.add(part(new T.CapsuleGeometry(rad, len, 6, 16).translate(0, -len / 2, 0), mat)); parent.add(j); return j; };
  for (const [k, s] of [['L', -1], ['R', 1]]) {
    const a = J['arm' + k] = limb(hips, s * .49, 1.66, .34, .125, C.suit), f = J['fore' + k] = limb(a, 0, -.38, .26, .11, C.suit);
    f.add(part(new T.CylinderGeometry(.105, .105, .07, 20), C.white, 0, -.34, 0), part(ball(.115, .125, .1), C.skin, 0, -.46, 0)); const th = part(new T.CapsuleGeometry(.034, .09, 4, 10), C.skin, -s * .08, -.42, .07); th.rotation.z = s * .5; f.add(th);
    const fin = part(new T.CapsuleGeometry(.036, .13, 4, 10), C.skin, 0, -.6, .02); f.add(fin); J['finger' + k] = fin;
    const l = J['leg' + k] = limb(root, s * .19, .92, .3, .165, C.suit), sh = J['shin' + k] = limb(l, 0, -.4, .26, .145, C.suit); sh.add(part(ball(.15, .1, .25), C.ink, 0, -.43, .07));
  }
  return { root, hips, J, face: F };
}
