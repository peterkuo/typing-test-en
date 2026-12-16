/* KeyFlow Curated Offline Corpora: Words, Stories, Exams, Code, Business, Ranks */
(function (global) {
  'use strict';
  global.KeyFlow = global.KeyFlow || {};

  // Curated 600+ real English words with broad letter & bigram coverage for Flow & Smart Coach
  const COMMON_WORDS = (
    'the be to of and a in that have it for not on with he as you do at this but his by from ' +
    'they we say her she or an will my one all would there their what so up out if about who ' +
    'get which go me when make can like time no just him know take people into year your good ' +
    'some could them see other than then now look only come its over think also back after use ' +
    'two how our work first well way even new want because any these give day most us great ' +
    'between need large often hand high place hold turn follow act why ask men change went ' +
    'light kind off house picture try again animal point mother world near build self earth ' +
    'father head stand own page should country found answer school grow study still learn plant ' +
    'cover food sun four thought let keep eye never last door city tree cross since hard start ' +
    'might story saw far sea draw left late run while press close night real life few stop open ' +
    'seem together next white children begin got walk example ease paper group always music ' +
    'those both mark book letter until mile river car feet care second enough plain girl usual ' +
    'young ready above ever red list though feel talk bird soon body dog family direct pose ' +
    'leave song measure state product black short numeral class wind question happen complete ' +
    'ship area half rock order fire south problem piece told knew pass top whole king space ' +
    'heard best hour better true during hundred remember step early west ground interest reach ' +
    'fast five sing listen six table travel less morning ten simple several vowel toward war ' +
    'lay against pattern slow center love person money serve appear road map rain rule govern ' +
    'pull cold notice voice unit power town fine certain fly fall lead cry dark machine note ' +
    'wait plan figure star box noun field rest correct able pound done beauty drive stood ' +
    'contain front teach week final gave green quick develop ocean warm free minute strong ' +
    'special mind behind clear tail produce fact street inch multiply nothing course stay wheel ' +
    'full force blue object decide surface deep moon island foot system busy test record boat ' +
    'common gold possible plane stead dry wonder laugh thousand ago ran check game shape equate ' +
    'miss brought heat snow tire bring yes distant fill east paint language among grand ball ' +
    'yet wave drop heart present heavy dance engine position arm wide sail material fraction ' +
    'forest sit race window store summer train sleep prove lone leg exercise wall catch mount ' +
    'wish sky board joy winter sat written wild instrument kept glass grass cow job edge sign ' +
    'visit past soft fun bright gas weather month million bear finish happy hope flower clothe ' +
    'strange gone trade melody trip office receive row mouth exact symbol die least trouble ' +
    'shout except wrote seed tone join suggest clean break lady yard rise bad blow oil blood ' +
    'touch grew cent mix team wire cost lost brown wear garden equal sent choose fell fit flow ' +
    'fair bank collect save control decimal gentle woman captain practice separate difficult ' +
    'doctor please protect noon whose locate ring character insect caught period indicate radio ' +
    'spoke atom human history effect electric expect crop modern element hit student corner ' +
    'party supply bone rail imagine provide agree thus capital chair danger fruit rich thick ' +
    'soldier process operate guess necessary sharp wing create neighbor wash bat rather crowd ' +
    'corn compare poem string bell depend meat rub tube famous dollar stream fear sight thin ' +
    'triangle planet hurry chief colony clock mine tie enter major fresh search send yellow gun ' +
    'allow print dead spot desert suit current lift rose continue block chart hat sell success ' +
    'company subtract event particular deal swim term opposite wife shoe shoulder spread ' +
    'arrange camp invent cotton born determine quart nine truck noise level chance gather shop ' +
    'stretch throw shine property column molecule select wrong gray repeat require broad ' +
    'prepare salt nose plural anger claim continent oxygen sugar death pretty skill women ' +
    'season solution magnet silver thank branch match suffix especially fig afraid huge sister ' +
    'steel discuss forward similar guide experience score apple bought led pitch coat mass card ' +
    'band rope slip win dream evening condition feed tool total basic smell valley double seat ' +
    'arrive master track parent shore division sheet substance favor connect post spend chord ' +
    'fat glad original share station dad bread charge proper bar offer segment slave duck ' +
    'instant market degree populate chick dear enemy reply drink occur support speech nature ' +
    'range steam motion path liquid log meant quotient teeth shell neck rhythm puzzle jazz ' +
    'quartz zenith zephyr vivid vortex velvet quantum quiver qualify banquet plaque unique ' +
    'opaque critique physics symphony phantom triumph phoenix sphinx graph sphere trophy ' +
    'knowledge knight knack knuckle wrench wrist wrinkle wreath awkward backward forward ' +
    'keyboard rhythm breeze freeze squeeze dazzle drizzle fizzle muzzle puzzle sizzle nozzle ' +
    'galaxy luxury oxygen pixel proxy toxic waxen exact exam exist exit extra flex flux apex ' +
    'complex index matrix prefix suffix vertex vortex syntax algorithm binary cache cluster ' +
    'compile deploy encrypt kernel module neural packet parser query render router schema ' +
    'server socket stream thread vector virtual clarity craft focus habit insight momentum ' +
    'precision progress resilience velocity wisdom'
  ).split(/\s+/).filter((w, i, arr) => w.length > 0 && arr.indexOf(w) === i);

  // Curated Story & Knowledge Passages — engaging, educational, never boring!
  const STORIES = [
    {
      id: 'story-flow',
      category: 'Psychology',
      title: 'The Science of Flow State',
      text: 'Psychologist Mihaly Csikszentmihalyi discovered that peak human happiness happens not during passive rest, but during deep immersion in a challenging craft. When your skill level matches the difficulty of a task, self-consciousness fades away and time bends. Every accurate keystroke becomes effortless rhythm.',
      takeaway: 'Vocab: "immersion" (deep mental involvement) • Tip: Flow emerges when the challenge is ~4% above your current comfort speed.'
    },
    {
      id: 'story-voyager',
      category: 'Space & Science',
      title: 'The Golden Record Beyond the Stars',
      text: 'In 1977, humanity launched two Voyager spacecraft carrying golden phonograph records into interstellar space. Etched onto copper discs were greetings in fifty-five languages, whale songs, rainstorms, Bach concertos, and Indian classical raga by Kesarbai Kerkar. Billions of kilometers away, they still sail through the dark.',
      takeaway: 'Fact: Voyager 1 is the farthest human-made object from Earth, over 24 billion kilometers away and still transmitting.'
    },
    {
      id: 'story-qwerty',
      category: 'History',
      title: 'Why QWERTY Survived a Century',
      text: 'Christopher Sholes designed the QWERTY layout in the 1870s to prevent mechanical typebars from jamming when typists struck neighboring keys too quickly. Although modern keyboards have no metal arms to tangle, QWERTY became a global standard through sheer network effect and muscle memory shared by billions.',
      takeaway: 'Concept: "Network effect" — a standard grows more valuable simply because more people already use it.'
    },
    {
      id: 'story-zero',
      category: 'History',
      title: 'How Zero Changed Civilization',
      text: 'Before the seventh century, counting systems struggled to express nothingness. In ancient India, mathematician Brahmagupta formalized the rules of zero as a true number, not merely an empty placeholder. That single breakthrough unlocked algebra, calculus, modern finance, and the binary code running every computer today.',
      takeaway: 'History: Brahmagupta wrote the Brahmasphutasiddhanta in 628 CE, giving the first systematic rules for arithmetic with zero.'
    },
    {
      id: 'story-octopus',
      category: 'Space & Science',
      title: 'The Alien Intelligence of Octopuses',
      text: 'An octopus possesses three hearts, blue copper-based blood, and nine brains: one central brain and a mini-brain inside each of its eight arms. Each arm can taste, explore, and solve puzzles independently. Scientists study them as the closest thing to encountering an intelligent alien right here on Earth.',
      takeaway: 'Vocab: "independently" (without needing central control) • Fact: Two-thirds of an octopus\'s neurons live in its arms.'
    },
    {
      id: 'story-unix',
      category: 'Tech & Craft',
      title: 'The Elegance of Small Tools',
      text: 'At Bell Labs in 1969, Ken Thompson and Dennis Ritchie built Unix around a timeless philosophy: write programs that do one thing and do it extraordinarily well, then compose them together. Decades later, that quiet principle still powers smartphones, cloud servers, and the open internet.',
      takeaway: 'Craft Principle: Simplicity and composability outlast complexity in software and daily habits alike.'
    },
    {
      id: 'story-idioms-1',
      category: 'English Idioms',
      title: 'Sharp Idioms for Everyday Fluency',
      text: 'When a project hits a sudden obstacle, calm leaders do not panic; they go back to the drawing board and look for a silver lining. Once they hit their stride, they cut through the noise, stay ahead of the curve, and turn a daunting setback into a stepping stone.',
      takeaway: 'Idioms: "hit one\'s stride" (reach peak rhythm) • "silver lining" (hopeful side of a setback) • "ahead of the curve" (leading the trend).'
    },
    {
      id: 'story-myelin',
      category: 'Psychology',
      title: 'How Practice Literally Rewires Your Brain',
      text: 'Every time you slow down to type a difficult word cleanly without errors, your nervous system wraps nerve fibers in a white insulation called myelin. Thicker myelin makes electrical signals fire faster and more reliably. Speed is not forced by rushing; speed is the natural reward of clean accuracy.',
      takeaway: 'Pro Typing Secret: Slowing down by 10% to hit 98%+ accuracy builds faster neural pathways than mashing keys at 88%.'
    },
    {
      id: 'story-coffee',
      category: 'History',
      title: 'The Coffeehouse Enlightenment',
      text: 'In seventeenth-century London, penny universities sprang up everywhere. For the price of a single cup of coffee, merchants, poets, sailors, and scientists gathered to debate ideas, read newspapers, and sketch inventions. Historians credit those lively caffeine-fueled rooms with sparking modern journalism, insurance, and the scientific revolution.',
      takeaway: 'Vocab: "lively" (full of energy) • "sparking" (igniting or triggering a major movement).'
    },
    {
      id: 'story-trees',
      category: 'Space & Science',
      title: 'The Underground Internet of Forests',
      text: 'Beneath a quiet forest floor lies a bustling biological network. Symbiotic fungi weave microscopic threads between tree roots, trading carbon, water, and chemical warnings about insect attacks. Older mother trees even send extra nutrients to shaded saplings struggling to reach the sunlight.',
      takeaway: 'Vocab: "symbiotic" (mutually beneficial relationship) • "saplings" (young trees).'
    },
    {
      id: 'story-kaizen',
      category: 'Psychology',
      title: 'The Quiet Power of One Percent Daily',
      text: 'Dramatic overnight breakthroughs are rare, yet tiny daily improvements compound with astonishing force. Improving your craft by just one percent each day makes you thirty-seven times better by the end of a year. Show up for ten focused minutes today, and let compound growth handle the miracle.',
      takeaway: 'Math: 1.01^365 = 37.78. Consistency beats occasional marathon sessions every single time.'
    },
    {
      id: 'story-idioms-2',
      category: 'English Idioms',
      title: 'Mastering Crisp Workplace English',
      text: 'Clear communicators get straight to the point without beating around the bush. Before making a final call, they make sure everyone is on the same page, weigh the pros and cons, and leave no stone unturned so the team can deliver results on time.',
      takeaway: 'Idioms: "beat around the bush" (avoid the main topic) • "on the same page" (shared understanding) • "leave no stone unturned" (be thorough).'
    }
  ];

  // Exam & Pro Mode Passages
  const EXAM_PASSAGES = {
    govt: [
      {
        id: 'govt-1',
        title: 'Digital Public Infrastructure & Governance (SSC / CPCT Style)',
        text: 'The rapid expansion of digital public infrastructure has transformed how citizens access essential public services across urban and rural regions. Transparent online portals have reduced processing delays, minimized paperwork, and empowered millions of applicants to verify records from their own homes. However, bridging the last-mile literacy gap remains a vital priority for local administrations. Continuous training of clerical staff, reliable broadband connectivity, and clear multilingual interfaces are necessary to ensure that technological progress reaches every household equitably and securely.'
      },
      {
        id: 'govt-2',
        title: 'Sustainable Urban Transport & Civic Planning',
        text: 'Rapid urbanization places immense pressure on municipal water supply, public sanitation, and daily commuter networks. Forward-looking cities are investing heavily in electric bus fleets, dedicated pedestrian walkways, and integrated metro corridors to curb air pollution and traffic congestion. When public transit becomes punctual, affordable, and safe for all age groups, commuters naturally shift away from private vehicles. Long-term civic planning requires coordinated effort between engineers, environmental scientists, and engaged neighborhood committees.'
      },
      {
        id: 'govt-3',
        title: 'Agricultural Modernization & Water Conservation',
        text: 'Water scarcity poses one of the most urgent challenges to sustainable agriculture in the twenty-first century. Micro-irrigation methods such as drip systems and precision sprinklers allow farmers to nourish crops directly at the root zone while conserving nearly half of the water lost to evaporation. Combined with soil health testing, weather forecasting advisories, and cooperative storage warehouses, modern farming practices protect rural incomes against erratic monsoon cycles and strengthen national food security.'
      },
      {
        id: 'govt-4',
        title: 'Public Libraries & Lifelong Community Learning',
        text: 'Public libraries have long served as quiet sanctuaries of equal opportunity where curiosity costs nothing. Beyond shelves of printed reference books, contemporary libraries provide high-speed computers, exam preparation desks, community workshops, and digital archives accessible to students from every socioeconomic background. Maintaining well-funded reading rooms in district towns fosters critical thinking, civic awareness, and lifelong learning across generations.'
      }
    ],
    code: [
      {
        id: 'code-js',
        title: 'JavaScript — Debounce & Async Fetch',
        text: 'function debounce(fn, delay = 250) { let timer = null; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; } const fetchUsers = async (url) => { const res = await fetch(url); if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); };'
      },
      {
        id: 'code-py',
        title: 'Python — Clean Data Pipeline',
        text: 'def compute_moving_avg(values: list[float], window: int = 5) -> list[float]: if window <= 0: raise ValueError("window must be positive") result = [] for i in range(len(values)): chunk = values[max(0, i - window + 1) : i + 1] result.append(round(sum(chunk) / len(chunk), 2)) return result'
      },
      {
        id: 'code-sql',
        title: 'SQL — Analytics Window Query',
        text: 'SELECT department, employee_name, salary, ROUND(AVG(salary) OVER (PARTITION BY department), 2) AS dept_avg FROM employees WHERE status = \'ACTIVE\' AND hire_date >= \'2024-01-01\' ORDER BY department ASC, salary DESC LIMIT 50;'
      },
      {
        id: 'code-css',
        title: 'CSS — Responsive Glass Card Grid',
        text: '.dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; padding: 1.5rem; } .metric-card:hover { transform: translateY(-2px); border-color: var(--accent); transition: all 180ms ease; }'
      }
    ],
    biz: [
      {
        id: 'biz-1',
        title: 'Customer Support & SLA Resolution (BPO)',
        text: 'Dear Ms. Sharma, thank you for contacting Priority Support regarding Order #KF-84920. We have verified your refund of $149.50 and initiated an express transfer to your original payment method. Please allow 2 to 3 business days for the credit to appear on your statement. If you need any further assistance, reply directly to this ticket or call our 24/7 desk at +1-800-555-0194.'
      },
      {
        id: 'biz-2',
        title: 'Quarterly Operations & KPI Brief',
        text: 'Team, Q3 operations closed with 98.4% uptime and a 14.2% reduction in average ticket handling time (down from 6.5 min to 5.6 min). Our APAC and EMEA teams onboarded 1,280 enterprise seats ahead of the October 15 deadline. For Q4, let us focus on automating invoice reconciliation and maintaining a Net Promoter Score above 72.'
      },
      {
        id: 'biz-3',
        title: 'Project Kickoff & Milestone Email',
        text: 'Hi everyone, following today\'s alignment call, we have locked Phase 1 deliverables for Friday, November 8 at 17:00 IST. Design assets will be reviewed by 10:30 AM, followed by QA sign-off and staged rollout to 25% of production traffic. Please flag any blockers in the tracker before Wednesday noon.'
      }
    ]
  };

  // Rank Ladder (RPG-lite progression)
  const RANKS = [
    { name: 'Novice', minWpm: 0, badge: '🌱', color: '#94a3b8' },
    { name: 'Apprentice', minWpm: 30, badge: '⚡', color: '#38bdf8' },
    { name: 'Swift', minWpm: 50, badge: '🔥', color: '#34d399' },
    { name: 'Virtuoso', minWpm: 70, badge: '💎', color: '#a78bfa' },
    { name: 'Grandmaster', minWpm: 90, badge: '👑', color: '#fbbf24' },
    { name: 'Luminary', minWpm: 110, badge: '🌟', color: '#f472b6' },
    { name: 'Legend', minWpm: 130, badge: '🚀', color: '#fb7185' }
  ];

  // QWERTY Layout with Touch-Typing Finger Zones
  // Finger codes: lp (left pinky), lr (left ring), lm (left middle), li (left index),
  // ri (right index), rm (right middle), rr (right ring), rp (right pinky), th (thumb)
  const KEYBOARD_ROWS = [
    [
      { k: 'q', f: 'lp' }, { k: 'w', f: 'lr' }, { k: 'e', f: 'lm' }, { k: 'r', f: 'li' }, { k: 't', f: 'li' },
      { k: 'y', f: 'ri' }, { k: 'u', f: 'ri' }, { k: 'i', f: 'rm' }, { k: 'o', f: 'rr' }, { k: 'p', f: 'rp' }
    ],
    [
      { k: 'a', f: 'lp' }, { k: 's', f: 'lr' }, { k: 'd', f: 'lm' }, { k: 'f', f: 'li', home: true }, { k: 'g', f: 'li' },
      { k: 'h', f: 'ri' }, { k: 'j', f: 'ri', home: true }, { k: 'k', f: 'rm' }, { k: 'l', f: 'rr' }, { k: ';', f: 'rp' }
    ],
    [
      { k: 'z', f: 'lp' }, { k: 'x', f: 'lr' }, { k: 'c', f: 'lm' }, { k: 'v', f: 'li' }, { k: 'b', f: 'li' },
      { k: 'n', f: 'ri' }, { k: 'm', f: 'ri' }, { k: ',', f: 'rm' }, { k: '.', f: 'rr' }, { k: '/', f: 'rp' }
    ],
    [
      { k: ' ', label: 'SPACE', f: 'th', wide: true }
    ]
  ];

  global.KeyFlow.data = {
    COMMON_WORDS,
    STORIES,
    EXAM_PASSAGES,
    RANKS,
    KEYBOARD_ROWS,
    getRank(wpm) {
      let current = RANKS[0];
      for (const r of RANKS) {
        if (wpm >= r.minWpm) current = r;
      }
      return current;
    }
  };
})(window);
