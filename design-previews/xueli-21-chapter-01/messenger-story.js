/* Authored opening for the isolated chapter. Uses the existing messenger model;
   neither the production chat save nor the investigation answers are imported. */
(() => {
  const D = globalThis.StillwaterChatData;
  const messages = {}, batches = {};
  const lines = (id, room, copy) => {
    const keys = copy.map(([zh, en], i) => {
      const key = `${id}.${i}`;
      messages[key] = { person: room, room, text: [zh, en] };
      return key;
    });
    batches[id] = { room, keys };
    return keys;
  };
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
  lines('xueli.accepted', 'wcr_new', [
    ['你好。', 'Hello.'],
    ['你应该已经连上那台旧电脑了吧？', 'I assume you\'ve connected to the old computer by now.'],
    ['我知道你一直在找你的那位“好朋友”。', 'I know you\'ve been searching for that “good friend” of yours.'],
    ['电脑里有些东西，或许能帮你找到他。先看看本地留下的文件，再把里面提到的人名、地点拿去查一查。', 'There may be something on that computer that can help you find him. Start with the files left behind. Look into the names and places you find.'],
    ['不过，在告诉你更多事情之前，我得先确认一件事。', 'But before I tell you anything else, I need to know one thing.'],
    ['你到底有没有能力查清这些东西。', 'Can you really get to the bottom of this?'],
    ['先打开那台电脑，找到「调查笔记」。', 'Go to the old computer and open “Investigation Notes.”'],
    ['完成里面的第一道问题。', 'Answer the first question.'],
    ['如果你能找到正确答案，我会再给你一些线索。', 'Get it right, and I\'ll give you another lead.'],
    ['还有一件事。', 'One more thing.'],
    ['不要把我们的对话告诉任何人。', 'Don\'t tell anyone about this conversation.'],
    ['尤其不要让别人知道我的存在。', 'Especially not about me.'],
    ['去吧。查到什么以后再来找我。', 'Go on. Come back when you\'ve found something.'],
  ]);
  lines('xueli.appointment-confirmed', 'gg', [
    ['所以他原本约了10月16日下午三点去青鸟照相馆，看那张合影。我们先记这个吧，至于他有没有去，现在还说不准。', 'So he\'d planned to meet someone at Bluebird Photo at 3 p.m. on October 16 to look at that group photo. Let\'s write that down. We still don\'t know if he actually showed up.'],
  ]);
  lines('xueli.local-file', 'wcr_new', [
    ['入门调查已经核对过了。接下来，去旧电脑的“我的文档”里看看未整理的文件。', 'That first part checks out. Now take a look in “My Documents” on the old computer. Check the unsorted files.'],
  ]);
  lines('xueli.chapter-02', 'wcr_new', [
    ['先把已经查到的记下来。后面发现的新资料，也可以补回之前的笔记。', 'Write down what you\'ve found so far. If you find anything new, you can always go back and update your notes.'],
    ['你之前查过静水旅馆吧？', 'You looked up Stillwater Hotel before, right?'],
    ['现在，再搜一次它的名字。', 'Try searching for its name again.'],
  ]);
  lines('xueli.nora-blog', 'wcr_new', [
    ['有没有发现你一直在看新闻', 'Ever notice how you\'ve been reading nothing but news articles?'],
    ['但其实不是所有人都喜欢让事情出现在报纸上', 'Not everybody wants their story in the papers.'],
    ['http://laowang.blog.test/', 'http://laowang.blog.test/'],
    ['这里面有些东西，你应该会感兴趣', 'There\'s something here you might find interesting.'],
  ]);
  lines('xueli.chapter-03', 'wcr_new', [
    ['先把已经查到的记下来。', 'Write down what you\'ve found so far.'],
  ]);
  // Sent only after the first Annie answer is formally verified.
  lines('xueli.annie-01', 'wcr_new', [
    ['看来你确实找到了一点东西。', 'Looks like you actually found something.'],
    ['不过这只是开始。', 'But you\'re just getting started.'],
    ['你看到的那些新闻，可能比你想象中更有用。', 'Those news reports might be more useful than you realize.'],
    ['接下来，我建议你去看看1996年的招聘广告。', 'Take a look at the job ad from 1996.'],
    ['还有2007年发生在河湾社区中心的那件事。', 'And what happened at Riverbend Community Center in 2007.'],
    ['找出它们之间的联系。', 'See if you can connect the dots.'],
  ]);
  D.people.wcr_new = { name: ['？？？', '？？？'] };
  D.sideChats.wcr_new = { name: ['？？？', '？？？'], avatar: 'wcr_new', messages: [], kind: 'scripted' };
  globalThis.StillwaterChatPeople.order.unshift('wcr_new');
  globalThis.StillwaterChatPhotos.push({ id: 'wcr_new', file: 'assets/emblem.svg', source: 'assets/emblem.svg', author: '404 Studio', license: 'Existing project artwork', license_url: 'assets/emblem.svg' });
  globalThis.StillwaterStoryData = { messages, batches };
  globalThis.StillwaterChatStory = { entry: key => messages[key] || null, reply: () => null };
  globalThis.StillwaterChatOpeningView = { visible: () => true, invitation: () => {}, profile: () => '' };
  globalThis.StillwaterChatOpening = {
    active: () => true,
    initialize(s) {
      s.messages = [{ id: 'm1', kind: 'story', key: opening[0], conversation: 'gg', at: s.messages[0].at }];
      s.ui.conversation = 'gg';
      s.story.opening = { edition: 'snowley-remote-v1', elapsed: 0, queue: [], remaining: 650 };
      return s;
    },
    hydrate(s, raw) {
      const elapsed = raw.story?.opening?.elapsed;
      const rawQueue = raw.story?.opening?.queue;
      const queue = [...new Set((Array.isArray(rawQueue) ? rawQueue : []).filter(id => batches[id]?.room === 'wcr_new' && !s.story.delivered.includes(id)))];
      if (s.story.request === 'accepted' && !s.story.delivered.includes('xueli.accepted') && !queue.includes('xueli.accepted')) queue.unshift('xueli.accepted');
      const remaining = raw.story?.opening?.remaining;
      s.story.opening = { edition: 'snowley-remote-v1', elapsed: Number.isFinite(elapsed) ? Math.max(0, Math.min(elapsed, raw.story?.opening?.edition === 'snowley-remote-v1' ? 86400000 : Math.max(0,s.messages.filter(m=>opening.includes(m.key)).length-1)*1500)) : 0,
        queue, remaining: Number.isFinite(remaining) ? Math.max(0, Math.min(remaining, 3500)) : 650 };
    },
    queueBatch(s, id, batch) {
      if (batch.room !== 'wcr_new') return false;
      const o = s.story.opening;
      if (s.story.request === 'accepted' && !o.queue.includes(id)) {
        if (!o.queue.length) o.remaining = 650;
        o.queue.push(id);
      }
      return true;
    },
    advance(s, dt, { chatActive }, append) {
      const o = s.story.opening;
      let changed = false;
      // Deliver at most one line per tick, including while the old computer is
      // visible. Progress comes from retained message keys, never wall-clock
      // catch-up, so refreshing cannot replay a line or flood the conversation.
      if (s.story.request === 'accepted' && o.queue.length) {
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
})();
