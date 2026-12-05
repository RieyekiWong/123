import {CHAPTER_FIVE_SIDE_NEWS} from './chapter-five-side-data.js';
import {CHAPTER_FIVE_PUBLIC,POLICE_MAINLINE_DOCUMENTS} from './chapter-five-mainline-data.js';

// Author PDF supplies news 1–3; the subsequent user message supplies the optional Frank profile.
const OPENING_NEWS = [
  {
    "id": "CH5-01",
    "contentId": "CH5-01",
    "chapter": 5,
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "unresolved-cases",
    "unlockRule": "chapter-05-open",
    "kind": "news",
    "date": "2007-06-08",
    "dateLabel": {
      "zh": "2007年6月8日",
      "en": "8 June 2007"
    },
    "title": {
      "zh": "警方弄丢命案证物，死者母亲怒斥办事不力！",
      "en": "Police Lose Homicide Evidence? Victim’s Mother Slams Their Handling of the Case!"
    },
    "origin": {
      "zh": "雪梨镇晚报",
      "en": "Snowley Evening News"
    },
    "author": {
      "zh": "雪梨镇晚报",
      "en": "Snowley Evening News"
    },
    "file": "snowley-chapter-five-news-01.html",
    "paragraphs": {
      "zh": [
        "上个月，来自俄亥俄州的保罗·米勒被发现死于雪梨镇郊外一辆被盗轿车的后备箱内。",
        "近日，保罗的母亲向记者表示，警方返还的遗物中，少了一台儿子随身携带的银色袖珍录音机。",
        "「他去雪梨镇之前还专门给我看过！说以后工作上的事情都要录下来，免得自己记不住！」",
        "她要求查看完整的证物清单，但警方以案件仍在调查为由拒绝公开相关内容。",
        "负责此案的警员马修·里德回应，警方正在努力调查中。",
        "然而，保罗的母亲透露，自己已经连续三次联系警局，每次得到的答复都不一样。",
        "「第一次说没找到，第二次说还在努力调查，第三次竟然质问我是不是记错了！」",
        "记者随后联系雪梨镇警察局，工作人员表示，目前没有证据证明任何证物在保管期间遗失。",
        "截至发稿时，案件仍未有嫌疑人被捕。"
      ],
      "en": [
        "Last month, Paul Miller from Ohio was found dead in the trunk of a stolen car outside Snowley.",
        "Recently, Paul’s mother told reporters that a silver pocket recorder her son always carried was missing from the belongings the police returned.",
        "“He even showed it to me before he went to Snowley! He said he would record everything at work so he wouldn’t forget!”",
        "She asked to see the complete evidence list, but police refused to release it, saying the case was still under investigation.",
        "Officer Matthew Reed, who is handling the case, said police were working hard on the investigation.",
        "However, Paul’s mother revealed that she had contacted the station three times and received a different answer each time.",
        "“First they said they hadn’t found it, then they said they were still investigating, and the third time they actually asked whether I’d remembered it wrong!”",
        "Reporters then contacted the Snowley Police Department. A member of staff said there was currently no evidence that any item had gone missing while in custody.",
        "At the time of publication, no suspect had been arrested."
      ]
    },
    "searchTerms": [
      "保罗米勒",
      "Paul Miller",
      "马修里德",
      "Matthew Reed"
    ],
    "manualFiling": true
  },
  {
    "id": "CH5-02",
    "figure": "photo-recorder-help",
    "photoAfterParagraph": 2,
    "contentId": "CH5-02",
    "chapter": 5,
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "weekly",
    "unlockRule": "chapter-05-open",
    "kind": "news",
    "date": "2007-06-15",
    "dateLabel": {
      "zh": "2007年6月15日",
      "en": "15 June 2007"
    },
    "title": {
      "zh": "录音机里传出求救声？二手店老板吓得报警！",
      "en": "Cries for Help from a Recorder? Secondhand Shop Owner Calls the Police!"
    },
    "origin": {
      "zh": "雪梨镇周刊",
      "en": "Snowley Weekly"
    },
    "author": {
      "zh": "雪梨镇周刊",
      "en": "Snowley Weekly"
    },
    "file": "snowley-chapter-five-news-02.html",
    "paragraphs": {
      "zh": [
        "一台银色袖珍录音机，差点把二手店老板吓出心脏病！",
        "本周一，橡树街旧货店收到一批旧电器。其中一台录音机外壳有明显划痕，电池盖还用胶带固定着。",
        "老板弗兰克·戴维斯原本打算试试机器还能不能用，没想到按下播放键后，里面竟然传出一名男子急促的声音：",
        "「别开门！别开门！千万别让他们......」",
        "紧接着是一阵杂音，随后录音就中断了。",
        "弗兰克起初以为这只是某个人弄的恶作剧，但他随后发现录音机背面贴着一张手写标签：",
        "P. MILLER",
        "这让他想起最近发生的保罗·米勒命案，于是他立即联系了警方。",
        "警方随后带走了录音机，并要求店主暂时不要向外界透露这个录音内容。"
      ],
      "en": [
        "A silver pocket recorder nearly gave a secondhand shop owner a heart attack!",
        "On Monday, the Oak Street Secondhand Shop received a batch of old electrical appliances. One recorder had obvious scratches on its casing, and its battery cover was held in place with tape.",
        "The owner, Frank Davis, had planned to check whether it still worked. But when he pressed play, an urgent male voice came from the machine:",
        "“Don’t open the door! Don’t open the door! Whatever you do, don’t let them......”",
        "A burst of noise followed, and then the recording cut out.",
        "Frank initially thought it was someone’s prank, but then he found a handwritten label on the back of the recorder:",
        "P. MILLER",
        "It reminded him of the recent Paul Miller homicide, so he immediately contacted the police.",
        "Police later took the recorder away and asked the owner not to disclose the recording’s contents for the time being."
      ]
    },
    "searchTerms": [
      "银色袖珍录音机",
      "silver pocket recorder",
      "保罗米勒 录音机",
      "Paul Miller recorder"
    ]
  },
  {
    "id": "CH5-03",
    "contentId": "CH5-03",
    "chapter": 5,
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "weekly",
    "unlockRule": "chapter-05-open",
    "kind": "news",
    "date": "2007-06-21",
    "dateLabel": {
      "zh": "2007年6月21日",
      "en": "21 June 2007"
    },
    "title": {
      "zh": "警局证物标签流入旧货店？",
      "en": "Police Evidence Tag Turns Up in a Secondhand Shop?"
    },
    "origin": {
      "zh": "雪梨镇周刊",
      "en": "Snowley Weekly"
    },
    "author": {
      "zh": "雪梨镇周刊",
      "en": "Snowley Weekly"
    },
    "file": "snowley-chapter-five-news-03.html",
    "paragraphs": {
      "zh": [
        "橡树街旧货店最近真是麻烦不断。",
        "继上周发现疑似属于命案死者保罗·米勒的录音机后，店主弗兰克·戴维斯又向记者透露，警方在取走机器时，发现了贴在电池盖内侧的一张黄色纸片。",
        "“我记得上面好像写了EV-什么什么的”",
        "记者咨询了一名退休警员。对方表示如果带有EV的编号，很有可能是用于证物登记的。",
        "令人感动奇怪的是，警方此前一直表示，没有证据证明保罗的录音机在保管期间遗失。",
        "面对记者追问，雪梨镇警察局拒绝进一步回应。"
      ],
      "en": [
        "The Oak Street Secondhand Shop has certainly had its share of trouble lately.",
        "After last week’s discovery of a recorder thought to have belonged to homicide victim Paul Miller, owner Frank Davis told reporters that police had found a yellow slip of paper inside the battery cover when collecting the machine.",
        "“I remember it said something like EV-something-or-other”",
        "A reporter consulted a retired officer, who said a code containing EV was likely to be used for registering evidence.",
        "Oddly enough, police had previously insisted that there was no evidence Paul’s recorder had gone missing while in custody.",
        "When pressed by reporters, the Snowley Police Department declined to comment further."
      ]
    },
    "searchTerms": [
      "橡树街旧货店",
      "Oak Street Secondhand Shop",
      "Oak Street second-hand shop"
    ]
  },
  {
    "id": "CH5-04",
    "contentId": "CH5-04",
    "chapter": 5,
    "sourceType": "public_web",
    "entryPoint": "browser",
    "folderId": "weekly",
    "unlockRule": "chapter-05-open",
    "kind": "news",
    "optional": true,
    "date": "2004-08-19",
    "dateLabel": {
      "zh": "2004年8月19日",
      "en": "19 August 2004"
    },
    "title": {
      "zh": "全镇秘密一夜曝光！",
      "en": "The Whole Town’s Secrets Exposed in One Night!"
    },
    "origin": {
      "zh": "雪梨镇周刊",
      "en": "Snowley Weekly"
    },
    "author": {
      "zh": "雪梨镇周刊",
      "en": "Snowley Weekly"
    },
    "file": "snowley-chapter-five-frank-davis.html",
    "paragraphs": {
      "zh": [
        "橡树街旧货店老板弗兰克·戴维斯近日被镇上全部婚礼场地列入到永久黑名单。",
        "原因是他上周参加了一场婚礼，结果差点让新郎新娘当场离婚。",
        "事情起初还十分正常。",
        "弗兰克坐在宾客席上，突然认出新娘的父亲，便兴奋地向身边的人介绍，哪怕：",
        "「这家伙年轻时可厉害了！我以前知道他可以同时跟六七个女人交往。」",
        "坐在他旁边的正是新娘的母亲。",
        "随后，弗兰克又告诉新郎，他的新娘曾经在高中时暗恋过其中一位伴郎。",
        "然而，真正的灾难发生在婚礼致辞环节。",
        "弗兰克抢过麦克风，宣布自己准备给新人一个惊喜。",
        "「我知道你们俩偷偷准备了什么！放心，我绝对不会告诉别人！」",
        "接着，他当着一百多名宾客的面，公布了新娘怀孕的消息。",
        "现场一片死寂。",
        "「我又没告诉外人！这里不都是自己人吗？」",
        "结果发现新郎已经结扎五年了。",
        "婚礼最终只能提前结束。",
        "记者昨日联系弗兰克，询问他是否吸取教训。",
        "「当然！我已经答应他们，以后绝对不提这件事。」",
        "随后，他花了二十分钟向记者解释了婚礼当天发生的全部细节。",
        "采访结束时，他还特意叮嘱：",
        "「这事你可千万千万千万别写进报纸啊！」"
      ],
      "en": [
        "Frank Davis, owner of the Oak Street Secondhand Shop, has recently been permanently blacklisted by every wedding venue in town.",
        "The reason? He attended a wedding last week and nearly had the bride and groom divorcing on the spot.",
        "Everything was perfectly normal at first.",
        "Sitting among the guests, Frank suddenly recognized the bride’s father and excitedly began introducing him to the people nearby, even:",
        "“This guy was quite something when he was young! I used to know he could date six or seven women at the same time.”",
        "The person sitting next to him was the bride’s mother.",
        "Frank then told the groom that his bride had once had a crush on one of the groomsmen in high school.",
        "But the real disaster came during the wedding speeches.",
        "Frank grabbed the microphone and announced that he had a surprise for the newlyweds.",
        "“I know what you two have been secretly preparing! Don’t worry, I definitely won’t tell anyone!”",
        "He then announced the bride’s pregnancy in front of more than a hundred guests.",
        "The room fell completely silent.",
        "“I haven’t told any outsiders! Aren’t we all friends and family here?”",
        "It turned out the groom had had a vasectomy five years earlier.",
        "The wedding had to end early.",
        "A reporter contacted Frank yesterday to ask whether he had learned his lesson.",
        "“Of course! I’ve already promised them I’ll never bring it up again.”",
        "He then spent twenty minutes explaining every detail of what had happened at the wedding.",
        "At the end of the interview, he made a point of adding:",
        "“Whatever you do, don’t, don’t, don’t put this in the newspaper!”"
      ]
    },
    "searchTerms": [
      "弗兰克戴维斯",
      "Frank Davis",
      "Davis Frank"
    ]
  }
];

// Only the author-confirmed four items are present; unspecified histories and cases stay absent.
const evidenceRecord=(code,zh,en,statusZh,statusEn)=>({id:`CH5-${code}`,contentId:code,chapter:5,sourceType:'police_record',entryPoint:'police',unlockRule:'police-terminal-installed',kind:'evidence',searchable:false,evidenceCode:code,title:{zh,en},status:{zh:statusZh,en:statusEn},history:[]});
export const POLICE_RECORDS = [
  evidenceRecord('EV-0716','黑色钱包','Black wallet','保管中','In storage'),
  evidenceRecord('EV-0717','汽车钥匙','Car keys','已归还','Returned'),
  evidenceRecord('EV-0718','加油站监控录像带','Gas station surveillance videotape','已遗失','Lost'),
  {
    "id": "CH5-EV-0719",
    "contentId": "EV-0719",
    "chapter": 5,
    "sourceType": "police_record",
    "entryPoint": "police",
    "unlockRule": "police-terminal-installed",
    "kind": "evidence",
    "searchable": false,
    "evidenceCode": "EV-0719",
    "status": {"zh":"已销毁","en":"Destroyed"},
    "title": {
      "zh": "银色袖珍录音机",
      "en": "Silver pocket recorder"
    },
    "owner": {
      "zh": "保罗·米勒",
      "en": "Paul Miller"
    },
    "history": [
      {
        "date": "2007-05-26",
        "action": {
          "zh": "录音机送入证物室",
          "en": "Recorder delivered to the evidence room"
        },
        "handler": {
          "zh": "马修·里德",
          "en": "Matthew Reed"
        }
      },
      {
        "date": "2007-06-02",
        "action": {
          "zh": "录音机被取走",
          "en": "Recorder taken away"
        },
        "handler": {
          "zh": "马修·里德",
          "en": "Matthew Reed"
        }
      },
      {
        "date": "2007-06-07",
        "action": {
          "zh": "录音机被送回",
          "en": "Recorder returned"
        },
        "handler": {
          "zh": "未登记",
          "en": "Not registered"
        }
      },
      {
        "date": "2007-06-10",
        "action": {
          "zh": "录音机已销毁",
          "en": "Recorder destroyed"
        },
        "handler": {
          "zh": "未登记",
          "en": "Not registered"
        }
      }
    ]
  }
];

// Additional item descriptions were requested by the author after the four statuses were confirmed.
const evidenceDescriptions={
  'EV-0716':{zh:'黑色折叠钱包，边角有磨损，表面没有明显破损。',en:'A black folding wallet with worn corners and no obvious damage to its surface.'},
  'EV-0717':{zh:'汽车钥匙一串，钥匙柄为黑色塑料，金属钥匙圈上留有细小划痕。',en:'A set of car keys with black plastic heads and small scratches on the metal key ring.'},
  'EV-0718':{zh:'加油站监控系统保存的录像带。',en:'A videotape from the gas station’s surveillance system.'},
};
for(const record of POLICE_RECORDS){
  record.folderId='police-evidence';
  record.origin={zh:'警局内部终端',en:'Police terminal'};
  record.file=record.evidenceCode+'.record';
  if(evidenceDescriptions[record.evidenceCode])record.description=evidenceDescriptions[record.evidenceCode];
  record.paragraphs={zh:record.description?[record.description.zh]:[],en:record.description?[record.description.en]:[]};
}

export const CHAPTER_FIVE_NEWS=[...OPENING_NEWS,...CHAPTER_FIVE_PUBLIC,...CHAPTER_FIVE_SIDE_NEWS];
export const POLICE_DOCUMENTS=[...POLICE_RECORDS,...POLICE_MAINLINE_DOCUMENTS];

export const CHAPTER_FIVE_SEARCH_RULES=Object.fromEntries(CHAPTER_FIVE_NEWS.map(doc=>[doc.id,{alternatives:doc.searchTerms.map(term=>[[term]]),marks:doc.searchTerms}]));
