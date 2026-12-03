# Flatten potrace SVG (translate(0,H) scale(.1,-.1), relative cmds) into absolute, cropped, currentColor paths.
import re,sys
def parse(d):
    toks=re.findall(r'[MmLlCcZz]|-?\d+\.?\d*',d); i=0;cmd=None;x=y=sx=sy=0;out=[]
    while i<len(toks):
        t=toks[i]
        if t.isalpha():
            cmd=t;i+=1
            if cmd in'Zz': out.append(('Z',));x,y=sx,sy
            continue
        n={'M':2,'m':2,'L':2,'l':2,'C':6,'c':6}[cmd]; v=list(map(float,toks[i:i+n]));i+=n
        if cmd in'Mm':
            x,y=(v[0],v[1]) if cmd=='M' else (x+v[0],y+v[1]); sx,sy=x,y; out.append(('M',x,y)); cmd='L' if cmd=='M' else 'l'
        elif cmd in'Ll':
            x,y=(v[0],v[1]) if cmd=='L' else (x+v[0],y+v[1]); out.append(('L',x,y))
        else:
            p=v if cmd=='C' else [x+v[0],y+v[1],x+v[2],y+v[3],x+v[4],y+v[5]]; x,y=p[4],p[5]; out.append(('C',*p))
    return out
def tf(px,py,ox,oy): return (round(px*.1-ox,1), round(1254-py*.1-oy,1))
def fmt(n): s=('%.1f'%n).rstrip('0').rstrip('.'); return s
src,ox,oy,w,h,names,order,label=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],sys.argv[5],sys.argv[6].split(','),[int(k) for k in sys.argv[7].split(',')],sys.argv[8]
ds=re.findall(r'd="([^"]+)"',open(src).read(),re.S)
paths=[]
for idx in order:
    segs=[];
    for s in parse(ds[idx]):
        if s[0]=='Z': segs.append('Z'); continue
        pts=[tf(s[k],s[k+1],ox,oy) for k in range(1,len(s),2)]
        segs.append(s[0]+' '.join(fmt(a)+' '+fmt(b) for a,b in pts))
    paths.append(''.join(segs))
print(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="currentColor" role="img" aria-label="{label}">')
for n,p in zip(names,paths): print(f'  <path class="{n}" d="{p}"/>')
print('</svg>')
