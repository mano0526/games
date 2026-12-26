# 遊んでいる途中で はじめて 組み立てる式が ないか（出た行＝その瞬間に カクつく もと。何も 出ないのが 正しい）：prog.py low|mid|high
import sys; from shot import *
with sync_playwright() as p:
    b, g, e = open_page(p, 'salvage.html?manual=1&q=%s'%sys.argv[1], 320, 180); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    print(g.evaluate("""async()=>{const V=__sv.V,r=V.r;V.sc_=Object.values(V).find(x=>x&&x.isScene);const out=[];const R0=V.render.bind(V);const seen=new Set();const dif=t=>{for(const q of r.info.programs)if(!seen.has(q.id)){seen.add(q.id);{let w=[];const P=r.properties;V.sc_.traverse(o=>{for(const m of [].concat(o.material||[]))if(P.get(m).currentProgram===q)w.push((o.name||o.type)+'/'+(m.name||m.type)+'/'+(o.parent&&o.parent.name||''))});out.push(t+' '+q.name+' | '+w.slice(0,4).join(' , ')+' x'+w.length+(w.length?'':' '+r.getContext().getShaderSource(r.getContext().getAttachedShaders(q.program)[1]).slice(-420).replace(/\\s+/g,' ')))}}};
     dif('T');out.length=0;V.render=()=>{};
     __sv.PICK.sr=0;__sv.PICK.s=0;__sv.start(0,0);const M=__sv.sim,s=M.P[0];__sv.bot=()=>({mx:0,mz:0,fire:1});const st=(n,t)=>{for(let i=0;i<n;i++){for(const q of M.P)q.hp=100;__sv.step(1/60)}const n0=r.info.programs.length,t0=performance.now();R0(1/60);dif(t+' ['+Math.round(performance.now()-t0)+'ms]')};
     st(30,'出港');st(200,'撃つ');for(const k of [0,1,2,3,4,7,8,9,11,12,13,14,15,17]){const y=__sv.cam.yaw;const e=M.spawn(k,0,0);e.p.x=s.p.x+Math.sin(y)*6;e.p.z=s.p.z+Math.cos(y)*6;e.p.y=s.p.y;st(20,'敵'+k)}
     for(let k=0;k<11;k++){s.sp=2;s.sk=k;__sv.bot=()=>({mx:0,mz:0,sp:1});st(6,'必殺'+k);__sv.bot=()=>({mx:0,mz:0});st(40,'必殺後'+k)}
     out.push('下げいこ '+Math.round(__sv.rh)+'ms');return out.join('\\n')}""")); b.close()
