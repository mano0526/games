# もらった 立体（Tripo などの .glb）が 使えるかを しらべる：全身か・脚と 足が あるか・腕が 体から はなれているか・前向きか。
# 使い方：python3 check.py もらった.glb [絵の出力.png]   わるければ「だめ」と 理由、直した 指示文の 足し文句を 出す
import sys,math; import bpy,numpy as np
f=sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update()
V=[];F=[];n=0;TEX=0
for o in bpy.data.objects:
    if o.type!='MESH': continue
    m=o.data; v=np.zeros(len(m.vertices)*3); m.vertices.foreach_get('co',v); W=np.array(o.matrix_world); V.append(v.reshape(-1,3)@W[:3,:3].T+W[:3,3]); m.calc_loop_triangles(); t=np.zeros(len(m.loop_triangles)*3,int); m.loop_triangles.foreach_get('vertices',t); F.append(t.reshape(-1,3)+n); n+=len(m.vertices); TEX+=sum(1 for s in m.materials if s and s.use_nodes and any(q.type=='TEX_IMAGE' for q in s.node_tree.nodes))
V=np.concatenate(V); F=np.concatenate(F); lo,hi=V.min(0),V.max(0); S=1.75/(hi[2]-lo[2]); V=(V-[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])*S; ext=V.max(0)-V.min(0)
if ext[1]>ext[0]*1.25: V=V[:,[1,0,2]]*[1,-1,1]; ext=V.max(0)-V.min(0); print('横向きだったので 90度 回して 見る')
# 面の上に 点を まいて、高さごとの 輪切りで 数える
P0,P1,P2=V[F[:,0]],V[F[:,1]],V[F[:,2]]; A=np.linalg.norm(np.cross(P1-P0,P2-P0),axis=1); r=np.random.default_rng(1); i=r.choice(len(F),160000,p=A/A.sum()); u,v=r.random((2,160000)); k=u+v>1; u[k]=1-u[k]; v[k]=1-v[k]; Q=P0[i]+(P1[i]-P0[i])*u[:,None]+(P2[i]-P0[i])*v[:,None]
def parts(z0,z1,gap=.018):      # 横（x）で 切れている かたまりの はば
    x=np.sort(Q[(Q[:,2]>=z0)&(Q[:,2]<z1),0]); 
    if len(x)<40: return []
    c=np.where(np.diff(x)>gap)[0]; s=np.split(x,c+1); return [(float(q[0]),float(q[-1])) for q in s if len(q)>.03*len(x)]
bad=[];ok=[]
def ck(n,t,why=''): (ok if t else bad).append(n+('' if t else '：'+why)); print('○' if t else '×',n,'' if t else why)
asp=ext[0]/1.75; legs=[parts(z,z+.03) for z in np.arange(.14,.70,.04)]; two=sum(1 for q in legs if len(q)==2 or len(q)==4)/len(legs); W=lambda z0,z1:float(np.ptp(Q[(Q[:,2]>=z0)&(Q[:,2]<z1),0])) if ((Q[:,2]>=z0)&(Q[:,2]<z1)).sum()>40 else 0
hd=W(1.58,1.72); tr=max((b-a for q in [parts(1.05,1.10)] for a,b in q),default=0); ck('頭から 足まで ある（たて長）',asp<1.15 and hd<.42,f'はば÷高さ {asp:.2f}・いちばん上の はば {hd:.2f}m。上半身だけの 時に こうなる')
ck('脚が 2本に 分かれている',two>.55,f'下半分の 輪切り {len(legs)}か所の うち 2本に 見えたのは {two*100:.0f}%。長い すそ・台座・脚なし の 時に こうなる')
ft=Q[Q[:,2]<.10]; y=[np.ptp(ft[(ft[:,0]*s>0),1]) if (ft[:,0]*s>0).sum()>40 else 0 for s in(-1,1)]; ck('足（くつ）が 両方 ある',min(y)>.15 and len(parts(.02,.07))>=2,f'足の 前後の 長さ 左{y[0]*100:.0f}cm 右{y[1]*100:.0f}cm・床ぎわの かたまり {len(parts(.02,.07))}')
arm=[parts(z,z+.03) for z in np.arange(.86,1.20,.04)]; am=sum(1 for q in arm if len(q)>=3)/len(arm); am=max(am,1.*(W(1.10,1.45)>1.15 and W(.86,.98)<.75)); ck('腕が 体から はなれている（Aポーズ）',am>.45,f'腰から 胸までで 腕と 体が 分かれていたのは {am*100:.0f}%')
ck('左右が そろって 立っている',abs(float(Q[Q[:,2]>1.55,0].mean()) if (Q[:,2]>1.55).any() else 9)<.09,'頭が 横に ずれている'); ck('色の 絵が ある',TEX>0,'テクスチャが 入っていない')
print('点',len(V),'三角',len(F),'はば %.2f 前後 %.2f 高さ 1.75（m に そろえた）'%(ext[0],ext[1])); print('使える' if not bad else 'だめ：'+'／'.join(bad))
FIX={'頭から':'full body from the top of the head to the soles of the shoes, whole figure in frame','脚が':'two clearly separated legs, short jacket above the hips','足（':'both feet and shoes fully visible, no base','腕が':'A-pose, arms held 45 degrees away from the body','左右':'standing straight, symmetrical','色の':''}
if bad: print('指示文に 足す：',', '.join(v for k,v in FIX.items() if v and any(b.startswith(k) for b in bad)))
if len(sys.argv)>2:
    import cv2; im=np.full((900,1000,3),245,np.uint8)
    for j,(a,s) in enumerate(((0,-1),(1,1))): x=(Q[:,a]*s*440+250+j*500).astype(int); z=(850-Q[:,2]*460).astype(int); m=(x>=0)&(x<1000)&(z>=0)&(z<900); sh=(90+100*np.clip((Q[:,1-a]+.3)/.6,0,1)).astype(np.uint8); im[z[m],x[m]]=np.stack([sh]*3,-1)[m]
    cv2.imwrite(sys.argv[2],im)
sys.exit(1 if bad else 0)
