import { GameDefinition } from '../types';

export const BUILT_IN_GAMES: GameDefinition[] = [
  {
    id: 'mars-colony',
    title: 'Mars Colony: Resource Crisis',
    tagline: 'Negotiate under pressure, manage hidden agendas, and prevent colony collapse.',
    category: 'Negotiation',
    minPlayers: 3,
    maxPlayers: 20,
    estimatedDurationMinutes: 25,
    bannerColor: 'from-amber-600 via-rose-600 to-purple-800',
    icon: '🚀',
    description:
      'Year 2042 on Mars Colony Base Alpha. A solar radiation storm has damaged auxiliary power and life-support modules. Each department head holds vital resources, but everyone has private survival quotas and secret instructions. Will the team collaborate for collective survival, or will departmental silos cause a catastrophe?',
    roles: [
      {
        id: 'oxygen-engineer',
        name: 'Oxygen & Scrubbing Chief',
        badge: '💨',
        color: '#38bdf8',
        publicDescription: 'Oversees the atmospheric scrubbers and oxygen generation plant.',
        secretBriefing:
          'Your primary sector scrubber has a micro-leak. You need at least 14 O2 tokens by the end of the simulation. Distrust the Power Grid Tech—they cut power to your pumps last week!',
        startingResources: { Oxygen: 16, Power: 2, Water: 4, Meds: 1 },
        objectives: [
          'End the session with at least 14 Oxygen tokens.',
          'Secure at least 6 Power tokens to keep backup scrubbers online.',
        ],
      },
      {
        id: 'hydroponics-farmer',
        name: 'Hydroponics & Agriculture Lead',
        badge: '🌱',
        color: '#4ade80',
        publicDescription: 'Manages the greenhouse domes producing food and recycled water.',
        secretBriefing:
          'The crops are wilting due to heat. You need 12 Water and 8 Power tokens immediately. The Colony Governor promised you emergency reserves that never materialized.',
        startingResources: { Oxygen: 3, Power: 3, Water: 15, Meds: 2 },
        objectives: [
          'Maintain at least 12 Water tokens for crop preservation.',
          'Acquire at least 8 Power tokens to keep UV lamps active.',
        ],
      },
      {
        id: 'power-tech',
        name: 'Nuclear & Grid Engineer',
        badge: '⚡',
        color: '#facc15',
        publicDescription: 'Controls the fission reactor and power battery distribution lines.',
        secretBriefing:
          'Reactor core #2 is overheating. You must stockpile at least 14 Power tokens and 6 Water tokens for cooling loops. Do not give away power cheaply!',
        startingResources: { Oxygen: 2, Power: 18, Water: 3, Meds: 1 },
        objectives: [
          'Retain at least 14 Power tokens to prevent emergency shutdown.',
          'Acquire 6 Water tokens for cooling exchangers.',
        ],
      },
      {
        id: 'medical-officer',
        name: 'Chief Medical Officer',
        badge: '💊',
        color: '#f43f5e',
        publicDescription: 'Oversees triage, quarantine, and crew health in the central infirmary.',
        secretBriefing:
          'Five crew members are in critical condition following the storm. If you do not have at least 10 Meds, 6 Oxygen, and 6 Water, you will be forced to enact triage protocol Alpha.',
        startingResources: { Oxygen: 3, Power: 2, Water: 3, Meds: 16 },
        objectives: [
          'Retain at least 10 Meds tokens.',
          'Secure 6 Oxygen and 6 Water tokens for ICU patients.',
        ],
      },
      {
        id: 'colony-governor',
        name: 'Colony Governor',
        badge: '🏛️',
        color: '#a855f7',
        publicDescription: 'Commander accountable to Earth Mission Control for overall colony survival.',
        secretBriefing:
          'Earth Mission Control informed you that if any single department falls below 5 vital tokens, the colony mission is deemed a failure and your contract is revoked. You must enforce balance!',
        startingResources: { Oxygen: 5, Power: 5, Water: 5, Meds: 5 },
        objectives: [
          'Ensure NO department ends with less than 5 of their primary resource.',
          'Keep your personal reserve above 16 total tokens of any kind.',
        ],
      },
    ],
    phases: [
      {
        id: 'briefing',
        title: 'Cycle 1: Damage Assessment & Secrets',
        subtitle: 'Review your role card, hidden quotas, and starting resources.',
        durationSeconds: 120,
        hostInstructions:
          'Introduce the scenario. Instruct participants to read their secret briefings carefully. Remind them that other players do not know their secret quotas!',
        participantInstructions:
          'Review your starting resource inventory and secret briefing card below. Plan your negotiation strategy before trading opens.',
        action: {
          type: 'none',
          prompt: 'Familiarize yourself with your objectives and inventory.',
        },
      },
      {
        id: 'trade-1',
        title: 'Cycle 2: Bilateral Department Trades',
        subtitle: 'Open negotiation floor—propose and accept resource exchanges.',
        durationSeconds: 300,
        hostInstructions:
          'Announce that the trading floor is now OPEN. Watch for players who form sub-alliances or hoard critical resources. Keep the time pressure visible!',
        participantInstructions:
          'Select another player from the trade list, choose resources to offer and request, and propose trades to reach your secret quotas.',
        action: {
          type: 'resource_trade',
          prompt: 'Propose and accept resource trades to fulfill your role objectives.',
          tradeableResources: ['Oxygen', 'Power', 'Water', 'Meds'],
        },
      },
      {
        id: 'crisis-event',
        title: 'Cycle 3: Solar Flare Breach (Crisis Decision)',
        subtitle: 'An unexpected solar pulse strikes Dome 4! Collective sacrifice or individual defense?',
        durationSeconds: 180,
        hostInstructions:
          'Dramatic alert! Read the crisis prompt to the room. Each player must secretly decide whether to contribute resources to the common shield or fortify their personal sector.',
        participantInstructions:
          'Crisis Dilemma: Will you donate 2 Power and 2 Oxygen to the Colony Emergency Shield, or keep them to protect your own sector score?',
        action: {
          type: 'dilemma',
          prompt: 'Select your emergency action during the solar flare breach:',
          options: [
            'Donate 2 Power & 2 Oxygen to the Common Shield (Cooperative)',
            'Fortify my department and keep all resources (Protective)',
            'Divert resources to assist the Medical Ward (Altruistic)',
          ],
        },
      },
      {
        id: 'final-trade',
        title: 'Cycle 4: Final Trade & Emergency Synthesis',
        subtitle: 'Last chance to balance the life support grid before inspection.',
        durationSeconds: 240,
        hostInstructions:
          'Final 4 minutes! Encourage rapid deal-making. Warn them that after this step, the colony audit reveals all secrets and scores.',
        participantInstructions:
          'Make your final trades. When the timer expires, the status of every department and the colony as a whole will be calculated.',
        action: {
          type: 'resource_trade',
          prompt: 'Execute your final emergency exchanges before life-support systems lock.',
          tradeableResources: ['Oxygen', 'Power', 'Water', 'Meds'],
        },
      },
    ],
    debrief: {
      overview:
        'The Mars Colony simulation highlights how hidden individual incentives, information silos, and stress affect team cooperation in high-stakes environments.',
      reflectionQuestions: [
        'When did you notice a conflict between your personal secret quota and the colony’s collective survival?',
        'How did trust (or lack of trust) evolve as the timer ticked down?',
        'Did anyone hoard resources, and what was the ripple effect on other departments?',
        'How does this mirror real-world organizational silos (e.g. Sales vs Engineering vs Compliance)?',
      ],
      keyTakeaways: [
        'Win-Win vs. Zero-Sum: Optimization of individual metrics often sub-optimizes the entire organization.',
        'Psychological Safety & Transparency: Concealing vulnerabilities creates artificial scarcity and paranoia.',
        'Crisis Behavior: Under high time pressure, humans naturally regress to protecting their own silo unless strong shared vision is established.',
      ],
      facilitatorTips: [
        'Call on the Governor first to share their perspective on trying to manage conflicting demands.',
        'Ask the Medical Officer and Oxygen Chief to reveal what they secretly kept hidden.',
        'Relate the simulation directly to the client company’s cross-functional challenges.',
      ],
    },
  },
  {
    id: 'six-hats',
    title: 'Six Thinking Hats: Strategic Innovation',
    tagline: 'Deconstruct a tough challenge from 6 cognitive perspectives to eliminate groupthink.',
    category: 'Creativity',
    minPlayers: 6,
    maxPlayers: 30,
    estimatedDurationMinutes: 30,
    bannerColor: 'from-blue-600 via-emerald-600 to-amber-600',
    icon: '🎩',
    description:
      'Based on Edward de Bono’s legendary Six Thinking Hats framework. The team must tackle a major challenge (e.g., launching an AI disruption or radical product overhaul). Each participant is assigned a specific cognitive hat and must debate strictly from that perspective before synthesizing a bulletproof strategy.',
    roles: [
      {
        id: 'white-hat',
        name: 'White Hat (Facts & Data)',
        badge: '📊',
        color: '#f8fafc',
        publicDescription: 'Objective, neutral, and data-driven. Focuses on information needed vs known.',
        secretBriefing:
          'Stick strictly to verifiable facts, data gaps, numbers, and objective realities. Reject opinions or emotional arguments without hard metrics.',
        objectives: [
          'Highlight missing data and objective constraints.',
          'Keep the team grounded in measurable facts.',
        ],
      },
      {
        id: 'red-hat',
        name: 'Red Hat (Emotion & Gut Feeling)',
        badge: '❤️',
        color: '#ef4444',
        publicDescription: 'Intuitive, gut-feeling, customer sentiment, and unvetted emotions.',
        secretBriefing:
          'Express how customers, employees, or stakeholders will FEEL. Do not justify your emotions with logic—state your pure instinct and visceral reactions.',
        objectives: [
          'Voice unexpressed fears, excitement, and instincts.',
          'Represent customer empathy and emotional resonance.',
        ],
      },
      {
        id: 'black-hat',
        name: 'Black Hat (Risk & Devil’s Advocate)',
        badge: '🛡️',
        color: '#334155',
        publicDescription: 'Critical judgment, caution, legal risks, vulnerabilities, and worst-case scenarios.',
        secretBriefing:
          'Your job is to spot fatal flaws, security hazards, budget blowouts, and why this could fail miserably. Protect the company from blind optimism!',
        objectives: [
          'Identify top 3 critical risks and regulatory hurdles.',
          'Challenge assumptions ruthlessly but constructively.',
        ],
      },
      {
        id: 'yellow-hat',
        name: 'Yellow Hat (Optimism & Value)',
        badge: '☀️',
        color: '#eab308',
        publicDescription: 'Positive vision, high-yield opportunities, long-term upside, and feasibility.',
        secretBriefing:
          'Focus relentlessly on the best-case outcomes, unlocked value, competitive edge, and why this bold move will succeed.',
        objectives: [
          'Articulate the transformative payoff and silver linings.',
          'Counteract cynicism with actionable opportunities.',
        ],
      },
      {
        id: 'green-hat',
        name: 'Green Hat (Creative Provocateur)',
        badge: '💡',
        color: '#22c55e',
        publicDescription: 'Wild ideas, disruptive alternatives, lateral leaps, and unconventional thinking.',
        secretBriefing:
          'Break conventional rules. Propose crazy ideas, lateral crossovers, and bold "what if" experiments that nobody else dare suggest.',
        objectives: [
          'Propose at least two unconventional or disruptive angles.',
          'Spark fresh thinking beyond the status quo.',
        ],
      },
      {
        id: 'blue-hat',
        name: 'Blue Hat (Process & Conductor)',
        badge: '🧠',
        color: '#3b82f6',
        publicDescription: 'Orchestrator, synthesis master, keeps time, and structures the final consensus.',
        secretBriefing:
          'You manage the conversation flow. Ensure all hats get equal airtime, summarize emerging patterns, and drive toward clear next steps.',
        objectives: [
          'Synthesize conflicting perspectives into a coherent plan.',
          'Prevent participants from slipping out of character.',
        ],
      },
    ],
    phases: [
      {
        id: 'framing',
        title: 'Step 1: Problem Briefing & Hat Embodiment',
        subtitle: 'Understand the strategic challenge and adopt your hat’s mindset.',
        durationSeconds: 180,
        hostInstructions:
          'Present the challenge statement to the room (e.g., "How should our organization adopt generative AI over the next 12 months?"). Remind everyone to embody their assigned hat 100%.',
        participantInstructions:
          'Read the challenge statement and review your hat’s core perspective. Formulate your opening argument exclusively through your hat’s lens.',
        action: {
          type: 'none',
          prompt: 'Absorb the challenge through your designated cognitive perspective.',
        },
      },
      {
        id: 'ideation',
        title: 'Step 2: Perspective Idea Generation',
        subtitle: 'Submit your top ideas, risks, or observations strictly through your assigned hat.',
        durationSeconds: 300,
        hostInstructions:
          'Encourage participants to submit concise, punchy cards matching their hat color. Watch the live submission wall populate on your screen.',
        participantInstructions:
          'Submit your top insights through your hat lens. What does your hat demand the team pay attention to?',
        action: {
          type: 'text_submission',
          prompt: 'Enter your perspective note (e.g. Fact, Gut Feeling, Risk, Idea, or Benefit):',
          placeholder: 'Type your perspective here...',
        },
      },
      {
        id: 'voting',
        title: 'Step 3: Multi-Perspective Priority Dot Voting',
        subtitle: 'Vote on the most critical cards submitted across all hat categories.',
        durationSeconds: 240,
        hostInstructions:
          'Open voting. Participants have 3 dot votes each to cast on the most important points across ALL hats.',
        participantInstructions:
          'Review the team submissions. Cast your 3 dot votes on the points that MUST be included in the final roadmap.',
        action: {
          type: 'dot_voting',
          prompt: 'Cast your 3 votes on the top insights across the room:',
          maxVotes: 3,
        },
      },
      {
        id: 'synthesis',
        title: 'Step 4: Blue Hat Action Plan Synthesis',
        subtitle: 'Assemble the final balanced solution integrating all perspectives.',
        durationSeconds: 300,
        hostInstructions:
          'Ask the Blue Hats to lead the room discussion, turning the highest-voted points into 3 concrete immediate action items.',
        participantInstructions:
          'Collaborate with the Blue Hats to refine the final 3 consensus action steps.',
        action: {
          type: 'none',
          prompt: 'Participate in the live synthesis discussion.',
        },
      },
    ],
    debrief: {
      overview:
        'Six Thinking Hats prevents emotional hijack and departmental territorialism by forcing structured cognitive rotation.',
      reflectionQuestions: [
        'How did it feel being forced to argue from a perspective that wasn’t your natural instinct?',
        'Did the Black Hat (Risk) prevent a bad mistake, or did it risk stifling the Green Hat (Creative)? How do you balance both?',
        'In daily meetings, which hat is usually over-represented, and which hat is consistently silenced?',
      ],
      keyTakeaways: [
        'Separation of Ego from Argument: When everyone plays an assigned role, critique feels constructive rather than personal.',
        'Parallel Thinking vs. Argumentation: Instead of debating A vs B, the entire room explores the same angle together.',
        'Balanced Decisions: A robust decision requires fact (White), feeling (Red), risk (Black), optimism (Yellow), creativity (Green), and governance (Blue).',
      ],
      facilitatorTips: [
        'Point out when participants accidentally broke character during the exercise.',
        'Highlight how quiet participants were empowered by having a dedicated role.',
      ],
    },
  },
  {
    id: 'agile-bridge',
    title: 'The Agile Island Bridge',
    tagline: 'Experience why waterfall handoffs fail and rapid feedback loops win.',
    category: 'Agile & Teamwork',
    minPlayers: 4,
    maxPlayers: 24,
    estimatedDurationMinutes: 20,
    bannerColor: 'from-cyan-600 via-indigo-600 to-teal-700',
    icon: '🌉',
    description:
      'Two island communities urgently require a connecting bridge. However, the client’s requirements keep shifting, architects can only speak in diagrams, and builders must execute with limited resources. This simulation delivers an unforgettable lesson in agile iteration vs waterfall silos.',
    roles: [
      {
        id: 'client',
        name: 'The Visionary Client',
        badge: '💼',
        color: '#06b6d4',
        publicDescription: 'Provides funding and initial user requirements.',
        secretBriefing:
          'Your board of directors keeps changing priorities! In Sprint 1, you want a pedestrian walkway. In Sprint 2, you suddenly demand heavy rail cargo lanes!',
        objectives: [
          'Ensure the final delivered bridge handles surprise commercial cargo.',
          'Never approve a design without challenging at least one specification.',
        ],
      },
      {
        id: 'architect',
        name: 'The Chief Architect',
        badge: '📐',
        color: '#8b5cf6',
        publicDescription: 'Translates client wishes into technical specifications.',
        secretBriefing:
          'You love complex, elegant engineering. You secretly despise cutting corners and will resist builder requests to simplify structural geometry.',
        objectives: [
          'Maintain high aesthetic and structural integrity standards.',
          'Act as the sole communication link between Client and Builders.',
        ],
      },
      {
        id: 'builder',
        name: 'The Lead Builder',
        badge: '🔨',
        color: '#f97316',
        publicDescription: 'Executes physical construction and manages concrete/steel constraints.',
        secretBriefing:
          'Your material supply chain is delayed. You cannot build what the architect originally designed without a 40% reduction in scope or immediate overtime.',
        objectives: [
          'Deliver a functioning span within strict resource budgets.',
          'Push back on unrealistic scope creep.',
        ],
      },
      {
        id: 'quality-auditor',
        name: 'The Safety & Quality Auditor',
        badge: '🔍',
        color: '#10b981',
        publicDescription: 'Conducts safety inspections and compliance audits.',
        secretBriefing:
          'You hold absolute veto power. If safety margins drop below standard, you must halt construction regardless of budget or deadlines.',
        objectives: [
          'Enforce environmental and load-bearing safety protocols.',
          'Verify every sprint delivery against certified checklists.',
        ],
      },
    ],
    phases: [
      {
        id: 'sprint-1-reqs',
        title: 'Sprint 1: The Initial Handover (Waterfall Trap)',
        subtitle: 'Client explains specifications to Architect; Architect instructs Builders.',
        durationSeconds: 240,
        hostInstructions:
          'Enforce strict communication rules: Builders CANNOT speak directly to the Client. All communication must funnel through the Architect!',
        participantInstructions:
          'Follow the designated communication protocol. Submit your sprint commitment.',
        action: {
          type: 'text_submission',
          prompt: 'Submit your department’s Sprint 1 specification or question:',
          placeholder: 'Enter specifications or constraints...',
        },
      },
      {
        id: 'scope-creep',
        title: 'Sprint 2: The Mid-Project Pivot',
        subtitle: 'The Client’s board issues a radical scope change: Rail freight addition!',
        durationSeconds: 240,
        hostInstructions:
          'Drop the bombshell! Read the scope change alert. Watch the Architect and Builder scramble to adapt under time pressure.',
        participantInstructions:
          'How does your role respond to the sudden scope change? Choose your adaptation strategy.',
        action: {
          type: 'dilemma',
          prompt: 'Select your team’s adaptation strategy for the freight pivot:',
          options: [
            'Reject the change: Stick to the original signed contract (Pure Waterfall)',
            'Absorb the change: Cut non-essential features and re-architect immediately (Agile Pivot)',
            'Demand 2x budget & extended deadline before touching the blueprint',
          ],
        },
      },
      {
        id: 'retrospective',
        title: 'Sprint 3: The Integrated Sprint Review',
        subtitle: 'All roles break communication barriers and inspect the final outcome together.',
        durationSeconds: 180,
        hostInstructions:
          'Remove all communication restrictions! Invite everyone into an open agile retrospective.',
        participantInstructions:
          'Inspect the delivered design against client expectations and safety checklists.',
        action: {
          type: 'none',
          prompt: 'Participate in the joint inspection.',
        },
      },
    ],
    debrief: {
      overview:
        'The Island Bridge vividly demonstrates the friction of telephone-game handoffs, late-stage scope shifts, and the immense power of direct cross-functional communication.',
      reflectionQuestions: [
        'How did it feel when the client could only talk to the architect, and builders were kept in the dark?',
        'What happened when the mid-project pivot occurred? Who felt the most pressure?',
        'How would this project have progressed if all four roles sat together in daily standups from Day 1?',
      ],
      keyTakeaways: [
        'Individuals and Interactions over Processes and Tools: Direct conversations prevent costly misunderstandings.',
        'Responding to Change over Following a Plan: Change is inevitable; agile contracts and architectures embrace adaptation.',
        'Frequent Delivery Beats Grand Unveiling: Early feedback loops catch flawed assumptions before they become fatal.',
      ],
      facilitatorTips: [
        'Ask the builders to describe how frustrating it was waiting for architectural handoffs.',
        'Tie this to the team’s current sprint cadence and client feedback mechanisms.',
      ],
    },
  },
  {
    id: 'beer-game',
    title: 'The MIT Beer Distribution Game',
    tagline: 'Experience the Bullwhip Effect, system delays, and supply chain oscillation.',
    category: 'Operations & Supply Chain',
    minPlayers: 4,
    maxPlayers: 24,
    estimatedDurationMinutes: 30,
    bannerColor: 'from-amber-500 via-orange-600 to-yellow-700',
    icon: '🍺',
    description:
      'The legendary management flight simulator created by Jay Forrester and John Sterman at MIT Sloan. Four sectors (Retailer, Wholesaler, Distributor, Factory) manage beer inventories and orders across a 4-week round-trip supply delay. Holding costs are $0.50/case/week, and backlogs cost $1.00/case/week. When consumer demand steps from 4 to 8 cases, will your team keep inventory low, or will the Bullwhip Effect cause catastrophic gluts and shortages?',
    roles: [
      {
        id: 'retailer',
        name: 'The Beer Retailer',
        badge: '🏪',
        color: '#38bdf8',
        publicDescription: 'Directly sells beer to the thirsty public. Receives actual consumer demand.',
        secretBriefing:
          'You hold 12 cases in stock. Deliveries from the Wholesaler take 2 weeks to arrive, and your order slips take 2 weeks to reach them. Keep inventory lean ($0.50/case) without running costly backlogs ($1.00/case)! Do not discuss orders with upstream partners.',
        objectives: [
          'Satisfy customer demand with minimal backlogs.',
          'Avoid building up expensive dead inventory.',
        ],
      },
      {
        id: 'wholesaler',
        name: 'The Regional Wholesaler',
        badge: '🚚',
        color: '#4ade80',
        publicDescription: 'Supplies regional retail stores with pallet shipments.',
        secretBriefing:
          'You cannot see the end customer; you only see orders sent by the Retailer. Shipments from the Distributor take 2 weeks to arrive. If the retailer suddenly orders big, do you order big too? Do not communicate with other tiers.',
        objectives: [
          'Buffer demand between Distributor and Retailers.',
          'Minimize total holding and backlog costs.',
        ],
      },
      {
        id: 'distributor',
        name: 'The Main Distributor',
        badge: '🏢',
        color: '#facc15',
        publicDescription: 'Acts as the logistical hub between the Brewery Factory and Wholesalers.',
        secretBriefing:
          'You sit deep in the supply pipeline. Your order slips take 2 weeks to reach the Factory, and their brewed beer takes 2 weeks to reach your warehouse. Beware of over-ordering when backlogs surge!',
        objectives: [
          'Manage safety stock against distributor lead times.',
          'Prevent supply chain whiplash.',
        ],
      },
      {
        id: 'factory',
        name: 'The Brewery Factory',
        badge: '🏭',
        color: '#f43f5e',
        publicDescription: 'Brews and bottles beer based on distributor production requests.',
        secretBriefing:
          'You control the brew vats. Beer ordered this week takes 2 weeks of fermentation and bottling before entering your finished goods inventory. If you over-produce, your warehouse will overflow with massive holding penalties!',
        objectives: [
          'Schedule brewing runs to meet distributor demand.',
          'Avoid warehouse overload when the demand wave subsides.',
        ],
      },
    ],
    phases: [
      {
        id: 'orientation',
        title: 'Step 1: Pipeline Orientation & Equilibrium',
        subtitle: 'Understand the 4-week roundtrip delay, holding costs ($0.50), and backlog penalty ($1.00).',
        durationSeconds: 180,
        hostInstructions:
          'Explain the linear supply chain: Retailer -> Wholesaler -> Distributor -> Factory. Strictly enforce the rule: NO TALKING between sectors! Review the cost formula ($0.50/case inventory holding, $1.00/case backlog penalty). Tell them the game starts in equilibrium with 4 cases/week.',
        participantInstructions:
          'Review your sector position, starting inventory (12 cases), and shipping delays. You will decide how many cases to order each simulated week.',
        action: {
          type: 'none',
          prompt: 'Inspect your sector supply pipeline.',
        },
      },
      {
        id: 'operations',
        title: 'Step 2: Weekly Supply Chain Operations',
        subtitle: 'Receive incoming shipments, fulfill customer demand, and submit your weekly order.',
        durationSeconds: 0,
        hostInstructions:
          'Guide the room through the weekly rounds. Remind players: "Only order what you think you need!" Watch for panic-ordering as backlogs start to climb around Week 6-8.',
        participantInstructions:
          'Each week, review your incoming delivery, check customer orders, and decide how many cases to order from your supplier.',
        action: {
          type: 'beer_game_round',
          prompt: 'Enter cases of beer to order for next week (0-99):',
        },
      },
    ],
    debrief: {
      overview:
        'The MIT Beer Game exposes the Bullwhip Effect: how rational, well-intentioned decisions at local levels generate massive system-wide oscillations when feedback delays and siloed communication exist.',
      reflectionQuestions: [
        'When customer orders spiked, what did you assume happened to consumer demand? (Reveal: Demand only jumped from 4 to 8 once!)',
        'At what week did you begin panic-ordering, and when did the delayed beer finally arrive to drown your warehouse?',
        'Who did you blame during the game (the customer, your supplier, or your partner)? How does this mirror corporate blame culture?',
        'How does real-time demand transparency (e.g. Point-of-Sale data sharing, Vendor Managed Inventory) eliminate the Bullwhip Effect?',
      ],
      keyTakeaways: [
        'Structure Generates Behavior: Flawed system dynamics (delays + silos) force intelligent managers into disastrous boom-and-bust cycles.',
        'Misperception of Feedback: Humans systematically underestimate pipeline delays and place phantom orders.',
        'Information Visibility over Siloed Forecasting: Sharing actual consumer demand upstream eliminates 80%+ of supply chain oscillations.',
      ],
      facilitatorTips: [
        'Do not reveal the customer demand was constant at 8 until the debrief chart is displayed!',
        'Ask the Factory how stressful it was trying to guess what the Retailer was doing.',
        'Compare total team costs across supply chain teams in the room.',
      ],
    },
  },
];
