// 部品。ふつうの canvas なら その場で描く。焼きつけ役・ゲームの記録役（g.part を持つ）には 名前を わたす
export function pt(g,name,fn,o){if(g.part)g.part(name,fn,o);else fn(g)}
// 変換だけを覚える 記録役。ゲームでは これで 部品の並びを 得る
export class Rec{constructor(cb){this.m=[1,0,0,1,0,0];this.st=[];this.a=1;this.cb=cb;this.gl=0;this.tint=null}
 save(){this.st.push([this.m.slice(),this.a,this.gl,this.tint])}restore(){[this.m,this.a,this.gl,this.tint]=this.st.pop()}
 translate(x,y){const m=this.m;m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y}rotate(r){const c=Math.cos(r),s=Math.sin(r),m=this.m;const[a,b,d,e]=m;m[0]=a*c+d*s;m[1]=b*c+e*s;m[2]=d*c-a*s;m[3]=e*c-b*s}scale(x,y){const m=this.m;m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y}
 part(n,f,o){this.cb(n,f,this.m,this.a,o||{},this)}}
