// One set of dots that can become anything: a face, a word, or nothing at all.
import * as T from './vendor/three.module.min.js';
export async function makeDots(scene, res) {
  const raw = new Int16Array(await (await fetch(new URL('shots/me.bin', location.href))).arrayBuffer()), N = raw.length / 4;
  const A = new Float32Array(N * 4), B = new Float32Array(N * 4), tone = new Float32Array(N), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { tone[i] = raw[i * 4 + 3]; seed[i] = Math.random(); }
  const geo = new T.BufferGeometry(), at = (n, a, k) => { const b = new T.BufferAttribute(a, k); geo.setAttribute(n, b); return b; };
  at('position', new Float32Array(N * 3), 3); const ga = at('a', A, 4), gb = at('b', B, 4); at('tone', tone, 1); at('seed', seed, 1);
  const u = { m: { value: 1 }, time: { value: 0 }, spread: { value: 1 }, hand: { value: new T.Vector3(0, 0, 0) }, res, plain: { value: 0 } };
  const pts = new T.Points(geo, new T.ShaderMaterial({ uniforms: u, transparent: true,
    vertexShader: `attribute vec4 a,b;attribute float tone,seed;uniform float m,time,spread;uniform vec3 hand;uniform vec2 res;varying float vT;
      void main(){float k=clamp(m*1.7-seed*.7,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(a.xyz,b.xyz,k);float arc=sin(k*3.14159);
      p+=arc*spread*vec3(sin(seed*41.+k*5.),cos(seed*57.+k*4.),sin(seed*23.));p.z+=.03*sin(time*2.+p.x*2.6+p.y*1.7);
      vec2 d=p.xy-hand.xy;float f=hand.z*exp(-dot(d,d)*7.);p.xy+=d*f*1.5;p.z+=f*(.3+seed*.7);
      vT=tone;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=mix(a.w,b.w,k)*projectionMatrix[1][1]*.5*res.y/-v.z;if(gl_PointSize<.3)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying float vT;uniform float plain;void main(){float d=length(gl_PointCoord-.5),w=fwidth(d);float o=1.-smoothstep(.5-w*1.4,.5,d);if(o<.02)discard;gl_FragColor=vec4(mix(vec3(.09,.086,.1),vec3(1.),max(vT,plain)),o);}` }));
  pts.frustumCulled = false; scene.add(pts); let speed = .6;
  const shapes = {
    me: (x, y, z, h) => i => { const s = h / 545; return [x + raw[i * 4] / 10 * s, y + raw[i * 4 + 1] / 10 * s, z, raw[i * 4 + 2] / 100 * s]; },
    cloud: (x, y, z, r) => () => { const a = Math.random() * 6.283, q = r * (.5 + Math.random()); return [x + Math.cos(a) * q, y + Math.sin(a) * q * .7, z + (Math.random() - .5) * r, .02 + Math.random() * .03]; },
    gone: (x, y, z, r) => () => { const a = Math.random() * 6.283, q = r * (.3 + Math.random()); return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + (Math.random() - .3) * r, 0]; },
    text: (str, x, y, z, h) => {
      const c = document.createElement('canvas'); c.width = 700; c.height = 260; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '850 230px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(str, 350, 215);
      const d = g.getImageData(0, 0, 700, 260).data, on = []; for (let r = 0; r < 260; r += 7) for (let q = 0; q < 700; q += 7) { const X = q + (r / 7 % 2) * 3.5 | 0; if (d[(r * 700 + X) * 4 + 3] > 120) on.push([X, r]); }
      const s = h / 260, order = [...Array(N).keys()].sort(() => Math.random() - .5), slot = new Int32Array(N).fill(-1); on.forEach((_, j) => { if (j < N) slot[order[j]] = j; });
      return i => { const o = on[slot[i]]; return o ? [x + (o[0] - 350) * s, y + (260 - o[1]) * s, z, 6.4 * s] : [x + (Math.random() - .5) * 6, y + Math.random() * 3, z, 0]; };
    },
  };
  return { N, u, to(kind, args, o = {}) {
    const f = shapes[kind](...args);
    for (let i = 0; i < N; i++) { let k = Math.min(1, Math.max(0, u.m.value * 1.7 - seed[i] * .7)); k = k * k * (3 - 2 * k); for (let j = 0; j < 4; j++) A[i * 4 + j] += (B[i * 4 + j] - A[i * 4 + j]) * k; const n = f(i); for (let j = 0; j < 4; j++) B[i * 4 + j] = n[j]; }
    if (o.from) { const q = shapes[o.from[0]](...o.from[1]); for (let i = 0; i < N; i++) { const n = q(i); for (let j = 0; j < 4; j++) A[i * 4 + j] = n[j]; } }
    ga.needsUpdate = gb.needsUpdate = true; u.m.value = o.now ? 1 : 0; speed = o.speed || .6; u.spread.value = o.spread ?? .7; u.plain.value = o.plain ? 1 : 0; pts.visible = true; pts.userData.kind = kind;
  }, tick(dt) { u.m.value = Math.min(1, u.m.value + dt * speed); u.time.value += dt; if (u.m.value === 1 && pts.userData.kind === 'gone') pts.visible = false; } };
}
