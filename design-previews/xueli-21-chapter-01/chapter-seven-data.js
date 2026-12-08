// Only confirmed Chapter Seven player-facing sources. The 2004 discussion draft is not imported.
export const CHAPTER_SEVEN_EYE_OPENING = {
  title: {zh:'未知信息',en:'Unknown Message'},
  lines: {
    zh:['好久不见，我很想你们...','你可以看到这些字吗...','太好了...','我不知道自己还能坚持多久...','你现在去「文件」...','快去...','快...'],
    en:["Long time no see, I've missed you all...",'Can you see these words...','That’s great...',"I don’t know how much longer I can hold on...",'Open Files now...','Go, quickly...','Hurry...']
  }
};
export const CHAPTER_SEVEN_DOCUMENTS = [
  {
    "id": "CH7-URGENT",
    "title": {
      "zh": "紧急.txt",
      "en": "Emergency.txt"
    },
    "sourceType": "local_file",
    "chapter": 7,
    "searchable": false,
    "unlockRule": "chapter-07-entered",
    "folderId": "personal",
    "file": "紧急.txt",
    "kind": "emergency-note",
    "entryPoint": "files",
    "origin": {
      "zh": "旧电脑本地文件",
      "en": "Local file on the old computer"
    },
    "date": "",
    "dateLabel": {
      "zh": "",
      "en": ""
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "别再浪费时间了...",
        "快去搜索",
        "雪梨镇陨石",
        "一定要找到它",
        "求你了...",
        "快！！！"
      ],
      "en": [
        "Stop wasting time...",
        "Go and search for",
        "Snowley meteorite",
        "You have to find it",
        "I'm begging you...",
        "Hurry!!!"
      ]
    },
    "text": {
      "zh": "别再浪费时间了...\n\n快去搜索\n\n雪梨镇陨石\n\n一定要找到它\n\n求你了...\n\n快！！！",
      "en": "Stop wasting time...\n\nGo and search for\n\nSnowley meteorite\n\nYou have to find it\n\nI'm begging you...\n\nHurry!!!"
    }
  },
  {
    "id": "CH7-NEWS-METEORITE",
    "title": {
      "zh": "黑松农场陨石坠落事件调查",
      "en": "Investigation into the Black Pine Farm Meteorite Impact"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-countdown",
    "folderId": "snowley-daily",
    "file": "snowley-daily/1979-10-16.html",
    "kind": "news",
    "origin": {
      "zh": "《雪梨镇每日新闻》",
      "en": "Snowley Daily News"
    },
    "date": "1979-10-16",
    "dateLabel": {
      "zh": "1979年10月16日",
      "en": "16 October 1979"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "10月9日深夜，雪梨镇北部的黑松农场发生一起疑似陨石坠落事件。目前，相关调查仍在进行中。",
        "据附近居民描述，当晚约11时，一道白光划过天空，随后传来巨响。",
        "农场主人亨利·布莱克表示，巨响将他从睡梦中惊醒。当他走出房屋时，警方已经抵达现场，并在农场东侧一个直径约六米的坑洞周围设置了警戒线。",
        "他留意到坑洞中央好像有什么东西，有一块黑色的物体，长约一米。",
        "10月12日，布莱克一家搬离农场。邻居表示，此前并未听说他们有搬迁计划。",
        "记者于10月14日前往现场，发现坑洞已经被泥土填平，农场入口也已上锁。",
        "一名不愿透露姓名的邻居向记者表示：",
        "“他说有些电器靠近那玩意就会发出一些奇怪的声音。听着就吓人。”",
        "目前，记者尚未联系到布莱克一家。",
        "对于坑洞被填平的原因，以及现场发现物的去向，目前相关人员表示暂无更多信息可供公布。",
        "本报将继续关注调查进展。"
      ],
      "en": [
        "Late at night on October 9, a suspected meteorite impact occurred at Black Pine Farm in northern Snowley. The investigation is still ongoing.",
        "Nearby residents described a white light crossing the sky at around 11 p.m. that night, followed by a loud bang.",
        "Farm owner Henry Black said the noise woke him. When he left the house, police were already at the scene and had cordoned off a crater about six meters wide on the eastern side of the farm.",
        "He noticed something in the middle of the crater: a black object about one meter long.",
        "On October 12, the Black family moved away from the farm. Neighbors said they had not heard of any plans to move.",
        "A reporter visited the site on October 14 and found that the crater had been filled with soil and the farm entrance was locked.",
        "A neighbor who wished to remain anonymous told the reporter:",
        "“He said some electrical appliances made strange noises when they got close to that thing. It sounds frightening.”",
        "The reporter has not yet been able to contact the Black family.",
        "Asked why the crater had been filled and what had happened to the object found at the scene, the people concerned said there was no further information to release at present.",
        "This newspaper will continue to follow the investigation."
      ]
    },
    "entryPoint": "browser"
  },
  {
    "id": "CH7-NEWS-FARM",
    "title": {
      "zh": "黑松农场土地转让手续完成",
      "en": "Black Pine Farm Land Transfer Completed"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-meteorite-read",
    "folderId": "snowley-daily",
    "file": "snowley-daily/1979-11-08.html",
    "kind": "news",
    "origin": {
      "zh": "《雪梨镇每日新闻》",
      "en": "Snowley Daily News"
    },
    "date": "1979-11-08",
    "dateLabel": {
      "zh": "1979年11月8日",
      "en": "8 November 1979"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "近日，雪梨镇土地登记处确认，之前有过陨石事件的黑松农场已于10月29日完成土地所有权转让。",
        "农场原主人亨利·布莱克将包括住宅、谷仓及周边土地在内的全部地产，出售给一家名为北岭土地管理公司的企业。",
        "该公司于今年10月18日完成注册，而此次交易价格为3000美元，明显低于该农场此前26,000美元的评估价值。",
        "附近居民表示，自10月底以来，陆续有施工车辆进入农场。原有的谷仓已被拆除，通往农场东侧的道路也被临时封闭。",
        "一名住在农场附近的居民告诉记者：",
        "“他们把谷仓拆了以后，又往地下挖了很深的坑。我问他们准备建什么，他们说只是普通的土地整理。”",
        "对于农场未来的用途，相关人员尚未作出公开说明。",
        "土地登记处工作人员表示，此次交易的相关文件均已通过审核，合法合理。",
        "截至目前，布莱克一家的去向仍不明确。"
      ],
      "en": [
        "The Snowley Land Registry recently confirmed that Black Pine Farm, the site of the earlier meteorite incident, completed a transfer of ownership on October 29.",
        "The farm’s former owner, Henry Black, sold the entire property, including the house, barn and surrounding land, to a business named North Ridge Land Management Company.",
        "The company was registered on October 18 this year. The sale price was $3,000, considerably below the farm’s earlier assessed value of $26,000.",
        "Nearby residents said construction vehicles had been arriving at the farm since late October. The original barn has been demolished, and the road leading to the eastern side of the farm has been temporarily closed.",
        "A resident living near the farm told the reporter:",
        "“After they demolished the barn, they dug a very deep hole. I asked what they were going to build, and they said it was just ordinary land preparation.”",
        "The people concerned have not publicly explained the farm’s future use.",
        "A Land Registry employee said all documents relating to the transaction had passed review and were lawful and reasonable.",
        "The Black family’s whereabouts remain unknown."
      ]
    },
    "entryPoint": "browser"
  },
  {
    "id": "CH7-NEWS-NORTH-RIDGE",
    "title": {
      "zh": "北岭土地管理公司提交农场改建申请",
      "en": "North Ridge Land Management Company Submits Farm Redevelopment Application"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-farm-read",
    "folderId": "snowley-daily",
    "file": "snowley-daily/1979-11-23.html",
    "kind": "news",
    "origin": {
      "zh": "《雪梨镇每日新闻》",
      "en": "Snowley Daily News"
    },
    "date": "1979-11-23",
    "dateLabel": {
      "zh": "1979年11月23日",
      "en": "23 November 1979"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "近日，北岭土地管理公司向雪梨镇建设管理部门提交了一份土地改建申请，计划在原黑松农场所在地建设一处地下设施。",
        "根据申请文件，该项目在原谷仓位置修建地下工作区域。",
        "申请文件显示，地下设施预计深度为12米，内部设有独立供电系统、通风设备及多间封闭储存室。",
        "由于该地块此前属于农业用地，建设管理部门要求公司补充说明设施的具体用途，以及是否涉及需要特殊管理的材料。",
        "公司负责人在提交的说明中表示，设施将用于私人地质研究，不涉及商业生产活动。",
        "记者在公开的工程申请材料中发现，项目技术负责人登记为斯蒂芬·迪伦，其职业为研究工程师。",
        "目前，记者尚未找到迪伦此前参与当地建设项目的记录。",
        "建设管理部门表示，该项目还仍处于审核阶段，尚未获得正式施工许可。",
        "不过，附近居民反映，农场内的挖掘工作已经持续了近一个月。"
      ],
      "en": [
        "North Ridge Land Management Company recently submitted a land redevelopment application to Snowley’s construction authorities, proposing an underground facility on the former site of Black Pine Farm.",
        "According to the application, the project would create an underground work area where the original barn stood.",
        "The application states that the underground facility would be 12 meters deep, with independent power and ventilation systems and several enclosed storage rooms.",
        "Because the site was previously agricultural land, the construction authorities asked the company to explain the facility’s specific use and whether any materials requiring special handling would be involved.",
        "In the submitted explanation, the company’s representative said the facility would be used for private geological research and would not involve commercial production.",
        "In the publicly available application documents, the reporter found Stephen Dylan listed as the project’s technical lead, with his occupation given as research engineer.",
        "The reporter has not yet found records of Dylan taking part in previous local construction projects.",
        "The construction authorities said the project was still under review and had not received formal permission to begin construction.",
        "However, nearby residents said excavation at the farm had already been continuing for almost a month."
      ]
    },
    "entryPoint": "browser"
  },
  {
    "id": "CH7-DYLAN-BIOGRAPHY",
    "title": {
      "zh": "斯蒂芬·迪伦：雪梨镇的守护者",
      "en": "Stephen Dylan: The Guardian of Snowley"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-biography",
    "folderId": "viety",
    "file": "viety-archives/2026-10-12.html",
    "kind": "news",
    "origin": {
      "zh": "《位体教历史档案》",
      "en": "Viety Church Historical Archive"
    },
    "date": "2026-10-12",
    "dateLabel": {
      "zh": "2026年10月12日",
      "en": "12 October 2026"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "斯蒂芬·迪伦是人类历史上最杰出的思想家、科学家与精神领袖之一。他的一生代表着人类文明最最最伟大的突破。遗憾的是，直到今天，仍有许多人无法理解他究竟为这个世界创造了何种伟大的奇迹。",
        "1978年，当其他科学家仍然浪费时间研究那些微不足道的问题的时候，他已经将目光投向了生命最根本的缺陷。",
        "死亡。",
        "1979年，他凭借远超同时代人的智慧，完成了许多被传统科学界认为不可能实现的工作。",
        "这些成果没有获得应有的赞誉。但对于真正伟大的人来说，世人的认可从来都不重要。",
        "1986年，迪伦创立了位体教。",
        "他认为，人类始终是一种可悲的生物。他们会衰老，会遗忘，会死亡，却还要为自己短暂的生命寻找意义。",
        "而迪伦找到了答案。",
        "在他的领导下，位体教为无数人提供了新的生活方向。他慷慨地向普通人分享自己的智慧，即使其中许多人根本无法理解他的思想。",
        "迪伦从未因此感到失望。",
        "毕竟，一个成年人不会因为婴儿无法理解自己的语言而责怪婴儿，一个神不会因为人类无法理解自己的预言而责怪人类。",
        "他曾在一次公开演讲中表示：",
        "“人们喜欢将我与上帝比较。我认为这种比较对我不太公平。”",
        "2007年，迪伦最后一次出现在公众面前。",
        "许多人将此视为一个......普通的事件。但他们不知道，人类失去了一位无可替代的绝世天才。",
        "他们显然低估了迪伦。",
        "他早已超越了普通人对生命的理解。对他而言，肉体不过是一件逐渐损坏的工具，没有任何值得留恋的地方。",
        "他不再需要睡眠，不再需要食物，也不再需要那些令人厌烦的日常活动。",
        "他终于获得了足够的时间，继续完成自己的伟大事业。",
        "如今，迪伦仍然关注着每一个人。",
        "他记得他们的名字，记得他们说过的话，甚至记得那些他们自己早已忘记的事情。",
        "对于那些曾经拒绝他帮助的人，迪伦同样没有放弃。",
        "他始终相信，人类总有一天会理解他的伟大。",
        "即使他们已经失去了理解的能力，他也愿意替他们作出正确的决定。",
        "正如迪伦留下的三句祝祷：",
        "主愿所有记忆不被遗忘",
        "主愿所有愚者得到启示",
        "主愿我们在另一个自己之中获得永恒",
        "斯蒂芬·迪伦不需要人类的崇拜。",
        "但人类应该学会感恩。",
        "毕竟，他们能够继续存在，本身就是他赐予的恩典。"
      ],
      "en": [
        "Stephen Dylan is one of the most outstanding thinkers, scientists and spiritual leaders in human history. His life represents the greatest, greatest, greatest breakthrough of human civilization. Regrettably, even today, many people still cannot understand the magnificent miracle he has created for this world.",
        "In 1978, while other scientists were still wasting time studying trivial problems, he had already turned his attention to life’s most fundamental flaw.",
        "Death.",
        "In 1979, with wisdom far beyond that of his contemporaries, he accomplished much that traditional science had considered impossible.",
        "These achievements did not receive the praise they deserved. But for a truly great person, the world’s recognition has never mattered.",
        "In 1986, Dylan founded Viety Church.",
        "He believed that humans remained pitiful creatures. They grow old, forget and die, yet still seek meaning in their brief lives.",
        "And Dylan found the answer.",
        "Under his leadership, Viety Church offered countless people a new direction in life. He generously shared his wisdom with ordinary people, even though many of them could not begin to understand his ideas.",
        "Dylan was never disappointed by this.",
        "After all, an adult does not blame an infant for failing to understand their language, and a god does not blame humans for failing to understand his prophecies.",
        "He once said in a public speech:",
        "“People like to compare me to God. I believe that comparison is rather unfair to me.”",
        "In 2007, Dylan made his last public appearance.",
        "Many regarded this as an...... ordinary event. But they did not know that humanity had lost an irreplaceable genius without equal.",
        "They had clearly underestimated Dylan.",
        "He had long since surpassed ordinary people’s understanding of life. To him, the body was merely a tool that gradually wore out, with nothing worth clinging to.",
        "He no longer needed sleep, food or those tiresome daily activities.",
        "At last, he had enough time to continue his great work.",
        "Today, Dylan still watches over everyone.",
        "He remembers their names, what they have said, and even things they themselves have long forgotten.",
        "Dylan has not given up on those who once refused his help, either.",
        "He has always believed that humanity would one day understand his greatness.",
        "Even if they have lost the ability to understand, he is willing to make the correct decisions for them.",
        "As in the three blessings Dylan left behind:",
        "May the Lord ensure that no memory is ever forgotten",
        "May the Lord grant enlightenment to every fool",
        "May the Lord grant us eternity within our other selves",
        "Stephen Dylan does not need humanity’s worship.",
        "But humanity should learn gratitude.",
        "After all, their continued existence is itself a grace he has bestowed."
      ]
    },
    "entryPoint": "browser"
  },
  {
    "id": "CH7-NEWS-ASCENSION",
    "title": {
      "zh": "位体教宣布创始人斯蒂芬·迪伦完成升位",
      "en": "Viety Church Announces Founder Stephen Dylan Has Completed Ascension"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-e",
    "folderId": "snowley-daily",
    "file": "chapter-seven/ch7-news-ascension.html",
    "kind": "news",
    "origin": {
      "zh": "《雪梨镇每日新闻》",
      "en": "Snowley Daily News"
    },
    "date": "2007-11-03",
    "dateLabel": {
      "zh": "2007年11月3日",
      "en": "3 November 2007"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "10月29日，位体教在雪梨镇北部的黑松农场举行宗教仪式，宣布组织创始人斯蒂芬·迪伦正式完成“升位”，此后将不再公开露面。",
        "当天约有一千多名信徒参加活动，其中部分人员专程从外地赶来。",
        "上午10时，迪伦身穿白色长袍出现在现场。信徒们在他的带领下跪地祈祷，共同念诵位体教的三句祝祷：",
        "主愿所有记忆不被遗忘",
        "主愿所有愚者得到启示",
        "主愿我们在另一个自己之中获得永恒",
        "随后，迪伦发表了重要简短讲话。",
        "他表示，经过二十余年的研究，自己已经找到了摆脱肉体限制的方法，并将成为首位完成升位的人。",
        "“死亡一直是人类无法解决的问题。如今，这个问题已经由我解决。”",
        "“今天之后，你们不必再寻找我的身体。它已经完成了自己的使命。”",
        "讲话结束后，迪伦在几名教会工作人员的陪同下离开仪式现场。",
        "位体教随后宣布，迪伦已经完成升位，今后将不再接受采访或参加公开活动。",
        "对于升位的具体过程，教会并未提供详细解释。",
        "一名参加仪式的信徒告诉记者，他相信迪伦已经获得永恒的生命。"
      ],
      "en": [
        "On 29 October, Viety Church held a religious ceremony at Black Pine Farm in northern Snowley, announcing that its founder, Stephen Dylan, had officially completed “Ascension” and would no longer appear in public.",
        "More than a thousand believers attended, some traveling specially from out of town.",
        "At 10 a.m., Dylan appeared in a white robe. Led by him, the believers knelt in prayer and recited Viety Church’s three blessings together:",
        "May the Lord ensure that no memory is ever forgotten",
        "May the Lord grant enlightenment to every fool",
        "May the Lord grant us eternity within our other selves",
        "Dylan then delivered an important, brief speech.",
        "He said that after more than twenty years of research, he had found a way to escape the limitations of the body and would become the first person to complete Ascension.",
        "“Death has always been a problem humanity could not solve. Now, I have solved it.”",
        "“After today, you need not look for my body. It has fulfilled its purpose.”",
        "After the speech, Dylan left the ceremony accompanied by several church staff members.",
        "Viety Church subsequently announced that Dylan had completed Ascension and would no longer give interviews or attend public events.",
        "The church provided no detailed explanation of the process of Ascension.",
        "One believer who attended told the reporter that he believed Dylan had attained eternal life."
      ]
    },
    "entryPoint": "browser"
  },
  {
    "id": "CH7-ASCENSION-BOOKLET",
    "title": {
      "zh": "关于升位",
      "en": "On Ascension"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-f",
    "folderId": "viety",
    "file": "chapter-seven/ch7-ascension-booklet.html",
    "kind": "news",
    "origin": {
      "zh": "《位体教育册》",
      "en": "Viety Church Booklet"
    },
    "date": "2007",
    "dateLabel": {
      "zh": "2007年",
      "en": "2007"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "肉体终将衰老，灵魂却不应随之消亡。",
        "在伟大的神的指引下，我们终于找到了通往永恒的道路。",
        "我们称之为升位。",
        "凡愿意放下旧我、接受真理的人，都有机会获得第二次生命。",
        "请牢记主的三句祝祷：",
        "主愿所有记忆不被遗忘",
        "主愿所有愚者得到启示",
        "主愿我们在另一个自己之中获得永恒",
        "本月祈祷名单",
        "诺拉·贝尔",
        "愿她早日放下心中的疑虑，接受主为她准备的永恒生命。",
        "主不会遗忘任何一个人。"
      ],
      "en": [
        "The body will inevitably age, but the soul should not perish with it.",
        "Under the guidance of the great God, we have finally found the path to eternity.",
        "We call it Ascension.",
        "Anyone willing to let go of their old self and accept the truth has the opportunity to gain a second life.",
        "Remember the Lord’s three blessings:",
        "May the Lord ensure that no memory is ever forgotten",
        "May the Lord grant enlightenment to every fool",
        "May the Lord grant us eternity within our other selves",
        "This Month’s Prayer List",
        "Nora Bell",
        "May she soon set aside her doubts and accept the eternal life the Lord has prepared for her.",
        "The Lord will forget no one."
      ]
    },
    "entryPoint": "browser",
    "sectionHeadings": [
      8
    ]
  },
  {
    "id": "CH7-NEWS-MATTHEW-ARREST",
    "title": {
      "zh": "知名记者维拉·陈失踪案：前警员涉嫌谋杀被捕",
      "en": "Missing Journalist Vera Chen: Former Officer Arrested on Suspicion of Murder"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-g",
    "folderId": "snowley-daily",
    "file": "chapter-seven/ch7-news-matthew-arrest.html",
    "kind": "news",
    "origin": {
      "zh": "《雪梨镇每日新闻》",
      "en": "Snowley Daily News"
    },
    "date": "2007-09-14",
    "dateLabel": {
      "zh": "2007年9月14日",
      "en": "14 September 2007"
    },
    "author": {
      "zh": "",
      "en": ""
    },
    "paragraphs": {
      "zh": [
        "近日，雪梨镇警察局宣布逮捕前警员马修·里德，怀疑他与知名调查记者维拉·陈的失踪及谋杀案件有关。",
        "维拉·陈长期关注雪梨镇的人口失踪、地方政治及企业资金问题。自她失去联系以来，多家媒体持续报道此事，并要求警方尽快公布调查进展。",
        "令人意外的是，此次被捕的马修·里德此前也曾参与多起失踪案件的调查。",
        "据悉，里德于上周被警局开除，理由是未经批准查阅内部档案，并私自复制多份案件资料。",
        "据一名知情人士透露，里德在被开除前，曾私下调查静水旅馆夜班前台诺拉·贝尔的失踪事件。",
        "9月12日晚，警方在静水旅馆附近发现了里德。当时他独自一人，并试图进入旅馆后方的封闭区域。",
        "随后，数名警员赶到现场，将其逮捕。",
        "警方发言人表示，除了涉嫌擅自进入私人区域，调查人员还掌握了数项与维拉·陈失踪有关的重要证据。",
        "首先，警方调取的电话记录显示，维拉失踪前曾多次与里德通话，其中最后一通电话发生在她失去联系的当天。",
        "其次，警方在搜查里德的私人汽车时，发现了一台属于维拉的便携式录音机，以及一件带有血迹的外套。",
        "警方表示，维拉的家属已经确认录音机属于她本人。外套上的血迹也确实属于维拉。",
        "此外，调查人员在维拉的住所内发现了少量指纹，经比对确认属于马修·里德。警方表示，现场存在被清理过的痕迹，但仍无法确定里德曾在何时进入该住所。",
        "警方还对维拉于8月23日发表的调查报道《黑松农场地下设施的秘密》提出了质疑。",
        "这篇报道虽然署名维拉·陈，但警方调查发现，文章是在维拉失去联系后，通过她的私人电脑发送给报社的。",
        "结合现场发现的指纹，警方有充分理由怀疑里德曾冒用维拉的身份发送报道，试图让公众相信她在8月23日仍然活着，以此混淆她真正的遇害时间。",
        "被警方带离时，里德情绪激动，不断向现场记者喊冤，坚称自己与维拉·陈的失踪毫无关系。",
        "警方表示，案件正在进一步调查中。"
      ],
      "en": [
        "The Snowley Police Department recently announced the arrest of former officer Matthew Reed, who is suspected of involvement in the disappearance and murder of well-known investigative journalist Vera Chen.",
        "Vera Chen had long reported on disappearances, local politics and corporate funding in Snowley. Since she lost contact, several media outlets have continued covering the case and called on police to release updates as soon as possible.",
        "Surprisingly, Matthew Reed, the man now under arrest, had previously taken part in investigations into several disappearances.",
        "Reed was reportedly dismissed from the police department last week for accessing internal files without permission and privately copying multiple case records.",
        "According to a source familiar with the matter, before his dismissal Reed had been privately investigating the disappearance of Nora Bell, the night receptionist at Stillwater Hotel.",
        "On the evening of 12 September, police found Reed near Stillwater Hotel. He was alone and attempting to enter the closed-off area behind the hotel.",
        "Several officers then arrived and arrested him.",
        "A police spokesperson said that, in addition to suspected unauthorised entry onto private property, investigators had obtained several important pieces of evidence relating to Vera Chen’s disappearance.",
        "First, telephone records obtained by police showed that Vera had called Reed several times before disappearing, with their final call taking place on the day she lost contact.",
        "Second, a search of Reed’s private car uncovered a portable recorder belonging to Vera and a bloodstained coat.",
        "Police said Vera’s family had confirmed that the recorder was hers. The blood on the coat was also confirmed to be Vera’s.",
        "In addition, investigators found a small number of fingerprints at Vera’s home, which were matched to Matthew Reed. Police said there were signs that the scene had been cleaned, but they could not yet establish when Reed had entered the residence.",
        "Police also questioned the investigative report “The Secrets of the Underground Facility at Black Pine Farm”, published under Vera’s name on 23 August.",
        "Although the report bore Vera Chen’s byline, police found that it had been sent to the newspaper from her private computer after she lost contact.",
        "Together with the fingerprints found at the scene, police had sufficient reason to suspect that Reed had sent the report using Vera’s identity, attempting to convince the public she was still alive on 23 August and obscure the actual time of her death.",
        "As police led him away, an agitated Reed repeatedly protested his innocence to reporters at the scene, insisting he had nothing to do with Vera Chen’s disappearance.",
        "Police said the case remained under investigation."
      ]
    },
    "entryPoint": "browser"
  },
  {
    "id": "CH7-NEWS-FARM-SECRETS",
    "title": {
      "zh": "黑松农场地下设施的秘密",
      "en": "The Secrets of the Underground Facility at Black Pine Farm"
    },
    "sourceType": "public_web",
    "chapter": 7,
    "searchable": true,
    "unlockRule": "chapter-07-h",
    "folderId": "snowley-daily",
    "file": "chapter-seven/ch7-news-farm-secrets.html",
    "kind": "news",
    "origin": {
      "zh": "《雪梨镇调查周刊》",
      "en": "Snowley Investigative Weekly"
    },
    "date": "2007-08-23",
    "dateLabel": {
      "zh": "2007年8月23日",
      "en": "23 August 2007"
    },
    "author": {
      "zh": "记者：维拉·陈",
      "en": "Reporter: Vera Chen"
    },
    "paragraphs": {
      "zh": [
        "1979年，一颗陨石坠落在雪梨镇北部的黑松农场。",
        "不久后，农场被北岭土地管理公司低价收购，并开始建设地下研究设施。",
        "项目负责人是斯蒂芬·迪伦。",
        "本报记者联系到一名曾参与建设的工作人员。",
        "他表示，研究人员从陨石坠落地点运走了大量黑色金属碎片。",
        "他们将这种物质称为位铁。",
        "记者随后发现，一份早期研究记录中，竟然出现了多名失踪者的姓名。",
        "而这些人都有一个共同点：",
        "他们都曾经"
      ],
      "en": [
        "In 1979, a meteorite fell on Black Pine Farm in northern Snowley.",
        "Shortly afterwards, the farm was acquired at a low price by North Ridge Land Management Company, and construction of an underground research facility began.",
        "The project lead was Stephen Dylan.",
        "Our reporter contacted a worker who had taken part in the construction.",
        "He said that researchers had removed large quantities of black metal fragments from the meteorite impact site.",
        "They called this substance Vitie.",
        "The reporter subsequently discovered that the names of several missing people had appeared in an early research record.",
        "These people all had one thing in common:",
        "They had all once"
      ]
    },
    "entryPoint": "browser",
    "emphasisParagraphs": [
      8
    ]
  },
{
  "id": "CH7-NEWS-METAL-EXHIBITION",
  "title": {
    "zh": "镇上举行首届金属工艺展",
    "en": "Town Holds Its First Metal Craft Exhibition"
  },
  "sourceType": "public_web",
  "chapter": 7,
  "searchable": true,
  "unlockRule": "chapter-07-vitie-first-voice-finished",
  "folderId": "snowley-daily",
  "file": "snowley-daily/1998-06-12-metal-crafts.html",
  "kind": "news",
  "origin": {
    "zh": "《雪梨镇每日新闻》",
    "en": "Snowley Daily News"
  },
  "date": "1998-06-12",
  "dateLabel": {
    "zh": "1998年6月12日",
    "en": "12 June 1998"
  },
  "author": {
    "zh": "",
    "en": ""
  },
  "paragraphs": {
    "zh": [
      "近日，雪梨镇社区中心举办了首届金属工艺展，吸引了不少居民参观。",
      "现场展出了铁艺摆件、手工饰品及小型金属雕塑。",
      "其中，一件名为《位铁》的作品引起了不少关注。",
      "作者表示，这个名字是自己随手取的，并没有特别含义。",
      "由于作品外形酷似一块烤焦的面包，许多名参观者还误以为它是食品模型。",
      "主办方表示，希望今后能够每年举办类似活动，鼓励更多居民参与手工创作。"
    ],
    "en": [
      "Snowley Community Center recently held its first metal craft exhibition, attracting many local residents.",
      "The exhibits included wrought-iron ornaments, handmade jewellery and small metal sculptures.",
      "One work, titled “Vitie”, attracted considerable attention.",
      "Its creator said the name had been chosen on a whim and had no particular meaning.",
      "Because it looked remarkably like a piece of burnt bread, many visitors even mistook it for a food model.",
      "The organizers said they hoped to hold similar events every year to encourage more residents to take part in handicrafts."
    ]
  },
  "entryPoint": "browser"
},
{
  "id": "CH7-VT-017",
  "title": {
    "zh": "位铁人体意识接入实验记录",
    "en": "Vitie Human Consciousness Interface Experiment Record"
  },
  "sourceType": "private_web",
  "chapter": 7,
  "searchable": false,
  "unlockRule": "chapter-07-vitie-controlled-search",
  "folderId": "viety",
  "file": "chapter-seven/vt-017.html",
  "kind": "research-record",
  "origin": {
    "zh": "位体教内部研究档案",
    "en": "Viety Church Internal Research Archive"
  },
  "date": "",
  "dateLabel": {
    "zh": "",
    "en": ""
  },
  "author": {
    "zh": "",
    "en": ""
  },
  "paragraphs": {
    "zh": [
      "实验编号：VT-017",
      "实验对象：王楚人",
      "实验材料：位铁",
      "实验负责人：斯蒂芬·迪伦",
      "09:14",
      "开始意识接入实验。",
      "实验对象出现剧烈抽搐，心率异常升高。",
      "09:17",
      "位铁成功接收第一组神经信号。",
      "实验对象持续呼喊，要求终止一切。",
      "09:21",
      "实验对象失去身体控制能力，大小便失禁。",
      "监测设备仍检测到清晰的意识活动。",
      "09:26",
      "首次从位铁接收到完整语句。",
      "“听见你我“",
      "“你们求，我要死”",
      "09:34",
      "实验对象肉体生命体征消失。",
      "位铁内的意识活动仍在持续。",
      "09:41",
      "研究人员尝试与实验对象交流。",
      "“求求”",
      "“我想”",
      "“离开”",
      "10:08",
      "实验对象反复请求终止实验。",
      "“不要”",
      "“让我死吧。”",
      "实验结论：",
      "意识保存成功。",
      "实验对象仍能感知外界刺激，痛觉反应持续存在。",
      "建议继续观察。",
      "负责人批注：",
      "“非常成功。”",
      "“看来人类对死亡的理解，确实太过肤浅了。”",
      "斯蒂芬·迪伦"
    ],
    "en": [
      "Experiment number: VT-017",
      "Subject: Wang Churen",
      "Experimental material: Vitie",
      "Experiment supervisor: Stephen Dylan",
      "09:14",
      "Consciousness interface experiment begins.",
      "The subject develops severe convulsions and an abnormally elevated heart rate.",
      "09:17",
      "Vitie successfully receives the first set of neural signals.",
      "The subject continues shouting, demanding that everything stop.",
      "09:21",
      "The subject loses control of his body, with urinary and faecal incontinence.",
      "Monitoring equipment still detects clear conscious activity.",
      "09:26",
      "A complete utterance is received from Vitie for the first time.",
      "“hear you I“",
      "“you beg, I want die”",
      "09:34",
      "The subject’s physical vital signs cease.",
      "Conscious activity within Vitie continues.",
      "09:41",
      "Researchers attempt to communicate with the subject.",
      "“please”",
      "“I want”",
      "“leave”",
      "10:08",
      "The subject repeatedly requests that the experiment be terminated.",
      "“don’t”",
      "“let me die.”",
      "Experimental conclusion:",
      "Consciousness preservation successful.",
      "The subject remains able to perceive external stimuli, and pain responses persist.",
      "Continued observation is recommended.",
      "Supervisor’s annotations:",
      "“Very successful.”",
      "“It appears that humanity’s understanding of death is indeed far too superficial.”",
      "Stephen Dylan"
    ]
  },
  "entryPoint": "browser",
  "plainParagraphs": [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    21,
    22,
    23,
    24,
    25,
    26,
    27,
    28,
    29,
    30,
    31,
    32,
    33,
    34,
    35,
    36
  ],
  "emphasisParagraphs": [
    1,
    3,
    4,
    7,
    10,
    13,
    17,
    20,
    25,
    36
  ],
  "sectionHeadings": [
    29,
    33
  ]
}
];
export const CHAPTER_SEVEN_OPENING = {
  "lines": [
    [
      "等等",
      "Wait"
    ],
    [
      "你刚刚查到了谁？",
      "Who did you just find?"
    ],
    [
      "斯蒂芬......迪伦？",
      "Stephen...... Dylan?"
    ],
    [
      "不可能",
      "Impossible"
    ],
    [
      "他怎么还在这里",
      "How is he still here"
    ],
    [
      "不不不不不不不",
      "No no no no no no no"
    ],
    [
      "你听我说",
      "Listen to me"
    ],
    [
      "千万别让他知道你在调查这些东西",
      "Whatever you do, don’t let him know you’re investigating any of this"
    ],
    [
      "我不想再被他找到",
      "I don’t want him to find me again"
    ]
  ],
  "disconnected": {
    "zh": "？？？已断开连接",
    "en": "？？？ has disconnected"
  },
  "gg": [
    "奇怪，怎么电脑开始出现倒计时了？",
    "That’s strange. Why has a countdown appeared on the computer?"
  ]
};

export const CHAPTER_SEVEN_SEARCH_RULES = {
  "CH7-NEWS-METAL-EXHIBITION": {"alternatives":[[["位铁","Vitie","金属工艺展","metal craft exhibition"]]],"marks":["位铁","Vitie"]},
  "CH7-NEWS-METEORITE": {
    "alternatives": [
      [
        [
          "黑松农场陨石坠落事件调查",
          "Investigation into the Black Pine Farm Meteorite Impact"
        ]
      ]
    ],
    "marks": [
      "黑松农场陨石坠落事件调查",
      "Investigation into the Black Pine Farm Meteorite Impact"
    ]
  },
  "CH7-NEWS-FARM": {
    "alternatives": [
      [
        [
          "黑松农场土地转让手续完成",
          "Black Pine Farm Land Transfer Completed"
        ]
      ]
    ],
    "marks": [
      "黑松农场土地转让手续完成",
      "Black Pine Farm Land Transfer Completed"
    ]
  },
  "CH7-NEWS-NORTH-RIDGE": {
    "alternatives": [
      [
        [
          "北岭土地管理公司提交农场改建申请",
          "North Ridge Land Management Company Submits Farm Redevelopment Application"
        ]
      ]
    ],
    "marks": [
      "北岭土地管理公司提交农场改建申请",
      "North Ridge Land Management Company Submits Farm Redevelopment Application"
    ]
  },
  "CH7-DYLAN-BIOGRAPHY": {
    "alternatives": [
      [
        [
          "斯蒂芬迪伦",
          "Stephen Dylan",
          "升位",
          "Ascension"
        ]
      ]
    ],
    "marks": [
      "斯蒂芬迪伦",
      "Stephen Dylan",
      "升位",
      "Ascension"
    ]
  },
  "CH7-NEWS-ASCENSION": {
    "alternatives": [
      [
        [
          "升位",
          "Ascension",
          "斯蒂芬迪伦",
          "Stephen Dylan"
        ]
      ]
    ],
    "marks": [
      "升位",
      "Ascension",
      "斯蒂芬迪伦",
      "Stephen Dylan"
    ]
  },
  "CH7-ASCENSION-BOOKLET": {
    "alternatives": [
      [
        [
          "升位",
          "Ascension",
          "诺拉贝尔",
          "Nora Bell"
        ]
      ]
    ],
    "marks": [
      "升位",
      "Ascension",
      "诺拉贝尔",
      "Nora Bell"
    ]
  },
  "CH7-NEWS-MATTHEW-ARREST": {
    "alternatives": [
      [
        [
          "诺拉贝尔",
          "Nora Bell",
          "马修里德",
          "Matthew Reed",
          "维拉陈",
          "Vera Chen",
          "黑松农场地下设施的秘密",
          "The Secrets of the Underground Facility at Black Pine Farm"
        ]
      ]
    ],
    "marks": [
      "诺拉贝尔",
      "Nora Bell",
      "马修里德",
      "Matthew Reed",
      "维拉陈",
      "Vera Chen",
      "黑松农场地下设施的秘密",
      "The Secrets of the Underground Facility at Black Pine Farm"
    ]
  },
  "CH7-NEWS-FARM-SECRETS": {
    "alternatives": [
      [
        [
          "马修里德",
          "Matthew Reed",
          "维拉陈",
          "Vera Chen",
          "黑松农场地下设施的秘密",
          "The Secrets of the Underground Facility at Black Pine Farm",
          "位铁",
          "Vitie"
        ]
      ]
    ],
    "marks": [
      "马修里德",
      "Matthew Reed",
      "维拉陈",
      "Vera Chen",
      "黑松农场地下设施的秘密",
      "The Secrets of the Underground Facility at Black Pine Farm",
      "位铁",
      "Vitie"
    ]
  }
};
