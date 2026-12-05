import {CHAPTER_NAMES} from './chapter-names.js';
import {CHAPTER_EIGHT_DOCUMENTS} from './chapter-eight-data.js';
import {CHAPTER_SEVEN_DOCUMENTS} from './chapter-seven-data.js';
import { CHAPTER_FOUR_DOCUMENTS } from './chapter-four-data.js';
import { CHAPTER_FIVE_NEWS, POLICE_DOCUMENTS } from './chapter-five-data.js';
import {CHAPTER_SIX_DOCUMENTS} from './chapter-six-data.js';
import { INTRO_DOCUMENT } from './intro-note.js';
import { CHAPTER_TWO_DOCUMENTS } from './chapter-two-data.js';
import { CHAPTER_THREE_DOCUMENTS, BLOG_DOCUMENTS } from './chapter-three-data.js';
// Only player-facing copy is imported. Production instructions remain in handoff/.
export const CONTENT_REVISION = 'snowley-chapters-01-04-issue-5';

export const ASSETS = {
  "photo-chrysanthemum-sequel":{"zh":"菊花侠电影续作配图","en":"Chrysanthemum Hero sequel image"},
  "photo-black-pine-office":{"zh":"黑松信息服务公司办公室宣传照","en":"Black Pine Information Services office photograph"},
  "photo-intercepted-bus":{"zh":"巴士新闻图片","en":"Bus news photograph"},
  "photo-gas-station-missing":{"zh":"深夜加油站照片","en":"Gas station at night"},
  "photo-recorder-help":{"zh":"录音机照片","en":"Recorder photograph"},
  "photo-paul-highway": {"zh":"公路命案新闻图片","en":"Highway homicide news photograph"},
  "photo-undercover-dormitory": {"zh":"员工宿舍新闻图片","en":"Staff dormitory news photograph"},
  "photo-paul-interviewer": {"zh":"面试官新闻图片","en":"Interviewer news photograph"},
  "photo-hotel-cleared-room": {"zh":"旅馆新闻配图","en":"Hotel news photograph"},
  "photo-hotel-fifth-floor": {"zh":"旅馆外观照片","en":"Hotel exterior photograph"},
  "photo-hotel-open-day": {"zh":"静水旅馆开放日照片","en":"Stillwater Hotel open-day photograph"},
  "photo-burger-date": {"zh":"汉堡店约会照片","en":"Burger restaurant date"},
  "photo-ice-fishing": {"zh":"冰上钓鱼","en":"Ice fishing"},
  "photo-pupils-after-school": {"zh":"开心的小学生放学","en":"Happy pupils after school"},
  "photo-lucy-red-sweater": {"zh":"红毛衣生活照","en":"Red-sweater family photograph"},
  "photo-closed-bakery": {"zh":"关闭的面包店","en":"Closed bakery"},
  "photo-recruitment-bus": {"zh":"招聘巴士","en":"Recruitment bus"},
  "portrait-lucy": {"zh":"露西肖像","en":"Lucy’s portrait"},
  "app-chat": {
    "zh": "微信",
    "en": "WeChat"
  },
  "app-files": {
    "zh": "文件夹",
    "en": "Files"
  },
  "app-browser": {
    "zh": "浏览器",
    "en": "Browser"
  },
  "app-casebook": {
    "zh": "调查笔记",
    "en": "Casebook"
  },
  "avatar-gg": {
    "zh": "GGbond 头像",
    "en": "GGbond avatar"
  },
  "prop-pc": {
    "zh": "2008 年旧电脑",
    "en": "2008 computer",
    "tiles": [
      2,
      1
    ]
  },
  "photo-anniversary": {
    "zh": "旅馆周年合影",
    "en": "Anniversary photo",
    "tiles": [
      2,
      1
    ]
  },
  "portrait-june": {
    "zh": "朱恩的工作照",
    "en": "June at work",
    "tiles": [
      1,
      2
    ]
  },
  "photo-diary-rain": {
    "zh": "雨天街景",
    "en": "Rainy street"
  },
  "prop-camera-bag": {
    "zh": "日记里的相机包",
    "en": "The camera bag in the diary",
    "tiles": [
      1,
      2
    ]
  },
  "app-mail": {
    "zh": "邮件",
    "en": "Mail"
  }
};

export const ANSWER_ALIASES = {
  "person": [
    "朱恩 沃德",
    "朱恩沃德",
    "朱恩",
    "June Ward",
    "J. Ward",
    "June",
    "沃德女士",
    "Ms Ward",
    "J.W."
  ],
  "place": [
    "青鸟照相馆",
    "青鸟摄影店",
    "青鸟",
    "Bluebird Photo",
    "Bluebird Photo Studio",
    "Bluebird"
  ],
  "purpose": [
    "员工合影",
    "员工合照",
    "旅馆合照",
    "旅馆合影",
    "周年合影",
    "合影底片",
    "照片原件",
    "原底片",
    "合影",
    "合照",
    "底片",
    "staff photo",
    "hotel group photograph",
    "anniversary picture",
    "original group photo",
    "old hotel staff photo",
    "original group picture",
    "photo negative",
    "十九周年合影",
    "酒店员工合影原件",
    "old staff photo",
    "original hotel group photograph",
    "staff photograph",
    "anniversary group photo",
    "original negative",
    "paper print of the staff group"
  ]
};

export const UI_COPY = {
  "chapter": CHAPTER_NAMES[1],
  "shared": {
    "zh": "远程连接 / SNOWLEY-PC",
    "en": "Remote connection / SNOWLEY-PC"
  },
  "start": {
    "zh": "先打开旧电脑里的拍照备忘。",
    "en": "Open the photo notes on the old computer."
  },
  "afterNote": {
    "zh": "周刊里那张合影，谁拍的？",
    "en": "Who took the group photo in the Weekly?"
  },
  "afterProfile": {
    "zh": "对照本地备忘、摄影署名、商户目录和约见邮件。",
    "en": "Compare the notes, photo credit, business listings, and appointment email."
  },
  "afterEmail": {
    "zh": "他原本约了谁、去哪儿、看什么？",
    "en": "Who was he meeting, where, and what did he want to see?"
  },
  "prompt": {
    "zh": "楚人原本的计划",
    "en": "Churen's plan"
  },
  "person": {
    "zh": "找谁？",
    "en": "Who?"
  },
  "place": {
    "zh": "去哪儿？",
    "en": "Where?"
  },
  "purpose": {
    "zh": "看什么？",
    "en": "What did he want to see?"
  },
  "submit": {
    "zh": "记下来",
    "en": "Save notes"
  },
  "empty": {
    "zh": "先写上你查到的内容，可以只用几个字。",
    "en": "Write down what you've found. Just a few words is fine."
  },
  "noResults": {
    "zh": "公开资料中没有找到。私人文件请到文件夹中查看。",
    "en": "No public sources found. Check Files for private documents."
  },
  "success": {
    "zh": "记下这条调查推断了，仍不能证明他实际到访。",
    "en": "Noted. But we still can't say for sure whether he actually went."
  },
  "newMessage": {
    "zh": "调查记录已保存。可以到我的文档中继续查找。",
    "en": "Your investigation has been saved. Continue looking in My Documents."
  },
  "optional": {
    "zh": "镇上其他消息",
    "en": "Other news from town"
  },
  "pendingArt": {
    "zh": "图片暂缺。下方有文字说明。",
    "en": "Picture coming later. Description available below."
  },
  "personError": {
    "zh": "人名似乎不对。去看看照片是谁拍的、店是谁开的。",
    "en": "That doesn't look like the right name. Check who took the photo and who owns the shop."
  },
  "placeError": {
    "zh": "要写具体那家店，不能只写“雪梨镇”。",
    "en": "Name the shop, not just the town or street."
  },
  "purposeError": {
    "zh": "要具体一点，他找的是哪一张照片或什么原件？",
    "en": "Be more specific. Which photo or original item was he looking for?"
  }
};

export const OPENING = [
  {
    "zh": "在吗？",
    "en": "Hey, you around?"
  },
  {
    "zh": "我在闲鱼买的那台旧电脑到了。",
    "en": "That old PC I bought on Xianyu finally arrived."
  },
  {
    "zh": "雪梨镇寄来的，现在放在我家。",
    "en": "It came from Snowley. It's at my place now."
  },
  {
    "zh": "大概是08年前后的型号，不过硬盘后来换过，里面还有2023年的文件。",
    "en": "Looks like a model from around 2008, though someone replaced the hard drive. There are files on it from 2023."
  },
  {
    "zh": "我把那台电脑开起来了。",
    "en": "I got it running."
  },
  {
    "zh": "里面东西还挺多的，好像还有楚人以前存的资料。",
    "en": "There's a ton of stuff on it. I think some of it might be Churen's old files."
  },
  {
    "zh": "不过我也不敢确定是不是他的。",
    "en": "Not totally sure they're his, though."
  },
  {
    "zh": "我弄了个远程连接，你自己进去看看吧。",
    "en": "I set up remote access. Go have a look yourself."
  },
  {
    "zh": "对了，里面的文件我没动，别给我全删了啊。",
    "en": "Oh, and I haven't touched any of the files. Don't go deleting everything, okay?"
  }
];

export const ENDING = [
  {
    "zh": "所以他原本约了10月16日下午三点去青鸟照相馆，看那张合影。我们先记这个吧，至于他有没有去，现在还说不准。",
    "en": "So he'd planned to meet someone at Bluebird Photo at 3 p.m. on October 16 to look at that group photo. Let's write that down. We still don't know if he actually showed up."
  }
];

export const FIRST_CHAPTER_DOCUMENTS = [
  {
    "id": "note",
    "sourceType": "local_file",
    "entryPoint": "files",
    "folderId": "personal",
    "unlockRule": "always",
    "contentId": "P0-FILE-01",
    "kind": "file",
    "date": "2023-10-15",
    "title": {
      "zh": "拍照备忘.txt",
      "en": "photo-notes.txt"
    },
    "author": {
      "zh": "W.C.",
      "en": "W.C."
    },
    "origin": {
      "zh": "旧电脑 / 摄影课程文件夹",
      "en": "Old computer / Photography coursework"
    },
    "file": "photo-notes.txt",
    "keywords": [
      "拍照",
      "备忘",
      "W.C.",
      "photo notes"
    ],
    "paragraphs": {
      "zh": [
        "10/15 周日",
        "上节课时老师说我的选题又太大太杂了。批评我上周还说只拍旧招牌，今天 PPT 里突然冒出一大堆东西，地图、酒店和三十年前的旅游广告啥都有。所以下课后她让我先从中选择一张照片，起码把照片是谁拍的搞清楚，再讲什么“地方记忆”。",
        "所以我选择了这张静水旅馆十九周年那张员工合影。网上能看到的图太小，很多人的脸也看不清。要是能找到纸质照片和原底片就好了，我至少能确认这张合影最初是什么样子。",
        "明天一定一定一定要记得给相机电池充电。还有别忘了带读卡器。回芝加哥后记得给 bond哥 买咖啡，请他吃个饭。",
        "W.C."
      ],
      "en": [
        "Sunday, 10/15",
        "My professor said my project was getting way too broad again. Last week I said I was just going to photograph old storefront signs. Then today's PowerPoint somehow had everything in it: maps, hotels, tourist ads from thirty years ago... After class she told me to pick one photo and at least figure out who took it before I started talking about “local memory.”",
        "So I picked the staff photo from Stillwater Hotel's nineteenth anniversary. The copy online is tiny, and you can barely make out half the faces. If I could find the actual print and the original negative, at least I'd know what the photo looked like before it got shrunk down.",
        "Tomorrow: CHARGE THE CAMERA BATTERY. Seriously. And bring the card reader. When I'm back in Chicago, buy Bond some coffee and take him out to eat.",
        "W.C."
      ]
    },
    "chapter": 1
  },
  {
    "id": "weekly",
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "weekly",
    "unlockRule": "note-read",
    "contentId": "P0-WEEK-01",
    "kind": "weekly",
    "date": "2006-09-24",
    "title": {
      "zh": "静水旅馆举办十九周年聚会",
      "en": "Stillwater Hotel Celebrates 19 Years"
    },
    "author": {
      "zh": "艾达 里德",
      "en": "Ada Reed"
    },
    "origin": {
      "zh": "雪梨镇周刊 / 镇上这周",
      "en": "Snowley Weekly / This Week in Town"
    },
    "file": "weekly-2006-09-24.html",
    "keywords": [
      "Stillwater",
      "静水",
      "旅馆",
      "十九周年",
      "anniversary",
      "hotel",
      "青鸟",
      "Bluebird",
      "J.W."
    ],
    "deck": {
      "zh": "部分员工与老顾客周六在旅馆合影，照片将留作纪念",
      "en": "Staff, former employees, and longtime guests gathered for an anniversary photo on Saturday."
    },
    "figure": "photo-anniversary",
    "paragraphs": {
      "zh": [
        "静水旅馆星期六下午举行了开业十九周年的聚会。酒店不仅邀请了在岗员工，还邀请了几位曾在这里工作的老员工，以及一些经常来度假的老顾客。因为下午下过雨，原本安排在院子里的茶点移到了门廊，合影也比计划晚了半个多小时。",
        "旅馆于 1987 年开业，位于雪梨镇旧湖区西侧。这里没有大型会议中心，来住的多是周末游客和喜欢来湖边钓鱼的人。",
        "酒店餐厅从中午就开始准备食物。领班露丝表示，周末一直都是很忙的时候，因此几名轮班的工作人员要等大概忙完后才能过来，因此拍照的事情推迟了很久。",
        "“本来约好三点半拍照，结果人一直没到齐。不过也是没办法的事情，这么重要的事情肯定要等人到齐了好。”露丝说。",
        "常来度假的住客罗伯特 沃尔什和妻子也参加了聚会。两人说，九十年代初第一次来时，旅馆附近还没有现在这么多通往湖边的指示牌呢。后来孩子长大了，他们来的次数虽然比以前少了，但每年夏天仍会尽量安排来一趟。",
        "下午四点过后，天气放晴，员工和来宾分批站在门前的台阶上拍照。负责这次合影的是桦树街的青鸟照相馆（Bluebird Photo）。摄影师先拍了全体合影，又给几名没赶上第一张的员工补拍。",
        "聚会结束后，餐厅照常接待晚餐客人。酒店说，周年合影预计下周送到，届时也会给已经离职、当天回来看望同事的几个人寄去复印件。"
      ],
      "en": [
        "Stillwater Hotel celebrated its nineteenth anniversary on Saturday afternoon, welcoming current and former staff along with longtime guests. Rain pushed the refreshments from the courtyard to the covered porch, and the group photo ended up running more than half an hour late.",
        "The hotel opened in 1987 on the west side of Snowley's old lake district. With no major convention center nearby, most guests come for weekend getaways or a bit of fishing by the lake.",
        "The hotel kitchen had been preparing food since noon. Restaurant supervisor Ruth said weekends were always hectic, and several employees couldn't step away from their shifts until the rush was over. The photo had to wait.",
        "“We were supposed to take it at three-thirty, but we couldn't get everyone together,” Ruth said. “What can you do? For something this important, you want everybody in the picture.”",
        "Regular guests Robert Walsh and his wife were there, too. They remembered visiting in the early 1990s, back when there were hardly any signs pointing toward the lake. They don't come as often now that their children are grown, but they still try to make it back every summer.",
        "The skies cleared after four, and staff and guests took turns posing on the front steps. Bluebird Photo on Birch Street handled the shoot, taking one big group portrait followed by a few extra shots of employees who'd missed the first one.",
        "After the celebration, the restaurant opened for dinner as usual. The hotel expects the anniversary photo to be ready next week and plans to mail copies to several former employees who came back for the occasion."
      ]
    },
    "caption": {
      "zh": "静水旅馆员工与部分来宾在 9 月 23 日周年聚会中合影。摄影：J.W. / 青鸟照相馆（Bluebird Photo）。本页为缩印件，照片将在旅馆餐厅展示，底片由照相馆保留。",
      "en": "Staff and guests at Stillwater Hotel's anniversary gathering on September 23. Photo: J.W. / Bluebird Photo. This is a reduced copy; the full print will hang in the hotel restaurant, and Bluebird Photo will keep the original negative."
    },
    "chapter": 1
  },
  {
    "id": "profile",
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "interview",
    "unlockRule": "note-read",
    "contentId": "P0-WEEK-02",
    "kind": "weekly",
    "date": "2019-04-13",
    "title": {
      "zh": "青鸟照相馆还在替镇上的人洗旧照片",
      "en": "Bluebird Photo Is Still Developing the Town's Old Pictures"
    },
    "author": {
      "zh": "艾达 里德",
      "en": "Ada Reed"
    },
    "origin": {
      "zh": "雪梨镇周刊 / 人物与商店",
      "en": "Snowley Weekly / People & Shops"
    },
    "file": "june-ward-bluebird.html",
    "keywords": [
      "青鸟",
      "朱恩",
      "沃德",
      "June Ward",
      "Bluebird",
      "J.W."
    ],
    "deck": {
      "zh": "朱恩 沃德经营桦树街小店三十多年，越来越多的客人带着旧相册上门",
      "en": "After more than thirty years at the shop, June Ward is seeing more customers bring in their old photo albums."
    },
    "figure": "portrait-june",
    "paragraphs": {
      "zh": [
        "桦树街的青鸟照相馆还在营业。这也是如今镇上唯一的一家冲洗胶卷和拍证件照的店。所以来问旧照片的人变得越来越多了。",
        "店主朱恩 沃德（June Ward）从八十年代末就在这里工作。她说，虽然现在买胶卷的人远不如以前多，但是常有人过来让我们还原照片。",
        "朱恩早年常给周刊供照片，照片下面的署名一般只写 J.W.。记者问她为什么没有写全名，她说当时照片下方留的位置不大，而且镇子不大，所以镇上报社知道怎么联系她。",
        "她保存的相册里有婚礼、校队和商店开张时的合影，也有静水旅馆在2006年举办十九周年聚会时拍的那张员工照。那张合影的原始印片至今仍挂在已经停业的静水旅馆里。2007年旅馆停业后，一位曾在餐厅工作的员工把另一张印片送到照相馆，请她暂时代为保管，但到目前都还没来取。",
        "最近来店里找老照片的还有学生。朱恩说，她十分愿意也乐意让人查看店里还保存着的老照片，但希望对方提前说明要找哪一年的哪张照片，以免花一个下午翻错盒子。下个月她将在图书馆参加一场活动，向大家介绍这些老照片是如何诞生的。",
        "青鸟照相馆的营业时间没有因为这次采访而改变。记者离开时，柜台上仍堆着几只待领取的纸袋；有位顾客打电话来，问照片能不能下周再拿。朱恩在登记本上记下姓名，让对方有空再来。"
      ],
      "en": [
        "Bluebird Photo on Birch Street is still in business. It's now the only place in town that develops film or takes passport photos, and more people are stopping by with old pictures they want to track down.",
        "Owner June Ward has worked there since the late 1980s. Film sales aren't what they used to be, she said, but there's still plenty of demand for photo restoration.",
        "June used to send pictures to the Snowley Weekly, where the credit usually read simply “J.W.” Asked why she never used her full name, she laughed it off: there wasn't much room under the photos, and in a town this small, the paper knew where to find her.",
        "Her albums hold wedding portraits, school-team photos, and grand-opening snapshots, along with the staff picture from Stillwater Hotel's nineteenth-anniversary party in 2006. The original print still hangs in the now-closed Stillwater Hotel. After the hotel closed in 2007, a former restaurant employee brought another print to Bluebird Photo and asked June to keep it for a while. No one's come back for it.",
        "Lately, students have been coming in to research old photos, too. June is happy to let them look through what she's kept, as long as they can tell her the year and the picture they're after. Otherwise, she says, everyone can spend an entire afternoon digging through the wrong box. Next month she'll be speaking at the library about how those older photographs were made.",
        "For the record, Bluebird Photo's hours haven't changed because of this interview. When our reporter left, several pickup envelopes were still on the counter. One customer called to ask if next week would be okay instead. June wrote down their name and told them to stop by whenever they had time."
      ]
    },
    "caption": {
      "zh": "朱恩 沃德在青鸟照相馆整理取件袋。她为早期报刊照片使用过 J.W. 的署名。",
      "en": "June Ward sorts pickup envelopes at Bluebird Photo. Her early newspaper photographs were credited to J.W."
    },
    "chapter": 1
  },
  {
    "id": "directory",
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "directory",
    "unlockRule": "note-read",
    "contentId": "P0-SHOP-01",
    "kind": "directory",
    "date": "2023-10-01",
    "title": {
      "zh": "桦树街和橡树街商户目录",
      "en": "Birch Street and Oak Street Business Directory"
    },
    "author": {
      "zh": "雪梨镇商户通讯编辑组",
      "en": "Snowley Traders' Bulletin editorial team"
    },
    "origin": {
      "zh": "雪梨镇商户通讯 / 公开商户目录",
      "en": "Snowley Traders' Bulletin / Public business directory"
    },
    "file": "birch-street-autumn-2023.html",
    "keywords": [
      "青鸟",
      "朱恩",
      "沃德",
      "Bluebird",
      "June Ward",
      "桦树街",
      "Birch",
      "Maggie",
      "餐馆"
    ],
    "paragraphs": {
      "zh": [
        "本季目录收录雪梨镇中心桦树街和橡树街的部分商户，也保留几家已经关门的老店。营业时间和联系方式由在营业的商家自行核对，节日安排以各店门口公告为准。",
        "桦树街商家",
        "青鸟照相馆 / Bluebird Photo  \n经营者：朱恩 沃德（June Ward）  \n地址：桦树街 6 号 / 6 Birch Street  \n周一至周六 13:00–18:00，周日休息。胶卷冲印、旧照片翻拍、证件照、相机配件。查询多年前的底片，请先与店主约时间。",
        "Maggie’s Diner  \n桦树街 2 号。早餐 7:00 开始，星期三休息。供应煎饼、鸡蛋、咖啡和当天做的派。周末午饭时可能需要等位。",
        "阿尔自行车修理 / Al’s Bicycle Repair  \n桦树街 11 号后院。工作日下午接补胎、换链条和刹车调整；从建筑右侧的小门进去，前门属于隔壁住户。",
        "Second Turn Books  \n桦树街 14 号。二手书、地图和旧杂志。星期六下午接受少量书籍交换，谢绝整箱没有整理过的杂志。",
        "橡树街商家",
        "沃克面包店 / Walker Bakery  \n橡树街18号。经营者：安妮·沃克。面包、肉桂卷和苹果派。2019年停业。",
        "莫里斯录像出租店 / Morris Video Rental  \n橡树街6号。录像带和影碟租赁。2020年关闭。老板直到关店还觉得DVD只是暂时流行。",
        "好梦床垫店 / Sweet Dreams Mattress  \n橡树街31号。床垫和卧室家具。2019年关闭。店门口从开业起就一直挂着清仓促销横幅。",
        "贝拉花店 / Bella's Flowers  \n橡树街19号。营业中。鲜花、礼品和节日花束，接受电话订花。",
        "星期二唱片行 / Tuesday Records  \n橡树街25号。营业中。唱片和二手CD，每周二打折，每周三休息。",
        "布朗修鞋店 / Brown's Shoe Repair  \n橡树街11号。营业中。修鞋、换鞋跟和皮具维修。",
        "编辑说明：本版信息于九月底收集；价格、预约与库存不在目录核实范围内。"
      ],
      "en": [
        "This directory lists selected businesses on Birch Street and Oak Street in downtown Snowley, including a few former shops. Open businesses supplied their own hours and contact information. Check posted notices for holiday schedules.",
        "Birch Street",
        "Bluebird Photo\nOwner: June Ward\n6 Birch Street\nMonday–Saturday, 1–6 p.m.; closed Sunday. Film developing, copies of old prints, passport photos, and camera supplies. Please make an appointment before asking to see older negatives.",
        "Maggie's Diner\n2 Birch Street. Breakfast starts at 7 a.m.; closed Wednesdays. Pancakes, eggs, coffee, and fresh-baked pie. Expect a possible wait at lunchtime on weekends.",
        "Al's Bicycle Repair\nBehind 11 Birch Street. Afternoon repairs on weekdays: flat tires, chains, and brakes. Use the small gate on the building's right. The front door belongs to the neighbor.",
        "Second Turn Books\n14 Birch Street. Used books, maps, and old magazines. Small book trades accepted Saturday afternoons. Please don't bring entire unsorted boxes of magazines.",
        "Oak Street",
        "Walker Bakery\n18 Oak Street. Owner: Annie Walker. Bread, cinnamon rolls, and apple pie. Closed in 2019.",
        "Morris Video Rental\n6 Oak Street. VHS tapes and DVD rentals. Closed in 2020. The owner still insisted DVDs were just a passing fad.",
        "Sweet Dreams Mattress\n31 Oak Street. Mattresses and bedroom furniture. Closed in 2019. The store had a clearance sale banner up from the day it opened.",
        "Bella's Flowers\n19 Oak Street. Open. Flowers, gifts, and holiday bouquets. Phone orders welcome.",
        "Tuesday Records\n25 Oak Street. Open. Records and secondhand CDs. Discounts on Tuesdays; closed Wednesdays.",
        "Brown's Shoe Repair\n11 Oak Street. Open. Shoe repairs, new heels, and leather repairs.",
        "Editor's note: Information was collected in late September. Prices, appointments, and inventory have not been independently verified."
      ]
    },
    "chapter": 1
  },
  {
    "id": "letter",
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "weekly",
    "unlockRule": "note-read",
    "contentId": "P0-LIFE-01",
    "kind": "weekly",
    "date": "2023-09-08",
    "title": {
      "zh": "读者来信：关于河边长椅搬迁的意见",
      "en": "Letter to the Editor: Please Don't Move the Riverside Bench"
    },
    "author": {
      "zh": "安妮 贝克（Annie Baker），河湾路居民",
      "en": "Annie Baker, Riverbend Road"
    },
    "origin": {
      "zh": "雪梨镇周刊 / 读者来信",
      "en": "Snowley Weekly / Letters to the Editor"
    },
    "file": "riverbench-letter-2023-09-08.html",
    "keywords": [
      "长椅",
      "河边",
      "河湾",
      "Annie Baker",
      "bench",
      "riverbend"
    ],
    "paragraphs": {
      "zh": [
        "编辑您好：",
        "我想回应上周镇议会公开的河边步道维修方案。公告里说，靠近柳树的那张旧长椅可能搬到停车场入口。我理解修步道要留出施工空间，但希望最后不要把椅子一直放在那里。",
        "那张椅子用得比想象中多。沿河散步的人会坐一会儿，下午接孩子放学的家长也常在那里等车。步道旁边正好有树荫，夏天比停车场入口凉快。我的邻居腿脚不方便，走到这里刚好可以歇一歇；如果椅子搬走，他可能就得少走这一段。",
        "我知道椅子有问题。右边一块木板边缘翘起，扶手的漆也掉了不少。既然镇上要维修步道，我希望预算能把这些一起修好。停车场旁边虽然地方宽，但那里紧挨着进出车辆的路口，坐着并不舒服。",
        "公告没有说长椅以后是否会搬回原处。我给镇办公室打过电话，工作人员说还需要看施工安排。希望你们能在确定最终方案前听听经常用这条步道的人怎么想，至少把移走和维修的区别说清楚。",
        "如果需要社区志愿者，我愿意周末帮忙清理步道边的落叶。只是搬长椅这种事，请让有工具的人来做。",
        "安妮 贝克  \n河湾路"
      ],
      "en": [
        "Dear Editor,",
        "I'm writing about the riverside path repairs the town council announced last week. The notice says the old bench by the willow tree might be moved to the parking lot entrance. I know they need room to fix the path. I just hope the bench doesn't end up staying there.",
        "More people use that bench than you might think. Walkers stop to rest, and parents sometimes wait there for their kids to get picked up after school. It's shaded in the summer, unlike the parking lot. My neighbor has trouble walking very far and counts on that spot for a break. If it goes, he may have to cut his walks short.",
        "The bench does need some work. One of the boards on the right is sticking up, and the paint on the armrest is peeling. If the town is fixing the path anyway, I hope they'll repair the bench while they're at it. There may be more room by the parking lot, but it's awfully close to where cars turn in.",
        "The notice doesn't say whether the bench will be moved back afterward. I called the town office, and they told me it depends on the construction schedule. Before anyone decides, I hope they'll talk to the people who actually use the path and explain whether this is a temporary move or a permanent one.",
        "If they need volunteers to rake leaves along the path, I'm happy to help on a weekend. I'll leave moving the bench itself to someone with the right tools.",
        "Annie Baker\nRiverbend Road"
      ]
    },
    "chapter": 1
  },
  {
    "id": "diary",
    "sourceType": "local_file",
    "entryPoint": "files",
    "folderId": "personal",
    "unlockRule": "always",
    "contentId": "P0-LIFE-02",
    "kind": "file",
    "date": "2023-10-03",
    "title": {
      "zh": "10 月 3 日",
      "en": "October 3"
    },
    "author": {
      "zh": "W.C.",
      "en": "W.C."
    },
    "origin": {
      "zh": "旧盘副本 / 个人日记，课程资料文件夹",
      "en": "Drive copy / Personal diary, coursework folder"
    },
    "file": "wcr-diary-2023-10-03.txt",
    "keywords": [
      "日记",
      "相机包",
      "camera",
      "diary",
      "W.C.",
      "芝加哥",
      "Chicago"
    ],
    "paragraphs": {
      "zh": [
        "今天相机包还是湿的。昨天回家忘了把它打开晾，臭死了。",
        "课上又讲了一遍项目范围。老师说我选的旧招牌挺好，但别每找到一张旧照片就想再加一个主题。",
        "中午 GG 发来他吃的午饭，说这家炸鸡终于不是半生的了。Bond哥问我还欠他几杯咖啡，我说这笔账已经超出我的数学能力。",
        "晚上我妈打电话，问我天气冷不冷呀，那件厚外套还在不在，记得多穿点。我妹妹抢过手机给我看她今天做的纸板小狗。我说其实蛮可爱的，但她嫌我回答得太快，又把小狗举到镜头前让我仔细瞧一瞧。",
        "后来她发了照片过来。小狗一只耳朵折了一下，这更可爱了，所以我截了张图存在电脑上，想着以后给相机包做个小挂件。她要是知道我真的挂上，估计能高兴一整天。",
        "明天先把作业的图片按日期重命名。现在文件夹里有 final2、final-new 和 final-new-really，我自己都不知道真正的final在哪。还有不要再把相机包放到厨房椅子上晾，都晾不干。"
      ],
      "en": [
        "My camera bag is still wet. Forgot to open it up to dry when I got home yesterday. It smells awful.",
        "We went over the project scope again in class. My professor said the old storefront signs were a good idea, but I can't keep adding a whole new topic every time I find another old photo.",
        "GG sent me a picture of his lunch. Apparently that fried chicken place finally learned how to cook it all the way through. Bond asked how many coffees I still owe him. I told him the number's beyond my math skills.",
        "Mom called tonight to ask if it's getting cold, whether I still have my heavy coat, and if I'm dressing warmly enough. Then my little sister grabbed the phone to show me a cardboard puppy she made. I said it was actually pretty cute, but apparently I answered too fast, because she held it right up to the camera and made me look again.",
        "She sent a picture afterward. One of the puppy's ears is bent, which somehow makes it even cuter. I saved a screenshot on my computer. Maybe I'll make a little charm of it for my camera bag. She'd be happy all day if I really put it on there.",
        "Tomorrow: rename the assignment photos by date. Right now I've got final2, final-new, and final-new-really, and I couldn't tell you which one is actually final. Also, stop trying to dry the camera bag on the kitchen chair. It never works."
      ]
    },
    "figure": "photo-diary-rain",
    "chapter": 1
  },
  {
    "id": "reply",
    "sourceType": "local_file",
    "entryPoint": "mail",
    "folderId": "mail",
    "unlockRule": "note-read",
    "contentId": "P0-MAIL-01",
    "kind": "mail",
    "date": "2023-10-15",
    "title": {
      "zh": "Re: 关于旅馆的那张合影",
      "en": "Re: That Hotel Group Photo"
    },
    "author": {
      "zh": "J. Ward → W. Churen",
      "en": "J. Ward → W. Churen"
    },
    "origin": {
      "zh": "旧电脑 / 本地邮件留存",
      "en": "Old computer / Saved local mail"
    },
    "file": "June_Ward_reply_2023-10-15.eml",
    "keywords": [
      "June Ward",
      "J Ward",
      "朱恩沃德",
      "朱恩 沃德",
      "朱恩",
      "June"
    ],
    "paragraphs": {
      "zh": [
        "楚人，你好，",
        "你想要的照片我已经找到了，就是你发过来那张缩图对应的员工合影。纸质照片和原底片都还在。网上那张太小了，你过来可以自己看看清晰的印片。",
        "明天（周一）下午三点来吧。我在青鸟照相馆，桦树街 6 号。我的店门是天蓝色的，不难认。",
        "我下午还要替一位客人取照片，可能得让你稍等几分钟。",
        "如果临时改了时间或者有什么要求，回复这封邮件就好。",
        "祝好，\nJune"
      ],
      "en": [
        "Hi Churen,",
        "I found the picture you asked about. It's the staff group photo that matches the tiny image you sent. I still have a print and the original negative, so you can see a proper copy instead of squinting at the one online.",
        "How about tomorrow (Monday) at 3 p.m.? I'll be at Bluebird Photo, 6 Birch Street. Look for the sky-blue door.",
        "I have to pick up some photos for another customer that afternoon, so I might keep you waiting a few minutes.",
        "If your plans change or you need anything else, just reply to this email.",
        "Best,\nJune"
      ]
    },
    "mail": {
      "from": "J. Ward",
      "to": "W. Churen",
      "sent": "2023-10-15 17:26"
    },
    "status": {
      "zh": "这是一封已留存的约见邮件；副本中没有 10 月 16 日的到访确认、后来回信或现场照片。",
      "en": "This is a saved appointment email. There's no record here of Churen actually visiting on October 16: no check-in, later reply, or photo from the meeting."
    },
    "chapter": 1
  }
];

export const HINTS = {
  "zh": [
    "周年报道有张照片，看看图注的摄影署名。",
    "搜一下照相馆的名字，店主是谁？",
    "对照备忘中想找的照片，再查看本地邮件中的约见安排。"
  ],
  "en": [
    "There's a photo in the anniversary article. Check the credit beneath it.",
    "Look up the photo studio. Who owns it?",
    "Compare the photo Churen mentions in his notes with the appointment email saved on the computer."
  ]
};

export const DOCUMENTS = [...FIRST_CHAPTER_DOCUMENTS, INTRO_DOCUMENT, ...CHAPTER_TWO_DOCUMENTS, ...CHAPTER_THREE_DOCUMENTS, ...BLOG_DOCUMENTS, ...CHAPTER_FOUR_DOCUMENTS, ...CHAPTER_FIVE_NEWS, ...POLICE_DOCUMENTS, ...CHAPTER_SIX_DOCUMENTS, ...CHAPTER_SEVEN_DOCUMENTS, ...CHAPTER_EIGHT_DOCUMENTS];
export const BY_ID = Object.fromEntries(DOCUMENTS.map(doc => [doc.id, doc]));
// In-game access rules only; static files are not encrypted or server protected.
export const PUBLIC_WEB_DOCUMENTS = Object.freeze(DOCUMENTS.filter(doc => doc.sourceType === 'public_web'));
export const PRIVATE_DOCUMENTS = Object.freeze(DOCUMENTS.filter(doc => ['local_file', 'private_message','private_web'].includes(doc.sourceType)));
export const RETIRED_SOURCES = Object.freeze({});
export const sourceById = id => BY_ID[id];
