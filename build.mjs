import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const compiler = process.env.ESBUILD_BINARY_PATH || 'TEMP/tools/bundler/package/esbuild.exe';
const f = p => fs.readFileSync(p,'utf8');
let bundle;
if(fs.existsSync(compiler)){
  bundle = execFileSync(compiler, ['src/main.js','--bundle','--format=iife','--target=es2020','--minify','--charset=utf8','--legal-comments=none','--loader:.mp3=dataurl'], {maxBuffer:32000000}).toString();
}else{
  const esbuild = await import('esbuild');
  const out = await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',target:'es2020',minify:true,charset:'utf8',legalComments:'none',loader:{'.mp3':'dataurl'}});
  bundle=out.outputFiles[0].text;
}
// Normalize trailing spaces in the bundled WebGL shader sources.
bundle=bundle.replace(/[ \t]+$/gm,'');
const doc=f('src/shell.html').replace('<!-- LICENSE -->', ()=>'<!--\n'+f('vendor/three.LICENSE.txt')+'\n-->')
  .replace('/*@STYLES*/',()=>f('src/style.css'))
  .replace('/*@SCRIPT*/',()=>bundle.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('index.html',doc);
console.log((Buffer.byteLength(doc)/1048576).toFixed(2)+' MiB');
