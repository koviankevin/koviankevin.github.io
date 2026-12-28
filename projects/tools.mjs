export const tools = [
  {
    id: 'pdf', usage: 'online', category: '文件處理', name: '紙間', english: 'A little order for your documents.',
    description: '同時開啟多份 PDF，跨檔複製與貼上頁面，也能合併、拆分、轉成圖片與辨識文字。',
    tags: ['跨檔貼上', '合併與拆分', '圖片轉換', '文字辨識'],
    url: 'https://koviankevin.github.io/pdf-image-studio/',
    update: {
      publishedAt: '2026-12-13T12:30:48Z', version: 'v1.2.3',
      revision: 'a72eb788355765d1360010583b30e2a82910967a',
      source: 'https://github.com/koviankevin/pdf-image-studio/actions/runs/49108309820'
    }
  },
  {
    id: 'audio', usage: 'online', category: '音訊剪輯', name: '音剪', english: 'Keep the parts worth listening to.',
    description: '合併多個音檔，或從各檔選取一段再接起來。可預聽、刪除多段並匯出 MP3 或 WAV。',
    tags: ['音檔剪輯', '多檔合併', '多段刪除', 'MP3 / WAV'],
    url: 'https://koviankevin.github.io/audio-cutter/',
    update: {
      publishedAt: '2026-11-19T02:02:40Z', version: 'v1.1.0',
      revision: '94bb57ae7b157c8d94aff5dcf0d860f9bddc7d4e',
      source: 'https://github.com/koviankevin/audio-cutter/actions/runs/44440991039'
    }
  },
  {
    id: 'inkread', usage: 'online', category: '閱讀工具', name: '墨閱 Inkread', english: 'Give your words a little room to breathe.',
    description: '讓 Markdown 回到好閱讀。支援圖表、公式與離線使用，文件在瀏覽器內處理。',
    tags: ['Markdown 閱讀', '圖表與公式', '離線使用'],
    url: 'https://koviankevin.github.io/inkread/',
    update: {
      publishedAt: '2026-12-13T00:00:04Z', version: 'v1.0.1',
      revision: '34ef42c4c6699e1fdd3f05cef8664537f2cdab68',
      source: 'https://github.com/koviankevin/inkread/actions/runs/49043108837'
    }
  },
  {
    id: 'tflite', usage: 'online', category: '模型探索', name: '模鏡', english: 'See the structure. Find the connections.',
    description: '探索 TFLite 模型結構，搜尋圖層與張量、比對連接模式。模型在瀏覽器內處理。',
    tags: ['模型結構', '圖層與張量', '連接模式'],
    url: 'https://koviankevin.github.io/tflite-explorer/',
    update: {
      publishedAt: '2026-12-13T01:37:32Z', version: 'v1.13.0',
      revision: 'af5635764a8927d199871916c54e49961e470d5a',
      source: 'https://api.github.com/repos/koviankevin/tflite-explorer/deployments/8505269431'
    }
  },
  {
    id: 'clippocket', usage: 'download', category: '影音下載', name: 'ClipPocket', english: 'Save a little. Take it with you.',
    description: 'Windows 免安裝影片下載工具，支援 YouTube、Facebook 與 Bilibili。先下載，再於自己的電腦處理影音。',
    tags: ['Windows 免安裝', '下載使用', 'MP4 / MP3'],
    url: 'https://koviankevin.github.io/ClipPocket/',
    update: {
      publishedAt: '2026-10-30T11:03:11Z', version: 'v1.0.0',
      revision: 'release:428928636',
      source: 'https://github.com/koviankevin/ClipPocket/releases/tag/v1.0.0'
    }
  },
  {
    id: 'trace', usage: 'online', category: '效能分析', name: '時跡 Trace Studio', english: 'Make a little sense of time.',
    description: '在桌面 Chrome／Edge 開啟 JSON Trace，框選時間與軌道、搜尋事件、追查位址關聯，並排比較最多三份檔案。資料留在瀏覽器內。',
    tags: ['JSON Trace', '時間軸與事件', '桌面 Chrome / Edge'],
    url: 'https://koviankevin.github.io/trace-studio/',
    update: {
      publishedAt: '2026-12-12T23:59:17Z', version: 'v1.1.0',
      revision: '386c6aac4dbf377c86d6d7816fb2a34c056256fa',
      source: 'https://api.github.com/repos/koviankevin/trace-studio/deployments/8504190545'
    }
  },
  {
    "id": "putty",
    "usage": "download",
    "category": "遠端工作台",
    "name": "PuTTY Workstation",
    "english": "A little space for remote work.",
    "description": "基於 PuTTY 的非官方 Windows x64 工作台，整合 SSH 終端機、SFTP、Git 與 AI 工作管理。下載後於自己的電腦使用。",
    "tags": [
      "Windows x64",
      "SSH / SFTP",
      "Git 與 AI 工作台"
    ],
    "url": "https://github.com/koviankevin/PuTTY-Workstation#readme",
    "update": {
      "publishedAt": "2026-12-27T15:15:30Z",
      "version": "v1.8.0",
      "revision": "release:499685380",
      "source": "https://github.com/koviankevin/PuTTY-Workstation/releases/tag/v1.8.0"
    }
  }
];
