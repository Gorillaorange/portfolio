export const profile = {
  name: '胡星宇',
  // 设置昵称和真实链接后，对应按钮会自动启用。未填写时展示诚实的待补充状态。
  github: 'https://github.com/Gorillaorange',
  email: '2273382844@qq.com',
  bilibili: '',
};

export const anime = [
  { id: 'konosuba', aliases: ["素晴","konosuba","惠惠"], title: '为美好的世界献上祝福！', short: 'KONO SUBA', subtitle: '这个不太靠谱的世界，刚刚好。', tags: ['异世界', '魔法'], art: 'konosuba', color: '#bf6040', favorite: true, description: '冒险、公会、魔法，还有一群不太按常理出牌的伙伴。这里是惠惠的专属席位，也是这个网站的灵感起点。', connection: '本命角色 · 惠惠', mark: 'EXPLOSION!', symbol: '✦' },
  { id: 'rezero', aliases: ["re0","rezero","从零"], title: 'Re:从零开始的异世界生活', short: 'RE:ZERO', subtitle: '即使从零开始，也要再向前一步。', tags: ['异世界', '奇幻'], art: 'rezero', color: '#8580bc', description: '在异世界、轮回与重新出发之间，展开一段并不轻松的冒险。收录于你的异世界主线。', connection: '偏爱题材 · 异世界', mark: 'RE:START', symbol: '◈' },
  { id: 'mushoku', aliases: ["无职","mushoku"], title: '无职转生', short: 'MUSHOKU TENSEI', subtitle: '这一次，认真地活下去。', tags: ['异世界', '魔法'], art: 'mushoku', color: '#6f8962', description: '转生、成长与魔法之旅。比起只看异世界的新奇，也把目光留给漫长旅程中的人生。', connection: '偏爱题材 · 异世界', mark: 'NEW LIFE', symbol: '❋' },
  { id: 'railgun', aliases: ["超炮","电磁炮"], title: '某科学的超电磁炮', short: 'RAILGUN', subtitle: '科学与日常之间，电光闪过。', tags: ['科幻', '超能力'], art: 'railgun', color: '#b8974e', description: '以学园都市为舞台，在超能力、科学与伙伴们的日常中展开故事。和魔禁一起，构成这份收藏里的学园都市坐标。', connection: '系列收藏 · 学园都市', mark: 'LEVEL 5', symbol: 'ϟ' },
  { id: 'index', aliases: ["魔禁","禁书目录"], title: '魔法禁书目录', short: 'A CERTAIN MAGICAL INDEX', subtitle: '当科学与魔法交汇之时。', tags: ['魔法', '科幻', '超能力'], art: 'index', color: '#699baf', description: '科学与魔法两条线索交错的世界。与超电磁炮并列收录，保留你对整个系列的喜爱。', connection: '系列收藏 · 科学 × 魔法', mark: 'MAGIC INDEX', symbol: '✧' },
  { id: 'steinsgate', aliases: ["石头门","石之门","steins gate"], title: '命运石之门', short: 'STEINS;GATE', subtitle: '一切都是命运石之门的选择。', tags: ['科幻', '悬疑'], art: 'steinsgate', color: '#88715c', description: '从实验室出发，沿着时间与选择的分岔前行。属于这片番剧宇宙里的科幻坐标。详情采用无剧透简介，不展示关键剧情。', connection: '科幻坐标 · 时间与选择', mark: 'WORLD LINE', symbol: '◎' },
];

export const categories = ['全部', '异世界', '科幻', '魔法', '恋爱 / 后宫'];

// ── 技术笔记 ─────────────────────────────────────────────────────────
// 这里放 Agent 开发相关的内容：思路、跑通的闭环、踩过的坑、技术探索。
// 现在只是「骨架 + 一篇诚实的状态说明」，等真实文章写好后替换即可。
//
// 为什么先建结构而不是先写文章？
//   1. 有结构才知道每篇要写什么字段，避免写成没有重点的随笔；
//   2. 页面先上线，写作才有被看见的压力，也才知道该写多长。
//
// 字段约定：
//   kind   'essay' 完整文章 / 'log' 短记录 / 'wip' 进行中的探索
//   tags   用于筛选与搜索，不要写太多，3 个以内
//   date   写成 '2026-12' 这种粒度即可，不必精确到日
// 注意：导出名用 notebook 而不是 notes，
//       避免与 main.js 里「灵感收集器」的本地 notes 变量重名。
export const notebook = [
  {
    id: 'why-this-notebook',
    kind: 'log',
    date: '2026-12',
    title: '这个笔记本要记什么',
    summary:
      '不做教程搬运，只记录三件事：我判断错了什么、最后跑通的闭环长什么样、以及哪些思路在真实项目里失效了。',
    tags: ['Agent 工程', '写作计划'],
  },
];

// ── 项目卡片 ─────────────────────────────────────────────────────────
// status 决定卡片角标的颜色与文案：live = 已上线，wip = 开发中，idea = 想法。
// 想加一个项目？往这个数组里加一个对象即可，不需要碰 main.js 的渲染代码。
// 这就是「内容与表现分离」：data.js 只描述事实，main.js 只决定怎么画。
export const projects = [
  {
    id: 'portal',
    status: 'live',
    title: 'EXPLOSION LAB',
    subtitle: '就是你现在看到的这个小宇宙。',
    detail: '一个把开发者、AI 爱好者与二次元身份放在一起的个人门户。首版用原生 JavaScript 手写，用来对比「不用框架要多写多少代码」。',
    tags: ['JavaScript', 'CSS / SVG', 'Vite'],
    icon: 'bolt',
  },
  {
    id: 'vtuber',
    status: 'wip',
    title: '虚拟形象直播助手',
    subtitle: '一个住在本地的 AI 伙伴，会看、会听、也会回话。',
    detail: '目标不是再做一个「套壳对话框」，而是一个有形象、能陪播的个人 AI：语音识别听你说，LLM 决定怎么回，TTS + Live2D 把回应演出来。核心难点在低延迟的语音链路和「说话时机」的判断——什么时候该接话，什么时候该安静。',
    tags: ['语音链路', 'Live2D', 'LLM'],
    icon: 'spark',
  },
  {
    id: 'ideas',
    status: 'idea',
    title: '想法收容所',
    subtitle: '那些还没动手、但舍不得丢掉的点子。',
    detail: '持续记录中的实验清单：有些只是一个假设，有些已经画出草图。我先写清楚「想验证什么」，再决定值不值得花时间。',
    tags: ['实验记录', '持续更新'],
    icon: 'note',
  },
];

