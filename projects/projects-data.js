/*
 * Project data. One entry per project; rendered by project.html#<slug> (project.html?p=<slug> also works).
 * Source of truth: Resume_temp.pdf. Only put facts from the resume here.
 *
 * kind: 'game'    -> Steam-style store page
 *       'project' -> case-study page
 *
 * Media files live in project-assets/{portrait,preview,highlight}/<slug>/.
 * preview items: { type: 'image', file } | { type: 'video', file, poster? } | { type: 'youtube', id }
 * videos (player/community videos): { url: 'https://youtu.be/...', title, by }
 * stats (games only): [['1M+', 'MAU'], ...] shown as a strip under the media.
 */
window.PROJECTS = [
  {
    slug: 'nebula-disorientation',
    kind: 'game',
    title: 'Nebula Disorientation',
    tagline: 'A 2D sci-fi roguelike shooter with machine learning, built as my thesis project.',
    color: 'var(--sk-pink)',
    genres: ['Roguelike', 'Shooter', 'Mid-core', 'Sci-fi', '2D'],
    facts: [
      ['Developer', 'Nguyen Gia Huy (Lothy) + 1 developer'],
      ['Game design', '1 game designer'],
      ['Team size', '3 people'],
      ['Engine', 'Unity'],
      ['Data', 'SQLite'],
      ['Timeline', 'Jun 2023 – Dec 2023'],
      ['Project type', 'Thesis project'],
      ['Tools', 'Jira, Confluence, Git'],
    ],
    about: [
      'Nebula Disorientation is a 2D Roguelike Mid-core Shooting game using Unity Engine, SQLite and Machine Learning, set in a sci-fi context.',
      'The team had 3 people: 1 game designer and 2 game developers. I was one of the main game developers, and I also took part in designing the game\'s algorithm.',
    ],
    highlights: [
      { title: 'Game systems', text: 'I developed the game systems and took part in designing the game\'s algorithm.', image: 'systems.jpg' },
      { title: 'Gameplay & UI', text: 'I developed the gameplay and the game UIs.', image: 'gameplay.jpg' },
      { title: 'Machine learning', text: 'The game uses machine learning, and I trained the model as part of the project.', image: 'ml.jpg' },
    ],
    preview: [],
    videos: [],
    links: [
      { label: 'Watch the demo', url: 'https://drive.google.com/file/d/1BYHlFom7WwRyOjv2n_13CBxIVbuhnkVS/view?usp=sharing' },
    ],
  },
  {
    slug: 'collect-a-keycap',
    kind: 'game',
    title: 'Collect a Keycap',
    tagline: 'A casual Roblox simulator about collecting and trading rare keycaps.',
    color: 'var(--sk-yellow)',
    genres: ['Simulator', 'Casual', 'Trading', 'Roblox'],
    stats: [['1M+', 'MAU'], ['49K+', 'DAU'], ['20.5 min', 'avg playtime'], ['5M+', 'Robux revenue'], ['11.03%', 'Day 1 retention']],
    statsNote: 'Over a three-month period.',
    facts: [
      ['Studio', 'Rivrs'],
      ['Platform', 'Roblox'],
      ['Language', 'Lua (Luau)'],
      ['Role', 'Main game developer'],
      ['Timeline', 'Nov 2025 – Feb 2026'],
    ],
    about: [
      'Collect a Keycap is a casual simulator game where players collect and trade rare keycaps to accomplish their achievements and reach the highest place on the leaderboard.',
      'I developed and maintained the game on Roblox as the main game developer. Over a three-month period it reached 1M+ MAU, 49K+ DAU and a 20.5-minute average playtime, with 5M+ Robux in total revenue and 11.03% Day 1 retention.',
    ],
    highlights: [
      { title: 'Collect & trade', text: 'Players collect and trade rare keycaps to complete their achievements.', image: 'collect.jpg' },
      { title: 'Leaderboard', text: 'The goal is to reach the highest place on the leaderboard.', image: 'leaderboard.jpg' },
      { title: 'Systems & performance', text: 'I developed the gameplay systems and did the performance optimization.', image: 'systems.jpg' },
    ],
    preview: [],
    videos: [],
    links: [
      { label: 'Play on Roblox', url: 'https://www.roblox.com/games/83282933434146/Collect-a-Keycap' },
    ],
  },
  {
    slug: 'parkour-hunter',
    kind: 'game',
    title: 'Parkour Hunter',
    tagline: 'An AAA RPG that mixes monster hunting with parkour.',
    color: 'var(--sk-violet)',
    genres: ['RPG', 'Action', 'Parkour', 'Monster hunting'],
    facts: [
      ['Studio', 'Rivrs'],
      ['Inspired by', 'Monster Hunter series'],
    ],
    about: [
      'Parkour Hunter is an AAA RPG that combines hunting monsters with parkour activity, inspired by the Monster Hunter series. It is a project at Rivrs.',
    ],
    highlights: [],
    preview: [],
    videos: [],
    links: [],
  },
  {
    slug: 'arcane-odyssey',
    kind: 'game',
    title: 'Arcane Odyssey',
    tagline: 'An offline 3D top-down action roguelike with a four-member party.',
    color: 'var(--sk-pink)',
    genres: ['Roguelike', 'Action', 'Top-down', '3D', 'Offline'],
    facts: [
      ['Developer', 'Nguyen Gia Huy (Lothy)'],
      ['Team size', '1 person'],
      ['Engine', 'Unity'],
      ['Timeline', 'Oct 2026 – Current'],
      ['Project type', 'Personal project'],
      ['AI tools', 'ChatGPT, Tencent HY3D, Claude Code, Atlassian MCP'],
      ['Other tools', 'Blender'],
    ],
    about: [
      'Arcane Odyssey is an offline 3D top-down action roguelike. Players recruit and develop a roster of characters, assemble a four-member party, and battle through multiple realms.',
      'During each run, players collect Arcane Blessings, upgrade character abilities, and build powerful synergies to overcome increasingly challenging enemies and bosses.',
    ],
    highlights: [
      { title: 'Roster & party', text: 'Recruit and develop a roster of characters, then assemble a four-member party.', image: 'party.jpg' },
      { title: 'Arcane Blessings', text: 'Collect Arcane Blessings during each run, upgrade abilities and build powerful synergies.', image: 'blessings.jpg' },
      { title: 'AI-assisted workflow', text: 'Built with Unity using a modern AI-assisted workflow. ChatGPT helps with Game Design Documents, system planning and visual ideation, and Tencent HY3D generates 3D models. Claude Code is used for Unity development and iteration, Blender for model refinement, rigging and animation, and Atlassian MCP for planning and management.', image: 'workflow.jpg' },
    ],
    preview: [],
    videos: [],
    links: [
      { label: 'Play the demo', url: 'https://lothy-game-dev.itch.io/arcane-odyssey' },
    ],
  },
  {
    slug: 'rosvile-adventure',
    kind: 'game',
    title: 'Rosvile Adventure',
    tagline: 'A 2D pixel-art action RPG across six interconnected realms.',
    color: 'var(--sk-yellow)',
    genres: ['Action RPG', 'Pixel art', 'Fantasy', '2D'],
    facts: [
      ['Developer', 'Nguyen Gia Huy (Lothy)'],
      ['Team size', '1 person (solo)'],
      ['Engine', 'Unity (C#)'],
      ['Timeline', 'Jul 2025 – Current'],
      ['Project type', 'Personal project'],
      ['Built on', 'RPG Systems Demo'],
      ['Design docs', 'Atlassian'],
    ],
    about: [
      'Rosvile Adventure is a 2D pixel-art action RPG developed with Unity and C#, set in a medieval fantasy world. Players explore six interconnected realms, battle powerful enemies, develop unique characters, and uncover a branching narrative inspired by various historical civilizations and mythologies.',
      'The game is built on my RPG Systems Demo, with more polished UI and gameplay.',
    ],
    highlights: [
      { title: 'Six interconnected realms', text: 'Explore a medieval fantasy world split into six interconnected realms.', image: 'realms.jpg' },
      { title: 'Characters & combat', text: 'Battle powerful enemies and develop unique characters.', image: 'combat.jpg' },
      { title: 'Branching narrative', text: 'The story branches, and draws on various historical civilizations and mythologies.', image: 'story.jpg' },
      { title: 'Made by hand', text: 'I work as the solo developer: I design detailed GDDs in Atlassian, create the 2D pixel assets by hand, and code most features by hand. Only repetitive code is written with the help of AI.', image: 'making.jpg' },
    ],
    preview: [],
    videos: [],
    links: [],
  },
  {
    slug: 'rpg-systems-demo',
    kind: 'game',
    title: 'RPG Systems Demo',
    tagline: 'A demo of common, reusable RPG systems.',
    color: 'var(--sk-violet)',
    genres: ['RPG', 'Systems', 'Demo'],
    facts: [
      ['Developer', 'Nguyen Gia Huy (Lothy)'],
      ['Team size', '1 person'],
      ['Timeline', 'Jul 2024 – Jun 2025'],
      ['Project type', 'Personal project'],
    ],
    about: [
      'A demo of common, reusable RPG systems, covering both character systems and gameplay systems.',
      'The demo includes a simple FTUE for the controls and a simple quest for a boss fight. Rosvile Adventure is built on top of it.',
    ],
    highlights: [
      { title: 'Character systems', text: 'Stats, Equipment, Inventory, Skills, Normal Attack Chains and more.', image: 'character.jpg' },
      { title: 'Gameplay systems', text: 'Quests, Dialogue, Behaviour Tree, FTUE and more.', image: 'gameplay.jpg' },
    ],
    preview: [],
    videos: [],
    links: [],
  },
  {
    slug: 'transfer-rl-html-css',
    kind: 'project',
    title: 'Transfer — RL for HTML/CSS Generation',
    tagline: 'Research on using reinforcement learning to improve generated HTML and Tailwind CSS.',
    color: 'var(--sk-cyan)',
    stack: ['Qwen2.5-Coder-1.5B', 'LoRA', 'PPO', 'Playwright', 'Flask', 'Tailwind CSS'],
    meta: [
      ['Type', 'Thesis research project'],
      ['Timeline', 'Jan 2026 – Jul 2026'],
      ['Topic', 'Reinforcement learning, code generation'],
    ],
    metrics: [],
    sections: [
      { title: 'Overview', body: [
        'Transfer — Reinforcement Learning Integration for Automatic HTML/CSS Generation and Evaluation is a research project. It investigates how reinforcement learning can improve the quality of HTML and Tailwind CSS code generation after supervised fine-tuning.',
        'It aims to improve generated interfaces through automated evaluation and feedback, rather than relying only on training data.',
      ] },
      { title: 'Approach', list: [
        'Qwen2.5-Coder-1.5B, fine-tuned with LoRA.',
        'PPO (reinforcement learning) to improve HTML and Tailwind CSS generation.',
      ] },
      { title: 'Automated evaluation', body: ['An evaluation pipeline built on Playwright assesses code validity, layout, responsiveness, accessibility and UX. The evaluation scores are the reward signals used to optimize the model.'] },
      { title: 'Web app', body: ['A Flask web application supports generation, training and evaluation.'] },
    ],
    preview: [],
    links: [],
  },
  {
    slug: 'awaji-cdp',
    kind: 'project',
    title: 'Awaji CDP',
    tagline: 'A customer data platform moving data from many APIs into one AWS hub.',
    color: 'var(--sk-cyan)',
    stack: ['Python', 'AWS Lambda', 'Step Functions', 'S3', 'ETL'],
    meta: [
      ['Type', 'Company project · Pasona Tech Da Nang'],
      ['Timeline', 'Jun 2024 – Oct 2024'],
      ['Team', 'Dev team of 7'],
      ['Role', 'Core developer'],
    ],
    metrics: [['7', 'person dev team']],
    sections: [
      { title: 'Overview', body: [
        'A Data Platform that transfers customers\' data from multiple API servers to a single AWS server in Awaji Island, Japan.',
        'The project follows an ETL process using Python and AWS services including Lambda functions, Step Functions and S3.',
      ] },
      { title: 'My role', list: [
        'Core developer of the process.',
        'Designed the source-code infrastructure and wrote the code.',
        'Gave solutions and best practices for the team.',
        'Handed over and guided other developers on the technical side of the project.',
      ] },
    ],
    preview: [],
    links: [],
  },
  {
    slug: 'lip-sync-ai-companion',
    kind: 'project',
    title: 'Lip Sync AI Companion',
    tagline: 'An AI companion that speaks and lip-syncs in near real time.',
    color: 'var(--sk-violet)',
    stack: ['Python', 'FastAPI', 'PyTorch', 'Transformers', 'Unity', 'C#', 'TTS'],
    meta: [
      ['Type', 'Personal project'],
      ['Timeline', 'Apr 2025 – Aug 2026'],
      ['Team', 'Solo'],
      ['Role', 'Developer (backend + Unity client)'],
    ],
    metrics: [['0.5–1.5s', 'text to lip-sync delay']],
    sections: [
      { title: 'Overview', body: ['An AI companion made of two parts: a Python backend (FastAPI, PyTorch, Transformers) and a Unity (C#) frontend.'] },
      { title: 'How it works', list: [
        'The backend API generates a voice from text with text-to-speech (TTS) models.',
        'It also processes text-to-visemes (TTV), which the frontend needs to perform the lip-syncing.',
        'The Unity client shows the lip-sync almost in real time after the text is entered.',
      ] },
      { title: 'What I built', list: [
        'Scripts that handle several TTS models and libraries (espeak, speecht5, pyttsx3), plus TTV, as an API.',
        'The Unity scripts that handle and show the lip-sync.',
      ] },
    ],
    preview: [],
    links: [],
  },
];
