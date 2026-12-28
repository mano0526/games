# えらぶ画面の 顔の絵 → tsure/c/  （人の 見た目を 変えたら やり直す。先に 8793番で 配信）
. ~/.tsenv
X $S/c_.jpg 480 600 2 "for(let k=0;k<6;k++){const p=await t.play([{ch:k,ctl:'none'},{ch:(k+1)%6,ctl:'none'}],{chain:0});p.lockin=1;t.run(40);p.A[0].face(['w','n','s','w','s','w'][k],9);p.A[0].bl=9;const q=p.pos[0];const h=[1.42,1.5,1.40,1.58,1.44,1.42][k];const y=p.s.P[0].yaw*6.283;p.C[1].free();const v=y+.42;t.look([q[0]+Math.sin(v)*1.62,q[1]+h+.0,q[2]+Math.cos(v)*1.62],[q[0],q[1]+h-.17,q[2]],27);t.draw(10);await save('k'+k)}" 2>&1 | grep -v "ReadP\|絵"
python3 -c "
import cv2
for i,n in enumerate(['haru','sou','yuzu','gen','ritsu','nana']):cv2.imwrite('../tsure/c/'+n+'.webp',cv2.resize(cv2.imread('$S/c__k%d.jpg'%i),(320,400),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86])"
