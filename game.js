const TOTAL_QUESTIONS  = 10;
  const BOX_UNLOCK_AT    = 5;
  const ALPHABET         = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const HEBREW_ALPHABET  = 'אבגדהוזחטיכלמנסעפצקרשת';

  const SERIES_PATTERN_PAIRS = [
    ['🐱','🐶'], ['🔴','🟡'], ['🌟','🌙'], ['🍎','🍊'],
    ['🐸','🐰'], ['🌺','🌻'], ['🚗','✈️'], ['🎈','🎀'],
    ['🔵','🟢'], ['🦊','🐻'], ['🍕','🍔'], ['🌊','🏔️'],
  ];
  const SERIES_PATTERN_TRIOS = [
    ['🔴','🟡','🟢'], ['🐱','🐶','🐸'], ['🌟','🌙','☀️'],
    ['🍎','🍊','🍋'], ['🚗','✈️','🚢'], ['🌸','🌻','🍁'],
    ['🐘','🦒','🦁'], ['🎵','🎸','🥁'],
  ];
  const SERIES_COUNT_EMOJIS = ['🌟','🍎','🎈','🦋','⭐','🌸','🍪','🐾','🎵','💎'];

  // ── LEVEL CONFIG ──────────────────────────────────────────────
  // Math only: addition & subtraction, max 20. No multiplication.
  const MATH_LEVELS = [
    { maxVal:  5, ops: ['+']       }, // Level 1: add up to 5
    { maxVal: 10, ops: ['+']       }, // Level 2: add up to 10
    { maxVal: 10, ops: ['+', '-']  }, // Level 3: add & subtract up to 10
    { maxVal: 20, ops: ['+', '-']  }, // Level 4: add & subtract up to 20
  ];
  const CORRECT_PER_LEVEL = 15;

  function getMathLevelCfg(lvl) {
    return MATH_LEVELS[Math.min(lvl - 1, MATH_LEVELS.length - 1)];
  }

  function getMaxLevels(mode) {
    if (mode === 'math')   return MATH_LEVELS.length; // 4
    if (mode === 'geo')    return 4;
    if (mode === 'series') return 4;
    return 3; // abc, hebrew: 3 levels (2 / 3 / 4 choices)
  }

  // ── SHARED STATE ──────────────────────────────────────────────
  let playerName   = '';
  let playerAge    = null;
  let playerAnimal = '';
  let currentMode  = ''; // 'math' | 'abc' | 'hebrew' | 'geo' | 'series'

  // Per-type levels and correct counts — reset to 1 on every name entry
  let typeLevels  = { math: 1, abc: 1, hebrew: 1, geo: 1, series: 1 };
  let typeCorrect = { math: 0, abc: 0, hebrew: 0, geo: 0, series: 0 };
  let score = 0;
  let rewardBox    = [];
  let collectIndex = 0;
  let correctMsgIndex = 0;

  // ── SERIES STATE ──────────────────────────────────────────────
  let seriesCurrentQ   = 0;
  let seriesAnswer     = 0;
  let seriesMissingIdx = 0;
  let seriesCanAnswer  = true;
  let seriesType    = 'number'; // 'number' | 'pattern' | 'count'
  let seriesChoices = [];
  let seriesEmoji   = '';

  // ── MATH STATE ────────────────────────────────────────────────
  let currentQ   = 0;
  let answer     = 0;
  let currentA   = 0, currentB = 0, currentOp = '+';
  let canAnswer  = true;
  let hintObjectIndex = 0;

  // ── ABC STATE ─────────────────────────────────────────────────
  let abcQueue       = [];   // shuffled word list for this game
  let abcCurrentQ    = 0;
  let abcChoices     = [];   // ['A','B'] — the two letters shown
  let abcCorrectIdx  = 0;    // index (0 or 1) of the correct choice
  let abcCanAnswer   = true;

  // ── HEBREW STATE ──────────────────────────────────────────────
  let hebrewQueue      = [];
  let hebrewCurrentQ   = 0;
  let hebrewChoices    = [];
  let hebrewCorrectIdx = 0;
  let hebrewCanAnswer  = true;

  // ── BREAK / SWITCH STATE ──────────────────────────────────────
  let roundsCurrentType = 0;   // rounds done with the current mode (resets on switch)
  let nextParkScenario  = -1;  // pre-picked by showBreakPrompt, consumed by startParkingGame

  // ── HEBREW WORD LIST ──────────────────────────────────────────
  const hebrewWords = [
    { letter: 'א', word: 'ארנב',    emoji: '🐰' },
    { letter: 'ב', word: 'בננה',    emoji: '🍌' },
    { letter: 'ג', word: 'גמל',     emoji: '🐪' },
    { letter: 'ד', word: 'דב',      emoji: '🐻' },
    { letter: 'ה', word: 'הר',      emoji: '⛰️' },
    { letter: 'ו', word: 'ורד',     emoji: '🌹' },
    { letter: 'ז', word: 'זברה',    emoji: '🦓' },
    { letter: 'ח', word: 'חתול',    emoji: '🐱' },
    { letter: 'ט', word: 'טווס',    emoji: '🦚' },
    { letter: 'י', word: 'יונה',    emoji: '🕊️' },
    { letter: 'כ', word: 'כלב',     emoji: '🐶' },
    { letter: 'ל', word: 'לימון',   emoji: '🍋' },
    { letter: 'מ', word: 'מכונית',  emoji: '🚗' },
    { letter: 'נ', word: 'נחש',     emoji: '🐍' },
    { letter: 'ס', word: 'סוס',     emoji: '🐴' },
    { letter: 'ע', word: 'עכבר',    emoji: '🐭' },
    { letter: 'פ', word: 'פיל',     emoji: '🐘' },
    { letter: 'צ', word: 'צב',      emoji: '🐢' },
    { letter: 'ק', word: 'קוף',     emoji: '🐒' },
    { letter: 'ר', word: 'רכבת',    emoji: '🚂' },
    { letter: 'ש', word: 'שמש',     emoji: '☀️' },
    { letter: 'ת', word: 'תפוח',    emoji: '🍎' },
  ];

  // ── WORD LIST ─────────────────────────────────────────────────
  const abcWords = [
    { letter:'A', word:'Apple',     emoji:'🍎' },
    { letter:'B', word:'Bee',       emoji:'🐝' },
    { letter:'C', word:'Cat',       emoji:'🐱' },
    { letter:'D', word:'Dog',       emoji:'🐶' },
    { letter:'E', word:'Elephant',  emoji:'🐘' },
    { letter:'F', word:'Frog',      emoji:'🐸' },
    { letter:'G', word:'Grapes',    emoji:'🍇' },
    { letter:'H', word:'Horse',     emoji:'🐴' },
    { letter:'I', word:'Ice cream', emoji:'🍦' },
    { letter:'J', word:'Jaguar',    emoji:'🐆' },
    { letter:'K', word:'Koala',     emoji:'🐨' },
    { letter:'L', word:'Lion',      emoji:'🦁' },
    { letter:'M', word:'Moon',      emoji:'🌙' },
    { letter:'N', word:'Nose',      emoji:'👃' },
    { letter:'O', word:'Orange',    emoji:'🍊' },
    { letter:'P', word:'Pizza',     emoji:'🍕' },
    { letter:'Q', word:'Queen',     emoji:'👸' },
    { letter:'R', word:'Rainbow',   emoji:'🌈' },
    { letter:'S', word:'Star',      emoji:'⭐' },
    { letter:'T', word:'Tiger',     emoji:'🐯' },
    { letter:'U', word:'Umbrella',  emoji:'☂️' },
    { letter:'V', word:'Volcano',   emoji:'🌋' },
    { letter:'W', word:'Whale',     emoji:'🐳' },
    { letter:'X', word:'Xylophone', emoji:'🎵' },
    { letter:'Y', word:'Yarn',      emoji:'🧶' },
    { letter:'Z', word:'Zebra',     emoji:'🦓' },
  ];

  const collectibles = [
    '🦄','🌈','🏆','💎','🌟','🦋','🐬','🦁','🚀','🎠',
    '👑','🍀','🌺','🐣','🦊','🎸','🍭','🎈','🐙','🦖',
    '🌸','🎁','🎀','🐝','🦜','🌊','🍉','🎡','🐧','🦩',
  ];

  const correctPhrases = [
    n => `Good job, ${n}!`,      n => `Well done, ${n}!`,
    n => `Amazing, ${n}!`,       n => `Fantastic, ${n}!`,
    n => `You're a superstar, ${n}!`, n => `Brilliant, ${n}!`,
    n => `Incredible, ${n}!`,    n => `${n}, you nailed it!`,
    n => `${n}, you're a genius!`, n => `Perfect, ${n}!`,
  ];
  const correctMessages = [
    () => `Well done! ✨`,   () => `You got it! ⭐`,
    () => `Brilliant! 🌟`,  () => `Correct! 🎯`,
    () => `Exactly right! 💚`, () => `Nice one! 🌈`,
    () => `Yes! That's it! ✅`, () => `Perfect! 💛`,
    () => `Right! You're so smart! 🧠`, () => `Spot on! 🌸`,
  ];
  const wrongMessages = [
    n => `Almost! Try one more time 💪`,
    n => `Not quite — you've got this! 🤔`,
    n => `Don't give up! Try again ❤️`,
    n => `Hmm, look again 🌈`,
    n => `One more try! 🙌`,
  ];

  const abcGreetings = [
    n => `Come on, ${n}! 🌟`,
    n => `You've got this, ${n}!`,
    n => `Think carefully, ${n} 🤔`,
    n => `Easy peasy, ${n}! 😄`,
    n => `Show me what you know!`,
  ];

  // ── SPEECH ────────────────────────────────────────────────────
  function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.92; utt.pitch = 1.25; utt.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const pick = voices.find(v =>
      /samantha|karen|moira|victoria|zira|google us|google uk|en-gb|en-au/i.test(v.name + v.lang)
    ) || voices.find(v => /en/i.test(v.lang));
    if (pick) utt.voice = pick;
    window.speechSynthesis.speak(utt);
  }
  if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = () => {};

  function speakHeb(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'he-IL'; utt.rate = 0.85; utt.pitch = 1.2; utt.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const pick = voices.find(v => /he|iw/i.test(v.lang));
    if (pick) utt.voice = pick;
    window.speechSynthesis.speak(utt);
  }

  // ── SCREENS ───────────────────────────────────────────────────
  function hideAll() {
    ['name-screen','age-screen','animal-screen','mode-screen','question-screen','abc-screen','hebrew-screen','geo-screen','series-screen','end-screen','parking-screen','maze-screen','memory-screen']
      .forEach(id => document.getElementById(id).style.display = 'none');
  }

  function showModeSelect() {
    roundsCurrentType = 0;
    hideAll();
    document.getElementById('mode-screen').style.display = 'block';
    document.getElementById('mode-name').textContent = playerName;
    speak(`Hi ${playerName}! Do you want to do Math or learn the ABCs?`);
  }

  // ── ONBOARDING FLOW ───────────────────────────────────────────
  async function submitName() {
    let name = document.getElementById('name-input').value.trim();
    if (!name) { document.getElementById('name-input').focus(); return; }
    playerName = name.charAt(0).toUpperCase() + name.slice(1);

    try {
      const res = await fetch(`/api/users/${encodeURIComponent(playerName)}`);
      if (res.ok) {
        // Returning user — restore profile, always start levels fresh
        const user   = await res.json();
        playerAge    = user.age;
        playerAnimal = user.animal;
        typeLevels   = { math: 1, abc: 1, hebrew: 1, geo: 1, series: 1 };
        typeCorrect  = { math: 0, abc: 0, hebrew: 0, geo: 0, series: 0 };
        speak(`Welcome back, ${playerName}!`);
        showModeSelect();
      } else {
        // New user — reset levels then ask for age
        typeLevels  = { math: 1, abc: 1, hebrew: 1, geo: 1, series: 1 };
        typeCorrect = { math: 0, abc: 0, hebrew: 0, geo: 0, series: 0 };
        hideAll();
        document.getElementById('age-screen').style.display = 'block';
        document.getElementById('age-name').textContent = playerName;
        document.getElementById('age-input').value = '';
        document.getElementById('age-input').focus();
        speak(`Nice to meet you, ${playerName}! How old are you?`);
      }
    } catch (e) {
      console.error('Server error:', e);
    }
  }

  function submitAge() {
    const val = document.getElementById('age-input').value.trim();
    const age = parseInt(val, 10);
    if (!val || isNaN(age) || age < 1 || age > 18) {
      document.getElementById('age-input').focus();
      return;
    }
    playerAge = age;
    hideAll();
    document.getElementById('animal-screen').style.display = 'block';
    speak(`${age} years old! That's awesome, ${playerName}! Now, which animal do you love the most?`);
  }

  async function selectAnimal(name, emoji) {
    playerAnimal = `${emoji} ${name}`;
    try {
      await fetch('/api/users', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name: playerName, age: playerAge, animal: playerAnimal }),
      });
    } catch (e) {
      console.error('Server error:', e);
    }
    speak(`${emoji} ${name}! Great choice! Let's play, ${playerName}!`);
    showModeSelect();
  }

  // ── MATH GAME ────────────────────────────────────────────────
  function startMathGame() {
    currentMode = 'math';
    score = 0; currentQ = 0; rewardBox = []; collectIndex = 0;
    hintObjectIndex = 0; correctMsgIndex = 0;
    hideAll();
    document.getElementById('question-screen').style.display = 'block';
    document.getElementById('level-val').textContent = typeLevels.math;
    buildDots('math-dots', TOTAL_QUESTIONS);
    updateBoxBtn();
    nextQuestion();
    setTimeout(() => speak(`Level ${typeLevels.math}! Let's do some math, ${playerName}! Are you ready?`), 300);
  }

  function buildDots(containerId, n) {
    const c = document.getElementById(containerId);
    c.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'dot'; d.id = containerId + '-' + i;
      c.appendChild(d);
    }
  }

  function nextQuestion() {
    canAnswer = true;
    document.getElementById('feedback').textContent = '';
    document.getElementById('feedback').className  = 'feedback';
    const inp = document.getElementById('answer-input');
    inp.value = ''; inp.className = ''; inp.focus();

    const cfg = getMathLevelCfg(typeLevels.math);
    const op  = cfg.ops[Math.floor(Math.random() * cfg.ops.length)];

    if (op === '+') {
      currentA  = Math.floor(Math.random() * cfg.maxVal);
      currentB  = Math.min(
        Math.floor(Math.random() * (cfg.maxVal - currentA + 1)),
        cfg.maxVal - currentA
      );
      currentOp = '+';
      answer    = currentA + currentB;
    } else {
      currentA  = Math.floor(Math.random() * (cfg.maxVal - 1)) + 2;
      currentB  = Math.floor(Math.random() * currentA);
      currentOp = '-';
      answer    = currentA - currentB;
    }

    document.getElementById('question-text').textContent = `${currentA} ${currentOp} ${currentB} = ?`;
    document.getElementById('question-text').classList.remove('pop-in');
    void document.getElementById('question-text').offsetWidth;
    document.getElementById('question-text').classList.add('pop-in');
    document.getElementById('q-num').textContent    = currentQ + 1;
    document.getElementById('score-val').textContent = score;
    document.getElementById('level-val').textContent = typeLevels.math;

    const greetings = [
      `Come on, ${playerName}! 🌟`, `You've got this, ${playerName}!`,
      `Think carefully, ${playerName} 🤔`, `Easy peasy, ${playerName}! 😄`,
      `Show me what you know!`,
    ];
    document.getElementById('player-greeting').textContent =
      greetings[Math.floor(Math.random() * greetings.length)];

    hintObjectIndex++;
  }

  function checkAnswer() {
    if (!canAnswer) return;
    const inp = document.getElementById('answer-input');
    const val = inp.value.trim();
    if (val === '') { inp.focus(); return; }
    const given = parseInt(val, 10);
    canAnswer = false;

    if (given === answer) {
      score++;
      typeCorrect.math++;
      markDot('math-dots', currentQ, 'done');
      document.getElementById('score-val').textContent = score;
      const earned = collectibles[collectIndex % collectibles.length]; collectIndex++;
      earnItem(earned);
      gentleFloat(earned, document.getElementById('answer-input'));
      const displayMsg = correctMessages[correctMsgIndex % correctMessages.length]();
      const spokenMsg  = correctPhrases[correctMsgIndex % correctPhrases.length](playerName);
      correctMsgIndex++;
      showFeedback('feedback', displayMsg, 'correct');
      speak(spokenMsg);
      checkLevelUp();
      setTimeout(() => {
        currentQ++;
        if (currentQ >= TOTAL_QUESTIONS) afterRound();
        else nextQuestion();
      }, 1600);
    } else {
      markDot('math-dots', currentQ, 'wrong');
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('feedback', msg, 'wrong');
      inp.classList.add('shake');
      speak(`Try again, ${playerName}! You can do it!`);
      setTimeout(() => inp.classList.remove('shake'), 500);
      canAnswer = true;
      inp.value = ''; inp.focus();
    }
  }

  function markDot(containerId, index, cls) {
    const el = document.getElementById(containerId + '-' + index);
    if (el) el.className = 'dot ' + cls;
  }

  function showFeedback(elId, msg, type) {
    const el = document.getElementById(elId);
    el.textContent = msg; el.className = 'feedback ' + type;
  }

  // ── ABC GAME ──────────────────────────────────────────────────
  function startAbcGame() {
    currentMode = 'abc';
    score = 0; abcCurrentQ = 0; rewardBox = []; collectIndex = 0; correctMsgIndex = 0;
    abcQueue = [...abcWords].sort(() => Math.random() - 0.5).slice(0, TOTAL_QUESTIONS);
    hideAll();
    document.getElementById('abc-screen').style.display = 'block';
    document.getElementById('abc-level-val').textContent = typeLevels.abc;
    buildDots('abc-dots', TOTAL_QUESTIONS);
    updateBoxBtn();
    nextAbcQuestion();
    setTimeout(() => speak(`Level ${typeLevels.abc}! Let's learn the ABCs, ${playerName}!`), 300);
  }

  function abcNumChoices() {
    const lvl = typeLevels[currentMode];
    if (lvl <= 1) return 2;
    if (lvl <= 2) return 3;
    return 4;
  }

  function nextAbcQuestion() {
    abcCanAnswer = true;
    document.getElementById('abc-feedback').textContent = '';
    document.getElementById('abc-feedback').className  = 'feedback';
    document.getElementById('abc-score-val').textContent = score;
    document.getElementById('abc-q-num').textContent     = abcCurrentQ + 1;
    document.getElementById('abc-level-val').textContent = typeLevels.abc;

    const q          = abcQueue[abcCurrentQ];
    const numChoices = abcNumChoices();

    // pick (numChoices-1) distinct wrong letters
    const wrongLetters = [];
    while (wrongLetters.length < numChoices - 1) {
      const w = ALPHABET[Math.floor(Math.random() * 26)];
      if (w !== q.letter && !wrongLetters.includes(w)) wrongLetters.push(w);
    }

    // insert correct letter at random position
    const correctPos = Math.floor(Math.random() * numChoices);
    abcChoices = [...wrongLetters];
    abcChoices.splice(correctPos, 0, q.letter);
    abcCorrectIdx = correctPos;

    // update UI
    const emojiEl = document.getElementById('abc-emoji');
    emojiEl.textContent = q.emoji;
    emojiEl.style.animation = 'none'; void emojiEl.offsetWidth;
    emojiEl.style.animation = 'popIn 0.4s ease-out';

    document.getElementById('abc-word').textContent = q.word;

    const greeting = abcGreetings[Math.floor(Math.random() * abcGreetings.length)](playerName);
    document.getElementById('abc-player-greeting').textContent = greeting;

    for (let i = 0; i < 4; i++) {
      const btn = document.getElementById('abc-btn-' + i);
      btn.style.display = i < numChoices ? '' : 'none';
      if (i < numChoices) {
        btn.textContent = abcChoices[i];
        btn.style.animationDelay = (i * 0.08) + 's';
        btn.style.animation = 'none'; void btn.offsetWidth;
        btn.style.animation = `popIn 0.35s ease-out ${i * 0.08}s both`;
      }
    }

    setTimeout(() => abcSayWord(), 400);
  }

  function abcSayWord() {
    const q = abcQueue[abcCurrentQ];
    speak(`${q.word}! What letter does ${q.word} start with?`);
  }

  function checkLetter(btnIndex) {
    if (!abcCanAnswer) return;
    abcCanAnswer = false;

    if (btnIndex === abcCorrectIdx) {
      // correct!
      score++;
      typeCorrect.abc++;
      markDot('abc-dots', abcCurrentQ, 'done');
      document.getElementById('abc-score-val').textContent = score;
      const earned = collectibles[collectIndex % collectibles.length]; collectIndex++;
      earnItem(earned);
      gentleFloat(earned, document.getElementById('abc-btn-' + btnIndex));
      const displayMsg = correctMessages[correctMsgIndex % correctMessages.length]();
      const spokenMsg  = correctPhrases[correctMsgIndex % correctPhrases.length](playerName);
      correctMsgIndex++;
      showFeedback('abc-feedback', displayMsg, 'correct');
      const q = abcQueue[abcCurrentQ];
      speak(`${spokenMsg} ${q.word} starts with ${q.letter}!`);
      checkLevelUp();
      setTimeout(() => {
        abcCurrentQ++;
        if (abcCurrentQ >= TOTAL_QUESTIONS) afterRound();
        else nextAbcQuestion();
      }, 1800);
    } else {
      // wrong
      markDot('abc-dots', abcCurrentQ, 'wrong');
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('abc-feedback', msg, 'wrong');
      const btn = document.getElementById('abc-btn-' + btnIndex);
      btn.classList.add('shake');
      speak(`Try again! Listen carefully…`);
      setTimeout(() => {
        btn.classList.remove('shake');
        abcSayWord();
      }, 500);
      setTimeout(() => { abcCanAnswer = true; }, 600);
    }
  }

  // ── HEBREW GAME ───────────────────────────────────────────────
  function startHebrewGame() {
    currentMode = 'hebrew';
    score = 0; hebrewCurrentQ = 0; rewardBox = []; collectIndex = 0; correctMsgIndex = 0;
    hebrewQueue = [...hebrewWords].sort(() => Math.random() - 0.5).slice(0, TOTAL_QUESTIONS);
    hideAll();
    document.getElementById('hebrew-screen').style.display = 'block';
    document.getElementById('heb-level-val').textContent = typeLevels.hebrew;
    buildDots('heb-dots', TOTAL_QUESTIONS);
    updateBoxBtn();
    nextHebrewQuestion();
    setTimeout(() => speak(`Level ${typeLevels.hebrew}! Let's learn Hebrew, ${playerName}!`), 300);
  }

  function nextHebrewQuestion() {
    hebrewCanAnswer = true;
    document.getElementById('heb-feedback').textContent = '';
    document.getElementById('heb-feedback').className   = 'feedback';
    document.getElementById('heb-score-val').textContent = score;
    document.getElementById('heb-q-num').textContent     = hebrewCurrentQ + 1;
    document.getElementById('heb-level-val').textContent = typeLevels.hebrew;

    const q          = hebrewQueue[hebrewCurrentQ];
    const numChoices = abcNumChoices();

    const wrongLetters = [];
    while (wrongLetters.length < numChoices - 1) {
      const w = HEBREW_ALPHABET[Math.floor(Math.random() * HEBREW_ALPHABET.length)];
      if (w !== q.letter && !wrongLetters.includes(w)) wrongLetters.push(w);
    }
    const correctPos = Math.floor(Math.random() * numChoices);
    hebrewChoices = [...wrongLetters];
    hebrewChoices.splice(correctPos, 0, q.letter);
    hebrewCorrectIdx = correctPos;

    const emojiEl = document.getElementById('heb-emoji');
    emojiEl.textContent = q.emoji;
    emojiEl.style.animation = 'none'; void emojiEl.offsetWidth;
    emojiEl.style.animation = 'popIn 0.4s ease-out';

    document.getElementById('heb-word').textContent = q.word;

    const greetings = ['!בוא נלמד', `!יופי, ${playerName}`, '!חשוב טוב', '!קדימה'];
    document.getElementById('heb-player-greeting').textContent =
      greetings[Math.floor(Math.random() * greetings.length)];

    for (let i = 0; i < 4; i++) {
      const btn = document.getElementById('heb-btn-' + i);
      btn.style.display = i < numChoices ? '' : 'none';
      if (i < numChoices) {
        btn.textContent = hebrewChoices[i];
        btn.style.animationDelay = (i * 0.08) + 's';
        btn.style.animation = 'none'; void btn.offsetWidth;
        btn.style.animation = `popIn 0.35s ease-out ${i * 0.08}s both`;
      }
    }

    setTimeout(() => hebrewSayWord(), 400);
  }

  function hebrewSayWord() {
    const q = hebrewQueue[hebrewCurrentQ];
    speak(`${q.word}`);
  }

  function checkHebrewLetter(btnIndex) {
    if (!hebrewCanAnswer) return;
    hebrewCanAnswer = false;

    if (btnIndex === hebrewCorrectIdx) {
      score++;
      typeCorrect.hebrew++;
      markDot('heb-dots', hebrewCurrentQ, 'done');
      document.getElementById('heb-score-val').textContent = score;
      const earned = collectibles[collectIndex % collectibles.length]; collectIndex++;
      earnItem(earned);
      gentleFloat(earned, document.getElementById('heb-btn-' + btnIndex));
      const displayMsg = correctMessages[correctMsgIndex % correctMessages.length]();
      const spokenMsg  = correctPhrases[correctMsgIndex % correctPhrases.length](playerName);
      correctMsgIndex++;
      showFeedback('heb-feedback', displayMsg, 'correct');
      const q = hebrewQueue[hebrewCurrentQ];
      speak(`${spokenMsg} ${q.word} starts with ${q.letter}!`);
      checkLevelUp();
      setTimeout(() => {
        hebrewCurrentQ++;
        if (hebrewCurrentQ >= TOTAL_QUESTIONS) afterRound();
        else nextHebrewQuestion();
      }, 1800);
    } else {
      markDot('heb-dots', hebrewCurrentQ, 'wrong');
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('heb-feedback', msg, 'wrong');
      const btn = document.getElementById('heb-btn-' + btnIndex);
      btn.classList.add('shake');
      speak(`Try again! Listen carefully…`);
      setTimeout(() => { btn.classList.remove('shake'); hebrewSayWord(); }, 500);
      setTimeout(() => { hebrewCanAnswer = true; }, 600);
    }
  }

  // ── GEO GAME ──────────────────────────────────────────────────
  const GEO_SHAPES = [
    { id: 'circle',    name: 'Circle',    hebrew: 'עיגול'  },
    { id: 'triangle',  name: 'Triangle',  hebrew: 'משולש'  },
    { id: 'square',    name: 'Square',    hebrew: 'ריבוע'  },
    { id: 'rectangle', name: 'Rectangle', hebrew: 'מלבן'   },
    { id: 'pentagon',  name: 'Pentagon',  hebrew: 'מחומש'  },
    { id: 'hexagon',   name: 'Hexagon',   hebrew: 'משושה'  },
    { id: 'star',      name: 'Star',      hebrew: 'כוכב'   },
    { id: 'diamond',   name: 'Diamond',   hebrew: 'מעוין'  },
    { id: 'oval',      name: 'Oval',      hebrew: 'אליפסה' },
    { id: 'trapezoid', name: 'Trapezoid', hebrew: 'טרפז'   },
    { id: 'line',      name: 'Line',      hebrew: 'קו'     },
    { id: 'point',     name: 'Point',     hebrew: 'נקודה'  },
  ];
  const GEO_COLORS = [
    '#6c63ff','#ef476f','#06d6a0','#ffd166','#f97316','#a855f7',
    '#fbbf24','#38bdf8','#ec4899','#10b981','#6366f1','#f43f5e',
  ];

  let geoQueue          = [];
  let geoCurrentQ       = 0;
  let geoCanAnswer      = true;
  let geoCurrentQuestion = null;  // { type, shape, correctChoiceIdx, choices, correctFindIdx, findShapes }
  let geoFindPositions  = [];     // [{x, y, radius, shape}] for find questions

  function geoAvailableShapes(lvl) {
    if (lvl <= 1) return GEO_SHAPES.slice(0, 4);   // circle, triangle, square, rectangle
    if (lvl <= 2) return GEO_SHAPES.slice(0, 6);   // + pentagon, hexagon
    if (lvl <= 3) return GEO_SHAPES.slice(0, 9);   // + star, diamond, oval
    return GEO_SHAPES;                              // all 12: + trapezoid, line, point
  }

  function startGeoGame() {
    currentMode = 'geo';
    score = 0; geoCurrentQ = 0; rewardBox = []; collectIndex = 0; correctMsgIndex = 0;
    // Build 10 questions: alternate name / find types
    const avail = geoAvailableShapes(typeLevels.geo);
    geoQueue = Array.from({ length: TOTAL_QUESTIONS }, (_, i) => ({
      type:  i % 2 === 0 ? 'name' : 'find',
      shape: avail[Math.floor(Math.random() * avail.length)],
    }));
    hideAll();
    document.getElementById('geo-screen').style.display = 'block';
    document.getElementById('geo-level-val').textContent = typeLevels.geo;
    buildDots('geo-dots', TOTAL_QUESTIONS);
    updateBoxBtn();
    nextGeoQuestion();
    setTimeout(() => speak(`Level ${typeLevels.geo}! Let's learn shapes, ${playerName}!`), 300);
  }

  function nextGeoQuestion() {
    geoCanAnswer = true;
    document.getElementById('geo-feedback').textContent = '';
    document.getElementById('geo-feedback').className   = 'feedback';
    document.getElementById('geo-score-val').textContent = score;
    document.getElementById('geo-q-num').textContent     = geoCurrentQ + 1;
    document.getElementById('geo-level-val').textContent = typeLevels.geo;

    const greetings = [
      `Come on, ${playerName}! 🌟`, `You've got this, ${playerName}!`,
      `Think carefully, ${playerName}`, `Let's see what you know!`,
    ];
    document.getElementById('geo-player-greeting').textContent =
      greetings[Math.floor(Math.random() * greetings.length)];

    geoCurrentQuestion = geoQueue[geoCurrentQ];
    if (geoCurrentQuestion.type === 'name') showGeoNameQuestion(geoCurrentQuestion.shape);
    else                                     showGeoFindQuestion(geoCurrentQuestion.shape);
  }

  function showGeoNameQuestion(shape) {
    document.getElementById('geo-name-view').style.display = 'block';
    document.getElementById('geo-find-view').style.display = 'none';

    const canvas = document.getElementById('geo-shape-canvas');
    canvas.width = 200; canvas.height = 200;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 200, 200);
    const colorIdx = GEO_SHAPES.findIndex(s => s.id === shape.id);
    drawShapeOnCtx(ctx, shape.id, 100, 100, 72, GEO_COLORS[colorIdx]);

    const avail      = geoAvailableShapes(typeLevels.geo);
    const numChoices = typeLevels.geo <= 1 ? 3 : 4;
    const wrongShapes = [];
    while (wrongShapes.length < numChoices - 1) {
      const w = avail[Math.floor(Math.random() * avail.length)];
      if (w.id !== shape.id && !wrongShapes.find(s => s.id === w.id)) wrongShapes.push(w);
    }
    const correctPos = Math.floor(Math.random() * numChoices);
    const choices = [...wrongShapes];
    choices.splice(correctPos, 0, shape);
    geoCurrentQuestion.correctChoiceIdx = correctPos;
    geoCurrentQuestion.choices = choices;

    const container = document.getElementById('geo-name-choices');
    container.innerHTML = '';
    const btnColors = ['gnc1','gnc2','gnc3','gnc4'];
    choices.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.className = `geo-name-btn ${btnColors[i]}`;
      btn.textContent = s.hebrew;
      btn.dir = 'rtl';
      btn.style.animationDelay = (i * 0.08) + 's';
      btn.onclick = () => { speakHeb(s.hebrew); checkGeoNameAnswer(i); };
      container.appendChild(btn);
    });
    speak(`What shape is this?`);
  }

  function showGeoFindQuestion(targetShape) {
    document.getElementById('geo-name-view').style.display = 'none';
    document.getElementById('geo-find-view').style.display = 'block';
    document.getElementById('geo-find-prompt').textContent = `לחץ על ה${targetShape.hebrew}!`;
    document.getElementById('geo-find-prompt').dir = 'rtl';

    const avail = geoAvailableShapes(typeLevels.geo);
    const others = [];
    while (others.length < 2) {
      const w = avail[Math.floor(Math.random() * avail.length)];
      if (w.id !== targetShape.id && !others.find(s => s.id === w.id)) others.push(w);
    }
    const allShapes = [targetShape, ...others].sort(() => Math.random() - 0.5);
    geoCurrentQuestion.correctFindIdx = allShapes.findIndex(s => s.id === targetShape.id);
    geoCurrentQuestion.findShapes = allShapes;

    const canvas = document.getElementById('geo-find-canvas');
    const GFW = 360, GFH = 180;
    canvas.width = GFW; canvas.height = GFH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f6f6ff'; ctx.fillRect(0, 0, GFW, GFH);

    const posXs = [60, 180, 300];
    geoFindPositions = allShapes.map((s, i) => {
      const colorIdx = GEO_SHAPES.findIndex(g => g.id === s.id);
      drawShapeOnCtx(ctx, s.id, posXs[i], 85, 58, GEO_COLORS[colorIdx]);
      // Hebrew label below shape
      ctx.fillStyle = '#555'; ctx.font = 'bold 14px Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.direction = 'rtl';
      ctx.fillText(s.hebrew, posXs[i], 158);
      ctx.direction = 'ltr';
      return { x: posXs[i], y: 85, radius: 62, shape: s };
    });

    canvas.onclick = handleGeoFindClick;
    speakHeb(targetShape.hebrew);
  }

  function handleGeoFindClick(e) {
    if (!geoCanAnswer) return;
    const canvas = document.getElementById('geo-find-canvas');
    const rect   = canvas.getBoundingClientRect();
    const scaleX = canvas.width  / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top)  * scaleY;

    let clickedIdx = -1;
    geoFindPositions.forEach(({ x, y, radius }, i) => {
      if (mx >= x - radius && mx <= x + radius && my >= y - radius && my <= y + radius)
        clickedIdx = i;
    });
    if (clickedIdx === -1) return;
    checkGeoFindAnswer(clickedIdx);
  }

  function checkGeoNameAnswer(idx) {
    if (!geoCanAnswer) return;
    if (idx === geoCurrentQuestion.correctChoiceIdx) {
      geoCanAnswer = false;
      geoHandleCorrect();
    } else {
      const btns = document.getElementById('geo-name-choices').querySelectorAll('.geo-name-btn');
      if (btns[idx]) { btns[idx].classList.add('shake'); setTimeout(() => btns[idx].classList.remove('shake'), 500); }
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('geo-feedback', msg, 'wrong');
      speak(`Try again!`);
      markDot('geo-dots', geoCurrentQ, 'wrong');
    }
  }

  function checkGeoFindAnswer(idx) {
    if (!geoCanAnswer) return;
    if (idx === geoCurrentQuestion.correctFindIdx) {
      geoCanAnswer = false;
      geoHandleCorrect();
    } else {
      geoCanAnswer = false;
      // Flash red ring around the wrong shape
      const canvas = document.getElementById('geo-find-canvas');
      const ctx    = canvas.getContext('2d');
      const { x, y } = geoFindPositions[idx];
      ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x, y, 66, 0, Math.PI * 2); ctx.stroke();
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('geo-feedback', msg, 'wrong');
      speak(`Try again! Click on the ${geoCurrentQuestion.shape.name}!`);
      markDot('geo-dots', geoCurrentQ, 'wrong');
      setTimeout(() => {
        showGeoFindQuestion(geoCurrentQuestion.shape);  // redraw removes ring
        geoCanAnswer = true;
      }, 600);
    }
  }

  function geoHandleCorrect() {
    score++;
    typeCorrect.geo++;
    markDot('geo-dots', geoCurrentQ, 'done');
    document.getElementById('geo-score-val').textContent = score;
    const earned = collectibles[collectIndex % collectibles.length]; collectIndex++;
    earnItem(earned);
    const anchor = geoCurrentQuestion.type === 'name'
      ? document.getElementById('geo-shape-canvas')
      : document.getElementById('geo-find-canvas');
    gentleFloat(earned, anchor);
    const displayMsg = correctMessages[correctMsgIndex % correctMessages.length]();
    const spokenMsg  = correctPhrases[correctMsgIndex % correctPhrases.length](playerName);
    correctMsgIndex++;
    showFeedback('geo-feedback', displayMsg, 'correct');
    speak(spokenMsg);
    checkLevelUp();
    setTimeout(() => {
      geoCurrentQ++;
      if (geoCurrentQ >= TOTAL_QUESTIONS) afterRound();
      else nextGeoQuestion();
    }, 1600);
  }

  // ── SHAPE DRAWING ─────────────────────────────────────────────
  function drawShapeOnCtx(ctx, shapeId, cx, cy, size, color) {
    // Line — pure stroke, no fill
    if (shapeId === 'line') {
      ctx.strokeStyle = color; ctx.lineWidth = Math.max(5, size * 0.09); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.9, cy + size * 0.28);
      ctx.lineTo(cx + size * 0.9, cy - size * 0.28);
      ctx.stroke(); ctx.lineCap = 'butt';
      return;
    }
    ctx.fillStyle   = color;
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth   = 2.5;
    ctx.beginPath();
    switch (shapeId) {
      case 'circle':
        ctx.arc(cx, cy, size * 0.78, 0, Math.PI * 2);
        break;
      case 'triangle': {
        const r = size * 0.9;
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx + r * Math.sin(2*Math.PI/3), cy - r * Math.cos(2*Math.PI/3));
        ctx.lineTo(cx + r * Math.sin(4*Math.PI/3), cy - r * Math.cos(4*Math.PI/3));
        ctx.closePath();
        break;
      }
      case 'square': {
        const s = size * 0.72;
        ctx.rect(cx - s, cy - s, s * 2, s * 2);
        break;
      }
      case 'rectangle': {
        const rw = size * 1.05, rh = size * 0.6;
        ctx.rect(cx - rw, cy - rh, rw * 2, rh * 2);
        break;
      }
      case 'pentagon':
        geoPolygon(ctx, cx, cy, 5, size * 0.88, -Math.PI / 2);
        break;
      case 'hexagon':
        geoPolygon(ctx, cx, cy, 6, size * 0.82, 0);
        break;
      case 'star':
        geoStar(ctx, cx, cy, 5, size * 0.88, size * 0.36);
        break;
      case 'diamond': {
        const dw = size * 0.7, dh = size * 0.95;
        ctx.moveTo(cx, cy - dh);
        ctx.lineTo(cx + dw, cy);
        ctx.lineTo(cx, cy + dh);
        ctx.lineTo(cx - dw, cy);
        ctx.closePath();
        break;
      }
      case 'oval':
        ctx.ellipse(cx, cy, size * 1.05, size * 0.62, 0, 0, Math.PI * 2);
        break;
      case 'trapezoid': {
        const tw = size * 0.48, bw = size * 0.82, h = size * 0.6;
        ctx.moveTo(cx - tw, cy - h);
        ctx.lineTo(cx + tw, cy - h);
        ctx.lineTo(cx + bw, cy + h);
        ctx.lineTo(cx - bw, cy + h);
        ctx.closePath();
        break;
      }
      case 'point':
        ctx.arc(cx, cy, Math.max(9, size * 0.17), 0, Math.PI * 2);
        break;
    }
    ctx.fill();
    ctx.stroke();
  }

  function geoPolygon(ctx, cx, cy, sides, r, startAngle) {
    ctx.moveTo(cx + r * Math.cos(startAngle), cy + r * Math.sin(startAngle));
    for (let i = 1; i <= sides; i++) {
      const a = startAngle + (2 * Math.PI * i) / sides;
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
  }

  function geoStar(ctx, cx, cy, points, outerR, innerR) {
    const step = Math.PI / points;
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + step * i;
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
  }

  // ── SERIES GAME ───────────────────────────────────────────────
  function generateNumberSeriesQ(level) {
    let step, start, missingIdx;
    const length = 5;
    if (level === 1) {
      step = Math.floor(Math.random() * 2) + 1;
      start = Math.floor(Math.random() * 5) + 1;
      missingIdx = Math.floor(Math.random() * 3) + 1;
    } else if (level === 2) {
      step = Math.floor(Math.random() * 3) + 2;
      start = Math.floor(Math.random() * 10) + 1;
      missingIdx = Math.floor(Math.random() * (length - 2)) + 1;
    } else if (level === 3) {
      const asc = Math.random() > 0.4;
      step = (Math.floor(Math.random() * 5) + 2) * (asc ? 1 : -1);
      start = asc ? Math.floor(Math.random() * 15) + 1 : Math.floor(Math.random() * 15) + 20;
      missingIdx = Math.floor(Math.random() * (length - 2)) + 1;
    } else {
      const asc = Math.random() > 0.3;
      step = (Math.floor(Math.random() * 8) + 5) * (asc ? 1 : -1);
      start = asc ? Math.floor(Math.random() * 20) + 1 : Math.floor(Math.random() * 20) + 60;
      missingIdx = Math.floor(Math.random() * length);
    }
    const sequence = Array.from({ length }, (_, i) => start + i * step);
    return { type: 'number', sequence, missingIdx, answer: sequence[missingIdx] };
  }

  // Emoji repeating-pattern series: AB, AAB, ABC, AABB, etc.
  function generatePatternSeries(level) {
    let sequence;
    if (level <= 2) {
      const pair = SERIES_PATTERN_PAIRS[Math.floor(Math.random() * SERIES_PATTERN_PAIRS.length)];
      const [A, B] = pair;
      sequence = level === 1
        ? [A, B, A, B, A]
        : (Math.random() > 0.5 ? [A, A, B, A, A] : [A, B, B, A, B]);
    } else {
      const trio = SERIES_PATTERN_TRIOS[Math.floor(Math.random() * SERIES_PATTERN_TRIOS.length)];
      const [A, B, C] = trio;
      sequence = level === 3
        ? [A, B, C, A, B]
        : (Math.random() > 0.5 ? [A, A, B, B, A, A] : [A, B, C, A, B, C]);
    }
    const missingIdx = Math.floor(Math.random() * (sequence.length - 2)) + 1;
    const answer = sequence[missingIdx];
    const unique = [...new Set(sequence)];
    const wrongs = unique.filter(e => e !== answer);
    // one decoy from a different set
    const decoyPair = SERIES_PATTERN_PAIRS[Math.floor(Math.random() * SERIES_PATTERN_PAIRS.length)];
    const decoy = decoyPair.find(e => !unique.includes(e)) || SERIES_PATTERN_TRIOS[0][2];
    const numChoices = level <= 2 ? 3 : 4;
    const pool = [...wrongs, decoy].filter((v, i, a) => a.indexOf(v) === i && v !== answer);
    const choices = [answer, ...pool.slice(0, numChoices - 1)].sort(() => Math.random() - 0.5);
    return { type: 'pattern', sequence, missingIdx, answer, choices };
  }

  // Visual counting series: groups of emojis that grow by a step
  function generateCountSeries(level) {
    const emoji = SERIES_COUNT_EMOJIS[Math.floor(Math.random() * SERIES_COUNT_EMOJIS.length)];
    const length = 5;
    let step, start;
    if (level === 1)      { step = 1; start = 1; }
    else if (level === 2) { step = Math.random() > 0.5 ? 1 : 2; start = Math.floor(Math.random() * 2) + 1; }
    else if (level === 3) { step = Math.floor(Math.random() * 2) + 2; start = Math.floor(Math.random() * 2) + 1; }
    else                  { step = Math.floor(Math.random() * 3) + 2; start = Math.floor(Math.random() * 3) + 1; }
    const counts = Array.from({ length }, (_, i) => start + i * step);
    const missingIdx = Math.floor(Math.random() * (length - 2)) + 1;
    const answer = counts[missingIdx];
    const choiceSet = new Set([answer]);
    for (const off of [1, 2, step, step + 1]) {
      if (choiceSet.size >= 3) break;
      if (answer - off > 0) choiceSet.add(answer - off);
      if (choiceSet.size >= 3) break;
      choiceSet.add(answer + off);
    }
    const choices = [...choiceSet].slice(0, 3).sort(() => Math.random() - 0.5);
    return { type: 'count', sequence: counts, missingIdx, answer, choices, emoji };
  }

  function generateSeriesQuestion(level) {
    const r = Math.random();
    if (r < 0.40) return generateNumberSeriesQ(level);
    if (r < 0.80) return generatePatternSeries(level);
    return generateCountSeries(level);
  }

  function startSeriesGame() {
    currentMode = 'series';
    score = 0; seriesCurrentQ = 0; rewardBox = []; collectIndex = 0; correctMsgIndex = 0;
    seriesType = 'number'; seriesChoices = []; seriesEmoji = '';
    hideAll();
    document.getElementById('series-screen').style.display = 'block';
    document.getElementById('series-level-val').textContent = typeLevels.series;
    buildDots('series-dots', TOTAL_QUESTIONS);
    updateBoxBtn();
    nextSeriesQuestion();
    setTimeout(() => speak(`Level ${typeLevels.series}! Find the pattern, ${playerName}!`), 300);
  }

  function renderCountContent(count, emoji) {
    if (count <= 5) return Array(count).fill(emoji).join(' ');
    if (count <= 9) return Array(count).fill(emoji).join('');
    return `${emoji}×${count}`;
  }

  function nextSeriesQuestion() {
    seriesCanAnswer = true;
    document.getElementById('series-feedback').textContent = '';
    document.getElementById('series-feedback').className  = 'feedback';
    const inp = document.getElementById('series-answer-input');
    inp.value = ''; inp.className = '';

    const q = generateSeriesQuestion(typeLevels.series);
    seriesAnswer     = q.answer;
    seriesMissingIdx = q.missingIdx;
    seriesType       = q.type;
    seriesChoices    = q.choices || [];
    seriesEmoji      = q.emoji   || '';

    document.getElementById('series-score-val').textContent = score;
    document.getElementById('series-q-num').textContent     = seriesCurrentQ + 1;
    document.getElementById('series-level-val').textContent = typeLevels.series;

    const numberGreetings = [
      `Find the missing number, ${playerName}! 🔢`, `What goes in the blank?`,
      `Come on, ${playerName}! 🌟`, `You've got this!`, `Show me what you know!`,
    ];
    const visualGreetings = [
      `What comes next, ${playerName}? 🤔`, `Spot the pattern! 🧩`,
      `Which one fits? 🌟`, `Find the missing piece, ${playerName}!`,
      `Look carefully at the pattern! 👀`,
    ];
    const greetings = q.type === 'number' ? numberGreetings : visualGreetings;
    document.getElementById('series-player-greeting').textContent =
      greetings[Math.floor(Math.random() * greetings.length)];

    // Render the sequence boxes
    const container = document.getElementById('series-sequence');
    container.innerHTML = '';
    q.sequence.forEach((val, i) => {
      if (i > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'series-arrow';
        arrow.textContent = '→';
        container.appendChild(arrow);
      }
      const isMissing = i === q.missingIdx;
      const box = document.createElement('div');
      if (q.type === 'number') {
        box.className = 'series-num' + (isMissing ? ' missing' : '');
        box.textContent = isMissing ? '?' : val;
      } else if (q.type === 'pattern') {
        box.className = 'series-visual-cell' + (isMissing ? ' missing' : '');
        box.textContent = isMissing ? '?' : val;
      } else { // count
        box.className = 'series-count-cell' + (isMissing ? ' missing' : '');
        box.innerHTML = isMissing ? '?' : renderCountContent(val, q.emoji);
      }
      box.style.animation = 'none';
      void box.offsetWidth;
      box.style.animation = `popIn 0.35s ease-out ${i * 0.08}s both`;
      container.appendChild(box);
    });

    // Show the right answer UI
    const answerRow = document.getElementById('series-answer-row');
    const checkBtn  = document.getElementById('series-check-btn');
    const choiceRow = document.getElementById('series-choice-row');
    if (q.type === 'number') {
      answerRow.style.display = '';
      checkBtn.style.display  = '';
      choiceRow.innerHTML = '';
      inp.focus();
    } else {
      answerRow.style.display = 'none';
      checkBtn.style.display  = 'none';
      choiceRow.innerHTML = '';
      q.choices.forEach((choice, ci) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn series-visual-choice';
        btn.style.animation = `popIn 0.35s ease-out ${(q.sequence.length * 0.08 + ci * 0.1)}s both`;
        if (q.type === 'pattern') {
          btn.innerHTML = `<span class="choice-emoji">${choice}</span>`;
        } else {
          btn.innerHTML = `<span class="choice-count-emoji">${renderCountContent(choice, q.emoji)}</span><span class="choice-count-num">${choice}</span>`;
        }
        btn.onclick = () => checkSeriesVisualAnswer(choice, btn);
        choiceRow.appendChild(btn);
      });
    }

    if (q.type === 'number') {
      speak(`Find the missing number! The pattern goes: ${q.sequence.filter((_, i) => i !== q.missingIdx).slice(0, 2).join(', ')}...`);
    } else if (q.type === 'pattern') {
      speak(`What comes next in the pattern, ${playerName}?`);
    } else {
      speak(`How many ${q.emoji} go in the blank?`);
    }
  }

  function checkSeriesVisualAnswer(choice, btn) {
    if (!seriesCanAnswer) return;
    seriesCanAnswer = false;
    const choiceRow = document.getElementById('series-choice-row');
    choiceRow.querySelectorAll('button').forEach(b => { b.disabled = true; });

    if (choice == seriesAnswer) { // == for string/number coercion safety
      score++;
      typeCorrect.series++;
      markDot('series-dots', seriesCurrentQ, 'done');
      document.getElementById('series-score-val').textContent = score;
      btn.classList.add('series-choice-correct');
      const earned = collectibles[collectIndex % collectibles.length]; collectIndex++;
      earnItem(earned);
      gentleFloat(earned, btn);
      const displayMsg = correctMessages[correctMsgIndex % correctMessages.length]();
      const spokenMsg  = correctPhrases[correctMsgIndex % correctPhrases.length](playerName);
      correctMsgIndex++;
      showFeedback('series-feedback', displayMsg, 'correct');
      speak(spokenMsg);
      checkLevelUp();
      setTimeout(() => {
        seriesCurrentQ++;
        if (seriesCurrentQ >= TOTAL_QUESTIONS) afterRound();
        else nextSeriesQuestion();
      }, 1600);
    } else {
      markDot('series-dots', seriesCurrentQ, 'wrong');
      btn.classList.add('series-choice-wrong');
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('series-feedback', msg, 'wrong');
      speak(`Try again, ${playerName}! Look at the pattern carefully!`);
      setTimeout(() => {
        btn.classList.remove('series-choice-wrong');
        choiceRow.querySelectorAll('button').forEach(b => { b.disabled = false; });
        seriesCanAnswer = true;
      }, 800);
    }
  }

  function checkSeriesAnswer() {
    if (seriesType !== 'number') return;
    if (!seriesCanAnswer) return;
    const inp = document.getElementById('series-answer-input');
    const val = inp.value.trim();
    if (val === '') { inp.focus(); return; }
    const given = parseInt(val, 10);
    seriesCanAnswer = false;

    if (given === seriesAnswer) {
      score++;
      typeCorrect.series++;
      markDot('series-dots', seriesCurrentQ, 'done');
      document.getElementById('series-score-val').textContent = score;
      const earned = collectibles[collectIndex % collectibles.length]; collectIndex++;
      earnItem(earned);
      gentleFloat(earned, inp);
      const displayMsg = correctMessages[correctMsgIndex % correctMessages.length]();
      const spokenMsg  = correctPhrases[correctMsgIndex % correctPhrases.length](playerName);
      correctMsgIndex++;
      showFeedback('series-feedback', displayMsg, 'correct');
      speak(spokenMsg);
      checkLevelUp();
      setTimeout(() => {
        seriesCurrentQ++;
        if (seriesCurrentQ >= TOTAL_QUESTIONS) afterRound();
        else nextSeriesQuestion();
      }, 1600);
    } else {
      markDot('series-dots', seriesCurrentQ, 'wrong');
      const msg = wrongMessages[Math.floor(Math.random() * wrongMessages.length)](playerName);
      showFeedback('series-feedback', msg, 'wrong');
      inp.classList.add('shake');
      speak(`Try again, ${playerName}! Look at the pattern carefully!`);
      setTimeout(() => inp.classList.remove('shake'), 500);
      seriesCanAnswer = true;
      inp.value = ''; inp.focus();
    }
  }

  // ── LEVEL UP ──────────────────────────────────────────────────
  function checkLevelUp() {
    const cur = typeLevels[currentMode];
    if (cur >= getMaxLevels(currentMode)) return;
    if (typeCorrect[currentMode] > 0 && typeCorrect[currentMode] % CORRECT_PER_LEVEL === 0) {
      showLevelUpPrompt(cur + 1);
    }
  }

  function showLevelUpPrompt(nextLvl) {
    let msg = `You got ${CORRECT_PER_LEVEL} right! Want to try harder questions?`;
    if (currentMode === 'math') {
      const cfg = getMathLevelCfg(nextLvl);
      msg = `Numbers up to ${cfg.maxVal}${cfg.ops.includes('-') ? ' with subtraction' : ''}!`;
    }
    document.getElementById('levelup-num').textContent = nextLvl;
    document.getElementById('levelup-msg').textContent = msg;
    document.getElementById('levelup-overlay').classList.add('open');
    speak(`Wow ${playerName}! You got ${CORRECT_PER_LEVEL} right! Ready for level ${nextLvl}?`);
  }

  function confirmLevelUp() {
    const nextLvl = typeLevels[currentMode] + 1;
    typeLevels[currentMode] = nextLvl;
    document.getElementById('levelup-overlay').classList.remove('open');
    // Update the visible level badge for the active screen
    if (currentMode === 'math')   document.getElementById('level-val').textContent        = nextLvl;
    if (currentMode === 'abc')    document.getElementById('abc-level-val').textContent    = nextLvl;
    if (currentMode === 'hebrew') document.getElementById('heb-level-val').textContent    = nextLvl;
    if (currentMode === 'geo')    document.getElementById('geo-level-val').textContent    = nextLvl;
    if (currentMode === 'series') document.getElementById('series-level-val').textContent = nextLvl;
    speak(`Level ${nextLvl}! Amazing, ${playerName}!`);
  }

  function stayAtLevel() {
    document.getElementById('levelup-overlay').classList.remove('open');
    speak(`Okay! Keep it up, ${playerName}!`);
  }

  // ── GENTLE FLOAT ──────────────────────────────────────────────
  function gentleFloat(emoji, anchorEl) {
    const layer = document.getElementById('float-layer');
    const el = document.createElement('div');
    el.className = 'gentle-float';
    el.textContent = emoji;
    const rect = anchorEl.getBoundingClientRect();
    el.style.left = (rect.left + rect.width / 2 - 24) + 'px';
    el.style.top  = (rect.top - 10) + 'px';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1900);
  }

  // ── TREASURE BOX ─────────────────────────────────────────────
  function earnItem(emoji) {
    rewardBox.push(emoji);
    updateBoxBtn();
    if (rewardBox.length === BOX_UNLOCK_AT) {
      speak(`You have ${BOX_UNLOCK_AT} treasures! Open your box!`);
    }
  }

  function updateBoxBtn() {
    ['box-btn', 'abc-box-btn', 'heb-box-btn', 'geo-box-btn', 'series-box-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.querySelector('.box-count').textContent = rewardBox.length;
      const unlocked = rewardBox.length >= BOX_UNLOCK_AT;
      btn.className = 'box-btn ' + (unlocked ? 'unlocked' : 'locked');
      btn.disabled  = !unlocked;
    });
  }

  function openBox() {
    if (rewardBox.length < BOX_UNLOCK_AT) return;
    document.getElementById('box-grid-view').style.display = 'block';
    document.getElementById('box-show-view').style.display = 'none';
    document.getElementById('box-sub').textContent =
      `Tap an item to show it off! (${rewardBox.length} treasures)`;
    const grid = document.getElementById('box-items-grid');
    grid.innerHTML = '';
    rewardBox.forEach((em, i) => {
      const tile = document.createElement('div');
      tile.className = 'box-item-tile';
      tile.textContent = em;
      tile.style.animationDelay = (i * 0.05) + 's';
      tile.onclick = () => showBoxItem(i);
      grid.appendChild(tile);
    });
    document.getElementById('box-overlay').classList.add('open');
  }

  function showBoxItem(index) {
    const emoji = rewardBox[index];
    document.getElementById('box-grid-view').style.display = 'none';
    document.getElementById('box-show-view').style.display = 'block';
    const el = document.getElementById('box-shown-emoji');
    el.textContent = emoji;
    el.style.animation = 'none'; void el.offsetWidth;
    el.style.animation = 'bigBounce 0.65s ease-out';
    const sparkles = ['✨ 🌟 ✨','💫 ⭐ 💫','🌟 ✨ 🌟','⭐ 💛 ⭐'];
    document.getElementById('box-shown-sparkle').textContent =
      sparkles[Math.floor(Math.random() * sparkles.length)];
    speak(`Look at my beautiful ${emoji}!`);
  }

  function returnToGrid() {
    document.getElementById('box-show-view').style.display = 'none';
    document.getElementById('box-grid-view').style.display = 'block';
  }

  function closeBox() {
    document.getElementById('box-overlay').classList.remove('open');
    if (currentMode === 'math') document.getElementById('answer-input').focus();
  }

  // ── HINT MODAL ────────────────────────────────────────────────
  const objectSets = [
    { emoji:'🍎', name:'apples' },    { emoji:'⭐', name:'stars' },
    { emoji:'🐶', name:'dogs' },      { emoji:'🦋', name:'butterflies' },
    { emoji:'🍭', name:'lollipops' }, { emoji:'🚀', name:'rockets' },
    { emoji:'🐸', name:'frogs' },     { emoji:'🌸', name:'flowers' },
    { emoji:'🍕', name:'pizzas' },    { emoji:'🐱', name:'cats' },
    { emoji:'🎈', name:'balloons' },  { emoji:'🦄', name:'unicorns' },
  ];

  function openHint() {
    const obj = objectSets[hintObjectIndex % objectSets.length];
    const em  = obj.emoji;
    document.getElementById('hint-title').textContent = `Let me show you with ${obj.name}! 🔍`;
    let html = '';
    let spokenHint = '';
    if (currentOp === '+') {
      html = `
        <div class="hint-label">We have ${currentA} ${obj.name}:</div>
        <div class="obj-group">${rep(em, currentA)}</div>
        <div class="hint-op">+</div>
        <div class="hint-label">We add ${currentB} more:</div>
        <div class="obj-group">${rep(em, currentB)}</div>
        <div class="hint-equals">= ?</div>
        <div class="hint-label">Count them all!</div>
        <div class="obj-group hint-result-group">${repDelay(em, answer)}</div>
        <div class="hint-answer">${currentA} + ${currentB} = ${answer} ${em}</div>`;
      spokenHint = `We have ${currentA} ${obj.name}. We add ${currentB} more. That makes ${answer}!`;
    } else if (currentOp === '-') {
      let crossed = '';
      for (let i = 0; i < currentA; i++)
        crossed += `<span class="obj-item${i < answer ? '' : ' crossed'}">${em}</span>`;
      html = `
        <div class="hint-label">We start with ${currentA} ${obj.name}:</div>
        <div class="obj-group">${rep(em, currentA)}</div>
        <div class="hint-op">−</div>
        <div class="hint-label">We take away ${currentB}:</div>
        <div class="obj-group">${crossed}</div>
        <div class="hint-equals">= ?</div>
        <div class="hint-label">Count what's left!</div>
        <div class="obj-group hint-result-group">${repDelay(em, answer)}</div>
        <div class="hint-answer">${currentA} − ${currentB} = ${answer} ${em}</div>`;
      spokenHint = `We start with ${currentA} ${obj.name}. We take away ${currentB}. ${answer} left!`;
    } else {
      // Multiplication
      if (answer <= 30) {
        let rows = '';
        for (let g = 0; g < currentA; g++)
          rows += `<div class="obj-group" style="justify-content:center;margin-bottom:2px">${rep(em, currentB)}</div>`;
        html = `
          <div class="hint-label">${currentA} groups of ${currentB} ${obj.name}:</div>
          ${rows}
          <div class="hint-op">×</div>
          <div class="hint-label">Count them all!</div>
          <div class="obj-group hint-result-group">${repDelay(em, answer)}</div>
          <div class="hint-answer">${currentA} × ${currentB} = ${answer} ${em}</div>`;
      } else {
        html = `
          <div class="hint-label">${currentA} groups of ${currentB} ${obj.name}:</div>
          <div class="hint-op">${currentA} × ${currentB}</div>
          <div class="hint-equals">= ?</div>
          <div class="hint-answer">${currentA} × ${currentB} = ${answer} ${em}</div>`;
      }
      spokenHint = `Think of ${currentA} groups of ${currentB}. That makes ${answer}!`;
    }
    document.getElementById('hint-content').innerHTML = html;
    document.getElementById('hint-overlay').classList.add('open');
    speak(spokenHint);
  }

  function rep(em, n) {
    return Array.from({length:n}, () => `<span class="obj-item">${em}</span>`).join('');
  }
  function repDelay(em, n) {
    return Array.from({length:n}, (_,i) =>
      `<span class="obj-item" style="animation-delay:${i*0.07}s">${em}</span>`).join('');
  }

  function closeHint() {
    document.getElementById('hint-overlay').classList.remove('open');
    if (currentMode === 'math') document.getElementById('answer-input').focus();
  }

  // ── END SCREEN ────────────────────────────────────────────────
  function showRealEnd() {
    hideAll();
    document.getElementById('end-screen').style.display = 'block';
    document.getElementById('final-score').textContent = `${score} / ${TOTAL_QUESTIONS} ⭐`;

    let title, msg, speech;
    const isLetters = currentMode === 'abc' || currentMode === 'hebrew';
    const isShapes  = currentMode === 'geo';
    const isSeries  = currentMode === 'series';
    if (score === TOTAL_QUESTIONS) {
      title  = `PERFECT, ${playerName}! 🏆`;
      msg    = isLetters ? `You know every letter! Alphabet superstar! 🌟`
             : isShapes  ? `You know every shape! Geometry superstar! 🔷`
             : isSeries  ? `You found every missing number! Series superstar! 🔢`
                         : `You got every single one right! Math superstar! 🌟`;
      speech = `Perfect score, ${playerName}! You are a superstar!`;
    } else if (score >= 7) {
      title  = `Great job, ${playerName}! 🥳`;
      msg    = `You did so well! A little more practice and you'll be perfect! 💪`;
      speech = `Great job, ${playerName}! You did so well!`;
    } else if (score >= 4) {
      title  = `Nice work, ${playerName}! 🎉`;
      msg    = `Every time you play you get better! 🌈`;
      speech = `Nice work, ${playerName}! Every time you play you get better!`;
    } else {
      title  = `Keep going, ${playerName}! 💛`;
      msg    = `Practice makes perfect! You're learning fast! 🚀`;
      speech = `Keep going, ${playerName}! Practice makes perfect!`;
    }
    document.getElementById('end-title').textContent = title;
    document.getElementById('end-msg').textContent   = msg;
    document.getElementById('end-box-note').textContent =
      rewardBox.length > 0
        ? `You collected ${rewardBox.length} treasure${rewardBox.length > 1 ? 's' : ''}! 📦`
        : '';

    const floatSet = rewardBox.length > 0 ? rewardBox : ['⭐','🌟','✨'];
    [0, 350, 700].forEach((delay, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'gentle-float';
        el.textContent = floatSet[i % floatSet.length];
        el.style.left = (25 + i * 22) + '%';
        el.style.top  = '60%';
        document.getElementById('float-layer').appendChild(el);
        setTimeout(() => el.remove(), 1900);
      }, delay);
    });

    // Save session + updated totalCorrect to server (fire-and-forget)
    fetch(`/api/users/${encodeURIComponent(playerName)}/sessions`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ mode: currentMode, score, total: TOTAL_QUESTIONS }),
    }).catch(e => console.error('Could not save session:', e));

    const totalCorrect = Object.values(typeCorrect).reduce((a, b) => a + b, 0);
    fetch(`/api/users/${encodeURIComponent(playerName)}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ totalCorrect }),
    }).catch(e => console.error('Could not update progress:', e));

    setTimeout(() => speak(speech), 400);
  }

  function restartGame() {
    roundsCurrentType = 0;
    if (currentMode === 'math') startMathGame();
    else if (currentMode === 'abc') startAbcGame();
    else if (currentMode === 'hebrew') startHebrewGame();
    else if (currentMode === 'series') startSeriesGame();
    else startGeoGame();
  }

  // ── KEYBOARD ──────────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    // Parking game swallows arrow keys
    if (document.getElementById('parking-screen').style.display !== 'none') {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        parkKeys[e.key] = true;
        e.preventDefault();
      }
      return;
    }
    // Maze game swallows arrow keys
    if (document.getElementById('maze-screen').style.display !== 'none') {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        mazeKeys[e.key] = true;
        e.preventDefault();
      }
      return;
    }
    if (e.key === 'Escape') {
      closeHint(); closeBox();
      document.getElementById('break-overlay').classList.remove('open');
      document.getElementById('switch-overlay').classList.remove('open');
      return;
    }
    if (e.key === 'Enter') {
      if (document.getElementById('hint-overlay').classList.contains('open')) { closeHint(); return; }
      if (document.getElementById('box-overlay').classList.contains('open'))  { closeBox();  return; }
      const ns = document.getElementById('name-screen');
      if (ns.style.display !== 'none') { submitName(); return; }
      const as = document.getElementById('age-screen');
      if (as.style.display !== 'none') { submitAge(); return; }
      if (currentMode === 'math' &&
          document.getElementById('question-screen').style.display !== 'none') { checkAnswer(); }
    }
  });
  document.addEventListener('keyup', e => { parkKeys[e.key] = false; mazeKeys[e.key] = false; });

  document.getElementById('hint-overlay').addEventListener('click', function(e) { if (e.target===this) closeHint(); });
  document.getElementById('box-overlay').addEventListener('click',  function(e) { if (e.target===this) closeBox();  });
  document.getElementById('break-overlay').addEventListener('click', function(e) { if (e.target===this) document.getElementById('break-overlay').classList.remove('open'); });
  document.getElementById('switch-overlay').addEventListener('click', function(e) { if (e.target===this) document.getElementById('switch-overlay').classList.remove('open'); });

  // ── AFTER-ROUND FLOW ──────────────────────────────────────────
  function afterRound() {
    roundsCurrentType++;
    if (roundsCurrentType >= 3) {
      roundsCurrentType = 0;
      setTimeout(showSwitchSuggestion, 700);
    } else {
      setTimeout(showBreakPrompt, 700);
    }
  }

  // ── BREAK PROMPT ──────────────────────────────────────────────
  let nextBreakGame = -1;  // 0-3 = parking scenarios, 4 = maze, 5 = memory

  function showBreakPrompt() {
    nextBreakGame = Math.floor(Math.random() * 6);
    // keep parking scenario slot consistent
    if (nextBreakGame < 4) nextParkScenario = nextBreakGame;
    const gameLabels = ['Parking 🚗', 'Sailing ⛵', 'Basketball 🏀', 'Spaceship 🚀', 'Maze 🌀', 'Memory 🎴'];
    const gameSpeech = ['a parking game', 'a sailing game', 'basketball', 'a spaceship game', 'a maze', 'a memory game'];
    document.getElementById('break-game-btn').textContent = `Yes! ${gameLabels[nextBreakGame]}!`;
    document.getElementById('break-title').textContent =
      `Great job, ${playerName}! Round done! 🎉`;
    document.getElementById('break-score').textContent =
      `You scored ${score} / ${TOTAL_QUESTIONS} ⭐  ·  Want a little break?`;
    document.getElementById('break-overlay').classList.add('open');
    speak(`Great job ${playerName}! Round done! Do you want to play ${gameSpeech[nextBreakGame]}, or keep going?`);
  }

  function _resumeAfterBreak() {
    if (currentMode === 'math') startMathGame();
    else if (currentMode === 'abc') startAbcGame();
    else if (currentMode === 'hebrew') startHebrewGame();
    else if (currentMode === 'series') startSeriesGame();
    else startGeoGame();
  }

  function takeBreak() {
    document.getElementById('break-overlay').classList.remove('open');
    if (nextBreakGame === 4) {
      startMazeGame(_resumeAfterBreak);
    } else if (nextBreakGame === 5) {
      startMemoryGame(_resumeAfterBreak);
    } else {
      startParkingGame(_resumeAfterBreak);
    }
  }

  function skipBreak() {
    document.getElementById('break-overlay').classList.remove('open');
    if (currentMode === 'math') startMathGame();
    else if (currentMode === 'abc') startAbcGame();
    else if (currentMode === 'hebrew') startHebrewGame();
    else if (currentMode === 'series') startSeriesGame();
    else startGeoGame();
  }

  function stopPlaying() {
    document.getElementById('break-overlay').classList.remove('open');
    document.getElementById('switch-overlay').classList.remove('open');
    showRealEnd();
  }

  // ── SWITCH SUGGESTION ─────────────────────────────────────────
  function showSwitchSuggestion() {
    const cycleNext = { math: 'abc', abc: 'hebrew', hebrew: 'geo', geo: 'series', series: 'math' };
    const nextMode  = cycleNext[currentMode] || 'math';
    const nextLabel  = { math: 'Math 🔢', abc: 'ABC 🔤', hebrew: 'עברית 🔡', geo: 'Shapes 🔷', series: 'Series 🔢' }[nextMode];
    const nextSpeech = { math: 'some math', abc: 'the alphabet', hebrew: 'Hebrew', geo: 'shapes', series: 'number series' }[nextMode];
    document.getElementById('switch-title').textContent = `Wow, ${playerName}! Time for something new! 🌟`;
    document.getElementById('switch-sub').textContent   = `Want to try ${nextLabel}?`;
    document.getElementById('switch-yes-btn').textContent = `Yes! ${nextLabel}!`;
    document.getElementById('switch-overlay').classList.add('open');
    speak(`Wow ${playerName}! Want to try ${nextSpeech} now?`);
  }

  function doSwitch() {
    document.getElementById('switch-overlay').classList.remove('open');
    roundsCurrentType = 0;
    const cycleNext = { math: 'abc', abc: 'hebrew', hebrew: 'geo', geo: 'series', series: 'math' };
    const next = cycleNext[currentMode] || 'math';
    if (next === 'math') startMathGame();
    else if (next === 'abc') startAbcGame();
    else if (next === 'hebrew') startHebrewGame();
    else if (next === 'series') startSeriesGame();
    else startGeoGame();
  }

  function skipSwitch() {
    document.getElementById('switch-overlay').classList.remove('open');
    showBreakPrompt();
  }

  // ── PARKING MINI-GAME ─────────────────────────────────────────
  const PARK_W = 380, PARK_H = 270;
  let parkVehicle  = { x: 0, y: 0, w: 44, h: 44, speed: 3.2 };
  let parkTarget   = { x: 0, y: 0, w: 62, h: 62 };
  let parkObs      = [];
  let parkKeys     = {};
  let parkScenario = 0;   // 0 = car+house  |  1 = ship+bay  |  2 = basketball+hoop  |  3 = rocket+moon
  let parkWon      = false;
  let parkReturnFn = null;
  let parkAnimId   = null;
  let parkWinTimer = 0;   // frames vehicle centre stays inside target

  function startParkingGame(returnFn) {
    parkReturnFn = returnFn;
    parkWon      = false;
    parkWinTimer = 0;
    parkScenario     = nextParkScenario >= 0 ? nextParkScenario : Math.floor(Math.random() * 4);
    nextParkScenario = -1;
    parkKeys         = {};

    if (parkScenario === 0) {
      // Car parking near house
      parkVehicle.x = PARK_W / 2 - parkVehicle.w / 2;
      parkVehicle.y = PARK_H - parkVehicle.h - 8;
      parkTarget.x = PARK_W / 2 - 31; parkTarget.y = 50; parkTarget.w = 62; parkTarget.h = 62;
      parkObs = [
        { x: PARK_W / 2 - 110, y: 128, w: 40, h: 40, em: '🚧' },
        { x: PARK_W / 2 +  70, y: 128, w: 40, h: 40, em: '🚧' },
        { x: 50,                y: 185, w: 40, h: 40, em: '🌳' },
        { x: PARK_W - 90,       y: 185, w: 40, h: 40, em: '🌳' },
        { x: PARK_W / 2 - 20,  y: 175, w: 40, h: 40, em: '🚗' },
      ];
    } else if (parkScenario === 1) {
      // Ship sailing into bay
      parkVehicle.x = PARK_W / 2 - parkVehicle.w / 2;
      parkVehicle.y = PARK_H - parkVehicle.h - 8;
      parkTarget.x = PARK_W / 2 - 31; parkTarget.y = 22; parkTarget.w = 62; parkTarget.h = 62;
      parkObs = [
        { x: 42,               y: 85,  w: 40, h: 40, em: '🪨' },
        { x: PARK_W - 82,      y: 85,  w: 40, h: 40, em: '🪨' },
        { x: PARK_W / 2 - 20, y: 145, w: 40, h: 40, em: '🪨' },
        { x: 80,               y: 190, w: 40, h: 40, em: '🚢' },
        { x: PARK_W - 120,     y: 195, w: 40, h: 40, em: '🪸' },
      ];
    } else if (parkScenario === 2) {
      // Basketball — shoot into the hoop (smaller target = harder!)
      parkVehicle.x = PARK_W / 2 - parkVehicle.w / 2;
      parkVehicle.y = PARK_H - parkVehicle.h - 8;
      parkTarget.x = PARK_W / 2 - 25; parkTarget.y = 32; parkTarget.w = 50; parkTarget.h = 44;
      parkObs = [
        { x: PARK_W / 2 - 130, y: 100, w: 40, h: 40, em: '🧍' },
        { x: PARK_W / 2 +  90, y: 100, w: 40, h: 40, em: '🧍' },
        { x: PARK_W / 2 - 20,  y: 162, w: 40, h: 40, em: '🧍' },
        { x: 60,                y: 168, w: 40, h: 40, em: '🧍' },
        { x: PARK_W - 100,      y: 168, w: 40, h: 40, em: '🧍' },
      ];
    } else {
      // Spaceship — fly to the moon
      parkVehicle.x = PARK_W / 2 - parkVehicle.w / 2;
      parkVehicle.y = PARK_H - parkVehicle.h - 8;
      parkTarget.x = PARK_W / 2 - 31; parkTarget.y = 18; parkTarget.w = 62; parkTarget.h = 62;
      parkObs = [
        { x: 50,               y: 95,  w: 40, h: 40, em: '☄️' },
        { x: PARK_W - 90,      y: 80,  w: 40, h: 40, em: '☄️' },
        { x: PARK_W / 2 - 20, y: 148, w: 40, h: 40, em: '🪐' },
        { x: 75,               y: 188, w: 40, h: 40, em: '☄️' },
        { x: PARK_W - 115,     y: 193, w: 40, h: 40, em: '⭐' },
      ];
    }

    hideAll();
    document.getElementById('parking-screen').style.display = 'block';
    const titles = [
      '🚗 Park the car near the 🏠 house!',
      '⛵ Sail the ship into the bay!',
      '🏀 Shoot the ball into the hoop!',
      '🚀 Fly the spaceship to the 🌕 Moon!',
    ];
    document.getElementById('parking-title').textContent = titles[parkScenario];

    const pc = document.getElementById('parking-canvas');
    pc.width  = PARK_W;
    pc.height = PARK_H;

    const speeches = [
      `Use the arrow keys to park the car near the house! Watch out for the obstacles!`,
      `Use the arrow keys to sail the ship into the bay! Watch out for the rocks!`,
      `Use the arrow keys to shoot the basketball into the hoop! Get past the defenders!`,
      `Use the arrow keys to fly the spaceship to the moon! Dodge the asteroids!`,
    ];
    speak(speeches[parkScenario]);

    if (parkAnimId) cancelAnimationFrame(parkAnimId);
    parkAnimId = requestAnimationFrame(parkLoop);
  }

  function parkLoop() {
    if (parkWon) return;
    const v = parkVehicle;
    let nx = v.x, ny = v.y;

    if (parkKeys['ArrowUp']    || parkKeys['w']) ny -= v.speed;
    if (parkKeys['ArrowDown']  || parkKeys['s']) ny += v.speed;
    if (parkKeys['ArrowLeft']  || parkKeys['a']) nx -= v.speed;
    if (parkKeys['ArrowRight'] || parkKeys['d']) nx += v.speed;

    nx = Math.max(4, Math.min(PARK_W - v.w - 4, nx));
    ny = Math.max(4, Math.min(PARK_H - v.h - 4, ny));

    // Axis-separated collision for smooth sliding along obstacles
    let bX = false, bY = false;
    for (const o of parkObs) {
      if (rectsOverlap(nx, v.y, v.w, v.h, o.x, o.y, o.w, o.h)) bX = true;
      if (rectsOverlap(v.x, ny, v.w, v.h, o.x, o.y, o.w, o.h)) bY = true;
    }
    if (!bX) v.x = nx;
    if (!bY) v.y = ny;

    drawParking();

    // Win: centre of vehicle stays inside target for ~0.35 s (20 frames)
    const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    if (cx > parkTarget.x && cx < parkTarget.x + parkTarget.w &&
        cy > parkTarget.y && cy < parkTarget.y + parkTarget.h) {
      if (++parkWinTimer >= 20) { parkWon = true; onParkingWin(); return; }
    } else {
      parkWinTimer = 0;
    }

    parkAnimId = requestAnimationFrame(parkLoop);
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function drawParking() {
    const canvas = document.getElementById('parking-canvas');
    const ctx    = canvas.getContext('2d');

    // ── Background
    if (parkScenario === 0) {
      ctx.fillStyle = '#6b7280'; ctx.fillRect(0, 0, PARK_W, PARK_H);
      ctx.fillStyle = '#9ca3af'; ctx.fillRect(0, 0, PARK_W, 115);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.setLineDash([16, 12]);
      ctx.beginPath(); ctx.moveTo(PARK_W / 2, 115); ctx.lineTo(PARK_W / 2, PARK_H);
      ctx.stroke(); ctx.setLineDash([]);
    } else if (parkScenario === 1) {
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(0, 0, PARK_W, PARK_H);
      ctx.fillStyle = '#c8a46c'; ctx.fillRect(0, 0, PARK_W, 22);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.setLineDash([]);
      for (let wy = 55; wy < PARK_H; wy += 38) {
        ctx.beginPath();
        for (let wx = 0; wx < PARK_W; wx += 32) ctx.arc(wx + 16, wy, 11, Math.PI, 0, false);
        ctx.stroke();
      }
    } else if (parkScenario === 2) {
      // Basketball court — hardwood floor
      ctx.fillStyle = '#c8752a'; ctx.fillRect(0, 0, PARK_W, PARK_H);
      // Wood grain
      ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 1; ctx.setLineDash([]);
      for (let gx = 0; gx < PARK_W; gx += 18) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, PARK_H); ctx.stroke();
      }
      // Court lines
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, PARK_W - 28, PARK_H - 28);   // boundary
      ctx.strokeRect(PARK_W / 2 - 44, 0, 88, 108);         // key / lane
      ctx.beginPath(); ctx.arc(PARK_W / 2, 108, 44, 0, Math.PI, false); ctx.stroke(); // free-throw arc
      ctx.beginPath(); ctx.arc(PARK_W / 2, PARK_H / 2, 42, 0, Math.PI * 2); ctx.stroke(); // centre circle
    } else {
      // Space
      ctx.fillStyle = '#07071a'; ctx.fillRect(0, 0, PARK_W, PARK_H);
      // Static stars
      ctx.fillStyle = '#ffffff';
      [
        [30,20,2],[80,45,1.5],[140,15,1],[200,35,2],[260,18,1.5],[320,50,1],[370,25,2],
        [15,80,1],[55,110,2],[115,95,1.5],[175,70,1],[235,100,2],[295,85,1],[355,115,1.5],
        [40,150,1.5],[100,165,1],[160,140,2],[220,175,1],[280,155,1.5],[340,170,1],
        [20,210,1],[75,230,2],[135,215,1.5],[195,240,1],[255,220,2],[315,245,1],[365,205,1.5],
      ].forEach(([sx, sy, r]) => {
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      });
    }

    // ── Target zone
    const t = parkTarget;
    ctx.fillStyle = 'rgba(6,214,160,0.18)'; ctx.fillRect(t.x, t.y, t.w, t.h);
    ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
    ctx.strokeRect(t.x, t.y, t.w, t.h); ctx.setLineDash([]);
    ctx.font = 'bold 22px Arial'; ctx.fillStyle = '#06d6a0'; ctx.textAlign = 'center';
    ctx.fillText(['P','⚓','🎯','🌕'][parkScenario], t.x + t.w / 2, t.y + t.h / 2 + 8);

    // ── Landmark
    ctx.textAlign = 'center';
    if (parkScenario === 0) {
      ctx.font = '36px serif';
      ctx.fillText('🏠', PARK_W / 2, 42);
    } else if (parkScenario === 2) {
      // Backboard
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillRect(PARK_W / 2 - 36, 2, 72, 24);
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 2; ctx.setLineDash([]);
      ctx.strokeRect(PARK_W / 2 - 14, 5, 28, 16);
      // Rim
      ctx.strokeStyle = '#ff6b00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(PARK_W / 2, 30, 20, 0, Math.PI * 2); ctx.stroke();
      // Net
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
      for (let n = -16; n <= 16; n += 8) {
        ctx.beginPath();
        ctx.moveTo(PARK_W / 2 + n, 30);
        ctx.lineTo(PARK_W / 2 + n * 0.55, 54);
        ctx.stroke();
      }
    } else if (parkScenario === 3) {
      // Moon
      ctx.beginPath(); ctx.arc(PARK_W / 2, 18, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#fde68a'; ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5; ctx.stroke();
      // Craters
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      [[PARK_W/2-5,13,4],[PARK_W/2+7,22,3],[PARK_W/2-2,25,2]].forEach(([cx,cy,r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
    }

    // ── Obstacles
    ctx.font = '36px serif';
    for (const o of parkObs) {
      ctx.textAlign = 'center';
      ctx.fillText(o.em, o.x + o.w / 2, o.y + o.h / 2 + 10);
    }

    // ── Vehicle (highlight green when in zone)
    const cx = parkVehicle.x + parkVehicle.w / 2, cy = parkVehicle.y + parkVehicle.h / 2;
    const inZone = cx > t.x && cx < t.x + t.w && cy > t.y && cy < t.y + t.h;
    if (inZone) {
      ctx.fillStyle = 'rgba(6,214,160,0.25)';
      ctx.beginPath(); ctx.arc(cx, cy, parkVehicle.w / 2 + 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = '40px serif'; ctx.textAlign = 'center';
    ctx.fillText(
      ['🚗','⛵','🏀','🚀'][parkScenario],
      parkVehicle.x + parkVehicle.w / 2,
      parkVehicle.y + parkVehicle.h / 2 + 12
    );
  }

  function onParkingWin() {
    const canvas = document.getElementById('parking-canvas');
    const ctx    = canvas.getContext('2d');
    drawParking();
    ctx.fillStyle = 'rgba(6,214,160,0.38)'; ctx.fillRect(0, 0, PARK_W, PARK_H);
    ctx.font = 'bold 28px Comic Sans MS, cursive';
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 6;
    const winTitles   = ['🎉 Perfect Parking! 🎉', '🎉 Perfect Sailing! 🎉', '🏀 Slam Dunk! 🏀', '🚀 You reached the Moon! 🌕'];
    const winSpeeches = [
      `Amazing parking, ${playerName}! You did it! Now back to learning!`,
      `Amazing sailing, ${playerName}! You made it! Now back to learning!`,
      `Slam dunk, ${playerName}! What a shot! Now back to learning!`,
      `You reached the Moon, ${playerName}! Incredible! Now back to learning!`,
    ];
    ctx.fillText(winTitles[parkScenario], PARK_W / 2, PARK_H / 2 - 8);
    ctx.font = '20px Comic Sans MS, cursive';
    ctx.fillText(`Amazing, ${playerName}! 🌟`, PARK_W / 2, PARK_H / 2 + 26);
    ctx.shadowBlur = 0;

    speak(winSpeeches[parkScenario]);

    const floats = ['🎉', '⭐', '🌟'];
    floats.forEach((em, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'gentle-float'; el.textContent = em;
        el.style.left = (20 + i * 28) + '%'; el.style.top = '52%';
        document.getElementById('float-layer').appendChild(el);
        setTimeout(() => el.remove(), 1900);
      }, i * 180);
    });

    setTimeout(() => {
      document.getElementById('parking-screen').style.display = 'none';
      if (parkReturnFn) parkReturnFn();
    }, 2800);
  }

  // Touch / pointer support for on-screen arrow buttons
  document.querySelectorAll('.park-arrow').forEach(btn => {
    const key = btn.dataset.key;
    btn.addEventListener('pointerdown', e => { e.preventDefault(); parkKeys[key] = true; });
    btn.addEventListener('pointerup',   e => { parkKeys[key] = false; });
    btn.addEventListener('pointerleave',e => { parkKeys[key] = false; });
  });

  // ── MAZE MINI-GAME ────────────────────────────────────────────
  const MAZE_COLS = 7, MAZE_ROWS = 7;
  const MAZE_CELL = 52;
  const MAZE_W = MAZE_COLS * MAZE_CELL, MAZE_H = MAZE_ROWS * MAZE_CELL;

  let mazeGrid     = [];
  let mazePlayer   = { r: 0, c: 0 };
  const mazeGoal   = { r: MAZE_ROWS - 1, c: MAZE_COLS - 1 };
  let mazeKeys     = {};
  let mazeWon      = false;
  let mazeAnimId   = null;
  let mazeReturnFn = null;
  let mazeMoveTimer = 0;

  // [bg, wallColor, playerEmoji, goalEmoji, titleText, speechText]
  const mazeThemes = [
    ['#d4f7d4','#2d6a2d','🐭','🧀','🐭 Help the mouse find the cheese!','Help the mouse find the cheese! Use the arrows to move.'],
    ['#dbeafe','#1e3a8a','🐸','🌸','🐸 Help the frog reach the flower!','Help the frog reach the flower! Use the arrows to move.'],
    ['#fef3c7','#92400e','🐝','🌻','🐝 Guide the bee to the sunflower!','Guide the bee to the sunflower! Use the arrows to move.'],
    ['#f3e8ff','#6b21a8','🦄','🌈','🦄 Lead the unicorn to the rainbow!','Lead the unicorn to the rainbow! Use the arrows to move.'],
  ];
  let mazeTheme = 0;

  function generateMaze() {
    mazeGrid = [];
    for (let r = 0; r < MAZE_ROWS; r++) {
      mazeGrid[r] = [];
      for (let c = 0; c < MAZE_COLS; c++) {
        mazeGrid[r][c] = { walls: { N: true, S: true, E: true, W: true }, visited: false };
      }
    }
    const opp = { N: 'S', S: 'N', E: 'W', W: 'E' };
    const dirs = [['N',-1,0],['S',1,0],['E',0,1],['W',0,-1]];
    function carve(r, c) {
      mazeGrid[r][c].visited = true;
      for (const [dir, dr, dc] of [...dirs].sort(() => Math.random() - 0.5)) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= MAZE_ROWS || nc < 0 || nc >= MAZE_COLS) continue;
        if (mazeGrid[nr][nc].visited) continue;
        mazeGrid[r][c].walls[dir] = false;
        mazeGrid[nr][nc].walls[opp[dir]] = false;
        carve(nr, nc);
      }
    }
    carve(0, 0);
  }

  function startMazeGame(returnFn) {
    mazeReturnFn  = returnFn;
    mazeWon       = false;
    mazePlayer    = { r: 0, c: 0 };
    mazeKeys      = {};
    mazeMoveTimer = 0;
    mazeTheme     = Math.floor(Math.random() * mazeThemes.length);
    generateMaze();

    hideAll();
    document.getElementById('maze-screen').style.display = 'block';
    document.getElementById('maze-title').textContent = mazeThemes[mazeTheme][4];

    const mc  = document.getElementById('maze-canvas');
    mc.width  = MAZE_W;
    mc.height = MAZE_H;

    speak(mazeThemes[mazeTheme][5]);
    if (mazeAnimId) cancelAnimationFrame(mazeAnimId);
    mazeAnimId = requestAnimationFrame(mazeLoop);
  }

  function mazeLoop() {
    if (mazeWon) return;
    mazeMoveTimer++;
    if (mazeMoveTimer >= 10) {
      mazeMoveTimer = 0;
      const w = mazeGrid[mazePlayer.r][mazePlayer.c].walls;
      if      ((mazeKeys['ArrowUp']    || mazeKeys['w']) && !w.N) mazePlayer.r--;
      else if ((mazeKeys['ArrowDown']  || mazeKeys['s']) && !w.S) mazePlayer.r++;
      else if ((mazeKeys['ArrowLeft']  || mazeKeys['a']) && !w.W) mazePlayer.c--;
      else if ((mazeKeys['ArrowRight'] || mazeKeys['d']) && !w.E) mazePlayer.c++;
    }
    drawMaze();
    if (mazePlayer.r === mazeGoal.r && mazePlayer.c === mazeGoal.c) {
      mazeWon = true; onMazeWin(); return;
    }
    mazeAnimId = requestAnimationFrame(mazeLoop);
  }

  function drawMaze() {
    const canvas = document.getElementById('maze-canvas');
    const ctx    = canvas.getContext('2d');
    const [bg, wallColor, playerEmoji, goalEmoji] = mazeThemes[mazeTheme];

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, MAZE_W, MAZE_H);

    // Goal highlight + emoji
    ctx.fillStyle = 'rgba(6,214,160,0.28)';
    ctx.fillRect(mazeGoal.c * MAZE_CELL, mazeGoal.r * MAZE_CELL, MAZE_CELL, MAZE_CELL);
    ctx.font = `${MAZE_CELL - 10}px serif`; ctx.textAlign = 'center';
    ctx.fillText(goalEmoji,
      mazeGoal.c * MAZE_CELL + MAZE_CELL / 2,
      mazeGoal.r * MAZE_CELL + MAZE_CELL - 8);

    // Walls
    ctx.strokeStyle = wallColor; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let r = 0; r < MAZE_ROWS; r++) {
      for (let c = 0; c < MAZE_COLS; c++) {
        const x = c * MAZE_CELL, y = r * MAZE_CELL;
        const wl = mazeGrid[r][c].walls;
        ctx.beginPath();
        if (wl.N) { ctx.moveTo(x, y);             ctx.lineTo(x + MAZE_CELL, y); }
        if (wl.S) { ctx.moveTo(x, y + MAZE_CELL); ctx.lineTo(x + MAZE_CELL, y + MAZE_CELL); }
        if (wl.W) { ctx.moveTo(x, y);             ctx.lineTo(x, y + MAZE_CELL); }
        if (wl.E) { ctx.moveTo(x + MAZE_CELL, y); ctx.lineTo(x + MAZE_CELL, y + MAZE_CELL); }
        ctx.stroke();
      }
    }

    // Player
    ctx.font = `${MAZE_CELL - 8}px serif`; ctx.textAlign = 'center';
    ctx.fillText(playerEmoji,
      mazePlayer.c * MAZE_CELL + MAZE_CELL / 2,
      mazePlayer.r * MAZE_CELL + MAZE_CELL - 8);
  }

  function onMazeWin() {
    const canvas = document.getElementById('maze-canvas');
    const ctx    = canvas.getContext('2d');
    drawMaze();
    ctx.fillStyle = 'rgba(6,214,160,0.4)'; ctx.fillRect(0, 0, MAZE_W, MAZE_H);
    ctx.font = 'bold 26px Comic Sans MS, cursive';
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 6;
    ctx.fillText('🎉 You found it! 🎉', MAZE_W / 2, MAZE_H / 2 - 10);
    ctx.font = '18px Comic Sans MS, cursive';
    ctx.fillText(`Amazing, ${playerName}! 🌟`, MAZE_W / 2, MAZE_H / 2 + 22);
    ctx.shadowBlur = 0;
    speak(`Amazing ${playerName}! You solved the maze! Now back to learning!`);
    ['🎉','⭐','🌟'].forEach((em, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'gentle-float'; el.textContent = em;
        el.style.left = (20 + i * 28) + '%'; el.style.top = '52%';
        document.getElementById('float-layer').appendChild(el);
        setTimeout(() => el.remove(), 1900);
      }, i * 180);
    });
    setTimeout(() => {
      document.getElementById('maze-screen').style.display = 'none';
      if (mazeReturnFn) mazeReturnFn();
    }, 2800);
  }

  document.querySelectorAll('.maze-arrow').forEach(btn => {
    const key = btn.dataset.key;
    btn.addEventListener('pointerdown', e => { e.preventDefault(); mazeKeys[key] = true; });
    btn.addEventListener('pointerup',   e => { mazeKeys[key] = false; });
    btn.addEventListener('pointerleave',e => { mazeKeys[key] = false; });
  });

  // ── MEMORY MINI-GAME ──────────────────────────────────────────
  const MEMORY_SETS = [
    ['🐶','🐱','🐰','🦊','🐸','🦁','🐼','🐨'],
    ['🍎','🍌','🍓','🍇','🍕','🎂','🍦','🍩'],
    ['🚗','✈️','🚀','⛵','🚂','🚁','🏎️','🛸'],
    ['⭐','🌈','🌙','☀️','🌸','🌺','🌻','🍀'],
  ];
  let memCards    = [];
  let memFlipped  = [];
  let memMatches  = 0;
  let memLocked   = false;
  let memReturnFn = null;

  function startMemoryGame(returnFn) {
    memReturnFn = returnFn;
    memMatches  = 0;
    memLocked   = false;
    memFlipped  = [];

    const set   = MEMORY_SETS[Math.floor(Math.random() * MEMORY_SETS.length)];
    const pairs = [...set, ...set].sort(() => Math.random() - 0.5);

    const grid  = document.getElementById('memory-grid');
    grid.innerHTML = '';
    memCards = [];

    pairs.forEach((emoji, i) => {
      const card = { emoji, flipped: false, matched: false, el: null };
      const el   = document.createElement('div');
      el.className   = 'mem-card';
      el.textContent = '?';
      el.addEventListener('click', () => onMemCardClick(i));
      grid.appendChild(el);
      card.el = el;
      memCards.push(card);
    });

    document.getElementById('memory-status').textContent = '';
    hideAll();
    document.getElementById('memory-screen').style.display = 'block';
    document.getElementById('memory-title').textContent = '🎴 Find the matching pairs!';
    speak(`Find the matching pairs! Flip two cards and see if they match!`);
  }

  function onMemCardClick(i) {
    const card = memCards[i];
    if (memLocked || card.flipped || card.matched) return;
    card.flipped = true;
    card.el.classList.add('flipped');
    card.el.textContent = card.emoji;
    memFlipped.push(i);
    if (memFlipped.length < 2) return;

    const [a, b] = memFlipped;
    memFlipped = [];
    if (memCards[a].emoji === memCards[b].emoji) {
      memCards[a].matched = memCards[b].matched = true;
      memCards[a].el.classList.add('matched');
      memCards[b].el.classList.add('matched');
      memMatches++;
      document.getElementById('memory-status').textContent =
        `${memMatches} / ${memCards.length / 2} pairs found! ⭐`;
      if (memMatches === memCards.length / 2) setTimeout(onMemoryWin, 600);
    } else {
      memLocked = true;
      setTimeout(() => {
        memCards[a].flipped = memCards[b].flipped = false;
        memCards[a].el.classList.remove('flipped');
        memCards[b].el.classList.remove('flipped');
        memCards[a].el.textContent = memCards[b].el.textContent = '?';
        memLocked = false;
      }, 900);
    }
  }

  function onMemoryWin() {
    document.getElementById('memory-title').textContent = `🎉 You matched them all, ${playerName}! 🎉`;
    document.getElementById('memory-status').textContent = `Amazing job! 🌟`;
    speak(`Amazing ${playerName}! You matched all the pairs! Now back to learning!`);
    ['🎉','⭐','🌟'].forEach((em, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'gentle-float'; el.textContent = em;
        el.style.left = (20 + i * 28) + '%'; el.style.top = '52%';
        document.getElementById('float-layer').appendChild(el);
        setTimeout(() => el.remove(), 1900);
      }, i * 180);
    });
    setTimeout(() => {
      document.getElementById('memory-screen').style.display = 'none';
      if (memReturnFn) memReturnFn();
    }, 2800);
  }

// ── STARFIELD ────────────────────────────────────────────────
  (function() {
    const canvas = document.getElementById('stars-canvas');
    const ctx    = canvas.getContext('2d');
    let W, H, stars = [], shooters = [];

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function mkStar() {
      return {
        x:     Math.random() * W,
        y:     Math.random() * H,
        r:     Math.random() * 1.4 + 0.2,
        base:  Math.random() * 0.6 + 0.3,
        speed: Math.random() * 0.015 + 0.005,
        phase: Math.random() * Math.PI * 2,
        color: ['#ffffff','#cce0ff','#ffd6ff','#fffacd'][Math.floor(Math.random()*4)],
      };
    }

    function initStars() {
      stars = [];
      const N = Math.floor((W * H) / 3000);
      for (let i = 0; i < N; i++) stars.push(mkStar());
    }

    function mkShooter() {
      const angle = Math.PI / 6 + Math.random() * Math.PI / 6;
      return {
        x: Math.random() * W * 0.8,
        y: Math.random() * H * 0.3,
        vx: Math.cos(angle) * (6 + Math.random() * 5),
        vy: Math.sin(angle) * (6 + Math.random() * 5),
        len: 80 + Math.random() * 100,
        life: 1,
      };
    }

    function draw(ts) {
      ctx.clearRect(0, 0, W, H);

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0,   '#05050f');
      grad.addColorStop(0.5, '#0a0a2e');
      grad.addColorStop(1,   '#0d0520');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      [[W*0.2, H*0.3, 180, 'rgba(80,0,160,0.07)'],
       [W*0.75, H*0.6, 220, 'rgba(0,60,140,0.07)'],
       [W*0.5,  H*0.8, 150, 'rgba(120,0,80,0.05)']
      ].forEach(([nx,ny,nr,nc]) => {
        const ng = ctx.createRadialGradient(nx,ny,0,nx,ny,nr);
        ng.addColorStop(0, nc); ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng; ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI*2); ctx.fill();
      });

      const t = ts / 1000;
      stars.forEach(s => {
        const alpha = Math.max(0, Math.min(1,
          s.base + Math.sin(t * s.speed * 60 + s.phase) * 0.25));
        ctx.globalAlpha = alpha;
        ctx.fillStyle   = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      shooters = shooters.filter(s => s.life > 0);
      shooters.forEach(s => {
        s.x += s.vx; s.y += s.vy; s.life -= 0.025;
        const tx = s.x - s.vx * 10, ty = s.y - s.vy * 10;
        const sg = ctx.createLinearGradient(tx, ty, s.x, s.y);
        sg.addColorStop(0, 'transparent');
        sg.addColorStop(1, `rgba(255,255,255,${s.life * 0.9})`);
        ctx.beginPath();
        ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = sg; ctx.lineWidth = 1.5; ctx.stroke();
      });

      requestAnimationFrame(draw);
    }

    function scheduleStar() {
      shooters.push(mkShooter());
      setTimeout(scheduleStar, 3000 + Math.random() * 4000);
    }

    window.addEventListener('resize', () => { resize(); initStars(); });
    resize(); initStars(); scheduleStar();
    requestAnimationFrame(draw);
  })();
