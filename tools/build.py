"""Builds the README's SVGs. Usage: python tools/build.py <dir with portrait.jpg, mask.png, Archivo.ttf>"""
import sys, math, random, os
import cv2, numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
INK, RED, GREY, WHITE = '#17161a', '#b0162f', '#d3d3d5', '#ffffff'
random.seed(4)

# ---------- text as outlines, so it looks identical on every machine
def inst(w, g):
    f = instancer.instantiateVariableFont(TTFont(f'{SRC}/Archivo.ttf'), {'wdth': w, 'wght': g})
    return f, f.getGlyphSet(), f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm
F = {'D': inst(118, 850), 'B': inst(100, 650), 'T': inst(100, 450)}
def width(s, st, size):
    _, _, cm, hm, u = F[st]; return sum(hm[cm[ord(c)]][0] for c in s) * size / u
def text(s, x, y, size, st='T', fill=WHITE, track=0, extra=''):
    _, gs, cm, hm, u = F[st]; k = size / u; p = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for c in s:
        n = cm[ord(c)]; gs[n].draw(TransformPen(p, (k, 0, 0, -k, x, y))); x += hm[n][0] * k + track
    return f'<path {extra} fill="{fill}" d="{p.getCommands()}"/>'
def save(name, w, h, title, body, css=''):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}">'
           f'<title>{title}</title><style>{css}@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}</style>{body}</svg>')
    open(os.path.join(OUT, name), 'w', encoding='utf-8').write(svg); print(name, len(svg) // 1024, 'KB')
def dots(pts, colour, extra=''):
    """pts: (x, y, diameter). Round-capped zero-length strokes keep the file small."""
    b = {}
    for x, y, d in pts: b.setdefault(round(d * 2) / 2, []).append(f'M{x:.0f} {y:.0f}h0' if x == int(x) else f'M{x:.1f} {y:.1f}h0')
    return f'<g stroke="{colour}" stroke-linecap="round" {extra}>' + ''.join(f'<path stroke-width="{d}" d="{"".join(v)}"/>' for d, v in b.items() if d > 0) + '</g>'

# ---------- hero
def hero():
    W, H, P = 900, 500, 4.4
    im = cv2.imread(f'{SRC}/portrait.jpg'); m = cv2.imread(f'{SRC}/mask.png', 0)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    g = cv2.createCLAHE(1.6, (6, 6)).apply(g); g = cv2.addWeighted(g, 1.5, cv2.GaussianBlur(g, (0, 0), 3), -.5, 0)
    x0, y0, scale = 455, 14, 1.0      # source px -> hero px
    crop_top, sc = 40, 1.0
    g = cv2.GaussianBlur(g, (0, 0), 1.3) / 255.
    N = 22; bands_l = [[] for _ in range(N)]; bands_d = [[] for _ in range(N)]
    for r in range(int(H / P) + 1):
        for c in range(int(450 / P) + 1):
            x = c * P + (P / 2 if r % 2 else 0); y = r * P
            sx, sy = int(x), int(y / 1.0 + crop_top)
            if sx >= 450 or sy >= 596 or m[sy, sx] == 0: continue
            v = g[sy, sx]; X, Y = x0 + x, y + 4
            if Y > H: continue
            i = min(N - 1, int((x + y) / (450 + H) * N))
            if v > .40: bands_l[i].append((X, Y, min(P * 1.12, P * (.25 + (v - .40) * 1.75))))
            else: bands_d[i].append((X, Y, min(P * 1.3, P * (.35 + (.40 - v) * 3.6))))
    body = f'<clipPath id="c"><rect width="{W}" height="{H}" rx="14"/></clipPath><g clip-path="url(#c)"><rect width="{W}" height="{H}" fill="{RED}"/>'
    # pocket-square polka dots, drifting
    body += dots([(x + (22 if j % 2 else 0), y, 5) for j, y in enumerate(range(-44, H + 44, 22)) for x in range(-44, W + 44, 44)], '#c9354b', 'class="p"')
    for i in range(N):
        a, b = random.uniform(-160, 160), random.uniform(-120, 120)
        body += f'<g class="b" style="--x:{a:.0f}px;--y:{b:.0f}px;animation-delay:{i*.06:.2f}s"><g class="w" style="animation-delay:{3+i*.09:.2f}s">' + dots(bands_d[i], INK) + dots(bands_l[i], WHITE) + '</g></g>'
    body += text('Shiv', 42, 176, 114, 'D', extra='class="n"', track=-3) + text('Rastogi', 42, 282, 114, 'D', extra='class="n" style="animation-delay:.12s"', track=-3)
    body += '<g class="n" style="animation-delay:.3s">' + text('Full-stack AI engineer', 46, 352, 32, 'B') + text('Building GrowthIQ at', 46, 398, 26) + text('MarketsandMarkets, Bangalore', 46, 432, 26) + '</g></g>'
    css = ('.p{animation:p 9s linear infinite}@keyframes p{to{transform:translate(44px,44px)}}'
           '.b{animation:b 1.5s cubic-bezier(.16,1,.3,1) backwards}@keyframes b{from{opacity:0;transform:translate(var(--x),var(--y))}}'
           '.w{animation:w 7s ease-in-out infinite}@keyframes w{0%,14%,100%{transform:none}7%{transform:translate(3px,-7px)}}'
           '.n{animation:n .9s cubic-bezier(.16,1,.3,1) backwards}@keyframes n{from{opacity:0;transform:translateX(-40px)}}')
    save('hero.svg', W, H, 'Shiv Rastogi, full-stack AI engineer building GrowthIQ at MarketsandMarkets', body, css)

# ---------- animated GrowthIQ walk-through
def system():
    W, H, T = 900, 560, 15.; css = ''; k = [0]
    def show(t0, t1=14.4, fade=.12):
        nonlocal css; k[0] += 1; n = f'k{k[0]}'; q = lambda t: f'{t/T*100:.2f}%'
        css += f'@keyframes {n}{{0%,{q(t0)}{{opacity:0}}{q(t0+fade)},{q(t1)}{{opacity:1}}{q(t1+.3)},100%{{opacity:0}}}}.{n}{{animation:{n} {T}s linear infinite}}'
        return n
    b = f'<rect width="{W}" height="{H}" rx="14" fill="{INK}"/><rect x="28" y="28" width="410" height="504" rx="18" fill="{WHITE}"/>'
    b += f'<path d="M28 98V46a18 18 0 0 1 18-18h374a18 18 0 0 1 18 18v52z" fill="{RED}"/>' + text('Ask about a market', 52, 72, 26, 'B')
    def words(lines, x, y, size, t, step, fill, lh, until=14.4):
        o = ''
        for ln in lines:
            cx = x
            for w in ln.split(' '):
                o += text(w, cx, y, size, 'T', fill, extra=f'class="{show(t, until)}"'); cx += width(w + ' ', 'T', size); t += step
            y += lh
        return o
    # input bar: typed, then sent. The typed copy is hidden when motion is off.
    b += f'<rect x="48" y="462" width="370" height="50" rx="25" fill="{GREY}"/><circle cx="391" cy="487" r="18" fill="{RED}"/><path d="M384 487h13m-6-6 6 6-6 6" stroke="#fff" stroke-width="2.6" fill="none"/>'
    b += '<g class="typed">' + words(['How big is this market?'], 68, 494, 22, .4, .28, INK, 0, 2.1) + '</g>'
    b += f'<g class="{show(2.4)}"><rect x="130" y="122" width="284" height="54" rx="20" fill="{INK}"/>' + text('How big is this market?', 152, 156, 22) + '</g>'
    b += f'<g class="{show(8.2)}"><rect x="52" y="198" width="332" height="200" rx="20" fill="#e6e6e8"/></g>'
    b += words(['I found the published', 'data and applied the', "research team's sizing", 'rules. Here is the', 'market size.'], 74, 234, 23, 8.5, .24, INK, 34)
    nodes = [('Backend API', 'Node.js, Python, WebSockets'), ('AI agent', 'RAG and tool calling'), ('Sizing engine', 'Rules in parallel with gevent'), ('Data', 'MongoDB, Redis cache'), ('Connectors and jobs', 'SharePoint, OneDrive, Celery')]
    x, y, nh, gap = 520, 28, 84, 21
    b += f'<path d="M438 70H520M{x+26} 70V500" stroke="#5b5960" stroke-width="3" fill="none"/>'
    for i, (a, s) in enumerate(nodes):
        yy = y + i * (nh + gap); t = 3.1 + i * .95
        b += f'<rect x="{x}" y="{yy}" width="352" height="{nh}" rx="12" fill="#2b2930"/><rect class="lit {show(t, t+1.1, .2)}" x="{x}" y="{yy}" width="352" height="{nh}" rx="12" fill="{RED}"/>'
        b += text(a, x + 22, yy + 36, 25, 'B') + text(s, x + 22, yy + 65, 20.5, 'T', '#e4e3e6')
    q = lambda t: f'{t/T*100:.2f}%'
    css += (f'.pk{{animation:pk {T}s linear infinite}}@keyframes pk{{0%,{q(2.6)}{{transform:none;opacity:0}}{q(2.7)}{{transform:none;opacity:1}}{q(3.1)},{q(7.7)}{{transform:translateX(82px);opacity:1}}{q(8.2)}{{transform:none;opacity:1}}{q(8.3)},100%{{transform:none;opacity:0}}}}'
            '@media (prefers-reduced-motion:reduce){.typed,.lit,.pk{display:none}}')
    b += f'<circle class="pk" cx="438" cy="70" r="9" fill="{WHITE}" stroke="{RED}" stroke-width="4"/>'
    save('growthiq.svg', W, H, 'Animated walk-through: a question enters the chat widget, passes through the backend, AI agent, sizing engine and data layer, and the answer streams back', b, css)

# ---------- project cards, each with its own dot drawing
def card(name, title, sub, bg, fg, art, css):
    b = f'<rect width="600" height="340" rx="14" fill="{bg}"/>' + art + text(title, 32, 266, 42, 'D', fg, -.5) + text(sub, 32, 306, 25, 'T', fg)
    save(name, 600, 340, f'{title}: {sub}', b, css)
def cards():
    pulse = '@keyframes u{0%,100%{transform:none}50%{transform:translateY(-10px)}}.u{animation:u 3.6s ease-in-out infinite}'
    def cols(hs, c1, c2, hot):
        return ''.join(dots([(44 + i * 32, 192 - j * 20, 14) for j in range(h)], c2 if i in hot else c1, f'class="u" style="animation-delay:{i*.13:.2f}s"') for i, h in enumerate(hs))
    card('fintrack.svg', 'FinTrack', 'AI personal finance for students', RED, WHITE, cols([2, 4, 3, 5, 4, 7, 5, 3, 6, 4, 8, 6, 5, 7, 4, 6, 8], '#e58a98', WHITE, {5, 10, 16}), pulse)
    v = 5.; art = ''
    for i in range(33):
        v += [.4, -.5, .9, -.3, .7, -.8, .5, .2][i % 8] * .9 + .02; y = 176 - v * 13
        art += dots([(40 + i * 16.2, yy, 6) for yy in np.arange(y + 16, 200, 16)], '#4c4952') + dots([(40 + i * 16.2, y, 13)], WHITE if i < 32 else RED, f'class="f" style="animation-delay:{i*.09:.2f}s"')
    card('finsim.svg', 'FinSim', 'Stock-market sandbox with AI insights', INK, WHITE, art, '@keyframes f{0%,30%,100%{transform:none}8%{transform:translateY(-12px)}}.f{animation:f 5s ease-in-out infinite}')
    art = ''
    for r in range(11):
        la = math.radians(-75 + r * 15); n = max(4, int(26 * math.cos(la)))
        art += dots([(300 + 96 * math.cos(la) * math.sin(math.radians(a)), 112 - 92 * math.sin(la), 3 + 8 * math.cos(math.radians(a))) for a in np.linspace(-85, 85, n)], RED if r in (6, 7) else INK, f'class="g" style="animation-delay:{r*.12:.2f}s"')
    art += dots([(300 + dx * 24, y, 5) for y in range(30, 210, 24) for dx in range(-11, 12) if abs(dx * 24) > 118], '#a9a9ae')
    card('ecosight.svg', 'EcoSight', 'Climate risk forecasts, explained', GREY, INK, art, '@keyframes g{0%,100%{transform:translateX(-7px)}50%{transform:translateX(7px)}}.g{animation:g 5s ease-in-out infinite}')
    arc = [(60 + t * 430, 196 - 4 * 158 * t * (1 - t) - 66 * t) for t in np.linspace(0, 1, 24)]
    kf = ''.join(f'{i/23*62:.1f}%{{transform:translate({x-60:.0f}px,{y-196:.0f}px)}}' for i, (x, y) in enumerate(arc))
    art = dots([(x, y, 6) for x, y in arc], '#77747d') + dots([(464 + i * 13, 134, 9) for i in range(6)], WHITE) + dots([(470 + r * 5 + i * 13, 148 + r * 13, 5) for r in range(4) for i in range(5 - r)], '#a5a3aa') + dots([(546, y, 9) for y in range(70, 160, 13)], WHITE)
    art += f'<circle class="s" cx="60" cy="196" r="17" fill="{RED}"/>'
    card('basketball.svg', 'Shot analysis', 'Real-time basketball computer vision', INK, WHITE, art, f'.s{{animation:s 3.4s linear infinite}}@keyframes s{{{kf}72%{{transform:translate(436px,8px);opacity:1}}78%,100%{{transform:translate(436px,8px);opacity:0}}}}')
    art = ''
    for r in range(1, 9):
        n = r * 7; art += dots([(300 + r * 12 * 1.9 * math.cos(2 * math.pi * i / n + r), 112 + r * 11.4 * math.sin(2 * math.pi * i / n + r), 12 - r) for i in range(n)], WHITE if r < 4 else '#ea9aa7', f'class="i" style="animation-delay:{r*.16:.2f}s"')
    art += f'<circle cx="300" cy="112" r="11" fill="{INK}"/>'
    card('retina.svg', 'Retina-Vista', 'Diabetic retinopathy detection', RED, WHITE, art, '.i{transform-origin:300px 112px;animation:i 4s ease-in-out infinite}@keyframes i{0%,100%{transform:none}50%{transform:scale(1.07)}}')
    art = ''; lay = [3, 5, 6, 5, 3]; P = [[(100 + i * 100, 112 + (j - (n - 1) / 2) * 34) for j in range(n)] for i, n in enumerate(lay)]
    for i in range(4):
        d = ''.join(f'M{a[0]} {a[1]:.0f}L{c[0]} {c[1]:.0f}' for a in P[i] for c in P[i + 1]); art += f'<path d="{d}" stroke="#aaaab0" stroke-width="1.6"/>'
    for i, l in enumerate(P): art += dots([(x, y, 16) for x, y in l], INK) + dots([(x, y, 16) for x, y in l], RED, f'class="t" style="animation-delay:{i*.35:.2f}s"')
    card('tutor.svg', 'AI Personal Tutor', 'Adapts questions to each learner', GREY, INK, art, '.t{animation:t 3.5s ease-in-out infinite backwards}@keyframes t{0%,45%,100%{opacity:0}15%{opacity:1}}')

def buttons():
    for n, s, bg in [('portfolio', 'Open my portfolio', RED), ('linkedin', 'LinkedIn', INK), ('email', 'Email me', INK)]:
        w = int(width(s, 'B', 21) + 52)
        save(f'btn-{n}.svg', w, 50, s, f'<rect x="1" y="1" width="{w-2}" height="48" rx="24" fill="{bg}" stroke="#77747d" stroke-width="{0 if bg==RED else 1}"/>' + text(s, 26, 32, 21, 'B'))
hero(); system(); cards(); buttons()
