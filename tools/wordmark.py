"""Set the tactile wordmark from the bundled Geist variable font.
Optional regeneration only. Requires fontTools and Brotli.
"""
from pathlib import Path
import json
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont

font = instantiateVariableFont(TTFont('public/fonts/geist.woff2'), {'wght': 636})
letters = font.getGlyphSet()
records = []
width = 0
# Optical space between outlines, independent of each glyph's side bearings.
for row, (name, spaces) in enumerate([('Danial', [15, 43, 54, 32, 41, 0]),
                                       ('Hassan', [37, 20, 26, 18, 44, 0])]):
    x = 0
    for letter, space in zip(name, spaces):
        glyph = letters[font.getBestCmap()[ord(letter)]]
        pen = BoundsPen(letters)
        glyph.draw(pen)
        left, _, right, _ = pen.bounds
        records.append((glyph, row, x-left, x+(right-left)/2))
        x += right-left+space
    width = max(width, x)
sx, sy = 3755/width, 1642/1510
out = []
for glyph, row, dx, center in records:
    path = SVGPathPen(letters, ntos=lambda x: str(round(x, 1)).removesuffix('.0'))
    glyph.draw(TransformPen(path, (sx, 0, 0, -sy, dx*sx, (720+row*778)*sy)))
    out.append({'d': path.getCommands(), 'x': round(center*sx, 2), 'row': row})
Path('src/name.json').write_text(json.dumps({'glyphs':out, 'width':3755, 'height':1642,
                                             'ratio':round(width/1510,4)},indent=2)+'\n')
