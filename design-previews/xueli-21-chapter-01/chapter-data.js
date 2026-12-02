import { INTRO_DOCUMENT } from './intro-note.js';
import { CHAPTER_TWO_DOCUMENTS } from './chapter-two-data.js';
import { CHAPTER_THREE_DOCUMENTS, BLOG_DOCUMENTS } from './chapter-three-data.js';
// Only player-facing copy is imported. Production instructions remain in handoff/.
export const CONTENT_REVISION = 'snowley-chapters-01-03-issue-2';

export const ASSETS = {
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
  "chapter": {
    "zh": "约好的下午",
    "en": "The Agreed Afternoon"
  },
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
    "en": "Who took the photograph in the Weekly?"
  },
  "afterProfile": {
    "zh": "对照本地备忘、摄影署名、商户目录和约见邮件。",
    "en": "Compare the local notes, photo credit, business directory and appointment email."
  },
  "afterEmail": {
    "zh": "他原本约了谁、去哪儿、看什么？",
    "en": "Who was he going to meet, where, and for what?"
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
    "en": "What was he looking for?"
  },
  "submit": {
    "zh": "记下来",
    "en": "Write it down"
  },
  "empty": {
    "zh": "先写上你查到的内容，可以只用几个字。",
    "en": "Write down what you've found. A few words will do."
  },
  "noResults": {
    "zh": "公开资料中没有找到。私人文件请到文件夹中查看。",
    "en": "No public sources found. Check Files for private documents."
  },
  "success": {
    "zh": "记下这条调查推断了，仍不能证明他实际到访。",
    "en": "Saved as an investigative inference. We still don't know whether he went."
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
    "en": "That name doesn't match yet. Check the photo credit and the shop profile."
  },
  "placeError": {
    "zh": "要写具体那家店，不能只写“雪梨镇”。",
    "en": "Name the shop, not just the town or street."
  },
  "purposeError": {
    "zh": "要具体一点，他找的是哪一张照片或什么原件？",
    "en": "Be more specific. Which photograph or original did he want?"
  }
};

export const OPENING = [
  {
    "zh": "在吗？",
    "en": "You there?"
  },
  {
    "zh": "我在闲鱼买的那台旧电脑到了。",
    "en": "The old computer I bought on Xianyu has arrived."
  },
  {
    "zh": "雪梨镇寄来的，现在放在我家。",
    "en": "It came from Snowley. It is at my place now."
  },
  {
    "zh": "大概是08年前后的型号，不过硬盘后来换过，里面还有2023年的文件。",
    "en": "It is a model from around 2008, but the hard drive was replaced later. There are files from 2023 on it."
  },
  {
    "zh": "我把那台电脑开起来了。",
    "en": "I have started that computer up."
  },
  {
    "zh": "里面东西还挺多的，好像还有楚人以前存的资料。",
    "en": "There is quite a lot on it. Some of it looks like things Churen saved."
  },
  {
    "zh": "不过我也不敢确定是不是他的。",
    "en": "But I cannot be sure it is his."
  },
  {
    "zh": "我弄了个远程连接，你自己进去看看吧。",
    "en": "I have set up a remote connection. Go in and take a look yourself."
  },
  {
    "zh": "对了，里面的文件我没动，别给我全删了啊。",
    "en": "By the way, I have left the files alone. Do not go deleting everything."
  }
];

export const ENDING = [
  {
    "zh": "所以他原本约了10月16日下午三点去青鸟照相馆，看那张合影。我们先记这个吧，至于他有没有去，现在还说不准。",
    "en": "So he had arranged to go to Bluebird Photo at three on October 16 to see that group photograph. Let’s record that for now. We still cannot say whether he actually went."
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
        "10/15, Sunday",
        "Last class, the tutor said my topic was getting too broad and unfocused again. She criticised me for saying just last week that I would only photograph old shop signs, when today's PowerPoint suddenly included all sorts of things—maps, hotels and tourist ads from thirty years ago. After class, she told me to choose one photograph first and at least find out who took it before talking about “local memory.”",
        "So I chose the staff group photograph from Stillwater Hotel's nineteenth anniversary. The version online is too small, and many faces are unclear. It would be good to find the paper photograph and original negative; at least I could establish what this group photograph originally looked like.",
        "Tomorrow I absolutely, absolutely, absolutely have to remember to charge the camera battery. And don't forget the card reader. When I get back to Chicago, remember to buy Bond a coffee and take him out for a meal.",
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
      "en": "Stillwater Hotel holds its nineteenth-anniversary gathering"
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
      "en": "Some staff members and regular guests posed for a group photograph at the hotel on Saturday, to be kept as a memento."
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
        "Stillwater Hotel held a gathering on Saturday afternoon to celebrate its nineteenth anniversary. The hotel invited not only current employees, but also several former employees and some regular holiday guests. It had rained that afternoon, so the refreshments originally planned for the courtyard were moved to the porch, and the group photograph was taken more than half an hour later than planned.",
        "The hotel opened in 1987 and is on the western side of Snowley's old lake district. There is no large conference centre here; most guests are weekend visitors or people who like to fish by the lake.",
        "The hotel restaurant began preparing food at noon. Ruth, the supervisor, said weekends were always busy, so several staff members working shifts could only join the gathering once they had more or less finished their work. This delayed the photographs for a long time.",
        "“We'd arranged to take the photograph at half past three, but we couldn't get everyone together. Still, there was nothing we could do. For something this important, of course it's better to wait until everyone is here,” Ruth said.",
        "Regular guest Robert Walsh and his wife also attended. They said there had not been nearly as many signs pointing to the lake near the hotel when they first visited in the early 1990s. Although they visited less often after their children grew up, they still tried to arrange a visit every summer.",
        "After four o'clock that afternoon, the weather cleared, and staff and guests stood in groups on the steps in front of the hotel to have their photographs taken. Bluebird Photo on Birch Street was responsible for the group photograph. The photographer first took a picture of everyone together, then took additional photographs of a few staff members who had missed the first one.",
        "After the gathering, the restaurant served dinner guests as usual. The hotel said the anniversary photograph was expected to arrive the following week, and copies would also be mailed to several former employees who had returned that day to see their colleagues."
      ]
    },
    "caption": {
      "zh": "静水旅馆员工与部分来宾在 9 月 23 日周年聚会中合影。摄影：J.W. / 青鸟照相馆（Bluebird Photo）。本页为缩印件，照片将在旅馆餐厅展示，底片由照相馆保留。",
      "en": "Stillwater Hotel staff and some guests pose at the anniversary gathering on September 23. Photograph: J.W. / Bluebird Photo. This page shows a reduced-size reproduction. The photograph will be displayed in the hotel restaurant, and the negative will be kept by the photography shop."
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
      "en": "Bluebird Photo still prints old photographs for local residents"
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
      "en": "June Ward has run the small shop on Birch Street for more than thirty years, and more and more customers are bringing in old albums."
    },
    "figure": "portrait-june",
    "paragraphs": {
      "zh": [
        "桦树街的青鸟照相馆还在营业。这也是如今镇上唯一的一家冲洗胶卷和拍证件照的店。所以来问旧照片的人变得越来越多了。",
        "店主朱恩 沃德（June Ward）从八十年代末就在这里工作。她说，虽然现在买胶卷的人远不如以前多，但是常有人过来让我们还原照片。",
        "朱恩早年常给周刊供照片，照片下面的署名一般只写 J.W.。记者问她为什么没有写全名，她说当时照片下方留的位置不大，而且镇子不大，所以镇上报社知道怎么联系她。",
        "她保存的相册里有婚礼、校队和商店开张时的合影，也有静水旅馆在 2006 年举办十九周年聚会时拍的那张员工照。旅馆 2007 年停业后，一位曾在餐厅工作的员工把原来挂在餐厅的纸质合影送到店里，请她暂时代为保管，但到目前都还没来取。",
        "最近来店里找老照片的还有学生。朱恩说，她十分愿意也乐意让人查看店里还保存着的老照片，但希望对方提前说明要找哪一年的哪张照片，以免花一个下午翻错盒子。下个月她将在图书馆参加一场活动，向大家介绍这些老照片是如何诞生的。",
        "青鸟照相馆的营业时间没有因为这次采访而改变。记者离开时，柜台上仍堆着几只待领取的纸袋；有位顾客打电话来，问照片能不能下周再拿。朱恩在登记本上记下姓名，让对方有空再来。"
      ],
      "en": [
        "Bluebird Photo on Birch Street is still open. It is now the only shop in town that develops film and takes ID photographs, so more and more people are coming in to ask about old photographs.",
        "The owner, June Ward, has worked here since the late 1980s. She said that although far fewer people buy film now than before, customers often come in to have photographs restored.",
        "June used to supply photographs to the Weekly, usually credited simply as J.W. When asked why she did not use her full name, she said there had not been much space under the photographs, and the town was small, so the newspaper knew how to contact her.",
        "Her albums include group photographs from weddings, school teams and shop openings, as well as the staff photograph taken at Stillwater Hotel's nineteenth-anniversary gathering in 2006. After the hotel closed in 2007, a former restaurant employee brought the paper group photograph that had hung in the restaurant to the shop and asked her to look after it for a while. They still have not come back to collect it.",
        "Students have also been coming to the shop recently to look for old photographs. June said she was very willing and happy to let people look through the old photographs still kept in the shop, but hoped they would say in advance which year and which photograph they wanted, so no one spent an afternoon searching the wrong box. Next month she will take part in an event at the library to explain how these old photographs were made.",
        "The shop's opening hours have not changed because of the interview. When the reporter left, several paper bags were still waiting to be collected on the counter. A customer called to ask whether they could pick up their photographs the following week instead. June wrote down the customer's name in her register and told them to come when they had time."
      ]
    },
    "caption": {
      "zh": "朱恩 沃德在青鸟照相馆整理取件袋。她为早期报刊照片使用过 J.W. 的署名。",
      "en": "June Ward sorts collection envelopes at Bluebird Photo. She used the credit J.W. on her early newspaper photographs."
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
      "zh": "桦树街商户目录（2023 年秋季）",
      "en": "Birch Street business directory — Autumn 2023"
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
        "本季目录由商户自行核对营业时间和联系方式。节日营业安排或临时休息请以各店门口公告为准。以下仅列镇中心桦树街的几家小店。",
        "青鸟照相馆 / Bluebird Photo  \n经营者：朱恩 沃德（June Ward）  \n地址：桦树街 6 号 / 6 Birch Street  \n周一至周六 13:00–18:00，周日休息。胶卷冲印、旧照片翻拍、证件照、相机配件。查询多年前的底片，请先与店主约时间。",
        "Maggie’s Diner  \n桦树街 2 号。早餐 7:00 开始，星期三休息。供应煎饼、鸡蛋、咖啡和当天做的派。周末午饭时可能需要等位。",
        "阿尔自行车修理 / Al’s Bicycle Repair  \n桦树街 11 号后院。工作日下午接补胎、换链条和刹车调整；从建筑右侧的小门进去，前门属于隔壁住户。",
        "Second Turn Books  \n桦树街 14 号。二手书、地图和旧杂志。星期六下午接受少量书籍交换，谢绝整箱没有整理过的杂志。",
        "编辑说明：本版信息于九月底收集；价格、预约与库存不在目录核实范围内。"
      ],
      "en": [
        "The businesses listed here checked their own hours and contact details for the autumn edition. Holiday hours and temporary closures may be posted at the shop. The following listings cover selected Birch Street businesses in the town centre.",
        "Bluebird Photo  \nOwner: June Ward  \nAddress: 6 Birch Street  \nMonday–Saturday, 1:00–6:00 p.m.; closed Sundays. Film processing, reproduction of older prints, passport photographs, camera accessories. Please arrange a time with the owner before asking to inspect negatives from previous years.",
        "Maggie's Diner  \n2 Birch Street. Breakfast from 7:00 a.m.; closed Wednesdays. Pancakes, eggs, coffee and freshly made pies. There may be a short wait at weekend lunchtimes.",
        "Al's Bicycle Repair  \nRear of 11 Birch Street. Weekday afternoon puncture repairs, chains and brake adjustments. Enter by the small gate to the right of the building; the front door belongs to a different resident.",
        "Second Turn Books  \n14 Birch Street. Used books, maps and old magazines. Small quantities of books accepted for exchange on Saturday afternoons. Please do not bring unsorted boxes of magazines.",
        "Editor's note: Information was collected in late September. Prices, appointments and stock availability are not verified by this directory."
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
      "en": "Letter: Please keep the riverside bench where it is"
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
        "I'm writing about the council's proposed work on the riverside path, announced last week. The notice says the bench by the willow tree may be moved to the car park entrance. I understand that the path needs repairing and there must be room for the work, but I hope the bench won't stay in that new location afterwards.",
        "It gets more use than people might think. Walkers stop there, and parents sometimes sit and wait for their children's lift after school. It is in the shade during the summer, unlike the entrance to the car park. My neighbour has trouble walking long distances and usually rests there before coming back along the path. Without it, he may simply walk a shorter route.",
        "I know the bench itself needs attention. One of the boards on the right is lifting at the edge and much of the paint has come off the armrest. If the council is repairing the path, I would like these problems fixed as part of the work. The suggested new position might be wider, but it's very close to cars turning into the car park.",
        "The notice does not say whether the bench would eventually return. I rang the town office and was told the final arrangement depends on the work schedule. I hope somebody will ask the people who regularly use this path before making that decision, and explain the difference between moving the bench temporarily and removing it for good.",
        "I'm happy to help clear leaves beside the path on a weekend if volunteers are needed. I will leave moving the bench to somebody with the right equipment.",
        "Annie Baker  \nRiverbend Road"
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
        "The camera bag is still wet today. I forgot to open it up to dry when I got home yesterday. It stinks.",
        "We went over the scope of the project again in class. The tutor said my idea of photographing old shop signs was good, but I shouldn't try to add another topic every time I found an old photograph.",
        "GG sent me a picture of his lunch at noon and said the fried chicken from this place finally wasn't half raw. Bond asked how many coffees I still owed him. I told him that was beyond my maths skills.",
        "Mum called in the evening, asking whether it was cold, whether I still had my thick coat, and reminding me to put on more layers. My younger sister grabbed the phone to show me the cardboard dog she had made that day. I said it was actually really cute, but she thought I'd answered too quickly and held the dog up to the camera again so I could take a proper look.",
        "She sent me a photograph of it afterwards. One of the dog's ears was folded over, which made it even cuter, so I took a screenshot and saved it on my computer, thinking I could make a little charm for my camera bag later. She'd probably be happy all day if I actually hung it on there and she found out.",
        "Tomorrow I'll start by renaming the assignment images by date. Right now the folder has final2, final-new and final-new-really, and I don't even know where the real final version is. Also, stop leaving the camera bag on the kitchen chair to dry. It never dries there."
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
      "en": "Re: the hotel group photograph"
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
        "I've found the photograph you wanted. It is the staff group photograph that matches the thumbnail you sent me. Both the paper photograph and the original negative are still here. The version online is too small; you can come and see a clear print yourself.",
        "Come at three in the afternoon tomorrow (Monday). I'll be at Bluebird Photo, 6 Birch Street. My shop has a sky-blue door, so it shouldn't be hard to find.",
        "I also have to collect some photographs for a customer that afternoon, so I may have to keep you waiting a few minutes.",
        "If the time changes, or if you have any particular requests, just reply to this email.",
        "Best wishes,\nJune"
      ]
    },
    "mail": {
      "from": "J. Ward",
      "to": "W. Churen",
      "sent": "2023-10-15 17:26"
    },
    "status": {
      "zh": "这是一封已留存的约见邮件；副本中没有 10 月 16 日的到访确认、后来回信或现场照片。",
      "en": "This is a saved appointment email. This local copy includes no October 16 check-in, subsequent reply or photograph documenting an actual visit."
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
    "There's a photograph in the anniversary article. Check the credit.",
    "Search the photography shop's name. Who runs it?",
    "Compare the photograph described in the notes with the appointment in the local mail."
  ]
};

export const DOCUMENTS = [...FIRST_CHAPTER_DOCUMENTS, INTRO_DOCUMENT, ...CHAPTER_TWO_DOCUMENTS, ...CHAPTER_THREE_DOCUMENTS, ...BLOG_DOCUMENTS];
export const BY_ID = Object.fromEntries(DOCUMENTS.map(doc => [doc.id, doc]));
// In-game access rules only; static files are not encrypted or server protected.
export const PUBLIC_WEB_DOCUMENTS = Object.freeze(DOCUMENTS.filter(doc => doc.sourceType === 'public_web'));
export const PRIVATE_DOCUMENTS = Object.freeze(DOCUMENTS.filter(doc => ['local_file', 'private_message'].includes(doc.sourceType)));
export const RETIRED_SOURCES = Object.freeze({});
export const sourceById = id => BY_ID[id];
