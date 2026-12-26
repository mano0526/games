// いろいろな骨の名前を 見分けられるか
import*as T from'three';import{findBones}from'../src/rig.js';
const K=['Hips','Spine','Head','UA','FA','H','UL','LL','F'],S={
 mixamo:['mixamorig:Hips','mixamorig:Spine','mixamorig:Head','mixamorig:$Arm','mixamorig:$ForeArm','mixamorig:$Hand','mixamorig:$UpLeg','mixamorig:$Leg','mixamorig:$Foot',['Left','Right']],
 kata:['Hip','Spine01','Head','%_Upperarm','%_Forearm','%_Hand','%_Thigh','%_Calf','%_Foot'],
 ue:['pelvis','spine_01','head','upperarm_%','lowerarm_%','hand_%','thigh_%','calf_%','foot_%',['l','r']],
 vrm:['J_Bip_C_Hips','J_Bip_C_Spine','J_Bip_C_Head','J_Bip_%_UpperArm','J_Bip_%_LowerArm','J_Bip_%_Hand','J_Bip_%_UpperLeg','J_Bip_%_LowerLeg','J_Bip_%_Foot'],
 rigify:['hips','spine','head','upper_arm.%','forearm.%','hand.%','thigh.%','shin.%','foot.%']};
for(const k in S){const n=S[k],sd=n[9]||['L','R'],b=x=>{const o=new T.Bone();o.name=x;return o},r=new T.Group(),h=b(n[0]),sp=b(n[1]);r.add(h);h.add(sp);sp.add(b(n[2]));for(const s of sd){const f=x=>b(x.replace(/[$%]/,s));let p=sp;for(const i of[3,4,5]){const q=f(n[i]);p.add(q);p=q}p=h;for(const i of[6,7,8]){const q=f(n[i]);p.add(q);p=q}}
 const m=findBones(r).miss;console.log(m.length?'NG ':'OK ',k,m.join(' '));if(m.length)process.exitCode=1}
