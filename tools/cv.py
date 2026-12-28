"""Regenerate the one-page project CV in public/.
Install reportlab, fonttools and brotli. Run from the portfolio root.
"""
from pathlib import Path
from io import BytesIO
import json
import subprocess
import sys
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as fonts
from reportlab.pdfbase.ttfonts import TTFont
from fontTools.ttLib import TTFont as OpenType
from fontTools.varLib.instancer import instantiateVariableFont

record = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import {profile} from './src/profile.mjs';console.log(JSON.stringify(profile))"]))
data = json.loads(Path('src/cv.json').read_text(encoding='utf-8'))
base = record['github'] + '/'

def font(name, family, weight=450):
    face=OpenType(f'public/fonts/{family}.woff2')
    if 'fvar' in face:
        face=instantiateVariableFont(face,{'wght':weight})
    face.flavor=None
    out=BytesIO()
    face.save(out)
    out.seek(0)
    fonts.registerFont(TTFont(name,out))
font('body','geist',420)
font('bold','geist',650)
font('display','geist',592)
font('mono','plex')

dest=sys.argv[1] if len(sys.argv)>1 else 'public/Danial-Hassan-CV.pdf'
W,H=A4
cv=Canvas(dest,pagesize=A4,invariant=True)
cv.setTitle(record['name']+' | '+record['role']+' | Project CV')
cv.setAuthor(record['name'])
cv.setSubject('Computer science, applied AI and software engineering projects')
black='#0a1419'
gray='#314049'
muted='#546572'
cyan='#046577'
left=39
right=W-left
def line(x1,x2,at,clr='#c8d0d4',weight=.6):
    cv.setLineWidth(weight)
    cv.setStrokeColor(HexColor(clr))
    cv.line(x1,H-at,x2,H-at)
def label(x,y,txt,face='body',size=10,color=black,href=None,align='left'):
    cv.setFont(face,size)
    cv.setFillColor(HexColor(color))
    width=fonts.stringWidth(txt,face,size)
    if align=='right':x-=width
    assert x+width<=right+1, (x,y,txt,x+width)
    cv.drawString(x,H-y,txt)
    if href:
        cv.linkURL(href,(x,H-y-3,x+width,H-y+size+2),relative=0,thickness=0)
    return x+width
def text(at,txt,size=10.45,lead=14.5,x=left,edge=right):
    ln=''
    for word in txt.split():
        step=(ln+' '+word).strip()
        if fonts.stringWidth(step,'body',size)>edge-x:
            label(x,at,ln,size=size,color=gray)
            at+=lead
            ln=word
        else:ln=step
    label(x,at,ln,size=size,color=gray)
    return at
def heading(at,txt):
    x=label(left,at,txt,'mono',9,cyan)
    line(x+13,right,at-3,'#84b3ba',.85)
def project(at,num,name,url,stack,notes):
    label(left,at,num,'mono',9,cyan)
    x=label(left+26,at,name,'bold',13.7,black,base+url)
    label(right,at,'View code  /  GitHub','mono',8.25,cyan,base+url,'right')
    label(left+26,at+16,stack,'mono',8.6,muted)
    bottom=text(at+36,notes,10.5,14.8,x=left+26)
    return bottom+34

line(left,left+35,34,cyan,3.2)
line(left+39,right,34,black,1.1)
label(left,78,record['name'],'display',35)
label(left+1,102,record['role'],'display',15.25,cyan)
for i,(value,href) in enumerate([
   (record['email'],'mailto:'+record['email']),
   (record['github'].split('//')[1],record['github']),
   (record['linkedin'].split('www.')[1].rstrip('/'),record['linkedin'])]):
    label(right,65+i*16,value,'body',9.65,cyan,href,'right')
text(136,data['intro'],11,15)
heading(187,'SELECTED PROJECTS')
y=216
for row in data['projects']:
    y=project(y,*row)
heading(y+15,'TECHNICAL SKILLS')
for ix,(group,content) in enumerate(data['skills']):
    label(left,y+42+ix*20,group,'bold',10.1,black)
    label(left+118,y+42+ix*20,content,'body',10.1,gray)
print('Bottom of body',y+67)
assert y+67<786
line(left,right,795)
label(left,813,record['name'],'mono',8.5,muted)
label(right,813,'PROJECT CV   /   01','mono',8,muted,align='right')
cv.showPage()
cv.save()
