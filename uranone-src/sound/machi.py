# ただいま町：手風琴と 足ぶみの、みんなで 口ずさむ 曲。a＝はじめの 町（小さな 楽団）、b＝人が ふえた 町（旋律と 合唱）
from ikusa2 import *
def machi(o):
    s=Song('machi',116,40,swing=.24)
    buses(s,'a',dict(ac=dict(g=.62,rv='room',rg=.22,p=-.25,w=1),bs=dict(g=.9,rv='room',rg=.08),pz=dict(g=.62,rv='room',rg=.25,p=.3),cl=dict(g=.85,rv='room',rg=.25,p=.1),dr=dict(g=.5,rv='room',rg=.18)))
    buses(s,'b',dict(fl=dict(g=.62,rv='hall',rg=.28,p=.2),vn=dict(g=.6,rv='hall',rg=.3,p=-.2),ch=dict(g=.55,rv='hall',rg=.4,w=1.2),gl=dict(g=.26,rv='hall',rg=.4,p=.4),cp=dict(g=.42,rv='hall',rg=.25,w=1)))
    A=bars('G Em Am D7 G/B C Am~D7 G'); B=bars('C D Bm Em Am D7 G G7'); ch=A+A+B+A+A
    for i,c in enumerate(ch):
        for h_ in(0,2):
            cc=hf(c,h_/4); s.n('bs',I.cbp,i*4+h_,low(cc,1) if h_==0 else fif(cc,1),.8,.85,.1)
            for z in voi(cc,55,70,3): s.n('ac',I.org,i*4+h_+1,z,.5,.5,.08); i>=8 and s.n('pz',I.vlnp,i*4+h_+1.5,z+12,.3,.55)
        hit(s,'dr',WOOD,'0|x|0|x x' if i%2 else '0|x|0|x',i*4,1,.6); i>=8 and hit(s,'dr',KICK(52,120,9,.3),'x|0|x|0',i*4,1,.6); i>=16 and hit(s,'dr',TMB,'0 x|0 x|0 x|0 x',i*4,1,.5)
        i>=16 and hit(s,'cp',d_clap,'0|x|0|x',i*4,1,.6)
    a=G('G4','maj','3 5|8 _|_ 7|5 _|6 5|3 _|_ _|0|4 6|8 _|_ 7|6 _|5 4|2 _|_ _|0|3 5|8 _|_ 7|5 _|6 8|10 _|9 8|6 _|8 7|6 4|5 4|2 3|1|_|0 5|5 5')
    b=G('G4','maj','6|_ 8|10 _|9 8|9|_ 7|5|_|7|_ 9|11 _|10 9|8|_ 5|3|_|4|_ 6|8 _|7 6|5|_ 6|7|9|8|_ 5|3 5|8|_|_|0 5|5 5')
    s.mel('cl',I.cl,0,a,.8,leg=.86,rel=.08); s.mel('cl',I.cls,32,a,.8,leg=.7,rel=.07); s.mel('cl',I.cl,64,b,.8,leg=.92,rel=.1); s.mel('cl',I.cl,96,a,.8,leg=.86,rel=.08); s.mel('cl',I.cls,128,a,.8,leg=.7,rel=.07)
    s.mel('fl',I.fl,32,up(a),.75,leg=.88,rel=.1); s.mel('vn',I.vln,64,b,.85,rel=.16); s.mel('fl',I.fl,64,up(b),.6,leg=.92,rel=.12); s.mel('vn',I.vln,96,up(a),.7,rel=.14); s.mel('ch',I.choir,96,a,.8,rel=.14); s.mel('ch',I.choir,128,a,.95,rel=.14); s.mel('ch',I.choir,128,dn(a),.7,rel=.14); s.mel('fl',I.fl,128,up(a),.8,leg=.88,rel=.1); s.mel('gl',I.gl,128,up(a),.7,ring=True); s.mel('fl',I.fl,0,up(G('G4','maj','0|0|0|0|0|0|5 8|7 5|0|0|0|0|0|0|4 6|9 7|0|0|0|0|0|0|0|0|0|0|0|0|8 9|10 12|0|0')),.6,leg=.8,rel=.1)
    pads(s,'ch',I.choir,ch[16:24],55,69,4,.4,64,.3); mix(s,1.15); return s.render(o,-18)
if __name__=='__main__': J=machi(sys.argv[1]); DRY or json.dump(J,open(sys.argv[1]+'/machi.json','w'))
