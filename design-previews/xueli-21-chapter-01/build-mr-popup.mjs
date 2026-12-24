// Build a separate shareable full game. Leave all existing entry points untouched.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const base=fileURLToPath(new URL('.',import.meta.url));
const target=path.resolve(process.argv[2]||path.join(base,'../xueli-pc-playtest/mr-popup.html'));
if(path.basename(target)!=='mr-popup.html')throw Error('Use a separate mr-popup.html');
execFileSync(process.execPath,[path.join(base,'build-playtest.mjs'),target],{stdio:'inherit'});
let html=readFileSync(target,'utf8');
const keys={'stillwater-xueli-sample:v1':'game','stillwater-xueli-chat:v1':'chat','stillwater-xueli-guide:v1':'guide','snowley-music:v1':'music'};
const prefix='snowley-mr-popup:v1:';
const match=html.match(/<script>([\s\S]*?)<\/script>/);
let runtime=match[1];
for(const [from,to] of Object.entries(keys))runtime=runtime.replaceAll(from,prefix+to);
// Copy once in the same origin. Restarting this edition must not import again.
function seed(keys,prefix){
 try{
  if(localStorage.getItem(prefix+'initialized'))return;
  for(const [from,to] of Object.entries(keys)){
   const raw=localStorage.getItem(from);
   if(raw!==null&&localStorage.getItem(prefix+to)===null)localStorage.setItem(prefix+to,raw);
  }
  localStorage.setItem(prefix+'initialized','1');
 }catch{}
}
runtime='"use strict";\n('+seed.toString()+')('+JSON.stringify(keys)+','+JSON.stringify(prefix)+');\n'+runtime;
html=html.slice(0,match.index+8)+runtime+html.slice(match.index+8+match[1].length);
html=html.replace(/script-src 'sha256-[^']+'/,()=> "script-src 'sha256-"+createHash('sha256').update(runtime).digest('base64')+"'")
 .replace('<html lang="zh-Hans">','<html lang="zh-Hans" data-mr-transitions>')
 .replace('property="og:title" content="雪梨镇"','property="og:title" content="雪梨镇 · 弹窗先生试玩版"')
 .replace('property="og:description" content="雪梨镇"','property="og:description" content="附近有五个人想认识您！打开旧电脑，开始八章调查。"');
writeFileSync(target,html);
console.log(createHash('sha256').update(html).digest('hex'));
