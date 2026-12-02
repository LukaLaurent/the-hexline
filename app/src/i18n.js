var HX = globalThis.HX || (globalThis.HX = {});

HX.L = {
  en: {
    'tab.sectors': 'Sectors', 'tab.research': 'Research', 'tab.mats': 'Materials', 'tab.settings': 'Settings',
    'sector1': 'Sector 1', 'sector1.name': 'The Outer Grid', 'sector2': 'Sector 2', 'sector2.name': 'The Prism Fields', 'soon': 'Coming in a later version',
    'lv.1-1': 'Drone Run', 'lv.1-2': 'Dart Alley', 'lv.1-3': 'Bulwark Gate', 'lv.1-4': 'Glider Lane', 'lv.1-5': 'Split Field', 'lv.1-6': 'Iron March',
    'e.drone': 'Drone', 'e.dart': 'Dart', 'e.bulwark': 'Bulwark', 'e.splitter': 'Splitter', 'e.glider': 'Glider', 'e.mender': 'Mender', 'e.brute': 'Brute',
    'ed.drone': 'Basic, comes in numbers', 'ed.dart': 'Fast and fragile', 'ed.bulwark': 'Armoured, shrugs off small hits', 'ed.splitter': 'Breaks into two halves', 'ed.glider': 'Flies, Burst cannot hit it', 'ed.mender': 'Repairs enemies nearby', 'ed.brute': 'Heavy, costs 3 lives',
    'b.monolith': 'Monolith', 'b.swarmcore': 'Swarmcore', 'b.aegis': 'Aegis', 'b.phaser': 'Phaser', 'b.fission': 'Fission', 'b.colossus': 'Colossus',
    'bd.monolith': 'Sheds drones while it walks', 'bd.swarmcore': 'Releases darts', 'bd.aegis': 'Shield that recharges', 'bd.phaser': 'Blinks forward, cannot be hit while phased', 'bd.fission': 'Splits in two when destroyed', 'bd.colossus': 'Very thick armour',
    'r.monolith': 'Monolith shard', 'r.swarmcore': 'Hive heart', 'r.aegis': 'Aegis plate', 'r.phaser': 'Phase coil', 'r.fission': 'Fission core', 'r.colossus': 'Colossus gear',
    't.pulse': 'Pulse', 't.burst': 'Burst', 't.stasis': 'Stasis', 't.needle': 'Needle',
    'td.pulse': 'Fast single shots', 'td.burst': 'Area damage, ground only', 'td.stasis': 'Slows and poisons everything in range', 'td.needle': 'Long range, big hits',
    'br.strobe': 'Strobe', 'br.prism': 'Prism', 'br.cluster': 'Cluster', 'br.nova': 'Nova', 'br.well': 'Gravity Well', 'br.shatter': 'Shatter', 'br.spike': 'Spike', 'br.hunter': 'Hunter',
    'brd.strobe': 'Very fast fire', 'brd.prism': 'Shots bounce to 2 more targets', 'brd.cluster': 'Shells split into bomblets', 'brd.nova': 'Shockwave all around', 'brd.well': 'Stuns each enemy once', 'brd.shatter': 'Slowed enemies take +40%', 'brd.spike': 'Pierces a whole line', 'brd.hunter': 'Marks its target, big crits',
    'a.barrage': 'Barrage', 'a.halt': 'Halt', 'a.harvest': 'Harvest',
    'ad.barrage': 'Tap the map: 3 strikes', 'ad.halt': 'Tap the map: freeze an area', 'ad.harvest': 'Passive: double coins for a few seconds, every minute',
    'rar.c': 'Dust', 'rar.r': 'Glow dust', 'rar.v': 'Radiant dust', 'relic': 'Boss relic',
    'dustof': '{r} of {e}',
    'mod.overdrive': 'Overdrive', 'mod.glass': 'Glass core', 'mod.hoard': 'Hoarders', 'mod.silence': 'Silence',
    'modd.overdrive': 'Enemies 25% faster', 'modd.glass': 'Core has 1 life', 'modd.hoard': 'Enemies tougher, more drops', 'modd.silence': 'No abilities',
    'credits': 'Credits', 'stars': 'Stars', 'coins': 'Coins', 'lives': 'Core',
    'play': 'Play', 'endless': 'Endless', 'best': 'Best wave {n}', 'mostly': 'Mostly', 'bossevery': 'Boss every 10 waves', 'drops': 'Drops', 'perkill': 'Chance per kill', 'always': 'Always',
    'modifiers': 'Modifiers', 'locked': 'Clear the previous level first', 'waves': '{n} waves',
    'wave': 'Wave', 'start': 'Start', 'next': 'Next wave', 'paused': 'Paused', 'resume': 'Resume', 'restart': 'Restart', 'quit': 'Leave level',
    'quitq': 'Leave this level? Drops and credits so far are kept.', 'yes': 'Yes', 'no': 'No', 'cancel': 'Cancel',
    'loot': 'Collected this run', 'nothing': 'Nothing yet',
    'win': 'Level cleared', 'lose': 'Core destroyed', 'endlessover': 'Endless run over', 'replay': 'Replay', 'continue': 'Continue', 'firstclear': 'First clear',
    'kept': 'Kept even on defeat', 'newstars': '+{n} stars',
    'build': 'Build', 'upgrade': 'Upgrade', 'sell': 'Sell', 'target': 'Target', 'specialise': 'Specialise', 'maxed': 'Fully upgraded',
    'tg.first': 'First', 'tg.last': 'Last', 'tg.strong': 'Strong', 'tg.weak': 'Weak', 'tg.close': 'Close',
    'st.dmg': 'Damage', 'st.rate': 'Rate', 'st.range': 'Range', 'st.slow': 'Slow', 'st.crit': 'Crit', 'kills': 'kills', 'killsT': 'Kills',
    'tier': 'Tier {n}', 'tapmap': 'Tap the map to cast', 'notenough': 'Not enough coins', 'cantbuild': 'Cannot build here',
    'startstars': 'Star tree', 'lab': 'Lab', 'free': '{n} free', 'reset': 'Reset', 'resetq': 'Give back every star?', 'buy': 'Research', 'owned': 'Researched',
    'needparent': 'Research the previous node first', 'cost': 'Cost', 'need': 'Missing', 'farm': 'Drops in {l}',
    'fromenemies': 'From enemies', 'relics': 'Boss relics', 'notfound': 'Not found yet', 'bestlevel': 'Best level',
    'language': 'Language', 'sound': 'Sound', 'effects': 'Glow effects', 'on': 'On', 'off': 'Off', 'about': 'About', 'version': 'Version {v}', 'madeby': 'Made by Luka LAURENT',
    'resetsave': 'Reset progress', 'resetsaveq': 'Erase all progress? This cannot be undone.', 'help': 'How to play',
    'help1': 'Enemies follow the road to your core. Tap a free tile to build a tower, tap a tower to upgrade it.',
    'help2': 'Pinch or scroll to zoom, drag to move, double tap to see the whole map.',
    'help3': 'Each enemy drops its own dust. Bosses drop relics. Spend them in the Lab.',
    'eff.dmg': '+{v}% {k} damage', 'eff.rate': '+{v}% {k} fire rate', 'eff.range': '+{v}% {k} range', 'eff.cost': '{v}% {k} cost', 'eff.splash': '+{v}% blast radius',
    'eff.slow': '+{v} points of slow', 'eff.slowDur': '+{v}% slow and stun duration', 'eff.crit': '+{v} points crit chance', 'eff.critDmg': '+{v}% crit damage',
    'eff.startCoins': '+{v} starting coins', 'eff.killCoins': '+{v}% coins per kill', 'eff.callBonus': '+{v}% early wave bonus', 'eff.credits': '+{v}% credits',
    'eff.drop': '+{v}% drop chance', 'eff.lives': '+{v} core lives', 'eff.barrageDmg': '+{v}% Barrage damage', 'eff.haltDur': '+{v} s Halt', 'eff.harvestDur': '+{v} s Harvest', 'eff.abilCd': '{v}% ability cooldowns',
    'n.dmg': '{k} power', 'n.rate': '{k} cadence', 'n.range': '{k} reach', 'n.cost': '{k} savings', 'n.splash': 'Wide blast', 'n.slow': 'Deep freeze', 'n.slowDur': 'Lingering cold',
    'n.crit': 'Precision', 'n.critDmg': 'Lethal aim', 'n.startCoins': 'Head start', 'n.killCoins': 'Bounty', 'n.callBonus': 'Eager', 'n.credits': 'Funding', 'n.drop': 'Scavenger',
    'n.lives': 'Core plating', 'n.barrageDmg': 'Heavy barrage', 'n.haltDur': 'Long halt', 'n.harvestDur': 'Long harvest', 'n.abilCd': 'Quick charge',
    'core': 'Core', 'eco': 'Economy', 'ability': 'Abilities', 'error': 'Something went wrong. Nova logged it.'
  },
  fr: {
    'tab.sectors': 'Secteurs', 'tab.research': 'Recherche', 'tab.mats': 'Matériaux', 'tab.settings': 'Réglages',
    'sector1': 'Secteur 1', 'sector1.name': 'La Grille extérieure', 'sector2': 'Secteur 2', 'sector2.name': 'Les Champs de prismes', 'soon': 'Dans une prochaine version',
    'lv.1-1': 'Course des drones', 'lv.1-2': 'Allée des fléchettes', 'lv.1-3': 'Porte du rempart', 'lv.1-4': 'Couloir des planeurs', 'lv.1-5': 'Champ scindé', 'lv.1-6': 'Marche de fer',
    'e.drone': 'Drone', 'e.dart': 'Fléchette', 'e.bulwark': 'Rempart', 'e.splitter': 'Scindeur', 'e.glider': 'Planeur', 'e.mender': 'Réparateur', 'e.brute': 'Brute',
    'ed.drone': 'De base, arrive en nombre', 'ed.dart': 'Rapide et fragile', 'ed.bulwark': 'Blindé, ignore les petits coups', 'ed.splitter': 'Se coupe en deux', 'ed.glider': 'Vole, Salve ne peut pas le toucher', 'ed.mender': 'Répare les ennemis proches', 'ed.brute': 'Lourde, coûte 3 vies',
    'b.monolith': 'Monolithe', 'b.swarmcore': 'Cœur d’essaim', 'b.aegis': 'Égide', 'b.phaser': 'Phaseur', 'b.fission': 'Fission', 'b.colossus': 'Colosse',
    'bd.monolith': 'Lâche des drones en avançant', 'bd.swarmcore': 'Libère des fléchettes', 'bd.aegis': 'Bouclier qui se recharge', 'bd.phaser': 'Saute en avant, intouchable pendant la phase', 'bd.fission': 'Se divise en deux à sa destruction', 'bd.colossus': 'Blindage très épais',
    'r.monolith': 'Éclat de monolithe', 'r.swarmcore': 'Cœur de ruche', 'r.aegis': 'Plaque d’égide', 'r.phaser': 'Bobine de phase', 'r.fission': 'Noyau de fission', 'r.colossus': 'Engrenage du colosse',
    't.pulse': 'Pulse', 't.burst': 'Salve', 't.stasis': 'Stase', 't.needle': 'Aiguille',
    'td.pulse': 'Tirs rapides sur une cible', 'td.burst': 'Dégâts de zone, au sol', 'td.stasis': 'Ralentit et empoisonne tout à portée', 'td.needle': 'Longue portée, gros coups',
    'br.strobe': 'Strobo', 'br.prism': 'Prisme', 'br.cluster': 'Grappe', 'br.nova': 'Nova', 'br.well': 'Puits gravitationnel', 'br.shatter': 'Brisure', 'br.spike': 'Pointe', 'br.hunter': 'Chasseur',
    'brd.strobe': 'Cadence très rapide', 'brd.prism': 'Les tirs rebondissent sur 2 cibles', 'brd.cluster': 'Les obus se divisent', 'brd.nova': 'Onde de choc tout autour', 'brd.well': 'Étourdit chaque ennemi une fois', 'brd.shatter': 'Les ennemis ralentis subissent +40 %', 'brd.spike': 'Traverse toute une ligne', 'brd.hunter': 'Marque sa cible, gros critiques',
    'a.barrage': 'Barrage', 'a.halt': 'Arrêt', 'a.harvest': 'Récolte',
    'ad.barrage': 'Touchez la carte : 3 frappes', 'ad.halt': 'Touchez la carte : gèle une zone', 'ad.harvest': 'Passif : pièces doublées quelques secondes, chaque minute',
    'rar.c': 'Poussière', 'rar.r': 'Poussière luisante', 'rar.v': 'Poussière radieuse', 'relic': 'Relique de boss',
    'dustof': '{r} de {e}',
    'mod.overdrive': 'Surrégime', 'mod.glass': 'Noyau de verre', 'mod.hoard': 'Pilleurs', 'mod.silence': 'Silence',
    'modd.overdrive': 'Ennemis 25 % plus rapides', 'modd.glass': 'Le noyau a 1 vie', 'modd.hoard': 'Ennemis plus durs, plus de butin', 'modd.silence': 'Pas de capacités',
    'credits': 'Crédits', 'stars': 'Étoiles', 'coins': 'Pièces', 'lives': 'Noyau',
    'play': 'Jouer', 'endless': 'Sans fin', 'best': 'Meilleure vague {n}', 'mostly': 'Surtout', 'bossevery': 'Boss toutes les 10 vagues', 'drops': 'Butin', 'perkill': 'Chance par ennemi', 'always': 'Toujours',
    'modifiers': 'Modificateurs', 'locked': 'Terminez d’abord le niveau précédent', 'waves': '{n} vagues',
    'wave': 'Vague', 'start': 'Lancer', 'next': 'Vague suivante', 'paused': 'Pause', 'resume': 'Reprendre', 'restart': 'Recommencer', 'quit': 'Quitter le niveau',
    'quitq': 'Quitter ce niveau ? Le butin et les crédits déjà gagnés sont gardés.', 'yes': 'Oui', 'no': 'Non', 'cancel': 'Annuler',
    'loot': 'Butin de cette partie', 'nothing': 'Rien pour l’instant',
    'win': 'Niveau terminé', 'lose': 'Noyau détruit', 'endlessover': 'Partie sans fin terminée', 'replay': 'Rejouer', 'continue': 'Continuer', 'firstclear': 'Première victoire',
    'kept': 'Gardé même en cas de défaite', 'newstars': '+{n} étoiles',
    'build': 'Construire', 'upgrade': 'Améliorer', 'sell': 'Vendre', 'target': 'Cible', 'specialise': 'Spécialiser', 'maxed': 'Entièrement amélioré',
    'tg.first': 'Premier', 'tg.last': 'Dernier', 'tg.strong': 'Fort', 'tg.weak': 'Faible', 'tg.close': 'Proche',
    'st.dmg': 'Dégâts', 'st.rate': 'Cadence', 'st.range': 'Portée', 'st.slow': 'Ralenti', 'st.crit': 'Critique', 'kills': 'éliminations', 'killsT': 'Éliminations',
    'tier': 'Niveau {n}', 'tapmap': 'Touchez la carte pour lancer', 'notenough': 'Pas assez de pièces', 'cantbuild': 'Construction impossible ici',
    'startstars': 'Arbre d’étoiles', 'lab': 'Labo', 'free': '{n} libres', 'reset': 'Réinitialiser', 'resetq': 'Récupérer toutes les étoiles ?', 'buy': 'Rechercher', 'owned': 'Recherché',
    'needparent': 'Recherchez d’abord le nœud précédent', 'cost': 'Coût', 'need': 'Manque', 'farm': 'Butin en {l}',
    'fromenemies': 'Des ennemis', 'relics': 'Reliques de boss', 'notfound': 'Pas encore trouvé', 'bestlevel': 'Meilleur niveau',
    'language': 'Langue', 'sound': 'Son', 'effects': 'Effets lumineux', 'on': 'Oui', 'off': 'Non', 'about': 'À propos', 'version': 'Version {v}', 'madeby': 'Créé par Luka LAURENT',
    'resetsave': 'Effacer la progression', 'resetsaveq': 'Effacer toute la progression ? Impossible d’annuler.', 'help': 'Comment jouer',
    'help1': 'Les ennemis suivent la route jusqu’à votre noyau. Touchez une case libre pour construire, touchez une tour pour l’améliorer.',
    'help2': 'Pincez ou utilisez la molette pour zoomer, glissez pour bouger, touchez deux fois pour voir toute la carte.',
    'help3': 'Chaque ennemi lâche sa poussière. Les boss lâchent des reliques. Dépensez-les au Labo.',
    'eff.dmg': '+{v} % de dégâts {k}', 'eff.rate': '+{v} % de cadence {k}', 'eff.range': '+{v} % de portée {k}', 'eff.cost': '{v} % de coût {k}', 'eff.splash': '+{v} % de rayon d’explosion',
    'eff.slow': '+{v} points de ralenti', 'eff.slowDur': '+{v} % de durée du ralenti et de l’étourdissement', 'eff.crit': '+{v} points de critique', 'eff.critDmg': '+{v} % de dégâts critiques',
    'eff.startCoins': '+{v} pièces de départ', 'eff.killCoins': '+{v} % de pièces par ennemi', 'eff.callBonus': '+{v} % de bonus de vague anticipée', 'eff.credits': '+{v} % de crédits',
    'eff.drop': '+{v} % de chance de butin', 'eff.lives': '+{v} vies du noyau', 'eff.barrageDmg': '+{v} % de dégâts du Barrage', 'eff.haltDur': '+{v} s d’Arrêt', 'eff.harvestDur': '+{v} s de Récolte', 'eff.abilCd': '{v} % de recharge des capacités',
    'n.dmg': 'Puissance {k}', 'n.rate': 'Cadence {k}', 'n.range': 'Portée {k}', 'n.cost': 'Économie {k}', 'n.splash': 'Large souffle', 'n.slow': 'Gel profond', 'n.slowDur': 'Froid durable',
    'n.crit': 'Précision', 'n.critDmg': 'Visée mortelle', 'n.startCoins': 'Bon départ', 'n.killCoins': 'Prime', 'n.callBonus': 'Impatience', 'n.credits': 'Financement', 'n.drop': 'Récupérateur',
    'n.lives': 'Blindage du noyau', 'n.barrageDmg': 'Barrage lourd', 'n.haltDur': 'Long arrêt', 'n.harvestDur': 'Longue récolte', 'n.abilCd': 'Charge rapide',
    'core': 'Noyau', 'eco': 'Économie', 'ability': 'Capacités', 'error': 'Un problème est survenu. Nova l’a noté.'
  }
};
HX.lang = 'en';
HX.t = function (k, v) {
  let s = (HX.L[HX.lang] && HX.L[HX.lang][k]) || HX.L.en[k] || k;
  if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  return s;
};
HX.fmt = n => {
  n = Math.floor(n);
  const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (n < 0 ? '-' : '') + s;
};
Object.assign(HX.L.en, {
  'tab.mats': 'Inventory', 'tab.research': 'Research', 'dusts': 'Dusts', 'ingots': 'Ingots', 'ingotd': 'Dropped by every enemy',
  'dc.drone': 'Crimson', 'dc.dart': 'Amber', 'dc.bulwark': 'Steel', 'dc.splitter': 'Jade', 'dc.glider': 'Pearl', 'dc.mender': 'Lime', 'dc.brute': 'Ember',
  'dl.drone': 'crimson', 'dl.dart': 'amber', 'dl.bulwark': 'steel', 'dl.splitter': 'jade', 'dl.glider': 'pearl', 'dl.mender': 'lime', 'dl.brute': 'ember',
  'dust.c': '{C} dust', 'dust.r': 'Glowing {l} dust', 'dust.v': 'Radiant {l} dust', 'fromE': 'From {e}',
  'ing.iron': 'Iron ingot', 'ing.cobalt': 'Cobalt ingot', 'ing.hexium': 'Hexium ingot',
  'threat': 'Threat', 'threatd': 'Tougher enemies, bigger rewards', 'modlocked': 'Reach wave {n} in Endless on this level to unlock modifiers and threat',
  'rewards': 'Rewards', 'hpx': 'Enemy health x{v}',
  'display': 'Display', 'perf': 'Performance', 'o.glow': 'Glow effects', 'o.pops': 'Loot pop-ups', 'o.effects': 'Combat effects', 'o.res': 'Resolution', 'o.fps': 'Frame rate', 'o.hp': 'Health bars', 'o.motion': 'Menu animations',
  'full': 'Full', 'light': 'Light', 'hurt': 'When hurt', 'allways': 'Always', 'never': 'Never', 'game': 'Game',
  'startree': 'Star tree', 'labtree': 'Lab', 'tierfree': '{n} stars free', 'next2': 'Next', 'lvlocked': 'Locked'
});
Object.assign(HX.L.fr, {
  'tab.mats': 'Inventaire', 'tab.research': 'Recherche', 'dusts': 'Poussières', 'ingots': 'Lingots', 'ingotd': 'Lâchés par tous les ennemis',
  'dc.drone': 'Cramoisie', 'dc.dart': 'Ambrée', 'dc.bulwark': 'Argentée', 'dc.splitter': 'De jade', 'dc.glider': 'Nacrée', 'dc.mender': 'Citron', 'dc.brute': 'De braise',
  'dl.drone': 'cramoisie', 'dl.dart': 'ambrée', 'dl.bulwark': 'argentée', 'dl.splitter': 'de jade', 'dl.glider': 'nacrée', 'dl.mender': 'citron', 'dl.brute': 'de braise',
  'dust.c': 'Poussière {l}', 'dust.r': 'Poussière {l} luisante', 'dust.v': 'Poussière {l} radieuse', 'fromE': 'Par {e}',
  'ing.iron': 'Lingot de fer', 'ing.cobalt': 'Lingot de cobalt', 'ing.hexium': 'Lingot d\u2019hexium',
  'threat': 'Menace', 'threatd': 'Ennemis plus durs, meilleures récompenses', 'modlocked': 'Atteignez la vague {n} en Sans fin sur ce niveau pour débloquer modificateurs et menace',
  'rewards': 'Récompenses', 'hpx': 'Vie des ennemis x{v}',
  'display': 'Affichage', 'perf': 'Performances', 'o.glow': 'Effets lumineux', 'o.pops': 'Butin animé', 'o.effects': 'Effets de combat', 'o.res': 'Résolution', 'o.fps': 'Images par seconde', 'o.hp': 'Barres de vie', 'o.motion': 'Animations des menus',
  'full': 'Complet', 'light': 'Léger', 'hurt': 'Si blessé', 'allways': 'Toujours', 'never': 'Jamais', 'game': 'Jeu',
  'startree': 'Arbre d\u2019étoiles', 'labtree': 'Labo', 'tierfree': '{n} étoiles libres', 'next2': 'Suivant', 'lvlocked': 'Verrouillé'
});
HX.dustName = (k, r) => HX.t('dust.' + ['c', 'r', 'v'][r], { C: HX.t('dc.' + k), l: HX.t('dl.' + k) });

HX.fmtx = v => v >= 100 ? HX.fmt(v) : v >= 10 ? v.toFixed(0) : v.toFixed(1);
