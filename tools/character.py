"""Shiv as an anime character. Head centre is (0, 0); the bust ends near y = 420."""
import math
LINE, SUIT, SUIT2, SKIN, SHADE, BLUSH = '#17161a', '#2d2c35', '#474553', '#d39a6c', '#b0744a', '#c4775a'
RED, WHITE, HAIR, SHINE = '#b0162f', '#ffffff', '#19171d', '#45414f'

HAIR_BACK = 'M-75 22C-86 0-92-30-88-54L-103-62C-93-70-93-88-85-100L-95-115C-77-114-66-130-47-138L-46-154C-28-146-6-160 18-156L36-168C39-156 58-154 72-142L92-147C89-134 100-122 102-106L118-100C108-90 108-72 100-56L109-43C100-34 92-4 76 22Z'
FACE = 'M-70-46C-73-10-71 22-65 44C-60 66-42 88-22 101C-9 109 9 109 22 101C42 88 60 66 65 44C71 22 73-10 70-46C50-96-50-96-70-46Z'
# hair falls from a high side sweep: forehead stays open like in the photo
HAIR_FRONT = ('M-75 22C-86 0-92-30-88-54L-103-62C-93-70-93-88-85-100L-95-115C-77-114-66-130-47-138L-46-154C-28-146-6-160 18-156L36-168C39-156 58-154 72-142L92-147C89-134 100-122 102-106L118-100C108-90 108-72 100-56L109-43C100-34 92-4 76 22'
              'C74 4 73-14 69-30C68-42 62-52 54-60C46-54 34-52 22-56C28-60 32-64 34-69C16-56-8-52-28-58C-22-61-18-65-15-70C-32-64-46-54-54-42C-64-32-70-12-75 22Z')
STRANDS = ['M-66-66C-58-98-34-120-4-126', 'M-44-74C-32-98-8-112 22-114', 'M2-74C22-86 40-102 50-124', 'M40-70C58-80 72-94 78-112', 'M66-50C78-58 86-70 88-84', 'M-78-40C-80-56-78-70-72-82']
TORSO = 'M-40 118C-58 146-112 154-142 170C-170 186-178 236-184 300L-192 430H192L184 300C178 236 170 186 142 170C112 154 58 146 40 118Z'

BIG = '<g transform="translate(0 110) scale(1.2) translate(0 -110)">'

def _p(d, fill='none', stroke=None, w=0, extra=''):
    s = f' stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ''
    return f'<path d="{d}" fill="{fill}"{s} {extra}/>'

def eye(side, look, mood):
    x = 33 * side; lx, ly = look; o = f'<g transform="translate({x} 16)">'
    if mood == 'happy':
        return o + _p('M-18 5C-10-12 10-12 18 5', stroke=LINE, w=6.5) + '</g>'
    h = 17 if mood != 'focus' else 12.5
    white = f'M-19 1C-14-{h} 12-{h+2} 19-1C17 {h-1} 8 {h+1} 0 {h+1}C-10 {h+1}-17 {h-4}-19 1Z'
    if side < 0: white = f'M19 1C14-{h}-12-{h+2}-19-1C-17 {h-1}-8 {h+1} 0 {h+1}C10 {h+1} 17 {h-4} 19 1Z'
    cid = f'e{"l" if side<0 else "r"}{mood}'
    o += f'<g class="eye"><clipPath id="{cid}"><path d="{white}"/></clipPath>' + _p(white, WHITE)
    o += f'<g clip-path="url(#{cid})"><g transform="translate({lx} {ly})"><ellipse rx="12.5" ry="16" fill="#4a2a1a"/><ellipse cy="5" rx="9" ry="9" fill="#8a5030"/><ellipse rx="6" ry="8.5" fill="{LINE}"/><circle cx="-4.5" cy="-7" r="4.6" fill="#fff"/><circle cx="5" cy="7" r="2.2" fill="#fff"/></g>'
    o += f'<path d="M-22-20H22V-{h-8}C8-{h-3}-8-{h-3}-22-{h-8}Z" fill="{LINE}" opacity=".18"/></g>'
    top = f'M-20 2C-14-{h+1} 12-{h+3} 20-1L24-6' if side > 0 else f'M20 2C14-{h+1}-12-{h+3}-20-1L-24-6'
    o += _p(top, stroke=LINE, w=6) + _p(f'M-9 {h+1}C-3 {h+2.5} 4 {h+2.5} 9 {h+1}', stroke=SHADE, w=2.5) + '</g></g>'
    return o

def brow(side, mood):
    d = 'M-23 3C-10-6 10-8 27 4C10 0-8 3-22 11Z'      # thick, tapering outward
    if side < 0: d = 'M23 3C10-6-10-8-27 4C-10 0 8 3 22 11Z'
    y, r = {'smile': (-17, 0), 'focus': (-10, -11), 'happy': (-21, 0), 'think': (-16 - 5 * side, 3)}[mood]
    return f'<path transform="translate({34*side} {y}) rotate({r*side})" d="{d}" fill="{HAIR}" stroke="{HAIR}" stroke-width="3" stroke-linejoin="round"/>'

def mouth(kind):
    if kind == 'grin':
        return _p('M-25 61C-10 66 12 66 26 60C22 80 10 87 0 87C-12 87-22 79-25 61Z', '#6d1f24', LINE, 3.6) + _p('M-21 64.500C-8 69 10 69 22 63.500C21 69 19 72 17 74C6 77-6 77-16 74C-18 71-20 68-21 64.500Z', WHITE)
    if kind == 'talk':
        return _p('M-14 63C-6 60 8 60 15 63C14 80 6 85 0 85C-8 85-14 77-14 63Z', '#6d1f24', LINE, 3.6, 'class="talk"')
    if kind == 'flat': return _p('M-13 70C-4 67 8 67 15 70', stroke=LINE, w=4.500)
    return _p('M-22 64C-10 76 12 76 24 62', stroke=LINE, w=4.500)

def head(mood='smile', mouth_kind='grin', look=(0, 0)):
    o = '<g class="head">' + BIG + _p(HAIR_BACK, HAIR)
    for s in (-1, 1):                                                              # ears
        o += f'<g transform="scale({s} 1)">' + _p('M66 6C76-6 90 0 88 18C87 34 78 46 67 42Z', SKIN, LINE, 3.6) + _p('M74 12C80 12 81 22 75 30', stroke=SHADE, w=3) + '</g>'
    o += _p(FACE, SKIN, LINE, 4)
    o += '<clipPath id="fc"><path d="' + FACE + '"/></clipPath><g clip-path="url(#fc)">'
    o += _p('M-80-70H80V-26C50-44 20-40-10-44C-40-44-60-30-72 14L-80 20Z', SHADE, extra='opacity=".55"')   # hair shadow
    o += _p('M74-20C62 20 62 60 20 112L90 110V-20Z', SHADE, extra='opacity=".4"')
    # short beard and moustache
    o += _p('M-74 26C-66 44-60 56-47 64C-38 58-32 52-22 51C-10 47-5 50 0 50.500C5 50 10 47 22 51C32 52 38 58 47 64C60 56 66 44 74 26V116H-74Z', '#4b2f22', extra='opacity=".42"')
    o += _p('M-30 60C-18 55 18 55 30 60C30 78 16 92 0 92C-16 92-30 78-30 60Z', SKIN) + _p('M-27 60C-18 51-6 51 0 54C6 51 18 51 28 60C16 57-14 57-27 60Z', '#4b2f22', extra='opacity=".6"')
    o += _p('M-9 94C-4 91 5 91 10 94L6 101H-6Z', '#4b2f22', extra='opacity=".5"')
    for s in (-1, 1): o += f'<ellipse cx="{46*s}" cy="42" rx="13" ry="6" fill="{BLUSH}" opacity=".55"/>'
    o += '</g>' + _p('M4 24C8 34 10 39 6 42C2 44-3 44-6 42', stroke='#8a5534', w=3.6)
    o += eye(-1, look, mood) + eye(1, look, mood) + mouth(mouth_kind)
    o += _p(HAIR_FRONT, HAIR, LINE, 2) + ''.join(_p(d, stroke=SHINE, w=3.2) for d in STRANDS) + brow(-1, mood) + brow(1, mood)
    return o + '</g></g>'

def torso():
    o = _p(TORSO, SUIT, LINE, 4)
    o += _p('M-33 70V126L0 184L33 126V70Z', SKIN, LINE, 3.6) + _p('M-33 88C-14 112 16 114 33 90V108C14 132-14 128-33 106Z', SHADE)     # neck
    o += _p('M-44 116L-62 164L-8 300H8L62 164L44 116L0 196Z', WHITE, LINE, 3)                                                       # shirt
    o += _p('M-44 114C-54 124-62 140-64 158L-30 196L0 190Z', WHITE, LINE, 3.6) + _p('M44 114C54 124 62 140 64 158L30 196L0 190Z', WHITE, LINE, 3.6)
    o += _p('M0 192V300', stroke='#c9c9cf', w=3) + ''.join(f'<circle cx="6" cy="{y}" r="3.4" fill="#b9b9c0"/>' for y in (222, 254))
    o += _p('M-50 196L0 306L50 196L74 430H-74Z', '#201f26', LINE, 3) + ''.join(f'<circle cx="0" cy="{y}" r="5" fill="{SUIT2}"/>' for y in (336, 376, 414))   # waistcoat
    for s in (-1, 1):                                                                                                               # lapels and jacket fronts
        o += f'<g transform="scale({s} 1)">' + _p('M58 136C70 220 52 330 34 430H186L180 300C174 236 166 192 140 172Z', SUIT) + _p('M60 134L98 156L88 190L112 200C96 280 66 360 36 428C52 330 66 230 60 134Z', SUIT2, LINE, 3.4) + '</g>'
    o += '<g transform="translate(118 268)">' + _p('M-22 4L-18-20L-6-8L4-30L14-10L26-18L24 4Z', RED, LINE, 3) + ''.join(f'<circle cx="{x}" cy="{y}" r="2" fill="#fff"/>' for x, y in [(-12, -6), (-2, -4), (5, -16), (10, -4), (19, -8), (3, -8)]) + _p('M-28 4H30', stroke=SUIT2, w=6) + '</g>'
    return o

def arm(pts, hand='open', angle=0, cls='', sticker=0, flip=1, edge=False):
    """Sleeve through pts (shoulder, elbow, wrist); the hand is drawn at the wrist, fingers toward angle."""
    (a, b), (c, d), (e, f) = pts; path = f'M{a} {b}Q{c} {d} {e} {f}'; L = math.hypot(e - c, f - d); ux, uy = (e - c) / L, (f - d) / L
    cuff = f'M{e} {f}l{ux*10:.1f} {uy*10:.1f}'; hx, hy = e + ux * 30, f + uy * 30
    F = {'open': [(-19, -16, -30, -38), (-9, -20, -12, -52), (3, -21, 4, -55), (14, -17, 19, -47), (18, 2, 36, -14)],
         'point': [(-10, -14, -10, -58)], 'fist': [], 'thumb': [(-6, -14, -8, -46)]}[hand]
    knuckles = {'point': 'M2-20V-8M11-17V-5', 'fist': 'M-9-20V-9M0-21V-9M9-19V-8', 'thumb': 'M4-10H20M5 0H22M4 10H19'}.get(hand, '')
    fd = ''.join(f'M{p} {q}L{r} {s}' for p, q, r, s in F)
    o = f'<g class="{cls}">'
    if edge: return o + _p(path, stroke=WHITE, w=62 + sticker * 2) + f'<g transform="translate({hx:.1f} {hy:.1f}) rotate({angle}) scale({flip} 1)"><circle r="{24+sticker}" fill="#fff"/>' + (_p(fd, stroke=WHITE, w=16 + sticker * 2) if fd else '') + '</g></g>'
    o += _p(path, stroke=LINE, w=66) + _p(path, stroke=SUIT, w=59) + _p(cuff, stroke=LINE, w=52, extra='style="stroke-linecap:butt"') + _p(cuff, stroke=WHITE, w=46, extra='style="stroke-linecap:butt"')
    o += f'<g transform="translate({hx:.1f} {hy:.1f}) rotate({angle}) scale({flip} 1)">' + (_p(fd, stroke=LINE, w=18) if fd else '') + f'<circle r="24" fill="{SKIN}" stroke="{LINE}" stroke-width="3.6"/>' + (_p(fd, stroke=SKIN, w=11.5) if fd else '') + (_p(knuckles, stroke=SHADE, w=3) if knuckles else '') + '</g>'
    return o + '</g>'

def outline(w):
    """White sticker edge, so the dark suit reads on any page colour."""
    ear = 'M66 6C76-6 90 0 88 18C87 34 78 46 67 42ZM-66 6C-76-6-90 0-88 18C-87 34-78 46-67 42Z'
    return _p(TORSO, WHITE, WHITE, w * 2) + '<g class="head">' + BIG + _p(HAIR_BACK, WHITE, WHITE, w * 1.7) + _p(FACE + ear, WHITE, WHITE, w * 1.7) + '</g></g>' if w else ''

CSS = ('.head{transform-origin:0 110px;animation:hd 5s ease-in-out infinite}@keyframes hd{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2.5deg)}}'
       '.eye{animation:ey 4.2s linear infinite}@keyframes ey{0%,93%,100%{transform:none}96%{transform:scaleY(.08)}}'
       '.talk{transform-origin:0 63px;animation:tk .42s ease-in-out infinite alternate}@keyframes tk{from{transform:scaleY(.35)}to{transform:none}}')

def shiv(x, y, scale, mood='smile', mouth_kind='grin', look=(0, 0), arms=(), behind=(), sticker=9):
    """arms / behind: tuples of arm() arguments drawn in front of or behind the body."""
    edge = ''.join(arm(*a, sticker=sticker, edge=True) for a in (*behind, *arms)) if sticker else ''
    return (f'<g transform="translate({x} {y}) scale({scale})">{edge}{outline(sticker)}' + ''.join(arm(*a) for a in behind)
            + torso() + head(mood, mouth_kind, look) + ''.join(arm(*a) for a in arms) + '</g>')
