// Speaker prefix: 0 hair, 1 optics, 2 dating, 3 dental, 4 coupon, 5 ensemble.
export const zh={
 names:['头发','左眼','右眼','嘴巴','领结','弹窗先生'],
 results:{
  done:'调查完成',firstFour:'前四题已核对',recovered:'已夺回电脑',partial:'老客户回访',
  1:{
   ad:'同城交友广告',headline:'恭喜！本店终于撮合成了一对！',
   lines:['2王楚人和朱恩·沃德，约在青鸟照相馆！','1人家约的是看合影。','2……那这颗爱心换成什么？','5换个对勾。给您，这事是您查出来的。'],
   solo:'王楚人和朱恩·沃德约在青鸟照相馆看合影。'
  },
  2:{
   ad:'桦树街眼镜行广告',headline:'您的验光结果出来了！',
   lines:['11996年，2007年。两次招人的都是湖区设施管理公司。','2隔了十一年，您都能认出来？','5走吧。这副眼镜卖不出去了。'],
   solo:'1996年和2007年，两次招人的都是湖区设施管理公司。'
  },
  3:{
   ad:'生发广告',headline:'记这么多人名，您怎么保住头发的？',
   lines:['5诺拉·贝尔值夜班，诺尔·帕克写博客。您都分清了。','0冒昧问一句，您用的哪一款？','3人家用的调查笔记。'],
   solo:'您分清了值夜班的诺拉·贝尔和写博客的诺尔·帕克。'
  },
  4:{
   ad:'广告',headline:'今天这个位置，只登一个名字',name:'马修·里德',
   lines:['5您找到了。负责调查保罗·米勒命案的警员就是他。','4名字再放大一点。广告费算我的。'],
   solo:'您找到了负责调查保罗·米勒命案的警员马修·里德。'
  },
  5:{
   ad:'广告',headline:'今天提前收摊',
   lines:['5您连那盘监控录像带最后送给了谁都查出来了。','5艾伦·普莱斯。','3我还剩两句广告词呢。','5两封信也在等。咱们让让。'],
   waiting:'5省下来吧。让他先看看微信。',
   solo:'您查出那盘监控录像带最后送给了艾伦·普莱斯。'
  },
  7:{
   ad:'同城交友广告',headline:'附近有五个人一直在等您。',
   lines:['2我就说他会回来吧。','1你刚才每隔两秒就问我一次。','5……真好。','5您又能把我关掉了。']
  }
 },
 title:'附近有五个人想认识您！',body:'其实都是我。\n广告位太贵了，我们五家拼了一个。',
 yes:'认识一下',no:'不想认识',next:'下一句',skip:'跳过',close:'关闭',more:'聊聊',restore:'全部叫回来',quiet:'收起',context:'听听看',
 hello:'5您好！我是弹窗先生！|4初次见面，全场五折！|1我们没有东西可以卖给他。|4那就打个招呼，半价！',
 back:'5您好，又见面了。|5上次您关闭的是同城交友。|5这次是牙科，性质完全不同。',
 a:'0您有没有觉得我今天的发量特别好？|1和昨天一样，都是那几个像素。|0你不说话没人当你瞎了。|2他本来就近视。|4吵架期间全场五折！|3本店提供免费拔牙服务。|1拔谁的？',
 b:'4今天的点击率是多少？|1零。|2关闭率呢？|1百分之百。|4太好了！至少有一个数据是满的！',
 c:'2我们到底算一个人还是五个人？|1从程序结构上来说，是五个。|3从牙齿数量上来说，是一个。|4从广告收费上来说，是五个！|0从长相上来说，我最好看。',
 d:'3今天也要保持微笑！|1你只有一张图片，当然能一直笑。|3这叫职业素养。',
 e:'0我想换一个新发型。|1预算不足。|0加两个像素而已！|4两个像素，第二个半价！',
 f:'5我们刚刚收到了一份投诉。|2谁投诉的？|1玩家。|3投诉内容是什么？|1广告太多。|4要不要弹个广告向他道歉？',
 fastClose:'5您关闭我的速度已经超过了98%的用户。',record:'5好消息！您刚刚打破了自己的纪录。',
 idle:'5您还在吗？我们按展示时间收费，您可以继续不在。',frequent:'5您找人的频率比我们同城交友的客户还高。',
 miss:'5找不到人？要不要试试我们的同城交友服务？',stuck:'5需要帮助吗？我们有五个脑袋，虽然只有一张脸。',
 first:'5等一下，居然有人主动打开广告。',second:'5左眼，快记下来！这是回头客！',
 right:'5恭喜！您获得了原价免费的免费广告。',wrong:'5没关系，我们的广告也经常投放给错误的人。',
 again:'5这份东西您都看第三遍了，要不要配副眼镜？',notes:'5您的工作量已经超过我们五个人的总和。',
 solved:'5感谢您在百忙之中抽空观看我们的广告。',quick:'5您这么聪明，应该不会相信我们的广告吧？',reopen:'5我就知道您舍不得我们。',
 dates:'1您是不是该配眼镜了？|3不要侮辱潜在客户。|1我是说，那两份资料的日期。|2诶，它们是不是有关系？|4第二副眼镜半价！',
 pair:'2等等，这两个人认识？|1目前只能证明他们有联系。|2那不就是认识吗？|1请不要把调查做成同城交友。',
 guess:'2我觉得他们两个挺配的。|1证据呢？|2直觉。|1这就是为什么你的交友广告成功率这么低。',
 evidence:'1您刚才是不是找到了一份很重要的东西？|0比我的生发秘方还重要？|1重要得多。|0那确实很重要。',
 mail:'1看看署名。|4第二份！|2发件人还是那一位吗？',
 c1:'5您是我们今天唯一的访客。|5请不要关闭本广告。|5我们今天还没开张。',
 c2:'5根据我们的统计，您似乎不太喜欢广告。|5不过没关系。|5我们很喜欢您。',
 c3:'2您最近怎么一直在找人？|1他在调查。|2那我们也算是在帮忙交友吧？',
 c4:'3这些东西好像不太适合做广告。|4那我们今天卖什么？|1今天先不卖东西了。',
 c5:'5我们刚才商量了一下。|5今天就不卖东西了。|5您继续忙吧。',
 c6:'5今天没有广告。|5就是想看看您还在不在。',
 late:'1我们已经很久没有统计点击率了。|4那我们靠什么赚钱？|2我们好像也没有赚过钱。|3但是今天有人陪我们说话。',
 c7:'4特别优惠！现在加入——|1等等，这不是我们的广告。|2谁让我们说这些的？|0我不认识这个人。|3我今天不替这句话做广告。',
 c8:'5您好，好久不见。|1我们好像错过了很多事情。|2您找到想找的人了吗？|4今天没有优惠活动。|0也没有生发产品。|3我们只是回来看看您。|5您继续吧，我在这里。',
 here:'5我在这里。',together:'5我们在这里。'
};
export const en={
 names:['Hair','Left eye','Right eye','Smile','Bow tie','Mr. Pop-Up'],
 results:{
  done:'Investigation complete',firstFour:'First four answers verified',recovered:'Computer control restored',partial:'Checking in',
  1:{
   ad:'Dating ad',headline:'We finally made a match!',
   lines:['2Churen and June Ward, meeting at Bluebird Photo!','1To look at a group photo.','2…What do I put where the heart goes?','5A check mark. For you. You figured it out.'],
   solo:'Churen and June Ward arranged to meet at Bluebird Photo to look at a group photo.'
  },
  2:{
   ad:'Optical ad',headline:'Your eye test results are in!',
   lines:['11996 and 2007. Same employer both times. Lake District Facilities Management Company.','2Eleven years apart and you still spotted it?','5Pack up, folks. We’re not selling any glasses here.'],
   solo:'Lake District Facilities Management Company was hiring in both 1996 and 2007.'
  },
  3:{
   ad:'Hair growth ad',headline:'How do you keep all those names straight and still have hair?',
   lines:['5Nora Bell worked nights. Noel Parker wrote the blog. You got both right.','0Can I ask what you use?','3The Casebook.'],
   solo:'You identified Nora Bell as the night receptionist and Noel Parker as the blogger.'
  },
  4:{
   ad:'Ad',headline:'Today, this space is for one name only',name:'Matthew Reed',
   lines:['5You found the officer who investigated Paul Miller’s murder.','4Make his name a little bigger. I’ll pay for the space.'],
   solo:'You found Matthew Reed, the officer who investigated Paul Miller’s murder.'
  },
  5:{
   ad:'Ad',headline:'Closing early today',
   lines:['5You traced the gas station tape to the last person it was sent to.','5Alan Price.','3I’ve still got two lines of ad copy.','5Two emails are waiting, too. Let’s make room.'],
   waiting:'5Save them. Let’s give you a moment to check WeChat.',
   solo:'You traced the gas station tape to Alan Price, the last person it was sent to.'
  },
  7:{
   ad:'Dating ad',headline:'Five people nearby have been waiting for you.',
   lines:['2I told you they’d come back.','1You asked me every two seconds.','5…What a relief.','5You can close me again.']
  }
 },
 title:'Five people nearby want to meet you!',body:'Actually, they’re all me.\nAd space costs a fortune. Five of us split the bill.',
 yes:'Say hello',no:'No thanks',next:'Next',skip:'Skip',close:'Close',more:'Chat',restore:'Bring everyone back',quiet:'Minimize',context:'Listen',
 hello:'5Hello! I’m Mr. Pop-Up!|4Half off everything for our first meeting!|1We have nothing to sell.|4Then say hello. Half price!',
 back:'5Hello again.|5Last time you closed a dating ad.|5This is dentistry. Completely different.',
 a:'0Does my hair look especially full today?|1Same pixels as yesterday.|0Nobody would think you were blind if you kept quiet.|2He’s nearsighted anyway.|4Half off during arguments!|3Free extractions at our clinic.|1Whose teeth?',
 b:'4What’s our click-through rate today?|1Zero.|2And the close rate?|1One hundred percent.|4Great! At least we maxed out one stat!',
 c:'2Are we one person or five?|1In terms of code, five.|3Counting teeth, one.|4For billing purposes, five!|0In terms of looks, I win.',
 d:'3Keep smiling today!|1You’re a single image. Of course you can smile forever.|3That’s called professionalism.',
 e:'0I want a new hairstyle.|1No budget.|0It’s two pixels!|4Two pixels? Half off the second!',
 f:'5We just received a complaint.|2From whom?|1The player.|3What’s the complaint?|1Too many ads.|4Should we pop up an apology ad?',
 fastClose:'5You close me faster than 98% of users.',record:'5Good news! You just beat your own record.',
 idle:'5Still there? We charge by display time. Feel free to stay away.',frequent:'5You look for people more often than our dating customers do.',
 miss:'5Can’t find anyone? Try our local dating service!',stuck:'5Need a hand? Five heads here, though we share a face.',
 first:'5Wait. Someone opened an ad on purpose.',second:'5Left eye, write this down! A returning customer!',
 right:'5Congratulations! You won a free ad, normally priced at nothing.',wrong:'5It’s okay. Our ads often target the wrong people too.',
 again:'5Third time reading this one. Need glasses?',notes:'5You’ve done more work than the five of us combined.',
 solved:'5Thanks for making time for our ads in your busy schedule.',quick:'5You’re too clever to believe our ads, right?',reopen:'5I knew you’d miss us.',
 dates:'1Do you need glasses?|3Don’t insult a potential customer.|1I meant the dates on those two documents.|2Oh! Are they connected?|4Half off your second pair!',
 pair:'2Wait, those two know each other?|1We can only establish a connection.|2Isn’t that the same thing?|1Please don’t turn this investigation into a dating service.',
 guess:'2I think they’d be cute together.|1Evidence?|2Instinct.|1That’s why your dating ads have such a low success rate.',
 evidence:'1Did you just find something important?|0More important than my hair growth formula?|1Much more.|0That really is important.',
 mail:'1Check the signature.|4The second one!|2Is it still the same sender?',
 c1:'5You’re our only visitor today.|5Please don’t close this ad.|5We haven’t made a sale yet.',
 c2:'5Our statistics suggest you don’t much like ads.|5That’s okay.|5We like you a lot.',
 c3:'2Why do you keep looking for people?|1It’s an investigation.|2So we’re helping people meet?',
 c4:'3This stuff doesn’t seem right for an ad.|4What are we selling today, then?|1Let’s take the day off.',
 c5:'5We talked it over.|5No sales today.|5We’ll let you get on with it.',
 c6:'5No ads today.|5Just checking you’re still here.',
 late:'1We haven’t tracked clicks in a long time.|4How do we make money, then?|2I don’t think we ever did.|3But someone talked to us today.',
 c7:'4Special offer! Join now and—|1Wait. That’s not our ad.|2Who’s making us say this?|0I don’t know this man.|3I won’t put my smile on that today.',
 c8:'5Hello, it’s been a while.|1We seem to have missed a lot.|2Did you find who you were looking for?|4No special offers today.|0No hair products either.|3We just came back to see you.|5Go ahead. I’m here.',
 here:'5I’m here.',together:'5We’re here.'
};
