#!/usr/bin/env python3
"""Monta img/icons.webp (uma folha só, um download só) e js/data/icon-atlas.js com a ordem dos ícones.

Ícone novo: ponha a arte em img/_staging/<pasta>/<nome>.jpg, rode  python tools/gen-icons.py  e ligue
o emoji ao nome em js/data/icons.js. Arte que já mora em outra pasta de img/ entra em EXTRA.
"""
import glob
import json
import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'img')
CELL, COLS = 96, 12

# nome do ícone -> (arquivo em img/, recorte esquerda-topo-direita-base em fração da imagem)
FULL = (0, 0, 1, 1)
SEM_MOLDURA = (.075, .075, .925, .925)   # as folhas de julho têm uma moldura fina em volta
EXTRA = {
    'essencia': ('tabs/prestige.png', FULL), 'medalha': ('tabs/ach.png', FULL), 'cadeado': ('tabs/locked.png', FULL),
    'arvore': ('tabs/talents.png', FULL), 'estrela': ('hero-icons/sera.jpg', (.14, .12, .86, .84)),
    'orbe': ('hero-icons/magnus.jpg', (.14, .1, .86, .82)), 'pomba': ('hero-icons/orin.jpg', (.1, .1, .9, .9)),
    'fenix': ('pets/fenix.jpg', FULL), 'demonio': ('enemies/boss.webp', (.12, 0, .88, .76)),
    'aldric': ('heroes/magnus.jpg', (.12, .02, .88, .6)), 'furia': ('heroes/thora.jpg', (.15, .03, .85, .55)),
    'mercado': ('gens/mercado.jpg', FULL), 'banco': ('gens/banco.jpg', FULL), 'torre': ('gens/torre.jpg', FULL),
    'portal_azul': ('gens/portal.jpg', FULL), 'templo_ouro': ('gens/templo.jpg', FULL),
    'santuario': ('rooms/templo.jpg', FULL), 'mina': ('rooms/mina_r.jpg', FULL), 'arena': ('rooms/arena.jpg', FULL),
    'quartel': ('rooms/quartel.jpg', FULL), 'castelo': ('rooms/castelo.jpg', FULL),
}

sources = {os.path.splitext(os.path.basename(f))[0]: (f, FULL if 'canva' in f else SEM_MOLDURA) for f in sorted(glob.glob(os.path.join(IMG, '_staging', '*', '*.jpg')))}
sources.update({n: (os.path.join(IMG, f), box) for n, (f, box) in EXTRA.items()})
names = sorted(sources)


def tile(path, box):
    im = Image.open(path).convert('RGBA')
    flat = Image.new('RGBA', im.size, (0, 0, 0, 255))
    flat.alpha_composite(im)
    w, h = im.size
    im = flat.convert('RGB').crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
    a = np.asarray(im).astype(float)
    # corta a sobra escura em volta do objeto: o ícone aparece a 18px, cada pixel conta
    hot = a.max(axis=2) > 90
    ys, xs = np.where(hot)
    if len(xs) > 50:
        x0, x1 = np.percentile(xs, [.5, 99.5]); y0, y1 = np.percentile(ys, [.5, 99.5])
        cx, cy, half = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 * 1.08
        im = im.crop((round(cx - half), round(cy - half), round(cx + half), round(cy + half)))
    a = np.asarray(im.resize((CELL, CELL), Image.LANCZOS)).astype(float)
    gama = 1 if 'canva' in path else .5 if 'corrente' in path else .74                      # as artes antigas são escuras demais para 18px
    rgb = np.clip(255 * (a / 255) ** gama * 1.12 + 6, 0, 255)
    piso = 22 if 'canva' in path else 44                      # o fundo obsidiana vira transparente
    alpha = np.clip((rgb.max(axis=2) - piso) / 40, 0, 1)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8'), 'RGBA')


rows = -(-len(names) // COLS)
sheet = Image.new('RGBA', (COLS * CELL, rows * CELL))
for i, n in enumerate(names):
    sheet.paste(tile(*sources[n]), (i % COLS * CELL, i // COLS * CELL))
out = os.path.join(IMG, 'icons.webp')
sheet.save(out, quality=76, alpha_quality=70, method=6)
with open(os.path.join(ROOT, 'js', 'data', 'icon-atlas.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// ===== Ordem dos ícones em img/icons.webp — GERADO por tools/gen-icons.py, não edite à mão =====\n'
            f'const ICON_COLS = {COLS}, ICON_ROWS = {rows};\nconst ICON_ATLAS = {json.dumps(names)};\n')
print(f'{len(names)} ícones, {sheet.size}, {os.path.getsize(out) // 1024} KB')
