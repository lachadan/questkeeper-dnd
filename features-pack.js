// QuestKeeper Expansion Module:
// 1. Web Audio Kid-Friendly Soundboard (zero external assets, works offline!)
// 2. One-Click Kid-Safe Encounter Builder (uses 2024 CR/monster presets)
// 3. Collectible Hero Badges Catalog
// 4. Private GitHub Gist Cloud Sync (Laptop <-> Phone / Tablet)

window.QUESTKEEPER_FEATURES = (() => {
  // ========================
  // 1. WEB AUDIO SOUNDBOARD
  // ========================
  let audioCtx = null;
  let muted = false;

  function ctx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, startOffset, duration, type = 'triangle', gainVal = 0.22, slideTo = null) {
    const c = ctx();
    if (!c || muted) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(startOffset, duration, gainVal = 0.18, highpass = 800) {
    const c = ctx();
    if (!c || muted) return;
    const now = c.currentTime + startOffset;
    const bufSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpass;
    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  const SOUNDS = [
    { id: 'nat20', label: '🎉 Nat 20 Fanfare', play() {
      tone(523.25, 0.00, 0.14, 'triangle', 0.25);
      tone(659.25, 0.11, 0.14, 'triangle', 0.25);
      tone(783.99, 0.22, 0.16, 'triangle', 0.26);
      tone(1046.5, 0.35, 0.45, 'triangle', 0.28);
      tone(523.25, 0.35, 0.45, 'sine', 0.15);
    }},
    { id: 'nat1', label: '🤡 Nat 1 Boing', play() {
      tone(290, 0.00, 0.22, 'sawtooth', 0.14, 140);
      tone(140, 0.20, 0.18, 'triangle', 0.18, 260);
      tone(240, 0.36, 0.28, 'sine', 0.18, 105);
    }},
    { id: 'sword', label: '⚔️ Sword Clash', play() {
      noiseBurst(0.00, 0.14, 0.24, 1800);
      tone(1450, 0.00, 0.18, 'square', 0.10, 620);
      tone(2200, 0.02, 0.25, 'sine', 0.12, 1600);
    }},
    { id: 'magic', label: '✨ Magic Sparkle', play() {
      [880, 1174, 1318, 1568, 2093].forEach((f, i) => tone(f, i * 0.055, 0.22, 'sine', 0.14));
    }},
    { id: 'coins', label: '🪙 Gold Coins', play() {
      tone(2200, 0.00, 0.11, 'sine', 0.16);
      tone(2793, 0.07, 0.13, 'sine', 0.16);
      tone(3322, 0.14, 0.20, 'sine', 0.14);
    }},
    { id: 'levelup', label: '🏆 Level Up!', play() {
      const notes = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => tone(f, i * 0.095, i === notes.length - 1 ? 0.5 : 0.12, 'triangle', 0.24));
    }},
    { id: 'door', label: '🚪 Creaky Door', play() {
      tone(190, 0.00, 0.28, 'sawtooth', 0.09, 285);
      tone(285, 0.26, 0.34, 'sawtooth', 0.08, 165);
    }},
    { id: 'roar', label: '🐉 Monster Roar', play() {
      tone(145, 0.00, 0.55, 'sawtooth', 0.18, 62);
      noiseBurst(0.04, 0.50, 0.15, 320);
    }},
    { id: 'bell', label: '🔔 Shop Bell', play() {
      tone(1568, 0.00, 0.38, 'sine', 0.20);
      tone(3136, 0.00, 0.25, 'sine', 0.08);
    }},
    { id: 'badge', label: '🏅 Hero Badge!', play() {
      tone(587.33, 0.00, 0.11, 'triangle', 0.22);
      tone(880.00, 0.10, 0.14, 'triangle', 0.22);
      tone(1174.66, 0.22, 0.32, 'triangle', 0.24);
    }}
  ];

  function playSound(id) {
    if (muted) return;
    const s = SOUNDS.find(x => x.id === id);
    if (s) {
      try { s.play(); } catch (e) { /* ignore autoplay restrictions */ }
    }
  }

  // ========================
  // 2. HERO BADGES CATALOG
  // ========================
  const HERO_BADGES = [
    { id: 'animals', icon: '🦉', name: 'Friend to Animals', desc: 'Befriended or rescued a forest creature!' },
    { id: 'riddles', icon: '🧩', name: 'Master of Riddles', desc: 'Solved a tricky puzzle or riddle!' },
    { id: 'shield', icon: '🛡️', name: 'Brave Shield', desc: 'Protected a teammate in danger!' },
    { id: 'silly', icon: '😂', name: 'Silliest Plan That Worked', desc: 'Pulled off a hilarious creative idea!' },
    { id: 'team', icon: '🤝', name: 'Awesome Team Player', desc: 'Helped a friend shine on their turn!' },
    { id: 'kind', icon: '💖', name: 'Peacemaker', desc: 'Solved a conflict without fighting!' },
    { id: 'roleplay', icon: '🎭', name: 'Epic Roleplayer', desc: 'Brought their character to life!' },
    { id: 'treasure', icon: '💎', name: 'Treasure Hunter', desc: 'Found a hidden secret or stash!' },
    { id: 'crit', icon: '🎯', name: 'Nat 20 Legend', desc: 'Rolled an unforgettable Natural 20!' },
    { id: 'dragon', icon: '🐉', name: 'Dragon Tamer', desc: 'Faced down a mighty scaly beast!' },
    { id: 'chef', icon: '🥞', name: 'Campfire Chef', desc: 'Kept the party fed & spirits high!' },
    { id: 'explorer', icon: '🧭', name: 'Fearless Explorer', desc: 'Led the way into the unknown!' }
  ];

  // ========================
  // 3. ONE-CLICK KID-SAFE ENCOUNTER BUILDER
  // ========================
  const CR_VALUE = { '0': 0.05, '1/8': 0.125, '1/4': 0.25, '1/2': 0.5 };
  function crNum(cr) {
    if (CR_VALUE[cr] !== undefined) return CR_VALUE[cr];
    return parseFloat(cr) || 0.25;
  }

  const CR_XP = {
    '0': 10, '1/8': 25, '1/4': 50, '1/2': 100,
    '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900
  };
  function crXp(cr) { return CR_XP[String(cr)] || 100; }

  // 2024 DMG Kid-Friendly Per-Player XP Budgets (slightly gentler so kids feel heroic!)
  const LEVEL_BUDGET = {
    1: { easy: 45, standard: 70, boss: 100 },
    2: { easy: 90, standard: 140, boss: 200 },
    3: { easy: 140, standard: 220, boss: 350 },
    4: { easy: 220, standard: 350, boss: 500 },
    5: { easy: 450, standard: 700, boss: 1050 },
    6: { easy: 550, standard: 900, boss: 1350 },
    7: { easy: 700, standard: 1100, boss: 1650 },
    8: { easy: 850, standard: 1350, boss: 2000 }
  };

  const THEME_MATCH = {
    any: () => true,
    forest: (m) => /shrub|wolf|bear|spider|tree|owlbear|sprite|blink|axe beak|twig|hippogriff|manticore/i.test(m.name),
    goblin: (m) => /goblin|kobold|bugbear|hobgoblin|orc|ogre|wolf|bandit|rat/i.test(m.name),
    spooky: (m) => /skeleton|zombie|shadow|animated|mimic|cube|pudding|sprite|spider/i.test(m.name),
    dungeon: (m) => /rat|kobold|goblin|skeleton|mimic|cube|animated|spider|ankheg|basilisk|troll|pudding|ogre/i.test(m.name),
    dragon: (m) => /dragon|kobold|elemental|giant|manticore|basilisk|hippogriff/i.test(m.name)
  };

  const KID_SAFE_TWISTS = [
    'Morale Tip: When half the foes drop to 0 HP (knocked out cartoon-style), the rest wave white flags or run off yelling silly excuses!',
    'Non-Combat Out: Offer the foes tasty snacks, shiny buttons, or a good riddle to calm them down and make new friends!',
    'Heroic Rescue: One foe is wearing a funny stolen hat or carrying a village trinket—returning it earns bonus Inspiration!',
    'Kid-Safe Knockouts: Reaching 0 HP means foes get dizzy with cartoon stars, slip on banana peels, or poof back to their hideout!',
    'Environmental Fun: Add a bouncy mushroom, rolling barrel, or rope chandelier the kids can use for creative Rule-of-Cool stunts!'
  ];

  function buildEncounter(monsters, { partySize = 4, partyLevel = 1, difficulty = 'standard', theme = 'any' }) {
    const lvl = Math.max(1, Math.min(8, parseInt(partyLevel, 10) || 1));
    const size = Math.max(1, Math.min(8, parseInt(partySize, 10) || 4));
    const perHero = (LEVEL_BUDGET[lvl] || LEVEL_BUDGET[1])[difficulty] || 70;
    const budget = perHero * size;

    // Max individual CR so we never one-shot young kids!
    const maxCr = difficulty === 'boss' ? Math.max(1, lvl + 1) : Math.max(0.5, lvl * 0.75);
    const foesOnly = (monsters || []).filter(m => m.category !== 'Pet / Companion');
    const matcher = THEME_MATCH[theme] || THEME_MATCH.any;
    let pool = foesOnly.filter(m => matcher(m) && crNum(m.cr) <= maxCr && crXp(m.cr) <= budget);
    if (pool.length < 2) {
      pool = foesOnly.filter(m => crNum(m.cr) <= maxCr && crXp(m.cr) <= budget);
    }
    if (!pool.length) pool = foesOnly.slice(0, 5);

    const groups = [];
    let spent = 0;

    if (difficulty === 'boss') {
      // Pick 1 centerpiece boss + optional minions
      const sorted = [...pool].sort((a, b) => crXp(b.cr) - crXp(a.cr));
      const bossCandidates = sorted.slice(0, Math.min(4, sorted.length));
      const boss = bossCandidates[Math.floor(Math.random() * bossCandidates.length)];
      groups.push({ monster: boss, count: 1 });
      spent += crXp(boss.cr);

      const rem = budget - spent;
      const minions = pool.filter(m => m.name !== boss.name && crXp(m.cr) <= rem && crXp(m.cr) <= crXp(boss.cr) * 0.6);
      if (minions.length && rem >= 25) {
        const min = minions[Math.floor(Math.random() * minions.length)];
        const maxCount = Math.min(4, Math.max(1, Math.floor(rem / crXp(min.cr))));
        if (maxCount >= 1) {
          groups.push({ monster: min, count: maxCount });
          spent += crXp(min.cr) * maxCount;
        }
      }
    } else {
      // Pick 1 primary group + optional second variety group
      const primary = pool[Math.floor(Math.random() * pool.length)];
      const unitXp = crXp(primary.cr);
      const maxPrimary = Math.min(size + 1, Math.max(1, Math.floor((budget * 0.75) / unitXp)));
      const pCount = Math.max(1, maxPrimary);
      groups.push({ monster: primary, count: pCount });
      spent += unitXp * pCount;

      const rem = budget - spent;
      const seconds = pool.filter(m => m.name !== primary.name && crXp(m.cr) <= rem);
      if (seconds.length && rem >= 25) {
        const sec = seconds[Math.floor(Math.random() * seconds.length)];
        const sCount = Math.min(3, Math.max(1, Math.floor(rem / crXp(sec.cr))));
        groups.push({ monster: sec, count: sCount });
        spent += crXp(sec.cr) * sCount;
      }
    }

    const totalFoes = groups.reduce((a, g) => a + g.count, 0);
    const twist = KID_SAFE_TWISTS[Math.floor(Math.random() * KID_SAFE_TWISTS.length)];

    return {
      partySize: size,
      partyLevel: lvl,
      difficulty,
      theme,
      budget,
      spent,
      totalFoes,
      groups,
      twist
    };
  }

  // ========================
  // 4. PRIVATE GITHUB GIST CLOUD SYNC
  // ========================
  const SYNC_CFG_KEY = 'questkeeper_sync_cfg_v1';

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CFG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { token: '', gistId: '', autoSync: false, lastSynced: '' };
  }

  function saveSyncConfig(cfg) {
    try { localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  async function pushToGist(stateObj, cfg) {
    if (!cfg.token) throw new Error('Please enter your GitHub Gist token first.');
    const headers = {
      'Authorization': 'Bearer ' + cfg.token.trim(),
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
    const body = {
      description: 'QuestKeeper D&D Campaign Cloud Save (Private)',
      public: false,
      files: {
        'questkeeper-state.json': {
          content: JSON.stringify({ ...stateObj, _syncedAt: new Date().toISOString() }, null, 2)
        }
      }
    };
    const url = cfg.gistId
      ? 'https://api.github.com/gists/' + encodeURIComponent(cfg.gistId.trim())
      : 'https://api.github.com/gists';
    const method = cfg.gistId ? 'PATCH' : 'POST';

    const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`GitHub Sync failed (${res.status}): ${errTxt.slice(0, 140)}`);
    }
    const data = await res.json();
    cfg.gistId = data.id;
    cfg.lastSynced = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    saveSyncConfig(cfg);
    return data;
  }

  async function pullFromGist(cfg) {
    if (!cfg.token || !cfg.gistId) throw new Error('Enter both your Token and Gist ID to pull from the cloud.');
    const res = await fetch('https://api.github.com/gists/' + encodeURIComponent(cfg.gistId.trim()), {
      headers: {
        'Authorization': 'Bearer ' + cfg.token.trim(),
        'Accept': 'application/vnd.github+json'
      }
    });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`Could not load Gist (${res.status}): ${errTxt.slice(0, 140)}`);
    }
    const data = await res.json();
    const file = data.files && data.files['questkeeper-state.json'];
    if (!file || !file.content) throw new Error('No questkeeper-state.json found in that Gist.');
    const parsed = JSON.parse(file.content);
    cfg.lastSynced = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    saveSyncConfig(cfg);
    return parsed;
  }

  return {
    SOUNDS,
    playSound,
    isMuted: () => muted,
    setMuted: (v) => { muted = !!v; },
    HERO_BADGES,
    buildEncounter,
    loadSyncConfig,
    saveSyncConfig,
    pushToGist,
    pullFromGist
  };
})();
