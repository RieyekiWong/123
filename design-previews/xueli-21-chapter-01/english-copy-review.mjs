import {parse} from 'acorn';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const base=fileURLToPath(new URL('./',import.meta.url));
const han=s=>typeof s==='string'&&/\p{Script=Han}/u.test(s);
const key=node=>node?.type==='Identifier'?node.name:node?.value;
export function englishLiterals(source){
 const ast=parse(source,{ecmaVersion:'latest',sourceType:'module',locations:true});const list=[];
 function visit(node,parents=[]){
  if(!node||typeof node!=='object')return;
  if(node.type==='Literal'&&typeof node.value==='string'){
   const chain=parents.map(p=>p.node),parent=chain.at(-1);let english=false,zh=null;
   const props=chain.filter(n=>n.type==='Property').map(n=>key(n.key));
   let languageBranch=null;for(let i=0;i<chain.length;i++){const c=chain[i],child=chain[i+1]||node;if(c.type==='ConditionalExpression'&&(/^(?:en|english)$/.test(source.slice(c.test.start,c.test.end))||/lang[^;]*===?\s*['\"]en['\"]/.test(source.slice(c.test.start,c.test.end)))){if(c.consequent===child)languageBranch='en';if(c.alternate===child)languageBranch='zh';}}
   const variables=chain.filter(n=>n.type==='VariableDeclarator').map(n=>n.id.name||'');
   const excluded=languageBranch==='zh'||props.includes('zh')||props.some(k=>['searchTerms','searchCodes','subjectAliases','marks','alternatives','aliases','keywords'].includes(k))||variables.some(v=>/SEARCH_RULES|ANSWER_ALIASES/.test(v));
   if(!excluded&&(props.includes('en')||languageBranch==='en'))english=true;
   const call=parent?.type==='CallExpression'?parent:null;
   if(!excluded&&call){const i=call.arguments.indexOf(node);if(((i===1&&['t','text','label','localLabel'].includes(call.callee.name))||(i===2&&call.callee.name==='option'))&&han(call.arguments[i-1]?.value)){english=true;zh=call.arguments[i-1].value;}}
   if(!excluded&&parent?.type==='ArrayExpression'){
    const i=parent.elements.indexOf(node);
    if(((i===1&&parent.elements.length===2)||(i===2&&parent.elements.length===3))&&han(parent.elements[i-1]?.value)){english=true;zh=parent.elements[i-1].value;}
   }
   if(!excluded&&parent?.type==='ConditionalExpression'&&parent.consequent===node&&/lang[^;]*===?\s*['"]en['"]/.test(source.slice(parent.test.start,parent.test.end)))english=true;
   if(english)list.push({value:node.value,start:node.start,end:node.end,line:node.loc.start.line,props,zh});
  }
  for(const [k,v]of Object.entries(node)){
   if(['start','end','loc','raw'].includes(k))continue;
   if(Array.isArray(v)){for(const n of v)if(n?.type)visit(n,[...parents,{node,key:k}]);}
   else if(v?.type)visit(v,[...parents,{node,key:k}]);
  }
 }
 visit(ast);return list;
}

const plan=JSON.parse(fs.readFileSync(new URL('handoff/english-review/approved-changes.json',import.meta.url),'utf8'));
export const ENGLISH_REVIEW_PLAN=plan;
export function reviseEnglish(source){
 let cursor=0;const parts=[];
 for(const literal of englishLiterals(source)){
  const next=plan.replacements[literal.value];if(next===undefined||next===literal.value)continue;
  parts.push(source.slice(cursor,literal.start),JSON.stringify(next));cursor=literal.end;
 }
 parts.push(source.slice(cursor));let result=parts.join('');
 // Preserve the former display spelling in existing optional alias arrays.
 // Option IDs, accepted answers and public search aliases stay untouched.
 for(const [before,after]of plan.choiceAliasEdits)result=result.replaceAll(before,after);
 return result;
}
export function withoutEnglish(source){
 let cursor=0;const parts=[];
 for(const literal of englishLiterals(source)){
  parts.push(source.slice(cursor,literal.start),'"<english>"');cursor=literal.end;
 }
 parts.push(source.slice(cursor));return parts.join('');
}
export function readPreviewRuntime(file){
 const html=fs.readFileSync(file,'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
 if(!script)throw Error('Preview runtime missing');
 const start=script.indexOf('globalThis.XueliAssets=')+'globalThis.XueliAssets='.length,end=script.indexOf(';\n',start),assets=JSON.parse(script.slice(start,end));
 const ast=parse(script,{ecmaVersion:'latest'});
 const outer=ast.body.findLast(n=>n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression.callee.type==='ArrowFunctionExpression'&&n.expression.callee.body.body?.some(s=>s.type==='VariableDeclaration'&&s.declarations.some(d=>/^xueliModule\d+$/.test(d.id.name))));
 const declarations=[];
 for(const node of outer.expression.callee.body.body){
  if(node.type!=='VariableDeclaration'||!/^xueliModule\d+$/.test(node.declarations[0].id.name))continue;
  declarations.push(node);const ret=node.declarations[0].init?.callee?.body?.body?.at(-1),fields=ret?.argument?.properties?.map(p=>p.key.name)||[];
  if(fields.includes('SAVE_KEY')&&fields.includes('hydrate'))break;
 }
 const context=vm.createContext({URL});
 vm.runInContext(declarations.map(n=>script.slice(n.start,n.end)).join('\n')+'\nglobalThis.modules={'+declarations.map(n=>n.declarations[0].id.name).join(',')+'};',context);
 const modules=Object.values(context.modules),data=modules.find(m=>m.DOCUMENTS&&m.BY_ID),model=modules.find(m=>m.SAVE_KEY&&m.hydrate);
 return {html,script,assets,modules,data,model,documents:data.DOCUMENTS};
}
export function withoutEnglishData(value){
 if(Array.isArray(value))return value.map(withoutEnglishData);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([key])=>key!=='en').map(([key,v])=>[key,withoutEnglishData(v)]));
 return value;
}
export const reviewHash=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');

// This is a review/maintenance command only. It is not imported by the game.
// Apply an explicit approved list to existing files; do not rebuild an older
// source tree over the newer, already published Chapter Seven runtime.
if(process.argv[1]===fileURLToPath(import.meta.url)&&process.argv.includes('--apply')){
 for(const name of plan.sourceFiles){const file=path.join(base,name),before=fs.readFileSync(file,'utf8');fs.writeFileSync(file,reviseEnglish(before));}
 for(const name of plan.previewEntries){
  const file=path.join(base,'../xueli-pc-playtest',name),html=fs.readFileSync(file,'utf8'),match=html.match(/<script>([\s\S]*?)<\/script>/),script=reviseEnglish(match[1]);
  const result=(html.slice(0,match.index+8)+script+html.slice(match.index+8+match[1].length)).replace(/script-src 'sha256-[^']+'/,()=>`script-src 'sha256-${createHash('sha256').update(script).digest('base64')}'`);
  fs.writeFileSync(file,result);
 }
}
