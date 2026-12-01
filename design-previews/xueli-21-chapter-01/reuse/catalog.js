// Curated reuse inventory. Assets are original downloaded files, not generated illustrations.
export const sources = [
  {
    "id": "pixelarticons",
    "title": "Pixelarticons · free set",
    "author": "Gerrit Halfmann",
    "url": "https://github.com/halfmage/pixelarticons",
    "license": "MIT",
    "licenseFile": "pixelarticons/LICENSE",
    "commit": "c9ecc2da61afde85dbe539025e3d931c6152ad75",
    "usage": "只取通用图形，不取品牌图标；本地原文件，48px/24px 整数倍显示，配同一套暖色底板。"
  },
  {
    "id": "kenney-city",
    "title": "Roguelike Modern City",
    "author": "Kenney",
    "url": "https://kenney.nl/assets/roguelike-modern-city",
    "license": "CC0-1.0",
    "licenseFile": "kenney-city/License.txt",
    "usage": "使用街道、门窗、树、椅子、轮胎等组件；不把俯视地图当作酒店 CCTV 成品。"
  },
  {
    "id": "kenney-food",
    "title": "Pixel Platformer Food Expansion",
    "author": "Kenney",
    "url": "https://kenney.nl/assets/pixel-platformer-food-expansion",
    "license": "CC0-1.0",
    "licenseFile": "kenney-food/License.txt",
    "usage": "咖啡、食品、披萨用于普通广告或装饰，18px 原生像素；不擅自把完整平台游戏地图移入。"
  },
  {
    "id": "spring-interior",
    "title": "Interior Mini-Tileset",
    "author": "Julie Damsgaard / Spring Spring / Spring Enterprises",
    "url": "https://opengameart.org/content/interior-mini-tilesetsitting-inside-being-scared-of-people",
    "license": "CC0-1.0",
    "licenseFile": "spring-interior/CREDITS.txt",
    "usage": "只选电脑、桌、灯、架子等物件；不使用其人物当作楚人或 Nora，不采用整套黑暗房间。"
  },
  {
    "id": "project-original",
    "title": "Stillwater 4.15 approved apparition",
    "author": "Original fictional asset already in this project",
    "url": "../../../assets/previews/v415-signal/README.md",
    "license": "Existing project asset",
    "usage": "既有素材及来历已记录；本次不生成人像，不重新绘制。"
  }
];
export const items = [
  {
    "id": "app-mail",
    "title": "本地邮件图标",
    "status": "ready",
    "source": "pixelarticons",
    "file": "pixelarticons/message.svg",
    "palette": "gold",
    "reason": "沿用同套开源通讯图标，邮件在本机程序内阅读。"
  },
  {
    "id": "app-chat",
    "title": "微信程序",
    "status": "ready",
    "palette": "green",
    "kind": "icon",
    "file": "pixelarticons/message.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-files",
    "title": "文件程序",
    "status": "ready",
    "palette": "violet",
    "kind": "icon",
    "file": "pixelarticons/folder.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-browser",
    "title": "浏览器",
    "status": "ready",
    "palette": "teal",
    "kind": "icon",
    "file": "pixelarticons/globe.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-casebook",
    "title": "调查笔记",
    "status": "ready",
    "palette": "gold",
    "kind": "icon",
    "file": "pixelarticons/notebook.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "avatar-gg",
    "title": "GGbond 普通头像",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/robot-face-happy.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "app-finder",
    "title": "检索器",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/search.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-photos",
    "title": "照片查看器",
    "status": "ready",
    "palette": "violet",
    "kind": "icon",
    "file": "pixelarticons/images.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-weekly",
    "title": "周刊阅读器",
    "status": "ready",
    "palette": "gold",
    "kind": "icon",
    "file": "pixelarticons/article.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-system",
    "title": "设置",
    "status": "ready",
    "palette": "teal",
    "kind": "icon",
    "file": "pixelarticons/sliders.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-cctv",
    "title": "监控程序",
    "status": "ready",
    "palette": "teal",
    "kind": "icon",
    "file": "pixelarticons/video.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-audio",
    "title": "声音程序",
    "status": "ready",
    "palette": "violet",
    "kind": "icon",
    "file": "pixelarticons/audio-waveform.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "app-b3",
    "title": "B-3 程序",
    "status": "ready",
    "palette": "gold",
    "kind": "icon",
    "file": "pixelarticons/circuit-board.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-xianxia",
    "title": "闲虾标识",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/box.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-forum",
    "title": "夜猫社区标识",
    "status": "ready",
    "palette": "violet",
    "kind": "icon",
    "file": "pixelarticons/moon.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-weekly",
    "title": "周刊标识",
    "status": "ready",
    "palette": "gold",
    "kind": "icon",
    "file": "pixelarticons/article.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-library",
    "title": "图书馆标识",
    "status": "ready",
    "palette": "green",
    "kind": "icon",
    "file": "pixelarticons/book-open.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-hotel",
    "title": "酒店标识",
    "status": "ready",
    "palette": "gold",
    "kind": "icon",
    "file": "pixelarticons/home.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-phase",
    "title": "位体教通用标识",
    "status": "ready",
    "palette": "teal",
    "kind": "icon",
    "file": "pixelarticons/link.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "使用原创库的通用连接图形，不借用现实教会或科技组织商标。"
  },
  {
    "id": "site-course",
    "title": "课程页标识",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/camera.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "site-shops",
    "title": "商户标识",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/store.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "同一套像素栅格图标，按统一颜色底板显示；可直接替代对应通用图标。"
  },
  {
    "id": "person-player",
    "title": "玩家默认物件头像",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/heart.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-zhang",
    "title": "张靓颖666 物件头像",
    "status": "ready",
    "palette": "violet",
    "kind": "icon",
    "file": "pixelarticons/sunglasses.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-lin",
    "title": "小林鸽子物件头像",
    "status": "ready",
    "palette": "teal",
    "kind": "icon",
    "file": "pixelarticons/cloud.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-mom",
    "title": "妈妈物件头像",
    "status": "ready",
    "palette": "green",
    "kind": "icon",
    "file": "pixelarticons/leaf.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-dad",
    "title": "爸爸物件头像",
    "status": "ready",
    "palette": "teal",
    "kind": "icon",
    "file": "pixelarticons/car.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-milk",
    "title": "奶茶不要冰物件头像",
    "status": "ready",
    "palette": "gold",
    "kind": "icon",
    "file": "pixelarticons/coffee.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-zhe",
    "title": "阿哲物件头像",
    "status": "ready",
    "palette": "coral",
    "kind": "icon",
    "file": "pixelarticons/gamepad.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "person-seller",
    "title": "匿名卖家默认头像",
    "status": "ready",
    "palette": "violet",
    "kind": "icon",
    "file": "pixelarticons/box.svg",
    "source": "pixelarticons",
    "native": 24,
    "reason": "普通头像使用物件/表情，不冒用真实人物，也不规定角色长相。"
  },
  {
    "id": "prop-pc",
    "title": "旧电脑物品照",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 34,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "icon",
        "file": "pixelarticons/keyboard.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "有旧显示器/桌面和键盘基础；需整理正确透视、机箱和商品照构图，尚非成品。"
  },
  {
    "id": "prop-camera-bag",
    "title": "楚人的相机包",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/backpack.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "只能复用包的轮廓；纸板小狗、雨痕和个人使用痕迹仍要补。"
  },
  {
    "id": "life-wcr-camera",
    "title": "楚人的相机物件",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/camera.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "有相机形状基础；背带、磨痕和与其他生活照一致的物件细节仍需做。"
  },
  {
    "id": "scene-birch-street",
    "title": "桦树街",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 504,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 534,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 477,
        "tile": 16,
        "columns": 37,
        "rows": 28
      }
    ],
    "reason": "可用门窗、遮阳棚、椅子、树等拼普通街景；蓝门与店铺位置按剧情布局。不是完成的照片。"
  },
  {
    "id": "scene-bluebird-counter",
    "title": "照相馆柜台",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 568,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 42,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 27,
        "tile": 16,
        "columns": 10,
        "rows": 7
      }
    ],
    "reason": "有柜台/架子/小杯基础；底片盒、黄杯和与朱恩工作照的空间对应尚需调整。"
  },
  {
    "id": "scene-riverside-bench",
    "title": "河边长椅",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 570,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 477,
        "tile": 16,
        "columns": 37,
        "rows": 28
      }
    ],
    "reason": "长椅和树可以复用；河、柳树与狗的完整画面尚未拼装。"
  },
  {
    "id": "scene-diner",
    "title": "Maggie 餐馆",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 30,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 534,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "kenney-food/tilemap_packed.png",
        "source": "kenney-food",
        "index": 89,
        "tile": 18,
        "columns": 16,
        "rows": 7
      }
    ],
    "reason": "桌椅、杯子与食品可复用；仍需一个有统一视角的临窗小店场景。"
  },
  {
    "id": "scene-library",
    "title": "图书馆",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 42,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 55,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "icon",
        "file": "pixelarticons/book-open.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "架子、台灯、书本可作组件；目前不是完成的图书馆照片。"
  },
  {
    "id": "scene-town-map",
    "title": "镇地图",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 566,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 477,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "icon",
        "file": "pixelarticons/map.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "道路和树可复用；湖岸、镇中心和酒店位置由已批准的地图关系决定，不能随机拼。"
  },
  {
    "id": "scene-hotel-dining",
    "title": "酒店餐厅",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 30,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 534,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "sprite",
        "file": "kenney-food/tilemap_packed.png",
        "source": "kenney-food",
        "index": 89,
        "tile": 18,
        "columns": 16,
        "rows": 7
      }
    ],
    "reason": "可复用桌椅与杯盘；旧酒店的建筑、光线、空间一致性仍需整合。"
  },
  {
    "id": "ad-diner",
    "title": "餐馆广告",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-food/tilemap_packed.png",
        "source": "kenney-food",
        "index": 89,
        "tile": 18,
        "columns": 16,
        "rows": 7
      },
      {
        "kind": "sprite",
        "file": "kenney-food/tilemap_packed.png",
        "source": "kenney-food",
        "index": 90,
        "tile": 18,
        "columns": 16,
        "rows": 7
      }
    ],
    "reason": "咖啡与食物可直接作广告组件；版面、底色、标题价格由网页排，不算已画好的整张广告。"
  },
  {
    "id": "ad-repair",
    "title": "电脑维修广告",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/tools.svg",
        "source": "pixelarticons",
        "native": 24
      },
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 34,
        "tile": 16,
        "columns": 10,
        "rows": 7
      }
    ],
    "reason": "工具和电脑基础现成；可以做不同排版，避免八张广告都长一样。"
  },
  {
    "id": "ad-fishing",
    "title": "钓具广告",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/fish.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "鱼形像素图可复用；钓竿、饵盒和完整广告版式仍需组合。"
  },
  {
    "id": "ad-camera",
    "title": "相机回收广告",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/camera.svg",
        "source": "pixelarticons",
        "native": 24
      },
      {
        "kind": "icon",
        "file": "pixelarticons/images.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "相机与照片图形现成；色板、收购文案和本地页面另排。"
  },
  {
    "id": "ad-pizza",
    "title": "披萨广告",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-food/tilemap_packed.png",
        "source": "kenney-food",
        "index": 105,
        "tile": 18,
        "columns": 16,
        "rows": 7
      }
    ],
    "reason": "披萨块可用；纸盒、优惠布局和可爱装饰由网页或后续组件完成。"
  },
  {
    "id": "ad-library",
    "title": "图书馆义卖广告",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/book-open.svg",
        "source": "pixelarticons",
        "native": 24
      },
      {
        "kind": "icon",
        "file": "pixelarticons/box.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "书与纸箱可用；竖版活动信息由网页排，不需要把文字画死。"
  },
  {
    "id": "ad-lantern",
    "title": "旧灯节广告",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 55,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 56,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "icon",
        "file": "pixelarticons/lightbulb.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "有普通灯具；整张灯节画面仍需组合，不把它写成邪教仪式。"
  },
  {
    "id": "ad-tires",
    "title": "冬季轮胎广告",
    "status": "components",
    "examples": [
      {
        "kind": "sprite",
        "file": "kenney-city/tilemap_packed.png",
        "source": "kenney-city",
        "index": 530,
        "tile": 16,
        "columns": 37,
        "rows": 28
      },
      {
        "kind": "icon",
        "file": "pixelarticons/car.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "轮胎堆和车形可用；雪铲与完整广告布局尚未做。"
  },
  {
    "id": "prop-b3-panel",
    "title": "B-3 设备外壳",
    "status": "components",
    "examples": [
      {
        "kind": "icon",
        "file": "pixelarticons/circuit-board.svg",
        "source": "pixelarticons",
        "native": 24
      },
      {
        "kind": "sprite",
        "file": "spring-interior/minitileset.png",
        "source": "spring-interior",
        "index": 26,
        "tile": 16,
        "columns": 10,
        "rows": 7
      },
      {
        "kind": "icon",
        "file": "pixelarticons/plug.svg",
        "source": "pixelarticons",
        "native": 24
      }
    ],
    "reason": "有电路、柜门和插头基础；面板需结合原有接线 UI 整合，A–F 与线段不烘焙进图片。"
  },
  {
    "id": "photo-anniversary",
    "title": "2006 员工合影",
    "status": "original",
    "reason": "要让 Nora 与员工资料中的外貌一致，人员站位、建筑和其他年代照片可对照。普通网图不符合。"
  },
  {
    "id": "portrait-june",
    "title": "朱恩工作照",
    "status": "original",
    "reason": "需要与同一位虚构店主、相馆柜台一致；不拿真人店主照片扮演她。"
  },
  {
    "id": "person-wcr-old",
    "title": "王楚人旧头像",
    "status": "original",
    "reason": "必须作为全部生活照、新账号和后续身份核对的同一人基准。"
  },
  {
    "id": "person-nora",
    "title": "Nora 员工头像",
    "status": "original",
    "reason": "要与员工大合影和工作片段对应，不能用无关真人或随机角色替代。"
  },
  {
    "id": "person-dylan",
    "title": "Stephen Dylan",
    "status": "original",
    "reason": "创始人是虚构人物，需要跨年份一致的形象。"
  },
  {
    "id": "person-sylvia",
    "title": "Sylvia Morgan",
    "status": "original",
    "reason": "虚构项目负责人，后续资料需要是同一人。"
  },
  {
    "id": "life-wcr-coffee",
    "title": "楚人与 GG 咖啡店生活照",
    "status": "original",
    "reason": "同一组朋友，有自然互动；无关库存合照不能当作共同记忆。"
  },
  {
    "id": "life-wcr-campus",
    "title": "楚人的校园抓拍",
    "status": "original",
    "reason": "与旧头像一致，有不同角度、衣着和动作。"
  },
  {
    "id": "life-wcr-family",
    "title": "楚人的家庭生活照",
    "status": "original",
    "reason": "同一虚构家庭自然互动；不能借现实家庭扮演失踪者家属。"
  },
  {
    "id": "life-wcr-night",
    "title": "楚人的夜间街拍",
    "status": "original",
    "reason": "与相机、朋友、其他生活照一致，不只换背景。"
  },
  {
    "id": "scene-hotel-day",
    "title": "湖边酒店外观",
    "status": "original",
    "reason": "必须与合影、走廊及历史年份的建筑对得上。"
  },
  {
    "id": "scene-hotel-west-original",
    "title": "2006 西翼原始影像",
    "status": "original",
    "reason": "门框、灯座与员工通道是证据地标，不能随意换库存走廊。"
  },
  {
    "id": "scene-wcr-west-2023",
    "title": "楚人 2023 现场照片",
    "status": "original",
    "reason": "必须是同一建筑另一时期、合理的拍摄位置，保持不确定性。"
  },
  {
    "id": "scene-phase-public",
    "title": "位体教公开展览",
    "status": "original",
    "reason": "机构空间要与后续展品/声源对应；现有原件未确认，不计成品。"
  },
  {
    "id": "person-wcr-new",
    "title": "新账号头像",
    "status": "original",
    "reason": "基于旧楚人形象做细微差别，不能用另一个头像充数。"
  },
  {
    "id": "scene-hotel-west-rewritten",
    "title": "改写后的西翼",
    "status": "original",
    "reason": "必须基于西翼原图做有依据的改动；不能贴一扇风格不同的门。"
  },
  {
    "id": "scene-cctv-west",
    "title": "西翼 CCTV",
    "status": "original",
    "reason": "同一建筑和稳定地标；俯视城市素材不能冒充玩家视角监控。"
  },
  {
    "id": "scene-cctv-shift",
    "title": "Nora 夜班片段",
    "status": "original",
    "reason": "同一 Nora 的工作动作，和当班资料对应。"
  },
  {
    "id": "scene-cctv-mixed",
    "title": "混合输出 CCTV",
    "status": "original",
    "reason": "只能基于同机位原件改年代/身份，先等文案定具体差异。"
  },
  {
    "id": "scene-final-trace",
    "title": "最后保留的痕迹",
    "status": "original",
    "reason": "暂不画，等结局原件确定；不能先找一张图再强凑剧情。"
  },
  {
    "id": "anomaly-null",
    "title": "已批准的 NULL 错帧鬼脸",
    "status": "existing",
    "file": "../../../assets/previews/v415-signal/apparition.png",
    "source": "project-original",
    "reason": "复用项目中已批准的 4.15 鬼脸和信号效果，不额外从网上找脸；后期使用，不接入正常开场。它不是新下载素材，也不计入互联网免画数量。"
  }
];
export const counts = {"ready":29,"components":19,"existing":1,"original":20};
export const reuseById = Object.fromEntries(items.map(item => [item.id, item]));
