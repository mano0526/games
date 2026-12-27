// 端末に のこす物：途中の旅・記録と解放・設定
const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==='object'?v:d}catch{return d}};const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const SET={all:.8,bgm:.7,se:.9,vo:1,spd:1,big:0,shake:1,q:'auto',tipd:0,...rd('kg_set',{})};export const saveSet=()=>wr('kg_set',SET);
export const PROF={v:1,runs:0,wins:0,pt:0,un:0,asc:{},best:{},seen:{},tut:{},st:{},...rd('kg_prof',{})};for(const k of['asc','best','seen','tut','st'])if(!PROF[k]||typeof PROF[k]!=='object')PROF[k]={};export const saveProf=()=>wr('kg_prof',PROF);
export const loadRun=()=>rd('kg_run',null);export const saveRun=S=>wr('kg_run',S);export const dropRun=()=>{try{localStorage.removeItem('kg_run')}catch{}};
export const pid=()=>{let p;try{p=sessionStorage.getItem('kg_pid');if(!p){p=Math.random().toString(36).slice(2,10);sessionStorage.setItem('kg_pid',p)}}catch{p=Math.random().toString(36).slice(2,10)}return p};
export const myName=()=>{try{return(localStorage.getItem('gm_name')||'').slice(0,10)}catch{return''}};
