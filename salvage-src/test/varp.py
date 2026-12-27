# 本物のページで 9回 つづけて 出港：必殺が 5回の間 同じに ならないか・壊れた記録でも 始まるか：varp.py
import sys; from shot import *
with sync_playwright() as p:
    b, g, e = open_page(p, 'salvage.html?manual=1&q=low', 320, 200); g.evaluate("()=>{localStorage.setItem('sv_hint','{\"tut\":1}');localStorage.setItem('sv_rec',JSON.stringify({best:{L5_0:80},clear:{L5_0:2},hz:44}));localStorage.setItem('sv_pick',JSON.stringify({sh:'x'}))}"); g.reload(); g.wait_for_function('window.__sv&&(__sv.ready||__sv.err)', timeout=90000)
    r = g.evaluate("()=>{__sv.V.render=()=>{};const o=[];for(let i=0;i<9;i++){__sv.PICK.sr=0;__sv.title();document.querySelector('#go').click();document.querySelector('#a').click();__sv.step(1/60);const S=__sv.sim;o.push([S.P[__sv.PICK.c].sk,S.o.sd])}return o}"); k = [x[0] for x in r]
    print('○' if all(k[i] not in k[max(0, i - 5):i] for i in range(9)) and len(set(x[1] for x in r)) == 9 else '×', k, e[:2]); b.close()
