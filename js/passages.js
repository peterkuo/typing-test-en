/* KeyFlow Massive Curated Long-Form Corpora (30 Stories, 20 Govt Exams, 14 Code Snippets, 10 Dynamic BPO Templates) */
(function (global) {
  'use strict';
  global.KeyFlow = global.KeyFlow || {};

  const STORIES = [
    {
      id: 'story-flow',
      category: 'Psychology',
      title: 'The Science of Flow State',
      text: 'Psychologist Mihaly Csikszentmihalyi discovered that peak human happiness happens not during passive rest, but during deep immersion in a challenging craft. When your skill level matches the difficulty of a task, self-consciousness fades away and time bends. Every accurate keystroke becomes effortless rhythm.',
      takeaway: 'Vocab: "immersion" (deep mental involvement) • Tip: Flow emerges when challenge sits ~4% above your current comfort speed.'
    },
    {
      id: 'story-voyager',
      category: 'Space & Science',
      title: 'The Golden Record Beyond the Stars',
      text: 'In 1977, humanity launched two Voyager spacecraft carrying golden phonograph records into interstellar space. Etched onto copper discs were greetings in fifty-five languages, whale songs, rainstorms, Bach concertos, and Indian classical raga by Kesarbai Kerkar. Billions of kilometers away, they still sail through the dark.',
      takeaway: 'Fact: Voyager 1 is over 24 billion kilometers from Earth—the farthest human-made object in history.'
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
      takeaway: 'History: Brahmagupta wrote the Brahmasphutasiddhanta in 628 CE, formalizing arithmetic with zero.'
    },
    {
      id: 'story-octopus',
      category: 'Space & Science',
      title: 'The Alien Intelligence of Octopuses',
      text: 'An octopus possesses three hearts, blue copper-based blood, and nine brains: one central brain and a mini-brain inside each of its eight arms. Each arm can taste, explore, and solve puzzles independently. Scientists study them as the closest thing to encountering an intelligent alien right here on Earth.',
      takeaway: 'Fact: Roughly two-thirds of an octopus\'s neurons live in its arms rather than its central brain.'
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
      takeaway: 'Idioms: "hit one\'s stride" (reach peak rhythm) • "silver lining" (hopeful side) • "ahead of the curve" (leading the trend).'
    },
    {
      id: 'story-myelin',
      category: 'Psychology',
      title: 'How Practice Literally Rewires Your Brain',
      text: 'Every time you slow down to type a difficult word cleanly without errors, your nervous system wraps nerve fibers in a white insulation called myelin. Thicker myelin makes electrical signals fire faster and more reliably. Speed is not forced by rushing; speed is the natural reward of clean accuracy.',
      takeaway: 'Typing Secret: Slowing down by 10% to hit 98%+ accuracy builds faster neural pathways than mashing keys at 88%.'
    },
    {
      id: 'story-coffee',
      category: 'History',
      title: 'The Coffeehouse Enlightenment',
      text: 'In seventeenth-century London, penny universities sprang up everywhere. For the price of a single cup of coffee, merchants, poets, sailors, and scientists gathered to debate ideas, read newspapers, and sketch inventions. Historians credit those lively caffeine-fueled rooms with sparking modern journalism, insurance, and the scientific revolution.',
      takeaway: 'Vocab: "sparking" (igniting or triggering a major cultural movement).'
    },
    {
      id: 'story-trees',
      category: 'Space & Science',
      title: 'The Underground Internet of Forests',
      text: 'Beneath a quiet forest floor lies a bustling biological network. Symbiotic fungi weave microscopic threads between tree roots, trading carbon, water, and chemical warnings about insect attacks. Older mother trees even send extra nutrients to shaded saplings struggling to reach the sunlight.',
      takeaway: 'Vocab: "symbiotic" (mutually beneficial) • "saplings" (young trees).'
    },
    {
      id: 'story-kaizen',
      category: 'Psychology',
      title: 'The Quiet Power of One Percent Daily',
      text: 'Dramatic overnight breakthroughs are rare, yet tiny daily improvements compound with astonishing force. Improving your craft by just one percent each day makes you thirty-seven times better by the end of a year. Show up for ten focused minutes today, and let compound growth handle the miracle.',
      takeaway: 'Math: 1.01^365 = 37.78. Daily consistency beats occasional marathon sessions every single time.'
    },
    {
      id: 'story-idioms-2',
      category: 'English Idioms',
      title: 'Mastering Crisp Workplace English',
      text: 'Clear communicators get straight to the point without beating around the bush. Before making a final call, they make sure everyone is on the same page, weigh the pros and cons, and leave no stone unturned so the team can deliver results on time.',
      takeaway: 'Idioms: "beat around the bush" (avoid the main topic) • "on the same page" (shared understanding).'
    },
    {
      id: 'story-silkroad',
      category: 'History',
      title: 'Ideas Carried Along the Silk Road',
      text: 'Although named for bolts of shimmering Chinese silk, the ancient Silk Road traded far more than luxury textiles. Caravans crossing desert oases carried papermaking, spices, astronomy, musical instruments, and medical treatises between East Asia, India, Persia, and the Mediterranean world.',
      takeaway: 'Vocab: "treatises" (formal written works dealing systematically with a subject).'
    },
    {
      id: 'story-neutron',
      category: 'Space & Science',
      title: 'A Teaspoon Weighing a Billion Tons',
      text: 'When a massive star collapses in a supernova, gravity crushes protons and electrons together into a spinning sphere barely twenty kilometers wide. A single teaspoon of neutron star matter would weigh roughly a billion tons on Earth, heavier than an entire mountain range.',
      takeaway: 'Fact: Some neutron stars—called pulsars—spin hundreds of times per second with atomic-clock precision.'
    },
    {
      id: 'story-rubberduck',
      category: 'Tech & Craft',
      title: 'Why Explaining a Bug Solves It',
      text: 'Programmers have a classic habit called rubber duck debugging: placing a small toy duck beside the monitor and explaining broken code aloud line by line. Forcing vague assumptions into clear spoken sentences almost always exposes the hidden logical flaw before you even reach the last line.',
      takeaway: 'Habit: Teaching or articulating a problem aloud is one of the fastest debugging tools in any profession.'
    },
    {
      id: 'story-printing',
      category: 'History',
      title: 'Movable Type and the Explosion of Knowledge',
      text: 'Before movable type spread across Asia and Europe, copying a single book by hand could take months of painstaking labor. Once metal type allowed hundreds of identical pages to be pressed in an afternoon, literacy soared, scientific journals emerged, and ideas traveled faster than empires could contain them.',
      takeaway: 'Vocab: "painstaking" (done with great care and thoroughness).'
    },
    {
      id: 'story-sleep',
      category: 'Psychology',
      title: 'Why Sleep Locks In Motor Skills',
      text: 'Neuroscientists studying pianists and typists discovered that skill gains often jump overnight without a single extra minute of practice. During deep sleep, the brain replays finger sequences at high speed, pruning clumsy movements and consolidating smooth motor patterns into permanent memory.',
      takeaway: 'Science: Short 15-minute daily typing sessions separated by sleep beat one 3-hour weekend cram.'
    },
    {
      id: 'story-container',
      category: 'Economics',
      title: 'The Humble Steel Box That Shrank the World',
      text: 'In 1956, trucking entrepreneur Malcolm McLean loaded fifty-eight standardized steel boxes onto a converted tanker ship. By letting cranes move sealed cargo directly between ships, trains, and trucks without unpacking, shipping costs plunged by over ninety percent and modern global trade was born.',
      takeaway: 'Insight: Standardization often creates bigger economic leaps than flashy new inventions.'
    },
    {
      id: 'story-lightspeed',
      category: 'Space & Science',
      title: 'Looking Up Is Looking Back in Time',
      text: 'Light travels at nearly three hundred thousand kilometers per second, yet space is so vast that starlight takes years to reach our eyes. Sunlight is already eight minutes old when it warms your face, and the Andromeda galaxy appears tonight exactly as it looked two and a half million years ago.',
      takeaway: 'Perspective: Every telescope is literally a time machine peering into cosmic history.'
    },
    {
      id: 'story-idioms-3',
      category: 'English Idioms',
      title: 'Negotiation & Decision Idioms',
      text: 'When talks reach a deadlock, skilled negotiators look for common ground instead of burning bridges. Sometimes you have to bite the bullet on a minor detail to seal the deal and keep the bigger picture firmly in sight.',
      takeaway: 'Idioms: "burn bridges" (destroy relationships) • "bite the bullet" (accept a tough necessary step).'
    },
    {
      id: 'story-chess',
      category: 'History',
      title: 'From Ancient Chaturanga to Modern Chess',
      text: 'More than fourteen centuries ago in northern India, strategists played a four-division board game called Chaturanga, featuring infantry, cavalry, elephants, and chariots. Traveling through Persia and the Islamic Golden Age into Europe, it evolved into modern chess—a universal language of pattern and foresight.',
      takeaway: 'Etymology: "Checkmate" derives from the Persian phrase "Shah Mat," meaning the king is helpless.'
    },
    {
      id: 'story-gps',
      category: 'Space & Science',
      title: 'Einstein Inside Your Smartphone Map',
      text: 'Your phone pinpoints your location using atomic clocks orbiting twenty thousand kilometers overhead. Because gravity is weaker in orbit and satellites move swiftly, Einstein\'s relativity shifts their clocks by thirty-eight microseconds daily. Without relativistic corrections, GPS maps would drift off by ten kilometers every single day.',
      takeaway: 'Fact: Abstract theoretical physics from 1915 quietly guides billions of daily commutes today.'
    },
    {
      id: 'story-pareto',
      category: 'Economics',
      title: 'The Vital Few and the Trivial Many',
      text: 'Italian economist Vilfredo Pareto noticed that eighty percent of the peas in his garden came from twenty percent of the pods. The same asymmetric pattern appears everywhere: a small core of English words accounts for most daily writing, and fixing your three weakest keys yields the biggest speed jump.',
      takeaway: 'Strategy: Use KeyFlow\'s Smart Coach to target the vital 20% of keys causing 80% of your slowdowns.'
    },
    {
      id: 'story-open-source',
      category: 'Tech & Craft',
      title: 'How Strangers Built the Modern Web',
      text: 'Much of the software running banks, hospitals, satellites, and smartphones was not built by a single corporation. Volunteers and engineers across continents collaborate openly, sharing patches, reviewing code, and improving shared tools in public. Open source proves that generous craftsmanship scales globally.',
      takeaway: 'Vocab: "craftsmanship" (skill and pride in making something well).'
    },
    {
      id: 'story-biomimicry',
      category: 'Space & Science',
      title: 'The Kingfisher That Fixed a Bullet Train',
      text: 'Early Japanese bullet trains emitted thunderous sonic booms whenever they exited narrow tunnels. Engineer Eiji Nakatsu, an avid birdwatcher, redesigned the train\'s nose to mimic the sleek beak of a diving kingfisher. The new shape silenced the boom, cut electricity use by fifteen percent, and boosted speed.',
      takeaway: 'Concept: "Biomimicry" — solving human engineering challenges by studying nature\'s time-tested designs.'
    },
    {
      id: 'story-checklist',
      category: 'Psychology',
      title: 'Why Experts Rely on Simple Checklists',
      text: 'Even veteran airline pilots and trauma surgeons make avoidable mistakes under pressure—not from ignorance, but from sheer complexity. Introducing a brief, disciplined checklist before takeoff or surgery drastically reduces fatal errors, freeing the human mind to focus on judgment rather than memorizing routine steps.',
      takeaway: 'Vocab: "avoidable" (capable of being prevented) • "disciplined" (controlled and consistent).'
    },
    {
      id: 'story-bees',
      category: 'Space & Science',
      title: 'The Geometry of the Honeycomb',
      text: 'Why do honeybees build hexagonal cells instead of triangles or squares? Mathematicians proved that a regular hexagon encloses the maximum storage space using the least amount of precious beeswax. Without a ruler or textbook, evolution converged on an optimal mathematical solution.',
      takeaway: 'Vocab: "converged" (came together toward the same optimal point or result).'
    },
    {
      id: 'story-idioms-4',
      category: 'English Idioms',
      title: 'Learning, Growth & Grit Idioms',
      text: 'Every master started from scratch and learned the ropes through patient trial and error. When a steep learning curve feels overwhelming, take it one step at a time, keep your eyes on the prize, and trust that steady effort will pay off in the long run.',
      takeaway: 'Idioms: "from scratch" (from the very beginning) • "learn the ropes" (master the basics).'
    },
    {
      id: 'story-library',
      category: 'History',
      title: 'The Dream of Alexandria\'s Great Library',
      text: 'Over two thousand years ago, scholars in Alexandria attempted to gather every scroll of human knowledge under one roof. Ships docking in the harbor lent their manuscripts to be copied by scribes. Though the ancient halls vanished, that bold ambition lives on whenever knowledge is shared freely offline and online.',
      takeaway: 'Vocab: "manuscripts" (handwritten books or documents).'
    },
    {
      id: 'story-rhythm',
      category: 'Tech & Craft',
      title: 'Rhythm Beats Raw Finger Speed',
      text: 'Watch a 140-WPM typist closely and you will rarely see frantic bursts followed by sudden pauses. Instead, their hands glide with steady metronomic flow. Reading two words ahead of your fingers smooths out hesitation and turns typing from conscious effort into pure kinetic music.',
      takeaway: 'Pro Tip: Practice looking 1–2 words ahead of your active caret to eliminate micro-pauses.'
    }
  ];

  // 20 Distinct Authentic Formal Passages for SSC CGL / CHSL / CPCT / Court Clerk Exams
  const GOVT_EXAMS = [
    {
      id: 'govt-1',
      title: 'Digital Public Infrastructure & Citizen Services',
      text: 'The rapid expansion of digital public infrastructure has transformed how citizens access essential government services across urban and rural regions. Transparent online portals have reduced processing delays, minimized paperwork, and empowered millions of applicants to verify records from their own homes. However, bridging the last-mile literacy gap remains a vital priority for local administrations. Continuous training of clerical staff, reliable broadband connectivity, and clear multilingual interfaces are necessary to ensure that technological progress reaches every household equitably and securely.'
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
    },
    {
      id: 'govt-5',
      title: 'Renewable Energy & Grid Resilience',
      text: 'Transitioning from fossil fuels to solar and wind power is no longer solely an environmental aspiration; it has become an economic necessity. Large-scale solar parks and rooftop installations are steadily lowering electricity generation costs while creating skilled technical jobs in rural districts. To balance intermittent generation, utility operators are deploying battery storage systems and smart distribution grids that prevent outages during peak summer demand.'
    },
    {
      id: 'govt-6',
      title: 'Financial Inclusion & Micro-Enterprises',
      text: 'Access to formal banking, instant digital payments, and affordable micro-credit empowers small artisans, street vendors, and family-owned workshops to grow their businesses with dignity. When entrepreneurs can build verifiable transaction histories, they rely less on informal high-interest lenders and gain resilience during unexpected downturns. Financial literacy workshops conducted in local languages further protect first-time account holders from digital fraud.'
    },
    {
      id: 'govt-7',
      title: 'Preventive Healthcare & Rural Clinics',
      text: 'Strengthening primary healthcare centers is the most cost-effective way to improve national life expectancy and reduce catastrophic medical expenses for low-income families. Early screening for diabetes, hypertension, and nutritional deficiencies prevents minor conditions from escalating into costly hospital emergencies. Telemedicine links connecting village nurses with specialist doctors in metropolitan hospitals are steadily closing the geographic gap in quality care.'
    },
    {
      id: 'govt-8',
      title: 'Vocational Education & Skill Development',
      text: 'A rapidly evolving global economy demands practical competencies alongside traditional academic degrees. Modern vocational institutes that partner directly with manufacturing, hospitality, healthcare, and information technology firms ensure that curricula reflect real workplace tools. Apprenticeships give young graduates hands-on confidence, shorten job search periods, and supply regional industries with a dependable pipeline of certified talent.'
    },
    {
      id: 'govt-9',
      title: 'Judicial Efficiency & Case Management',
      text: 'Timely resolution of civil and commercial disputes is foundational to public trust in democratic institutions and economic investment. Digitizing court filings, scheduling automated hearing notifications, and expanding alternative dispute resolution centers help reduce chronic case backlogs. Well-trained administrative staff and standardized documentation protocols enable judges to dedicate more attention to substantive legal reasoning.'
    },
    {
      id: 'govt-10',
      title: 'Waste Management & Circular Economy',
      text: 'Growing municipal landfills threaten groundwater quality and release substantial methane emissions into the atmosphere. Progressive municipalities are adopting source segregation, decentralized composting units, and material recovery facilities that turn discarded plastics, paper, and metals back into industrial raw materials. Active citizen participation remains the decisive factor behind every clean and livable city.'
    },
    {
      id: 'govt-11',
      title: 'Disaster Preparedness & Early Warning Systems',
      text: 'Coastal cyclones, flash floods, and severe heatwaves require proactive community readiness rather than reactive emergency relief alone. Satellite telemetry, automated sirens, and regional weather bulletins now provide vital hours of advance notice so local authorities can evacuate vulnerable residents safely. Regular school drills and resilient shelter construction have dramatically lowered casualties during extreme weather events.'
    },
    {
      id: 'govt-12',
      title: 'Railway Modernization & Freight Corridors',
      text: 'Rail networks remain the logistical backbone of continental commerce, moving bulk commodities and millions of passengers with a fraction of the carbon footprint of road transport. Dedicated freight corridors, electrified tracks, and modern signaling technologies allow heavier trains to operate faster and more punctually. Improved station accessibility and clean waiting areas elevate the travel experience for every commuter.'
    },
    {
      id: 'govt-13',
      title: 'Cybersecurity & Public Data Protection',
      text: 'As banking, taxation, healthcare, and education migrate onto cloud platforms, safeguarding sensitive citizen records has become a core pillar of national security. Public agencies must enforce strong encryption, multi-factor authentication, and periodic independent security audits across all software vendors. Equally important is educating everyday users to recognize phishing messages and maintain unique passwords.'
    },
    {
      id: 'govt-14',
      title: 'Preserving Architectural & Cultural Heritage',
      text: 'Historic forts, stepwells, temples, and colonial archives represent irreplaceable chapters of collective human memory. Conservation architects balance structural stabilization with authentic traditional materials so ancient monuments can withstand pollution and heavy visitor footfall. Responsible heritage tourism generates sustainable livelihoods for local guides, craftspeople, and hospitality workers while inspiring civic pride.'
    },
    {
      id: 'govt-15',
      title: 'Forest Conservation & Biodiversity Corridors',
      text: 'Healthy forest ecosystems regulate regional rainfall, stabilize mountain slopes, and shelter thousands of interdependent plant and animal species. Fragmented habitats caused by unplanned road expansion often lead to painful conflicts between wildlife and farming communities. Establishing protected biodiversity corridors and involving indigenous forest dwellers in conservation stewardship delivers lasting ecological balance.'
    },
    {
      id: 'govt-16',
      title: 'Scientific Research & University Innovation',
      text: 'Breakthrough technologies in medicine, clean materials, and sustainable agriculture rarely emerge overnight; they grow out of patient investment in public research laboratories. Encouraging collaboration between university faculties, startups, and industrial testing centers accelerates the journey from laboratory prototype to affordable everyday product. Transparent research grants attract young scholars to solve pressing local challenges.'
    },
    {
      id: 'govt-17',
      title: 'Nutrition & School Meal Programs',
      text: 'Adequate childhood nutrition directly influences classroom concentration, immune strength, and long-term cognitive development. Mid-day school meal initiatives utilizing locally sourced grains, pulses, and fresh vegetables improve both student enrollment and daily attendance in underserved regions. Transparent supply chains and hygienic kitchen audits guarantee that every child receives a wholesome, balanced meal.'
    },
    {
      id: 'govt-18',
      title: 'Transparency in Public Procurement',
      text: 'Public infrastructure projects—from rural highways to district hospitals—depend on fair and competitive bidding to deliver value for taxpayer funds. Electronic procurement portals standardize tender specifications, publish winning bid amounts openly, and create tamper-evident audit trails. Clear performance milestones deter cost overruns and reward contractors who deliver durable, high-quality work on schedule.'
    },
    {
      id: 'govt-19',
      title: 'Postal Networks in the Digital Era',
      text: 'Far from becoming obsolete in the age of instant messaging, national postal networks possess an unmatched physical footprint reaching remote mountain villages and island communities. By integrating parcel logistics for rural e-commerce, pension disbursements, and basic savings accounts, modern post offices serve as vital community hubs bridging physical and digital economies.'
    },
    {
      id: 'govt-20',
      title: 'Sports Infrastructure & Youth Wellness',
      text: 'Accessible neighborhood playgrounds, public swimming pools, and district athletic tracks cultivate teamwork, discipline, and lifelong physical fitness among young people. Beyond nurturing future international medalists, community sports programs reduce sedentary lifestyle illnesses and strengthen social cohesion across diverse neighborhoods. Investing in qualified coaches and safe equipment yields dividends far beyond the stadium.'
    }
  ];

  // 14 Realistic Developer Code Snippets
  const CODE_SNIPPETS = [
    {
      id: 'code-js-debounce',
      title: 'JavaScript — Debounce & Async Fetch',
      text: 'function debounce(fn, delay = 250) { let timer = null; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; } const fetchUsers = async (url) => { const res = await fetch(url); if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); };'
    },
    {
      id: 'code-py-avg',
      title: 'Python — Moving Average Pipeline',
      text: 'def compute_moving_avg(values: list[float], window: int = 5) -> list[float]: if window <= 0: raise ValueError("window must be positive") result = [] for i in range(len(values)): chunk = values[max(0, i - window + 1) : i + 1] result.append(round(sum(chunk) / len(chunk), 2)) return result'
    },
    {
      id: 'code-sql-window',
      title: 'SQL — Analytics Window Query',
      text: 'SELECT department, employee_name, salary, ROUND(AVG(salary) OVER (PARTITION BY department), 2) AS dept_avg FROM employees WHERE status = \'ACTIVE\' AND hire_date >= \'2024-01-01\' ORDER BY department ASC, salary DESC LIMIT 50;'
    },
    {
      id: 'code-css-grid',
      title: 'CSS — Responsive Glass Card Grid',
      text: '.dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; padding: 1.5rem; } .metric-card:hover { transform: translateY(-2px); border-color: var(--accent); transition: all 180ms ease; }'
    },
    {
      id: 'code-ts-cache',
      title: 'TypeScript — Generic LRU Cache',
      text: 'export class CacheStore<K, V> { private map = new Map<K, V>(); constructor(private readonly limit = 100) {} get(key: K): V | undefined { const val = this.map.get(key); if (val !== undefined) { this.map.delete(key); this.map.set(key, val); } return val; } }'
    },
    {
      id: 'code-py-dict',
      title: 'Python — Frequency Counter & Sort',
      text: 'from collections import Counter def top_tokens(text: str, k: int = 10) -> list[tuple[str, int]]: words = [w.strip(".,!?").lower() for w in text.split() if len(w) > 2] return Counter(words).most_common(k)'
    },
    {
      id: 'code-js-promise',
      title: 'JavaScript — Retry with Backoff',
      text: 'async function retry(task, retries = 3, delayMs = 300) { for (let attempt = 1; attempt <= retries; attempt++) { try { return await task(); } catch (err) { if (attempt === retries) throw err; await new Promise((r) => setTimeout(r, delayMs * attempt)); } } }'
    },
    {
      id: 'code-go-http',
      title: 'Go — JSON Health Check Handler',
      text: 'func healthHandler(w http.ResponseWriter, r *http.Request) { w.Header().Set("Content-Type", "application/json") w.WriteHeader(http.StatusOK) _ = json.NewEncoder(w).Encode(map[string]any{"status": "ok", "uptimeSec": time.Since(startTime).Seconds()}) }'
    },
    {
      id: 'code-rust-iter',
      title: 'Rust — Iterator Filter & Sum',
      text: 'pub fn sum_valid_scores(scores: &[i32]) -> i32 { scores.iter().copied().filter(|&s| (0..=100).contains(&s)).sum() } fn main() { let sample = vec![85, 92, -5, 100, 78]; println!("Total: {}", sum_valid_scores(&sample)); }'
    },
    {
      id: 'code-bash-deploy',
      title: 'Bash — Safe Release Backup Script',
      text: 'set -euo pipefail TIMESTAMP=$(date +"%Y%m%d_%H%M%S") tar -czf "backups/release_${TIMESTAMP}.tar.gz" ./dist ./config.json echo "Backup verified: release_${TIMESTAMP}.tar.gz" && ls -lh backups/ | tail -n 5'
    },
    {
      id: 'code-sql-join',
      title: 'SQL — Monthly Cohort Revenue Join',
      text: 'SELECT c.region, COUNT(DISTINCT o.order_id) AS orders, SUM(o.total_amount) AS revenue FROM customers c INNER JOIN orders o ON o.customer_id = c.id WHERE o.created_at >= CURRENT_DATE - INTERVAL \'30 days\' GROUP BY c.region HAVING SUM(o.total_amount) > 10000;'
    },
    {
      id: 'code-js-group',
      title: 'JavaScript — Array GroupBy Utility',
      text: 'const groupBy = (items, keyFn) => items.reduce((acc, item) => { const key = keyFn(item); (acc[key] ??= []).push(item); return acc; }, {}); const byRole = groupBy(users, (u) => u.role || "member");'
    },
    {
      id: 'code-py-async',
      title: 'Python — Asyncio Gather Tasks',
      text: 'import asyncio async def fetch_batch(urls: list[str]) -> list[dict]: async with asyncio.TaskGroup() as tg: tasks = [tg.create_task(fetch_json(u)) for u in urls] return [t.result() for t in tasks]'
    },
    {
      id: 'code-ts-zod',
      title: 'TypeScript — Discriminated Union',
      text: 'type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; code: number }; function unwrap<T>(res: ApiResult<T>): T { if (res.ok) return res.data; throw new Error(`[${res.code}] ${res.error}`); }'
    }
  ];

  // 10 Procedural Dynamic Business / BPO Templates — fresh names, IDs, dates & numbers every run!
  const BIZ_TEMPLATES = [
    {
      id: 'biz-refund',
      title: 'Customer Support — Refund Confirmation (Dynamic)',
      template: 'Dear {{name}}, thank you for contacting Priority Support regarding Order #{{orderId}}. We have verified your refund of ${{amount}} and initiated an express transfer to your original payment method. Please allow 2 to 3 business days for the credit to appear on your statement. Reference Ticket {{ticket}} or call +1-800-{{phone}}.'
    },
    {
      id: 'biz-kpi',
      title: 'Quarterly Operations & KPI Brief (Dynamic)',
      template: 'Team, Q{{quarter}} operations in {{city}} closed with {{uptime}}% uptime and a {{pct}}% reduction in average ticket handling time. Our support specialists onboarded {{count}} enterprise accounts ahead of the {{date}} deadline. Next month, let us focus on automating invoice reconciliation and maintaining a satisfaction score above 94%.'
    },
    {
      id: 'biz-kickoff',
      title: 'Project Kickoff & Milestone Email (Dynamic)',
      template: 'Hi {{name}}, following today\'s alignment call with {{company}}, we have locked Phase {{phase}} deliverables for {{date}} at {{time}} IST. Design assets will be reviewed by 10:30 AM, followed by QA sign-off and staged rollout to {{pct}}% of production traffic. Please flag any blockers under Ticket {{ticket}}.'
    },
    {
      id: 'biz-invoice',
      title: 'Accounts Payable — Invoice Verification (Dynamic)',
      template: 'Hello {{name}}, please confirm receipt of Invoice #{{orderId}} issued by {{company}} for ${{amount}} covering {{count}} annual software licenses. Payment terms are Net 30 from {{date}}, with wire routing verified through our {{city}} treasury desk. Contact billing at ext. {{ext}} with any discrepancy.'
    },
    {
      id: 'biz-shipment',
      title: 'Logistics & Courier Dispatch Update (Dynamic)',
      template: 'Attention {{name}}: Shipment #{{orderId}} containing {{count}} pallet units departed our {{city}} fulfillment hub at {{time}}. Estimated arrival is {{date}}, insured for ${{amount}}. Please inspect all seals upon delivery and log confirmation against Reference {{ticket}} within 24 hours.'
    },
    {
      id: 'biz-sla',
      title: 'Enterprise SLA Incident Postmortem (Dynamic)',
      template: 'Summary for {{company}}: At {{time}} on {{date}}, automated monitors detected elevated latency affecting {{pct}}% of API requests in {{city}}. Engineers rerouted traffic within 14 minutes, restoring {{uptime}}% availability. Full root-cause documentation is attached under Case {{ticket}}.'
    },
    {
      id: 'biz-hr',
      title: 'HR Onboarding & Orientation Schedule (Dynamic)',
      template: 'Welcome aboard, {{name}}! Your orientation with {{company}} begins on {{date}} at {{time}} in our {{city}} office. Please bring photo ID and reference Onboarding ID {{orderId}}. During Week 1, you will complete security compliance, workstation setup, and meet all {{count}} members of your engineering squad.'
    },
    {
      id: 'biz-sales',
      title: 'B2B Renewal Proposal Summary (Dynamic)',
      template: 'Dear {{name}}, thank you for partnering with {{company}} over the past year. For your upcoming renewal on {{date}}, we are pleased to offer {{count}} seats at ${{amount}} total—reflecting a {{pct}}% loyalty discount. Reply with Quote #{{orderId}} approved to lock pricing before month-end.'
    },
    {
      id: 'biz-audit',
      title: 'Compliance & Quality Assurance Audit (Dynamic)',
      template: 'QA Audit Report #{{ticket}} ({{city}} Desk): Across {{count}} randomly sampled calls on {{date}}, team accuracy reached {{uptime}}%, exceeding our quarterly benchmark by {{pct}}%. Commendations to {{name}} for zero escalation errors. Next calibration workshop is scheduled for {{time}}.'
    },
    {
      id: 'biz-travel',
      title: 'Executive Travel & Itinerary Confirmation (Dynamic)',
      template: 'Itinerary confirmed for {{name}} (Booking #{{orderId}}): Departing {{city}} on {{date}} at {{time}}, hotel reservation prepaid at ${{amount}} under {{company}} corporate account. For itinerary modifications or airport transfer requests, call our 24/7 concierge at +1-800-{{phone}}.'
    }
  ];

  const DYN = {
    names: ['Ms. Sharma', 'Mr. Patel', 'Ms. Chen', 'Mr. Ramirez', 'Ms. Nair', 'Mr. Tanaka', 'Ms. Silva', 'Mr. Kulkarni', 'Ms. Kim', 'Mr. Verma', 'Ms. Laurent', 'Mr. Gupta'],
    companies: ['Apex Global', 'Horizon Systems', 'Meridian Tech', 'Vertex Cloud', 'Nova Logistics', 'Pinnacle FinServ', 'Solstice Digital', 'Aether Analytics'],
    cities: ['Bengaluru', 'Singapore', 'London', 'Toronto', 'Austin', 'Hyderabad', 'Tokyo', 'Sydney', 'Mumbai', 'Dublin'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function randRange(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function materializeBizPassage(tplObj) {
    const vars = {
      name: pick(DYN.names),
      company: pick(DYN.companies),
      city: pick(DYN.cities),
      orderId: `KF-${randRange(10400, 99850)}`,
      ticket: `SUP-${randRange(2100, 9899)}`,
      amount: `${randRange(85, 4850)}.${String(randRange(10, 95))}`,
      date: `${pick(DYN.months)} ${randRange(2, 28)}`,
      time: `${String(randRange(9, 17)).padStart(2, '0')}:${pick(['00', '15', '30', '45'])}`,
      pct: `${randRange(8, 34)}.${randRange(1, 9)}`,
      uptime: `99.${randRange(2, 9)}`,
      count: String(randRange(12, 640)),
      quarter: String(randRange(1, 4)),
      phase: String(randRange(1, 3)),
      ext: String(randRange(104, 899)),
      phone: `555-${String(randRange(1000, 9999))}`
    };
    const text = tplObj.template.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] || k);
    return { id: tplObj.id, title: tplObj.title, text };
  }

  global.KeyFlow.passages = {
    STORIES,
    GOVT_EXAMS,
    CODE_SNIPPETS,
    BIZ_TEMPLATES,
    materializeBizPassage
  };
})(window);
