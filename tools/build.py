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
# ---------- shared looping timeline
class Loop:
    def __init__(self, T): self.T, self.css, self.n = T, '', 0
    def q(self, t): return f'{t/self.T*100:.2f}%'
    def show(self, a, b, fade=.3):
        self.n += 1; n = f'k{self.n}'
        self.css += f'@keyframes {n}{{0%,{self.q(a)}{{opacity:0}}{self.q(a+fade)},{self.q(b)}{{opacity:1}}{self.q(b+fade)},100%{{opacity:0}}}}.{n}{{animation:{n} {self.T}s linear infinite}}'
        return n

# ---------- career: one dot is one month, counted from August 2024
def career():
    W, H = 900, 680; P = 28.4; X = 54; START = (2024, 8); NOW = (2026, 12)
    ix = lambda ym: (ym[0] - START[0]) * 12 + ym[1] - START[1]
    lanes = [('Samsung PRISM', 'Computer vision intern', (2024, 8), (2025, 1), INK),
             ('CSIR-CSIO', 'Project intern, drone vision', (2025, 2), (2026, 6), INK),
             ('Intel', 'AI research intern', (2025, 2), (2025, 4), INK),
             ('MarketsandMarkets', 'Technology intern', (2025, 9), (2026, 6), RED),
             ('MarketsandMarkets, full time', 'Full-stack AI engineer', (2026, 7), NOW, RED)]
    b = f'<rect width="{W}" height="{H}" rx="14" fill="{GREY}"/>'
    for k, (a, r, s0, s1, c) in enumerate(lanes):
        y = 48 + k * 108; i0, i1 = ix(s0), ix(s1); x = X + i0 * P - 11
        w = max(width(a, 'B', 27), width(r, 'T', 22)); x = min(x, W - 40 - w)
        b += dots([(X + i * P, y + 56, 5) for i in range(ix(NOW) + 1) if not i0 <= i <= i1], '#a4a4aa')
        b += text(a, x, y, 27, 'B', c) + text(r, x, y + 29, 22, 'T', INK)
        for i in range(i0, i1 + 1):
            b += f'<circle class="m" style="animation-delay:{.3+i*.09:.2f}s,{4+i*.09:.2f}s" cx="{X+i*P:.1f}" cy="{y+56}" r="11.5" fill="{c}"/>'
        if s1 == NOW: b += f'<circle class="now" cx="{X+i1*P:.1f}" cy="{y+56}" r="11.5" fill="none" stroke="{RED}" stroke-width="3"/>'
    for ym, l in [((2024, 8), 'Aug 2024'), ((2025, 1), '2025'), ((2026, 1), '2026')]:
        b += text(l, X + ix(ym) * P - 11, 584, 22, 'B', INK)
    b += text('Now', X + ix(NOW) * P + 11 - width('Now', 'B', 22), 584, 22, 'B', RED)
    b += text('One dot is one month', X - 11, 644, 22, 'T', INK)
    css = ('.m{transform-box:fill-box;transform-origin:center;animation:m .6s cubic-bezier(.16,1,.3,1) backwards,h 6s ease-in-out infinite}@keyframes m{from{opacity:0;transform:translateY(-60px)}}'
           '@keyframes h{0%,8%,100%{transform:none}4%{transform:translateY(-7px)}}'
           '.now{transform-box:fill-box;transform-origin:center;animation:now 2s ease-out infinite}@keyframes now{from{transform:none;opacity:1}to{transform:scale(2.1);opacity:0}}')
    save('career.svg', W, H, 'Career timeline, one dot per month: Samsung PRISM, CSIR-CSIO, Intel, MarketsandMarkets internship, then MarketsandMarkets full time from July 2026', b, css)

# ---------- scheduled micro-artifact agents
def artifacts():
    W, H = 900, 470; L = Loop(12.); b = f'<rect width="{W}" height="{H}" rx="14" fill="{RED}"/>'
    sched = [(62 + c * 32, 118 + r * 32) for r in range(5) for c in range(7)]
    b += dots([(x, y, 17) for x, y in sched], '#d9707f') + f'<g class="{L.show(.4, 11)}">' + dots([(*sched[17], 27)], WHITE) + '</g>'
    b += dots([(x, 182, 6) for x in range(290, 352, 13)], '#e58a98') + dots([(x, 182, 6) for x in range(520, 582, 13)], '#e58a98')
    b += f'<circle class="go1" cx="288" cy="182" r="10" fill="{WHITE}"/><circle class="go2" cx="518" cy="182" r="10" fill="{WHITE}"/>'
    for r, (rad, n, d, c) in enumerate([(24, 8, 11, WHITE), (45, 14, 12, INK), (68, 20, 13, WHITE)]):
        b += dots([(435 + rad * math.cos(2 * math.pi * i / n), 182 + rad * math.sin(2 * math.pi * i / n), d) for i in range(n)], c, f'class="r{r%2}"')
    def sheet(x, y, t, inner): return f'<g class="{L.show(t, 11)}"><rect x="{x}" y="{y}" width="128" height="104" rx="10" fill="{WHITE}"/>{inner}</g>'
    b += sheet(596, 70, 4.4, dots([(620 + i * 20, 154 - j * 15, 11) for i, h in enumerate([2, 3, 2, 4, 5]) for j in range(h)], RED))
    b += sheet(738, 70, 5.2, dots([(762 + i * 20, 94 + j * 19, 10) for i in range(5) for j in range(4)], '#a9a9ae') + dots([(762 + i * 20, 94, 10) for i in range(5)], INK))
    b += sheet(596, 188, 6., ''.join(f'<path d="M618 {y}h{w}" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>' for y, w in [(214, 82), (232, 66), (250, 78), (268, 44)]))
    b += sheet(738, 188, 6.8, dots([(802 + 34 * math.cos(a), 240 + 34 * math.sin(a), 11) for a in np.linspace(0, 2 * math.pi, 17)[:-1]], '#a9a9ae') + dots([(802 + 34 * math.cos(a), 240 + 34 * math.sin(a), 11) for a in np.linspace(-1.57, .8, 7)], RED))
    for x, a, c in [(50, 'Schedule', 'Set it once'), (360, 'Agent', 'Does the research'), (596, 'Micro-artifacts', 'Ready in minutes')]:
        b += text(a, x, 344, 28, 'B') + text(c, x, 376, 23)
    m = 'The market changed. The user gets notified.'; w = width(m, 'B', 23) + 86
    b += f'<g class="{L.show(8, 11)}"><rect x="50" y="402" width="{w:.0f}" height="48" rx="24" fill="{INK}"/><circle class="bell" cx="78" cy="426" r="9" fill="{WHITE}"/>' + text(m, 104, 434, 23, 'B') + '</g>'
    q = L.q
    css = L.css + (f'.go1{{animation:g1 12s linear infinite}}@keyframes g1{{0%,{q(1)}{{transform:none;opacity:0}}{q(1.1)}{{transform:none;opacity:1}}{q(1.9)}{{transform:translateX(66px);opacity:1}}{q(2)},100%{{transform:translateX(66px);opacity:0}}}}'
        f'.go2{{animation:g2 12s linear infinite}}@keyframes g2{{0%,{q(3.4)}{{transform:none;opacity:0}}{q(3.5)}{{transform:none;opacity:1}}{q(4.3)}{{transform:translateX(66px);opacity:1}}{q(4.4)},100%{{transform:translateX(66px);opacity:0}}}}'
        '.r0,.r1{transform-origin:435px 182px;animation:r 16s linear infinite}.r1{animation-direction:reverse}@keyframes r{to{transform:rotate(360deg)}}.bell{animation:bl 1s ease-in-out infinite}@keyframes bl{50%{opacity:.25}}'
        '@media (prefers-reduced-motion:reduce){.go1,.go2{display:none}}')
    save('micro-artifacts.svg', W, H, 'Animated: a schedule starts an AI agent, the agent researches, micro-artifacts are ready in minutes, and the user is notified when the market changes', b, css)

# ---------- skills connected to where they were used
def skills():
    W, H = 900, 760; T = 20; names = ['RAG', 'Agents and tools', 'Generative AI', 'Python', 'FastAPI', 'Node.js', 'WebSockets', 'Celery and gevent', 'MongoDB', 'Redis', 'React', 'Next.js', 'TypeScript', 'Firebase', 'TensorFlow', 'OpenCV', 'MediaPipe']
    places = [('GrowthIQ', 'MarketsandMarkets', 150, names[:13]), ('AI web apps', 'FinTrack, FinSim, EcoSight', 330, ['Generative AI', 'React', 'Next.js', 'TypeScript', 'Firebase']),
              ('AI tutor', 'Intel internship', 490, ['Generative AI', 'Python', 'FastAPI', 'TensorFlow']), ('Vision projects', 'Retina-Vista, Shot analysis', 640, ['Python', 'TensorFlow', 'OpenCV', 'MediaPipe'])]
    Y = {n: 44 + i * 42 for i, n in enumerate(names)}; x0, x1 = 266, 560; css = ''; HOT = '#ec5268'
    b = f'<rect width="{W}" height="{H}" rx="14" fill="{INK}"/>'
    path = lambda n, py: f'M{x0} {Y[n]}C{x0+150} {Y[n]} {x1-150} {py} {x1} {py}'
    for _, _, py, ns in places: b += f'<path d="{"".join(path(n, py) for n in ns)}" fill="none" stroke="#45424c" stroke-width="2"/>'
    for n in names: b += text(n, x0 - 22 - width(n, 'T', 23), Y[n] + 8, 23) + f'<circle cx="{x0}" cy="{Y[n]}" r="8" fill="#77747d"/>'
    for a, s, py, ns in places: b += f'<circle cx="{x1}" cy="{py}" r="{10+len(ns)*1.6:.0f}" fill="#77747d"/>' + text(a, x1 + 44, py - 2, 29, 'B') + text(s, x1 + 44, py + 28, 21, 'T', '#d3d3d5')
    for k, (a, s, py, ns) in enumerate(places):
        b += f'<g class="on o{k}"><path class="flow" d="{"".join(path(n, py) for n in ns)}" fill="none" stroke="{HOT}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 13"/>'
        b += ''.join(f'<circle cx="{x0}" cy="{Y[n]}" r="11" fill="{HOT}"/>' for n in ns) + f'<circle cx="{x1}" cy="{py}" r="{10+len(ns)*1.6:.0f}" fill="{HOT}"/></g>'
        css += f'.o{k}{{animation-delay:{k*5-20}s}}'
    css = ('.on{animation:on 20s linear infinite}@keyframes on{0%{opacity:0}2%,23%{opacity:1}25%,100%{opacity:0}}.flow{animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-13}}' + css
           + '@media (prefers-reduced-motion:reduce){.o1,.o2,.o3{display:none}}')
    save('skills.svg', W, H, 'Skill map connecting each skill to where it was used: GrowthIQ, AI web apps, the Intel AI tutor and computer vision projects', b, css)

# ---------- work cards
def work():
    order = list(range(100)); random.shuffle(order); gone = set(order[:70]); art = ''
    for i in range(100):
        x, y = 44 + i % 20 * 27, 48 + i // 20 * 32
        art += dots([(x, y, 6)], '#cf5064') + dots([(x, y, 19)], WHITE, f'class="z" style="animation-delay:{order.index(i)*.02:.2f}s"' if i in gone else '')
    card('work-sizing.svg', '70% less time', 'Market sizing, now with gevent and Redis', RED, WHITE, art, '.z{animation:z 7s ease-in-out infinite}@keyframes z{0%,12%{opacity:1;transform:none}26%,88%{opacity:0;transform:translateY(-26px)}100%{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.z{display:none}}')
    cells = [(48 + c * 40, 42 + r * 30) for r in range(5) for c in range(5)]; tgt = [(384 + i * 34, 160 - j * 22) for i, h in enumerate([2, 3, 4, 5, 3]) for j in range(h)]
    art = ''.join(f'<rect x="{x-17}" y="{y-12}" width="35" height="25" fill="none" stroke="#98989e" stroke-width="2"/>' for x, y in cells) + f'<rect x="340" y="28" width="228" height="164" rx="8" fill="{WHITE}"/>'
    for i, (a, t) in enumerate(zip(random.sample(cells, len(tgt)), tgt)):
        art += dots([(*a, 12)], INK) + f'<circle class="v" style="--x:{a[0]-t[0]}px;--y:{a[1]-t[1]}px;animation-delay:{i*.09:.2f}s" cx="{t[0]}" cy="{t[1]}" r="8.5" fill="{RED}"/>'
    card('work-slides.svg', 'Excel to slides', 'Client report decks, built automatically', GREY, INK, art, '.v{animation:v 6s cubic-bezier(.65,0,.35,1) infinite backwards}@keyframes v{0%,8%{transform:translate(var(--x),var(--y))}36%,90%{transform:none;opacity:1}96%{transform:none;opacity:0}97%{transform:translate(var(--x),var(--y));opacity:0}100%{transform:translate(var(--x),var(--y));opacity:1}}')
    art = dots([(x, y, 4) for y in range(26, 206, 20) for x in range(30, 580, 20)], '#55525c')
    for k, (x, y, w, h) in enumerate([(90, 60, 92, 62), (276, 118, 70, 62), (440, 46, 112, 72)]):
        art += dots([(x + i, y + j, 11) for i in range(16, w - 6, 15) for j in range(16, h - 6, 15)], WHITE) + f'<rect class="bx" style="animation-delay:{k*.9}s" x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#ec5268" stroke-width="4"/>'
    art += '<path class="sc" d="M20 16V206" stroke="#ec5268" stroke-width="3"/>'
    card('work-drone.svg', 'Drone vision', 'Object detection research, CSIR-CSIO', INK, WHITE, art, '.bx{transform-box:fill-box;transform-origin:center;animation:bx 5s ease-out infinite backwards}@keyframes bx{0%,10%{opacity:0;transform:scale(1.5)}22%,90%{opacity:1;transform:none}100%{opacity:0;transform:none}}.sc{animation:sc 5s linear infinite}@keyframes sc{to{transform:translateX(560px)}}')
    layers = [[], [], []]
    for r in range(10):
        for c in range(34):
            x, y = 36 + c * 16, 26 + r * 18.5; d = math.hypot((x - 300) / 1.0, y - 112); near = max(0, 1 - (d / 98) ** 2) ** .5 if d < 98 else 0
            layers[0 if near == 0 else 1 if near < .7 else 2].append((x, y, 4 + near * 11))
    art = ''.join(dots(l, c, f'class="dp" style="--d:{d}px"') for l, c, d in zip(layers, ['#dd7e8d', '#f3c3ca', WHITE], [2, 6, 11]))
    card('work-depth.svg', 'Depth from video', 'Samsung PRISM, 30% less compute', RED, WHITE, art, '.dp{animation:dp 5s ease-in-out infinite alternate}@keyframes dp{from{transform:translateX(calc(var(--d)*-1))}to{transform:translateX(var(--d))}}')


# ---------- the story: an anime Shiv shows how he works
import character as ch
WAVE = ([(150, 226), (262, 262), (244, 130)], 'open', 4, 'wv')
STORY = ch.CSS + ('.wv{transform-origin:230px 240px;animation:wv 1.5s ease-in-out infinite alternate}@keyframes wv{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}'
    '.pt{animation:pt 1.3s ease-in-out infinite alternate}@keyframes pt{from{transform:none}to{transform:translate(10px,-4px)}}.dn{animation:dn 1.1s ease-in-out infinite alternate}@keyframes dn{to{transform:translateY(12px)}}'
    '.bb{transform-box:fill-box;transform-origin:center;animation:bb 5s ease-in-out infinite}@keyframes bb{0%,100%{transform:none}50%{transform:translateY(-6px)}}')
def bubble(x, y, lines, tail, size=30, st='B'):
    """tail: the point the bubble speaks from."""
    w = max(width(l, st, size) for l in lines) + 48; h = len(lines) * size * 1.25 + 30; cx, cy = x + w / 2, y + h / 2; tx, ty = tail
    if tx < x or tx > x + w: ex = x if tx < x else x + w; a, b2 = (ex, cy - 14), (ex, cy + 14)
    else: ey = y if ty < y else y + h; k = min(max(tx, x + 44), x + w - 44); a, b2 = (k - 15, ey), (k + 15, ey)
    shape = f'<rect x="{x}" y="{y}" width="{w:.0f}" height="{h:.0f}" rx="24"/><path d="M{a[0]:.0f} {a[1]:.0f}L{tx} {ty}L{b2[0]:.0f} {b2[1]:.0f}Z"/>'
    o = f'<g class="bb"><g fill="{INK}" stroke="{INK}" stroke-width="8" stroke-linejoin="round">{shape}</g><g fill="#fff">{shape}</g>'
    return o + ''.join(text(l, x + 24, y + 15 + size * (1.25 * i + .95), size, st, INK) for i, l in enumerate(lines)) + '</g>'
def tone(W, H, colour, cx, cy, reach):
    """Manga screentone: dots that shrink away from a point."""
    return dots([(x + (9 if (y // 18) % 2 else 0), y, d) for y in range(0, H + 18, 18) for x in range(0, W + 18, 18) for d in [13 * (1 - math.hypot(x - cx, y - cy) / reach)] if d > 1.5], colour)
def panel(name, W, H, bg, alt, body, css=''):
    save(name, W, H, alt, f'<clipPath id="pc"><rect width="{W}" height="{H}" rx="14"/></clipPath><g clip-path="url(#pc)"><rect width="{W}" height="{H}" fill="{bg}"/>{body}</g>', STORY + css)
def label(n, s): 
    w = width(s, 'D', 34) + 88
    return f'<path d="M0 0H{w+22:.0f}L{w:.0f} 62H0Z" fill="{INK}"/><circle cx="36" cy="31" r="19" fill="{RED}"/>' + text(n, 36 - width(n, 'B', 26) / 2, 40, 26, 'B') + text(s, 68, 43, 34, 'D')

def story():
    # opening
    steps = ['Listen', 'Plan', 'Build', 'Speed up', 'Ship']; b = tone(900, 470, '#bdbdc2', 900, 470, 760)
    b += ch.shiv(640, 206, .8, 'smile', 'talk', arms=[WAVE]) + bubble(36, 60, ["Hi, I'm Shiv.", 'This is how I work.'], (510, 180), 34, 'D')
    b += f'<path d="M70 344H430" stroke="{INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 14"/>'
    for i, s in enumerate(steps):
        x = 62 + i * 92; b += f'<circle cx="{x}" cy="344" r="21" fill="{INK}"/><circle class="st" style="animation-delay:{i-5}s" cx="{x}" cy="344" r="21" fill="{RED}"/>' + text(str(i + 1), x - width(str(i + 1), 'B', 24) / 2, 352, 24, 'B') + text(s, x - width(s, 'B', 21) / 2, 396, 21, 'B', INK)
    panel('story-0.svg', 900, 470, GREY, "Anime-style Shiv waves: Hi, I'm Shiv. This is how I work. Listen, plan, build, speed up, ship.", b, '.st{animation:st 5s linear infinite backwards}@keyframes st{0%,18%{opacity:1}22%,100%{opacity:0}}')
    # 1 listen
    b = tone(600, 520, '#bdbdc2', 0, 520, 620)
    for i in range(7):
        y = 474 - i * 27; x = 392 + (i * 37 % 23) - 10
        b += f'<g class="sh" style="animation-delay:{i*.18:.2f}s"><rect x="{x}" y="{y}" width="164" height="24" rx="3" fill="#fff" stroke="{INK}" stroke-width="3"/>' + dots([(x + 18 + j * 22, y + 12, 7) for j in range(7)], RED if i % 4 == 2 else '#a9a9ae') + '</g>'
    b += ch.shiv(178, 290, .84, 'think', 'smile', look=(4, 0)) + bubble(322, 28, ['We do all of', 'this by hand.'], (590, 142), 29, 'T') + bubble(330, 168, ['Show me how.'], (282, 262), 29) + label('1', 'Listen')
    panel('story-1.svg', 600, 520, GREY, 'Panel 1, Listen. The research team says: we do all of this by hand. Shiv answers: show me how.', b, '.sh{animation:sh 3s ease-in-out infinite}@keyframes sh{0%,20%,100%{transform:none}10%{transform:translate(4px,-5px)}}')
    # 2 plan
    b = tone(600, 520, '#c9354b', 600, 0, 680) + f'<rect x="318" y="86" width="256" height="330" rx="10" fill="#fff" stroke="{INK}" stroke-width="6"/><path d="M360 416L340 520M532 416L552 520" stroke="{INK}" stroke-width="8"/>'
    for i, t in enumerate(['Sizing rules', 'Market data', 'Clear answer']):
        y = 112 + i * 102; c = RED if i == 2 else INK
        b += f'<g class="wb" style="animation-delay:{i*.8}s"><rect x="346" y="{y}" width="200" height="64" rx="12" fill="{c}"/>' + text(t, 446 - width(t, 'B', 27) / 2, y + 41, 27, 'B') + (dots([(446, y + 72 + j * 11, 6) for j in range(3)], INK) if i < 2 else '') + '</g>'
    b += ch.shiv(158, 280, .84, 'smile', 'talk', look=(4, -1), arms=[([(142, 232), (196, 300), (196, 186)], 'point', 38, 'pt')]) + label('2', 'Plan')
    panel('story-2.svg', 600, 520, RED, 'Panel 2, Plan. Shiv points at a whiteboard: sizing rules, market data, clear answer.', b, '.wb{animation:wb 6s ease-out infinite backwards}@keyframes wb{0%{opacity:0;transform:translateY(16px)}8%,94%{opacity:1;transform:none}100%{opacity:0}}')
    # 3 build
    b = ''
    for r in range(13):
        random.seed(r); x = 20
        while x < 600:
            w = random.choice([26, 48, 70, 96]); b += f'<path class="cd" style="animation-delay:{-r*.7:.1f}s" d="M{x} {72+r*36}h{w}" stroke="{random.choice(["#45424c","#45424c","#5b5764","#7d2434"])}" stroke-width="9" stroke-linecap="round"/>'; x += w + 24
    b += ch.shiv(300, 236, .84, 'focus', 'flat', look=(0, 4)) + f'<path d="M150 520L168 366Q170 354 182 354H418Q430 354 432 366L450 520Z" fill="{GREY}" stroke="{INK}" stroke-width="5"/>' + dots([(300 + 22 * math.cos(a), 436 + 22 * math.sin(a), 11) for a in np.linspace(0, 2 * math.pi, 9)[:-1]] + [(300, 436, 13)], RED)
    for i, (t, x, y) in enumerate([('React', 28, 120), ('Node.js', 446, 120), ('Python', 22, 286), ('MongoDB', 436, 286)]):
        w = width(t, 'B', 28) + 36; x = min(x, 584 - w); b += f'<g class="tl" style="animation-delay:{i*.5}s"><rect x="{x:.0f}" y="{y}" width="{w:.0f}" height="54" rx="27" fill="{RED}"/>' + text(t, x + 18, y + 37, 28, 'B') + '</g>'
    panel('story-3.svg', 600, 520, INK, 'Panel 3, Build. Shiv codes at a laptop with React, Node.js, Python and MongoDB.', b + label('3', 'Build'), '.cd{animation:cd 5s ease-in-out infinite alternate}@keyframes cd{to{transform:translateX(-46px)}}.tl{animation:tl 6s cubic-bezier(.16,1,.3,1) infinite backwards}@keyframes tl{0%{opacity:0;transform:translateY(60px)}12%,92%{opacity:1;transform:none}100%{opacity:0;transform:none}}')
    # 4 speed up
    random.seed(9); b = ''
    for i in range(46):
        a = 2 * math.pi * (i + random.random() * .6) / 46; r = random.uniform(205, 270); q = random.uniform(.012, .03)
        b += f'<path d="M{190+r*math.cos(a):.0f} {270+r*math.sin(a):.0f}L{190+800*math.cos(a-q):.0f} {270+800*math.sin(a-q):.0f}L{190+800*math.cos(a+q):.0f} {270+800*math.sin(a+q):.0f}Z" fill="#fff" opacity=".9"/>'
    b = f'<g class="sp">{b}</g>' + ch.shiv(180, 290, .84, 'focus', 'smile', look=(4, 0))
    b += f'<rect x="352" y="196" width="226" height="230" rx="16" fill="{INK}"/>' + text('70%', 372, 278, 74, 'D') + text('less time', 374, 318, 32, 'B') + '<rect x="374" y="346" width="182" height="20" rx="10" fill="#45424c"/><rect class="br" x="374" y="346" width="55" height="20" rx="10" fill="#ec5268"/>' + text('gevent, Redis', 374, 404, 25, 'T')
    panel('story-4.svg', 600, 520, RED, 'Panel 4, Speed up. Processing time drops by 70 percent with gevent and Redis.', b + label('4', 'Speed up'), '.sp{transform-origin:190px 270px;animation:sp .5s steps(2) infinite}@keyframes sp{50%{transform:rotate(3deg)}}.br{transform-origin:374px 0;animation:br 4s cubic-bezier(.65,0,.35,1) infinite}@keyframes br{0%,15%{transform:scaleX(3.31)}50%,100%{transform:none}}')
    # 5 ship
    L = Loop(9.); b = tone(900, 470, '#bdbdc2', 0, 0, 760)
    b += f'<rect x="44" y="92" width="404" height="344" rx="22" fill="#fff" stroke="{INK}" stroke-width="5"/>' + f'<path d="M46 150V114a20 20 0 0 1 20-20H426a20 20 0 0 1 20 20V150Z" fill="{RED}"/>' + text('Ask about a market', 70, 132, 27, 'B')
    b += f'<g class="{L.show(.5, 8.4)}"><rect x="136" y="174" width="290" height="58" rx="22" fill="{INK}"/>' + text('How big is this market?', 156, 211, 24) + '</g>'
    b += f'<g class="{L.show(2, 8.4)}"><rect x="66" y="254" width="320" height="158" rx="22" fill="#e6e6e8"/>' + dots([(100 + i * 32, 388 - j * 19, 14) for i, h in enumerate([1, 2, 2, 3, 4, 5, 6]) for j in range(h)], RED, 'class="gr"') + '</g>'
    b += ch.shiv(656, 284, .78, 'happy', 'grin', arms=[([(150, 228), (262, 262), (246, 176)], 'thumb', 8, 'dn')]) + bubble(486, 24, ['Now anyone can just ask.'], (640, 104), 28) + label('5', 'Ship')
    panel('story-5.svg', 900, 470, GREY, 'Panel 5, Ship. A user asks how big a market is and the chat widget answers. Shiv: now anyone can just ask.', b, L.css)
    # guides between sections
    for n, a, c, m, k, flip in [('experience', "First, where I've been.", 'Four internships, then full time.', 'smile', 'talk', 0), ('growthiq', "Now, what I'm building.", 'Ask a market question and watch.', 'happy', 'grin', 1),
                                ('skills', 'No skill bars here.', 'Each line leads to real work.', 'think', 'smile', 0), ('projects', 'Want to see code?', 'Pick any card below.', 'smile', 'grin', 1), ('contact', "That's my story.", 'What are you building?', 'happy', 'talk', 0)]:
        W, H = 900, 330; hand = WAVE if n == 'contact' else ([(150, 226), (252, 110), (262, 184)], 'point', 180, 'dn')
        w = max(width(a, 'D', 34), width(c, 'T', 28)) + 60; bx = 330 if not flip else 570 - w
        g = ch.shiv(0, 0, .62, m, k, look=(4 if not flip else 4, 0), arms=[hand])
        g = f'<g transform="translate({140 if not flip else 760} 154)' + (' scale(-1 1)' if flip else '') + f'">{g}</g>'
        t = f'<path d="M{(bx+4) if not flip else (bx+w-4):.0f} 96L{bx-52 if not flip else bx+w+52:.0f} 122L{(bx+4) if not flip else (bx+w-4):.0f} 130Z" fill="{RED}"/>'
        g += f'<g class="bb">{t}<rect x="{bx:.0f}" y="46" width="{w:.0f}" height="128" rx="28" fill="{RED}"/>' + text(a, bx + 30, 100, 34, 'D') + text(c, bx + 30, 144, 28, 'T') + '</g>'
        save(f'guide-{n}.svg', W, H, f'Shiv: {a} {c}', g, STORY)
story()

# ---------- RAG over published reports
def rag():
    W, H = 900, 450; L = Loop(11.); random.seed(12); b = f'<rect width="{W}" height="{H}" rx="14" fill="{GREY}"/>'
    for i in range(5):
        x, y = 44 + i * 13, 74 + i * 15
        b += f'<rect x="{x}" y="{y}" width="112" height="146" rx="8" fill="#fff" stroke="{INK}" stroke-width="3"/>'
    b += f'<path d="M98 134H208V166H98Z" fill="{RED}"/>' + ''.join(f'<path d="M112 {y}h{w}" stroke="#a9a9ae" stroke-width="7" stroke-linecap="round"/>' for y, w in [(190, 78), (208, 62), (226, 72), (244, 44)])
    ch_ = [(284 + c * 34, 98 + r * 44) for r in range(4) for c in range(3)]
    for i, (x, y) in enumerate(ch_): b += f'<rect class="ck" style="--x:{-120-(i%3)*30}px;animation-delay:{i*.07-11:.2f}s" x="{x}" y="{y}" width="26" height="32" rx="4" fill="{INK}"/>'
    pts = []
    while len(pts) < 64:
        a, rr = random.uniform(0, 6.283), 104 * random.random() ** .5; p = (536 + rr * math.cos(a), 176 + rr * math.sin(a))
        if all(math.dist(p, q) > 17 for q in pts): pts.append(p)
    q = (560, 160); near = sorted(pts, key=lambda p: math.dist(p, q))[:6]
    b += ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="5.500" fill="#8d8c94"/>' for x, y in pts)
    b += f'<g class="{L.show(3.2, 10)}"><circle class="rg" cx="{q[0]}" cy="{q[1]}" r="40" fill="none" stroke="{RED}" stroke-width="4"/>' + ''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="8.500" fill="{RED}"/>' for x, y in near) + '</g>'
    b += f'<rect x="686" y="66" width="180" height="220" rx="20" fill="#fff" stroke="{INK}" stroke-width="4"/>'
    for i, w in enumerate([128, 104, 122, 86]): b += f'<path class="{L.show(4.6+i*.55, 10)}" d="M712 {104+i*28}h{w}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>'
    b += f'<g class="{L.show(7.2, 10)}">' + ''.join(f'<rect x="{708+i*46}" y="224" width="36" height="42" rx="5" fill="{RED}"/><path d="M{716+i*46} 238h20M{716+i*46} 250h13" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' for i in range(3)) + '</g>'
    b += dots([(x, 176, 6) for x in range(226, 274, 12)] + [(x, 176, 6) for x in range(392, 424, 12)] + [(x, 176, 6) for x in range(650, 682, 12)], INK)
    for x, a, c in [(44, 'Reports', 'Already published'), (284, 'Chunks', 'Small pieces'), (464, 'Search', 'Closest meaning'), (686, 'Answer', 'From the reports')]: b += text(a, x, 354, 29, 'B', INK) + text(c, x, 388, 22, 'T', INK)
    save('rag.svg', W, H, 'Animated RAG pipeline: published reports are split into chunks, searched by meaning, and used to answer', b, L.css + '.ck{animation:ck 11s cubic-bezier(.16,1,.3,1) infinite}@keyframes ck{0%{opacity:0;transform:translateX(var(--x))}14%,92%{opacity:1;transform:none}100%{opacity:0;transform:none}}.rg{transform-box:fill-box;transform-origin:center;animation:rg 1.6s ease-in-out infinite alternate}@keyframes rg{to{transform:scale(1.14)}}')
rag()
career(); artifacts(); skills(); work()
hero(); system(); cards(); buttons()

# ---------- the same portrait as raw dots, for the 3D story: x, y, size, tone as int16
def portrait_bin():
    P = 4.4; im = cv2.imread(f'{SRC}/portrait.jpg'); m = cv2.imread(f'{SRC}/mask.png', 0)
    g = cv2.createCLAHE(1.6, (6, 6)).apply(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)); g = cv2.addWeighted(g, 1.5, cv2.GaussianBlur(g, (0, 0), 3), -.5, 0); g = cv2.GaussianBlur(g, (0, 0), 1.3) / 255.
    out = []
    for r in range(int(545 / P)):
        for c in range(int(450 / P) + 1):
            x = c * P + (P / 2 if r % 2 else 0); y = 48 + r * P
            if x >= 450 or y >= 588 or m[int(y), int(x)] == 0: continue
            v = g[int(y), int(x)]; s = min(P * 1.12, P * (.25 + (v - .4) * 1.75)) if v > .4 else min(P * 1.3, P * (.35 + (.4 - v) * 3.6))
            out += [int((x - 225) * 10), int((590 - y) * 10), int(s * 100), 1 if v > .4 else 0]
    np.array(out, dtype='<i2').tofile(os.path.join(OUT, '..', 'docs', 'shots', 'me.bin')); print('me.bin', len(out) // 4, 'dots')
portrait_bin()
