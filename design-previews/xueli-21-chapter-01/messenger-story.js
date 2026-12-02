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
    ['在吗？', 'You there?'],
    ['我在闲鱼买的那台旧电脑到了。', 'The old computer I bought on Xianyu has arrived.'],
    ['雪梨镇寄来的，现在放在我家。', 'It came from Snowley. It is at my place now.'],
    ['大概是08年前后的型号，不过硬盘后来换过，里面还有2023年的文件。', 'It is a model from around 2008, but the hard drive was replaced later. There are files from 2023 on it.'],
    ['我把那台电脑开起来了。', 'I have started that computer up.'],
    ['里面东西还挺多的，好像还有楚人以前存的资料。', 'There is quite a lot on it. Some of it looks like things Churen saved.'],
    ['不过我也不敢确定是不是他的。', 'But I cannot be sure it is his.'],
    ['我弄了个远程连接，你自己进去看看吧。', 'I have set up a remote connection. Go in and take a look yourself.'],
    ['对了，里面的文件我没动，别给我全删了啊。', 'By the way, I have left the files alone. Do not go deleting everything.'],
  ]);
  batches['xueli.remote-ready'] = {room:'gg',keys:[]};
  lines('xueli.accepted', 'wcr_new', [
    ['你好。', 'Hello.'],
    ['你应该已经连上那台旧电脑了吧？', 'You should have connected to that old computer by now.'],
    ['我知道你一直在找你的那位“好朋友”。', 'I know you have been looking for that “good friend” of yours.'],
    ['电脑里有些东西，或许能帮你找到他。先看看本地留下的文件，再把里面提到的人名、地点拿去查一查。', 'Some things on that computer might help you find him. Start with the files left on it, then look up the people and places they mention.'],
    ['不过，在告诉你更多事情之前，我得先确认一件事。', 'Before I tell you more, I need to establish something.'],
    ['你到底有没有能力查清这些东西。', 'Whether you can actually investigate these things.'],
    ['先打开那台电脑，找到「调查笔记」。', 'Open that computer and find “Investigation notes”.'],
    ['完成里面的第一道问题。', 'Complete the first question.'],
    ['如果你能找到正确答案，我会再给你一些线索。', 'If you find the right answer, I will give you more leads.'],
    ['还有一件事。', 'One more thing.'],
    ['不要把我们的对话告诉任何人。', 'Do not tell anyone about this conversation.'],
    ['尤其不要让别人知道我的存在。', 'Especially do not let anyone know I exist.'],
    ['去吧。查到什么以后再来找我。', 'Go. Come back when you have found something.'],
  ]);
  lines('xueli.appointment-confirmed', 'gg', [
    ['所以他原本约了10月16日下午三点去青鸟照相馆，看那张合影。我们先记这个吧，至于他有没有去，现在还说不准。', 'So he had arranged to go to Bluebird Photo at three on October 16 to see that group photograph. Let’s record that for now. We still cannot say whether he actually went.'],
  ]);
  lines('xueli.local-file', 'wcr_new', [
    ['入门调查已经核对过了。接下来，去旧电脑的“我的文档”里看看未整理的文件。', 'The opening investigation has been reviewed. Next, look through the unsorted files in My Documents on the old computer.'],
  ]);
  lines('xueli.chapter-02', 'wcr_new', [
    ['先把已经查到的记下来。后面发现的新资料，也可以补回之前的笔记。', 'Record what you have found so far. New sources you find later can also be added to earlier notes.'],
  ]);
  lines('xueli.nora-blog', 'wcr_new', [
    ['有没有发现你一直在看新闻', 'Have you noticed that you keep reading the news'],
    ['但其实不是所有人都喜欢让事情出现在报纸上', 'But not everyone likes having things appear in the papers'],
    ['http://outside-window.blog.test/', 'http://outside-window.blog.test/'],
    ['这里面有些东西，你应该会感兴趣', 'There are things in here that should interest you'],
  ]);
  lines('xueli.chapter-03', 'wcr_new', [
    ['先把已经查到的记下来。', 'Record what you have found so far.'],
  ]);
  // Sent only after the first Annie answer is formally verified.
  lines('xueli.annie-01', 'wcr_new', [
    ['看来你确实找到了一点东西。', 'You did find something after all.'],
    ['不过这只是开始。', 'But this is only the beginning.'],
    ['你看到的那些新闻，可能比你想象中更有用。', 'Those reports may be more useful than you think.'],
    ['接下来，我建议你去看看1996年的招聘广告。', 'Next, look at the recruitment advert from 1996.'],
    ['还有2007年发生在河湾社区中心的那件事。', 'And what happened at Riverbend Community Centre in 2007.'],
    ['找出它们之间的联系。', 'Find the connection.'],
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
