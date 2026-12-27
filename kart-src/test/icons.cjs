// node icons.cjs  → kart/ic.webp・ic.json
const{chromium}=require('playwright'),fs=require('fs'),cp=require('child_process');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>/rror/.test(m.text())&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8795/kart-ic.html');await p.waitForFunction(()=>window.IC);await p.waitForTimeout(500);const D='/tmp/ic';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D);const save=(n,u)=>fs.writeFileSync(D+'/'+n+'.png',Buffer.from(u.split(',')[1],'base64'));
for(const n of['dash','ball','homing','trap','star','thunder','bomb','missile','coin','rocket'])save(n,await p.evaluate(n=>IC.item(n),n));for(const i of JSON.parse(process.argv[2]||'[0,1,2,3]')){save('c_'+await p.evaluate(i=>IC.id(i),i),await p.evaluate(i=>IC.char(i,1),i));}await b.close();
cp.execSync(`python3 -c "
from PIL import Image;import glob,json,os
F=sorted(glob.glob('/tmp/ic/*.png'));S=192;W=6;A=Image.new('RGBA',(S*W,S*((len(F)+W-1)//W)));m={}
for i,f in enumerate(F): A.paste(Image.open(f).resize((S,S),3),(i%W*S,i//W*S));m[os.path.basename(f)[:-4]]=[i%W*S,i//W*S,S]
A.save('${__dirname}/../../kart/ic.webp',quality=88);json.dump(m,open('${__dirname}/../../kart/ic.json','w'))
B=Image.new('RGB',A.size,(60,110,170));B.paste(A,(0,0),A);B.save('/tmp/ic/all.jpg')"`);})();
