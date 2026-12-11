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

export const recipes = [
  { id: 'build', label: '构建灵感', code: '01 / BUILD', title: '把一个「如果」变成可运行的东西。', description: '从模糊的点子开始，让 AI 帮你拆解，而不是替你思考。', prompt: '你是我的产品与工程搭档。我想做一个【填写你的点子】。请先找出需要验证的核心假设，再给出只包含一个核心流程的最小可用版本。列出输入、输出、技术取舍和验收条件。不确定的地方先向我提问，不要编造需求。', tags: ['想法拆解', '快速原型', 'Vibe → Build'] },
  { id: 'learn', label: '拆解知识', code: '02 / LEARN', title: '比起得到答案，更想理解为什么。', description: '用直觉、例子与小实验，把陌生概念变成自己的知识。', prompt: '我正在学习【填写概念】。请先用一个贴近生活的类比解释，再给一个最小可运行的例子，最后指出类比的边界。用三个循序渐进的问题检查我的理解。涉及可能变化的事实时，请标出需要查证的内容。', tags: ['费曼学习', '动手实验', '保持好奇'] },
  { id: 'review', label: '审视代码', code: '03 / REVIEW', title: '魔法可以浪漫，代码需要证据。', description: '把注意力放在边界、异常和验证上，而不只是代码能不能跑。', prompt: '请审查我接下来提供的代码。优先检查真实的逻辑错误、安全边界、异常处理与可测试性。每个问题说明触发条件、影响和最小修复方案。区分确定问题和待验证猜测。不要为了风格偏好进行无关重构。', tags: ['边界条件', '最小修复', '证据优先'] },
];
