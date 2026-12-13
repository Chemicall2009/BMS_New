#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""AD STUDIO DESKTOP v4.0 — PySide6 GUI для рекламы 1920x1080."""
from __future__ import annotations
import base64, io, json, os, random, re, sys, tempfile, zipfile
from pathlib import Path

try:
    from PySide6.QtCore import Qt, QTimer, QUrl, QSize
    from PySide6.QtGui import QAction, QColor, QFont, QPixmap, QKeySequence, QPalette
    from PySide6.QtWidgets import (
        QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout, QSplitter,
        QListWidget, QListWidgetItem, QFormLayout, QLineEdit, QTextEdit, QSpinBox,
        QPushButton, QLabel, QComboBox, QCheckBox, QColorDialog, QFileDialog,
        QMessageBox, QGroupBox, QScrollArea, QGridLayout, QTabWidget, QStatusBar,
        QToolBar, QSizePolicy, QDialog, QDialogButtonBox, QTableWidget,
        QTableWidgetItem, QHeaderView, QAbstractItemView, QTextBrowser, QFrame,
        QMenu, QToolButton, QStyle,
    )
except ImportError:
    print("PySide6 не установлен. sudo pacman -S pyside6"); sys.exit(1)

try:
    from PySide6.QtWebEngineWidgets import QWebEngineView
    HAS_WEB = True
except ImportError:
    HAS_WEB = False

os.environ.setdefault("QTWEBENGINE_CHROMIUM_FLAGS", "--no-sandbox")

APP_NAME = "AD STUDIO DESKTOP"
VERSION = "4.2"
W, H = 1920, 1080
CTA_H = 120


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


def _safe_src(s):
    s = (s or "").strip()
    if s.startswith("data:image/") or re.match(r"^https?://", s):
        return s.replace('"', "&quot;")
    return ""


# ============================================================
# QR
# ============================================================
class QRCode:
    CAP = {
        1: {"L": (26, 7, [(1, 19)]), "M": (26, 10, [(1, 16)]), "Q": (26, 13, [(1, 13)]), "H": (26, 17, [(1, 9)])},
        2: {"L": (44, 10, [(1, 34)]), "M": (44, 16, [(1, 28)]), "Q": (44, 22, [(1, 22)]), "H": (44, 28, [(1, 16)])},
        3: {"L": (70, 15, [(1, 55)]), "M": (70, 26, [(1, 44)]), "Q": (70, 18, [(2, 17)]), "H": (70, 22, [(2, 13)])},
        4: {"L": (100, 20, [(1, 80)]), "M": (100, 18, [(2, 32)]), "Q": (100, 26, [(2, 24)]), "H": (100, 16, [(4, 9)])},
        5: {"L": (134, 26, [(1, 108)]), "M": (134, 24, [(2, 43)]), "Q": (134, 18, [(2, 15), (2, 16)]), "H": (134, 22, [(2, 11), (2, 12)])},
        6: {"L": (172, 18, [(2, 68)]), "M": (172, 16, [(4, 27)]), "Q": (172, 24, [(4, 19)]), "H": (172, 28, [(4, 15)])},
        7: {"L": (196, 20, [(2, 78)]), "M": (196, 18, [(4, 31)]), "Q": (196, 18, [(2, 14), (4, 15)]), "H": (196, 26, [(4, 13), (1, 14)])},
        8: {"L": (242, 24, [(2, 97)]), "M": (242, 22, [(2, 38), (2, 39)]), "Q": (242, 22, [(4, 18), (2, 19)]), "H": (242, 26, [(4, 14), (2, 15)])},
        9: {"L": (292, 30, [(2, 116)]), "M": (292, 22, [(3, 36), (2, 37)]), "Q": (292, 20, [(4, 16), (4, 17)]), "H": (292, 24, [(4, 12), (4, 13)])},
        10: {"L": (346, 18, [(2, 68), (2, 69)]), "M": (346, 26, [(4, 43), (1, 44)]), "Q": (346, 24, [(6, 19), (2, 20)]), "H": (346, 28, [(6, 15), (2, 16)])},
    }
    ALIGN = {1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
             7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]}
    ECL_BITS = {"L": 1, "M": 0, "Q": 3, "H": 2}
    EXP = [0] * 512
    LOG = [0] * 256
    _x = 1
    for _i in range(255):
        EXP[_i] = _x; LOG[_x] = _i
        _x <<= 1
        if _x & 0x100:
            _x ^= 0x11D
    for _i in range(255, 512):
        EXP[_i] = EXP[_i - 255]

    @classmethod
    def gmul(cls, a, b):
        return 0 if a == 0 or b == 0 else cls.EXP[cls.LOG[a] + cls.LOG[b]]

    @classmethod
    def rs_gen(cls, n):
        g = [1]
        for i in range(n):
            ng = [0] * (len(g) + 1)
            for j, c in enumerate(g):
                ng[j] ^= c; ng[j + 1] ^= cls.gmul(c, cls.EXP[i])
            g = ng
        return g

    @classmethod
    def rs_encode(cls, data, n):
        gen = cls.rs_gen(n)
        res = list(data) + [0] * n
        for i in range(len(data)):
            f = res[i]
            if f:
                for j, g in enumerate(gen):
                    res[i + j] ^= cls.gmul(g, f)
        return res[len(data):]

    def __init__(self, text, ecl="M"):
        data = text.encode("utf-8")
        self.ecl = ecl if ecl in self.ECL_BITS else "M"
        self.version = None
        for v in range(1, 11):
            total, ecn, blocks = self.CAP[v][self.ecl]
            cap = sum(b * d for b, d in blocks)
            cc = 8 if v < 10 else 16
            if 4 + cc + len(data) * 8 <= cap * 8:
                self.version = v
                break
        if not self.version:
            raise ValueError("QR: >270 байт")
        self._build(data)

    def _build(self, data):
        v = self.version
        total, ecn, blocks = self.CAP[v][self.ecl]
        cap = sum(b * d for b, d in blocks)
        cc = 8 if v < 10 else 16
        bits = []

        def put(val, n):
            for i in range(n - 1, -1, -1):
                bits.append((val >> i) & 1)

        put(4, 4); put(len(data), cc)
        for b in data:
            put(b, 8)
        put(0, min(4, cap * 8 - len(bits)))
        while len(bits) % 8:
            bits.append(0)
        cw = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]
        pads = [0xEC, 0x11]; pi = 0
        while len(cw) < cap:
            cw.append(pads[pi % 2]); pi += 1
        dblocks, eblocks, pos = [], [], 0
        for nb, nd in blocks:
            for _ in range(nb):
                blk = cw[pos:pos + nd]; pos += nd
                dblocks.append(blk); eblocks.append(self.rs_encode(blk, ecn))
        final = []
        for i in range(max(len(b) for b in dblocks)):
            for b in dblocks:
                if i < len(b):
                    final.append(b[i])
        for i in range(ecn):
            for b in eblocks:
                final.append(b[i])
        size = 17 + 4 * v
        self.size = size
        m = [[None] * size for _ in range(size)]

        def finder(r, c):
            for dr in range(-1, 8):
                for dc in range(-1, 8):
                    rr, cc2 = r + dr, c + dc
                    if 0 <= rr < size and 0 <= cc2 < size:
                        on = (0 <= dr <= 6 and 0 <= dc <= 6 and
                              (dr in (0, 6) or dc in (0, 6) or (2 <= dr <= 4 and 2 <= dc <= 4)))
                        m[rr][cc2] = 1 if on else 0

        finder(0, 0); finder(0, size - 7); finder(size - 7, 0)
        for i in range(8, size - 8):
            m[6][i] = m[i][6] = 1 if i % 2 == 0 else 0
        for r in self.ALIGN[v]:
            for c in self.ALIGN[v]:
                if (r == 6 and c == 6) or (r == 6 and c == self.ALIGN[v][-1]) or (r == self.ALIGN[v][-1] and c == 6):
                    continue
                for dr in range(-2, 3):
                    for dc in range(-2, 3):
                        m[r + dr][c + dc] = 1 if max(abs(dr), abs(dc)) != 1 else 0
        m[size - 8][8] = 1
        if v >= 7:
            rem = v
            for _ in range(12):
                rem = (rem << 1) ^ ((rem >> 11) * 0x1F25)
            vbits = (v << 12) | rem
            for i in range(18):
                b = (vbits >> i) & 1
                a, bb = size - 11 + i % 3, i // 3
                m[a][bb] = b; m[bb][a] = b
        for i in range(9):
            if m[8][i] is None: m[8][i] = 0
            if m[i][8] is None: m[i][8] = 0
        for i in range(8):
            if m[8][size - 1 - i] is None: m[8][size - 1 - i] = 0
            if m[size - 1 - i][8] is None: m[size - 1 - i][8] = 0
        reserved = [[c is not None for c in row] for row in m]
        bitstream = []
        for byte in final:
            for i in range(7, -1, -1):
                bitstream.append((byte >> i) & 1)
        bi, upward, col = 0, True, size - 1
        while col > 0:
            if col == 6: col -= 1
            rows = range(size - 1, -1, -1) if upward else range(size)
            for r in rows:
                for c in (col, col - 1):
                    if not reserved[r][c]:
                        m[r][c] = bitstream[bi] if bi < len(bitstream) else 0
                        bi += 1
            upward = not upward; col -= 2
        best, best_pen = None, None
        for mask in range(8):
            mm = self._apply_mask(m, reserved, mask)
            self._write_format(mm, mask)
            pen = self._penalty(mm)
            if best_pen is None or pen < best_pen:
                best_pen, best = pen, mm
        self.matrix = best

    def _mask_fn(self, mask, r, c):
        return [
            lambda r, c: (r + c) % 2 == 0, lambda r, c: r % 2 == 0,
            lambda r, c: c % 3 == 0, lambda r, c: (r + c) % 3 == 0,
            lambda r, c: (r // 2 + c // 3) % 2 == 0,
            lambda r, c: (r * c) % 2 + (r * c) % 3 == 0,
            lambda r, c: ((r * c) % 2 + (r * c) % 3) % 2 == 0,
            lambda r, c: ((r + c) % 2 + (r * c) % 3) % 2 == 0,
        ][mask](r, c)

    def _apply_mask(self, m, reserved, mask):
        mm = [row[:] for row in m]
        for r in range(self.size):
            for c in range(self.size):
                if not reserved[r][c] and self._mask_fn(mask, r, c):
                    mm[r][c] ^= 1
        return mm

    def _write_format(self, m, mask):
        fmt = (self.ECL_BITS[self.ecl] << 3) | mask
        rem = fmt
        for _ in range(10):
            rem = (rem << 1) ^ ((rem >> 9) * 0x537)
        val = ((fmt << 10) | rem) ^ 0x5412
        size = self.size

        def bit(i):
            return (val >> i) & 1

        pos1 = [(8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8),
                (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8)]
        pos2 = [(size - 1, 8), (size - 2, 8), (size - 3, 8), (size - 4, 8), (size - 5, 8),
                (size - 6, 8), (size - 7, 8), (8, size - 8), (8, size - 7), (8, size - 6),
                (8, size - 5), (8, size - 4), (8, size - 3), (8, size - 2), (8, size - 1)]
        for i in range(15):
            m[pos1[i][0]][pos1[i][1]] = bit(14 - i)
            m[pos2[i][0]][pos2[i][1]] = bit(14 - i)
        m[size - 8][8] = 1

    def _penalty(self, m):
        s = self.size
        pen = 0
        for line in m:
            run = 1
            for i in range(1, s):
                if line[i] == line[i - 1]: run += 1
                else:
                    if run >= 5: pen += run - 2
                    run = 1
            if run >= 5: pen += run - 2
        for c in range(s):
            run = 1
            for r in range(1, s):
                if m[r][c] == m[r - 1][c]: run += 1
                else:
                    if run >= 5: pen += run - 2
                    run = 1
            if run >= 5: pen += run - 2
        for r in range(s - 1):
            for c in range(s - 1):
                if m[r][c] == m[r][c + 1] == m[r + 1][c] == m[r + 1][c + 1]:
                    pen += 3
        dark = sum(sum(row) for row in m)
        pen += abs(dark * 100 // (s * s) - 50) // 5 * 10
        return pen

    def to_svg(self, px=12, margin=4, fg="#2C2C2C", bg="#FFFFFF", rounded=False, label=None):
        s = self.size
        full = (s + margin * 2) * px
        lab_h = 64 if label else 0
        parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">'
                 % (full, full + lab_h, full, full + lab_h)]
        parts.append('<rect width="%d" height="%d" rx="%d" fill="%s"/>'
                     % (full, full + lab_h, 24 if label else 0, bg))
        r = px * 0.32 if rounded else 0
        for rr in range(s):
            for cc in range(s):
                if self.matrix[rr][cc]:
                    x, y = (cc + margin) * px, (rr + margin) * px
                    parts.append('<rect x="%.1f" y="%.1f" width="%d" height="%d" rx="%.1f" fill="%s"/>'
                                 % (x, y, px, px, r, fg))
        if label:
            parts.append('<text x="%d" y="%d" text-anchor="middle" font-family="Arial,sans-serif" '
                         'font-weight="bold" font-size="30" fill="%s">%s</text>'
                         % (full, full + 40, fg, esc(label)[:40]))
        parts.append('</svg>')
        return "".join(parts)


def make_qr_data_uri(text, ecl="M", fg="#2C2C2C", bg="#FFFFFF", rounded=True, label=None):
    qr = QRCode(text, ecl)
    svg = qr.to_svg(px=12, margin=3, fg=fg, bg=bg, rounded=rounded, label=label)
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()


# ============================================================
# SHADERS
# ============================================================
SHADERS = {"plasma": "Плазма", "fire": "Огонь", "ocean": "Океан",
    "matrix_rain": "Matrix Rain", "noise_flow": "Flow Noise",
    "voronoi": "Voronoi", "checker_warp": "Checker Warp",
    "rainbow_ring": "Rainbow Ring", "starfield_gl": "Starfield GPU",
    "electricity": "Молнии", "lava": "Лава", "aurora_gl": "Аврора GPU"}

SHADERS.update({"sunset": "Закат", "candle_chart": "Свечи",
                "waves_shader": "Волны GPU", "palm_shadow": "Пальма"})

SHADER_SRC = {
"plasma": "precision mediump float;uniform vec2 u_res;uniform float u_time;void main(){vec2 uv=gl_FragCoord.xy/u_res;float v=sin(uv.x*10.+u_time)+sin((uv.y*10.+u_time)*.5)+sin(sin(uv.x*3.+u_time)+cos(uv.y*3.+u_time))+sin(length(uv-.5)*15.-u_time*2.);v*=.25;vec3 col=vec3(sin(v*3.14),sin(v*3.14+2.),sin(v*3.14+4.));gl_FragColor=vec4(col*.5+.5,1.);}",
"fire": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float t=u_time*.8;float v=n(uv*8.+vec2(0.,-t*3.))+n(uv*16.+vec2(t,-t*5.))*.5+n(uv*32.)*.25;v=clamp(v,0.,1.);float ht=smoothstep(.0,.7,v)*(1.-uv.y);vec3 col=mix(vec3(.1,0.,0.),vec3(1.,.4,0.),ht);col=mix(col,vec3(1.,1.,.4),pow(ht,3.));gl_FragColor=vec4(col,1.);}",
"ocean": "precision mediump float;uniform vec2 u_res;uniform float u_time;void main(){vec2 uv=gl_FragCoord.xy/u_res;float w=sin(uv.x*12.+u_time*1.5)*.02+sin(uv.x*24.+u_time*2.3)*.01+sin(uv.y*8.-u_time*1.2)*.015;float d=uv.y+w;vec3 deep=vec3(.02,.08,.25),surf=vec3(.1,.45,.7),foam=vec3(.9,.95,1.);vec3 col=mix(deep,surf,d);col=mix(col,foam,smoothstep(.48,.52,d+w*2.));gl_FragColor=vec4(col,1.);}",
"matrix_rain": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(float n){return fract(sin(n)*43758.5453);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float ci=floor(uv.x*40.);float sp=.5+h(ci)*1.5;float drop=fract(uv.y*sp-u_time*sp*.3+h(ci*7.)*10.);float tr=smoothstep(.0,.15,drop)*smoothstep(.5,.15,drop);float br=tr*(.5+h(ci+floor(u_time))*0.5);gl_FragColor=vec4(vec3(.1,br,br*.3),1.);}",
"noise_flow": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float v=n(uv*5.+u_time*.3)+n(uv*10.+u_time*.5)*.5;v/=1.5;gl_FragColor=vec4(mix(vec3(.95,.42,0.),vec3(.2,0.,.4),v),1.);}",
"voronoi": "precision mediump float;uniform vec2 u_res;uniform float u_time;vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}void main(){vec2 uv=gl_FragCoord.xy/u_res*8.;vec2 ip=floor(uv),fp=fract(uv);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=h2(ip+g);o=.5+.5*sin(u_time+6.28*o);md=min(md,length(g+o-fp));}gl_FragColor=vec4(vec3(md*.8,md*.3,md*1.2),1.);}",
"checker_warp": "precision mediump float;uniform vec2 u_res;uniform float u_time;void main(){vec2 uv=gl_FragCoord.xy/u_res;uv+=vec2(sin(uv.y*10.+u_time)*.02,cos(uv.x*10.+u_time*1.3)*.02);float chk=mod(floor(uv.x*20.)+floor(uv.y*12.),2.);gl_FragColor=vec4(mix(vec3(.1,.1,.12),vec3(.95,.42,0.),chk),1.);}",
"rainbow_ring": "precision mediump float;uniform vec2 u_res;uniform float u_time;void main(){vec2 uv=(gl_FragCoord.xy-u_res*.5)/min(u_res.x,u_res.y);float ang=atan(uv.y,uv.x),dist=length(uv);float ring=abs(dist-.3-sin(ang*3.+u_time*2.)*.05);float glow=exp(-ring*12.);vec3 rb=.5+.5*cos(ang*2.+vec3(0.,2.09,4.18)+u_time);gl_FragColor=vec4(rb*glow,1.);}",
"starfield_gl": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float st=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 cell=floor(uv*(200.+fi*100.)),fr=fract(uv*(200.+fi*100.))-.5;float hv=h(cell+fi*100.);if(hv>.97){float tw=sin(u_time*2.+hv*100.)*.5+.5;st+=tw*exp(-length(fr)*8.);}}gl_FragColor=vec4(vec3(st),1.);}",
"electricity": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float bolt=n(uv*15.+vec2(u_time*3.,-u_time*2.));bolt=pow(smoothstep(.45,.55,bolt),8.);float glow=n(uv*5.+u_time)*.3;gl_FragColor=vec4(bolt*vec3(.6,.8,1.)+glow*vec3(.1,.05,.3),1.);}",
"lava": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float v=n(uv*6.+u_time*.4)+n(uv*12.+u_time*.7)*.5+n(uv*24.-u_time)*.25;v/=1.75;v=clamp(v,0.,1.);vec3 col=mix(vec3(.2,0.,0.),vec3(1.,.3,0.),v);col=mix(col,vec3(1.,.9,.3),pow(v,4.));gl_FragColor=vec4(col,1.);}",
"aurora_gl": "precision mediump float;uniform vec2 u_res;uniform float u_time;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 uv=gl_FragCoord.xy/u_res;float b1=n(uv*3.+vec2(u_time*.2,0.)),b2=n(uv*5.+vec2(-u_time*.3,u_time*.1)),b3=n(uv*8.+vec2(u_time*.15,-u_time*.2));float au=(b1*.5+b2*.3+b3*.2)*smoothstep(.3,.7,uv.y);vec3 col=mix(vec3(.1,.9,.4),vec3(.5,.1,.9),b2)+vec3(.1,.3,.9)*b3*.3;gl_FragColor=vec4(col*au,1.);}",
}


SHADER_SRC.update({
"sunset": ("precision mediump float;uniform vec2 u_res;uniform float u_time;"
"void main(){vec2 uv=gl_FragCoord.xy/u_res;float y=uv.y;"
"vec3 sky=mix(vec3(1.,.4,.7),vec3(.2,0.,.4),y);"
"float sunY=.35;float d=length(vec2((uv.x-.5)*1.5,uv.y-sunY));"
"vec3 sun=vec3(1.,.9,.3)*smoothstep(.15,.0,d);"
"float lines=step(.5,fract(uv.y*40.+u_time*.5))*step(y,sunY);"
"vec3 col=mix(sky+sun*(1.-lines),vec3(.1,0.,.2),smoothstep(sunY,sunY+.3,y));"
"gl_FragColor=vec4(col,1.);}"),
"candle_chart": ("precision mediump float;uniform vec2 u_res;uniform float u_time;"
"float h(float n){return fract(sin(n)*43758.5453);}"
"void main(){vec2 uv=gl_FragCoord.xy/u_res;"
"float ci=floor(uv.x*30.);float cw=.025;float cx=fract(uv.x*30.);"
"float base=h(ci+floor(u_time));float top=h(ci+1.+floor(u_time));"
"float lo=min(base,top),hi=max(base,top);"
"float y=1.-uv.y;float body=step(lo,y)*step(y,hi)*(1.-step(cw,cx));"
"float wick=step(.48,cx)*step(cx,.52)*step(lo-.1,y)*step(y,hi+.1);"
"vec3 col=vec3(.05,.05,.08);"
"col=mix(col,vec3(.05,.8,.5),body*(top>base));"
"col=mix(col,vec3(.9,.2,.3),body*(top<=base));"
"col=mix(col,vec3(1.),wick*.3);"
"float grid=step(.98,fract(uv.y*20.))*.08;"
"gl_FragColor=vec4(col+grid,1.);}"),
"waves_shader": ("precision mediump float;uniform vec2 u_res;uniform float u_time;"
"void main(){vec2 uv=gl_FragCoord.xy/u_res;"
"float w=0.;for(int i=0;i<4;i++){float f=float(i);"
"w+=sin((uv.x*8.+u_time*(.3+f*.2))*f+uv.y*10.)*.05;} "
"float band=smoothstep(.4,.6,sin(uv.y*6.+w*20.+u_time)*.5+.5);"
"vec3 col=mix(vec3(.05,.3,.7),vec3(.2,.9,1.),band);"
"gl_FragColor=vec4(col,1.);}"),
"palm_shadow": ("precision mediump float;uniform vec2 u_res;uniform float u_time;"
"float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}"
"void main(){vec2 uv=gl_FragCoord.xy/u_res;"
"float trunk=step(.48,uv.x)*step(uv.x,.52)*step(.5,uv.y);"
"float leaf=0.;for(int i=0;i<5;i++){float a=float(i)*1.2;"
"float lx=uv.x-.5-cos(a)*.2*(uv.y-.5);float ly=uv.y-.5-sin(a)*.2*(uv.y-.5);"
"leaf+=smoothstep(.05,.0,abs(lx))*step(.5,uv.y);}"
"float shadow=(trunk+leaf*.4)*.8;"
"vec3 sky=mix(vec3(1.,.5,.3),vec3(.3,0.,.4),uv.y);"
"gl_FragColor=vec4(sky*(1.-shadow),1.);}"),
})

FONT_STYLES = {"default": "Стандартный", "gradient": "Градиент", "stroke": "Обводка",
    "shadow_deep": "Тень", "kinetic": "Кинетический", "metallic": "Металлик",
    "neon_text": "Неон", "retro_8bit": "Ретро 8-bit", "glass": "Стекло", "glitch_txt": "Глитч"}

EFFECTS = {"particles": "Частицы", "meteors": "Метеоры", "bokeh": "Боке", "snow": "Снег",
    "bubbles": "Пузыри", "confetti": "Конфетти", "starfield": "Звёзды", "sparkles": "Искры",
    "fireflies": "Светлячки", "dust_motes": "Пылинки", "grid": "Сетка", "waves": "Волны",
    "rays": "Лучи", "rings": "Кольца", "hexagons": "Шестиугольники", "triangles": "Треугольники",
    "dots_pulse": "Точки-пульс", "speedlines": "Скорость", "spiral": "Спираль",
    "spotlight": "Прожектор", "lens_flare": "Lens flare", "chromatic": "Хром. аберрация",
    "prism": "Призма", "god_rays": "God Rays", "scanline": "Скан-линия",
    "grain": "Плёнка", "vignette": "Виньетка", "film_strip": "Киноплёнка",
    "halftone": "Полутон", "gradient": "Живой градиент", "zoom_bg": "Зум фона",
    "tilt": "Параллакс", "shake": "Дрожание", "breathing": "Дыхание", "orbit": "Орбита",
    "ticker": "Бегущая строка", "typewriter": "Печатная машинка",
    "float_cards": "Парящие карточки", "shine": "Блик", "neon": "Неон",
    "glow_phone": "Пульс телефона", "aurora": "Аврора CSS", "ripple": "Круги",
    "morph_blob": "SVG morph"}


EFFECTS.update({
    "sunset": "Закат-волна", "steam": "Пар/дым", "glitter": "Блёстки",
    "stars_trail": "Звёздные трейлы", "checkerboard_flip": "3D-шахматы",
    "glitch_bars": "Глитч-полосы", "barcode": "Штрих-код",
})

TRANSITIONS = {"fade": "Fade", "slide": "Slide", "wipe": "Wipe", "zoom": "Zoom",
    "blur": "Blur", "flip": "3D Flip", "iris": "Iris", "cut": "Cut",
    "dissolve": "Dissolve", "shatter": "Shatter", "unroll": "Unroll",
    "crossfade": "Crossfade"}

QUALITY_LEVELS = {
    1: {"name": "Q1 Экономия", "desc": "Только текст и фон",
        "effects": [], "shaders": [], "fonts": ["default"],
        "flags": {"blur": False, "shadow": False, "grad_anim": False,
                  "particles": False, "heavy_trans": False, "svg_filter": False}},
    2: {"name": "Q2 Базовый", "desc": "CSS-градиенты",
        "effects": ["gradient", "zoom_bg"], "shaders": [],
        "fonts": ["default", "gradient", "stroke"],
        "flags": {"blur": False, "shadow": True, "grad_anim": True,
                  "particles": False, "heavy_trans": False, "svg_filter": False}},
    3: {"name": "Q3 Стандарт", "desc": "Частицы + 4 шейдера",
        "effects": ["particles", "bokeh", "meteors", "snow", "bubbles", "confetti",
                    "starfield", "sparkles", "grid", "waves", "rays", "rings",
                    "gradient", "zoom_bg", "shine", "neon", "glow_phone", "typewriter",
                    "float_cards", "ticker"],
        "shaders": ["plasma", "fire", "ocean", "matrix_rain"],
        "fonts": ["default", "gradient", "stroke", "shadow_deep", "neon_text"],
        "flags": {"blur": True, "shadow": True, "grad_anim": True,
                  "particles": True, "heavy_trans": False, "svg_filter": False}},
    4: {"name": "Q4 Высокий", "desc": "Всё, включая blur/3D",
        "effects": list(EFFECTS), "shaders": list(SHADERS), "fonts": list(FONT_STYLES),
        "flags": {"blur": True, "shadow": True, "grad_anim": True,
                  "particles": True, "heavy_trans": True, "svg_filter": False}},
    5: {"name": "Q5 Ультра", "desc": "Q4 + SVG-фильтры",
        "effects": list(EFFECTS), "shaders": list(SHADERS), "fonts": list(FONT_STYLES),
        "flags": {"blur": True, "shadow": True, "grad_anim": True,
                  "particles": True, "heavy_trans": True, "svg_filter": True}},
}
HEAVY_TRANS = {"blur", "flip", "iris", "dissolve", "shatter"}


def filter_quality(cfg):
    q = max(1, min(5, int(cfg.get("quality", 3))))
    if cfg.get("tv_safe"):
        q = min(q, 2)
    lvl = QUALITY_LEVELS[q]
    eff = [e for e in cfg.get("effects", []) if e in lvl["effects"]]
    sh = cfg.get("shader", "") if cfg.get("shader", "") in lvl["shaders"] else ""
    fs = cfg.get("font_style", "default") if cfg.get("font_style", "default") in lvl["fonts"] else "default"
    tr = cfg.get("transition", "fade")
    if tr in HEAVY_TRANS and not lvl["flags"]["heavy_trans"]:
        tr = "fade"
    scenes = [dict(s) for s in (cfg.get("scenes") or [])]
    for s in scenes:
        if s.get("transition", "fade") in HEAVY_TRANS and not lvl["flags"]["heavy_trans"]:
            s["transition"] = "fade"
    dropped = set(cfg.get("effects", [])) - set(eff)
    info = []
    if dropped: info.append("отброшено: " + ", ".join(sorted(dropped)))
    if cfg.get("shader", "") and not sh: info.append("шейдер недоступен")
    if cfg.get("font_style", "default") != "default" and fs == "default": info.append("шрифт понижен")
    return eff, sh, fs, tr, scenes, lvl["flags"], info


def P(**kw):
    d = dict(
        brand="Дом.ru", tagline="Интернет · ТВ · Связь", headline="В КАЖДЫЙ ДОМ",
        features=[{"icon": "\U0001F310", "title": "ИНТЕРНЕТ", "sub": "До 1 Гбит/с · Стабильно"},
                  {"icon": "\U0001F4FA", "title": "ИНТЕРАКТИВНОЕ ТВ", "sub": "200+ каналов · Пауза · Архив"}],
        phone="+7 (918) 940-40-09", cta_note="Подключим за 1 день · Бесплатно",
        bg="#F26C00", bg2="#FF8C42", fg="#FFFFFF", accent="#FF4D00",
        font="'Arial Black','Helvetica Neue',Arial,sans-serif",
        duration=10, quality=3, effects=["particles", "gradient", "glow_phone"],
        layout="center", kids=False, logo_dot="#FF2D2D",
        logo_img="", logo_pos="content", logo_size=200, logo_glow=False,
        qr_enabled=False,
        tv_safe=False,
        qr_url="https://dom.ru/?utm_source=bowling&utm_medium=tv&phone=79189404009",
        qr_label="Сканируй — подключись", qr_pos="bottom-right", qr_size=260,
        qr_fg="#2C2C2C", qr_bg="#FFFFFF", qr_rounded=True, qr_ecl="M",
        transition="fade", shader="", font_style="default",
        ticker_text="Дом.ru · интернет до 1 Гбит/с · ТВ в пакете · техподдержка рядом",
        scenes=[],
    )
    d.update(kw); return d


PRESETS = {
    "eco_minimal": dict(name="Q1 Эко-минимум", desc="Только текст",
        cfg=P(quality=1, effects=[], shader="", font_style="default",
              bg="#FFFFFF", bg2="#F5F5F5", fg="#2C2C2C", accent="#F26C00", logo_dot="#F26C00")),
    "basic_clean": dict(name="Q2 Базовый", desc="Градиент, типографика",
        cfg=P(quality=2, effects=["gradient"], shader="", font_style="gradient", layout="left")),
    "standard_dynamic": dict(name="Q3 Стандарт", desc="Частицы + плазма",
        cfg=P(quality=3, effects=["particles", "gradient", "glow_phone"],
              shader="plasma", font_style="neon_text")),
    "domru_classic": dict(name="Дом.ru Классика", desc="Фирменный оранжевый", cfg=P()),
    "domru_dark": dict(name="Дом.ru Тёмный", desc="Тёмный, неон",
        cfg=P(quality=4, bg="#2C2C2C", bg2="#1A1A1A", fg="#F26C00", accent="#FF4D00",
              headline="БЫСТРЫЙ ИНТЕРНЕТ ДЛЯ ДОМА", font_style="neon_text",
              effects=["neon", "bokeh", "glow_phone", "shine", "vignette"])),
    "neon_cyberpunk": dict(name="Неон-Сити", desc="Киберпанк",
        cfg=P(quality=5, bg="#12002B", bg2="#2B0050", fg="#FF9E42", accent="#FF4D00",
              headline="СКОРОСТЬ ДО 1 ГБИТ/С", shader="electricity", font_style="glitch_txt",
              effects=["grid", "meteors", "neon", "glow_phone", "chromatic"])),
    "minimal": dict(name="Минимализм", desc="Белый, воздух",
        cfg=P(quality=4, bg="#FFFFFF", bg2="#F5F5F5", fg="#2C2C2C", accent="#F26C00",
              logo_dot="#F26C00", headline="ИНТЕРНЕТ + ТВ", font_style="glass",
              layout="left", effects=["spotlight", "glow_phone"])),
    "bowling": dict(name="Боулинг Night", desc="BoWSys: лучи, ticker",
        cfg=P(quality=4, bg="#141420", bg2="#241436", fg="#FFFFFF", accent="#F26C00",
              headline="ПОКА ЖДЁШЬ ИГРУ — ПОДКЛЮЧИ ДОМ",
              tagline="Дом.ru · интернет для всей семьи", shader="plasma",
              effects=["rays", "bubbles", "glow_phone", "shine", "ticker", "vignette"])),
    "kids": dict(name="Kids-режим", desc="Пузыри, конфетти",
        cfg=P(quality=3, bg="#FFB25E", bg2="#FFD9A0", fg="#2C2C2C", accent="#F26C00",
              logo_dot="#E02020", headline="ИНТЕРНЕТ ДЛЯ ВСЕЙ СЕМЬИ",
              cta_note="Подробности — у родителей", font_style="kinetic",
              effects=["bubbles", "confetti", "float_cards"], kids=True)),
    "family": dict(name="Семейный вечер", desc="Тёплые тона",
        cfg=P(quality=4, bg="#B34700", bg2="#F26C00", fg="#FFFFFF",
              headline="СЕМЬЯ ОНЛАЙН ВМЕСТЕ", font_style="shadow_deep",
              effects=["bokeh", "gradient", "glow_phone", "float_cards", "breathing"])),
    "gamer": dict(name="Геймер", desc="Matrix rain, speed lines",
        cfg=P(quality=5, bg="#0D0D12", bg2="#1E1030", fg="#FF6B00", accent="#FF4D00",
              headline="ИГРАЙ БЕЗ ЛАГОВ", shader="matrix_rain", font_style="retro_8bit",
              features=[{"icon": "\U0001F3AE", "title": "НИЗКИЙ ПИНГ", "sub": "Стабильное соединение"},
                        {"icon": "\u26A1", "title": "ДО 1 ГБИТ/С", "sub": "Игры и стримы без пауз"}],
              effects=["grid", "scanline", "neon", "speedlines", "glow_phone"])),
    "tv_pack": dict(name="Пакет ТВ+Интернет", desc="Комбо-пакет",
        cfg=P(quality=3, headline="ИНТЕРНЕТ + ТВ В ОДНОМ ПАКЕТЕ", font_style="gradient",
              effects=["float_cards", "gradient", "shine", "glow_phone"])),
    "promo": dict(name="Акция (честная)", desc="Конфетти, metallic",
        cfg=P(quality=4, headline="ПОДКЛЮЧЕНИЕ БЕСПЛАТНО",
              cta_note="Акция до конца месяца", font_style="metallic",
              effects=["confetti", "gradient", "glow_phone", "shine"])),
    "winter": dict(name="Зимний", desc="Snow, звёзды, god rays",
        cfg=P(quality=5, bg="#101A2E", bg2="#1E2C4A", fg="#FFFFFF",
              headline="ТЕПЛО ДОМА — БЫСТРО В СЕТИ", shader="starfield_gl",
              font_style="stroke",
              effects=["snow", "starfield", "bokeh", "glow_phone", "vignette", "god_rays"])),
    "retro_tv": dict(name="Ретро-ТВ", desc="Скан-линии, плёнка",
        cfg=P(quality=4, bg="#1A1A1A", bg2="#2C2C2C", fg="#F26C00",
              headline="НАСТРОЙСЯ НА ДОМ.RU", font_style="retro_8bit",
              effects=["scanline", "typewriter", "spotlight", "grain", "glow_phone", "halftone", "film_strip"])),
    "speed": dict(name="Скорость", desc="Fire shader, meteors",
        cfg=P(quality=5, bg="#F26C00", bg2="#FF4D00", fg="#FFFFFF", headline="ДО 1 ГБИТ/С",
              shader="fire", font_style="kinetic",
              effects=["meteors", "speedlines", "zoom_bg", "shine", "glow_phone", "spiral"])),
    "elegant_left": dict(name="Элегант", desc="Left, waves, lens flare",
        cfg=P(quality=4, bg="#2C2C2C", bg2="#3A3A3A", fg="#FFFFFF", layout="left",
              headline="НАДЁЖНЫЙ ИНТЕРНЕТ РЯДОМ",
              tagline="Локальный провайдер · техподдержка рядом", font_style="gradient",
              effects=["spotlight", "waves", "glow_phone", "lens_flare"])),
    "aurora_qr": dict(name="Аврора + QR", desc="GPU-аврора, QR",
        cfg=P(quality=5, bg="#1A0E2E", bg2="#3D1D5C", fg="#FFFFFF", accent="#FF6B00",
              headline="ПОДКЛЮЧИСЬ ЗА МИНУТУ", shader="aurora_gl",
              font_style="neon_text", qr_enabled=True, qr_pos="right-center", qr_size=300,
              effects=["aurora", "rings", "sparkles", "glow_phone", "vignette"],
              transition="blur")),
    "cinema": dict(name="Кино-премиум", desc="Grain, vignette, iris",
        cfg=P(quality=5, bg="#0F0F14", bg2="#26262E", fg="#FFFFFF", accent="#F26C00",
              headline="ИНТЕРНЕТ КАК ИСКУССТВО", tagline="Дом.ru · технологии для дома",
              font_style="shadow_deep",
              effects=["spotlight", "grain", "vignette", "tilt", "glow_phone", "bokeh", "lens_flare"],
              transition="iris")),
    "shader_collection": dict(name="Коллекция шейдеров", desc="Ротация сцен",
        cfg=P(quality=5, bg="#1A0500", bg2="#330000", fg="#FFE0B0", accent="#FF6B00",
              headline="ГОРЯЧИЕ СКИДКИ", font_style="metallic", shader="lava",
              effects=["sparkles", "confetti", "glow_phone", "vignette", "god_rays", "morph_blob"],
              transition="dissolve",
              scenes=[{"headline": "СПОКОЙСТВИЕ СВЯЗИ", "tagline": "Океан стабильности", "transition": "crossfade"},
                      {"headline": "СЕТЕВАЯ АРХИТЕКТУРА", "tagline": "Voronoï геометрия", "transition": "shatter"},
                      {"headline": "ЗАЖГИ СВОЙ ДОМ", "tagline": "Огонь скорости", "transition": "zoom"}])),
}



# ============================================================
# PRESETS v4.1 — новые шаблоны
# ============================================================
PRESETS.update({
    "cyber_2077": dict(name="Cyber 2077", desc="Жёлтый/циан, глитч, сканлайны",
        cfg=P(quality=5, bg="#0A0A0A", bg2="#1A1A00", fg="#FCEE0A", accent="#00E5FF",
              headline="SYSTEM ONLINE", tagline="// Нейроинтерфейс активирован",
              font_style="glitch_txt", shader="electricity",
              effects=["grid", "scanline", "neon", "glow_phone", "chromatic", "vignette"],
              transition="dissolve",
              features=[{"icon": "\u26A1", "title": "SPEED", "sub": "1 Гбит/с без лагов"},
                        {"icon": "\U0001F512", "title": "SECURE", "sub": "AES-256 шифрование"}])),

    "lofi_sunset": dict(name="Lo-Fi Sunset", desc="Vaporwave: закат, сетка, розовый",
        cfg=P(quality=5, bg="#2E1B3D", bg2="#FF6B9D", fg="#FFFFFF", accent="#FFB347",
              headline="chill vibes only", tagline="dom.ru · connection for vibes",
              font_style="metallic", shader="sunset",
              effects=["grid", "sunset", "stars_trail", "vignette", "bokeh", "grain"],
              transition="crossfade",
              features=[{"icon": "\U0001F334", "title": "RELAX", "sub": "стабильный интернет"},
                        {"icon": "\U0001F3B5", "title": "STREAM", "sub": "HD без буферизации"}])),

    "y2k_chrome": dict(name="Y2K Chrome", desc="Серебро, блики, 2000-е",
        cfg=P(quality=5, bg="#C0C0C8", bg2="#FFFFFF", fg="#1A1A2E", accent="#7B68EE",
              headline="FUTURE IS NOW", tagline="Интернет нового поколения",
              font_style="metallic", shader="checker_warp",
              effects=["shine", "sparkles", "glow_phone", "gradient", "prism"],
              features=[{"icon": "\U0001F4BF", "title": "1 GBPS", "sub": "ultra speed"},
                        {"icon": "\u2728", "title": "4K TV", "sub": "crystal clear"}])),

    "food_coffee": dict(name="Coffee House", desc="Тёплый коричневый, пар",
        cfg=P(quality=4, bg="#3E2723", bg2="#6D4C41", fg="#FFECB3", accent="#FFA726",
              headline="СВЕЖИЙ ИНТЕРНЕТ", tagline="как утренний кофе — бодрит",
              font_style="shadow_deep", effects=["steam", "bokeh", "breathing", "grain", "vignette"],
              transition="fade",
              features=[{"icon": "\u2615", "title": "ГОРЯЧИЙ", "sub": "до 1 Гбит/с"},
                        {"icon": "\U0001F950", "title": "СВЕЖИЙ", "sub": "24/7 поддержка"}])),

    "fashion_gold": dict(name="Golden Elegance", desc="Чёрный/золото, тонкий шрифт",
        cfg=P(quality=5, bg="#0D0D0D", bg2="#1A1400", fg="#FFD700", accent="#D4AF37",
              headline="ЭЛЕГАНТНОСТЬ СВЯЗИ", tagline="PREMIUM CONNECTION",
              font_style="gradient", shader="noise_flow",
              effects=["spotlight", "grain", "vignette", "lens_flare", "glow_phone", "tilt"],
              transition="iris",
              features=[{"icon": "\u25C6", "title": "PRIVATE", "sub": "персональный менеджер"},
                        {"icon": "\u25C7", "title": "EXCLUSIVE", "sub": "только для вас"}])),

    "tech_mono": dict(name="Mono Tech", desc="Монохром, тонкие линии",
        cfg=P(quality=5, bg="#FAFAFA", bg2="#E8E8E8", fg="#0A0A0A", accent="#FF3B30",
              headline="МИНИМАЛИЗМ", tagline="Только необходимое",
              font_style="stroke", shader="voronoi",
              effects=["grid", "dots_pulse", "zoom_bg", "breathing", "ripple"],
              transition="wipe", layout="left",
              features=[{"icon": "\u2014", "title": "1 Гбит", "sub": "максимальная скорость"},
                        {"icon": "\u25CB", "title": "0 лагов", "sub": "идеальная сеть"}])),

    "sports_energy": dict(name="Sports Energy", desc="Красный/оранжевый, диагональ",
        cfg=P(quality=5, bg="#E60012", bg2="#FF6B00", fg="#FFFFFF", accent="#FFD700",
              headline="ВЗРЫВНАЯ СКОРОСТЬ", tagline="ENERGY · POWER · SPEED",
              font_style="metallic", shader="fire",
              effects=["speedlines", "confetti", "sparkles", "shake", "chromatic", "glow_phone"],
              transition="shatter",
              features=[{"icon": "\U0001F525", "title": "MAX SPEED", "sub": "до 1 Гбит/с"},
                        {"icon": "\U0001F4AA", "title": "POWER", "sub": "без просадок"}])),

    "real_estate": dict(name="Real Estate", desc="Светлый, стекло, недвижимость",
        cfg=P(quality=4, bg="#F5F1E8", bg2="#E0D9C7", fg="#1A1A1A", accent="#8B7355",
              headline="ИНТЕРНЕТ В КАЖДЫЙ ДОМ", tagline="Подключим за 1 день",
              font_style="glass", effects=["bokeh", "float_cards", "zoom_bg", "breathing"],
              transition="slide", layout="left",
              features=[{"icon": "\U0001F3E0", "title": "ДОМ", "sub": "стабильное соединение"},
                        {"icon": "\U0001F511", "title": "КЛЮЧ", "sub": "к быстрому интернету"}])),

    "crypto_trading": dict(name="Crypto Trader", desc="Тёмный, свечи, зелёный/красный",
        cfg=P(quality=5, bg="#0B0E11", bg2="#1E2329", fg="#F0B90B", accent="#0ECB81",
              headline="TO THE MOON", tagline="Скорость. Данные. Прибыль.",
              font_style="neon_text", shader="candle_chart",
              effects=["grid", "scanline", "neon", "dots_pulse", "glow_phone", "ticker"],
              ticker_text="BTC +12% · ETH +8% · DOM.RU +100% · 1 ГБИТ/С · СТАБИЛЬНО 24/7",
              transition="slide",
              features=[{"icon": "\U0001F4C8", "title": "+100%", "sub": "скорость роста"},
                        {"icon": "\U0001F48E", "title": "DIAMOND", "sub": "надёжность связи"}])),

    "music_club": dict(name="Music Club", desc="Неон-клуб, бит-реактив",
        cfg=P(quality=5, bg="#12002B", bg2="#2D0055", fg="#FF00FF", accent="#00FFFF",
              headline="FEEL THE BEAT", tagline="party · music · vibes",
              font_style="neon_text", shader="rainbow_ring",
              effects=["rings", "neon", "bokeh", "glow_phone", "sparkles", "chromatic"],
              transition="zoom",
              features=[{"icon": "\U0001F3A7", "title": "BASS", "sub": "без задержек"},
                        {"icon": "\U0001F3A4", "title": "LIVE", "sub": "HD стримы"}])),

    "corporate_trust": dict(name="Corporate Trust", desc="Navy/белый, доверие",
        cfg=P(quality=3, bg="#1A2849", bg2="#2A3B5C", fg="#FFFFFF", accent="#00A8E8",
              headline="НАДЁЖНЫЙ ПАРТНЁР", tagline="15 лет на рынке · 500 000 клиентов",
              font_style="default", effects=["gradient", "shine", "glow_phone"],
              transition="fade", layout="left",
              features=[{"icon": "\u2713", "title": "ГАРАНТИЯ", "sub": "SLA 99.9%"},
                        {"icon": "\u2605", "title": "ОПЫТ", "sub": "с 2009 года"}])),

    "education_light": dict(name="Education", desc="Голубой/циан, книги",
        cfg=P(quality=4, bg="#E3F2FD", bg2="#90CAF9", fg="#0D47A1", accent="#FF6F00",
              headline="УЧИСЬ ОНЛАЙН", tagline="Скорость для учёбы и работы",
              font_style="gradient", effects=["float_cards", "bubbles", "sparkles", "glow_phone"],
              transition="unroll",
              features=[{"icon": "\U0001F4DA", "title": "УЧЁБА", "sub": "видео-уроки без тормозов"},
                        {"icon": "\U0001F393", "title": "ЗНАНИЯ", "sub": "в облаке"}])),

    "travel_world": dict(name="Travel World", desc="Небо, облака, пин-локации",
        cfg=P(quality=4, bg="#4FC3F7", bg2="#B3E5FC", fg="#01579B", accent="#FF6F00",
              headline="МИР ЖДЁТ ТЕБЯ", tagline="Интернет в каждой точке",
              font_style="shadow_deep", effects=["bubbles", "float_cards", "waves", "glow_phone"],
              transition="crossfade",
              features=[{"icon": "\U0001F30D", "title": "WORLD", "sub": "путешествуй онлайн"},
                        {"icon": "\u2708", "title": "FAST", "sub": "мгновенная загрузка"}])),

    "beauty_rose": dict(name="Rose Gold Beauty", desc="Розовое золото, блёстки",
        cfg=P(quality=5, bg="#FCE4EC", bg2="#F8BBD0", fg="#880E4F", accent="#D4AF37",
              headline="СИЯЙ КАЖДЫЙ ДЕНЬ", tagline="beauty · lifestyle · style",
              font_style="metallic", effects=["bokeh", "sparkles", "glitter", "glow_phone", "breathing"],
              transition="fade",
              features=[{"icon": "\U0001F48E", "title": "GLAM", "sub": "всё в HD"},
                        {"icon": "\u2728", "title": "SHINE", "sub": "без буферизации"}])),

    "gaming_rgb": dict(name="RGB Gamer", desc="Радуга, высокий контраст",
        cfg=P(quality=5, bg="#000000", bg2="#0A0A0A", fg="#FFFFFF", accent="#FF0040",
              headline="GG · EZ · WIN", tagline="ping · fps · domination",
              font_style="retro_8bit", shader="rainbow_ring",
              effects=["scanline", "chromatic", "speedlines", "shake", "neon", "glow_phone"],
              transition="shatter",
              features=[{"icon": "\U0001F3AE", "title": "PLAY", "sub": "без лагов"},
                        {"icon": "\u26A1", "title": "PING", "sub": "<5ms"}])),

    "delivery_fast": dict(name="Delivery Fast", desc="Оранжевый/жёлтый, скорость",
        cfg=P(quality=4, bg="#FF6F00", bg2="#FFB300", fg="#FFFFFF", accent="#1A1A1A",
              headline="ДОСТАВИМ ЗА 1 ДЕНЬ", tagline="быстро · надёжно · недорого",
              font_style="metallic", effects=["speedlines", "sparkles", "shake", "glow_phone", "zoom_bg"],
              transition="slide",
              features=[{"icon": "\U0001F4E6", "title": "FAST", "sub": "за 24 часа"},
                        {"icon": "\U0001F69A", "title": "TRACK", "sub": "онлайн отслеживание"}])),

    "mobile_5g": dict(name="Mobile 5G", desc="Синий, 5G, волны",
        cfg=P(quality=5, bg="#0D47A1", bg2="#1565C0", fg="#FFFFFF", accent="#00E5FF",
              headline="5G СКОРОСТЬ", tagline="Новое поколение интернета",
              font_style="gradient", shader="waves_shader",
              effects=["waves", "rings", "glow_phone", "sparkles", "dots_pulse"],
              transition="zoom",
              features=[{"icon": "\U0001F4F6", "title": "5G", "sub": "до 10 Гбит/с"},
                        {"icon": "\U0001F310", "title": "COVER", "sub": "вся Россия"}])),

    "streaming_cinema": dict(name="Streaming Cinema", desc="Кино, прожектор",
        cfg=P(quality=5, bg="#000000", bg2="#1A0A0A", fg="#FFFFFF", accent="#E50914",
              headline="СМОТРИ БЕЗ ПАУЗ", tagline="кино · сериалы · спорт",
              font_style="shadow_deep", effects=["spotlight", "grain", "vignette", "film_strip", "bokeh", "glow_phone"],
              transition="iris",
              features=[{"icon": "\U0001F3AC", "title": "4K HDR", "sub": "кристально чисто"},
                        {"icon": "\U0001F37F", "title": "NO ADS", "sub": "без рекламы"}])),

    "startup_pitch": dict(name="Startup Pitch", desc="Индиго, парящие карточки",
        cfg=P(quality=4, bg="#1A1A2E", bg2="#16213E", fg="#FFFFFF", accent="#E94560",
              headline="DISRUPT THE FUTURE", tagline="next-gen connectivity",
              font_style="gradient", effects=["float_cards", "gradient", "glow_phone", "shine", "dots_pulse"],
              transition="unroll", layout="left",
              features=[{"icon": "\U0001F680", "title": "GROWTH", "sub": "10x за год"},
                        {"icon": "\U0001F4A1", "title": "VISION", "sub": "интернет будущего"}])),

    "medical_mint": dict(name="Medical Mint", desc="Мята, чистота, крест",
        cfg=P(quality=4, bg="#E0F7FA", bg2="#B2EBF2", fg="#00695C", accent="#00BFA5",
              headline="ЗДОРОВЬЕ ОНЛАЙН", tagline="телемедицина · аптеки · запись",
              font_style="glass", effects=["float_cards", "bubbles", "breathing", "sparkles"],
              transition="fade",
              features=[{"icon": "\u2695", "title": "24/7", "sub": "врач онлайн"},
                        {"icon": "\U0001F3E5", "title": "CLINIC", "sub": "рядом с домом"}])),

    "retro_arcade": dict(name="Retro Arcade", desc="8-бит, монеты, пиксели",
        cfg=P(quality=4, bg="#1A0F2E", bg2="#2D1B69", fg="#FFF700", accent="#FF006E",
              headline="INSERT COIN", tagline="press start · play now",
              font_style="retro_8bit", effects=["scanline", "confetti", "shake", "glow_phone", "sparkles"],
              transition="cut",
              features=[{"icon": "\U0001F579", "title": "1UP", "sub": "жизни без лимита"},
                        {"icon": "\u2B50", "title": "HIGH", "sub": "score 9999"}])),

    "zen_minimal": dict(name="Zen Minimal", desc="Тёплый белый, покой",
        cfg=P(quality=2, bg="#F5F1E8", bg2="#EDE7D9", fg="#3E3A32", accent="#8B7355",
              headline="просто работает", tagline="",
              font_style="default", effects=["breathing", "gradient"],
              transition="fade",
              features=[{"icon": "\u25CB", "title": "интернет", "sub": "как дыхание — незаметно"}])),
})


def _coerce_cfg(data):
    base = P()
    for k, v in (data or {}).items():
        if k.startswith("_"):
            continue
        try:
            if k in ("quality", "duration", "logo_size", "qr_size"):
                base[k] = int(v)
            elif k in ("kids", "tv_safe", "qr_enabled", "qr_rounded", "logo_glow"):
                base[k] = bool(v)
            elif k == "effects":
                base[k] = [e for e in (v or []) if isinstance(e, str) and e in EFFECTS]
            else:
                base[k] = v
        except (TypeError, ValueError):
            pass
    return base


# ============================================================
# HTML generation
# ============================================================
def build_font_css(style, fg, ac):
    if style == "gradient":
        return ("background:linear-gradient(135deg,%s,%s);-webkit-background-clip:text;"
                "-webkit-text-fill-color:transparent;background-clip:text;" % (fg, ac))
    if style == "stroke":
        return "-webkit-text-stroke:3px %s;color:transparent;text-shadow:0 0 30px %s88;" % (fg, ac)
    if style == "shadow_deep":
        return "text-shadow:0 2px 0 #00000040,0 4px 0 #00000030,0 6px 0 #00000020,0 8px 20px rgba(0,0,0,.4);"
    if style == "neon_text":
        return "text-shadow:0 0 7px %s,0 0 15px %s,0 0 30px %s,0 0 60px %s66;color:%s;" % (ac, ac, ac, ac, fg)
    if style == "metallic":
        return ("background:linear-gradient(180deg,#fff 0%%,%s 40%%,#888 60%%,%s 100%%);"
                "-webkit-background-clip:text;-webkit-text-fill-color:transparent;"
                "background-clip:text;filter:drop-shadow(0 4px 8px rgba(0,0,0,.4));" % (fg, fg))
    if style == "glass":
        return ("background:rgba(255,255,255,.15);padding:16px 32px;"
                "border-radius:16px;border:2px solid rgba(255,255,255,.25);color:%s;"
                "box-shadow:0 8px 32px rgba(0,0,0,.2);" % fg)
    if style == "glitch_txt":
        return "position:relative;text-shadow:-3px 0 %s,3px 0 #0ff;animation:glitchAnim 3s infinite;" % ac
    if style == "retro_8bit":
        return "font-family:'Courier New',monospace!important;letter-spacing:4px;text-transform:uppercase;text-shadow:3px 3px 0 #000;"
    return ""


TV_SAFE_FX = {
    "particles", "starfield", "sparkles", "fireflies", "dust_motes",
    "dots_pulse", "ripple", "speedlines", "meteors", "snow", "bubbles",
    "confetti", "hexagons", "triangles", "waves", "rays", "rings",
    "neon", "glow_phone", "shine", "typewriter", "ticker", "float_cards",
    "gradient", "zoom_bg", "breathing", "shake", "spotlight", "prism", "orbit",
}


def build_ad_html(cfg, preview=False):
    eff, shader_key, font_style, trans, scenes, flags, qinfo = filter_quality(cfg)
    fx = set(eff); rnd = random.Random(42)
    tv_safe = bool(cfg.get("tv_safe", False))
    if tv_safe:
        fx = fx & TV_SAFE_FX
    bg, bg2, fg, ac = cfg["bg"], cfg["bg2"], cfg["fg"], cfg["accent"]
    dur = max(3, min(60, int(cfg.get("duration", 10))))
    q = int(cfg.get("quality", 3))

    deco = []
    if flags["particles"]:
        if "particles" in fx:
            for _ in range(26):
                deco.append('<i class="pt" style="left:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(0,100), rnd.uniform(4,12), rnd.uniform(4,12), rnd.uniform(9,18), rnd.uniform(0,18)))
        if "bokeh" in fx:
            for _ in range(10):
                s = rnd.uniform(120,380)
                deco.append('<i class="bk" style="left:%.1f%%;top:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(-5,95), rnd.uniform(-5,90), s, s, rnd.uniform(12,22), rnd.uniform(0,20)))
        if "meteors" in fx:
            for _ in range(9):
                deco.append('<i class="mt" style="left:%.1f%%;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(10,110), rnd.uniform(3.5,7), rnd.uniform(0,7)))
        if "confetti" in fx:
            cols = [ac, "#FFFFFF", "#FFD166", fg]
            for i in range(30):
                deco.append('<i class="cf" style="left:%.1f%%;background:%s;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(0,100), cols[i%len(cols)], rnd.uniform(7,13), rnd.uniform(0,13)))
        if "snow" in fx:
            for _ in range(34):
                s = rnd.uniform(5,14)
                deco.append('<i class="sn" style="left:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(0,100), s, s, rnd.uniform(10,20), rnd.uniform(0,20)))
        if "bubbles" in fx:
            for _ in range(14):
                s = rnd.uniform(30,110)
                deco.append('<i class="bb" style="left:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(0,100), s, s, rnd.uniform(10,18), rnd.uniform(0,18)))
        if "starfield" in fx:
            for _ in range(50):
                s = rnd.uniform(2,6)
                deco.append('<i class="st" style="left:%.1f%%;top:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(0,100), rnd.uniform(0,80), s, s, rnd.uniform(2.5,5), rnd.uniform(0,5)))
        if "sparkles" in fx:
            for _ in range(12):
                deco.append('<i class="spk" style="left:%.1f%%;top:%.1f%%;animation-duration:%.1fs;animation-delay:-%.1fs">\u2726</i>' % (rnd.uniform(5,95), rnd.uniform(5,75), rnd.uniform(2.2,4), rnd.uniform(0,4)))
        if "speedlines" in fx:
            for _ in range(12):
                deco.append('<i class="sl" style="top:%.1f%%;width:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(5,90), rnd.uniform(200,600), rnd.uniform(1.8,3.6), rnd.uniform(0,3.6)))
        if "fireflies" in fx:
            for _ in range(8):
                deco.append('<i class="ff" style="left:%.1f%%;top:%.1f%%;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(10,90), rnd.uniform(10,70), rnd.uniform(6,14), rnd.uniform(0,14)))
        if "dust_motes" in fx:
            for _ in range(20):
                s = rnd.uniform(2,5)
                deco.append('<i class="dm" style="left:%.1f%%;top:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(20,80), rnd.uniform(10,70), s, s, rnd.uniform(15,25), rnd.uniform(0,25)))
        if "hexagons" in fx:
            for _ in range(12):
                s = rnd.uniform(40,100)
                deco.append('<i class="hx" style="left:%.1f%%;top:%.1f%%;width:%.0fpx;height:%.0fpx;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(0,95), rnd.uniform(0,85), s, s*0.87, rnd.uniform(8,16), rnd.uniform(0,16)))
        if "triangles" in fx:
            for _ in range(8):
                s = rnd.uniform(30,80)
                deco.append('<i class="tri" style="left:%.1f%%;top:%.1f%%;border-left:%.0fpx solid transparent;border-right:%.0fpx solid transparent;border-bottom:%.0fpx solid %s44;animation-duration:%.1fs;animation-delay:-%.1fs"></i>' % (rnd.uniform(5,90), rnd.uniform(5,80), s/2, s/2, s, ac, rnd.uniform(10,20), rnd.uniform(0,20)))
        if "dots_pulse" in fx:
            for i in range(40):
                deco.append('<i class="dp" style="left:%.1f%%;top:%.1f%%;animation-delay:-%.1fs"></i>' % ((i%8)*12+4+rnd.uniform(-2,2), (i//8)*16+5+rnd.uniform(-2,2), rnd.uniform(0,4)))
        if "sunset" in fx:
            deco.append('<div class="sunset-glow"></div>')
        if "steam" in fx:
            for i in range(8):
                deco.append('<i class="steam" style="left:%.1f%%;animation-delay:-%.1fs"></i>'
                            % (rnd.uniform(20, 80), rnd.uniform(0, 4)))
        if "glitter" in fx:
            for _ in range(20):
                deco.append('<i class="glt" style="left:%.1f%%;top:%.1f%%;animation-delay:-%.1fs"></i>'
                            % (rnd.uniform(5, 95), rnd.uniform(5, 95), rnd.uniform(0, 2)))
        if "stars_trail" in fx:
            for _ in range(18):
                deco.append('<i class="str" style="left:%.1f%%;top:%.1f%%;animation-delay:-%.1fs"></i>'
                            % (rnd.uniform(5, 95), rnd.uniform(5, 95), rnd.uniform(0, 3)))
        if "glitch_bars" in fx:
            deco.append('<div class="gbars"></div>')
        if "ripple" in fx:
            for i in range(4):
                deco.append('<i class="rp" style="left:%.1f%%;top:%.1f%%;animation-delay:%.1fs"></i>' % (rnd.uniform(20,80), rnd.uniform(20,70), i*2.5))

    if tv_safe and len(deco) > 60:
        deco = deco[:60]

    layers = ""
    if "rays" in fx: layers += '<div class="rays"></div>'
    if "grid" in fx: layers += '<div class="grid"></div>'
    if "waves" in fx: layers += '<div class="waves"><i></i><i></i><i></i></div>'
    if "spotlight" in fx: layers += '<div class="spot"></div>'
    if "scanline" in fx: layers += '<div class="scan"></div>'
    if "aurora" in fx and flags["blur"]: layers += '<div class="aurora"><i></i><i></i><i></i></div>'
    if "rings" in fx: layers += '<div class="rings"><i></i><i></i><i></i></div>'
    if "grain" in fx and flags["blur"]: layers += '<div class="grain"></div>'
    if "vignette" in fx and flags["shadow"]: layers += '<div class="vig"></div>'
    if "god_rays" in fx and flags["blur"]: layers += '<div class="godrays"></div>'
    if "lens_flare" in fx and flags["blur"]: layers += '<div class="flare"></div>'
    if "film_strip" in fx: layers += '<div class="fstrip"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
    if "halftone" in fx: layers += '<div class="halftone"></div>'
    if "spiral" in fx: layers += '<div class="spiral"></div>'
    if "morph_blob" in fx and flags.get("svg_filter"):
        layers += ('<svg class="blob-svg" viewBox="0 0 400 400"><defs><filter id="bf">'
                   '<feTurbulence type="fractalNoise" baseFrequency=".015" numOctaves="3" seed="2"/>'
                   '<feDisplacementMap in="SourceGraphic" scale="40"/></filter></defs>'
                   '<ellipse cx="200" cy="200" rx="160" ry="140" fill="%s" opacity=".15" filter="url(#bf)" class="blob-el"/></svg>' % ac)

    shader_canvas = ""; shader_js = ""
    if shader_key and shader_key in SHADER_SRC:
        shader_canvas = '<canvas id="glcanvas" style="position:absolute;inset:0;z-index:3;width:100%;height:100%"></canvas>'
        frag_src = SHADER_SRC[shader_key].replace("`", "\\`").replace("$", "\\$")
        shader_js = ("(function(){var cv=document.getElementById('glcanvas');if(!cv)return;"
            "var gl=cv.getContext('webgl')||cv.getContext('experimental-webgl');if(!gl)return;"
            "cv.width=%d;cv.height=%d;var vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';"
            "var fs=`%s`;function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}"
            "var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));"
            "gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);gl.useProgram(p);"
            "var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);"
            "gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);"
            "var loc=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(loc);"
            "gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);"
            "var ur=gl.getUniformLocation(p,'u_res'),ut=gl.getUniformLocation(p,'u_time');"
            "gl.uniform2f(ur,%d,%d);"
            "(function loop(t){gl.uniform1f(ut,t*.001);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);"
            "requestAnimationFrame(loop);})(0);})();" % (W, H, frag_src, W, H))

    feats = ""
    card_cls = "feature fc" if "float_cards" in fx else "feature"
    for i, f in enumerate(cfg.get("features", [])[:3]):
        feats += '<div class="%s" style="animation-delay:%.2fs"><div class="fi">%s</div><div class="ft">%s</div><div class="fs">%s</div></div>' % (card_cls, 0.25+i*0.2, esc(f.get("icon","")), esc(f.get("title","")), esc(f.get("sub","")))

    logo_img = _safe_src(cfg.get("logo_img", "")); lsz = int(cfg.get("logo_size", 200))
    lglow = " lglow" if cfg.get("logo_glow") and flags["shadow"] else ""
    if logo_img:
        logo_inner = '<img src="%s" style="max-width:%dpx;max-height:%dpx" alt="logo">' % (logo_img, lsz*2, lsz)
        logo_cls = "logo imglogo" + (" shine" if "shine" in fx else "") + lglow
    else:
        logo_inner = esc(cfg['brand']).replace('.', '<b>.</b>', 1)
        logo_cls = "logo" + (" shine" if "shine" in fx else "") + lglow
    logo_html = '<div class="%s">%s</div>' % (logo_cls, logo_inner)
    corner_logo = ""
    lpos = cfg.get("logo_pos", "content")
    if logo_img and lpos != "content":
        pc = {"top-left": "top:36px;left:44px", "top-center": "top:36px;left:50%%;transform:translateX(-50%%)",
              "bottom-left": "bottom:%dpx;left:44px" % (CTA_H+28)}.get(lpos, "top:36px;left:44px")
        corner_logo = '<div class="cornerlogo%s" style="%s"><img src="%s" style="max-height:%dpx;max-width:%dpx" alt="logo"></div>' % (lglow, pc, logo_img, min(lsz,140), lsz*2)
        logo_html = ""

    qr_html = ""
    if cfg.get("qr_enabled") and cfg.get("qr_url"):
        try:
            uri = make_qr_data_uri(cfg["qr_url"], cfg.get("qr_ecl","M"), cfg.get("qr_fg","#2C2C2C"),
                                    cfg.get("qr_bg","#FFFFFF"), cfg.get("qr_rounded",True),
                                    cfg.get("qr_label") or None)
            qsz = int(cfg.get("qr_size", 260))
            qp = {"bottom-right": "bottom:%dpx;right:50px" % (CTA_H+30),
                  "right-center": "top:50%%;right:60px;transform:translateY(-50%%)",
                  "bottom-left": "bottom:%dpx;left:50px" % (CTA_H+30),
                  "left-center": "top:50%%;left:60px;transform:translateY(-50%%)"}.get(
                      cfg.get("qr_pos","bottom-right"), "bottom:%dpx;right:50px" % (CTA_H+30))
            qr_html = '<div class="qrbox" style="%s"><img src="%s" width="%d" alt="QR"></div>' % (qp, uri, qsz)
        except ValueError:
            pass

    head_cls = "headline" + (" tw" if "typewriter" in fx else "")
    phone_cls = "phone" + (" pulse" if "glow_phone" in fx else "")
    stage_cls = "stage"
    if "gradient" in fx and flags["grad_anim"]: stage_cls += " grad"
    if "zoom_bg" in fx: stage_cls += " zoom"
    if "neon" in fx and flags["shadow"]: stage_cls += " neon"
    if "chromatic" in fx and flags["blur"]: stage_cls += " chroma"
    if "tilt" in fx and flags["blur"]: stage_cls += " tilt"
    if "shake" in fx: stage_cls += " shk"
    if "breathing" in fx: stage_cls += " breath"
    align = "left" if cfg.get("layout") == "left" else "center"
    n_head = max(6, len(cfg.get("headline","")))

    ticker = ""
    if "ticker" in fx and cfg.get("ticker_text"):
        t = esc(cfg["ticker_text"])
        ticker = '<div class="ticker"><span>%s &nbsp;\u00b7&nbsp; %s &nbsp;\u00b7&nbsp; </span></div>' % (t, t)

    scenes_json = json.dumps([{"headline": s.get("headline",""), "tagline": s.get("tagline",""),
                              "transition": s.get("transition", trans)}
                              for s in scenes if s.get("headline")],
                              ensure_ascii=False).replace("<", "\\u003c")
    font_css = build_font_css(font_style, fg, ac)
    kinetic_js = ""
    if font_style == "kinetic":
        kinetic_js = ("(function(){var hl=document.getElementById('hl');if(!hl)return;"
            "var txt=hl.textContent;hl.innerHTML='';"
            "for(var i=0;i<txt.length;i++){var sp=document.createElement('span');sp.textContent=txt[i];"
            "sp.style.cssText='display:inline-block;animation:kine .6s '+(i*.04)+'s ease both';hl.appendChild(sp);}})();")
    reload_js = "" if preview else (
        "if(!/(\\?|&)noloop=1/.test(location.search)){"
        "setInterval(function(){location.reload();},%d);}" % (dur*1000))

    css_tpl = """*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;background:#000;overflow:hidden}
body{display:flex;align-items:center;justify-content:center;font-family:@FONT@}
.wrap{width:@W@px;height:@H@px;position:relative;transform-origin:center center;contain:layout style paint;isolation:isolate;will-change:transform}
.stage{position:absolute;inset:0;background:linear-gradient(135deg,@BG@ 0%,@BG2@ 55%,@BG@ 100%);background-size:220% 220%;overflow:hidden;color:@FG@}
.stage.grad{animation:grad 12s ease-in-out infinite}.stage.zoom{animation:zoom 14s ease-in-out infinite alternate}
.stage.tilt .content{animation:tilt 11s ease-in-out infinite alternate}.stage.shk{animation:shk .15s linear 3}
.stage.breath .content{animation:breathe 5s ease-in-out infinite}
@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.02)}}
@keyframes shk{0%,100%{transform:none}25%{transform:translate(4px,-2px)}75%{transform:translate(-3px,2px)}}
@keyframes tilt{from{transform:perspective(1400px) rotateY(-1.6deg) rotateX(.6deg)}to{transform:perspective(1400px) rotateY(1.6deg) rotateX(-.6deg)}}
@keyframes grad{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes zoom{from{transform:scale(1)}to{transform:scale(1.06)}}
.adlabel{position:absolute;top:32px;right:32px;width:220px;height:56px;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);color:#fff;font-size:26px;font-weight:bold;border-radius:10px;z-index:60;letter-spacing:1px}
.cornerlogo{position:absolute;z-index:55;animation:pop .6s both}
.cornerlogo.lglow img,.logo.lglow img{filter:drop-shadow(0 0 22px @AC@cc)}
.content{position:absolute;left:100px;right:100px;top:120px;bottom:@BOT@px;display:flex;flex-direction:column;justify-content:center;align-items:@ALIGN@;text-align:@ALIGN@;z-index:20}
.logo{font-size:110px;line-height:1;margin-bottom:26px;position:relative;animation:pop .6s cubic-bezier(.2,1.4,.4,1) both;text-shadow:0 6px 30px rgba(0,0,0,.25)}
.logo.imglogo{text-shadow:none}.logo b{color:@DOT@}
.logo.shine::after{content:"";position:absolute;inset:-10px -30px;background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.35) 50%,transparent 60%);background-size:250% 100%;animation:shine 4.5s ease-in-out infinite;opacity:.7}
@keyframes shine{0%,55%{background-position:180% 0}85%,100%{background-position:-80% 0}}
@keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
.tagline{font-size:34px;opacity:.92;margin-bottom:34px;font-weight:bold;animation:up .7s .15s ease-out both}
.headline{font-size:88px;line-height:1.08;margin-bottom:44px;max-width:1500px;animation:up .7s .3s ease-out both;text-shadow:0 4px 26px rgba(0,0,0,.28);@FONT_CSS@}
.neon .headline,.neon .logo{text-shadow:0 0 18px @AC@,0 0 60px @AC@66}
.chroma .headline{text-shadow:-3px 0 rgba(255,0,80,.45),3px 0 rgba(0,180,255,.45),0 4px 26px rgba(0,0,0,.3)}
.headline.tw{overflow:hidden;white-space:nowrap;border-right:6px solid @FG@;width:@NH@ch;max-width:100%;animation:tw 2.4s steps(@NH@) .4s both,caret 1.1s step-end 4}
@keyframes tw{from{width:0}to{width:@NH@ch}}@keyframes caret{50%{border-color:transparent}}
@keyframes kine{from{opacity:0;transform:translateY(30px) rotateZ(-8deg)}to{opacity:1;transform:none}}
@keyframes glitchAnim{0%,90%,100%{transform:none}92%{transform:translate(3px,-2px)}95%{transform:translate(-2px,1px)}}
.tr-fade{animation:trFade .6s ease both}@keyframes trFade{from{opacity:0}to{opacity:1}}
.tr-slide{animation:trSlide .6s cubic-bezier(.2,.9,.3,1) both}@keyframes trSlide{from{opacity:0;transform:translateX(120px)}to{opacity:1;transform:none}}
.tr-wipe{animation:trWipe .7s ease both}@keyframes trWipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.tr-zoom{animation:trZoom .6s cubic-bezier(.2,1.2,.4,1) both}@keyframes trZoom{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
.tr-blur{animation:trBlur .7s ease both}@keyframes trBlur{from{opacity:0;filter:blur(18px)}to{opacity:1;filter:blur(0)}}
.tr-flip{animation:trFlip .7s ease both;backface-visibility:hidden}@keyframes trFlip{from{opacity:0;transform:perspective(1200px) rotateX(75deg)}to{opacity:1;transform:perspective(1200px) rotateX(0)}}
.tr-iris{animation:trIris .8s ease both}@keyframes trIris{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}
.tr-cut{animation:none}
.tr-dissolve{animation:trDissolve .8s steps(12) both}@keyframes trDissolve{from{opacity:0;filter:contrast(3) brightness(2)}to{opacity:1;filter:none}}
.tr-shatter{animation:trShatter .7s ease-out both}@keyframes trShatter{from{opacity:0;transform:scale(1.3) rotate(2deg);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
.tr-unroll{animation:trUnroll .8s ease both}@keyframes trUnroll{from{clip-path:polygon(0 0,100% 0,100% 0,0 0)}to{clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}}
.tr-crossfade{animation:trCross .9s ease both}@keyframes trCross{0%{opacity:0;transform:scale(1.05)}50%{opacity:1;transform:scale(1)}100%{opacity:1}}
.features{display:flex;gap:70px;justify-content:@JUSTIFY@;flex-wrap:wrap}
.feature{animation:up .7s ease-out both;min-width:300px}
.feature.fc{background:rgba(255,255,255,.15);border:2px solid rgba(255,255,255,.25);border-radius:28px;padding:30px 44px;animation:up .7s ease-out both,floaty 6s 1s ease-in-out infinite}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
.fi{font-size:74px;margin-bottom:14px}.ft{font-size:44px;font-weight:900}.fs{font-size:29px;margin-top:8px;opacity:.9;font-weight:bold}
@keyframes up{from{opacity:0;transform:translateY(46px)}to{opacity:1;transform:translateY(0)}}
.qrbox{position:absolute;z-index:45;animation:pop .7s .5s both;filter:drop-shadow(0 12px 40px rgba(0,0,0,.45))}
.ticker{position:absolute;left:0;right:0;bottom:@CTAH@px;height:52px;z-index:40;overflow:hidden;background:rgba(0,0,0,.35);display:flex;align-items:center}
.ticker span{white-space:nowrap;font-size:30px;font-weight:bold;color:#fff;animation:tick 22s linear infinite;padding-left:100%}
@keyframes tick{to{transform:translateX(-100%)}}
.cta{position:absolute;left:0;right:0;bottom:0;height:@CTAH@px;z-index:50;background:rgba(0,0,0,.66);display:flex;align-items:center;justify-content:center;gap:36px;animation:up .8s .55s ease-out both}
.phone{font-size:66px;font-weight:900;color:#fff;letter-spacing:3px}
.phone.pulse{animation:pulse 2s 1s ease-in-out infinite}
@keyframes pulse{0%,100%{text-shadow:0 0 14px rgba(255,255,255,.35)}50%{text-shadow:0 0 34px rgba(255,255,255,.85),0 0 60px @AC@99}}
.ctanote{font-size:27px;color:#fff;opacity:.95;font-weight:bold;max-width:560px}
.pt,.bk,.mt,.cf,.sn,.bb,.st,.spk,.sl,.ff,.dm,.hx,.tri,.dp,.rp{position:absolute;pointer-events:none;z-index:10;display:block}
.pt{bottom:-20px;border-radius:50%;background:rgba(255,255,255,.35);animation:rise linear infinite}
@keyframes rise{to{transform:translateY(-@RAISE@px)}}
.bk{border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.16),transparent 70%);filter:blur(6px);animation:drift ease-in-out infinite alternate}
@keyframes drift{to{transform:translate(60px,-50px) scale(1.15)}}
.mt{top:-160px;width:4px;height:150px;border-radius:4px;background:linear-gradient(to bottom,transparent,#fff);opacity:.7;transform:rotate(18deg);animation:fall linear infinite}
@keyframes fall{to{transform:translate(-360px,@FALL@px) rotate(18deg)}}
.cf{top:-30px;width:16px;height:26px;border-radius:4px;opacity:.9;animation:cffall linear infinite}
@keyframes cffall{to{transform:translateY(@CF@px) rotate(540deg)}}
.sn{top:-20px;border-radius:50%;background:rgba(255,255,255,.85);animation:snfall linear infinite}
@keyframes snfall{to{transform:translate(60px,@SN@px)}}
.bb{bottom:-140px;border-radius:50%;border:3px solid rgba(255,255,255,.4);background:rgba(255,255,255,.07);animation:bbrise linear infinite}
@keyframes bbrise{to{transform:translateY(-@BBR@px)}}
.st{border-radius:50%;background:#fff;animation:twinkle ease-in-out infinite}
@keyframes twinkle{0%,100%{opacity:.15}50%{opacity:.9}}
.spk{color:#fff;font-size:34px;opacity:0;animation:spk ease-in-out infinite;text-shadow:0 0 16px @AC@}
@keyframes spk{0%,100%{opacity:0;transform:scale(.4) rotate(0)}50%{opacity:.95;transform:scale(1.1) rotate(45deg)}}
.sl{left:-600px;height:3px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);animation:speed linear infinite}
@keyframes speed{to{transform:translateX(@SPEED@px)}}
.ff{width:8px;height:8px;border-radius:50%;background:@AC@;box-shadow:0 0 12px @AC@,0 0 24px @AC@88;animation:ffly ease-in-out infinite}
@keyframes ffly{0%,100%{transform:translate(0,0)}25%{transform:translate(80px,-60px)}50%{transform:translate(-40px,50px)}75%{transform:translate(60px,30px)}}
.dm{border-radius:50%;background:rgba(255,255,255,.5);animation:dmdrift ease-in-out infinite}
@keyframes dmdrift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(30px,-20px) scale(.7)}}
.hx{clip-path:polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%);background:@AC@33;border:2px solid @AC@66;animation:hxpulse ease-in-out infinite}
@keyframes hxpulse{0%,100%{opacity:.3;transform:scale(1)}50%{opacity:.8;transform:scale(1.1)}}
.tri{opacity:.4;animation:tripulse ease-in-out infinite}
@keyframes tripulse{0%,100%{opacity:.2;transform:rotate(0)}50%{opacity:.6;transform:rotate(180deg)}}
.dp{width:6px;height:6px;border-radius:50%;background:@AC@88;animation:dpbeat ease-in-out infinite}
@keyframes dpbeat{0%,100%{transform:scale(1);opacity:.4}50%{transform:scale(2);opacity:1}}
.rp{width:60px;height:60px;border-radius:50%;border:2px solid @AC@66;animation:ripexpand 5s ease-out infinite}
@keyframes ripexpand{from{transform:scale(.3);opacity:.8}to{transform:scale(4);opacity:0}}
.rays{position:absolute;left:50%;top:42%;width:2600px;height:2600px;margin:-1300px;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.07) 0deg 8deg,transparent 8deg 24deg);animation:spin 40s linear infinite;z-index:5;will-change:transform}
@keyframes spin{to{transform:rotate(360deg)}}
.grid{position:absolute;left:-20%;right:-20%;bottom:-10%;height:65%;z-index:5;background:linear-gradient(transparent 0%,@AC@22 100%),repeating-linear-gradient(90deg,@AC@55 0 2px,transparent 2px 120px),repeating-linear-gradient(0deg,@AC@55 0 2px,transparent 2px 90px);transform:perspective(700px) rotateX(58deg);animation:gridmove 6s linear infinite}
@keyframes gridmove{to{background-position:0 0,0 0,0 90px}}
.waves{position:absolute;inset:auto 0 @CTAH@px 0;height:300px;z-index:5;opacity:.5}
.waves i{position:absolute;left:-10%;width:120%;height:200px;border-radius:45%;border-top:4px solid rgba(255,255,255,.5);animation:wv 9s ease-in-out infinite alternate}
.waves i:nth-child(2){top:60px;animation-delay:-3s;opacity:.6}.waves i:nth-child(3){top:120px;animation-delay:-6s;opacity:.4}
@keyframes wv{from{transform:translateX(-40px) scaleY(1)}to{transform:translateX(40px) scaleY(1.25)}}
.spot{position:absolute;width:1200px;height:1200px;border-radius:50%;z-index:5;background:radial-gradient(circle,rgba(255,255,255,.14),transparent 60%);left:-200px;top:-300px;animation:spotmove 14s ease-in-out infinite alternate;will-change:transform}
@keyframes spotmove{to{transform:translate(900px,300px)}}
.scan{position:absolute;inset:0;z-index:15;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.14) 0 3px,transparent 3px 7px)}
.scan::after{content:"";position:absolute;left:0;right:0;height:120px;background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.08),rgba(255,255,255,0));animation:scanmove 7s linear infinite}
@keyframes scanmove{from{top:-140px}to{top:@H@px}}
.aurora{position:absolute;inset:0;z-index:4;filter:blur(24px);opacity:.55;will-change:transform}
.aurora i{position:absolute;width:300px;height:300px;border-radius:50%}
.aurora i:nth-child(1){background:@AC@88;left:-10%;top:-15%;animation:aur1 16s ease-in-out infinite alternate}
.aurora i:nth-child(2){background:@BG2@aa;right:-15%;top:20%;animation:aur2 19s ease-in-out infinite alternate}
.aurora i:nth-child(3){background:#ffffff33;left:30%;bottom:-25%;animation:aur1 23s -6s ease-in-out infinite alternate-reverse}
@keyframes aur1{to{transform:translate(220px,140px) scale(1.25)}}@keyframes aur2{to{transform:translate(-260px,-100px) scale(.85)}}
.rings{position:absolute;left:50%;top:45%;z-index:4}
.rings i{position:absolute;left:-100px;top:-100px;width:200px;height:200px;border-radius:50%;border:3px solid @AC@66;animation:sonar 5s ease-out infinite}
.rings i:nth-child(2){animation-delay:-1.7s}.rings i:nth-child(3){animation-delay:-3.4s}
@keyframes sonar{from{transform:scale(.3);opacity:.9}to{transform:scale(7);opacity:0}}
.grain{position:absolute;inset:0;z-index:16;pointer-events:none;opacity:.05;background-image:radial-gradient(circle,rgba(255,255,255,.8) .5px,transparent .5px);background-size:4px 4px}
@keyframes grainmove{0%{transform:translate(0,0)}33%{transform:translate(-30px,20px)}66%{transform:translate(20px,-25px)}100%{transform:translate(0,0)}}
.vig{position:absolute;inset:0;z-index:17;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.5) 100%)}
.godrays{position:absolute;inset:0;z-index:4;pointer-events:none;background:conic-gradient(from 200deg at 50% -10%,transparent 0deg,@AC@11 5deg,transparent 10deg,@AC@08 15deg,transparent 20deg);animation:godrot 30s linear infinite;opacity:.7}
@keyframes godrot{to{transform:rotate(360deg)}}
.flare{position:absolute;left:55%;top:20%;width:400px;height:120px;z-index:18;pointer-events:none;background:linear-gradient(90deg,transparent,@AC@44 20%,#fff8 40%,@AC@44 60%,transparent);border-radius:50%;filter:blur(20px);animation:flarepulse 6s ease-in-out infinite alternate}
@keyframes flarepulse{from{opacity:.3;transform:scaleX(.8)}to{opacity:.8;transform:scaleX(1.2)}}
.fstrip{position:absolute;left:0;right:0;top:0;bottom:0;z-index:18;pointer-events:none;border-left:40px solid rgba(0,0,0,.6);border-right:40px solid rgba(0,0,0,.6)}
.fstrip i{position:absolute;left:8px;width:24px;height:36px;border-radius:4px;background:rgba(255,255,255,.15);animation:fscroll 4s linear infinite}
.fstrip i:nth-child(1){top:5%}.fstrip i:nth-child(2){top:22%}.fstrip i:nth-child(3){top:39%}
.fstrip i:nth-child(4){top:56%}.fstrip i:nth-child(5){top:73%}.fstrip i:nth-child(6){top:90%}
@keyframes fscroll{to{transform:translateY(-200px)}}
.halftone{position:absolute;inset:0;z-index:16;pointer-events:none;opacity:.06;background:radial-gradient(circle,@FG@ 1px,transparent 1px);background-size:8px 8px}
.spiral{position:absolute;left:50%;top:50%;width:1800px;height:1800px;margin:-900px;z-index:4;background:repeating-radial-gradient(circle,transparent 0px,@AC@08 3px,transparent 6px);animation:spiralspin 50s linear infinite;opacity:.4}
@keyframes spiralspin{to{transform:rotate(360deg)}}
.blob-svg{position:absolute;left:50%;top:50%;width:600px;height:600px;margin:-300px;z-index:3;opacity:.2}
.blob-el{animation:blobscale 8s ease-in-out infinite alternate}
@keyframes blobscale{from{rx:140;ry:120}to{rx:180;ry:160}}
@keyframes pulseGlow{0%,100%{opacity:.3}50%{opacity:.7}}
.sunset-glow{position:absolute;left:50%;bottom:20%;width:600px;height:600px;margin-left:-300px;border-radius:50%;background:radial-gradient(circle,#FFB347,#FF6B9D 40%,transparent 70%);filter:blur(40px);z-index:5;opacity:.5;animation:pulseGlow 6s ease-in-out infinite}
.steam{position:absolute;bottom:0;width:30px;height:200px;background:linear-gradient(to top,transparent,rgba(255,255,255,.4),transparent);filter:blur(8px);animation:steamUp 4s linear infinite}
@keyframes steamUp{0%{transform:translateY(0) scaleX(1);opacity:0}50%{opacity:.6}100%{transform:translateY(-300px) scaleX(1.5);opacity:0}}
.glt{width:8px;height:8px;background:#fff;border-radius:50%;box-shadow:0 0 15px #fff,0 0 30px @AC@;animation:glit 2s ease-in-out infinite}
@keyframes glit{0%,100%{opacity:0;transform:scale(0)}50%{opacity:1;transform:scale(1)}}
.str{width:2px;height:40px;background:linear-gradient(to bottom,transparent,#fff,transparent);animation:strl 3s linear infinite;transform:rotate(45deg)}
@keyframes strl{0%{opacity:0;transform:rotate(45deg) translateY(-200px)}50%{opacity:1}100%{opacity:0;transform:rotate(45deg) translateY(200px)}}
.gbars{position:absolute;inset:0;pointer-events:none;z-index:15;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(255,255,255,.05) 3px 5px);animation:gbMove 1.5s steps(8) infinite}
@keyframes gbMove{to{transform:translateY(5px)}}
@media (prefers-reduced-motion: reduce){*{animation-duration:.001s!important;animation-iteration-count:1!important;transition-duration:.001s!important}.pt,.bk,.mt,.cf,.sn,.bb,.st,.spk,.sl,.ff,.dm,.hx,.tri,.dp,.rp,.rays,.spot,.godrays,.flare,.aurora,.rings,.spiral,.sunset-glow,.steam,.glt,.str,.gbars{display:none!important}}"""

    repl = {"@FONT@": cfg['font'], "@W@": str(W), "@H@": str(H),
        "@BG@": bg, "@BG2@": bg2, "@FG@": fg, "@AC@": ac,
        "@DOT@": cfg['logo_dot'], "@BOT@": str(CTA_H + 40), "@ALIGN@": align,
        "@JUSTIFY@": "flex-start" if align == "left" else "center",
        "@CTAH@": str(CTA_H), "@NH@": str(n_head), "@FONT_CSS@": font_css,
        "@RAISE@": str(H + 60), "@FALL@": str(H + 300), "@CF@": str(H + 80),
        "@SN@": str(H + 40), "@BBR@": str(H + 280), "@SPEED@": str(W + 1200)}
    css = css_tpl
    for k, v in repl.items():
        css = css.replace(k, v)

    body = ('<!DOCTYPE html>\n<html lang="ru"><head><meta charset="UTF-8">\n'
            '<title>%s — реклама Q%d</title>\n<style>%s</style></head><body>\n'
            '<div class="wrap"><div class="%s">\n  %s%s%s\n'
            '  <div class="adlabel">Реклама</div>%s\n'
            '  <div class="content">%s<div class="tagline" id="tl">%s</div>\n'
            '    <div class="%s" id="hl">%s</div><div class="features">%s</div></div>\n  %s%s\n'
            '  <div class="cta"><div class="%s">%s</div><div class="ctanote">%s</div></div>\n'
            '</div></div>\n<script>\n'
            'function fit(){var s=Math.min(innerWidth/%d,innerHeight/%d);document.querySelector(\'.wrap\').style.transform=\'scale(\'+s+\')\';}\n'
            'addEventListener(\'resize\',fit);fit();\n'
            'var SCENES=%s;var TRANS=\'%s\';\n'
            'if(SCENES.length>0){var all=[{headline:document.getElementById(\'hl\').textContent,tagline:document.getElementById(\'tl\').textContent,transition:TRANS}].concat(SCENES);\n'
            'var idx=0,per=%d/all.length;\n'
            'setInterval(function(){idx=(idx+1)%%all.length;var s=all[idx];var hl=document.getElementById(\'hl\'),tl=document.getElementById(\'tl\');\n'
            'hl.textContent=s.headline;tl.textContent=s.tagline||\'\';var cls=\'tr-\'+(s.transition||\'fade\');\n'
            'hl.classList.remove(cls);void hl.offsetWidth;hl.classList.add(cls);\n'
            'tl.classList.remove(cls);void tl.offsetWidth;tl.classList.add(cls);},per*1000);}\n'
            '%s%s%s\n</script></body></html>') % (
        esc(cfg['brand']), q, css, stage_cls, shader_canvas, layers, "".join(deco),
        corner_logo, logo_html, esc(cfg['tagline']), head_cls, esc(cfg['headline']), feats,
        qr_html, ticker, phone_cls, esc(cfg['phone']), esc(cfg['cta_note']),
        W, H, scenes_json, trans, dur, shader_js, kinetic_js, reload_js)
    if tv_safe:
        body = _tv_safe_postprocess(body)
    return body


# ============================================================
# QA / Storyboard / Params / Export
# ============================================================
def luminance(hexcolor):
    h = hexcolor.lstrip("#")
    if len(h) == 3: h = "".join(c*2 for c in h)
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    def lin(c): return c/12.92 if c <= 0.03928 else ((c+0.055)/1.055)**2.4
    return 0.2126*lin(r) + 0.7152*lin(g) + 0.0722*lin(b)


def contrast(c1, c2):
    l1, l2 = sorted([luminance(c1), luminance(c2)], reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def run_qa(cfg):
    qa = []
    phone = cfg.get("phone", "")
    digits = re.sub(r"\D", "", phone)
    ok_phone = len(digits) == 11 and digits[0] in "78"
    if ok_phone:
        qa.append({"level": "g", "text": "Телефон верный: " + phone})
    else:
        qa.append({"level": "r",
                   "text": "ПРОВЕРЬ телефон (нужен +7/8 + 10 цифр): " + phone})
    cr = contrast(cfg["fg"], cfg["bg"])
    lvl = "g" if cr >= 4.5 else ("y" if cr >= 3 else "r")
    note = "WCAG AA >=4.5" if cr >= 4.5 else ("крупный >=3.0" if cr >= 3 else "НИЗКИЙ — смени цвета!")
    qa.append({"level": lvl, "text": "Контраст: %.2f:1 (%s)" % (cr, note)})
    d = int(cfg.get("duration", 10))
    if 5 <= d <= 15:
        qa.append({"level": "g", "text": "Длительность %dс (стандарт ТВ)" % d})
    elif 3 <= d <= 60:
        qa.append({"level": "y", "text": "Длительность %dс — вне стандарта 5-15" % d})
    else:
        qa.append({"level": "r", "text": "Длительность %dс — вне 3-60" % d})
    words = len(cfg.get("headline", "").split())
    qa.append({"level": "g" if words <= 7 else "y",
               "text": "Слов в заголовке: %d (<=7)" % words})
    aggressive = any(w in (cfg.get("headline", "") + cfg.get("cta_note", "")).upper()
                     for w in ["КУПИ СЕЙЧАС", "УСПЕЙ!!!", "ТОЛЬКО СЕГОДНЯ!!!"])
    qa.append({"level": "r" if aggressive else "g",
               "text": "Kids: агрессивных призывов " + ("НАЙДЕНО!" if aggressive else "нет")})
    eff, sh, fs, tr, sc, fl, info = filter_quality(cfg)
    q = max(1, min(5, int(cfg.get("quality", 3))))
    qa.append({"level": "g", "text": "Уровень графики Q%d — %s" % (q, QUALITY_LEVELS[q]["name"])})
    if info: qa.append({"level": "y", "text": "Фильтр качества: " + "; ".join(info)})
    if sh: qa.append({"level": "g", "text": "Шейдер '%s' активен" % sh})
    if cfg.get("qr_enabled"):
        try:
            qr = QRCode(cfg["qr_url"], cfg.get("qr_ecl", "M"))
            qcr = contrast(cfg.get("qr_fg", "#2C2C2C"), cfg.get("qr_bg", "#FFFFFF"))
            qa.append({"level": "g" if qcr >= 4.5 else "r",
                       "text": "QR: v%d (%dx%d), контраст %.1f:1" % (qr.version, qr.size, qr.size, qcr)})
        except ValueError as e:
            qa.append({"level": "r", "text": str(e)})
    if sc:
        per = d / (len(sc) + 1)
        lvl_sc = "g" if per >= 2.2 else ("y" if per >= 1.2 else "r")
        suffix = "" if per >= 2.2 else (" — коротковато" if per >= 1.2 else " — слишком короткие!")
        qa.append({"level": lvl_sc,
                   "text": "Сцен: %d, %.2fс/сцена%s" % (len(sc) + 1, per, suffix)})
    return qa


def build_storyboard(cfg):
    eff, sh, fs, tr, sc, fl, info = filter_quality(cfg)
    d = int(cfg.get("duration", 10))
    t = [0, round(d*.15, 1), round(d*.35, 1), round(d*.55, 1), round(d*.8, 1), d]
    rows = [
        (1, "%.1f-%.1fс" % (t[0], t[1]), "Фон %s→%s, шейдер '%s', переход '%s'" % (cfg['bg'], cfg['bg2'], sh or '-', tr), cfg["brand"]),
        (2, "%.1f-%.1fс" % (t[1], t[2]), "Логотип вверх, слоган fade-in", cfg["tagline"]),
        (3, "%.1f-%.1fс" % (t[2], t[3]), "Заголовок (%s)" % fs, cfg["headline"]),
        (4, "%.1f-%.1fс" % (t[3], t[4]), "Карточки фич" + (", QR появляется" if cfg.get("qr_enabled") else ""),
         " · ".join(f["title"] for f in cfg.get("features", []))),
        (5, "%.1f-%.1fс" % (t[4], t[5]), "Телефон в CTA, пульс", cfg["phone"]),
        (6, "%.1fс" % t[5], "Fade-out 300мс", "-"),
    ]
    md = "| # | Тайминг | Визуал | Текст |\n|---|---|---|---|\n"
    for r in rows:
        md += "| " + " | ".join(str(x) for x in r) + " |\n"
    q = max(1, min(5, int(cfg.get("quality", 3))))
    md += "\n**Уровень:** Q%d — %s\n" % (q, QUALITY_LEVELS[q]["name"])
    if info: md += "**Фильтр:** " + "; ".join(info) + "\n"
    md += ("\n**MP4:** H.264 Main, 24fps, 1920x1080, ≤8Mbps, без звука.\n"
           "**Safe zones:** Реклама TR 300×100, CTA bottom 120px.\n")
    return md


def build_bowsys_params(cfg, preset_key):
    phone = cfg["phone"]
    out = [
        {"name": "%s — главный [%s]" % (cfg['brand'], preset_key), "template": "text_fade",
         "duration_sec": 8, "target": "both",
         "params": {"text": cfg["brand"], "subtext": cfg["headline"] + " · " + phone,
                    "bg": cfg["bg"], "fg": cfg["fg"]}},
        {"name": "%s — телефон" % cfg['brand'], "template": "text_fade",
         "duration_sec": 6, "target": "both",
         "params": {"text": "Звони: " + phone, "subtext": cfg["tagline"], "bg": "#2C2C2C",
                    "fg": cfg["bg"] if cfg["bg"] != "#FFFFFF" else "#F26C00"}},
        {"name": "%s — слайд" % cfg['brand'], "template": "text_slide",
         "duration_sec": 8, "target": "both",
         "params": {"text": cfg["headline"] + " · " + phone, "bg": cfg["bg"],
                    "fg": cfg["fg"], "direction": "left"}},
    ]
    if cfg.get("qr_enabled") and cfg.get("qr_url"):
        out.append({"name": "%s — QR" % cfg['brand'], "template": "qr_promo",
                    "duration_sec": 12, "target": "both",
                    "params": {"text": "Сканируй · " + phone, "qr_url": cfg["qr_url"],
                               "bg": "#FFFFFF", "fg": "#2C2C2C"}})
    return out


RECORD_JS = ("const {chromium}=require('playwright');const {execSync}=require('child_process');const fs=require('fs');\n"
             "(async()=>{const cfg=JSON.parse(fs.readFileSync(__dirname+'/config.json','utf8'));\n"
             "const sec=Math.max(3,Math.min(60,cfg.cfg.duration||10));\n"
             "const browser=await chromium.launch();\n"
             "const ctx=await browser.newContext({recordVideo:{dir:'video',size:{width:1920,height:1080}},viewport:{width:1920,height:1080}});\n"
             "const page=await ctx.newPage();await page.goto('file://'+__dirname+'/ad.html?noloop=1');\n"
             "await page.waitForTimeout(sec*1000);await ctx.close();await browser.close();\n"
             "const webm=fs.readdirSync('video').find(f=>f.endsWith('.webm'));\n"
             "execSync(`ffmpeg -y -i video/${webm} -an -c:v libx264 -profile:v main -b:v 6M -r 24 ad_video.mp4`);\n"
             "console.log('OK: ad_video.mp4');})();")

README_TXT = ("AD STUDIO DESKTOP v4.0 — пакет экспорта\n"
              "=====================================\n"
              "ad.html          — готовая реклама 1920×1080 (F11). ?noloop=1 — без цикла\n"
              "params.json      — объявления для BoWSys POST /api/ads/create\n"
              "storyboard.md    — раскадровка\n"
              "config.json      — конфигурация (открыть обратно в редакторе)\n"
              "record.js        — рендер MP4: npm i playwright ffmpeg && node record.js\n"
              "qr.svg           — QR отдельным файлом (если включён)\n")


def export_package(cfg, preset_key, outdir):
    os.makedirs(outdir, exist_ok=True)
    files = {
        "ad.html": build_ad_html(cfg, preview=False),
        "params.json": json.dumps(build_bowsys_params(cfg, preset_key), ensure_ascii=False, indent=2),
        "storyboard.md": build_storyboard(cfg),
        "config.json": json.dumps({"preset": preset_key, "cfg": cfg}, ensure_ascii=False, indent=2),
        "record.js": RECORD_JS,
        "README.txt": README_TXT,
    }
    if cfg.get("qr_enabled") and cfg.get("qr_url"):
        try:
            qr = QRCode(cfg["qr_url"], cfg.get("qr_ecl", "M"))
            files["qr.svg"] = qr.to_svg(px=12, margin=4, fg=cfg.get("qr_fg", "#2C2C2C"),
                                        bg=cfg.get("qr_bg", "#FFFFFF"),
                                        rounded=cfg.get("qr_rounded", True),
                                        label=cfg.get("qr_label") or None)
        except ValueError:
            pass
    for name, content in files.items():
        with open(os.path.join(outdir, name), "w", encoding="utf-8") as f:
            f.write(content)
    return list(files.keys())


# ============================================================
# GUI
# ============================================================
def _tv_safe_postprocess(html: str) -> str:
    """Стрип тяжёлого CSS из готового HTML — для TV-совместимости."""
    # filter:blur — убираем полностью
    html = re.sub(r"filter\s*:\s*blur\([^)]+\)\s*;?", "", html)
    # backdrop-filter
    html = re.sub(r"-webkit-backdrop-filter\s*:\s*[^;]+;?", "", html)
    html = re.sub(r"backdrop-filter\s*:\s*[^;]+;?", "", html)
    # mix-blend-mode
    html = re.sub(r"mix-blend-mode\s*:\s*[^;]+;?", "", html)
    # SVG filters
    html = re.sub(r"<filter[^>]*>.*?</filter>", "", html, flags=re.DOTALL)
    html = re.sub(r"filter\s*:\s*url\([^)]+\)\s*;?", "", html)
    return html


def validate_ad_for_tv(html: str) -> list:
    """Проверка ad.html на TV-совместимость (10 правил). Возвращает list[str]."""
    if not html:
        return ["пустой HTML"]
    issues = []
    # 1. filter:blur — макс 1
    blur_count = len(re.findall(r"filter\s*:\s*blur", html, re.I))
    if blur_count > 1:
        issues.append(f"{blur_count} filter:blur() — оставь 1")
    elif blur_count == 1:
        issues.append("1 filter:blur() — допустимо ≤300×300px")
    # 2. backdrop-filter
    if "backdrop-filter" in html or "-webkit-backdrop-filter" in html:
        issues.append("backdrop-filter — замени на rgba()")
    # 3. mix-blend-mode
    if "mix-blend-mode" in html:
        issues.append("mix-blend-mode — замени на opacity")
    # 4. SVG filters
    if any(k in html for k in ("feTurbulence", "feGaussianBlur", "feDisplacementMap")):
        issues.append("SVG filter — дорого для TV")
    if re.search(r"filter\s*:\s*url\(", html):
        issues.append("filter: url(#) — SVG-фильтр")
    # 5. animation count
    anim = html.count("animation:")
    if anim > 20:
        issues.append(f"{anim} animation — бюджет 7-10")
    elif anim > 15:
        issues.append(f"{anim} animation — на грани (Q3+)")
    # 6. Fixed 1920 без scale
    if "1920px" in html and "1080px" in html:
        if "transform:scale" not in html.replace(" ", "") and "transform: scale" not in html:
            issues.append("1920×1080 без transform:scale()")
    # 7. will-change ≤5
    wc = html.count("will-change")
    if wc > 5:
        issues.append(f"{wc} will-change — лимит 5")
    # 8. contain on .wrap
    if ".wrap" in html and "contain:" not in html:
        issues.append("нет contain на .wrap")
    # 9. prefers-reduced-motion
    if "prefers-reduced-motion" not in html:
        issues.append("нет @media(prefers-reduced-motion)")
    # 10. duration
    dm = re.search(r"setInterval\(function\(\)\{location\.reload.*?\},\s*(\d+)\)", html)
    if dm:
        sec = int(dm.group(1)) / 1000
        if sec < 3 or sec > 60:
            issues.append(f"duration {sec:.0f}s — вне 3-60")
    return issues



class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("%s v%s" % (APP_NAME, VERSION))
        self.resize(1600, 950)
        self.cfg = json.loads(json.dumps(PRESETS["domru_classic"]["cfg"]))
        self.preset_key = "domru_classic"
        self._loading = False
        self._refresh_timer = QTimer(self); self._refresh_timer.setSingleShot(True)
        self._refresh_timer.setInterval(250); self._refresh_timer.timeout.connect(self._do_refresh)
        self._fields = {}
        self._undo_stack = []
        self._redo_stack = []
        self._undo_timer = QTimer(self); self._undo_timer.setSingleShot(True)
        self._undo_timer.setInterval(500); self._undo_timer.timeout.connect(self._push_undo)
        self._build_ui()
        self._build_menu()
        self._build_toolbar()
        self._status("Готово. Выбери пресет слева или правь справа.")
        self._load_preset("domru_classic")

    # ---------- UI ----------
    def _build_ui(self):
        central = QWidget(); self.setCentralWidget(central)
        outer = QVBoxLayout(central); outer.setContentsMargins(8, 8, 8, 8); outer.setSpacing(6)

        main_split = QSplitter(Qt.Horizontal)
        self.left_panel = self._build_left()
        self.center_panel = self._build_center()
        self.right_panel = self._build_right()
        main_split.addWidget(self.left_panel)
        main_split.addWidget(self.center_panel)
        main_split.addWidget(self.right_panel)
        main_split.setSizes([280, 800, 480])
        main_split.setStretchFactor(0, 0); main_split.setStretchFactor(1, 1); main_split.setStretchFactor(2, 0)

        vsplit = QSplitter(Qt.Vertical)
        vsplit.addWidget(main_split)
        vsplit.addWidget(self._build_bottom())
        vsplit.setSizes([700, 220]); vsplit.setStretchFactor(0, 1)
        outer.addWidget(vsplit)

        self.statusBar().showMessage("Готово")
        # --- v4.1 хоткеи ---
        try:
            from PySide6.QtGui import QShortcut
            for n in range(1, 6):
                sc = QShortcut(QKeySequence(f"Ctrl+{n}"), self)
                sc.activated.connect(lambda v=n: self._set_quality(v))
            sc = QShortcut(QKeySequence("Ctrl+Up"), self)
            sc.activated.connect(lambda: self._bump_duration(+5))
            sc = QShortcut(QKeySequence("Ctrl+Down"), self)
            sc.activated.connect(lambda: self._bump_duration(-5))
            sc = QShortcut(QKeySequence("Space"), self)
            sc.activated.connect(self._do_refresh)
            sc = QShortcut(QKeySequence("Ctrl+D"), self)
            sc.activated.connect(self._toggle_fav_current)
            sc = QShortcut(QKeySequence("Ctrl+F"), self)
            sc.activated.connect(lambda: self._preset_search.setFocus())
        except Exception as e:
            print("hotkeys:", e)


    def _build_left(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(0, 0, 0, 0)
        title = QLabel("Пресеты"); title.setStyleSheet(
            "font-weight:700;font-size:14px;color:#FF8C42;padding:4px 0")
        v.addWidget(title)
        self._preset_search = QLineEdit()
        self._preset_search.setPlaceholderText("🔍 поиск…")
        self._preset_search.textChanged.connect(self._filter_presets)
        v.addWidget(self._preset_search)
        self.preset_list = QListWidget()
        self.preset_list.currentItemChanged.connect(self._on_preset_selected)
        v.addWidget(self.preset_list, 1)
        load_btn = QPushButton("Загрузить JSON…"); load_btn.setObjectName("secondary")
        load_btn.clicked.connect(self._on_load_json)
        save_btn = QPushButton("Сохранить JSON…"); save_btn.setObjectName("secondary")
        save_btn.clicked.connect(self._on_save_json)
        fav_btn = QPushButton("★ Избранные"); fav_btn.setObjectName("secondary")
        fav_btn.setCheckable(True); fav_btn.toggled.connect(self._toggle_fav_filter)
        self._fav_only = False; self._fav_filter_btn = fav_btn
        v.addWidget(load_btn); v.addWidget(save_btn); v.addWidget(fav_btn)
        return w

    def _filter_presets(self, *_):
        self._populate_presets()

    def _toggle_fav_filter(self, on):
        self._fav_only = on
        self._populate_presets()

    def _get_favs(self):
        try:
            from PySide6.QtCore import QSettings
            s = QSettings("ADStudio", "Desktop")
            return set(s.value("favorites", []) or [])
        except Exception:
            return set()

    def _save_favs(self, favs):
        try:
            from PySide6.QtCore import QSettings
            s = QSettings("ADStudio", "Desktop")
            s.setValue("favorites", list(favs))
        except Exception:
            pass

    def _toggle_fav_current(self):
        cur = self.preset_list.currentItem()
        if not cur: return
        key = cur.data(Qt.UserRole)
        favs = self._get_favs()
        if key in favs: favs.discard(key)
        else: favs.add(key)
        self._save_favs(favs)
        self._populate_presets()
        self._status(("★ " if key in favs else "☆ ") + PRESETS[key]["name"])

    def _build_center(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(0, 0, 0, 0); v.setSpacing(6)
        self.preview = None
        if HAS_WEB:
            self.preview = QWebEngineView()
            self.preview.setMinimumHeight(400)
            v.addWidget(self.preview, 1)
        else:
            fallback = QLabel("QtWebEngine недоступен.\nНажми «Открыть в браузере» ниже.")
            fallback.setAlignment(Qt.AlignCenter)
            fallback.setStyleSheet("background:#0a0a0a;color:#9A9AA8;font-size:14px;border-radius:8px")
            v.addWidget(fallback, 1)
        bar = QHBoxLayout(); bar.setSpacing(6)
        self.btn_refresh = QPushButton("▶ Обновить")
        self.btn_refresh.clicked.connect(self._do_refresh)
        self.btn_browser = QPushButton("🌐 Открыть в браузере"); self.btn_browser.setObjectName("secondary")
        self.btn_browser.clicked.connect(self._open_in_browser)
        bar.addWidget(self.btn_refresh); bar.addWidget(self.btn_browser); bar.addStretch(1)
        v.addLayout(bar)
        return w

    def _build_right(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(0, 0, 0, 0)
        self.tabs = QTabWidget()
        self.tabs.addTab(self._tab_main(), "Основное")
        self.tabs.addTab(self._tab_effects(), "Эффекты")
        self.tabs.addTab(self._tab_scenes(), "Сцены")
        self.tabs.addTab(self._tab_features(), "Фичи")
        self.tabs.addTab(self._tab_qr(), "QR")
        self.tabs.addTab(self._tab_logo(), "Лого")
        self.tabs.addTab(self._tab_export(), "Экспорт")
        v.addWidget(self.tabs)
        return w

    def _scrollable_form(self):
        scroll = QScrollArea(); scroll.setWidgetResizable(True); scroll.setFrameShape(QFrame.NoFrame)
        inner = QWidget(); form = QFormLayout(inner); form.setLabelAlignment(Qt.AlignLeft)
        form.setContentsMargins(12, 12, 12, 12); form.setSpacing(6)
        scroll.setWidget(inner)
        return scroll, form

    def _line(self, form, label, key):
        w = QLineEdit(); w.setObjectName(key); w.textChanged.connect(self._schedule)
        form.addRow(label, w); self._fields[key] = w; return w

    def _text(self, form, label, key, height=60):
        w = QTextEdit(); w.setObjectName(key); w.setFixedHeight(height)
        w.textChanged.connect(self._schedule); form.addRow(label, w)
        self._fields[key] = w; return w

    def _spin(self, form, label, key, lo, hi, suffix=""):
        w = QSpinBox(); w.setRange(lo, hi); w.setObjectName(key)
        if suffix: w.setSuffix(suffix)
        w.valueChanged.connect(self._schedule); form.addRow(label, w)
        self._fields[key] = w; return w

    def _combo(self, form, label, key, options):
        w = QComboBox()
        for k, name in options.items():
            w.addItem(name, k)
        w.currentIndexChanged.connect(self._schedule)
        form.addRow(label, w); self._fields[key] = w; return w

    def _check(self, form, label, key):
        w = QCheckBox(); w.toggled.connect(self._schedule)
        form.addRow(label, w); self._fields[key] = w; return w

    def _color(self, form, label, key):
        w = QPushButton(); w.setFixedHeight(28); w.setObjectName(key)
        w.clicked.connect(lambda: self._pick_color(key))
        form.addRow(label, w); self._fields[key] = w; return w

    def _pick_color(self, key):
        cur = self._fields[key].styleSheet() or self.cfg.get(key, "#000000")
        color = QColorDialog.getColor(QColor(self.cfg.get(key, "#000000")), self, "Цвет")
        if color.isValid():
            self.cfg[key] = color.name()
            self._update_color_btn(key)
            self._schedule()

    def _update_color_btn(self, key):
        btn = self._fields.get(key)
        if not btn: return
        val = self.cfg.get(key, "#000000")
        btn.setStyleSheet("background:%s;border:1px solid #3a3a46;border-radius:4px;color:%s"
                          % (val, "#000" if luminance(val) > 0.5 else "#fff"))
        btn.setText(val)

    def _tab_main(self):
        scroll, form = self._scrollable_form()
        self._line(form, "Бренд", "brand")
        self._line(form, "Слоган", "tagline")
        self._text(form, "Заголовок", "headline", 60)
        self._line(form, "Телефон", "phone")
        self._line(form, "CTA-примечание", "cta_note")

        self._combo(form, "Уровень качества", "quality",
                    {str(k): "%s — %s" % (v["name"], v["desc"]) for k, v in QUALITY_LEVELS.items()})
        self._spin(form, "Длительность (3-60 сек)", "duration", 3, 60, " с")
        self._combo(form, "Компоновка", "layout", {"center": "Центр", "left": "Слева"})
        self._combo(form, "Переход", "transition", TRANSITIONS)
        self._combo(form, "Шейдер", "shader", {"": "— нет —", **SHADERS})
        self._combo(form, "Шрифт", "font_style", FONT_STYLES)
        self._line(form, "Бегущая строка", "ticker_text")
        self._check(form, "\U0001F4FA TV-Safe (Q\u22642, без тяжёлых эффектов)", "tv_safe")

        self._color(form, "Фон 1", "bg"); self._color(form, "Фон 2", "bg2")
        self._color(form, "Текст", "fg"); self._color(form, "Акцент", "accent")
        self._color(form, "Точка лого", "logo_dot")
        return scroll

    def _tab_effects(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(8, 8, 8, 8)
        hint = QLabel("Галочки эффектов. Недоступные на текущем Q — серые (будут отброшены).")
        hint.setWordWrap(True); hint.setStyleSheet("color:#9A9AA8;font-size:11px;padding-bottom:6px")
        v.addWidget(hint)
        scroll = QScrollArea(); scroll.setWidgetResizable(True); scroll.setFrameShape(QFrame.NoFrame)
        inner = QWidget(); grid = QGridLayout(inner); grid.setContentsMargins(4, 4, 4, 4); grid.setSpacing(4)
        self._effect_boxes = {}
        for i, (k, name) in enumerate(EFFECTS.items()):
            cb = QCheckBox(name); cb.setObjectName("fx_" + k)
            cb.toggled.connect(self._on_effect_toggle)
            self._effect_boxes[k] = cb
            grid.addWidget(cb, i // 3, i % 3)
        scroll.setWidget(inner); v.addWidget(scroll, 1)
        return w

    def _tab_scenes(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(8, 8, 8, 8)
        v.addWidget(QLabel("Дополнительные сцены (ротация заголовков):"))
        self.scenes_table = QTableWidget(0, 3)
        self.scenes_table.setHorizontalHeaderLabels(["Заголовок", "Слоган", "Переход"])
        self.scenes_table.horizontalHeader().setSectionResizeMode(0, QHeaderView.Stretch)
        self.scenes_table.horizontalHeader().setSectionResizeMode(1, QHeaderView.Stretch)
        self.scenes_table.horizontalHeader().setSectionResizeMode(2, QHeaderView.ResizeToContents)
        self.scenes_table.verticalHeader().setVisible(False)
        self.scenes_table.itemChanged.connect(self._on_scene_changed)
        v.addWidget(self.scenes_table, 1)
        btns = QHBoxLayout()
        add = QPushButton("+ Добавить"); add.clicked.connect(self._add_scene)
        rm = QPushButton("− Удалить"); rm.setObjectName("danger"); rm.clicked.connect(self._remove_scene)
        btns.addWidget(add); btns.addWidget(rm); btns.addStretch(1)
        v.addLayout(btns)
        self._scenes_dirty = False
        return w

    def _tab_features(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(8, 8, 8, 8)
        v.addWidget(QLabel("Карточки фич (иконка, заголовок, подпись):"))
        self.features_table = QTableWidget(0, 3)
        self.features_table.setHorizontalHeaderLabels(["Иконка", "Заголовок", "Подпись"])
        self.features_table.horizontalHeader().setSectionResizeMode(1, QHeaderView.Stretch)
        self.features_table.horizontalHeader().setSectionResizeMode(2, QHeaderView.Stretch)
        self.features_table.verticalHeader().setVisible(False)
        self.features_table.itemChanged.connect(self._on_feature_changed)
        v.addWidget(self.features_table, 1)
        btns = QHBoxLayout()
        add = QPushButton("+ Добавить"); add.clicked.connect(self._add_feature)
        rm = QPushButton("− Удалить"); rm.setObjectName("danger"); rm.clicked.connect(self._remove_feature)
        btns.addWidget(add); btns.addWidget(rm); btns.addStretch(1)
        v.addLayout(btns)
        return w

    def _tab_qr(self):
        scroll, form = self._scrollable_form()
        self._check(form, "Показывать QR", "qr_enabled")
        self._line(form, "URL/текст", "qr_url")
        self._line(form, "Подпись", "qr_label")
        self._combo(form, "Позиция", "qr_pos",
                    {"bottom-right": "Низ-право", "right-center": "Право-центр",
                     "bottom-left": "Низ-лево", "left-center": "Лево-центр"})
        self._spin(form, "Размер (px)", "qr_size", 160, 420)
        self._combo(form, "ECC", "qr_ecl",
                    {"L": "L (7%)", "M": "M (15%)", "Q": "Q (25%)", "H": "H (30%)"})
        self._color(form, "Цвет модулей", "qr_fg")
        self._color(form, "Фон QR", "qr_bg")
        self._check(form, "Скругление модулей", "qr_rounded")
        return scroll

    def _tab_logo(self):
        scroll, form = self._scrollable_form()
        self.logo_preview = QLabel("Логотип не загружен")
        self.logo_preview.setAlignment(Qt.AlignCenter)
        self.logo_preview.setFixedHeight(120)
        self.logo_preview.setStyleSheet("background:#26262F;border-radius:6px;color:#9A9AA8")
        form.addRow(self.logo_preview)
        load = QPushButton("Загрузить PNG/SVG/JPG…"); load.clicked.connect(self._on_load_logo)
        rm = QPushButton("Убрать"); rm.setObjectName("danger"); rm.clicked.connect(self._remove_logo)
        form.addRow(load); form.addRow(rm)
        self._combo(form, "Позиция", "logo_pos",
                    {"content": "В контенте", "top-left": "Верх-лево",
                     "top-center": "Верх-центр", "bottom-left": "Низ-лево"})
        self._spin(form, "Размер (px)", "logo_size", 60, 400)
        self._check(form, "Свечение", "logo_glow")
        return scroll

    def _tab_export(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(12, 12, 12, 12); v.setSpacing(8)
        v.addWidget(QLabel("Экспорт готовых файлов:"))
        b1 = QPushButton("📄 ad.html"); b1.clicked.connect(lambda: self._export("html"))
        b2 = QPushButton("📋 params.json"); b2.setObjectName("secondary"); b2.clicked.connect(lambda: self._export("params"))
        b3 = QPushButton("📝 storyboard.md"); b3.setObjectName("secondary"); b3.clicked.connect(lambda: self._export("storyboard"))
        b4 = QPushButton("💾 config.json"); b4.setObjectName("secondary"); b4.clicked.connect(lambda: self._export("config"))
        b5 = QPushButton("📦 Пакет ZIP (всё)"); b5.clicked.connect(lambda: self._export("package"))
        b6 = QPushButton("📁 Экспорт в папку…"); b6.setObjectName("secondary"); b6.clicked.connect(self._export_dir)
        b7 = QPushButton("🎬 Записать MP4…")
        b7.clicked.connect(self._record_mp4)
        b8 = QPushButton("📚 Batch: все пресеты → папки")
        b8.clicked.connect(self._batch_export)
        for b in (b1, b2, b3, b4, b5, b6, b7, b8): v.addWidget(b)
        v.addStretch(1)
        return w

    def _build_bottom(self):
        w = QWidget(); v = QVBoxLayout(w); v.setContentsMargins(0, 0, 0, 0)
        tabs = QTabWidget()
        self.qa_view = QTextBrowser()
        self.json_view = QTextBrowser()
        self.sb_view = QTextBrowser()
        tabs.addTab(self.qa_view, "QA")
        tabs.addTab(self.json_view, "params.json")
        tabs.addTab(self.sb_view, "Раскадровка")
        v.addWidget(tabs)
        return w

    def _build_menu(self):
        m = self.menuBar()
        f = m.addMenu("Файл")
        a = QAction("↶ Undo", self); a.setShortcut(QKeySequence.Undo)
        a.triggered.connect(self._undo); f.addAction(a)
        a = QAction("↷ Redo", self); a.setShortcut(QKeySequence.Redo)
        a.triggered.connect(self._redo); f.addAction(a)
        f.addSeparator()
        a = QAction("Обновить превью", self); a.setShortcut(QKeySequence("Ctrl+R"))
        a.triggered.connect(self._do_refresh); f.addAction(a)
        a = QAction("Открыть JSON…", self); a.setShortcut(QKeySequence.Open)
        a.triggered.connect(self._on_load_json); f.addAction(a)
        a = QAction("Сохранить JSON…", self); a.setShortcut(QKeySequence.Save)
        a.triggered.connect(self._on_save_json); f.addAction(a)
        f.addSeparator()
        a = QAction("Экспорт ad.html…", self); a.setShortcut(QKeySequence("Ctrl+E"))
        a.triggered.connect(lambda: self._export("html")); f.addAction(a)
        a = QAction("Экспорт пакета ZIP…", self)
        a.triggered.connect(lambda: self._export("package")); f.addAction(a)
        f.addSeparator()
        a = QAction("Выход", self); a.setShortcut(QKeySequence("Ctrl+Q"))
        a.triggered.connect(self.close); f.addAction(a)
        h = m.addMenu("Справка")
        a = QAction("О программе", self); a.triggered.connect(self._about); h.addAction(a)
        a = QAction("Открыть в браузере", self); a.triggered.connect(self._open_in_browser); h.addAction(a)

    def _build_toolbar(self):
        t = QToolBar("main"); t.setMovable(False); self.addToolBar(t)
        a = QAction("▶ Обновить", self); a.triggered.connect(self._do_refresh); t.addAction(a)
        t.addSeparator()
        a = QAction("📄 HTML", self); a.triggered.connect(lambda: self._export("html")); t.addAction(a)
        a = QAction("📦 ZIP", self); a.triggered.connect(lambda: self._export("package")); t.addAction(a)
        t.addSeparator()
        a = QAction("🌐 В браузере", self); a.triggered.connect(self._open_in_browser); t.addAction(a)

    # ---------- Data flow ----------
    def _load_preset(self, key):
        self._loading = True
        self.preset_key = key
        self.cfg = json.loads(json.dumps(PRESETS[key]["cfg"]))
        self._fill_form()
        self._fill_effects()
        self._fill_scenes()
        self._fill_features()
        self._update_logo_preview()
        self._loading = False
        self._do_refresh()
        # highlight in list
        for i in range(self.preset_list.count()):
            it = self.preset_list.item(i)
            if it.data(Qt.UserRole) == key:
                self.preset_list.setCurrentItem(it); break

    def _fill_form(self):
        for key, w in self._fields.items():
            val = self.cfg.get(key)
            if isinstance(w, QLineEdit): w.setText(str(val if val is not None else ""))
            elif isinstance(w, QTextEdit): w.setPlainText(str(val if val is not None else ""))
            elif isinstance(w, QSpinBox): w.setValue(int(val) if val is not None else 0)
            elif isinstance(w, QComboBox):
                if key == "quality": w.setCurrentIndex(max(0, min(4, int(val or 3) - 1)))
                else:
                    idx = w.findData(str(val) if val is not None else "")
                    if idx >= 0: w.setCurrentIndex(idx)
            elif isinstance(w, QCheckBox): w.setChecked(bool(val))
        for color_key in ("bg", "bg2", "fg", "accent", "logo_dot", "qr_fg", "qr_bg"):
            self._update_color_btn(color_key)

    def _fill_effects(self):
        for k, cb in self._effect_boxes.items():
            cb.blockSignals(True)
            cb.setChecked(k in (self.cfg.get("effects") or []))
            cb.blockSignals(False)
        self._sync_effect_availability()

    def _fill_scenes(self):
        tbl = self.scenes_table; tbl.blockSignals(True); tbl.setRowCount(0)
        for s in self.cfg.get("scenes") or []:
            self._insert_scene_row(s)
        tbl.blockSignals(False)

    def _insert_scene_row(self, s):
        tbl = self.scenes_table; row = tbl.rowCount(); tbl.insertRow(row)
        tbl.setItem(row, 0, QTableWidgetItem(s.get("headline", "")))
        tbl.setItem(row, 1, QTableWidgetItem(s.get("tagline", "")))
        tr = QComboBox()
        for k, name in TRANSITIONS.items():
            tr.addItem(name, k)
        idx = tr.findData(s.get("transition", "fade"))
        if idx >= 0: tr.setCurrentIndex(idx)
        tr.currentIndexChanged.connect(self._schedule)
        tbl.setCellWidget(row, 2, tr)

    def _fill_features(self):
        tbl = self.features_table; tbl.blockSignals(True); tbl.setRowCount(0)
        for f in self.cfg.get("features") or []:
            self._insert_feature_row(f)
        tbl.blockSignals(False)

    def _insert_feature_row(self, f):
        tbl = self.features_table; row = tbl.rowCount(); tbl.insertRow(row)
        tbl.setItem(row, 0, QTableWidgetItem(f.get("icon", "")))
        tbl.setItem(row, 1, QTableWidgetItem(f.get("title", "")))
        tbl.setItem(row, 2, QTableWidgetItem(f.get("sub", "")))

    def _sync_effect_availability(self):
        q = max(1, min(5, int(self.cfg.get("quality", 3))))
        avail = set(QUALITY_LEVELS[q]["effects"])
        for k, cb in self._effect_boxes.items():
            cb.setStyleSheet("" if k in avail else "color:#666")

    def _collect(self):
        cfg = dict(self.cfg)
        for key, w in self._fields.items():
            if isinstance(w, QLineEdit): cfg[key] = w.text()
            elif isinstance(w, QTextEdit): cfg[key] = w.toPlainText()
            elif isinstance(w, QSpinBox): cfg[key] = w.value()
            elif isinstance(w, QComboBox):
                if key == "quality": cfg[key] = w.currentIndex() + 1
                else: cfg[key] = w.currentData()
            elif isinstance(w, QCheckBox): cfg[key] = w.isChecked()
        cfg["duration"] = max(3, min(60, int(cfg.get("duration", 10))))
        cfg["logo_size"] = max(60, min(400, int(cfg.get("logo_size", 200))))
        cfg["qr_size"] = max(160, min(420, int(cfg.get("qr_size", 260))))
        cfg["effects"] = [k for k, cb in self._effect_boxes.items() if cb.isChecked()]
        scenes = []
        for r in range(self.scenes_table.rowCount()):
            h = self.scenes_table.item(r, 0); t = self.scenes_table.item(r, 1)
            combo = self.scenes_table.cellWidget(r, 2)
            scenes.append({"headline": h.text() if h else "",
                           "tagline": t.text() if t else "",
                           "transition": combo.currentData() if combo else "fade"})
        cfg["scenes"] = scenes
        feats = []
        for r in range(self.features_table.rowCount()):
            i = self.features_table.item(r, 0)
            t = self.features_table.item(r, 1)
            s = self.features_table.item(r, 2)
            feats.append({"icon": i.text() if i else "",
                          "title": t.text() if t else "",
                          "sub": s.text() if s else ""})
        cfg["features"] = feats
        return cfg

    def _push_undo(self):
        if self._loading: return
        try:
            snapshot = json.dumps(self._collect(), ensure_ascii=False, sort_keys=True)
        except Exception:
            return
        if self._undo_stack and self._undo_stack[-1] == snapshot:
            return
        self._undo_stack.append(snapshot)
        if len(self._undo_stack) > 100: self._undo_stack.pop(0)
        self._redo_stack.clear()

    def _undo(self):
        if not self._undo_stack: return
        try:
            current = json.dumps(self._collect(), ensure_ascii=False, sort_keys=True)
        except Exception:
            return
        if self._undo_stack and self._undo_stack[-1] == current:
            self._undo_stack.pop()
        if not self._undo_stack: return
        self._redo_stack.append(current)
        state = json.loads(self._undo_stack.pop())
        self._apply_state(state)
        self._status("Undo")

    def _redo(self):
        if not self._redo_stack: return
        try:
            current = json.dumps(self._collect(), ensure_ascii=False, sort_keys=True)
        except Exception:
            return
        self._undo_stack.append(current)
        state = json.loads(self._redo_stack.pop())
        self._apply_state(state)
        self._status("Redo")

    def _apply_state(self, state):
        self._loading = True
        self.cfg = _coerce_cfg(state)
        self._fill_form(); self._fill_effects()
        self._fill_scenes(); self._fill_features(); self._update_logo_preview()
        self._loading = False
        self._do_refresh()

    def _schedule(self, *args):
        if self._loading: return
        self._refresh_timer.start()
        if hasattr(self, '_undo_timer'): self._undo_timer.start()

    def _do_refresh(self):
        self._refresh_timer.stop()
        try:
            self.cfg = self._collect()
        except Exception as e:
            self._status("Ошибка сбора cfg: %s" % e)
            return
        # QA + storyboard + params + TV-check (v4.2)
        html_ad_tv = None
        try:
            html_ad_tv = build_ad_html(self.cfg, preview=True)
        except Exception:
            pass
        qa = run_qa(self.cfg)
        if html_ad_tv:
            for issue in validate_ad_for_tv(html_ad_tv):
                qa.append({"level": "y", "text": "\U0001F4FA " + issue})
        html = "<style>body{font-family:sans-serif;background:#101014;color:#ddd;padding:8px;font-size:12px} " \
               ".row{padding:4px 0;border-bottom:1px solid #222;display:flex;gap:8px}" \
               ".g{color:#3FBF6F}.y{color:#E5B93C}.r{color:#E5533C}span{flex:1}</style>"
        for it in qa:
            html += '<div class="row"><b class="%s">●</b><span>%s</span></div>' % (it["level"], esc(it["text"]))
        self.qa_view.setHtml(html)
        try:
            self.json_view.setPlainText(json.dumps(build_bowsys_params(self.cfg, self.preset_key),
                                                   ensure_ascii=False, indent=2))
        except Exception:
            self.json_view.setPlainText("—")
        self.sb_view.setPlainText(build_storyboard(self.cfg))
        self._sync_effect_availability()
        if self.preview is not None and html_ad_tv:
            try:
                self.preview.setHtml(html_ad_tv, QUrl.fromLocalFile(os.path.abspath(".") + "/"))
            except Exception as e:
                self._status("Ошибка превью: %s" % e)
        self._status("Обновлено — Q%d, %dс, эффектов %d, сцен %d"
                     % (self.cfg.get("quality", 3), self.cfg.get("duration", 10),
                        len(self.cfg.get("effects", [])), len(self.cfg.get("scenes", []))))

    def _status(self, msg):
        self.statusBar().showMessage(msg, 6000)

    # ---------- Slots ----------
    def _on_preset_selected(self, cur, prev):
        if self._loading or cur is None: return
        key = cur.data(Qt.UserRole)
        if key and key in PRESETS and key != self.preset_key:
            self._load_preset(key)

    def _on_effect_toggle(self, *_):
        if self._loading: return
        self._schedule()

    def _on_scene_changed(self, *_):
        if self._loading: return
        self._schedule()

    def _on_feature_changed(self, *_):
        if self._loading: return
        self._schedule()

    def _add_scene(self):
        self._insert_scene_row({"headline": "НОВЫЙ ЗАГОЛОВОК", "tagline": "", "transition": "slide"})
        self._schedule()

    def _remove_scene(self):
        r = self.scenes_table.currentRow()
        if r >= 0:
            self.scenes_table.removeRow(r); self._schedule()

    def _add_feature(self):
        self._insert_feature_row({"icon": "★", "title": "НОВАЯ ФИЧА", "sub": "Описание"})
        self._schedule()

    def _remove_feature(self):
        r = self.features_table.currentRow()
        if r >= 0:
            self.features_table.removeRow(r); self._schedule()

    def _on_load_json(self):
        path, _ = QFileDialog.getOpenFileName(self, "Открыть JSON", "", "JSON (*.json)")
        if not path: return
        try:
            with open(path, encoding="utf-8") as fh:
                obj = json.load(fh)
            if "cfg" in obj:
                self.cfg = _coerce_cfg(obj["cfg"])
                self.preset_key = obj.get("preset", "custom")
            else:
                self.cfg = _coerce_cfg(obj)
                self.preset_key = "custom"
            self._fill_form(); self._fill_effects()
            self._fill_scenes(); self._fill_features(); self._update_logo_preview()
            self._do_refresh()
            self._status("Загружено: %s" % os.path.basename(path))
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", "Не удалось открыть JSON:\n%s" % e)

    def _on_save_json(self):
        path, _ = QFileDialog.getSaveFileName(self, "Сохранить JSON", "ad_studio.json", "JSON (*.json)")
        if not path: return
        try:
            self.cfg = self._collect()
            with open(path, "w", encoding="utf-8") as fh:
                json.dump({"preset": self.preset_key, "cfg": self.cfg},
                          fh, ensure_ascii=False, indent=2)
            self._status("Сохранено: %s" % path)
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", str(e))

    def _on_load_logo(self):
        path, _ = QFileDialog.getOpenFileName(self, "Логотип", "", "Images (*.png *.svg *.jpg *.jpeg)")
        if not path: return
        data = Path(path).read_bytes()
        if len(data) > 2*1024*1024:
            QMessageBox.warning(self, "Ошибка", "Файл больше 2MB"); return
        mime = "image/svg+xml" if path.lower().endswith(".svg") else \
               "image/png" if path.lower().endswith(".png") else "image/jpeg"
        self.cfg["logo_img"] = "data:%s;base64,%s" % (mime, base64.b64encode(data).decode())
        self._update_logo_preview(); self._schedule()

    def _remove_logo(self):
        self.cfg["logo_img"] = ""
        self._update_logo_preview(); self._schedule()

    def _update_logo_preview(self):
        img = self.cfg.get("logo_img", "")
        if not img:
            self.logo_preview.setText("Логотип не загружен"); self.logo_preview.setPixmap(QPixmap())
            return
        # data:image/...;base64,XXXX
        try:
            b64 = img.split(",", 1)[1]
            px = QPixmap(); px.loadFromData(base64.b64decode(b64))
            self.logo_preview.setPixmap(px.scaledToHeight(100, Qt.SmoothTransformation))
        except Exception:
            self.logo_preview.setText("(логотип)")

    def _record_mp4(self):
        try:
            import recorder
        except ImportError:
            QMessageBox.critical(self, "Ошибка", "recorder.py не найден рядом с этим файлом"); return
        ok, why = recorder.is_available()
        if not ok:
            QMessageBox.warning(self, "Не готово", "Для записи MP4 нужны:\n\n" + why); return
        import tempfile
        self.cfg = self._collect()
        path, _ = QFileDialog.getSaveFileName(self, "Куда сохранить MP4", "ad_video.mp4", "MP4 (*.mp4)")
        if not path: return
        tmp_html = os.path.join(tempfile.gettempdir(), "ad_studio_record.html")
        with open(tmp_html, "w", encoding="utf-8") as f:
            f.write(build_ad_html(self.cfg, preview=False))
        dlg = QDialog(self); dlg.setWindowTitle("Рендер MP4…")
        v = QVBoxLayout(dlg)
        lbl = QLabel("Подготовка…"); v.addWidget(lbl)
        from PySide6.QtWidgets import QProgressBar
        bar = QProgressBar(); bar.setRange(0, 100); v.addWidget(bar)
        cancel = QPushButton("Отмена"); cancel.setObjectName("secondary")
        cancel.clicked.connect(lambda: cancel.setEnabled(False))
        v.addWidget(cancel)
        dlg.resize(400, 150); dlg.show()
        QApplication.processEvents()
        def on_progress(i, total):
            pct = int(100 * i / max(1, total))
            bar.setValue(pct); lbl.setText(f"Кадр {i}/{total} ({pct}%)")
            QApplication.processEvents()
        try:
            duration = max(3, min(60, int(self.cfg.get("duration", 10))))
            recorder.record_mp4(tmp_html, path, duration, fps=30, on_progress=on_progress)
            dlg.accept()
            self._status(f"MP4 готов: {path}")
            QMessageBox.information(self, "Готово", f"Видео сохранено:\n{path}")
        except Exception as e:
            dlg.reject()
            QMessageBox.critical(self, "Ошибка рендера", str(e))

    def _batch_export(self):
        d = QFileDialog.getExistingDirectory(self, "Папка для batch-экспорта")
        if not d: return
        try:
            from PySide6.QtWidgets import QProgressDialog
            keys = list(PRESETS.keys())
            dlg = QProgressDialog("Экспорт пресетов…", "Отмена", 0, len(keys), self)
            dlg.setWindowModality(Qt.WindowModal); dlg.show()
            for i, key in enumerate(keys):
                dlg.setValue(i); dlg.setLabelText("Экспорт: %s" % PRESETS[key]["name"])
                QApplication.processEvents()
                if dlg.wasCanceled(): break
                pkg = os.path.join(d, key)
                try:
                    export_package(PRESETS[key]["cfg"], key, pkg)
                except Exception as e:
                    print(f"skip {key}: {e}")
            dlg.setValue(len(keys))
            self._status(f"Batch: {len(keys)} пресетов в {d}")
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", str(e))

    def _export(self, fmt):
        try:
            self.cfg = self._collect()
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", str(e)); return
        names = {"html": "ad.html", "params": "params.json",
                 "storyboard": "storyboard.md", "config": "config.json",
                 "package": "ad_package.zip"}
        default = names.get(fmt, "export.bin")
        path, _ = QFileDialog.getSaveFileName(self, "Экспорт", default, "All (*)")
        if not path: return
        try:
            if fmt == "html":
                open(path, "w", encoding="utf-8").write(build_ad_html(self.cfg, preview=False))
            elif fmt == "params":
                json.dump(build_bowsys_params(self.cfg, self.preset_key),
                          open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            elif fmt == "storyboard":
                open(path, "w", encoding="utf-8").write(build_storyboard(self.cfg))
            elif fmt == "config":
                json.dump({"preset": self.preset_key, "cfg": self.cfg},
                          open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            elif fmt == "package":
                with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as zf:
                    zf.writestr("ad.html", build_ad_html(self.cfg, preview=False))
                    zf.writestr("params.json", json.dumps(build_bowsys_params(self.cfg, self.preset_key),
                                                          ensure_ascii=False, indent=2))
                    zf.writestr("storyboard.md", build_storyboard(self.cfg))
                    zf.writestr("config.json", json.dumps({"preset": self.preset_key, "cfg": self.cfg},
                                                          ensure_ascii=False, indent=2))
                    zf.writestr("record.js", RECORD_JS)
                    zf.writestr("README.txt", README_TXT)
                    if self.cfg.get("qr_enabled") and self.cfg.get("qr_url"):
                        try:
                            qr = QRCode(self.cfg["qr_url"], self.cfg.get("qr_ecl", "M"))
                            zf.writestr("qr.svg", qr.to_svg(px=12, margin=4,
                                                            fg=self.cfg.get("qr_fg", "#2C2C2C"),
                                                            bg=self.cfg.get("qr_bg", "#FFFFFF"),
                                                            rounded=self.cfg.get("qr_rounded", True),
                                                            label=self.cfg.get("qr_label") or None))
                        except ValueError:
                            pass
            self._status("Экспортировано: %s" % path)
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", str(e))

    def _export_dir(self):
        d = QFileDialog.getExistingDirectory(self, "Папка экспорта")
        if not d: return
        try:
            self.cfg = self._collect()
            files = export_package(self.cfg, self.preset_key, d)
            self._status("В папке %s: %d файлов" % (d, len(files)))
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", str(e))

    def _open_in_browser(self):
        try:
            self.cfg = self._collect()
            html = build_ad_html(self.cfg, preview=False)
            tmp = os.path.join(tempfile.gettempdir(), "ad_studio_preview.html")
            open(tmp, "w", encoding="utf-8").write(html)
            import webbrowser
            webbrowser.open("file://" + tmp + "?noloop=1")
            self._status("Открыто в браузере: %s" % tmp)
        except Exception as e:
            QMessageBox.critical(self, "Ошибка", str(e))

    def _about(self):
        QMessageBox.about(self, "О программе",
            "<h2>%s v%s</h2>"
            "<p>Нативный редактор рекламных роликов 1920×1080 на PySide6.</p>"
            "<p>Пресетов: <b>%d</b> · эффектов: <b>%d</b> · шейдеров: <b>%d</b> · шрифтов: <b>%d</b></p>"
            "<p>Уровни качества: Q1–Q5 · QR-генератор v1–10 · Длительность 3–60с</p>"
            "<p>Экспорт: HTML · params.json · storyboard.md · config.json · ZIP</p>"
            % (APP_NAME, VERSION, len(PRESETS), len(EFFECTS), len(SHADERS), len(FONT_STYLES)))

    def _set_quality(self, q):
        w = self._fields.get("quality")
        if w: w.setCurrentIndex(max(0, min(4, q - 1)))
        self._status(f"Качество Q{q}")

    def _bump_duration(self, delta):
        w = self._fields.get("duration")
        if not w: return
        w.setValue(max(3, min(60, w.value() + delta)))
        self._status(f"Длительность: {w.value()}с")

    def _populate_presets(self):
        query = (self._preset_search.text() if hasattr(self, "_preset_search") else "").strip().lower()
        favs = self._get_favs()
        self.preset_list.blockSignals(True)
        self.preset_list.clear()
        for key, p in PRESETS.items():
            name = p["name"]; desc = p["desc"]
            if query and query not in name.lower() and query not in desc.lower() \
                    and query not in key.lower():
                continue
            if self._fav_only and key not in favs:
                continue
            q = p["cfg"].get("quality", 3)
            star = "★ " if key in favs else ""
            item = QListWidgetItem("%sQ%d  %s\n%s" % (star, q, name, desc))
            item.setData(Qt.UserRole, key)
            if key == self.preset_key:
                f = item.font(); f.setBold(True); item.setFont(f)
            self.preset_list.addItem(item)
        self.preset_list.blockSignals(False)
        for i in range(self.preset_list.count()):
            if self.preset_list.item(i).data(Qt.UserRole) == self.preset_key:
                self.preset_list.setCurrentRow(i); break

    # добавляем в __init__ вызов после UI
    def _post_init_presets(self):
        self._populate_presets()


DARK_QSS = """
QWidget { background:#1B1B22; color:#D8D8E0; font-size:13px; }
QMainWindow { background:#14141A; }
QLabel { background:transparent; }
QLineEdit, QTextEdit, QSpinBox, QComboBox {
    background:#26262F; border:1px solid #3A3A46; border-radius:5px; padding:4px 6px; color:#EAEAEF;
}
QLineEdit:focus, QTextEdit:focus, QSpinBox:focus, QComboBox:focus { border-color:#F26C00; }
QComboBox QAbstractItemView { background:#26262F; color:#EAEAEF; selection-background-color:#F26C00; }
QPushButton {
    background:#F26C00; color:#FFFFFF; border:none; border-radius:5px;
    padding:6px 14px; font-weight:600;
}
QPushButton:hover { background:#FF8C42; }
QPushButton:pressed { background:#D95C00; }
QPushButton:disabled { background:#4A4A55; color:#8A8A95; }
QPushButton#secondary { background:#33333E; color:#D8D8E0; }
QPushButton#secondary:hover { background:#41414E; }
QPushButton#danger { background:#5A2020; color:#FFB0A0; }
QPushButton#danger:hover { background:#7A2A2A; }
QListWidget {
    background:#20202A; border:1px solid #3A3A46; border-radius:5px; color:#D8D8E0;
}
QListWidget::item { padding:5px 8px; }
QListWidget::item:selected { background:#F26C00; color:#FFFFFF; }
QTabWidget::pane { border:1px solid #3A3A46; border-radius:4px; background:#1E1E26; }
QTabBar::tab {
    background:#26262F; color:#9A9AA8; padding:6px 14px; margin-right:2px;
    border-top-left-radius:4px; border-top-right-radius:4px;
}
QTabBar::tab:selected { background:#1E1E26; color:#FF8C42; }
QTableWidget { background:#20202A; gridline-color:#33333E; color:#D8D8E0; }
QHeaderView::section { background:#26262F; color:#9A9AA8; border:none; padding:4px; }
QTextEdit[readOnly="true"] { background:#20202A; }
QStatusBar { background:#14141A; color:#9A9AA8; }
QToolBar { background:#14141A; border:none; spacing:4px; }
QToolBar QToolButton { background:transparent; color:#D8D8E0; padding:4px 8px; border-radius:4px; }
QToolBar QToolButton:hover { background:#33333E; }
QMenuBar { background:#14141A; color:#D8D8E0; }
QMenuBar::item:selected { background:#33333E; }
QMenu { background:#26262F; color:#D8D8E0; border:1px solid #3A3A46; }
QMenu::item:selected { background:#F26C00; color:#FFF; }
QSplitter::handle { background:#2A2A34; }
QScrollArea { border:none; }
QScrollBar:vertical { background:#1B1B22; width:10px; }
QScrollBar::handle:vertical { background:#3A3A46; border-radius:5px; min-height:30px; }
QScrollBar::add-line, QScrollBar::sub-line { height:0; }
QProgressBar { background:#26262F; border:1px solid #3A3A46; border-radius:4px; color:#FFF; text-align:center; }
QProgressBar::chunk { background:#F26C00; border-radius:3px; }
"""


def main():
    app = QApplication(sys.argv)
    app.setApplicationName(APP_NAME)
    app.setApplicationVersion(VERSION)
    app.setStyleSheet(DARK_QSS)
    w = MainWindow()
    w._post_init_presets()
    w.show()
    sys.exit(app.exec())


# ═══════════════════════════════════════════════════════════════════
# _tv_cli_v5: CLI для генерации / валидации
# ═══════════════════════════════════════════════════════════════════
def _tv_cli_v5(argv):
    """ad_studio_desktop.py --tv <config.json> [out.html]
       ad_studio_desktop.py --tv-all <config.json> [out.html]
       ad_studio_desktop.py --tv-validate <file.html>
    """
    if not any(a in argv for a in ("--tv", "--tv-all", "--tv-validate")):
        return False

    import json

    if "--tv-validate" in argv:
        idx = argv.index("--tv-validate")
        if idx + 1 >= len(argv):
            print("Usage: --tv-validate <file.html>")
            sys.exit(1)
        file_path = Path(argv[idx + 1])
        if not file_path.exists():
            print(f"❌ {file_path} not found")
            sys.exit(1)
        html = file_path.read_text(encoding="utf-8")
        issues = validate_ad_for_tv(html)
        if not issues:
            print("✅ Все 10 правил пройдены")
        else:
            print(f"⚠️  {len(issues)} проблем:")
            for i in issues:
                print(f"  - {i}")
        sys.exit(0)

    force_q = 1 if "--tv-all" in argv else 2
    flag = "--tv-all" if "--tv-all" in argv else "--tv"
    idx = argv.index(flag)
    args = [a for a in argv[:idx] + argv[idx+1:] if not a.startswith("--")]

    if not args:
        print(f"Usage: {flag} <config.json> [out.html]")
        sys.exit(1)

    cfg_path = Path(args[0])
    if not cfg_path.exists():
        print(f"❌ {cfg_path} not found")
        sys.exit(1)
    out_path = Path(args[1]) if len(args) > 1 else cfg_path.with_name(cfg_path.stem + "_tv.html")

    data = json.loads(cfg_path.read_text(encoding="utf-8"))
    cfg = _coerce_cfg(data.get("cfg") or data)
    cfg["tv_safe"] = True
    cfg["quality"] = force_q
    cfg["duration"] = max(5, min(15, int(cfg.get("duration", 10))))

    html = build_ad_html(cfg, preview=False)
    out_path.write_text(html, encoding="utf-8")
    print(f"✅ {out_path} ({len(html)} байт)")

    issues = validate_ad_for_tv(html)
    if issues:
        print(f"⚠️  {len(issues)} проблем:")
        for e in issues[:5]:
            print(f"   - {e}")
    else:
        print(f"✅ TV-safe валидация пройдена (Q{force_q})")
    return True



if __name__ == "__main__":
    if _tv_cli_v5(sys.argv[1:]):
        sys.exit(0)
    main()