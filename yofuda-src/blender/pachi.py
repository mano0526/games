# 待合の パチンコ（木の わく・ほうろうの 前板・真鍮の 丸わく・玉の 受け皿・ハンドル・羽根の ぼたん）。第1引数＝出力先、第2引数＝試し絵の 頭。前は −Y、床 z=0、盤の まん中 z=1.17
import sys,os,re
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'slot.py')).read()
a=src.index('W=.245');b=src.index("def rim(");c=src.index('rim(arch(');d=src.index('def rr(');e=src.index('rim(rr(-.156');f=src.index('def join(');g=src.index('body=join(')
exec(src[:a]+src[b:c]+src[d:e]+src[f:g]) # 形の 道具は スロットと 共通
Z=1.17
def ring(R,n=96):return [(R*math.cos(i*math.tau/n),Z+R*math.sin(i*math.tau/n)) for i in range(n)]
# ---- 木の 台と わく
box('wood',-.285,.285,-.10,.19,0,.07,.008);box('wood',-.262,.262,-.075,.18,.07,.70,.006);box('wood',-.215,.215,-.088,-.07,.14,.62,.010);box('brass',-.288,.288,-.103,.192,.07,.080,.003)
for s in(-1,1):box('wood',min(s*.236,s*.285),max(s*.236,s*.285),-.085,.19,.70,1.50,.008)
box('wood',-.300,.300,-.100,.195,1.50,1.555,.012);box('wood',-.292,.292,-.092,.19,.695,.725,.006);box('dark',-.25,.25,.05,.18,.72,1.50,0)
# ---- 前板：丸い 窓を くりぬく
pl=box('red',-.238,.238,-.050,-.028,.722,1.502,.002,False);cut(pl,cyl('dark',(0,-.2,Z),(0,.2,Z),.205,96,0,None,False));fin(pl,'red',.0015,2)
rim(ring(.2075),.0085,'brass',-.052,True,12);rim(ring(.219),.0030,'brass',-.0515,True)
# すみの 飾り：扇の すじ
for sx in(-1,1):
    for sz in(-1,1):
        cx,cz=sx*.228,Z+sz*.232 if sz<0 else Z+.322
        for i in range(5):
            t=math.radians(8+i*18.5);l=.062-.004*abs(i-2);x=-sx*math.cos(t);z=-sz*math.sin(t);cyl('brass',(cx+x*.016,-.0515,cz+z*.016),(cx+x*l,-.0515,cz+z*l),.0016,8,0,.0032)
        lathe('brass',[(0,.006),(.007,.005),(.010,.0)],(cx+(-sx)*.004,-.050,cz+(-sz)*.004),'Y',20)
# てっぺんの 灯りの わく
cyl('brass',(-.150,-.052,1.445),(.150,-.052,1.445),.0045,12);cyl('brass',(-.150,-.052,1.487),(.150,-.052,1.487),.0045,12)
# ---- 受け皿（上から 見える 深い 皿）
P=[(-.170,.0),(-.180,.030),(-.180,.058),(.180,.058),(.180,.030),(.170,.0)]
box('nickel',-.185,.185,-.150,-.045,.838,.848,.004);box('nickel',-.185,.185,-.156,-.146,.838,.893,.004)
for s in(-1,1):box('nickel',min(s*.176,s*.187),max(s*.176,s*.187),-.156,-.045,.838,.893,.004)
box('dark',-.176,.176,-.147,-.050,.848,.8495,0);cyl('brass',(-.186,-.151,.895),(.186,-.151,.895),.0055,14)
lathe('brass',[(.030,.0),(.030,.010),(.024,.014),(.022,.004)],(-.115,-.050,.920),'Y',28);box('black',-.133,-.097,-.053,-.048,.903,.937,.0)
# 羽根の ぼたんの 台
box('wood',-.075,.075,-.168,-.10,.770,.838,.008);lathe('brass',[(.036,0),(.036,.007),(.031,.010),(.0285,.006)],(0,-.166,.804),'Y',40)
# ハンドルの つけ根
lathe('nickel',[(.055,0),(.055,.010),(.046,.018),(.040,.034)],(.172,-.050,.782),'Y',40)
body=join(D,'body');D=[]
lathe('red',[(0,.016),(.014,.0155),(.022,.013),(.0275,.007),(.0275,-.004)],(0,-.168,.804),'Y',40);bt=join(D,'btn',(0,-.168,.804));D=[]
# ハンドル：丸い にぎりと 3つの 指かけ。軸が 原点
o=(.172,-.084,.782);lathe('ivory',[(.040,-.002),(.043,.006),(.044,.022),(.040,.034),(.028,.043),(0,.046)],o,'Y',44);lathe('brass',[(.045,-.004),(.047,.0),(.047,.006),(.044,.008)],o,'Y',44)
for i in range(3):
    t=math.radians(90+i*62);cyl('brass',(o[0]+.043*math.cos(t),o[1]-.003,o[2]+.043*math.sin(t)),(o[0]+.060*math.cos(t),o[1]-.003,o[2]+.060*math.sin(t)),.0065,14,.002,.005)
lathe('brass',[(0,.050),(.010,.049),(.014,.046),(.015,.042)],o,'Y',24);kn=join(D,'knob',o);D=[]
for q in[body]:
    for z in q.data.uv_layers[:]:q.data.uv_layers.remove(z)
u=body.data.uv_layers.new(name='uv')
for f in body.data.polygons:
    k=max(range(3),key=lambda i:abs(f.normal[i]))
    for l in f.loop_indices:
        p=body.data.vertices[body.data.loops[l].vertex_index].co;h=((p.y,p.z)if k==0 else(p.x,p.z)if k==1 else(p.y,p.x));u.data[l].uv=(h[0]*1.4,h[1]*1.4)
for o in bpy.data.objects:print(o.name,sum(len(f.vertices)-2 for f in o.data.polygons))
bpy.ops.export_scene.gltf(filepath=out+'/pachi.glb',export_format='GLB',export_yup=True)
if pv:exec(src[src.index('    S=bpy.context.scene'):].replace('\n    ','\n').strip().replace("(((.0,-1.75,1.12),(0,0,1.0),52),((.95,-1.5,1.45),(0,0,.82),42))","(((.0,-1.5,1.15),(0,0,1.08),50),((.85,-1.5,1.45),(0,0,.82),42))"))
