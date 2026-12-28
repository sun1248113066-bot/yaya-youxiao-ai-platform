// Curated 5-8岁 幼小衔接全科精品课程包（32真笔顺汉字 / 8凑十法 / 6规律 / 6钟表 / 12英语词+2剧场 / 625AI魔法+8抓虫+4编程迷宫）
// Clean editorial copy — minimal emoji clutter!

export const HANZI_GROUPS = [
  { id: 'nature', label: '自然天地', count: 8 },
  { id: 'body', label: '人体与大小', count: 8 },
  { id: 'basic', label: '数字与方位', count: 5 },
  { id: 'world', label: '动物与天气', count: 11 },
];

export const HANZI_LIST = [
  // 自然天地 (8)
  { group: 'nature', char: '山', pinyin: 'shān', meaning: '像三座高高低低的山峰', words: ['大山', '山上', '火山'] },
  { group: 'nature', char: '水', pinyin: 'shuǐ', meaning: '中间流淌小溪，两边溅起水花', words: ['水果', '喝水', '山水'] },
  { group: 'nature', char: '火', pinyin: 'huǒ', meaning: '像燃烧跳跃的小火苗', words: ['火车', '大火', '烟火'] },
  { group: 'nature', char: '日', pinyin: 'rì', meaning: '圆圆的太阳公公挂在天空', words: ['日光', '生日', '明日'] },
  { group: 'nature', char: '月', pinyin: 'yuè', meaning: '夜空中弯弯的月牙小船', words: ['月亮', '月光', '满月'] },
  { group: 'nature', char: '木', pinyin: 'mù', meaning: '一棵有树干、树枝和树根的大树', words: ['木头', '树木', '积木'] },
  { group: 'nature', char: '田', pinyin: 'tián', meaning: '分成四块方方正正的稻田', words: ['田野', '稻田', '种田'] },
  { group: 'nature', char: '禾', pinyin: 'hé', meaning: '沉甸甸低着头的金色禾苗', words: ['禾苗', '青禾', '禾田'] },
  // 人体与大小 (8)
  { group: 'body', char: '人', pinyin: 'rén', meaning: '一撇一捺互相依靠，站得稳稳的', words: ['大人', '人们', '好人'] },
  { group: 'body', char: '大', pinyin: 'dà', meaning: '像小朋友张开双臂说“好大”', words: ['大人', '大象', '大家'] },
  { group: 'body', char: '小', pinyin: 'xiǎo', meaning: '中间一竖钩，两边轻轻点两点', words: ['小草', '小手', '大小'] },
  { group: 'body', char: '口', pinyin: 'kǒu', meaning: '张开小嘴巴大声朗读的样子', words: ['出口', '入口', '人口'] },
  { group: 'body', char: '手', pinyin: 'shǒu', meaning: '张开的小手掌和灵巧手指', words: ['小手', '拍手', '动手'] },
  { group: 'body', char: '目', pinyin: 'mù', meaning: '亮晶晶竖起来的小眼睛', words: ['目光', '耳目', '题目'] },
  { group: 'body', char: '耳', pinyin: 'ěr', meaning: '认真听故事的小耳朵轮廓', words: ['耳朵', '木耳', '耳机'] },
  { group: 'body', char: '天', pinyin: 'tiān', meaning: '“大”字头顶一片高高的蓝天', words: ['蓝天', '今天', '天气'] },
  // 数字与方位 (5)
  { group: 'basic', char: '一', pinyin: 'yī', meaning: '一根平平稳稳的小木棒', words: ['一个', '第一', '一起'] },
  { group: 'basic', char: '二', pinyin: 'èr', meaning: '上短下长的两根小木棒', words: ['二月', '第二', '十二'] },
  { group: 'basic', char: '三', pinyin: 'sān', meaning: '三横排排坐，最下面最长最稳', words: ['三个', '三月', '三思'] },
  { group: 'basic', char: '上', pinyin: 'shàng', meaning: '小旗子稳稳插在地面之上', words: ['上学', '山上', '向上'] },
  { group: 'basic', char: '下', pinyin: 'xià', meaning: '长横像屋顶，小点躲在下面', words: ['下雨', '下面', '下课'] },
  // 动物与天气 (11)
  { group: 'world', char: '云', pinyin: 'yún', meaning: '天空中飘着软绵绵的白云', words: ['白云', '乌云', '云朵'] },
  { group: 'world', char: '风', pinyin: 'fēng', meaning: '吹动树叶呼呼响的春风', words: ['春风', '大风', '风车'] },
  { group: 'world', char: '雨', pinyin: 'yǔ', meaning: '乌云下面落下四颗小雨滴', words: ['下雨', '雨伞', '春雨'] },
  { group: 'world', char: '花', pinyin: 'huā', meaning: '草字头下面盛开漂亮花瓣', words: ['花朵', '红花', '花园'] },
  { group: 'world', char: '鸟', pinyin: 'niǎo', meaning: '停在树枝上啁啾唱歌的小鸟', words: ['小鸟', '飞鸟', '鸟窝'] },
  { group: 'world', char: '虫', pinyin: 'chóng', meaning: '扭来扭去爬行的小昆虫', words: ['小虫', '虫子', '瓢虫'] },
  { group: 'world', char: '鱼', pinyin: 'yú', meaning: '小河里摇着尾巴游泳的小鱼', words: ['小鱼', '金鱼', '鱼儿'] },
  { group: 'world', char: '牛', pinyin: 'niú', meaning: '顶着弯弯牛角吃草的小牛', words: ['小牛', '黄牛', '牛奶'] },
  { group: 'world', char: '羊', pinyin: 'yáng', meaning: '头上有一对对称小羊角的绵羊', words: ['山羊', '绵羊', '小羊'] },
  { group: 'world', char: '马', pinyin: 'mǎ', meaning: '在草原上哒哒奔跑的小马', words: ['小马', '马车', '马上'] },
  { group: 'world', char: '石', pinyin: 'shí', meaning: '山崖下面方方正正的大石头', words: ['石头', '石子', '宝石'] },
];

export const MATH_FEYNMAN_QUESTS = [
  { id: 'm1', a: 8, b: 5, wrongAnswer: 12, itemIcon: '🍎', itemName: '红苹果', bearQuote: '8 个苹果加 5 个苹果，我掰完手指算出来是 12，小老师我算对了吗？', options: [12, 13, 14] },
  { id: 'm2', a: 9, b: 4, wrongAnswer: 12, itemIcon: '🍓', itemName: '大草莓', bearQuote: '9 颗草莓加 4 颗草莓，我觉得是 12 颗，快来帮我检查一下。', options: [12, 13, 15] },
  { id: 'm3', a: 7, b: 6, wrongAnswer: 14, itemIcon: '🍊', itemName: '甜橘子', bearQuote: '7 个橘子再加 6 个，我猜是 14 个，快用十格阵摆给我看看。', options: [12, 13, 14] },
  { id: 'm4', a: 8, b: 6, wrongAnswer: 13, itemIcon: '⭐', itemName: '小星星', bearQuote: '8 颗星星加 6 颗星星，我数晕啦，是不是 13 颗呀？', options: [13, 14, 15] },
  { id: 'm5', a: 9, b: 6, wrongAnswer: 14, itemIcon: '🍒', itemName: '樱桃', bearQuote: '9 颗樱桃加 6 颗，我算成 14 啦，凑十法该怎么拆？', options: [14, 15, 16] },
  { id: 'm6', a: 7, b: 5, wrongAnswer: 11, itemIcon: '🍑', itemName: '水蜜桃', bearQuote: '7 个桃子加 5 个桃子，我猜是 11 个，好像少算了 1 个。', options: [11, 12, 13] },
  { id: 'm7', a: 8, b: 7, wrongAnswer: 16, itemIcon: '🍐', itemName: '香梨', bearQuote: '8 个香梨再来 7 个，一共 16 个对不对呀？', options: [14, 15, 16] },
  { id: 'm8', a: 9, b: 8, wrongAnswer: 16, itemIcon: '🍋', itemName: '柠檬', bearQuote: '9 个柠檬加 8 个柠檬，是不是 16 个？', options: [16, 17, 18] },
];

export const CLOCK_QUESTS = [
  { hour: 7, minute: 0, label: '7:00（早上起床）', options: ['7:00', '7:30', '12:00'] },
  { hour: 8, minute: 30, label: '8:30（背书包上学）', options: ['8:00', '8:30', '6:30'] },
  { hour: 12, minute: 0, label: '12:00（吃午饭）', options: ['12:00', '12:30', '3:00'] },
  { hour: 3, minute: 30, label: '3:30（下午放学）', options: ['3:00', '3:30', '6:15'] },
  { hour: 6, minute: 0, label: '6:00（吃晚饭）', options: ['6:00', '6:30', '12:30'] },
  { hour: 9, minute: 0, label: '9:00（睡觉时间）', options: ['9:00', '9:30', '3:00'] },
];

export const PATTERN_QUESTS = [
  { id: 'p1', title: '水果排队找规律，问号处应该是谁？', seq: ['🍎', '🍌', '🍎', '🍌', '🍎', '?'], answer: '🍌', options: ['🍎', '🍌', '🍇'], explain: '规律是「红苹果、黄香蕉」两个一组轮流排队，所以下一个是黄香蕉。' },
  { id: 'p2', title: '圆球规律阵！下一个应该放什么？', seq: ['●', '○', '○', '●', '○', '?'], answer: '○', options: ['●', '○', '△'], explain: '规律是「1实心、2空心」三个一组循环，后面要跟两个空心圆。' },
  { id: 'p3', title: '数字青蛙跳荷叶，下一片荷叶是几？', seq: ['2', '4', '6', '8', '?'], answer: '10', options: ['9', '10', '12'], explain: '每次往前跳 2 格（+2），8 再加 2 就是 10。' },
  { id: 'p4', title: '几何图形排队，问号里藏着谁？', seq: ['▲', '■', '●', '▲', '■', '?'], answer: '●', options: ['▲', '■', '●'], explain: '规律是「三角、方框、圆圈」三个一组循环。' },
  { id: 'p5', title: '小火车车厢编号，最后一节是几号？', seq: ['5', '10', '15', '?'], answer: '20', options: ['16', '20', '25'], explain: '五个五个地往后数（+5），15 再加 5 就是 20。' },
  { id: 'p6', title: '递增数阵！空缺处应该是几？', seq: ['1', '3', '5', '7', '?'], answer: '9', options: ['8', '9', '10'], explain: '单数每次多 2，7 后面是 9。' },
];

export const ENGLISH_THEMES = [
  {
    id: 'food',
    label: '美食小店',
    words: [
      { word: 'apple', audioKey: 'en_w_apple', sentAudioKey: 'en_s_apple', phonics: 'a · p · ple', zh: '苹果', emoji: '🍎', sentence: 'I like red apples!', sentenceZh: '我喜欢红苹果！' },
      { word: 'ice cream', audioKey: 'en_w_ice_cream', sentAudioKey: 'en_s_ice_cream', phonics: 'ice · cream', zh: '冰淇淋', emoji: '🍦', sentence: 'One ice cream, please!', sentenceZh: '请给我一个冰淇淋！' },
      { word: 'milk', audioKey: 'en_w_milk', sentAudioKey: 'en_s_milk', phonics: 'm · i · lk', zh: '牛奶', emoji: '🥛', sentence: 'Drink warm milk.', sentenceZh: '喝一口温牛奶。' },
      { word: 'cake', audioKey: 'en_w_cake', sentAudioKey: 'en_s_cake', phonics: 'c · a · ke', zh: '蛋糕', emoji: '🎂', sentence: 'Yummy birthday cake!', sentenceZh: '好吃的生日蛋糕！' },
    ],
  },
  {
    id: 'animals',
    label: '萌宠动物',
    words: [
      { word: 'cat', audioKey: 'en_w_cat', sentAudioKey: 'en_s_cat', phonics: 'c · a · t', zh: '小猫', emoji: '🐱', sentence: 'Look at the cute cat!', sentenceZh: '看这只可爱的小猫！' },
      { word: 'dog', audioKey: 'en_w_dog', sentAudioKey: 'en_s_dog', phonics: 'd · o · g', zh: '小狗', emoji: '🐶', sentence: 'The dog can run fast.', sentenceZh: '小狗跑得真快。' },
      { word: 'panda', audioKey: 'en_w_panda', sentAudioKey: 'en_s_panda', phonics: 'pan · da', zh: '大熊猫', emoji: '🐼', sentence: 'Panda loves bamboo.', sentenceZh: '大熊猫最爱吃竹子。' },
      { word: 'duck', audioKey: 'en_w_duck', sentAudioKey: 'en_s_duck', phonics: 'd · u · ck', zh: '小鸭子', emoji: '🦆', sentence: 'Yellow duck can swim.', sentenceZh: '小黄鸭会游泳。' },
    ],
  },
  {
    id: 'daily',
    label: '日常礼貌',
    words: [
      { word: 'hello', audioKey: 'en_w_hello', sentAudioKey: 'en_s_hello', phonics: 'hel · lo', zh: '你好', emoji: '👋', sentence: 'Hello, my good friend!', sentenceZh: '你好呀，我的好朋友！' },
      { word: 'thank you', audioKey: 'en_w_thank_you', sentAudioKey: 'en_s_thank_you', phonics: 'th · ank · you', zh: '谢谢你', emoji: '🙌', sentence: 'Thank you, little bear!', sentenceZh: '谢谢你，小熊！' },
      { word: 'sun', audioKey: 'en_w_sun', sentAudioKey: 'en_s_sun', phonics: 's · u · n', zh: '太阳', emoji: '☀️', sentence: 'The sun is bright!', sentenceZh: '太阳公公真明亮！' },
      { word: 'rainbow', audioKey: 'en_w_rainbow', sentAudioKey: 'en_s_rainbow', phonics: 'rain · bow', zh: '彩虹', emoji: '🌈', sentence: 'I see a rainbow!', sentenceZh: '我看见一道彩虹！' },
    ],
  },
];

export const ENGLISH_WORDS = ENGLISH_THEMES[0].words;

export const ENGLISH_THEATERS = [
  {
    id: 'icecream',
    title: '小熊冰淇淋店',
    npcName: '熊老板',
    progressLabels: ['进店问好', '点冰淇淋', '礼貌道谢'],
    winTitle: '成功用英文买到了草莓冰淇淋',
    steps: [
      { step: 1, bearEn: 'Hello! Welcome to Bear Ice Cream Shop!', bearKey: 'en_th1_b1', bearZh: '你好呀！欢迎来到小熊冰淇淋店！', kidPromptEn: 'Hello!', kidKey: 'en_th1_k1', kidPromptZh: '勇敢打个招呼', keywords: ['hello', 'hi', 'hey'] },
      { step: 2, bearEn: 'What would you like today?', bearKey: 'en_th1_b2', bearZh: '今天想点什么好吃的呀？', kidPromptEn: 'Ice cream, please!', kidKey: 'en_th1_k2', kidPromptZh: '大声点一份冰淇淋', keywords: ['ice', 'cream', 'please', 'cake', 'apple'] },
      { step: 3, bearEn: 'Here you are! Yummy strawberry ice cream!', bearKey: 'en_th1_b3', bearZh: '给你！香喷喷的草莓冰淇淋做好啦！', kidPromptEn: 'Thank you!', kidKey: 'en_th1_k3', kidPromptZh: '礼貌地说声谢谢', keywords: ['thank', 'thanks', 'you'] },
    ],
  },
  {
    id: 'petshop',
    title: '魔法宠物乐园',
    npcName: '狐狸园长',
    progressLabels: ['晨间问好', '挑选萌宠', '挥手道别'],
    winTitle: '成功用英文认识了新萌宠伙伴',
    steps: [
      { step: 1, bearEn: 'Good morning! Welcome to Magic Pet Park!', bearKey: 'en_th2_b1', bearZh: '早上好！欢迎来到魔法宠物乐园！', kidPromptEn: 'Good morning!', kidKey: 'en_th2_k1', kidPromptZh: '礼貌问早安', keywords: ['good', 'morning', 'hello', 'hi'] },
      { step: 2, bearEn: 'Which pet do you like? A cat or a dog?', bearKey: 'en_th2_b2', bearZh: '你喜欢哪只小动物？小猫还是小狗？', kidPromptEn: 'I like the cat!', kidKey: 'en_th2_k2', kidPromptZh: '说出喜欢的动物', keywords: ['like', 'cat', 'dog', 'panda'] },
      { step: 3, bearEn: 'Meow! The cute cat loves you too! Bye-bye!', bearKey: 'en_th2_b3', bearZh: '喵呜！可爱的小猫也喜欢你！再见啦！', kidPromptEn: 'Bye-bye!', kidKey: 'en_th2_k3', kidPromptZh: '开心地挥手再见', keywords: ['bye', 'goodbye', 'see', 'thank'] },
    ],
  },
];

export const AI_PROMPT_SLOTS = {
  hero: [
    { id: 'cat', label: '橘色小猫', emoji: '🐱' },
    { id: 'dino', label: '绿色小恐龙', emoji: '🦖' },
    { id: 'bunny', label: '长耳小兔', emoji: '🐰' },
    { id: 'panda', label: '圆滚滚熊猫', emoji: '🐼' },
    { id: 'fox', label: '聪明小狐狸', emoji: '🦊' },
  ],
  outfit: [
    { id: 'astro', label: '宇航员头盔', badge: '宇航头盔' },
    { id: 'cape', label: '超人红斗篷', badge: '超人斗篷' },
    { id: 'chef', label: '白色厨师帽', badge: '厨师帽' },
    { id: 'wizard', label: '星星魔法帽', badge: '魔法帽' },
    { id: 'crown', label: '金色小皇冠', badge: '小皇冠' },
  ],
  place: [
    { id: 'moon', label: '弯弯的月球上', bg: '#2B3A67', accent: '#FFE66D' },
    { id: 'ocean', label: '海底城堡里', bg: '#1D7898', accent: '#7CE8FF' },
    { id: 'rainbow', label: '彩虹云端上', bg: '#4E8DF5', accent: '#FFD166' },
    { id: 'forest', label: '萤火虫森林里', bg: '#245846', accent: '#A7F3D0' },
    { id: 'snow', label: '冰雪城堡前', bg: '#3B6E9C', accent: '#E0F2FE' },
  ],
  action: [
    { id: 'melon', label: '大口吃冰西瓜', emoji: '🍉' },
    { id: 'train', label: '开神奇小火车', emoji: '🚂' },
    { id: 'firework', label: '放泡泡烟花', emoji: '🎆' },
    { id: 'guitar', label: '弹吉他开派对', emoji: '🎸' },
    { id: 'rocket', label: '放飞小火箭', emoji: '🚀' },
  ],
};

export const AI_BUG_QUIZZES = [
  { id: 'bug1', statement: '“企鹅最喜欢住在热乎乎的大沙漠里晒太阳！”', isFake: true, truth: '抓到啦！企鹅不怕冷，主要住在冰天雪地的南极附近，不住在热沙漠里。', hint: '想一想，企鹅身上的厚羽毛是防晒还是保暖的？' },
  { id: 'bug2', statement: '“三角形一共有 4 条直直的边和 4 个尖尖的角！”', isFake: true, truth: '好眼力！三角形只有 3 条边、3 个角，有 4 条边的是四边形。', hint: '听名字就露馅啦：“三”角形有几个角？' },
  { id: 'bug3', statement: '“太阳每天早上从东方升起，傍晚从西方落下。”', isFake: false, truth: '判断正确！这次 AI 没有胡说八道，太阳确实东升西落。', hint: '记住顺口溜：早上起来面向太阳，前面是东。' },
  { id: 'bug4', statement: '“金鱼只要闭上眼睛，就能像小猫一样呼呼睡大觉！”', isFake: true, truth: '抓虫成功！金鱼没有眼皮，所以它睡觉时眼睛也是睁着的。', hint: '仔细观察过鱼缸里的小金鱼吗？它有眼皮吗？' },
  { id: 'bug5', statement: '“大熊猫最爱吃新鲜的竹子，它是我国的国宝。”', isFake: false, truth: '答对啦！这句话完全是真的，大熊猫最爱吃竹子。', hint: '去动物园看过熊猫抱着什么啃吗？' },
  { id: 'bug6', statement: '“长颈鹿脖子这么长，是因为它每天在水里当潜水艇！”', isFake: true, truth: '抓到糊涂虫！长颈鹿住在陆地草原上，长脖子是为了够到高处嫩叶。', hint: '长颈鹿住在大草原还是大海里？' },
  { id: 'bug7', statement: '“蜘蛛一共有 8 条腿，比 6 条腿的蚂蚁多 2 条腿。”', isFake: false, truth: '判断很准！昆虫是 6 条腿，蜘蛛是 8 条腿，AI 这次说对了。', hint: '数一数蜘蛛左右两边各几条腿。' },
  { id: 'bug8', statement: '“冰块放进热汤里会越变越大，永远不会融化！”', isFake: true, truth: '破案啦！冰块遇热会融化成水，不会越变越大。', hint: '夏天吃冰棍，太热时会怎么样？' },
];

export const CODING_MAZE_LEVELS = [
  { id: 'lv1', title: '第 1 关：直线出发', tip: '小芽面向右，点 3 次「前进」就能拿到星星。', size: 4, start: { x: 0, y: 1, dir: 0 }, goal: { x: 3, y: 1 }, walls: [[1, 0], [2, 2]] },
  { id: 'lv2', title: '第 2 关：学会转弯', tip: '先直走到右上角拐点，再「右转」向下走拿到星星。', size: 4, start: { x: 0, y: 0, dir: 0 }, goal: { x: 2, y: 2 }, walls: [[0, 1], [1, 1], [3, 0]] },
  { id: 'lv3', title: '第 3 关：绕过石山', tip: '前进遇阻时，试试「前进 → 右转 → 前进 → 左转 → 前进」。', size: 4, start: { x: 0, y: 1, dir: 0 }, goal: { x: 3, y: 2 }, walls: [[2, 1], [0, 2], [1, 3]] },
  { id: 'lv4', title: '第 4 关：蛇形寻星', tip: '挑战小程序员进阶路径，规划好每一步方向！', size: 4, start: { x: 0, y: 3, dir: 3 }, goal: { x: 3, y: 0 }, walls: [[1, 3], [1, 2], [2, 1], [3, 2]] },
];

export const PARENT_DAILY_TIPS = [
  '陪娃写字少说“写歪了”，改说“这一笔的收尾比刚才稳多了”。',
  '孩子掰手指很正常，那是脑中正在建立数感。带他摆十格阵凑满 10，自然就扔掉手指了。',
  '英语启蒙初期最忌讳逐字纠音。他敢喊出 Ice cream，就比默默背 20 个单词更值得庆祝。',
  'AI 时代拉开差距的不是背诵量，而是“把问题说清楚”和“不轻信答案”的习惯。',
];

export const FREE_TREASURE_LINKS = [
  { name: '国家中小学智慧教育平台', url: 'https://basic.smartedu.cn/', tag: '官方免费 · 教材微课', desc: '教育部官方出品，全学科电子课本与同步微课。', badge: '国内直连' },
  { name: '故宫博物院 · 青少版', url: 'https://young.dpm.org.cn/', tag: '人文美学 · 小学专区', desc: '专为小学生打造的建筑、节气、文物互动展厅。', badge: '国内直连' },
  { name: 'PhET 互动仿真实验', url: 'https://phet.colorado.edu/zh_CN/', tag: '数理启蒙 · 动手实验', desc: '科罗拉多大学开源中文科学/数学仿真实验室。', badge: '简体中文' },
  { name: 'Blockly Games', url: 'https://blockly.games/?lang=zh-hans', tag: '逻辑思维 · 零基础', desc: 'Google 开源图形化积木编程闯关游戏。', badge: '简体中文' },
  { name: 'Chrome Music Lab', url: 'https://musiclab.chromeexperiments.com/', tag: '音乐启蒙 · 零门槛', desc: '无需英文，点点画画就能创作节奏与旋律。', badge: '完全免费' },
  { name: 'Lichess 国际象棋', url: 'https://lichess.org/learn', tag: '棋类思维 · 无广告', desc: '纯公益无广告、支持简体中文的象棋入门练习。', badge: '简体中文' },
];
