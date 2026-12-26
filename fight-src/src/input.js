/* 操作：クラシック（パンチ3・キック3）と モダン（弱中強＋必殺）。キーとコントローラーは 自由に変えられる */
import{L,R,U,D,P1,P2,P3,SP,TH,IM,PA,AS,K1,K2,K3}from'./sim.js';import{LS}from'./audio.js';
export const SA=SP|P3;
// [ビット, 名前, 1Pキー, 2Pキー, コントローラー(XboxならX=2 Y=3 A=0 B=1 LB=4 RB=5 LT=6 RT=7)]
export const ACT=[[[P1,'弱パンチ','KeyU','Numpad4',2],[P2,'中パンチ','KeyI','Numpad5',3],[P3,'強パンチ','KeyO','Numpad6',5],[K1,'弱キック','KeyJ','Numpad1',0],[K2,'中キック','KeyK','Numpad2',1],[K3,'強キック','KeyL','Numpad3',7],[TH,'投げ','KeyH','Numpad0',11],[IM,'インパクト','KeyP','Numpad7',4],[PA,'パリィ','Semicolon','Numpad8',6]],
 [[P1,'弱攻撃','KeyU','Numpad4',2],[P2,'中攻撃','KeyI','Numpad5',0],[P3,'強攻撃','KeyO','Numpad6',1],[SP,'必殺技','KeyJ','Numpad1',3],[AS,'アシスト','KeyG','NumpadDecimal',7],[SA,'超必殺技','KeyP','NumpadEnter',10],[TH,'投げ','KeyH','Numpad0',6],[IM,'インパクト','KeyK','Numpad2',5],[PA,'パリィ','KeyL','Numpad3',4]]];
const DIR=[{KeyA:L,KeyD:R,KeyW:U,KeyS:D,Space:U},{ArrowLeft:L,ArrowRight:R,ArrowUp:U,ArrowDown:D}];
export const KN=c=>c?c.replace(/^Key|^Digit/,'').replace('NumpadDecimal','テンキー .').replace('NumpadEnter','テンキー Enter').replace('NumpadAdd','テンキー +').replace('Numpad','テンキー ').replace('Semicolon',';（れ）').replace('Comma',',').replace('Period','.').replace('Slash','/').replace('Quote',':').replace('ShiftLeft','左Shift').replace('ShiftRight','右Shift'):'—';
export const BN=b=>b==null?'—':['A／×','B／○','X／□','Y／△','LB／L1','RB／R1','LT／L2','RT／R2','SELECT','START','左スティック押し','右スティック押し'][b]||'ボタン'+b;
let ov={};try{ov=JSON.parse(LS.get('fg_keys')||'{}')}catch(e){}   // {'種類:番号:欄':値}  欄 2=1Pキー 3=2Pキー 4=コントローラー
export const get=(ty,i,c)=>ov[ty+':'+i+':'+c]??ACT[ty][i][c];
let mp={};const build=()=>{mp={};for(const ty of[0,1])for(const c of[2,3,4]){const m=c<4?{...DIR[c-2]}:{};ACT[ty].forEach((a,i)=>{const k=get(ty,i,c);if(k!=='')m[k]=a[0]});mp[ty+''+c]=m}};build();
export function bind(ty,i,c,v){const old=get(ty,i,c);ACT[ty].forEach((a,j)=>{if(j!==i&&get(ty,j,c)===v)ov[ty+':'+j+':'+c]=old});ov[ty+':'+i+':'+c]=v;LS.set('fg_keys',JSON.stringify(ov));build()}
export function resetKeys(ty){for(const k in ov)if(k[0]===String(ty))delete ov[k];LS.set('fg_keys',JSON.stringify(ov));build()}
export const reserved=c=>/^(Escape|Digit\d|F\d+)$/.test(c)||!!DIR[0][c]||!!DIR[1][c];
export const keymap=(ty,pl)=>mp[ty+''+(2+pl)];
export const keys={};
export const kb=(ty,pl)=>{const m=keymap(ty,pl);let b=0;for(const k in m)if(keys[k])b|=m[k];if(b&L&&b&R)b&=~(L|R);if(b&U&&b&D)b&=~D;return b};
export const pads=()=>[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected);
export function padDir(p){let b=0;const B=i=>p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0;if(B(14)||x<-.5)b|=L;if(B(15)||x>.5)b|=R;if(B(12)||y<-.55)b|=U;if(B(13)||y>.55)b|=D;return b}
export function padBits(p,ty){let b=padDir(p);const m=mp[ty+'4'];for(const k in m)if(p.buttons[k]?.pressed)b|=m[k];return b}
