// Publish only the independently saved Chapter Seven pacing review.
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=fileURLToPath(new URL('.',import.meta.url));
const output=path.resolve(process.argv[2]||path.join(base,'../xueli-pc-playtest/chapter7.html'));
const temporary=await mkdtemp(path.join(tmpdir(),'snowley-ch7-pace-'));
try{
 const full=path.join(temporary,'index.html'),review=path.join(temporary,'chapter7.html');
 execFileSync(process.execPath,[path.join(base,'build-playtest.mjs'),full],{stdio:'pipe'});
 execFileSync(process.execPath,[path.join(base,'build-chapter-seven-eight-review.mjs'),full,review],{stdio:'pipe'});
 let html=await readFile(review,'utf8');const match=html.match(/<script>([\s\S]*?)<\/script>/);
 const prefix='snowley-chapter-seven-pace-playtest:';
 const runtime=match[1].replaceAll('snowley-chapters-seven-eight-playtest:',prefix);
 html=html.slice(0,match.index+8)+runtime+html.slice(match.index+8+match[1].length);
 html=html.replace(/script-src 'sha256-[^']+'/,()=>`script-src 'sha256-${createHash('sha256').update(runtime).digest('base64')}'`);
 await writeFile(output,html);
 console.log(JSON.stringify({file:output,sha256:createHash('sha256').update(html).digest('hex'),savePrefix:prefix,startChapter:7,fullPlaytestChanged:false}));
}finally{await rm(temporary,{recursive:true,force:true});}
