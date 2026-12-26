// '…' や "…" の 中に ${ } が ある所（`…` に し忘れて、式が そのまま 画面に 出る）を さがす。 node test/tpl.mjs typescriptのある node_modules
import {createRequire} from 'module';import fs from 'fs';const ts=createRequire(process.argv[2]+'/x.js')('typescript');let n=0;
for(const f of fs.readdirSync('web').filter(f=>f.endsWith('.js'))){const s=ts.createSourceFile(f,fs.readFileSync('web/'+f,'utf8'),ts.ScriptTarget.Latest,true);(function v(x){if(ts.isStringLiteral(x)&&x.text.includes('${')){n++;console.log(f+':'+(s.getLineAndCharacterOfPosition(x.pos).line+1),x.text.slice(0,120))}ts.forEachChild(x,v)})(s)}
console.log(n?'× '+n:'○');process.exit(n?1:0)
