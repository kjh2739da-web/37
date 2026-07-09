// Global JavaScript Error Logger for Diagnostics
window.onerror = function(msg, url, line, col, error) {
  const errorDiv = document.createElement('div');
  errorDiv.style.position = 'fixed';
  errorDiv.style.top = '0';
  errorDiv.style.left = '0';
  errorDiv.style.width = '100%';
  errorDiv.style.backgroundColor = '#ff453a';
  errorDiv.style.color = '#ffffff';
  errorDiv.style.padding = '16px';
  errorDiv.style.zIndex = '99999';
  errorDiv.style.fontFamily = 'monospace';
  errorDiv.style.fontSize = '14px';
  errorDiv.style.lineHeight = '1.4';
  errorDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
  
  errorDiv.innerHTML = `
    <strong>⚠️ JavaScript Runtime Error Detected</strong><br>
    Message: ${msg}<br>
    Line: ${line} | Column: ${col}<br>
    Stack Trace: <pre style="margin: 8px 0 0 0; white-space: pre-wrap; font-size: 12px;">${error ? error.stack : ''}</pre>
  `;
  document.body.appendChild(errorDiv);
  return false;
};

// Defensive DOM Helper Functions
function safeAddListener(element, event, callback) {
  if (element) {
    element.addEventListener(event, callback);
  }
}

function safeSetText(element, text) {
  if (element) {
    element.textContent = text;
  }
}

function safeSetHtml(element, html) {
  if (element) {
    element.innerHTML = html;
  }
}

function safeSetVal(element, val) {
  if (element) {
    element.value = val;
  }
}

function safeSetChecked(element, checked) {
  if (element) {
    element.checked = checked;
  }
}

function safeSetStyleWidth(element, widthVal) {
  if (element && element.style) {
    element.style.width = widthVal;
  }
}

function safeSetStyleColor(element, colorVal) {
  if (element && element.style) {
    element.style.color = colorVal;
  }
}

function safeAddClass(element, className) {
  if (element && element.classList) {
    element.classList.add(className);
  }
}

function safeRemoveClass(element, className) {
  if (element && element.classList) {
    element.classList.remove(className);
  }
}

function safeToggleClass(element, className, force) {
  if (element && element.classList) {
    if (force !== undefined) {
      element.classList.toggle(className, force);
    } else {
      element.classList.toggle(className);
    }
  }
}

// App State Management
let state = {
  sermons: [],
  currentSermonId: '',
  currentParagraphIndex: 0,
  currentMode: 'read',
  fontSizeClass: 'font-md',
  firstLetterStyle: 'syllable', // 'syllable' or 'jamo'
  writeMode: 'free', // 'free' or 'structured'
  stageTheme: 'midnight', // 'midnight', 'holy', 'forest', 'neon'
  fontStyle: 'sans', // 'sans' or 'serif'
  celebrationStyle: 'confetti', // 'confetti', 'spark', 'fireflies'
  showTransitionHints: false, // Transition linking help toggle
  stats: {
    streak: 0,
    completedParasCount: 0,
    timeSpentToday: 0, // in minutes
    lastStudyDate: ''
  }
};

// Timer variables
let studyTimerInterval = null;
let secondsStudiedToday = 0;

// TTS variables
let activeUtterance = null;
let fallbackAudio = null; // V5.1 Mobile fallback HTML5 Audio object

// Media Recorder variables
let mediaRecorder = null;
let audioChunks = [];

// TED Mode Timer variables
let tedSectionTimerInterval = null;
let tedSectionSeconds = 0;
let tedTotalSeconds = 35 * 60; // 35 minutes default
let isTedActive = false;

// Korean Jamo Constants & Utility
const CHOSUNG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

function getChosung(char) {
  const code = char.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) {
    const index = Math.floor(((code - 0xAC00) / 28) / 21);
    return CHOSUNG[index];
  }
  return char;
}

// V6.1: Customized virtual room templates for Korean apartment style Memory Palace
const PALACE_ROOMS = [
  { name: '현관', icon: '🚪', furniture: ['🚪 현관문', '👞 신발장', '👣 발판 매트', '🌂 우산꽂이'] },
  { name: '작은방', icon: '🧸', furniture: ['🛏️ 싱글 침대', '📚 공부 책상', '🪟 작은 창문', '🧸 서랍장'] },
  { name: '주방', icon: '🍳', furniture: ['🍳 식탁', '🧴 기름병/양념통', '🥤 싱크대 수전', '🧊 냉장고'] },
  { name: '큰방', icon: '🛏️', furniture: ['🛏️ 부부 침대', '💄 화장대 거울', '📺 안방 TV', '👗 장롱 문'] },
  { name: '베란다', icon: '🪴', furniture: ['🪴 베란다 화분', '🧺 세탁기', '☀️ 빨래 건조대', '🪟 큰 유리창'] }
];

// Sample Data Definition (Updated for V6.1 Korean Rooms, Objects, and Mnemonic Stories)
const SAMPLE_SERMONS = [
  {
    id: 'sample-psalm23',
    title: '시편 23편 (다윗의 시)',
    description: '하나님이 우리의 목자되심을 고백하는 구약의 대표적 시편 구절입니다.',
    type: 'structured',
    content: `[서론]\n여호와는 나의 목자시니 내게 부족함이 없으리로다. 그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다.\n\n[본론 1]\n내 영혼을 소생시키시고 자기 이름을 위하여 의의 길로 인도하시는도다.\n\n[본론 2]\n내가 사망의 음침한 골짜기로 다닐지라도 해를 두려려하지 않을 것은 주께서 나와 함께 하심이라 주의 지팡이와 막대기가 나를 안위하시나이다.\n\n[본론 3]\n주께서 내 원수의 목전에서 내게 상을 차려 주시고 기름을 내 머리에 부으셨으니 내 잔이 넘치나이다.\n\n[결론]\n내 평생에 선하심과 인자하심이 반드시 나를 따르리니 내가 여호와의 집에 영원히 살리로다.`,
    paragraphs: [
      '여호와는 나의 목자시니 내게 부족함이 없으리로다. 그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다.',
      '내 영혼을 소생시키시고 자기 이름을 위하여 의의 길로 인도하시는도다.',
      '내가 사망의 음침한 골짜기로 다닐지라도 해를 두려워하지 않을 것은 주께서 나와 함께 하심이라 주의 지팡이와 막대기가 나를 안위하시나이다.',
      '주께서 내 원수의 목전에서 내게 상을 차려 주시고 기름을 내 머리에 부으셨으니 내 잔이 넘치나이다.',
      '내 평생에 선하심과 인자하심이 반드시 나를 따르리니 내가 여호와의 집에 영원히 살리로다.'
    ],
    keywords: [
      '목자, 부족함, 푸른 풀밭, 물가 인도',
      '영혼 소생, 자기 이름, 의의 길',
      '사망 골짜기, 두려움 없음, 주와 함께, 지팡이 막대기',
      '원수의 목전, 상을 차림, 기름 부음, 잔이 넘침',
      '선하심 인자하심, 반드시 따름, 여호와의 집, 영원'
    ],
    completedParagraphs: [false, false, false, false, false],
    mastery: [0, 0, 0, 0, 0],
    studyCount: [0, 0, 0, 0, 0],
    lastStudied: ['', '', '', '', ''],
    createdAt: new Date().toISOString(),
    // V6.1 Customized Stories for Psalm 23
    lociStories: [
      "현관문(🚪)을 열었더니 목자가 양을 안고 들어왔다. 그가 신발장(👞)에 신발을 정리하는데 자리가 아주 넉넉하여 부족함이 없었다. 발을 디딘 매트(👣)는 초록빛 푸른 풀밭으로 펼쳐졌고, 옆에 있는 우산꽂이(🌂)에서 시원한 생수가 흘러나와 목마른 나를 물가로 인도했다.",
      "작은방의 싱글 침대(🛏️)에 걸터앉았더니 온몸이 시원해지며 영혼이 소생되는 기분이었다. 공부 책상(📚)에 앉아 책을 펴자 내 이름(자기 이름)이 첫 장에 대문짝만하게 쓰여 있었고, 작은 창문(🪟)을 열어 밖을 보니 카펫처럼 쫙 뻗은 의의 길이 그려져 있어, 서랍장(🧸)에서 꺼낸 축복의 운동화를 신고 그 길을 걸어갔다.",
      "주방 식탁(🍳) 밑을 내려다보니 깊고 어두운 사망의 음침한 골짜기가 보였다. 하지만 식탁 위 기름병(🧴)의 성령의 기름 덕분에 아무것도 해를 두려워하지 않았고, 싱크대 수전(🥤)이 길쭉한 지팡이와 막대기처럼 나를 든든하게 받쳐주어 냉장고(🧊)에서 시원한 위로의 음료를 꺼내 마시듯 마음을 안위하셨다.",
      "큰방의 넓은 부부 침대(🛏️) 앞에 내 원수들이 주르륵 묶인 채(원수의 목전) 서 있었다. 나는 개의치 않고 화장대 거울(💄)을 보며 머리에 넘치도록 거룩한 기름을 부었고, 안방 TV(📺)를 켜서 내 축복의 잔이 콸콸 흘러넘치는 모습을 방송으로 즐기며, 장롱 문(👗)을 열어 푸짐하게 차려진 황금 밥상을 꺼내 보였다.",
      "베란다로 나가 화분(🪴) 속 싱그러운 나무들을 보니 하나님의 선하심과 인자하심이 느껴졌다. 세탁기(🧺)는 쉼 없이 웅웅 돌며 내 평생 반드시 복이 따를 것을 약속했고, 빨래 건조대(☀️) 위에는 여호와의 집의 모습이 그려진 웅장한 깃발이 펄럭였으며, 베란다의 투명한 큰 유리창(🪟) 너머 하늘을 보며 그 성전에 영원히 살 것을 다짐했다."
    ],
    // V6.1 Customized Loci objects for Psalm 23
    lociObjects: [
      [
        { furniture: '🚪 현관문', keyword: '목자', desc: '현관문을 열자마자 어린 양을 품에 안은 목자가 들어옵니다.' },
        { furniture: '👞 신발장', keyword: '부족함', desc: '신발이 넘쳐나서 신발장에 넣을 공간이 전혀 부족함이 없습니다.' },
        { furniture: '👣 발판 매트', keyword: '푸른 풀밭', desc: '현관 매트가 밟는 순간 싱그러운 초록색 푸른 풀밭으로 변합니다.' },
        { furniture: '🌂 우산꽂이', keyword: '물가 인도', desc: '우산에서 흐른 물이 우산꽂이 바닥에 시냇물가를 이루어 나를 인도합니다.' }
      ],
      [
        { furniture: '🛏️ 싱글 침대', keyword: '영혼 소생', desc: '침대에 드러눕는 순간 피로가 다 날아가며 내 영혼이 소생됩니다.' },
        { furniture: '📚 공부 책상', keyword: '자기 이름', desc: '책상 위에 내 이름 석 자(자기 이름)가 대문짝만하게 쓰여 있습니다.' },
        { furniture: '🪟 작은 창문', keyword: '의의 길', desc: '작은 창문 밖으로 내가 똑바로 걸어가야 할 빛나는 의의 길이 보입니다.' },
        { furniture: '🧸 서랍장', keyword: '인도하심', desc: '서랍장에서 축복의 신발을 꺼내어 신으며 나를 인도하시는 주를 봅니다.' }
      ],
      [
        { furniture: '🍳 식탁', keyword: '사망 골짜기', desc: '식탁 아래 어두운 그림자가 마치 사망의 음침한 골짜기처럼 보입니다.' },
        { furniture: '🧴 기름병/양념통', keyword: '두려움 없음', desc: '기름병의 성령의 기름 덕분에 어떤 해나 위험이 와도 두려움이 없습니다.' },
        { furniture: '🥤 싱크대 수전', keyword: '지팡이 막대기', desc: '길쭉한 수전 손잡이가 나를 인도하고 지켜줄 지팡이와 막대기 같습니다.' },
        { furniture: '🧊 냉장고', keyword: '안위하심', desc: '냉장고에서 시원한 위로의 음료를 꺼내 마시듯 마음을 평안히 안위하십니다.' }
      ],
      [
        { furniture: '🛏️ 부부 침대', keyword: '원수의 목전', desc: '침대 맞은편에 밧줄로 묶인 원수가 서서 내 밥상을 바라보고 있습니다.' },
        { furniture: '💄 화장대 거울', keyword: '기름 부음', desc: '화장대 거울을 보며 머리에 흘러넘치도록 거룩한 축복의 기름을 붓습니다.' },
        { furniture: '📺 안방 TV', keyword: '잔이 넘침', desc: 'TV 화면 속에서 잔에 물이 넘치도록 채워 콸콸 쏟아지는 방송이 나옵니다.' },
        { furniture: '👗 장롱 문', keyword: '상 차림', desc: '장롱 문을 여니 원수 앞에서 나를 위해 푸짐하게 차려진 상이 등장합니다.' }
      ],
      [
        { furniture: '🪴 베란다 화분', keyword: '선하심 인자하심', desc: '화분 속 파릇파릇한 화초들을 보며 하나님의 선하심과 인자하심을 느낍니다.' },
        { furniture: '🧺 세탁기', keyword: '평생/반드시', desc: '세탁기가 웅웅 힘차게 돌며 평생 동안 반드시 주님이 동행하심을 상징합니다.' },
        { furniture: '☀️ 빨래 건조대', keyword: '여호와의 집', desc: '건조대에 여호와의 웅장한 집(성전) 모습이 그려진 새 옷이 걸려 있습니다.' },
        { furniture: '🪟 큰 유리창', keyword: '영원히 삶', desc: '큰 창 너머 펼쳐진 맑은 하늘을 보며 여호와의 성전에 영원히 살 것을 고백합니다.' }
      ]
    ]
  },
  {
    id: 'sample-lordsprayer',
    title: '주기도문 (새번역)',
    description: '기독교 신앙의 뼈대를 이루는 예수님이 가르쳐주신 모범적 기도문입니다.',
    type: 'structured',
    content: `[서론]\n하늘에 계신 우리 아버지, 아버지의 이름을 거룩하게 하시며, 아버지의 나라가 오게 하소서.\n\n[본론 1]\n아버지의 뜻이 하늘에서와 같이 땅에서도 이루어지게 하소서.\n\n[본론 2]\n오늘 우리에게 일용할 양식을 주시고, 우리가 우리에게 잘못한 사람을 용서하여 준 것 같이, 우리 죄를 용서하여 주소서.\n\n[본론 3]\n우리를 시험에 빠지지 않게 하시고, 악에서 구하소서.\n\n[결론]\n나라와 권능과 영광이 영원히 아버지의 것입니다. 아멘.`,
    paragraphs: [
      '하늘에 계신 우리 아버지, 아버지의 이름을 거룩하게 하시며, 아버지의 나라가 오게 하소서.',
      '아버지의 뜻이 하늘에서와 같이 땅에서도 이루어지게 하소서.',
      '오늘 우리에게 일용할 양식을 주시고, 우리가 우리에게 잘못한 사람을 용서하여 준 것 같이, 우리 죄를 용서하여 주소서.',
      '우리를 시험에 빠지지 않게 하시고, 악에서 구하소서.',
      '나라와 권능과 영광이 영원히 아버지의 것입니다. 아멘.'
    ],
    keywords: [
      '하늘 아버지, 거룩함, 하나님 나라',
      '뜻이 이뤄짐, 하늘과 땅',
      '일용할 양식, 타인 용서, 내 죄 용서',
      '시험 예방, 악에서 구원',
      '나라 권능 영광, 영원히, 아멘'
    ],
    completedParagraphs: [false, false, false, false, false],
    mastery: [0, 0, 0, 0, 0],
    studyCount: [0, 0, 0, 0, 0],
    lastStudied: ['', '', '', '', ''],
    createdAt: new Date().toISOString(),
    // V6.1 Customized Stories for Lordsprayer
    lociStories: [
      "현관문(🚪)을 열고 들어섰더니 하늘에 계신 우리 아버지께서 마중 나와 안아주셨다. 신발장(👞) 위에 내 빛나는 이름표를 붙여 이름을 거룩하게 구별했고, 발판 매트(👣)를 밟는 순간 왕의 나라가 온 집안에 임하는 광경을 보았으며, 우산꽂이(🌂)에 꽂힌 우산 손잡이들이 금빛 광채 영광을 내뿜었다.",
      "작은방 침대(🛏️)에 눕자 내 몸에 딱 맞춰 침대가 스르륵 움직이며 내 소망과 뜻이 이뤄졌다. 공부 책상(📚) 위에 지구본을 굴리며 하나님의 거룩한 뜻이 하늘에서와 같이 저 땅바닥 끝까지 전파되기를 바랐고, 창문(🪟)을 열자 하늘의 은혜가 닿아 서랍장(🧸) 위에 화분 싹이 트며 생명의 꽃이 피어났다.",
      "주방 식탁(🍳) 위에 오늘 먹을 따끈따끈한 식빵(일용할 양식)이 가득 차려졌다. 요리용 기름병(🧴)의 때를 닦아주듯 나에게 잘못한 사람의 죄를 용서해 주었고, 싱크대 수전(🥤)의 물로 더러운 얼룩을 씻어내어 내 모든 죄책감을 깨끗이 제거했으며, 냉장고(🧊) 문을 열어 환한 빛으로 용서의 기쁨을 밝혔다.",
      "큰방 침대(🛏️)에 누웠더니 나를 나태하게 만들려는 달콤한 유혹(시험)들이 귓가에 맴돌았으나 이겨냈다. 벌떡 일어나 화장대(💄)의 거울을 보며 내 마음에 묻은 더러운 죄의 때(악)를 지워내어 구원을 얻었고, 안방 TV(📺)에서 흘러나오는 유혹의 채널을 돌려버리며 장롱 문(👗) 속에 소중한 마음의 평화를 고이 넣어두었다.",
      "베란다 화분(🪴)에 찬란하게 핀 꽃들은 하나님의 나라와 권세와 영광을 상징하는 왕관 모양이었다. 세마포 옷을 빤 세탁기(🧺)는 멈추지 않고 영원히 돌며 웅장하게 '아멘'하고 메아리쳤고, 건조대(☀️)에 걸린 하얀 옷들은 마치 천국 성전에 머무는 거룩한 성도들이 입을 세마포 같았으며, 베란다의 투명한 창창(🪟)을 통해 들어오는 빛을 보며 감격했다."
    ],
    // V6.1 Customized Loci objects for Lordsprayer
    lociObjects: [
      [
        { furniture: '🚪 현관문', keyword: '하늘의 아버지', desc: '현관문을 열자 하늘에서 인자하고 거룩하신 아버지가 나를 안아주십니다.' },
        { furniture: '👞 신발장', keyword: '이름 거룩', desc: '신발장에 금박 이름표를 붙여 아버지의 이름을 아름답게 구별합니다.' },
        { furniture: '👣 발판 매트', keyword: '나라 임함', desc: '매트를 디디는 순간 내 삶 전체에 영광스러운 하나님의 나라가 임합니다.' },
        { furniture: '🌂 우산꽂이', keyword: '영광', desc: '우산꽂이에 꽂힌 여러 개의 우산들이 태양처럼 밝은 영광의 빛을 뿜습니다.' }
      ],
      [
        { furniture: '🛏️ 싱글 침대', keyword: '뜻이 이뤄짐', desc: '침대가 내 자세에 맞춰 모양을 바꾸듯 아버지의 뜻이 온전히 내게 이뤄집니다.' },
        { furniture: '📚 공부 책상', keyword: '하늘과 땅', desc: '책상 위 지구본을 보며 하늘의 거룩한 은혜가 땅의 끝까지 미치길 기도합니다.' },
        { furniture: '🪟 작은 창문', keyword: '뜻의 성취', desc: '창문 틈으로 들어오는 빛이 하늘의 뜻이 이 땅에 이뤄짐을 선포합니다.' },
        { furniture: '🧸 서랍장', keyword: '생명', desc: '서랍장 위에 놓인 귀여운 화초 인형에서 파릇한 생명이 솟아납니다.' }
      ],
      [
        { furniture: '🍳 식탁', keyword: '일용할 양식', desc: '식탁 위에 매일 매일 필요한 갓 구운 생명의 양식이 가득 올려집니다.' },
        { furniture: '🧴 기름병/양념통', keyword: '죄 사함/용서', desc: '기름병의 묵은 기름때를 닦아주듯 이웃의 모든 죄와 허물을 너그럽게 용서합니다.' },
        { furniture: '🥤 싱크대 수전', keyword: '죄책감 제거', desc: '수전에서 쏟아지는 깨끗한 물로 내 영혼의 모든 더러운 죄책감을 씻어냅니다.' },
        { furniture: '🧊 냉장고', keyword: '진리/빛', desc: '냉장고 문을 열 때 비치는 밝은 불빛처럼 용서받은 자의 환한 기쁨이 솟아납니다.' }
      ],
      [
        { furniture: '🛏️ 부부 침대', keyword: '시험 예방', desc: '폭신한 안방 침대에 누워 게으름과 타락이라는 시험에 빠지지 않길 각오합니다.' },
        { furniture: '💄 화장대 거울', keyword: '악에서 구원', desc: '화장대 거울을 보며 내 마음에 묻은 더러운 시기와 악한 생각을 지워 구원받습니다.' },
        { furniture: '📺 안방 TV', keyword: '유혹 회피', desc: '안방 TV 화면에서 방영되는 세상의 악한 유혹들을 단호하게 꺼버립니다.' },
        { furniture: '👗 장롱 문', keyword: '평화', desc: '장롱 문 속에 깃든 깊은 침묵처럼 유혹을 극복하고 평화와 자유를 소장합니다.' }
      ],
      [
        { furniture: '🪴 베란다 화분', keyword: '나라 권세 영광', desc: '화분 속 활짝 핀 꽃잎들이 왕의 나라와 권세와 영광의 금관처럼 번쩍입니다.' },
        { furniture: '🧺 세탁기', keyword: '영원히/아멘', desc: '세탁기가 쉼 없이 웅웅 힘차게 도는 소리가 영원히 고백할 아멘 소리 같습니다.' },
        { furniture: '☀️ 빨래 건조대', keyword: '천국', desc: '건조대에 걸린 하얗고 깨끗한 옷들이 하늘 천국에서 입을 새 옷 같습니다.' },
        { furniture: '🪟 큰 유리창', keyword: '세마포', desc: '큰 창으로 들어오는 눈부신 햇살이 영원토록 주를 누릴 흰 세마포 같습니다.' }
      ]
    ]
  }
];

// Shuffle Helper for Hide Mode
let hideSeedShuffledIndices = [];
function initializeHideSeed(length) {
  hideSeedShuffledIndices = Array.from({ length }, (_, i) => i);
  for (let i = hideSeedShuffledIndices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [hideSeedShuffledIndices[i], hideSeedShuffledIndices[j]] = [hideSeedShuffledIndices[j], hideSeedShuffledIndices[i]];
  }
}

// Dom Elements Mapping
const el = {
  // Nav
  btnNavLibrary: document.getElementById('btn-nav-library'),
  btnNavStudy: document.getElementById('btn-nav-study'),
  btnNavStats: document.getElementById('btn-nav-stats'),
  // Views
  viewLibrary: document.getElementById('section-library'),
  viewStudy: document.getElementById('section-study'),
  viewStats: document.getElementById('section-stats'),
  // Library Controls
  sermonList: document.getElementById('sermon-list'),
  searchSermon: document.getElementById('search-sermon'),
  btnOpenAddModal: document.getElementById('btn-open-add-modal'),
  // Study Controls
  noSermonPlaceholder: document.getElementById('no-sermon-placeholder'),
  studyWorkspace: document.getElementById('study-workspace'),
  studySermonTitle: document.getElementById('study-sermon-title'),
  studySermonDesc: document.getElementById('study-sermon-desc'),
  studyBadge: document.getElementById('study-badge'),
  // Para Navigator
  btnPrevPara: document.getElementById('btn-prev-para'),
  btnNextPara: document.getElementById('btn-next-para'),
  currentParaNum: document.getElementById('current-para-num'),
  totalParaNum: document.getElementById('total-para-num'),
  currentParaName: document.getElementById('current-para-name'),
  // Mastery Progress
  sectionMasteryPercent: document.getElementById('section-mastery-percent'),
  sectionStudyCount: document.getElementById('section-study-count'),
  sectionMasteryFill: document.getElementById('section-mastery-fill'),
  // Text Box Options, View & Colored Border
  sermonTextView: document.getElementById('sermon-text-view'),
  studyTextDisplayCard: document.getElementById('study-text-display-card'), // Mapped to apply section colors
  btnDecreaseFont: document.getElementById('btn-decrease-font'),
  btnIncreaseFont: document.getElementById('btn-increase-font'),
  btnFocusToggle: document.getElementById('btn-focus-toggle'),
  btnFontToggle: document.getElementById('btn-font-toggle'),
  stageThemeSelect: document.getElementById('stage-theme-select'),
  celebrationStyleSelect: document.getElementById('celebration-style-select'),
  // Mode Tabs
  modeTabs: document.querySelectorAll('.mode-tab'),
  modePanels: document.querySelectorAll('.mode-panel'),
  // TTS Mode
  btnPlayTts: document.getElementById('btn-play-tts'),
  btnStopTts: document.getElementById('btn-stop-tts'),
  ttsSpeed: document.getElementById('tts-speed'),
  // Hide Mode
  hideSlider: document.getElementById('hide-slider'),
  hidePercentDisplay: document.getElementById('hide-percent-display'),
  // First Letter Mode
  btnToggleJamo: document.getElementById('btn-toggle-jamo'),
  btnToggleSyllable: document.getElementById('btn-toggle-syllable'),
  // Typing Mode
  typingInput: document.getElementById('typing-input'),
  accuracyValue: document.getElementById('accuracy-value'),
  accuracyProgress: document.getElementById('accuracy-progress'),
  btnResetTyping: document.getElementById('btn-reset-typing'),
  // Voice Mode
  btnRecordVoice: document.getElementById('btn-record-voice'),
  btnStopRecord: document.getElementById('btn-stop-record'),
  audioPlaybackContainer: document.getElementById('audio-playback-container'),
  audioPlayback: document.getElementById('audio-playback'),
  // TED Mode Elements
  btnStartTed: document.getElementById('btn-start-ted'),
  btnPauseTed: document.getElementById('btn-pause-ted'),
  btnResetTed: document.getElementById('btn-reset-ted'),
  btnFinishTed: document.getElementById('btn-finish-ted'),
  tedSectionTime: document.getElementById('ted-section-time'),
  tedTotalTime: document.getElementById('ted-total-time'),
  tedTotalProgressFill: document.getElementById('ted-total-progress-fill'),
  tedSelfAssessment: document.getElementById('ted-self-assessment'),
  btnSubmitAssessment: document.getElementById('btn-submit-assessment'),
  // Transition bridge hints & Minimap (V5 additions)
  transitionHintPrev: document.getElementById('transition-hint-prev'),
  transitionHintNext: document.getElementById('transition-hint-next'),
  transitionHintToggleCheckbox: document.getElementById('transition-hint-toggle-checkbox'),
  sermonFlowMinimap: document.getElementById('sermon-flow-minimap'),
  // Memory Palace Elements (V6 additions)
  palaceRoomsGrid: document.getElementById('palace-rooms-grid'),
  palaceRoomTitle: document.getElementById('palace-room-title'),
  lociObjectsList: document.getElementById('loci-objects-list'),
  palaceStoryTextarea: document.getElementById('palace-story-textarea'),
  btnSavePalaceStory: document.getElementById('btn-save-palace-story'),
  btnAutoPalaceStory: document.getElementById('btn-auto-palace-story'),
  // Card News Elements (V7.2)
  cardnewsSlideContainer: document.getElementById('cardnews-slide-container'),
  cardnewsSlideCounter: document.getElementById('cardnews-slide-counter'),
  btnCardnewsPrev: document.getElementById('btn-cardnews-prev'),
  btnCardnewsNext: document.getElementById('btn-cardnews-next'),
  // Stats View
  statStreak: document.getElementById('stat-streak'),
  statCompletedParas: document.getElementById('stat-completed-paras'),
  statTimeSpent: document.getElementById('stat-time-spent'),
  btnResetData: document.getElementById('btn-reset-data'),
  // One UI Theme Switches
  oneuiSidebarCheckbox: document.getElementById('oneui-sidebar-checkbox'),
  oneuiSettingsCheckbox: document.getElementById('oneui-settings-checkbox'),
  // Global / Modals
  sermonModal: document.getElementById('sermon-modal'),
  sermonForm: document.getElementById('sermon-form'),
  modalTitle: document.getElementById('modal-title'),
  editSermonId: document.getElementById('edit-sermon-id'),
  sermonTitleInput: document.getElementById('sermon-title-input'),
  sermonDescInput: document.getElementById('sermon-desc-input'),
  // Form containers
  btnWriteFree: document.getElementById('btn-write-free'),
  btnWriteStructured: document.getElementById('btn-write-structured'),
  freeContentContainer: document.getElementById('free-content-container'),
  structuredContentContainer: document.getElementById('structured-content-container'),
  sermonContentInput: document.getElementById('sermon-content-input'),
  // Structured Form fields
  sermonIntroInput: document.getElementById('sermon-intro-input'),
  sermonIntroKeywords: document.getElementById('sermon-intro-keywords'),
  sermonBody1Input: document.getElementById('sermon-body1-input'),
  sermonBody1Keywords: document.getElementById('sermon-body1-keywords'),
  sermonBody2Input: document.getElementById('sermon-body2-input'),
  sermonBody2Keywords: document.getElementById('sermon-body2-keywords'),
  sermonBody3Input: document.getElementById('sermon-body3-input'),
  sermonBody3Keywords: document.getElementById('sermon-body3-keywords'),
  sermonConclusionInput: document.getElementById('sermon-conclusion-input'),
  sermonConclusionKeywords: document.getElementById('sermon-conclusion-keywords'),
  
  btnCloseModal: document.getElementById('btn-close-modal'),
  btnCancelSermon: document.getElementById('btn-cancel-sermon'),
  btnCompleteStudy: document.getElementById('btn-complete-study'),
  btnBackToList: document.getElementById('btn-back-to-list'),
  toastContainer: document.getElementById('toast-container')
};

// Initialize Application
function init() {
  loadData();
  setupEventListeners();
  setupStarsRating();
  renderLibrary();
  updateStatsUI();
  startStudyTimer();
  
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service Worker Registered'))
      .catch((err) => console.log('Service Worker Failed to Register', err));
  }
}

// Load from LocalStorage & Migrate (Migrated schema for V6 Palace Mnemonic)
function loadData() {
  const storedSermons = localStorage.getItem('sermons');
  if (storedSermons) {
    state.sermons = JSON.parse(storedSermons);
    state.sermons.forEach(s => {
      if (!s.type) s.type = 'free';
      if (!s.keywords) s.keywords = Array(s.paragraphs.length).fill('');
      if (!s.mastery) s.mastery = Array(s.paragraphs.length).fill(0);
      if (!s.studyCount) s.studyCount = Array(s.paragraphs.length).fill(0);
      if (!s.lastStudied) s.lastStudied = Array(s.paragraphs.length).fill('');
      
      // V6.1 Schema migration & auto generation for custom or old V5 sermons
      migrateSermonToV6(s);
    });
    saveSermons();
  } else {
    state.sermons = [...SAMPLE_SERMONS];
    saveSermons();
  }

  const storedStats = localStorage.getItem('sermon_stats');
  if (storedStats) {
    state.stats = JSON.parse(storedStats);
  } else {
    state.stats = {
      streak: 0,
      completedParasCount: 0,
      timeSpentToday: 0,
      lastStudyDate: ''
    };
  }

  // Load configuration variables
  state.stageTheme = localStorage.getItem('stage_theme') || 'midnight';
  state.fontStyle = localStorage.getItem('font_style') || 'sans';
  state.celebrationStyle = localStorage.getItem('celebration_style') || 'confetti';
  state.showTransitionHints = localStorage.getItem('show_transition_hints') === 'true';

  // Update controls
  safeSetVal(el.stageThemeSelect, state.stageTheme);
  safeSetVal(el.celebrationStyleSelect, state.celebrationStyle);
  safeSetChecked(el.transitionHintToggleCheckbox, state.showTransitionHints);

  // Apply stage theme class
  applyStageThemeClass(state.stageTheme);
  
  // Apply font style
  applyFontStyle(state.fontStyle);

  // Load theme preference (One UI style)
  const storedTheme = localStorage.getItem('theme') || 'dark';
  if (storedTheme === 'light') {
    safeRemoveClass(document.body, 'dark-theme');
    safeAddClass(document.body, 'light-theme');
    safeSetChecked(el.oneuiSidebarCheckbox, false);
    safeSetChecked(el.oneuiSettingsCheckbox, false);
  } else {
    safeRemoveClass(document.body, 'light-theme');
    safeAddClass(document.body, 'dark-theme');
    safeSetChecked(el.oneuiSidebarCheckbox, true);
    safeSetChecked(el.oneuiSettingsCheckbox, true);
  }

  checkDailyStreak();
}

// Split text into exactly 5 proportional parts intelligently (Intro, Body 1-3, Conclusion)
function splitTextIntoExactly5Parts(text) {
  text = (text || '').trim();
  if (!text) {
    return [
      '(서론 본문 내용이 비어 있습니다. 등록을 수정해 주세요.)',
      '(본론 1 본문 내용이 비어 있습니다.)',
      '(본론 2 본문 내용이 비어 있습니다.)',
      '(본론 3 본문 내용이 비어 있습니다.)',
      '(결론 본문 내용이 비어 있습니다.)'
    ];
  }

  // Try to split by double lines first
  let paragraphs = text.split(/\n\s*\n/).map(p => p.trim()).filter(p => p);

  if (paragraphs.length === 5) {
    return paragraphs;
  }

  // If paragraphs count is different, split by sentence boundaries proportionally into 5 parts
  const sentences = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s);

  if (sentences.length >= 5) {
    const parts = [];
    const baseCount = Math.floor(sentences.length / 5);
    const remainder = sentences.length % 5;
    let currentIdx = 0;
    
    for (let i = 0; i < 5; i++) {
      const count = baseCount + (i < remainder ? 1 : 0);
      parts.push(sentences.slice(currentIdx, currentIdx + count).join(' '));
      currentIdx += count;
    }
    return parts;
  }

  // If sentences count is less than 5, split by space words
  const words = text.split(/\s+/).filter(w => w);
  if (words.length >= 5) {
    const parts = [];
    const baseCount = Math.floor(words.length / 5);
    const remainder = words.length % 5;
    let currentIdx = 0;
    
    for (let i = 0; i < 5; i++) {
      const count = baseCount + (i < remainder ? 1 : 0);
      parts.push(words.slice(currentIdx, currentIdx + count).join(' '));
      currentIdx += count;
    }
    return parts;
  }

  // Fallback: pad with placeholders
  const parts = [...paragraphs];
  while (parts.length < 5) {
    parts.push('(학습 문단 부족: 본문 내용을 입력하고 수정해 주세요.)');
  }
  return parts.slice(0, 5);
}

// V6.1 Sermon schema migration helper with 5-section self-healing database enforcement
function migrateSermonToV6(s) {
  // 1. Enforce exactly 5 paragraphs using splitTextIntoExactly5Parts
  const combinedText = (s.paragraphs || []).join('\n\n').trim();
  s.paragraphs = splitTextIntoExactly5Parts(combinedText);

  // 2. Adjust keywords and other parallel arrays to be exactly length 5
  const adjustLength = (arr, defaultValue) => {
    if (!arr) arr = [];
    let temp = [...arr];
    if (temp.length < 5) {
      while (temp.length < 5) temp.push(defaultValue);
    } else if (temp.length > 5) {
      temp = temp.slice(0, 5);
    }
    return temp;
  };

  s.completedParagraphs = adjustLength(s.completedParagraphs, false);
  s.mastery = adjustLength(s.mastery, 0);
  s.studyCount = adjustLength(s.studyCount, 0);
  s.lastStudied = adjustLength(s.lastStudied, '');
  s.keywords = adjustLength(s.keywords, '');
  s.lociStories = adjustLength(s.lociStories, '');

  // 3. Backfill predefined items if this is a sample sermon loaded from localStorage
  if (s.id === 'sample-psalm23' && (!s.lociStories[1] || !s.lociStories[1].includes("작은방"))) {
    s.lociStories = [...SAMPLE_SERMONS[0].lociStories];
    s.lociObjects = JSON.parse(JSON.stringify(SAMPLE_SERMONS[0].lociObjects));
    return;
  }
  if (s.id === 'sample-lordsprayer' && (!s.lociStories[1] || !s.lociStories[1].includes("작은방"))) {
    s.lociStories = [...SAMPLE_SERMONS[1].lociStories];
    s.lociObjects = JSON.parse(JSON.stringify(SAMPLE_SERMONS[1].lociObjects));
    return;
  }

  // 4. Populate or update lociObjects to match the new 5 rooms and furniture
  if (!s.lociObjects) s.lociObjects = [];
  
  for (let idx = 0; idx < 5; idx++) {
    const roomInfo = PALACE_ROOMS[idx];
    const paraKeywords = s.keywords[idx] 
      ? s.keywords[idx].split(',').map(k => k.trim()).filter(k => k) 
      : [];

    if (!s.lociObjects[idx] || s.lociObjects[idx].length !== roomInfo.furniture.length) {
      s.lociObjects[idx] = roomInfo.furniture.map((furn, fIdx) => {
        const kw = paraKeywords[fIdx] || '';
        return {
          furniture: furn,
          keyword: kw,
          desc: kw ? `'${kw}' 단서를 이 위치에 결합하여 연상해 보세요.` : '여기에 직접 키워드 단서를 결합하여 외워보세요.'
        };
      });
    } else {
      // Heal furniture names to matching V6.1 Korean apartment style
      s.lociObjects[idx].forEach((obj, fIdx) => {
        if (roomInfo.furniture[fIdx] && obj.furniture !== roomInfo.furniture[fIdx]) {
          obj.furniture = roomInfo.furniture[fIdx];
        }
      });
    }
  }
}

// Check and update streaks
function checkDailyStreak() {
  const today = getTodayDateString();
  const lastDate = state.stats.lastStudyDate;

  if (lastDate) {
    const diffTime = Math.abs(new Date(today) - new Date(lastDate));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
      state.stats.streak = 0;
    }
  } else {
    state.stats.streak = 0;
  }
  saveStats();
}

function getTodayDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function saveSermons() {
  localStorage.setItem('sermons', JSON.stringify(state.sermons));
}

function saveStats() {
  localStorage.setItem('sermon_stats', JSON.stringify(state.stats));
}

// Setup Event Listeners defensively
function setupEventListeners() {
  // Navigation Tabs
  safeAddListener(el.btnNavLibrary, 'click', () => switchView('library'));
  safeAddListener(el.btnNavStudy, 'click', () => switchView('study'));
  safeAddListener(el.btnNavStats, 'click', () => switchView('stats'));

  // Search
  safeAddListener(el.searchSermon, 'input', renderLibrary);

  // Modal controls
  safeAddListener(el.btnOpenAddModal, 'click', () => openSermonModal());
  safeAddListener(el.btnCloseModal, 'click', closeSermonModal);
  safeAddListener(el.btnCancelSermon, 'click', closeSermonModal);
  safeAddListener(el.sermonForm, 'submit', handleSermonFormSubmit);

  // Write mode togglers in modal
  safeAddListener(el.btnWriteFree, 'click', () => setWriteMode('free'));
  safeAddListener(el.btnWriteStructured, 'click', () => setWriteMode('structured'));

  // Sample loading clicks
  document.querySelectorAll('.sample-load-btn').forEach(btn => {
    safeAddListener(btn, 'click', (e) => {
      const sampleKey = e.target.getAttribute('data-sample');
      loadSampleSermon(sampleKey);
    });
  });

  // Back to list
  safeAddListener(el.btnBackToList, 'click', () => {
    switchView('library');
  });

  // Paragraph Navigation
  safeAddListener(el.btnPrevPara, 'click', () => navigateParagraph(-1));
  safeAddListener(el.btnNextPara, 'click', () => navigateParagraph(1));
  
  // Card News navigation listeners (V7.2)
  safeAddListener(el.btnCardnewsPrev, 'click', () => navigateParagraph(-1));
  safeAddListener(el.btnCardnewsNext, 'click', () => navigateParagraph(1));

  // Font Size Adjustments
  safeAddListener(el.btnDecreaseFont, 'click', () => adjustFontSize(-1));
  safeAddListener(el.btnIncreaseFont, 'click', () => adjustFontSize(1));

  // Font Serif/Gothic Toggle
  safeAddListener(el.btnFontToggle, 'click', toggleFontStyle);

  // Stage Theme Select
  safeAddListener(el.stageThemeSelect, 'change', (e) => {
    const val = e.target.value;
    state.stageTheme = val;
    localStorage.setItem('stage_theme', val);
    applyStageThemeClass(val);
  });

  // Celebration Style Select
  safeAddListener(el.celebrationStyleSelect, 'change', (e) => {
    const val = e.target.value;
    state.celebrationStyle = val;
    localStorage.setItem('celebration_style', val);
  });

  // Transition Bridge Hint Toggle (V5)
  safeAddListener(el.transitionHintToggleCheckbox, 'change', (e) => {
    const checked = e.target.checked;
    state.showTransitionHints = checked;
    localStorage.setItem('show_transition_hints', checked ? 'true' : 'false');
    updateStudyWorkspaceUI();
  });

  // Save Palace Mnemonic Story and Custom Loci Descriptions (V6)
  safeAddListener(el.btnSavePalaceStory, 'click', savePalaceMnemonicData);
  safeAddListener(el.btnAutoPalaceStory, 'click', generateAutoMnemonicStory);

  // One UI Switches Event Mapping
  safeAddListener(el.oneuiSidebarCheckbox, 'change', (e) => {
    const checked = e.target.checked;
    safeSetChecked(el.oneuiSettingsCheckbox, checked);
    setAppTheme(checked ? 'dark' : 'light');
  });

  safeAddListener(el.oneuiSettingsCheckbox, 'change', (e) => {
    const checked = e.target.checked;
    safeSetChecked(el.oneuiSidebarCheckbox, checked);
    setAppTheme(checked ? 'dark' : 'light');
  });

  // Focus Mode
  safeAddListener(el.btnFocusToggle, 'click', toggleFocusMode);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('focus-active')) {
      toggleFocusMode();
    }
  });

  // Study Modes Tabs
  el.modeTabs.forEach(tab => {
    safeAddListener(tab, 'click', (e) => {
      const targetMode = e.currentTarget.getAttribute('data-mode');
      switchMode(targetMode);
    });
  });

  // Reading Mode: TTS Controls
  safeAddListener(el.btnPlayTts, 'click', playTTS);
  safeAddListener(el.btnStopTts, 'click', stopTTS);
  safeAddListener(el.ttsSpeed, 'change', () => {
    if (activeUtterance) {
      const text = getActiveParagraphText();
      stopTTS();
      speakText(text);
    }
  });

  // Hide Mode Slider
  safeAddListener(el.hideSlider, 'input', (e) => {
    const val = e.target.value;
    safeSetText(el.hidePercentDisplay, val);
    renderActiveParagraph();
  });

  // First Letter Mode Sub-Toggles
  safeAddListener(el.btnToggleJamo, 'click', () => {
    state.firstLetterStyle = 'jamo';
    safeAddClass(el.btnToggleJamo, 'active');
    safeRemoveClass(el.btnToggleSyllable, 'active');
    renderActiveParagraph();
  });
  safeAddListener(el.btnToggleSyllable, 'click', () => {
    state.firstLetterStyle = 'syllable';
    safeAddClass(el.btnToggleSyllable, 'active');
    safeRemoveClass(el.btnToggleJamo, 'active');
    renderActiveParagraph();
  });

  // Typing Mode Controls
  safeAddListener(el.typingInput, 'input', handleTypingInput);
  safeAddListener(el.btnResetTyping, 'click', resetTypingMode);

  // Voice Recording Controls
  safeAddListener(el.btnRecordVoice, 'click', startRecording);
  safeAddListener(el.btnStopRecord, 'click', stopRecording);

  // TED Mode Controls
  safeAddListener(el.btnStartTed, 'click', startTedTimers);
  safeAddListener(el.btnPauseTed, 'click', pauseTedTimers);
  safeAddListener(el.btnResetTed, 'click', resetTedTimers);
  safeAddListener(el.btnFinishTed, 'click', finishTedSpeech);
  safeAddListener(el.btnSubmitAssessment, 'click', submitTedAssessment);

  // Complete Study Button
  safeAddListener(el.btnCompleteStudy, 'click', completeCurrentParagraphManually);

  // Reset Application Data
  safeAddListener(el.btnResetData, 'click', resetApplicationData);
}

// Stars rating click behavior
function setupStarsRating() {
  document.querySelectorAll('.stars-rating').forEach(container => {
    const stars = container.querySelectorAll('.star');
    stars.forEach(star => {
      safeAddListener(star, 'click', (e) => {
        const val = parseInt(e.target.getAttribute('data-value'));
        container.setAttribute('data-rating-value', val);
        
        stars.forEach(s => {
          const sVal = parseInt(s.getAttribute('data-value'));
          if (sVal <= val) {
            safeAddClass(s, 'active');
          } else {
            safeRemoveClass(s, 'active');
          }
        });
      });
    });
  });
}

function resetStars() {
  document.querySelectorAll('.stars-rating').forEach(container => {
    container.removeAttribute('data-rating-value');
    container.querySelectorAll('.star').forEach(s => safeRemoveClass(s, 'active'));
  });
}

// Set modal input write mode
function setWriteMode(mode) {
  state.writeMode = mode;
  if (mode === 'free') {
    safeAddClass(el.btnWriteFree, 'active');
    safeRemoveClass(el.btnWriteStructured, 'active');
    safeRemoveClass(el.freeContentContainer, 'hidden');
    safeAddClass(el.structuredContentContainer, 'hidden');
  } else {
    safeRemoveClass(el.btnWriteFree, 'active');
    safeAddClass(el.btnWriteStructured, 'active');
    safeAddClass(el.freeContentContainer, 'hidden');
    safeRemoveClass(el.structuredContentContainer, 'hidden');
  }
}

// Apply stage theme classes to workspace
function applyStageThemeClass(themeName) {
  if (el.studyWorkspace) {
    el.studyWorkspace.classList.remove('stage-theme-midnight', 'stage-theme-holy', 'stage-theme-forest', 'stage-theme-neon');
    el.studyWorkspace.classList.add(`stage-theme-${themeName}`);
  }
}

// Apply font style (Serif vs Sans)
function applyFontStyle(style) {
  if (style === 'serif') {
    safeAddClass(el.sermonTextView, 'font-serif');
    safeSetText(el.btnFontToggle, '고딕');
    if (el.btnFontToggle) el.btnFontToggle.style.fontFamily = 'sans-serif';
  } else {
    safeRemoveClass(el.sermonTextView, 'font-serif');
    safeSetText(el.btnFontToggle, '명조');
    if (el.btnFontToggle) el.btnFontToggle.style.fontFamily = "'Nanum Myeongjo', serif";
  }
}

function toggleFontStyle() {
  const nextStyle = state.fontStyle === 'sans' ? 'serif' : 'sans';
  state.fontStyle = nextStyle;
  localStorage.setItem('font_style', nextStyle);
  applyFontStyle(nextStyle);
  showToast(`${nextStyle === 'serif' ? '명조' : '고딕'}체로 서체가 변경되었습니다.`);
}

// Switch between Main Sections
function switchView(viewName) {
  safeRemoveClass(el.btnNavLibrary, 'active');
  safeRemoveClass(el.btnNavStudy, 'active');
  safeRemoveClass(el.btnNavStats, 'active');
  safeRemoveClass(el.viewLibrary, 'active');
  safeRemoveClass(el.viewStudy, 'active');
  safeRemoveClass(el.viewStats, 'active');

  stopTTS();
  resetTedTimers();

  if (viewName === 'library') {
    safeAddClass(el.btnNavLibrary, 'active');
    safeAddClass(el.viewLibrary, 'active');
    renderLibrary();
  } else if (viewName === 'study') {
    safeAddClass(el.btnNavStudy, 'active');
    safeAddClass(el.viewStudy, 'active');
    updateStudyWorkspaceUI();
  } else if (viewName === 'stats') {
    safeAddClass(el.btnNavStats, 'active');
    safeAddClass(el.viewStats, 'active');
    updateStatsUI();
  }
}

// Render Library Grid (With SRS / Spaced Repetition checks)
function renderLibrary() {
  if (!el.sermonList) return;
  
  const query = el.searchSermon ? el.searchSermon.value.toLowerCase().trim() : '';
  el.sermonList.innerHTML = '';

  const filtered = state.sermons.filter(sermon => {
    return sermon.title.toLowerCase().includes(query) || 
           sermon.content.toLowerCase().includes(query) ||
           (sermon.description && sermon.description.toLowerCase().includes(query));
  });

  if (filtered.length === 0) {
    el.sermonList.innerHTML = `
      <div class="placeholder-card" style="grid-column: 1 / -1;">
        <div class="placeholder-icon">🔍</div>
        <h3>검색 결과가 없습니다</h3>
        <p>다른 키워드로 검색해 보시거나 새로운 설교를 추가해 보세요.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(sermon => {
    const completedCount = sermon.completedParagraphs.filter(Boolean).length;
    const progressPercent = sermon.paragraphs.length > 0 
      ? Math.round((completedCount / sermon.paragraphs.length) * 100) 
      : 0;

    let needsReview = false;
    if (progressPercent > 0 && sermon.lastStudied) {
      const today = new Date(getTodayDateString());
      const latestStudyDateStr = sermon.lastStudied.reduce((latest, current) => {
        if (!current) return latest;
        if (!latest) return current;
        return new Date(current) > new Date(latest) ? current : latest;
      }, '');

      if (latestStudyDateStr) {
        const lastStudyDate = new Date(latestStudyDateStr);
        const timeDiff = Math.abs(today - lastStudyDate);
        const dayDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        if (dayDiff >= 1) {
          needsReview = true;
        }
      }
    }

    let badgeClass = 'badge';
    let progressLabel = '미시작';
    if (needsReview) {
      badgeClass += ' learning';
      progressLabel = '복습 필요 (24h 경과)';
    } else if (progressPercent === 100) {
      badgeClass += ' completed';
      progressLabel = '100% 암기 완료';
    } else if (progressPercent > 0) {
      badgeClass += ' learning';
      progressLabel = `학습중 (${progressPercent}%)`;
    }

    const preview = sermon.paragraphs[0] || sermon.content.substring(0, 100);

    const card = document.createElement('div');
    card.className = 'sermon-card glass-panel';
    
    if (needsReview) {
      card.classList.add('needs-review-highlight');
      card.style.borderLeft = '4px solid var(--accent)';
    }

    card.innerHTML = `
      <div class="sermon-card-header">
        <span class="${badgeClass}">${progressLabel}</span>
        <div class="sermon-card-actions">
          <button class="edit-sermon-btn" data-id="${sermon.id}" title="수정">
            <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
          </button>
          <button class="delete-sermon-btn" data-id="${sermon.id}" title="삭제">
            <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
          </button>
        </div>
      </div>
      <h3>${escapeHTML(sermon.title)}</h3>
      <div class="sermon-card-meta">${escapeHTML(sermon.description || '설명 없음')}</div>
      <p class="sermon-card-preview">${escapeHTML(preview)}</p>
      <div class="sermon-card-footer">
        <span class="sermon-para-count">${sermon.type === 'structured' ? 'TED 5단계 구조' : `일반 문단 수: ${sermon.paragraphs.length}개`}</span>
        <button class="btn btn-outline btn-sm start-study-btn" data-id="${sermon.id}">학습하기</button>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('.edit-sermon-btn') || e.target.closest('.delete-sermon-btn') || e.target.closest('.start-study-btn')) {
        return;
      }
      selectSermonForStudy(sermon.id);
    });

    card.querySelector('.start-study-btn').addEventListener('click', () => {
      selectSermonForStudy(sermon.id);
    });

    card.querySelector('.edit-sermon-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      openSermonModal(sermon.id);
    });

    card.querySelector('.delete-sermon-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteSermon(sermon.id);
    });

    el.sermonList.appendChild(card);
  });
}

// Select Sermon & enter Study screen
function selectSermonForStudy(id) {
  state.currentSermonId = id;
  state.currentParagraphIndex = 0;
  
  switchMode('read');
  switchView('study');
  
  showToast('학습할 설교가 선택되었습니다.');
}

// Preload specific sample sermon directly
function loadSampleSermon(key) {
  const found = state.sermons.find(s => s.id === `sample-${key}`);
  if (found) {
    selectSermonForStudy(found.id);
  } else {
    const originalSample = SAMPLE_SERMONS.find(s => s.id === `sample-${key}`);
    if (originalSample) {
      state.sermons.push(JSON.parse(JSON.stringify(originalSample)));
      saveSermons();
      selectSermonForStudy(originalSample.id);
    }
  }
}

// Update Study workspace UI
function updateStudyWorkspaceUI() {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  
  if (!sermon) {
    safeRemoveClass(el.noSermonPlaceholder, 'hidden');
    safeAddClass(el.studyWorkspace, 'hidden');
    safeSetText(el.studySermonTitle, '학습할 설교를 선택해주세요');
    safeSetText(el.studySermonDesc, '설교 보관함에서 본문을 고르면 지능형 암기 학습 시스템이 시작됩니다.');
    safeSetText(el.studyBadge, '학습 대기');
    if (el.studyBadge) el.studyBadge.className = 'badge';
    return;
  }

  safeAddClass(el.noSermonPlaceholder, 'hidden');
  safeRemoveClass(el.studyWorkspace, 'hidden');

  safeSetText(el.studySermonTitle, sermon.title);
  safeSetText(el.studySermonDesc, sermon.description || '연습을 통해 암기율을 100%로 높여보세요.');
  
  // Calculate completed status
  const completedCount = sermon.completedParagraphs.filter(Boolean).length;
  const progressPercent = Math.round((completedCount / sermon.paragraphs.length) * 100);

  safeSetText(el.studyBadge, progressPercent === 100 ? '100% 완료' : `진행중 (${progressPercent}%)`);
  if (el.studyBadge) {
    el.studyBadge.className = progressPercent === 100 ? 'badge completed' : 'badge learning';
  }

  safeSetText(el.totalParaNum, sermon.paragraphs.length);
  safeSetText(el.currentParaNum, state.currentParagraphIndex + 1);

  // Set Section Names in UI
  if (sermon.type === 'structured' && sermon.paragraphs.length === 5) {
    const sectionNames = ['서론 (Intro)', '본론 1 (Body 1)', '본론 2 (Body 2)', '본론 3 (Body 3)', '결론 (Conclusion)'];
    safeSetText(el.currentParaName, sectionNames[state.currentParagraphIndex]);
    if (el.currentParaName) el.currentParaName.style.display = 'inline-block';
  } else {
    safeSetText(el.currentParaName, `문단 ${state.currentParagraphIndex + 1}`);
    if (el.currentParaName) el.currentParaName.style.display = 'inline-block';
  }

  // V5: Section theme border-color synesthesia
  if (el.studyTextDisplayCard) {
    el.studyTextDisplayCard.classList.remove(
      'section-theme-intro',
      'section-theme-body1',
      'section-theme-body2',
      'section-theme-body3',
      'section-theme-conclusion'
    );
    
    if (sermon.type === 'structured' && sermon.paragraphs.length === 5) {
      const themeClasses = ['section-theme-intro', 'section-theme-body1', 'section-theme-body2', 'section-theme-body3', 'section-theme-conclusion'];
      safeAddClass(el.studyTextDisplayCard, themeClasses[state.currentParagraphIndex]);
    } else {
      const themeClasses = ['section-theme-intro', 'section-theme-body1', 'section-theme-body2', 'section-theme-body3', 'section-theme-conclusion'];
      const classIdx = state.currentParagraphIndex % 5;
      safeAddClass(el.studyTextDisplayCard, themeClasses[classIdx]);
    }
  }

  // Load section-specific mastery statistics
  const masteryScore = sermon.mastery[state.currentParagraphIndex] || 0;
  const count = sermon.studyCount[state.currentParagraphIndex] || 0;

  safeSetText(el.sectionMasteryPercent, `${masteryScore}%`);
  safeSetText(el.sectionStudyCount, `${count}회`);
  safeSetStyleWidth(el.sectionMasteryFill, `${masteryScore}%`);

  // Set button state safely
  if (el.btnPrevPara) el.btnPrevPara.disabled = state.currentParagraphIndex === 0;
  if (el.btnNextPara) el.btnNextPara.disabled = state.currentParagraphIndex === sermon.paragraphs.length - 1;

  // Initialize hide mode seed
  const activeParaText = sermon.paragraphs[state.currentParagraphIndex] || '';
  const wordCount = activeParaText.split(/\s+/).length;
  initializeHideSeed(wordCount);

  // V5: Transition Bridge Hints Rendering
  renderTransitionHints(sermon);

  // V5: Flow Minimap Nodes Rendering
  renderFlowMinimap(sermon);

  // Apply typography font style
  applyFontStyle(state.fontStyle);

  // Render text based on mode
  renderActiveParagraph();
  
  // Reset elements
  resetTypingMode();
  resetVoiceRecorder();
  resetTedTimers();
}

// V5: Transition Hints logic
function renderTransitionHints(sermon) {
  if (!state.showTransitionHints) {
    safeAddClass(el.transitionHintPrev, 'hidden');
    safeAddClass(el.transitionHintNext, 'hidden');
    return;
  }

  // Previous paragraph end sentence hint
  if (state.currentParagraphIndex > 0) {
    const prevText = sermon.paragraphs[state.currentParagraphIndex - 1] || '';
    const sentences = prevText.trim().split(/[.!?]+/).map(s => s.trim()).filter(s => s);
    const lastSentence = sentences.length > 0 ? sentences[sentences.length - 1] + '.' : '이전 구문 끝';
    safeSetHtml(el.transitionHintPrev, `이전 문단 끝 ➔ <span style="color:var(--text-primary); font-weight:600;">"... ${escapeHTML(lastSentence)}"</span>`);
    safeRemoveClass(el.transitionHintPrev, 'hidden');
  } else {
    safeAddClass(el.transitionHintPrev, 'hidden');
  }

  // Next paragraph start sentence hint
  if (state.currentParagraphIndex < sermon.paragraphs.length - 1) {
    const nextText = sermon.paragraphs[state.currentParagraphIndex + 1] || '';
    const sentences = nextText.trim().split(/[.!?]+/).map(s => s.trim()).filter(s => s);
    const firstSentence = sentences.length > 0 ? sentences[0] + '.' : '다음 구문 시작';
    safeSetHtml(el.transitionHintNext, `다음 문장 첫 부분 ➔ <span style="color:var(--text-primary); font-weight:600;">"${escapeHTML(firstSentence)} ..."</span>`);
    safeRemoveClass(el.transitionHintNext, 'hidden');
  } else {
    safeAddClass(el.transitionHintNext, 'hidden');
  }
}

// V5: Sermon Flow Minimap Renderer
function renderFlowMinimap(sermon) {
  if (!el.sermonFlowMinimap) return;
  el.sermonFlowMinimap.innerHTML = '';

  const isStructured = sermon.type === 'structured' && sermon.paragraphs.length === 5;
  const sectionLabels = isStructured 
    ? ['서론', '본론 1', '본론 2', '본론 3', '결론']
    : Array.from({ length: sermon.paragraphs.length }, (_, i) => `문단 ${i + 1}`);

  const sectionClasses = isStructured
    ? ['node-intro', 'node-body1', 'node-body2', 'node-body3', 'node-conclusion']
    : Array.from({ length: sermon.paragraphs.length }, (_, i) => `node-gen-${i % 5}`);

  sermon.paragraphs.forEach((_, i) => {
    const node = document.createElement('div');
    node.className = `minimap-node ${sectionClasses[i]}`;
    if (i === state.currentParagraphIndex) {
      node.classList.add('active');
    }
    if (sermon.completedParagraphs && sermon.completedParagraphs[i]) {
      node.classList.add('completed');
    }

    const masteryScore = sermon.mastery ? (sermon.mastery[i] || 0) : 0;
    const rawKeyword = sermon.keywords ? (sermon.keywords[i] || '') : '';
    const firstKeyword = rawKeyword.split(',')[0].trim() || '단서 없음';

    node.innerHTML = `
      <span class="minimap-node-title">${sectionLabels[i]}</span>
      <span class="minimap-node-percent">${masteryScore}%</span>
      <span class="minimap-node-keyword" title="${escapeHTML(rawKeyword)}">🔑 ${escapeHTML(firstKeyword)}</span>
    `;

    node.addEventListener('click', () => {
      state.currentParagraphIndex = i;
      stopTTS();
      resetTedTimers();
      updateStudyWorkspaceUI();
    });

    el.sermonFlowMinimap.appendChild(node);
  });
}

// Navigate paragraph
function navigateParagraph(direction) {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon) return;

  const nextIndex = state.currentParagraphIndex + direction;
  if (nextIndex >= 0 && nextIndex < sermon.paragraphs.length) {
    state.currentParagraphIndex = nextIndex;
    stopTTS();
    resetTedTimers();
    updateStudyWorkspaceUI();
  }
}

// Switch between Study Modes
function switchMode(mode) {
  state.currentMode = mode;

  stopTTS();
  resetTedTimers();

  el.modeTabs.forEach(tab => {
    if (tab.getAttribute('data-mode') === mode) {
      safeAddClass(tab, 'active');
    } else {
      safeRemoveClass(tab, 'active');
    }
  });

  el.modePanels.forEach(panel => {
    if (panel.id === `panel-mode-${mode}`) {
      safeAddClass(panel, 'active');
    } else {
      safeRemoveClass(panel, 'active');
    }
  });

  if (mode === 'typing' && el.typingInput) {
    setTimeout(() => el.typingInput.focus(), 100);
  }

  renderActiveParagraph();
}

// Return active paragraph text
function getActiveParagraphText() {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon) return '';
  return sermon.paragraphs[state.currentParagraphIndex] || '';
}

// V7.2 Mnemonic Card News Slide visual renderer
function renderCardNewsSlide() {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon || !el.cardnewsSlideContainer) return;

  const idx = state.currentParagraphIndex;
  const roomInfo = PALACE_ROOMS[idx % PALACE_ROOMS.length];
  const isStructured = sermon.type === 'structured' && sermon.paragraphs.length === 5;
  const sectionName = isStructured 
    ? ['서론 (Intro)', '본론 1 (Body 1)', '본론 2 (Body 2)', '본론 3 (Body 3)', '결론 (Conclusion)'][idx]
    : `제 ${idx + 1}단계`;

  const roomLociList = sermon.lociObjects[idx] || [];
  const activeStoryText = sermon.lociStories[idx] || '이 단계의 기억의 궁전 연상 스토리가 아직 등록되지 않았습니다. 기억의 궁전 탭에서 이야기를 자동 생성하거나 입력해 보세요.';
  const activeParaText = sermon.paragraphs[idx] || '';

  // Render slide counter
  safeSetText(el.cardnewsSlideCounter, `${idx + 1} / ${sermon.paragraphs.length}`);

  // Create chain block
  let chainHtml = '<div class="slide-chain">';
  roomInfo.furniture.forEach((f, fIdx) => {
    const item = roomLociList[fIdx] || { furniture: f, keyword: '' };
    chainHtml += `
      <div class="slide-chain-item">
        <span class="slide-chain-furn">${escapeHTML(item.furniture)}</span>
        <span class="slide-chain-arrow">➔</span>
        <span class="slide-chain-kw">${escapeHTML(item.keyword || '(단서 없음)')}</span>
      </div>
    `;
  });
  chainHtml += '</div>';

  // Build the Card News Slide
  const slideHtml = `
    <div class="cardnews-slide slide-theme-${idx % 5}">
      <div class="slide-header">
        <span class="slide-room-num">STEP 0${idx + 1}</span>
        <span class="slide-room-name">${roomInfo.icon} ${idx + 1}. ${roomInfo.name} (${sectionName})</span>
      </div>
      <div class="slide-body">
        <div class="slide-text ${state.fontStyle === 'serif' ? 'font-serif' : ''}">${escapeHTML(activeParaText)}</div>
        ${chainHtml}
        <div class="slide-story">“${escapeHTML(activeStoryText)}”</div>
      </div>
      <div class="slide-footer">
        <span>설교 암기 도우미 Smart Card</span>
        <span>Sermon Memorizer</span>
      </div>
    </div>
  `;

  safeSetHtml(el.cardnewsSlideContainer, slideHtml);
}

// Render paragraph text inside workspace card
let showFullTextInTedMode = false;
function renderActiveParagraph() {
  const text = getActiveParagraphText();
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  
  if (!text || !sermon) {
    safeSetText(el.sermonTextView, '');
    return;
  }

  applyFontStyle(state.fontStyle);

  // Read Mode
  if (state.currentMode === 'read') {
    safeSetHtml(el.sermonTextView, escapeHTML(text));
    return;
  }

  // Card News Mode (V7.2)
  if (state.currentMode === 'cardnews') {
    safeSetHtml(el.sermonTextView, `
      <div style="opacity: 0.6; font-size: 0.9em; border-bottom: 1px dashed var(--border-color); padding-bottom: 12px; margin-bottom: 12px;">
        💡 이 모드는 카드뉴스 형태로 각 단계별 설교 전체 구조를 시각화하여 스마트하게 암송합니다.
      </div>
      <div style="font-weight: 500; font-size: 1.05rem;">하단의 카드뉴스를 확인하고 좌우 버튼으로 단계를 넘겨 가며 기억해 보세요.</div>
    `);
    renderCardNewsSlide();
    return;
  }

  // Hide Mode (Interactive Cloze)
  if (state.currentMode === 'hide') {
    const percent = el.hideSlider ? parseInt(el.hideSlider.value) : 30;
    const words = text.split(/(\s+)/);
    
    const realWordIndices = [];
    words.forEach((token, index) => {
      if (token.trim().length > 0) {
        realWordIndices.push(index);
      }
    });

    const hideCount = Math.round((percent / 100) * realWordIndices.length);
    const indicesToHide = new Set();
    for (let i = 0; i < hideCount; i++) {
      const seedIndex = hideSeedShuffledIndices[i];
      if (seedIndex !== undefined && seedIndex < realWordIndices.length) {
        indicesToHide.add(realWordIndices[seedIndex]);
      }
    }

    if (el.sermonTextView) {
      el.sermonTextView.innerHTML = '';
      words.forEach((token, index) => {
        if (indicesToHide.has(index)) {
          const span = document.createElement('span');
          span.className = 'hidden-word';
          span.textContent = token;
          span.title = '클릭하여 힌트 보기';
          span.addEventListener('click', (e) => {
            e.target.classList.add('revealed');
            increaseMastery(1, false);
            setTimeout(() => {
              e.target.classList.remove('revealed');
            }, 1500);
          });
          el.sermonTextView.appendChild(span);
        } else {
          el.sermonTextView.appendChild(document.createTextNode(token));
        }
      });
    }
    return;
  }

  // First Letter Mode
  if (state.currentMode === 'firstletter') {
    const words = text.split(/(\s+)/);
    if (el.sermonTextView) {
      el.sermonTextView.innerHTML = '';
      words.forEach(token => {
        if (token.trim().length === 0) {
          el.sermonTextView.appendChild(document.createTextNode(token));
          return;
        }

        const transformedWord = token.split('').map((char, index) => {
          if (!/[\uAC00-\uD7A3a-zA-Z0-9]/.test(char)) {
            return char;
          }
          if (index === 0) {
            return state.firstLetterStyle === 'jamo' ? getChosung(char) : char;
          } else {
            return '_';
          }
        }).join('');

        const span = document.createElement('span');
        span.className = 'first-letter-placeholder';
        span.textContent = transformedWord;
        el.sermonTextView.appendChild(span);
      });
    }
    return;
  }

  // Typing Mode
  if (state.currentMode === 'typing') {
    const typedText = el.typingInput ? el.typingInput.value : '';
    if (el.sermonTextView) {
      el.sermonTextView.innerHTML = '';
      const chars = text.split('');
      const typedChars = typedText.split('');

      chars.forEach((char, index) => {
        const span = document.createElement('span');
        span.className = 'typing-char-match';
        span.textContent = char;

        if (index < typedChars.length) {
          if (typedChars[index] === char) {
            span.classList.add('typing-char-correct');
          } else {
            span.classList.add('typing-char-incorrect');
          }
        } else {
          span.classList.add('typing-char-pending');
        }

        el.sermonTextView.appendChild(span);
      });
    }
    return;
  }

  // Voice Recording Mode
  if (state.currentMode === 'voice') {
    safeSetHtml(el.sermonTextView, escapeHTML(text));
    return;
  }

  // TED Presentation Mode
  if (state.currentMode === 'ted') {
    if (showFullTextInTedMode) {
      safeSetHtml(el.sermonTextView, `
        <div style="opacity: 0.85; margin-bottom: 20px;">${escapeHTML(text)}</div>
        <button class="btn btn-outline btn-sm" id="btn-toggle-ted-text" style="font-size:0.8rem; padding: 6px 12px;">키워드 화면으로 복귀</button>
      `);
      const btnToggle = document.getElementById('btn-toggle-ted-text');
      if (btnToggle) {
        btnToggle.addEventListener('click', () => {
          showFullTextInTedMode = false;
          renderActiveParagraph();
        });
      }
      return;
    }

    const keywordText = sermon.keywords ? (sermon.keywords[state.currentParagraphIndex] || '') : '';
    
    if (keywordText.trim()) {
      const keywordsArray = keywordText.split(',').map(kw => kw.trim()).filter(kw => kw);
      
      let html = '<div class="ted-keywords-view" style="display:flex; flex-direction:column; align-items:center; gap:24px; padding:10px 0;">';
      html += '<span style="font-size:0.8rem; text-transform:uppercase; color:var(--text-muted); font-weight:600; letter-spacing:1px;">발표 단서 키워드</span>';
      html += '<div style="display:flex; justify-content:center; flex-wrap:wrap; gap:16px; max-width:600px;">';
      
      keywordsArray.forEach(kw => {
        html += `<span class="glass-panel" style="padding: 12px 24px; border-radius:12px; font-size:1.5rem; font-weight:700; color:var(--accent); border:1px solid var(--border-color); box-shadow: var(--glass-shadow);">${escapeHTML(kw)}</span>`;
      });
      
      html += '</div>';
      html += '<button class="btn btn-outline btn-sm" id="btn-toggle-ted-text" style="font-size:0.8rem; padding: 6px 12px; margin-top:20px;">전체 본문 확인하기</button>';
      html += '</div>';
      
      safeSetHtml(el.sermonTextView, html);
      
      const btnToggle = document.getElementById('btn-toggle-ted-text');
      if (btnToggle) {
        btnToggle.addEventListener('click', () => {
          showFullTextInTedMode = true;
          renderActiveParagraph();
        });
      }
    } else {
      const words = text.split(/(\s+)/);
      let html = '<div class="ted-keywords-view" style="display:flex; flex-direction:column; align-items:center; gap:16px;">';
      html += '<span style="font-size:0.8rem; color:var(--text-muted);">발표 단서가 없어 첫 글자 힌트를 대신 표시합니다.</span>';
      html += '<div style="font-size:1.4rem; font-weight:600; letter-spacing:1px; line-height:2; opacity:0.85; margin:15px 0;">';
      
      words.forEach(token => {
        if (token.trim().length === 0) {
          html += token;
          return;
        }
        const firstSyl = token.split('').map((char, index) => {
          if (!/[\uAC00-\uD7A3a-zA-Z0-9]/.test(char)) return char;
          return index === 0 ? char : '_';
        }).join('');
        html += firstSyl;
      });

      html += '</div>';
      html += '<button class="btn btn-outline btn-sm" id="btn-toggle-ted-text" style="font-size:0.8rem; padding: 6px 12px;">전체 본문 확인하기</button>';
      html += '</div>';

      safeSetHtml(el.sermonTextView, html);

      const btnToggle = document.getElementById('btn-toggle-ted-text');
      if (btnToggle) {
        btnToggle.addEventListener('click', () => {
          showFullTextInTedMode = true;
          renderActiveParagraph();
        });
      }
    }
    return;
  }

  // V6.1: Memory Palace Mode (Method of Loci) Visual Renderer
  if (state.currentMode === 'palace') {
    safeSetHtml(el.sermonTextView, `
      <div style="opacity: 0.6; font-size: 0.9em; border-bottom: 1px dashed var(--border-color); padding-bottom: 12px; margin-bottom: 12px;">
        💡 이 문단은 기억의 궁전 <strong>${state.currentParagraphIndex + 1}번째 공간 (${PALACE_ROOMS[state.currentParagraphIndex % PALACE_ROOMS.length].name})</strong>에 위치합니다. 사물에 결합된 단서를 상상해 보세요.
      </div>
      <div>${escapeHTML(text)}</div>
    `);

    // Render Rooms Visual Grid dynamically based on sermon size
    if (el.palaceRoomsGrid) {
      el.palaceRoomsGrid.innerHTML = '';
      const isStructured = sermon.type === 'structured' && sermon.paragraphs.length === 5;
      
      sermon.paragraphs.forEach((_, idx) => {
        const roomInfo = PALACE_ROOMS[idx % PALACE_ROOMS.length];
        
        const card = document.createElement('div');
        card.className = `room-card ${idx === state.currentParagraphIndex ? 'active' : ''}`;
        card.id = `room-${idx}`;
        card.setAttribute('data-room-index', idx);
        
        let sectionName = isStructured 
          ? ['서론', '본론 1', '본론 2', '본론 3', '결론'][idx]
          : `문단 ${idx + 1}`;

        card.innerHTML = `
          <span class="room-icon">${roomInfo.icon}</span>
          <span class="room-name">${idx + 1}. ${roomInfo.name}</span>
          <span class="room-section">${sectionName}</span>
        `;
        
        card.addEventListener('click', () => {
          state.currentParagraphIndex = idx;
          stopTTS();
          resetTedTimers();
          updateStudyWorkspaceUI();
        });
        
        el.palaceRoomsGrid.appendChild(card);
      });
    }

    // Render Palace Details Card (Loci Table + Story Notebook)
    const roomInfo = PALACE_ROOMS[state.currentParagraphIndex % PALACE_ROOMS.length];
    const isStructured = sermon.type === 'structured' && sermon.paragraphs.length === 5;
    let sectionName = isStructured 
      ? ['서론', '본론 1', '본론 2', '본론 3', '결론'][state.currentParagraphIndex]
      : `문단 ${state.currentParagraphIndex + 1}`;

    safeSetText(el.palaceRoomTitle, `${roomInfo.icon} 제 ${state.currentParagraphIndex + 1}방: ${roomInfo.name} (${sectionName} 연상)`);

    // Render Loci Object Mappings
    if (el.lociObjectsList) {
      el.lociObjectsList.innerHTML = '';
      const roomLociList = sermon.lociObjects[state.currentParagraphIndex] || [];
      
      roomLociList.forEach((item, fIdx) => {
        const row = document.createElement('div');
        row.className = 'loci-item';
        
        row.innerHTML = `
          <span class="loci-item-furniture">${escapeHTML(item.furniture)}</span>
          <span class="loci-item-arrow">➔</span>
          <span class="loci-item-keyword">${escapeHTML(item.keyword || '(단서 없음)')}</span>
          <input type="text" class="loci-item-input-desc" data-index="${fIdx}" value="${escapeHTML(item.desc || '')}" style="flex:1; border:none; border-bottom:1.5px solid var(--border-color); background:transparent; font-size:0.8rem; color:var(--text-muted); padding: 4px 8px;" placeholder="여기에 가구와 결합할 연상 이미지를 적으세요...">
        `;
        
        el.lociObjectsList.appendChild(row);
      });
    }

    // Load Mnemonic Story Chaining
    const activeStoryText = sermon.lociStories[state.currentParagraphIndex] || '';
    safeSetVal(el.palaceStoryTextarea, activeStoryText);
  }
}

// V6: Save Mnemonic Palace Story & Loci Descriptions
function savePalaceMnemonicData() {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon) return;

  const currentIdx = state.currentParagraphIndex;
  
  if (el.palaceStoryTextarea) {
    sermon.lociStories[currentIdx] = el.palaceStoryTextarea.value;
  }

  const inputs = document.querySelectorAll('.loci-item-input-desc');
  inputs.forEach(input => {
    const fIdx = parseInt(input.getAttribute('data-index'));
    const val = input.value.trim();
    if (sermon.lociObjects[currentIdx] && sermon.lociObjects[currentIdx][fIdx]) {
      sermon.lociObjects[currentIdx][fIdx].desc = val;
    }
  });

  saveSermons();
  showToast('연상 스토리 및 사물 단서 연동이 저장되었습니다! 💾');
  updateStudyWorkspaceUI();
}

// V6.2: Auto story Peg chaining generator using visual templates
function generateAutoMnemonicStory() {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon) {
    showToast('학습할 설교가 선택되지 않았습니다.', 'danger');
    return;
  }

  const currentIdx = state.currentParagraphIndex;
  const rawKeyword = sermon.keywords ? (sermon.keywords[currentIdx] || '') : '';
  let keywords = rawKeyword.split(',').map(k => k.trim()).filter(k => k);

  if (keywords.length === 0) {
    const text = getActiveParagraphText();
    const cleanText = text.replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s]/g, '');
    keywords = cleanText.split(/\s+/).filter(w => w.length > 1).slice(0, 4);
  }

  if (keywords.length === 0) {
    keywords = ['은혜', '소망', '믿음', '기억'];
  }

  while (keywords.length < 4) {
    keywords.push(`키워드${keywords.length + 1}`);
  }

  const roomInfo = PALACE_ROOMS[currentIdx % PALACE_ROOMS.length];
  const furn = roomInfo.furniture;

  const templates = [
    `내 가상 공간의 [${furn[0]}]에 갑자기 거대하고 노란색인 '${keywords[0]}'이(가) 자석처럼 착 달라붙더니, 갑자기 용수철처럼 튀어올라 [${furn[1]}] 위로 떨어졌습니다! 그 충격으로 [${furn[1]}]에서 파란색 '${keywords[1]}'이(가) 활화산의 분수처럼 뿜어져 나와 [${furn[2]}] 전체로 흘러넘쳤고, 그 위에 누워 있던 거대한 곰돌이 인형이 깜짝 놀라 비명을 지르며 [${furn[3]}] 뒤로 숨었습니다. 그러자 [${furn[3]}]에서 은빛 번개가 번쩍이더니 '${keywords[3]}'의 글자가 하늘 위로 선명하게 떠올라 내 뇌리에 영원히 각인되었습니다!`,
    `공간을 탐험하러 [${furn[0]}]을(를) 통과하려는데, 거대하고 끈적끈적한 '${keywords[0]}'이(가) 길을 막고 있었습니다. 겨우 빠져나와 [${furn[1]}]에 도착하자, 그 위에 춤추고 있던 보라색 '${keywords[1]}'이(가) 나를 보고 반갑게 윙크를 보냈습니다. 기이하게도 [${furn[2]}]에서는 매콤한 떡볶이 냄새와 함께 '${keywords[2]}'이(가) 보글보글 끓어오르고 있었고, 마지막으로 [${furn[3]}]의 서랍을 열자 금빛 황금 상자가 열리면서 빛나는 '${keywords[3]}'이(가) 튀어나와 내 눈부신 기억의 별이 되었습니다.`,
    `기억의 눈을 뜨고 [${furn[0]}]을(를) 바라보자, 마법의 가루가 뿌려지며 '${keywords[0]}'이(가) 황금빛 열매로 주렁주렁 맺혔습니다. 그것을 따서 [${furn[1]}] 위에 가지런히 올려두었는데, 갑자기 앵무새가 날아와 한입에 삼키더니 '${keywords[1]}'을(를) 노래하기 시작했습니다! 노래를 들은 [${furn[2]}]이(가) 기쁨에 겨워 위아래로 들썩거리며 '${keywords[2]}'의 리듬에 맞춰 탭댄스를 췄고, 마지막으로 [${furn[3]}]에서 나온 마법의 거울 속에 '${keywords[3]}'이(가) 내 영혼의 모습처럼 웅장하게 비쳐 잊히지 않는 장면이 되었습니다.`
  ];

  const generatedStory = templates[currentIdx % templates.length];
  
  safeSetVal(el.palaceStoryTextarea, generatedStory);

  const inputs = document.querySelectorAll('.loci-item-input-desc');
  inputs.forEach((input, fIdx) => {
    const kw = keywords[fIdx] || '';
    input.value = `'${kw}' 단서를 이 위치에 결합하여 연상해 보세요.`;
  });

  showToast('🤖 AI가 사물들과 키워드를 엮어 황당한 이야기를 자동 생성했습니다! 스토리를 수정하시거나 바로 [저장] 버튼을 누르시면 적용됩니다.');
}

// Adjust font sizes
function adjustFontSize(direction) {
  const sizes = ['font-sm', 'font-md', 'font-lg', 'font-xl'];
  let idx = sizes.indexOf(state.fontSizeClass);
  idx = Math.max(0, Math.min(sizes.length - 1, idx + direction));
  state.fontSizeClass = sizes[idx];
  renderActiveParagraph();
}

// Toggle Focus mode
function toggleFocusMode() {
  const isFocus = document.body.classList.toggle('focus-active');
  const layout = document.querySelector('.app-layout');
  if (layout) {
    layout.classList.toggle('focus-active', isFocus);
  }

  if (isFocus) {
    showToast('몰입 모드가 시작되었습니다. ESC 키로 취소할 수 있습니다.');
  }
}

// TTS Engine
function playTTS() {
  const text = getActiveParagraphText();
  if (!text) return;
  stopTTS();
  speakText(text);
  
  increaseMastery(5, false);
}

// Upgraded speakText with Google TTS fallback (V5.1)
function speakText(text) {
  const speed = el.ttsSpeed ? parseFloat(el.ttsSpeed.value) : 1.0;

  // 1. Try standard Web Speech API first
  if ('speechSynthesis' in window && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel(); // Clear speaker queue

      activeUtterance = new SpeechSynthesisUtterance(text);
      activeUtterance.lang = 'ko-KR';
      activeUtterance.rate = speed;

      const voices = window.speechSynthesis.getVoices();
      const koVoice = voices.find(voice => voice.lang.includes('ko') || voice.lang.includes('KO'));
      if (koVoice) {
        activeUtterance.voice = koVoice;
      }

      activeUtterance.onstart = () => {
        safeAddClass(el.btnPlayTts, 'hidden');
        safeRemoveClass(el.btnStopTts, 'hidden');
      };

      activeUtterance.onend = () => {
        increaseMastery(5, true);
        resetTtsButtons();
      };

      activeUtterance.onerror = (e) => {
        console.warn('Native SpeechSynthesis failed, playing fallback stream:', e);
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          playGoogleTTSFallback(text);
        }
      };

      window.speechSynthesis.speak(activeUtterance);
      return;
    } catch (err) {
      console.warn('Native SpeechSynthesis failed to initialize. Falling back directly to Google TTS:', err);
    }
  }

  // 2. Fallback directly to Google Translate MP3 Stream if speechSynthesis is absent or failed
  playGoogleTTSFallback(text);
}

// V5.1 Mobile In-App Browser Fallback Engine
function playGoogleTTSFallback(text) {
  try {
    if (fallbackAudio) {
      fallbackAudio.pause();
    }

    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ko&client=tw-ob&q=${encodeURIComponent(text)}`;
    fallbackAudio = new Audio(url);
    
    const speed = el.ttsSpeed ? parseFloat(el.ttsSpeed.value) : 1.0;
    fallbackAudio.playbackRate = speed;

    fallbackAudio.onplay = () => {
      safeAddClass(el.btnPlayTts, 'hidden');
      safeRemoveClass(el.btnStopTts, 'hidden');
    };

    fallbackAudio.onended = () => {
      increaseMastery(5, true);
      resetTtsButtons();
    };

    fallbackAudio.onerror = (err) => {
      console.error('Google TTS Fallback Stream crashed:', err);
      showToast('모바일 음성 서비스 연결 실패. 네트워크 상태를 확인하세요.', 'danger');
      resetTtsButtons();
    };

    fallbackAudio.play().catch(e => {
      console.warn('Audio autoplay prevented, request manual user click:', e);
      showToast('화면 터치를 하시면 음성이 즉시 시작됩니다.', 'success');
      resetTtsButtons();
    });
  } catch (err) {
    console.error('HTML5 Audio Fallback crashed:', err);
    showToast('스마트폰 음성 합성을 실행할 수 없습니다.', 'danger');
    resetTtsButtons();
  }
}

// Upgraded stopTTS (V5.1)
function stopTTS() {
  try {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch (e) {
    console.error('Failed to cancel native speech synthesis:', e);
  }

  if (fallbackAudio) {
    try {
      fallbackAudio.pause();
    } catch (e) {
      console.error('Failed to pause fallback audio:', e);
    }
  }

  resetTtsButtons();
}

function resetTtsButtons() {
  safeRemoveClass(el.btnPlayTts, 'hidden');
  safeAddClass(el.btnStopTts, 'hidden');
}

// Typing accuracy processing
function handleTypingInput() {
  renderActiveParagraph();

  const targetText = getActiveParagraphText();
  const typedText = el.typingInput ? el.typingInput.value : '';

  if (targetText.length === 0) return;

  let correctCount = 0;
  const matchLength = Math.min(targetText.length, typedText.length);
  
  for (let i = 0; i < matchLength; i++) {
    if (targetText[i] === typedText[i]) {
      correctCount++;
    }
  }

  const accuracy = typedText.length > 0 
    ? Math.round((correctCount / typedText.length) * 100) 
    : 0;
  
  const progressPercent = Math.min(100, Math.round((typedText.length / targetText.length) * 100));

  safeSetText(el.accuracyValue, `${accuracy}%`);
  safeSetStyleWidth(el.accuracyProgress, `${progressPercent}%`);

  if (el.accuracyValue) {
    if (accuracy < 80 && typedText.length > 5) {
      el.accuracyValue.style.color = 'var(--danger)';
    } else if (accuracy >= 95) {
      el.accuracyValue.style.color = 'var(--success)';
    } else {
      el.accuracyValue.style.color = 'var(--accent)';
    }
  }

  if (progressPercent === 100 && accuracy >= 95) {
    safeAddClass(el.btnCompleteStudy, 'btn-primary');
    increaseMastery(30, true);
  }
}

function resetTypingMode() {
  safeSetVal(el.typingInput, '');
  safeSetText(el.accuracyValue, '0%');
  safeSetStyleWidth(el.accuracyProgress, '0%');
  if (el.accuracyValue) el.accuracyValue.style.color = 'var(--text-secondary)';
  renderActiveParagraph();
}

// Voice Recorder Engine
function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('이 브라우저는 음성 녹음을 지원하지 않습니다.', 'danger');
    return;
  }

  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorder.ondataavailable = e => {
        audioChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        if (el.audioPlayback) el.audioPlayback.src = audioUrl;
        safeRemoveClass(el.audioPlaybackContainer, 'hidden');
        
        stream.getTracks().forEach(track => track.stop());

        increaseMastery(15, true);
      };

      mediaRecorder.start();
      
      safeAddClass(el.btnRecordVoice, 'recording');
      const recText = el.btnRecordVoice ? el.btnRecordVoice.querySelector('.record-text') : null;
      safeSetText(recText, '녹음 중...');
      if (el.btnRecordVoice) el.btnRecordVoice.disabled = true;
      safeRemoveClass(el.btnStopRecord, 'hidden');
      
      showToast('녹음이 시작되었습니다. 마이크에 말해 보세요.');
    })
    .catch(err => {
      console.error('마이크 접근 실패:', err);
      showToast('마이크 접근 권한이 필요합니다.', 'danger');
    });
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  
  safeRemoveClass(el.btnRecordVoice, 'recording');
  const recText = el.btnRecordVoice ? el.btnRecordVoice.querySelector('.record-text') : null;
  safeSetText(recText, '녹음 시작');
  if (el.btnRecordVoice) el.btnRecordVoice.disabled = false;
  safeAddClass(el.btnStopRecord, 'hidden');
}

function resetVoiceRecorder() {
  stopRecording();
  if (el.audioPlayback) el.audioPlayback.src = '';
  safeAddClass(el.audioPlaybackContainer, 'hidden');
}

// --- TED Mode Presenter Timers ---
function startTedTimers() {
  if (isTedActive) return;
  isTedActive = true;
  
  safeAddClass(el.btnStartTed, 'hidden');
  safeRemoveClass(el.btnPauseTed, 'hidden');
  safeRemoveClass(el.btnFinishTed, 'hidden');
  
  const textCard = document.querySelector('.text-display-card');
  safeAddClass(textCard, 'ted-speaking-glow');

  tedSectionTimerInterval = setInterval(() => {
    tedSectionSeconds++;
    safeSetText(el.tedSectionTime, formatTime(tedSectionSeconds));
    
    tedTotalSeconds--;
    if (tedTotalSeconds >= 0) {
      safeSetText(el.tedTotalTime, formatTime(tedTotalSeconds));
      safeSetStyleColor(el.tedTotalTime, '');
      safeRemoveClass(el.tedTotalProgressFill, 'time-warning');
      safeSetStyleWidth(el.tedTotalProgressFill, `${(tedTotalSeconds / (35 * 60)) * 100}%`);
    } else {
      const overSecs = Math.abs(tedTotalSeconds);
      safeSetText(el.tedTotalTime, `-${formatTime(overSecs)}`);
      safeSetStyleColor(el.tedTotalTime, 'var(--danger)');
      safeAddClass(el.tedTotalProgressFill, 'time-warning');
      safeSetStyleWidth(el.tedTotalProgressFill, '100%');
    }
  }, 1000);

  showToast('발표 연습이 시작되었습니다. 화면의 키워드를 단서삼아 암송해 보세요.');
}

function pauseTedTimers() {
  isTedActive = false;
  clearInterval(tedSectionTimerInterval);
  safeRemoveClass(el.btnStartTed, 'hidden');
  safeAddClass(el.btnPauseTed, 'hidden');
  const textCard = document.querySelector('.text-display-card');
  safeRemoveClass(textCard, 'ted-speaking-glow');
}

function resetTedTimers() {
  pauseTedTimers();
  tedSectionSeconds = 0;
  tedTotalSeconds = 35 * 60;
  safeSetText(el.tedSectionTime, '00:00');
  safeSetText(el.tedTotalTime, '35:00');
  safeSetStyleColor(el.tedTotalTime, '');
  safeRemoveClass(el.tedTotalProgressFill, 'time-warning');
  safeSetStyleWidth(el.tedTotalProgressFill, '100%');
  safeAddClass(el.btnFinishTed, 'hidden');
  safeAddClass(el.tedSelfAssessment, 'hidden');
  resetStars();
  showFullTextInTedMode = false;
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function finishTedSpeech() {
  pauseTedTimers();
  safeRemoveClass(el.tedSelfAssessment, 'hidden');
  safeAddClass(el.btnFinishTed, 'hidden');
  if (el.tedSelfAssessment) {
    el.tedSelfAssessment.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
}

function submitTedAssessment() {
  const accRating = parseInt(document.querySelector('[data-criteria="accuracy"]').getAttribute('data-rating-value') || 0);
  const delRating = parseInt(document.querySelector('[data-criteria="delivery"]').getAttribute('data-rating-value') || 0);
  const pacRating = parseInt(document.querySelector('[data-criteria="pacing"]').getAttribute('data-rating-value') || 0);

  if (accRating === 0 || delRating === 0 || pacRating === 0) {
    showToast('평가 기준에 대해 모든 별점을 부여해주세요.', 'danger');
    return;
  }

  const avg = (accRating + delRating + pacRating) / 3;
  const masteryBoost = Math.round(30 * (avg / 5));

  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (sermon) {
    sermon.studyCount[state.currentParagraphIndex] = (sermon.studyCount[state.currentParagraphIndex] || 0) + 1;
  }

  increaseMastery(masteryBoost, true);
  
  safeAddClass(el.tedSelfAssessment, 'hidden');
  resetTedTimers();
  
  showToast('발표 진단이 기록되었으며 마스터리가 상승했습니다! 🎉');
}

// Master Level Incrementor Engine
function increaseMastery(amount, alertOnSuccess = true) {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon) return;

  const currentIndex = state.currentParagraphIndex;
  
  if (!sermon.mastery) sermon.mastery = Array(sermon.paragraphs.length).fill(0);
  if (!sermon.completedParagraphs) sermon.completedParagraphs = Array(sermon.paragraphs.length).fill(false);
  if (!sermon.lastStudied) sermon.lastStudied = Array(sermon.paragraphs.length).fill('');

  const previousMastery = sermon.mastery[currentIndex] || 0;
  let newMastery = previousMastery + amount;
  newMastery = Math.min(100, Math.max(0, newMastery));

  sermon.mastery[currentIndex] = newMastery;
  sermon.lastStudied[currentIndex] = getTodayDateString();
  saveSermons();

  if (newMastery === 100 && !sermon.completedParagraphs[currentIndex]) {
    sermon.completedParagraphs[currentIndex] = true;
    saveSermons();

    state.stats.completedParasCount++;
    
    // Handle daily streak
    const today = getTodayDateString();
    if (state.stats.lastStudyDate !== today) {
      if (state.stats.lastStudyDate === getYesterdayDateString()) {
        state.stats.streak++;
      } else if (state.stats.lastStudyDate === '') {
        state.stats.streak = 1;
      } else {
        state.stats.streak = 1;
      }
      state.stats.lastStudyDate = today;
    }
    saveStats();

    triggerConfetti();
    if (alertOnSuccess) {
      const sectionName = sermon.type === 'structured' && sermon.paragraphs.length === 5 
        ? ['서론', '본론 1', '본론 2', '본론 3', '결론'][currentIndex]
        : `${currentIndex + 1}번째 문단`;
      showToast(`${sectionName} 암기가 100% 완전 달성되었습니다! 대단하십니다! 🎊`);
    }

    if (currentIndex < sermon.paragraphs.length - 1) {
      setTimeout(() => {
        navigateParagraph(1);
      }, 2000);
    }
  }

  updateStudyWorkspaceUI();
  updateStatsUI();
}

function completeCurrentParagraphManually() {
  const sermon = state.sermons.find(s => s.id === state.currentSermonId);
  if (!sermon) return;

  const currentIdx = state.currentParagraphIndex;
  const currentVal = sermon.mastery[currentIdx] || 0;
  
  if (currentVal === 100) {
    showToast('이미 완전히 암기한 문단입니다.');
    return;
  }

  increaseMastery(100 - currentVal, true);
}

function getYesterdayDateString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Active Timer
function startStudyTimer() {
  studyTimerInterval = setInterval(() => {
    secondsStudiedToday++;
    if (secondsStudiedToday % 60 === 0) {
      state.stats.timeSpentToday = Math.floor(secondsStudiedToday / 60);
      saveStats();
      updateStatsUI();
    }
  }, 1000);
}

// Update statistics UI
function updateStatsUI() {
  safeSetText(el.statStreak, `${state.stats.streak}일`);
  safeSetText(el.statCompletedParas, `${state.stats.completedParasCount}개`);
  safeSetText(el.statTimeSpent, `${state.stats.timeSpentToday}분`);
}

// Set Samsung One UI Theme (Dark vs Light)
function setAppTheme(themeName) {
  if (themeName === 'light') {
    safeRemoveClass(document.body, 'dark-theme');
    safeAddClass(document.body, 'light-theme');
  } else {
    safeRemoveClass(document.body, 'light-theme');
    safeAddClass(document.body, 'dark-theme');
  }

  localStorage.setItem('theme', themeName);
  showToast(`삼성 원 UI ${themeName === 'dark' ? '다크' : '라이트'} 모드로 전환되었습니다.`);
}

// Open / Close Sermon modal
function openSermonModal(editId = '') {
  if (el.sermonForm) el.sermonForm.reset();
  safeSetVal(el.editSermonId, editId);

  if (editId) {
    safeSetText(el.modalTitle, '설교 수정');
    const sermon = state.sermons.find(s => s.id === editId);
    if (sermon) {
      safeSetVal(el.sermonTitleInput, sermon.title);
      safeSetVal(el.sermonDescInput, sermon.description || '');
      
      setWriteMode(sermon.type || 'free');

      if (sermon.type === 'structured' && sermon.paragraphs.length === 5) {
        safeSetVal(el.sermonIntroInput, sermon.paragraphs[0] || '');
        safeSetVal(el.sermonIntroKeywords, sermon.keywords ? (sermon.keywords[0] || '') : '');
        safeSetVal(el.sermonBody1Input, sermon.paragraphs[1] || '');
        safeSetVal(el.sermonBody1Keywords, sermon.keywords ? (sermon.keywords[1] || '') : '');
        safeSetVal(el.sermonBody2Input, sermon.paragraphs[2] || '');
        safeSetVal(el.sermonBody2Keywords, sermon.keywords ? (sermon.keywords[2] || '') : '');
        safeSetVal(el.sermonBody3Input, sermon.paragraphs[3] || '');
        safeSetVal(el.sermonBody3Keywords, sermon.keywords ? (sermon.keywords[3] || '') : '');
        safeSetVal(el.sermonConclusionInput, sermon.paragraphs[4] || '');
        safeSetVal(el.sermonConclusionKeywords, sermon.keywords ? (sermon.keywords[4] || '') : '');
      } else {
        safeSetVal(el.sermonContentInput, sermon.content || '');
      }
    }
  } else {
    safeSetText(el.modalTitle, '새 설교 등록');
    setWriteMode('free');
  }

  safeAddClass(el.sermonModal, 'active');
  if (el.sermonTitleInput) {
    setTimeout(() => el.sermonTitleInput.focus(), 150);
  }
}

// Close modal
function closeSermonModal() {
  safeRemoveClass(el.sermonModal, 'active');
}

// Handle Form submit (Add/Edit)
function handleSermonFormSubmit(e) {
  e.preventDefault();
  
  const id = el.editSermonId ? el.editSermonId.value : '';
  const title = el.sermonTitleInput ? el.sermonTitleInput.value.trim() : '';
  const description = el.sermonDescInput ? el.sermonDescInput.value.trim() : '';
  
  let content = '';
  let paragraphs = [];
  let keywords = [];

  if (state.writeMode === 'free') {
    content = el.sermonContentInput ? el.sermonContentInput.value.trim() : '';
    if (!content) {
      showToast('설교 본문 내용을 입력해주세요.', 'danger');
      return;
    }
    paragraphs = splitTextIntoExactly5Parts(content);
    content = paragraphs.join('\n\n');
    keywords = Array(5).fill('');
  } else {
    const intro = el.sermonIntroInput ? el.sermonIntroInput.value.trim() : '';
    const introKw = el.sermonIntroKeywords ? el.sermonIntroKeywords.value.trim() : '';
    const body1 = el.sermonBody1Input ? el.sermonBody1Input.value.trim() : '';
    const body1Kw = el.sermonBody1Keywords ? el.sermonBody1Keywords.value.trim() : '';
    const body2 = el.sermonBody2Input ? el.sermonBody2Input.value.trim() : '';
    const body2Kw = el.sermonBody2Keywords ? el.sermonBody2Keywords.value.trim() : '';
    const body3 = el.sermonBody3Input ? el.sermonBody3Input.value.trim() : '';
    const body3Kw = el.sermonBody3Keywords ? el.sermonBody3Keywords.value.trim() : '';
    const conclusion = el.sermonConclusionInput ? el.sermonConclusionInput.value.trim() : '';
    const conclusionKw = el.sermonConclusionKeywords ? el.sermonConclusionKeywords.value.trim() : '';

    if (!intro || !body1 || !body2 || !body3 || !conclusion) {
      showToast('서론, 본론 1~3, 결론 항목을 모두 작성해주세요.', 'danger');
      return;
    }

    content = `[서론]\n${intro}\n\n[본론 1]\n${body1}\n\n[본론 2]\n${body2}\n\n[본론 3]\n${body3}\n\n[결론]\n${conclusion}`;
    paragraphs = [intro, body1, body2, body3, conclusion];
    keywords = [introKw, body1Kw, body2Kw, body3Kw, conclusionKw];
  }

  if (id) {
    const sermon = state.sermons.find(s => s.id === id);
    if (sermon) {
      sermon.title = title;
      sermon.description = description;
      sermon.content = content;
      sermon.type = state.writeMode;
      sermon.paragraphs = paragraphs;
      sermon.keywords = keywords;
      
      const newLen = paragraphs.length;
      
      const newCompleted = Array(newLen).fill(false);
      sermon.completedParagraphs.forEach((v, idx) => { if (idx < newLen) newCompleted[idx] = v; });
      sermon.completedParagraphs = newCompleted;

      const newMastery = Array(newLen).fill(0);
      sermon.mastery.forEach((v, idx) => { if (idx < newLen) newMastery[idx] = v; });
      sermon.mastery = newMastery;

      const newStudyCount = Array(newLen).fill(0);
      sermon.studyCount.forEach((v, idx) => { if (idx < newLen) newStudyCount[idx] = v; });
      sermon.studyCount = newStudyCount;

      const newLastStudied = Array(newLen).fill('');
      sermon.lastStudied.forEach((v, idx) => { if (idx < newLen) newLastStudied[idx] = v; });
      sermon.lastStudied = newLastStudied;

      // Migrate new V6 arrays if updated
      migrateSermonToV6(sermon);

      showToast('설교가 수정되었습니다.');
    }
  } else {
    const newSermon = {
      id: 'sermon-' + Date.now(),
      title,
      description,
      content,
      type: state.writeMode,
      paragraphs,
      keywords,
      completedParagraphs: Array(paragraphs.length).fill(false),
      mastery: Array(paragraphs.length).fill(0),
      studyCount: Array(paragraphs.length).fill(0),
      lastStudied: Array(paragraphs.length).fill(''),
      createdAt: new Date().toISOString()
    };
    migrateSermonToV6(newSermon);
    state.sermons.push(newSermon);
    showToast('새 설교가 등록되었습니다.');
  }

  saveSermons();
  closeSermonModal();
  renderLibrary();

  if (state.currentSermonId === id) {
    updateStudyWorkspaceUI();
  }
}

// Delete sermon
function deleteSermon(id) {
  if (confirm('이 설교를 정말로 보관함에서 삭제하시겠습니까?')) {
    state.sermons = state.sermons.filter(s => s.id !== id);
    saveSermons();
    renderLibrary();

    if (state.currentSermonId === id) {
      state.currentSermonId = '';
      state.currentParagraphIndex = 0;
      updateStudyWorkspaceUI();
    }

    showToast('설교가 삭제되었습니다.', 'danger');
  }
}

// Reset data
function resetApplicationData() {
  if (confirm('정말로 모든 학습 데이터와 등록된 설교를 리셋하시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) {
    localStorage.clear();
    state.sermons = [...SAMPLE_SERMONS];
    state.currentSermonId = '';
    state.currentParagraphIndex = 0;
    state.stats = {
      streak: 0,
      completedParasCount: 0,
      timeSpentToday: 0,
      lastStudyDate: ''
    };
    secondsStudiedToday = 0;
    saveSermons();
    saveStats();
    
    switchView('library');
    showToast('모든 데이터가 공장 초기화되었습니다.', 'danger');
  }
}

// Toast Helper
function showToast(message, type = 'success') {
  if (!el.toastContainer) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = '✓';
  if (type === 'danger') icon = '⚠';
  
  toast.innerHTML = `<span>${icon}</span><p>${message}</p>`;
  el.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Upgraded Canvas Physics Celebration Particle Engine (3 styles)
function triggerConfetti() {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const celebrationStyle = state.celebrationStyle;

  if (celebrationStyle === 'confetti') {
    const colors = ['#3e76ec', '#34c759', '#ff453a', '#ec4899', '#a855f7', '#f43f5e', '#ffffff'];
    for (let i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height - height,
        r: Math.random() * 6 + 4,
        d: Math.random() * height,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0,
        type: 'confetti'
      });
    }
  } else if (celebrationStyle === 'spark') {
    const colors = ['#ffd700', '#ffa500', '#ff8c00', '#ffe066', '#ffffff'];
    for (let i = 0; i < 180; i++) {
      const angle = (Math.random() * 70 + 55) * (Math.PI / 180);
      const speed = Math.random() * 18 + 7;
      particles.push({
        x: width / 2 + (Math.random() - 0.5) * 40,
        y: height + 10,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1),
        vy: -Math.sin(angle) * speed,
        r: Math.random() * 3 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: Math.random() * 0.015 + 0.008,
        gravity: 0.35,
        type: 'spark'
      });
    }
  } else if (celebrationStyle === 'fireflies') {
    const colors = ['rgba(52, 199, 89, ', 'rgba(62, 118, 236, ', 'rgba(255, 69, 58, ', 'rgba(253, 224, 71, '];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * width,
        y: height + Math.random() * 100,
        vy: -(Math.random() * 1.5 + 0.6),
        vxAngle: Math.random() * Math.PI * 2,
        vxSpeed: Math.random() * 0.02 + 0.01,
        r: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.5 + 0.5,
        decay: Math.random() * 0.002 + 0.0015,
        type: 'fireflies'
      });
    }
  }

  let animationFrameId;
  const startTime = Date.now();

  function draw() {
    ctx.clearRect(0, 0, width, height);

    if (celebrationStyle === 'confetti') {
      particles.forEach((p, idx) => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
        p.x += Math.sin(p.tiltAngle);
        p.tilt = Math.sin(p.tiltAngle - idx / 3) * 15;

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();
      });
    } else if (celebrationStyle === 'spark') {
      particles.forEach((p) => {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha > 0) {
          ctx.beginPath();
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.lineWidth = p.r;
          ctx.lineCap = 'round';
          ctx.moveTo(p.x - p.vx * 1.2, p.y - p.vy * 1.2);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1.0;
    } else if (celebrationStyle === 'fireflies') {
      particles.forEach((p) => {
        p.vxAngle += p.vxSpeed;
        p.x += Math.sin(p.vxAngle) * 0.6;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha > 0 && p.y > -20) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          gradient.addColorStop(0, `${p.color}1.0)`);
          gradient.addColorStop(0.3, `${p.color}${p.alpha})`);
          gradient.addColorStop(1, `${p.color}0)`);
          
          ctx.fillStyle = gradient;
          ctx.fill();
        }
      });
    }

    if (Date.now() - startTime < 4500) {
      animationFrameId = requestAnimationFrame(draw);
    } else {
      cancelAnimationFrame(animationFrameId);
      canvas.remove();
    }
  }

  draw();
}

// Escape HTML utility
function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Run init on load
window.addEventListener('DOMContentLoaded', init);
