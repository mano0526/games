// 読みこみ漏れさがし：どこにも 宣言の ない 名前を 使っていないか。NetDB は ページの script で 読む（typescript で 調べる）。 node test/imp.mjs typescriptのある node_modules
import {createRequire} from 'module';import path from 'path';import fs from 'fs';
const D=path.resolve(import.meta.dirname,'../web'),ts=createRequire(path.resolve(process.argv[2])+'/x.js')('typescript');
const F=fs.readdirSync(D).filter(f=>f.endsWith('.js')).map(f=>path.join(D,f));
const P=ts.createProgram(F,{allowJs:true,checkJs:true,noEmit:true,noResolve:true,target:99,module:99,lib:['lib.esnext.d.ts','lib.dom.d.ts','lib.dom.iterable.d.ts'],strict:false,types:[]});
let n=0;for(const d of P.getSemanticDiagnostics())if([2304,2552,2662,2663,18004].includes(d.code)&&d.file&&!/'NetDB'/.test(ts.flattenDiagnosticMessageText(d.messageText,' '))){n++;const q=d.file.getLineAndCharacterOfPosition(d.start);console.log(path.basename(d.file.fileName)+':'+(q.line+1),ts.flattenDiagnosticMessageText(d.messageText,' '))}
console.log(n?'× 漏れ '+n:'○ 読みこみ漏れ なし');process.exit(n?1:0);
