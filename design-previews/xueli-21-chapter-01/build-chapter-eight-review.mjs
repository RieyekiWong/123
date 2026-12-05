// Isolated Chapter Eight review entry. Production save keys and the normal
// first-to-eighth-chapter entry are not changed by this build.
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {chapterEightFixture} from './chapter-eight-fixtures.mjs';
import {CHAPTER_MAIL,chapterVerified} from './chapter-mail.js';
const base=fileURLToPath(new URL('.',import.meta.url));
const full=path.resolve(process.argv[2]||path.join(base,'../xueli-pc-playtest/index.html'));
const out=path.resolve(process.argv[3]||path.join(path.dirname(full),'chapter8.html'));
const html=await readFile(full,'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/);
if(!script)throw Error('Build the full playtest first');
const keys={'stillwater-xueli-sample:v1':'snowley-chapter-eight-review:game:v1','stillwater-xueli-chat:v1':'snowley-chapter-eight-review:chat:v1','stillwater-xueli-guide:v1':'snowley-chapter-eight-review:guide:v1','snowley-music:v1':'snowley-chapter-eight-review:music:v1'};
const state=chapterEightFixture();state.workspace='chat';state.clickSound=true;
for(const id of Object.keys(CHAPTER_MAIL))if(chapterVerified(state,id)&&id!=='chapter-08-entry')state.chapterMail[id]={announced:true,read:true};
const context=vm.createContext({});
for(const file of ['../../site-media.js','../../chat-data.js','../../chat-personas.js','../../chat-protocol.js','../../chat-fallback.js','../../chat-model.js','../../chat-photos.js','chapter-eight-copy.js','messenger-story.js'])vm.runInContext(await readFile(path.join(base,file),'utf8'),context);
const chat=context.StillwaterChatModel.fresh();chat.story.request='accepted';chat.story.delivered=Object.keys(context.StillwaterStoryData.batches).filter(id=>!id.startsWith('xueli.chapter-08-'));chat.story.opening.elapsed=86400000;chat.story.opening.queue=[];chat.elapsed=chat.wallElapsed=2000000;chat.ui.conversation='wcr_new';chat.messages=[];
for(const id of chat.story.delivered)for(const key of context.StillwaterStoryData.batches[id].keys)chat.messages.push({id:'m'+(++chat.counter),kind:'story',key,conversation:context.StillwaterStoryData.messages[key].room,at:Date.parse('2026-12-04T12:00:00Z')});
const seeds={[keys['stillwater-xueli-sample:v1']]:JSON.stringify(state),[keys['stillwater-xueli-chat:v1']]:JSON.stringify(chat)};
const literal=JSON.stringify(seeds).replace(/</g,'\\u003c');
const bootstrap=`// Review checkpoint seeds once. Refresh keeps this independent playthrough.\n(()=>{try{if(!localStorage.getItem(${JSON.stringify(keys['stillwater-xueli-sample:v1'])})){const seeds=${literal};for(const [name,value]of Object.entries(seeds))localStorage.setItem(name,value);}}catch{}})();\n`;
let runtime=script[1];for(const[key,value]of Object.entries(keys))runtime=runtime.replaceAll(key,value);runtime=bootstrap+runtime;
let result=html.slice(0,script.index+8)+runtime+html.slice(script.index+8+script[1].length);
result=result.replace(/script-src 'sha256-[^']+'/,`script-src 'sha256-${createHash('sha256').update(runtime).digest('base64')}'`).replace(/<title>[\s\S]*?<\/title>/,'<title>雪梨镇 第八章专项试玩</title>');
await writeFile(out,result);
console.log(JSON.stringify({file:out,bytes:Buffer.byteLength(result),isolatedSavePrefix:'snowley-chapter-eight-review:',chapterEightReads:state.read.filter(id=>id.startsWith('CH8-')),reconnectPending:true}));
