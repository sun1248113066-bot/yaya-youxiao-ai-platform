// Curated 5-8岁 幼小衔接课程与互动数据包（零外链依赖，国内秒开）

export const HANZI_LIST = [
  {
    char: '山',
    pinyin: 'shān',
    meaning: '像三座高高低低的山峰',
    words: ['大山', '山上', '火山'],
    strokes: [
      { name: '竖', path: [[50, 18], [50, 78]] },
      { name: '竖折', path: [[22, 42], [22, 78], [78, 78]] },
      { name: '竖', path: [[78, 40], [78, 82]] },
    ],
  },
  {
    char: '水',
    pinyin: 'shuǐ',
    meaning: '像中间流淌的小溪和两边浪花',
    words: ['水果', '喝水', '山水'],
    strokes: [
      { name: '竖钩', path: [[50, 16], [50, 82], [41, 74]] },
      { name: '横撇', path: [[20, 44], [38, 44], [18, 72]] },
      { name: '撇', path: [[76, 30], [56, 48]] },
      { name: '捺', path: [[54, 48], [82, 78]] },
    ],
  },
  {
    char: '火',
    pinyin: 'huǒ',
    meaning: '像燃烧跳跃的小火苗',
    words: ['火车', '大火', '烟火'],
    strokes: [
      { name: '点', path: [[25, 38], [32, 52]] },
      { name: '撇', path: [[76, 34], [64, 50]] },
      { name: '撇', path: [[50, 18], [46, 56], [22, 82]] },
      { name: '捺', path: [[50, 52], [80, 82]] },
    ],
  },
  {
    char: '日',
    pinyin: 'rì',
    meaning: '像圆圆的太阳公公挂在天空',
    words: ['日光', '生日', '明日'],
    strokes: [
      { name: '竖', path: [[28, 20], [28, 80]] },
      { name: '横折', path: [[28, 20], [72, 20], [72, 80]] },
      { name: '横', path: [[30, 50], [70, 50]] },
      { name: '横', path: [[30, 78], [70, 78]] },
    ],
  },
  {
    char: '月',
    pinyin: 'yuè',
    meaning: '像夜空中弯弯的月牙船',
    words: ['月亮', '月光', '满月'],
    strokes: [
      { name: '撇', path: [[32, 20], [32, 56], [20, 82]] },
      { name: '横折钩', path: [[32, 20], [70, 20], [70, 82], [60, 75]] },
      { name: '横', path: [[34, 42], [68, 42]] },
      { name: '横', path: [[34, 60], [68, 60]] },
    ],
  },
  {
    char: '木',
    pinyin: 'mù',
    meaning: '像一棵有树干、树枝和树根的大树',
    words: ['木头', '树木', '积木'],
    strokes: [
      { name: '横', path: [[20, 38], [80, 38]] },
      { name: '竖', path: [[50, 16], [50, 84]] },
      { name: '撇', path: [[50, 40], [20, 76]] },
      { name: '捺', path: [[50, 40], [80, 76]] },
    ],
  },
  {
    char: '田',
    pinyin: 'tián',
    meaning: '像分成四块方方正正的农田',
    words: ['田野', '稻田', '种田'],
    strokes: [
      { name: '竖', path: [[22, 22], [22, 78]] },
      { name: '横折', path: [[22, 22], [78, 22], [78, 78]] },
      { name: '横', path: [[24, 50], [76, 50]] },
      { name: '竖', path: [[50, 24], [50, 76]] },
      { name: '横', path: [[24, 76], [76, 76]] },
    ],
  },
  {
    char: '大',
    pinyin: 'dà',
    meaning: '像小朋友张开双臂说“好大呀”',
    words: ['大人', '大象', '大家'],
    strokes: [
      { name: '横', path: [[18, 42], [82, 42]] },
      { name: '撇', path: [[50, 18], [46, 54], [20, 82]] },
      { name: '捺', path: [[50, 46], [82, 82]] },
    ],
  },
  {
    char: '人',
    pinyin: 'rén',
    meaning: '一撇一捺互相靠着，站得稳稳的',
    words: ['大人', '人们', '好人'],
    strokes: [
      { name: '撇', path: [[52, 18], [44, 54], [20, 82]] },
      { name: '捺', path: [[48, 46], [82, 82]] },
    ],
  },
  {
    char: '口',
    pinyin: 'kǒu',
    meaning: '像小朋友张开嘴巴唱歌的样子',
    words: ['出口', '入口', '人口'],
    strokes: [
      { name: '竖', path: [[24, 26], [24, 74]] },
      { name: '横折', path: [[24, 26], [76, 26], [76, 74]] },
      { name: '横', path: [[26, 72], [74, 72]] },
    ],
  },
];

export const MATH_FEYNMAN_QUESTS = [
  {
    id: 'm1',
    a: 8,
    b: 5,
    wrongAnswer: 12,
    itemIcon: '🍎',
    itemName: '红苹果',
    bearQuote: '嘻嘻，8 个苹果加 5 个苹果，我掰完手指算出来是 12！小老师我算对了吗？',
    options: [12, 13, 14],
  },
  {
    id: 'm2',
    a: 9,
    b: 4,
    wrongAnswer: 12,
    itemIcon: '🍓',
    itemName: '大草莓',
    bearQuote: '这题我知道！9 + 4 一定是 12 颗草莓，对不对呀小老师？',
    options: [12, 13, 15],
  },
  {
    id: 'm3',
    a: 7,
    b: 6,
    wrongAnswer: 14,
    itemIcon: '🍊',
    itemName: '甜橘子',
    bearQuote: '7 个橘子再加 6 个，我猜是 14 个！快用十格阵帮我检查一下吧~',
    options: [12, 13, 14],
  },
  {
    id: 'm4',
    a: 8,
    b: 6,
    wrongAnswer: 13,
    itemIcon: '⭐',
    itemName: '小星星',
    bearQuote: '8 颗星星加 6 颗星星，我数晕啦，好像是 13 颗？',
    options: [13, 14, 15],
  },
];

export const CLOCK_QUESTS = [
  { hour: 7, minute: 0, label: '7:00（早上起床）', options: ['7:00', '7:30', '12:00'] },
  { hour: 8, minute: 30, label: '8:30（背书包上学）', options: ['8:00', '8:30', '6:30'] },
  { hour: 12, minute: 0, label: '12:00（吃香喷喷午饭）', options: ['12:00', '12:30', '3:00'] },
  { hour: 3, minute: 30, label: '3:30（下午放学啦）', options: ['3:00', '3:30', '6:15'] },
];

export const ENGLISH_WORDS = [
  {
    word: 'apple',
    phonics: 'a · p · ple',
    zh: '苹果',
    emoji: '🍎',
    sentence: 'I like red apple.',
    sentenceZh: '我喜欢红苹果。',
  },
  {
    word: 'ice cream',
    phonics: 'ice · cream',
    zh: '冰淇淋',
    emoji: '🍦',
    sentence: 'One ice cream, please!',
    sentenceZh: '请给我一个冰淇淋！',
  },
  {
    word: 'thank you',
    phonics: 'th · ank · you',
    zh: '谢谢你',
    emoji: '🌟',
    sentence: 'Thank you, little bear!',
    sentenceZh: '谢谢你，小熊！',
  },
];

export const ENGLISH_THEATER_STEPS = [
  {
    step: 1,
    bearEn: 'Hello! Welcome to Bear Ice Cream Shop!',
    bearZh: '你好呀！欢迎来到小熊冰淇淋店！',
    kidPromptEn: 'Hello!',
    kidPromptZh: '勇敢打个招呼：Hello!',
    keywords: ['hello', 'hi', 'hey'],
    rewardEmoji: '👋',
  },
  {
    step: 2,
    bearEn: 'What would you like today?',
    bearZh: '今天想点什么好吃的呀？',
    kidPromptEn: 'Ice cream, please!',
    kidPromptZh: '大声点单：Ice cream, please!',
    keywords: ['ice', 'cream', 'please', 'apple'],
    rewardEmoji: '🍦',
  },
  {
    step: 3,
    bearEn: 'Here you are! Yummy strawberry ice cream!',
    bearZh: '给你！香喷喷的草莓冰淇淋做好啦！',
    kidPromptEn: 'Thank you!',
    kidPromptZh: '礼貌说谢谢：Thank you!',
    keywords: ['thank', 'thanks', 'you'],
    rewardEmoji: '🎉',
  },
];

export const AI_PROMPT_SLOTS = {
  hero: [
    { id: 'cat', label: '橘色小猫', emoji: '🐱', color: '#FF9F43' },
    { id: 'dino', label: '绿色小恐龙', emoji: '🦖', color: '#2AB789' },
    { id: 'bunny', label: '长耳小兔', emoji: '🐰', color: '#FF7A90' },
  ],
  outfit: [
    { id: 'astro', label: '戴着宇航员头盔', emoji: '👨‍🚀', badge: '宇航头盔' },
    { id: 'cape', label: '披着超人红斗篷', emoji: '🦸', badge: '超人斗篷' },
    { id: 'chef', label: '戴着白色厨师帽', emoji: '👨‍🍳', badge: '小小厨师帽' },
  ],
  place: [
    { id: 'moon', label: '在弯弯的月球上', emoji: '🌙', bg: '#2B3A67', accent: '#FFE66D' },
    { id: 'ocean', label: '在亮晶晶的海底城堡', emoji: '🌊', bg: '#1D7898', accent: '#7CE8FF' },
    { id: 'rainbow', label: '在软绵绵的彩虹云端', emoji: '🌈', bg: '#5B9DF9', accent: '#FFD166' },
  ],
  action: [
    { id: 'melon', label: '大口吃冰西瓜', emoji: '🍉' },
    { id: 'train', label: '开着神奇小火车', emoji: '🚂' },
    { id: 'firework', label: '放五彩泡泡烟花', emoji: '🎆' },
  ],
};

export const AI_BUG_QUIZZES = [
  {
    id: 'bug1',
    statement: '“企鹅最喜欢住在热乎乎的大沙漠里晒太阳！”',
    isFake: true,
    truth: '抓到啦！企鹅不怕冷，主要住在冰天雪地的南极附近，可不住在热沙漠里哦。',
    hint: '想一想，企鹅身上的厚羽毛是用来防晒还是保暖的？',
  },
  {
    id: 'bug2',
    statement: '“三角形一共有 4 条直直的边和 4 个尖尖的角！”',
    isFake: true,
    truth: '好眼力！三角形只有 3 条边、3 个角，有 4 条边的是四边形（比如正方形）。',
    hint: '听名字就露馅啦：“三”角形有几个角？',
  },
  {
    id: 'bug3',
    statement: '“太阳公公每天早上从东方升起，傍晚从西方落下。”',
    isFake: false,
    truth: '判断正确！这次 AI 没有胡说八道，太阳确实是东升西落哒！',
    hint: '记住顺口溜：早上起来面向太阳，前面是东！',
  },
  {
    id: 'bug4',
    statement: '“金鱼只要闭上眼睛，就能像小猫一样呼呼睡大觉！”',
    isFake: true,
    truth: '抓虫成功！金鱼没有眼皮，所以它睡觉的时候眼睛也是睁得大大的哦！',
    hint: '仔细观察过鱼缸里的小金鱼吗？它有眼皮吗？',
  },
];

export const FREE_TREASURE_LINKS = [
  {
    name: '国家中小学智慧教育平台',
    url: 'https://basic.smartedu.cn/',
    tag: '官方免费 · 教材微课',
    desc: '教育部官方出品，涵盖小学全科电子课本与名师微课。',
    badge: '国内直连',
  },
  {
    name: '故宫博物院 · 青少版',
    url: 'https://young.dpm.org.cn/',
    tag: '人文美学 · 小学专区',
    desc: '专门为小学生设计的建筑、节气、服饰互动展厅，审美极高。',
    badge: '国内直连',
  },
  {
    name: 'PhET 互动仿真实验（中文）',
    url: 'https://phet.colorado.edu/zh_CN/',
    tag: '数理启蒙 · 动手实验',
    desc: '科罗拉多大学免费开源的中文数学与科学仿真，边拖边懂原理。',
    badge: '简体中文',
  },
  {
    name: 'Blockly Games 积木编程',
    url: 'https://blockly.games/?lang=zh-hans',
    tag: '逻辑思维 · 零基础',
    desc: 'Google 开源图形化编程闯关游戏，免费替代入门少儿编程课。',
    badge: '简体中文',
  },
  {
    name: 'Chrome Music Lab',
    url: 'https://musiclab.chromeexperiments.com/',
    tag: '音乐启蒙 · 零门槛',
    desc: '不用懂英文，点点画画就能创作节奏与旋律的趣味音乐实验室。',
    badge: '完全免费',
  },
  {
    name: 'Lichess 国际象棋',
    url: 'https://lichess.org/learn',
    tag: '棋类思维 · 无广告',
    desc: '支持简体中文，纯公益无广告的国际象棋零基础闯关练习。',
    badge: '简体中文',
  },
];
