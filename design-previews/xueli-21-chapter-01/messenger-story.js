/* Authored opening for the isolated chapter. Uses the existing messenger model;
   neither the production chat save nor the investigation answers are imported. */
(() => {
  const D = globalThis.StillwaterChatData;
  const messages = {}, batches = {},paragraphBatches=[],attachmentBatches=[];
  const lines = (id, room, copy) => {
    const separate=room==='wcr_new'&&copy.some(pair=>pair.some(text=>/[\r\n]/.test(text)));
    const paragraphs=separate?copy.flatMap(([zh,en])=>{
      const z=zh.split(/\r?\n+/).filter(Boolean),e=en.split(/\r?\n+/).filter(Boolean);
      if(z.length!==e.length)throw new Error(`Mismatched dialogue paragraphs: ${id}`);
      return z.map((text,index)=>[text,e[index]]);
    }):copy;
    if(separate)paragraphBatches.push(id);
    const keys = paragraphs.map(([zh, en], i) => {
      const key = `${id}.${i}`;
      messages[key] = { person: room, room, text: [zh, en] };
      return key;
    });
    batches[id] = { room, keys };
    return keys;
  };
  const attachmentBatch=(id,copy)=>{
    const keys=lines(id,'wcr_new',[copy]);messages[keys[0]].kind='attachment';attachmentBatches.push(id);
  };
  function restoreMessagePresentation(s,raw){
    if(raw.story?.opening?.presentation===2)return;
    const known=new Set(s.messages.map(m=>m.key));
    // Preserve the old first message ID, history order, drafts, unread counts and
    // delivery flags; expanding existing history must not produce new arrivals.
    for(const id of paragraphBatches){
      if(!s.story.delivered.includes(id))continue;
      const index=s.messages.findIndex(m=>m.kind==='story'&&m.key===`${id}.0`);if(index<0)continue;
      const original=s.messages[index],extra=[];
      for(const key of batches[id].keys.slice(1))if(!known.has(key)){extra.push({...original,id:'m'+(++s.counter),key});known.add(key);}
      s.messages.splice(index+1,0,...extra);
    }
    // Earlier versions stored empty attachment batches without a timeline item.
    // Anchor these between their neighbouring delivered batches rather than
    // collecting all earned attachments at the bottom of the conversation.
    for(const id of attachmentBatches){
      const key=batches[id].keys[0],position=s.story.delivered.indexOf(id);if(position<0||known.has(key))continue;
      let index=-1;
      for(let i=position-1;i>=0&&index<0;i--)index=s.messages.findLastIndex(m=>m.kind==='story'&&batches[s.story.delivered[i]]?.keys.includes(m.key));
      if(index<0)index=s.messages.length-1;
      const at=s.messages[index]?.at??s.messages[0].at;
      s.messages.splice(index+1,0,{id:'m'+(++s.counter),kind:'story',key,conversation:'wcr_new',at});known.add(key);
    }
  }
  const opening = lines('xueli.opening', 'gg', [
    ['在吗？', 'Hey, you around?'],
    ['我在闲鱼买的那台旧电脑到了。', 'That old PC I bought on Xianyu finally arrived.'],
    ['雪梨镇寄来的，现在放在我家。', 'It came from Snowley. It\'s at my place now.'],
    ['大概是08年前后的型号，不过硬盘后来换过，里面还有2023年的文件。', 'Looks like a model from around 2008, though someone replaced the hard drive. There are files on it from 2023.'],
    ['我把那台电脑开起来了。', 'I got it running.'],
    ['里面东西还挺多的，好像还有楚人以前存的资料。', 'There\'s a ton of stuff on it. I think some of it might be Churen\'s old files.'],
    ['不过我也不敢确定是不是他的。', 'Not totally sure they\'re his, though.'],
    ['我弄了个远程连接，你自己进去看看吧。', 'I set up remote access. Go have a look yourself.'],
    ['对了，里面的文件我没动，别给我全删了啊。', 'Oh, and I haven\'t touched any of the files. Don\'t go deleting everything, okay?'],
  ]);
  batches['xueli.remote-ready'] = {room:'gg',keys:[]};
  lines('xueli.chapter-01-eye','wcr_new',[
    ['对了','Oh, right'],
    ['差点忘记告诉你一件事','I almost forgot to tell you something'],
    ['如果你查着查着不知道该找什么了',"If you get stuck and don't know what to look for next"],
    ['可以点一下屏幕右上角的小眼睛','You can click the little eye in the top right corner'],
    ['它会给你一点提示哦',"It'll give you a little hint"],
    ['小眼睛小眼睛','Little eye, little eye'],
    ['一闪闪亮晶晶','Twinkle, twinkle, shining bright'],
  ]);
  lines('xueli.accepted', 'wcr_new', [
    ['你好', 'Hello'],
    ['我想你已经连上那台旧电脑了吧？', 'I suppose you\'ve connected to that old computer by now?'],
    ['我知道你一直在找你的那位“好朋友”', 'I know you\'ve been looking for that "good friend" of yours'],
    ['电脑里有些东西，或许能帮你找到他', 'There might be something on that computer that can help you find him'],
    ['我建议先看看本地留下的文件，再把里面提到的人名、地点拿去查一查', 'I\'d start with the files saved on it, then look up the names and places they mention'],
    ['不过，在告诉你更多事情之前，我得先确认一件事', 'But before I tell you more, I need to make sure of one thing'],
    ['你到底有没有能力查清这些东西', 'Can you actually get to the bottom of all this'],
    ['先打开那台电脑，找到「调查笔记」', 'First, open that computer and find “Casebook”'],
    ['完成里面的几个小问题', 'Answer a few of the little questions in there'],
    ['如果你能找到正确答案，我会再给你一些线索', 'If you find the right answers, I\'ll give you more clues'],
    ['还有一件事', 'One more thing'],
    ['不要把我们的对话告诉任何人', 'Don\'t tell anyone about our conversation'],
    ['尤其不要让别人知道我的存在', 'Especially don\'t let anyone know I exist'],
    ['去吧 查到什么以后再来找我', 'Go on, come back when you\'ve found something'],
    ['去查看旧电脑吧', 'Go take a look at the old computer.'],
  ]);
  lines('xueli.appointment-confirmed', 'gg', [
    ['所以他原本约了10月16日下午三点去青鸟照相馆，看那张合影。我们先记这个吧，至于他有没有去，现在还说不准。', 'So he\'d planned to meet someone at Bluebird Photo at 3 p.m. on October 16 to look at that group photo. Let\'s write that down. We still don\'t know if he actually showed up.'],
  ]);
  // A warmer, more conversational voice than the guarded opening.
  lines('xueli.local-file', 'wcr_new', [
    ['哎，第一题过了哦！不错的， 挺好！', 'Hey, you passed the first question! Not bad, really nice!'],
    ['打开「文件」，进入「我的文档」里的「未整理」，看看里面有什么吧！', 'Open Files, then go to My Documents → Unsorted. See what you can find there!'],
  ]);
  // More reflective, speaking as though a half-remembered detail has resurfaced.
  lines('xueli.chapter-02', 'wcr_new', [
    ['你还记得刚开始查静水旅馆的时候吗？', 'Do you remember when you first started looking into Stillwater Hotel?'],
    ['那时候我们是不是只看到了几篇旧报道', 'Didn\'t we only find a few old news reports back then'],
    ['现在再搜一次「静水旅馆」吧', 'Try searching for “Stillwater Hotel” again now'],
  ]);
  // An impatient, lightly sarcastic voice; the lead and exact URL stay intact.
  lines('xueli.nora-blog', 'wcr_new', [
    ['你是不是快把镇上的报纸翻烂了？', 'Have you nearly worn out every newspaper in town?'],
    ['有些事可没登在报纸上', 'Some things never made it into the papers'],
    ['http://laowang.blog.test/', 'http://laowang.blog.test/'],
    ['这人屁话真多', 'This guy talks so much crap'],
  ]);
  // Suddenly quiet and protective. Do not explain the conflicting voices yet.
  lines('xueli.chapter-03', 'wcr_new', [
    ['谢谢你，但。。', 'Thank you, but..'],
    ['谢谢你', 'Thank you'],
  ]);
  lines('xueli.chapter-04-homicide','wcr_new',[
    ['前四项调查已完成。还有一项需要确认。','The first four items have been reviewed. There is one more thing to confirm.'],
    ['请继续调查保罗·米勒的命案。','Please continue investigating Paul Miller’s homicide.'],
  ]);
  lines('xueli.chapter-04-company','wcr_new',[
    ['你还记得之前查过的那家公司吗\n\n好像是......湖区设施管理公司\n\n我觉得你可能会找到点新东西','Do you remember that company you looked into before\n\nI think it was...... the Lake District Facilities Management Company\n\nI think you might find something new'],
  ]);
  lines('xueli.chapter-05','wcr_new',[
    ['找到你了，我需要你的帮.....\n\n我这里有一篇新闻\n\n你先看看\n\n看完以后，把它放进「我的文档」里的「未结案件」文件夹\n\n别删掉\n\n我们之后还会用到它','Found you, I need your hel.....\n\nI have a news article here\n\nHave a look first\n\nAfter you read it, put it in the “Unresolved cases” folder in “My Documents”\n\nDon’t delete it\n\nWe’ll need it again'],
  ]);
  lines('xueli.chapter-05-work-notice','wcr_new',[["你有没有觉得很奇怪\n\n救我......\n\n怎么每次查到最后都有这个...湖区设施管理公司\n\n之前的公共工程是他们\n\n现在连那辆巴士也是他们的\n\n我翻到了一份旧文件\n\n救救我......\n\n你看看警察局到底在帮谁做事","Do you find it strange\n\nSave me......\n\nHow does it always end with this... Lake District Facilities Management Company\n\nThe public works before were theirs\n\nNow even that bus belongs to them\n\nI found an old document\n\nPlease save me......\n\nHave a look at who the police are really working for"]]);
  attachmentBatch('xueli.chapter-05-terminal',['警局内部终端','Police terminal']);
  lines('xueli.chapter-06-vera-site','wcr_new',[["你找到彼得·哈里斯了", "You found Peter Harris"], ["这个名字怎么这么熟悉", "Why does that name sound so familiar"], ["我记得有人以前也调查过他", "I remember somebody else investigated him before"], ["好像是一个记者", "I think it was a reporter"], ["维拉·陈", "Vera Chen"], ["她有一个私人网站，里面可能还留着当年的调查笔记", "She has a personal website. Her investigation notes from back then might still be there"], ["http://vera-chen.home.test/", "http://vera-chen.home.test/"], ["我只记得网址，密码却怎么也想不起来了", "I only remember the address. I just can't remember the password"], ["我的密码究竟是什么呢......", "What on earth is my password......"]]);
  attachmentBatch('xueli.chapter-06-opening',['邮件附件','Email attachments']);
  attachmentBatch('xueli.chapter-06-vera-draft',['邮件草稿','Email draft']);
  // Sent only after the first Annie answer is formally verified.
  // Terse and task-focused, unlike the warmer message before it.
  lines('xueli.annie-01', 'wcr_new', [
    ['露西，露西.....先记住这个名字吧', 'Lucy, Lucy..... just remember that name'],
    ['我......', 'I......'],
    ['你去找1996年的招聘广告', 'Go find the job ad from 1996'],
    ['再看2007年河湾社区中心的招聘事件', 'Then look at the recruitment incident at Riverbend Community Center in 2007'],
    ['看看两次招聘有没有什么相同的地方', 'See if the two recruitment drives have anything in common'],
  ]);
  // Author-supplied Chapter Seven panic, one exact line per message.
  lines('xueli.chapter-07-opening','wcr_new',[["等等", "Wait"], ["你刚刚查到了谁？", "Who did you just find?"], ["斯蒂芬......迪伦？", "Stephen...... Dylan?"], ["不可能", "Impossible"], ["他怎么还在这里", "How is he still here"], ["不不不不不不不", "No no no no no no no"], ["你听我说", "Listen to me"], ["千万别让他知道你在调查这些东西", "Whatever you do, don’t let him know you’re investigating any of this"], ["我不想再被他找到", "I don’t want him to find me again"]]);
  lines('xueli.chapter-07-countdown','gg',[["奇怪，怎么电脑开始出现倒计时了？", "That’s strange. Why has a countdown appeared on the computer?"]]);
  const reconnectCopy=globalThis.SnowleyChapterEightCopy?.reconnect;
  lines('xueli.chapter-08-reconnect','wcr_new',(reconnectCopy?.zh||[]).map((text,index)=>[text,reconnectCopy.en?.[index]||text]));
  for(const [name,property]of [['tutorial','tutorial'],['praise','praise'],['true','trueEnding'],['bad2','badEnding']]){
    const copy=globalThis.SnowleyChapterEightCopy?.[property];
    lines(`xueli.chapter-08-${name}`,'wcr_new',(copy?.zh||[]).map((text,index)=>[text,copy.en?.[index]||text]));
  }
  D.people.wcr_new = { name: ['？？？', '？？？'] };
  D.sideChats.wcr_new = { name: ['？？？', '？？？'], avatar: 'wcr_new', messages: [], kind: 'scripted' };
  globalThis.StillwaterChatPeople.order.unshift('wcr_new');
  globalThis.StillwaterChatPhotos.push({ id: 'wcr_new', file: 'assets/emblem.svg', source: 'assets/emblem.svg', author: '404 Studio', license: 'Existing project artwork', license_url: 'assets/emblem.svg' });
  globalThis.StillwaterStoryData = { messages, batches,paragraphBatches,attachmentBatches };
  globalThis.StillwaterChatStory = { entry: key => messages[key] || null, reply: () => null };
  globalThis.StillwaterChatOpeningView = { visible: () => true, invitation: () => {}, profile: () => '' };
  globalThis.StillwaterChatOpening = {
    active: () => true,
    initialize(s) {
      s.messages = [{ id: 'm1', kind: 'story', key: opening[0], conversation: 'gg', at: s.messages[0].at }];
      s.ui.conversation = 'gg';
      s.story.opening = { edition: 'snowley-remote-v1', presentation:2,elapsed: 0, queue: [], remaining: 650 };
      return s;
    },
    hydrate(s, raw) {
      const elapsed = raw.story?.opening?.elapsed;
      const rawQueue = raw.story?.opening?.queue;
      const queue = [...new Set((Array.isArray(rawQueue) ? rawQueue : []).filter(id => batches[id]?.room === 'wcr_new' && !s.story.delivered.includes(id)))];
      if (s.story.request === 'accepted' && !s.story.delivered.includes('xueli.accepted') && !queue.includes('xueli.accepted')) queue.unshift('xueli.accepted');
      const remaining = raw.story?.opening?.remaining;
      s.story.opening = { edition: 'snowley-remote-v1', presentation:2,elapsed: Number.isFinite(elapsed) ? Math.max(0, Math.min(elapsed, raw.story?.opening?.edition === 'snowley-remote-v1' ? 86400000 : Math.max(0,s.messages.filter(m=>opening.includes(m.key)).length-1)*1500)) : 0,
        queue, remaining: Number.isFinite(remaining) ? Math.max(0, Math.min(remaining, 3500)) : 650 };
      restoreMessagePresentation(s,raw);
      // Older saves may have finished the previous seven-line version. Keep
      // every received message key and deliver only the newly added tail.
      const id='xueli.chapter-08-reconnect',batch=batches[id];
      if(batch.keys.length&&s.story.delivered.includes(id)&&batch.keys.some(key=>!s.messages.some(message=>message.key===key))){
        s.story.delivered=s.story.delivered.filter(value=>value!==id);
        if(!s.story.opening.queue.includes(id))s.story.opening.queue.unshift(id);
        s.story.opening.remaining=650;
      }
    },
    queueBatch(s, id, batch) {
      if (batch.room !== 'wcr_new') return false;
      const o = s.story.opening;
      if ((s.story.request === 'accepted'||id==='xueli.chapter-07-opening'||id.startsWith('xueli.chapter-08-')) && !o.queue.includes(id)) {
        if (!o.queue.length) o.remaining = 650;
        if(id==='xueli.chapter-07-opening'||id.startsWith('xueli.chapter-08-'))o.queue.unshift(id);else o.queue.push(id);
      }
      return true;
    },
    advance(s, dt, { chatActive }, append) {
      const o = s.story.opening;
      let changed = false;
      // Deliver at most one line per tick, including while the old computer is
      // visible. Progress comes from retained message keys, never wall-clock
      // catch-up, so refreshing cannot replay a line or flood the conversation.
      if ((s.story.request === 'accepted'||o.queue[0]==='xueli.chapter-07-opening'||o.queue[0]?.startsWith('xueli.chapter-08-')) && o.queue.length && !globalThis.SnowleyChapterSevenChatOffline?.() && (globalThis.SnowleyChapterEightChatBatchAllowed?.(o.queue[0])??true)) {
        const id = o.queue[0], batch = batches[id];
        const key = batch.keys.find(key => !s.messages.some(m => m.key === key));
        o.remaining = Math.max(0, o.remaining - dt);
        if (!key) {
          if (!s.story.delivered.includes(id)) s.story.delivered.push(id);
          o.queue.shift(); o.remaining = 1800; changed = true;
        } else if (o.remaining === 0) {
          append(s, { kind: 'story', key, conversation: batch.room }); changed = true;
          o.remaining = Math.min(3500, 1400 + messages[key].text[0].length * 40);
          if (key === batch.keys.at(-1)) {
            s.story.delivered.push(id); o.queue.shift();
          }
        }
      }
      if (!chatActive) return changed;
      o.elapsed += dt;
      const next = opening.findIndex(key=>!s.messages.some(m=>m.key===key));
      if(next >= 0 && o.elapsed >= next * 1500) {
        append(s,{kind:'story',key:opening[next],conversation:'gg'}); changed=true;
      }
      if(opening.every(key=>s.messages.some(m=>m.key===key)) && !s.story.delivered.includes('xueli.remote-ready')) {s.story.delivered.push('xueli.remote-ready');changed=true;}
      if(o.elapsed >= 14500 && s.story.delivered.includes('xueli.remote-ready') && s.story.request === 'none') {s.story.request='pending';changed=true;}
      return changed;
    },
    batchId: (_s, id) => id,
    sideMessages: (_s, room) => D.sideChats[room]?.messages || [],
  };
  // Ordinary contacts wait during authored scenes. Keep their queued replies
  // and remaining delays intact; plot messages continue through the same model.
  const M=globalThis.StillwaterChatModel;
  if(!M)return;
  const advanceChat=M.advance,checkIn=M.checkIn;
  const socialPaused=record=>!!globalThis.SnowleyStoryFocus?.()||
    !!record.story.opening?.queue.length||!record.story.delivered.includes('xueli.remote-ready');
  M.advance=(record,ms,options)=>{
    if(!socialPaused(record))return advanceChat(record,ms,options);
    const pending=record.pending;
    record.pending=pending.filter(reply=>reply.kind!=='social');
    try{return advanceChat(record,ms,{...options,proactive:false});}
    finally{
      const remaining=record.pending;
      record.pending=pending.filter(reply=>reply.kind==='social'||remaining.includes(reply))
        .concat(remaining.filter(reply=>!pending.includes(reply)));
    }
  };
  M.checkIn=(record,...args)=>socialPaused(record)?null:checkIn(record,...args);
})();
