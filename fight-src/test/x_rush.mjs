// ラッシュ中に押したボタンが すてられないか（生ラッシュ・キャンセルラッシュ、始まりから25コマぶん）
import{newMatch,step,CH,R,D,P1,P2,P3,SP,PA,TH,IM}from'../src/sim.js';let bad=0;
for(let c=0;c<CH.length;c++)for(const[nm,b]of[['弱',P1],['中',P2],['強',P3],['必殺',SP],['投げ',TH],['インパクト',IM],['下中',P2|D]])for(const kind of['生','キャンセル']){let worst=0,miss=0;for(let x=0;x<25;x++){const S=newMatch(c,c?0:1);for(let i=0;i<70;i++)step(S,0,0);const g=kind==='生'?4300:900;S.f[0].x=-g/2;S.f[1].x=g/2;let f=-1,r=-1;for(let k=0;k<140;k++){let q=kind==='生'?(k<8?PA:k<12?PA|R:0):(k===0?P2:k===CH[c].mv.m.su+2?PA|R:0);if(r>=0&&k-r>=x&&k-r<x+4)q|=b;const ai=S.f[0].aid;step(S,q,0);if(r<0&&S.f[0].st==='rush')r=k;else if(r>=0&&(S.f[0].aid!==ai||S.f[0].st==='throw')){f=k-r;break}}if(f<0)miss++;else if(x>14)worst=Math.max(worst,f-x)}
 const ok=!miss&&worst<=1;if(!ok)bad++;console.log(ok?'OK ':'NG ',CH[c].name,kind,nm,'すてた',miss,'おくれ',worst)}
process.exitCode=bad?1:0;
