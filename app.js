/* ===================== Vash.AI — Reading Engine ===================== */
/* Pure client-side logic. No external calls, no API keys, free forever. */

/* ---------- Navigation between landing page and app tools ---------- */
function goToApp(tool){
  const appSection = document.getElementById('app');
  if(appSection){ appSection.scrollIntoView({behavior:'smooth'}); }
  setTimeout(()=> setActiveTool(tool), 300);
}

function setActiveTool(tool){
  document.querySelectorAll('.app-panel').forEach(p=>p.classList.add('hidden'));
  const panel = document.getElementById('panel-'+tool);
  if(panel) panel.classList.remove('hidden');
  document.querySelectorAll('.app-tab').forEach(btn=>{
    if(btn.dataset.tool === tool){
      btn.classList.add('active');
      btn.classList.remove('text-on-surface-variant');
      btn.classList.add('text-on-surface');
    } else {
      btn.classList.remove('active');
      btn.classList.add('text-on-surface-variant');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {

  /* tab clicks */
  document.querySelectorAll('.app-tab').forEach(btn=>{
    btn.addEventListener('click', ()=> setActiveTool(btn.dataset.tool));
  });
  setActiveTool('astrology'); // default

  /* ============== ASTROLOGY ============== */
  const ZODIAC = [
    {sign:'Capricorn', symbol:'♑', start:[12,22], end:[1,19], element:'Earth', planet:'Saturn', traits:['disciplined','ambitious','patient','practical'], color:'slate'},
    {sign:'Aquarius', symbol:'♒', start:[1,20], end:[2,18], element:'Air', planet:'Uranus', traits:['independent','visionary','curious','unconventional'], color:'cyan'},
    {sign:'Pisces', symbol:'♓', start:[2,19], end:[3,20], element:'Water', planet:'Neptune', traits:['intuitive','compassionate','dreamy','adaptable'], color:'indigo'},
    {sign:'Aries', symbol:'♈', start:[3,21], end:[4,19], element:'Fire', planet:'Mars', traits:['bold','energetic','direct','competitive'], color:'red'},
    {sign:'Taurus', symbol:'♉', start:[4,20], end:[5,20], element:'Earth', planet:'Venus', traits:['steady','loyal','sensual','stubborn'], color:'green'},
    {sign:'Gemini', symbol:'♊', start:[5,21], end:[6,20], element:'Air', planet:'Mercury', traits:['curious','witty','adaptable','restless'], color:'yellow'},
    {sign:'Cancer', symbol:'♋', start:[6,21], end:[7,22], element:'Water', planet:'Moon', traits:['nurturing','intuitive','protective','sentimental'], color:'silver'},
    {sign:'Leo', symbol:'♌', start:[7,23], end:[8,22], element:'Fire', planet:'Sun', traits:['confident','generous','dramatic','warm'], color:'gold'},
    {sign:'Virgo', symbol:'♍', start:[8,23], end:[9,22], element:'Earth', planet:'Mercury', traits:['precise','analytical','helpful','modest'], color:'olive'},
    {sign:'Libra', symbol:'♎', start:[9,23], end:[10,22], element:'Air', planet:'Venus', traits:['diplomatic','fair-minded','social','indecisive'], color:'pink'},
    {sign:'Scorpio', symbol:'♏', start:[10,23], end:[11,21], element:'Water', planet:'Pluto', traits:['intense','magnetic','private','resilient'], color:'maroon'},
    {sign:'Sagittarius', symbol:'♐', start:[11,22], end:[12,21], element:'Fire', planet:'Jupiter', traits:['adventurous','optimistic','blunt','philosophical'], color:'purple'}
  ];

  const ELEMENT_BLURB = {
    Fire: "You move through life with momentum. Fire signs lead with instinct and act before doubt can settle in — your challenge is patience, your gift is courage.",
    Earth: "You're built on consistency. Earth signs value what can be touched, measured, and trusted — your challenge is flexibility, your gift is reliability.",
    Air: "You think in connections. Air signs live through ideas, conversation and movement — your challenge is follow-through, your gift is perspective.",
    Water: "You feel before you reason. Water signs sense what others miss — your challenge is boundaries, your gift is empathy."
  };

  function getZodiac(month, day){
    for(const z of ZODIAC){
      const [sm, sd] = z.start, [em, ed] = z.end;
      if(sm === em){
        if(month === sm && day >= sd && day <= ed) return z;
      } else {
        if((month === sm && day >= sd) || (month === em && day <= ed)) return z;
      }
    }
    return ZODIAC[0]; // capricorn wraps year-end, fallback
  }

  function ordinal(n){
    const s = ["th","st","nd","rd"], v = n % 100;
    return n + (s[(v-20)%10] || s[v] || s[0]);
  }

  document.getElementById('astroSubmit').addEventListener('click', () => {
    const name = document.getElementById('astroName').value.trim();
    const dateVal = document.getElementById('astroDate').value;
    const time = document.getElementById('astroTime').value;
    const place = document.getElementById('astroPlace').value.trim();
    const resultDiv = document.getElementById('astroResult');

    if(!dateVal){
      resultDiv.innerHTML = errorCard('Please enter your date of birth to continue.');
      return;
    }
    const d = new Date(dateVal + 'T00:00:00');
    const month = d.getMonth() + 1, day = d.getDate();
    const z = getZodiac(month, day);
    const displayName = name || 'Friend';

    let timeBlurb = '';
    if(time){
      const hour = parseInt(time.split(':')[0],10);
      if(hour >= 5 && hour < 12) timeBlurb = "Being born in the morning hours often sharpens your sign's natural drive — you likely lead rather than follow.";
      else if(hour >= 12 && hour < 17) timeBlurb = "An afternoon birth tends to balance your sign's instincts with a steady, grounded social presence.";
      else if(hour >= 17 && hour < 21) timeBlurb = "Evening-born people under this sign often carry a reflective, more emotionally attuned version of their sign's traits.";
      else timeBlurb = "Night-born individuals under this sign are often more intuitive and inward — your insight tends to come quietly, not loudly.";
    }

    const placeBlurb = place ? `Rooted in <strong>${escapeHtml(place)}</strong>, your chart carries that region's energy alongside your sun sign's nature.` : '';

    resultDiv.innerHTML = `
      <div class="glass-card rounded-2xl p-8 result-anim">
        <div class="flex items-center gap-3 mb-1">
          <span class="text-3xl">${z.symbol}</span>
          <h3 class="font-headline-md text-2xl text-primary">${displayName}, you're a ${z.sign}</h3>
        </div>
        <p class="text-on-surface-variant text-sm mb-5">Born ${d.toLocaleDateString('en-US',{month:'long',day:'numeric'})}</p>
        <div class="flex gap-3 flex-wrap mb-5">
          <div class="result-stat"><span class="num">${z.element}</span><span class="lbl">Element</span></div>
          <div class="result-stat"><span class="num">${z.planet}</span><span class="lbl">Ruling Planet</span></div>
        </div>
        <p class="text-on-surface text-sm leading-relaxed mb-3">${ELEMENT_BLURB[z.element]}</p>
        <p class="text-on-surface text-sm leading-relaxed mb-3">As a ${z.sign}, your nature tends to be <strong>${z.traits.slice(0,3).join(', ')}</strong>, with an undercurrent of ${z.traits[3]} when pushed. ${timeBlurb}</p>
        ${placeBlurb ? `<p class="text-on-surface text-sm leading-relaxed mb-3">${placeBlurb}</p>` : ''}
        <div class="flex gap-2 flex-wrap mt-4">
          ${z.traits.map(t=>`<span class="tag-chip">${t}</span>`).join('')}
        </div>
      </div>`;
  });

  /* ============== NUMEROLOGY ============== */
  function reduceNumber(n, keepMaster=true){
    while(n > 9){
      if(keepMaster && (n === 11 || n === 22 || n === 33)) return n;
      n = String(n).split('').reduce((a,d)=>a+parseInt(d,10),0);
    }
    return n;
  }

  function lifePathNumber(dateVal){
    const digits = dateVal.replace(/-/g,'').split('').reduce((a,d)=>a+parseInt(d,10),0);
    return reduceNumber(digits);
  }

  const LETTER_VALUES = {
    a:1,j:1,s:1, b:2,k:2,t:2, c:3,l:3,u:3, d:4,m:4,v:4, e:5,n:5,w:5,
    f:6,o:6,x:6, g:7,p:7,y:7, h:8,q:8,z:8, i:9,r:9
  };
  const VOWELS = new Set(['a','e','i','o','u']);

  function nameToNumber(name, filter){
    const letters = name.toLowerCase().replace(/[^a-z]/g,'').split('');
    const relevant = letters.filter(l => filter === 'all' ? true : filter === 'vowels' ? VOWELS.has(l) : !VOWELS.has(l));
    if(relevant.length === 0) return null;
    const sum = relevant.reduce((a,l)=>a + (LETTER_VALUES[l]||0), 0);
    return reduceNumber(sum);
  }

  const LIFE_PATH_MEANING = {
    1: "a natural starter — independent, driven, uncomfortable standing still",
    2: "a natural diplomat — sensitive to others, drawn to partnership and balance",
    3: "a natural communicator — expressive, creative, drawn to being seen and heard",
    4: "a natural builder — disciplined, practical, happiest with structure and clear progress",
    5: "a natural explorer — restless, adaptable, allergic to routine",
    6: "a natural caretaker — responsible, loyal, often the one others lean on",
    7: "a natural seeker — analytical, private, drawn to questions others don't ask",
    8: "a natural director — ambitious, organized, comfortable with power and money",
    9: "a natural humanitarian — idealistic, compassionate, pulled toward causes bigger than yourself",
    11: "a master intuitive — highly sensitive, visionary, prone to inspired insight and inner tension",
    22: "a master builder — capable of turning big dreams into real, lasting structures",
    33: "a master teacher — nurturing on a wide scale, here to uplift and heal others"
  };

  document.getElementById('numSubmit').addEventListener('click', () => {
    const name = document.getElementById('numName').value.trim();
    const dateVal = document.getElementById('numDate').value;
    const resultDiv = document.getElementById('numResult');

    if(!dateVal){
      resultDiv.innerHTML = errorCard('Please enter your date of birth to continue.');
      return;
    }

    const lifePath = lifePathNumber(dateVal);
    let destiny = null, soulUrge = null, personality = null;
    if(name){
      destiny = nameToNumber(name, 'all');
      soulUrge = nameToNumber(name, 'vowels');
      personality = nameToNumber(name, 'consonants');
    }

    resultDiv.innerHTML = `
      <div class="glass-card rounded-2xl p-8 result-anim">
        <h3 class="font-headline-md text-2xl text-primary mb-1">Your Numbers</h3>
        <p class="text-on-surface-variant text-sm mb-5">${name ? escapeHtml(name) : 'Calculated from your birth date'}</p>
        <div class="flex gap-3 flex-wrap mb-5">
          <div class="result-stat"><span class="num">${lifePath}</span><span class="lbl">Life Path</span></div>
          ${destiny !== null ? `<div class="result-stat"><span class="num">${destiny}</span><span class="lbl">Destiny</span></div>` : ''}
          ${soulUrge !== null ? `<div class="result-stat"><span class="num">${soulUrge}</span><span class="lbl">Soul Urge</span></div>` : ''}
          ${personality !== null ? `<div class="result-stat"><span class="num">${personality}</span><span class="lbl">Personality</span></div>` : ''}
        </div>
        <p class="text-on-surface text-sm leading-relaxed mb-3"><strong>Life Path ${lifePath}:</strong> you are ${LIFE_PATH_MEANING[lifePath]}.</p>
        ${destiny !== null ? `<p class="text-on-surface text-sm leading-relaxed mb-3"><strong>Destiny ${destiny}</strong> describes the path your full name pulls you toward over a lifetime — it colors how others experience you in the long run, even when it differs from how you feel inside.</p>` : ''}
        ${soulUrge !== null ? `<p class="text-on-surface text-sm leading-relaxed mb-3"><strong>Soul Urge ${soulUrge}</strong> is your inner craving — what genuinely satisfies you, regardless of what looks good from outside.</p>` : ''}
        ${!name ? `<p class="text-on-surface-variant text-xs mt-2">Add your full name above to also see your Destiny, Soul Urge and Personality numbers.</p>` : ''}
      </div>`;
  });

  /* ============== PALMISTRY (guided self-assessment) ============== */
  const PALM_QUESTIONS = [
    {
      key: 'heartLine',
      q: "Look at the line just below your fingers, running roughly under your index and middle finger — your heart line. How does it look?",
      opts: [
        {label:'Long, curves up toward fingers', val:'expressive'},
        {label:'Straight, runs fairly flat', val:'guarded'},
        {label:'Short, stops early', val:'reserved'},
        {label:'Deep and clearly forked at the end', val:'open'}
      ]
    },
    {
      key: 'headLine',
      q: "Below that, the line crossing the middle of your palm is your head line. Its shape?",
      opts: [
        {label:'Long, runs nearly straight across', val:'logical'},
        {label:'Curves downward toward the wrist', val:'imaginative'},
        {label:'Short and fairly straight', val:'decisive'},
        {label:'Faint or split into branches', val:'flexible'}
      ]
    },
    {
      key: 'lifeLine',
      q: "The line curving around your thumb, toward your wrist, is your life line. How deep and long is it?",
      opts: [
        {label:'Deep and wraps wide around the thumb', val:'vital'},
        {label:'Faint but long', val:'steady'},
        {label:'Short but very deep', val:'intense'},
        {label:'Broken or has multiple branches', val:'changeable'}
      ]
    },
    {
      key: 'shape',
      q: "Lastly — what's your overall hand shape?",
      opts: [
        {label:'Square palm, short fingers', val:'earth'},
        {label:'Long palm, long fingers', val:'air'},
        {label:'Square palm, long fingers', val:'fire'},
        {label:'Long palm, short fingers', val:'water'}
      ]
    }
  ];

  const palmAnswers = {};

  function renderPalmQuestions(){
    const container = document.getElementById('palmQuestions');
    container.innerHTML = PALM_QUESTIONS.map((q,i) => `
      <div class="mb-6">
        <label class="block font-body-md text-sm text-on-surface mb-3 font-medium">${i+1}. ${q.q}</label>
        <div class="flex gap-2 flex-wrap" data-key="${q.key}">
          ${q.opts.map(o => `<button type="button" class="opt-btn" data-val="${o.val}">${o.label}</button>`).join('')}
        </div>
      </div>
    `).join('') + `<button class="btn-gradient text-white font-body-md text-body-md font-medium px-8 py-3 rounded-full w-full active:scale-95 mt-2" id="palmSubmit">Reveal My Reading</button>`;

    container.querySelectorAll('[data-key]').forEach(group => {
      const key = group.dataset.key;
      group.querySelectorAll('.opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('.opt-btn').forEach(b=>b.classList.remove('selected'));
          btn.classList.add('selected');
          palmAnswers[key] = btn.dataset.val;
        });
      });
    });

    document.getElementById('palmSubmit').addEventListener('click', renderPalmReading);
  }

  const PALM_MEANINGS = {
    heartLine: {
      expressive: "you love openly and show affection easily — your heart leads loudly, not quietly",
      guarded: "you keep emotion measured and rational, even when you feel deeply",
      reserved: "you're careful with your heart, slow to open up but loyal once you do",
      open: "you experience love intensely and tend to feel things in extremes"
    },
    headLine: {
      logical: "you think in clear, structured steps and trust evidence over impulse",
      imaginative: "your mind wanders toward creative and unconventional solutions",
      decisive: "you make decisions quickly and don't dwell long on alternatives",
      flexible: "you can hold multiple ways of thinking at once, adapting as situations shift"
    },
    lifeLine: {
      vital: "you carry strong physical and mental energy, with real staying power",
      steady: "your strength shows in endurance rather than intensity — a marathon, not a sprint",
      intense: "you live with concentrated bursts of energy rather than a constant hum",
      changeable: "your path has likely included real pivots — and you adapt to them well"
    },
    shape: {
      earth: "practical, grounded, and most comfortable when something tangible gets done",
      air: "communicative and idea-driven, energized by exchange and conversation",
      fire: "enthusiastic and bold, naturally drawn to leading rather than following",
      water: "sensitive and perceptive, tuned closely into emotional undercurrents"
    }
  };

  function renderPalmReading(){
    const resultDiv = document.getElementById('palmResult');
    const missing = PALM_QUESTIONS.filter(q => !palmAnswers[q.key]);
    if(missing.length > 0){
      resultDiv.innerHTML = errorCard('Please answer all four questions for a complete reading.');
      return;
    }
    const lines = PALM_QUESTIONS.map(q => `<p class="text-on-surface text-sm leading-relaxed mb-3"><strong class="capitalize">${q.key.replace('Line',' Line')}:</strong> ${PALM_MEANINGS[q.key][palmAnswers[q.key]]}.</p>`).join('');

    resultDiv.innerHTML = `
      <div class="glass-card rounded-2xl p-8 result-anim">
        <h3 class="font-headline-md text-2xl text-primary mb-1">Your Palm Reading</h3>
        <p class="text-on-surface-variant text-sm mb-5">Based on your guided self-assessment</p>
        ${lines}
        <p class="text-on-surface-variant text-xs mt-4">Palmistry traditions read these lines as tendencies, not fixed fate — your hand shows a pattern, not a prophecy.</p>
      </div>`;
  }

  renderPalmQuestions();

  /* ============== GUIDANCE CHAT ============== */
  const chatWindow = document.getElementById('chatWindow');
  const chatInput = document.getElementById('chatInput');
  const chatSend = document.getElementById('chatSend');

  const GUIDANCE_TEMPLATES = {
    week: [
      "This week favors small, consistent moves over one big leap. Whatever you've been putting off — even a five-minute version of it — start there.",
      "The energy this week is more about clearing than building. Finish what's lingering before adding anything new to your plate.",
      "This week rewards patience more than action. If something feels rushed, it probably needs another day before you commit."
    ],
    career: [
      "A risk is worth taking when the downside is recoverable and the upside teaches you something either way. Ask yourself: if this fails, what do I still walk away with? If the answer is 'nothing,' wait. If it's 'clarity' or 'a skill,' move.",
      "Right now, the safer move is often the slower one — but slow isn't the same as wrong. Consider a smaller version of the risk first, one you can test before going all in.",
      "The fear of a wrong move is usually louder than the actual stakes. Most career risks are reversible. The ones that aren't, you'll know — and you haven't mentioned one of those."
    ],
    love: [
      "What you need to hear right now: you don't have to perform certainty to deserve connection. Real intimacy usually starts with honesty about what you don't know yet.",
      "Love rarely needs grand gestures as much as it needs consistency. Look at what's actually being shown to you lately, not just what's being said.",
      "If you're waiting for a sign — this is one: the clearest answers usually come from being honest with the person, not from waiting for the universe to decide for you."
    ],
    stuck: [
      "Feeling stuck is often a sign that you're optimizing for the wrong thing — comfort instead of movement. Pick the smallest next step you can take today, even if it's not the 'right' one.",
      "Stuck usually isn't about lacking options — it's about having too many and fearing the wrong choice. Narrow it to two, then choose the one that's reversible.",
      "When you feel stuck, your energy is probably going into thinking rather than doing. Try doing first — even something small — and let clarity follow the action instead of waiting for it to arrive first."
    ],
    general: [
      "Whatever's on your mind right now, the most useful question isn't 'what should I do' but 'what am I avoiding.' Start there.",
      "Take this as a nudge to trust the part of you that already knows the answer — you're likely asking for permission more than information.",
      "Sometimes the most grounding thing you can do is slow down enough to notice what you actually want, separate from what you think you should want."
    ]
  };

  function pickTemplate(category){
    const list = GUIDANCE_TEMPLATES[category] || GUIDANCE_TEMPLATES.general;
    return list[Math.floor(Math.random()*list.length)];
  }

  function classifyQuestion(text){
    const t = text.toLowerCase();
    if(/week|today|tomorrow|month|timing|when/.test(t)) return 'week';
    if(/career|job|work|risk|business|money/.test(t)) return 'career';
    if(/love|relationship|partner|ex|crush|marriage/.test(t)) return 'love';
    if(/stuck|lost|confused|don't know|directionless/.test(t)) return 'stuck';
    return 'general';
  }

  function addMsg(text, sender){
    const div = document.createElement('div');
    if(sender === 'user'){
      div.className = "max-w-[80%] px-4 py-3 rounded-2xl self-end text-sm font-body-md font-medium";
      div.style.background = "linear-gradient(90deg, #494bd6 0%, #8083ff 100%)";
      div.style.color = "#fff";
    } else {
      div.className = "chat-msg-bot max-w-[80%] px-4 py-3 rounded-2xl bg-surface-container-high border border-white/5 text-on-surface text-sm font-body-md self-start";
    }
    div.textContent = text;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function handleAsk(text){
    if(!text || !text.trim()) return;
    addMsg(text.trim(), 'user');
    const category = classifyQuestion(text);
    setTimeout(() => addMsg(pickTemplate(category), 'bot'), 350);
  }

  chatSend.addEventListener('click', () => {
    const text = chatInput.value;
    chatInput.value = '';
    handleAsk(text);
  });
  chatInput.addEventListener('keydown', (e) => {
    if(e.key === 'Enter'){ e.preventDefault(); chatSend.click(); }
  });
  document.getElementById('chatChips').querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => handleAsk(btn.dataset.q));
  });

  /* ============== shared helpers ============== */
  function errorCard(msg){
    return `<div class="glass-card rounded-2xl p-8 h-full min-h-[300px] flex items-center justify-center text-center text-on-surface text-sm font-body-md result-anim">${escapeHtml(msg)}</div>`;
  }
  function escapeHtml(str){
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* existing fade-in / nav scroll behavior from original landing page */
  const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);
  document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));

  const nav = document.getElementById('mainNav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('shadow-md');
      nav.style.backgroundColor = 'rgba(23, 31, 51, 0.9)';
    } else {
      nav.classList.remove('shadow-md');
      nav.style.backgroundColor = 'rgba(23, 31, 51, 0.6)';
    }
  });

});
