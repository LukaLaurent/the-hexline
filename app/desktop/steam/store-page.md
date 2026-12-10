# The Hexline on Steam

Everything needed to create the Steam store page and upload the game. The images and the trailer are in `data\steam\store`, the game build is in `data\steam\build\The Hexline`.

## 1. Before anything else (only Luka can do these)

1. Create a Steamworks account at partner.steamgames.com as an individual (no company needed).
2. Fill in the identity check, the tax form (W-8BEN for a French resident, which lowers US withholding to 0% on game sales thanks to the France and US tax treaty) and the bank details (IBAN).
3. Pay the Steam Direct fee: 100 USD per game. It comes back once the game earns 1,000 USD on Steam.
4. Steam then asks you to wait about 30 days after paying before you can release, and the store page must be public as "Coming soon" for at least 2 weeks before launch. Starting the page early also lets players wishlist the game.
5. Valve reviews the store page and then the build. Plan about 1 week for each review, and submit the store page at least 7 business days before you want it public.

## 2. Basic info

| Field | Value |
| --- | --- |
| Name | The Hexline |
| Developer | Novafox |
| Publisher | Novafox |
| Genres | Strategy, Indie, Free to Play (if the game stays free) |
| Release date | Choose once the page is approved. "Coming soon" until then. |
| Website | https://novafox.fr |
| Languages | English, French: interface and text. No voice. |
| Platform | Windows 10 and 11, 64-bit |
| Controller | None, mouse and keyboard (touch works on the Steam Deck screen) |
| Players | Single-player, with online leaderboards, events, chat and asynchronous duels |
| Requires | A permanent internet connection and a Google account (signing in opens the browser) |
| Third-party account | Google account. Steam requires this to be shown on the store page. |
| Privacy policy | https://hexline.novafox.fr/privacy.html |

## 3. Short description

Steam shows this next to the header image, about 300 characters at most, plain text only.

**English**

> A hard, neon tower defence. Hold the line through 30 levels, branch four towers into eight specialisations, grow a Lab of hundreds of upgrades, then push endless waves, climb daily and weekly leaderboards and duel other players. No ads.

**Français**

> Un tower defense néon exigeant. Tenez la ligne sur 30 niveaux, faites évoluer quatre tours en huit spécialisations, développez un labo de centaines d'améliorations, puis affrontez des vagues sans fin, grimpez dans les classements quotidiens et hebdomadaires et défiez d'autres joueurs en duel. Sans pub.

## 4. About this game

Paste this into the "About this game" field. Steam uses BBCode: `[h2]` for titles, `[list][*]` for bullet lists. No links are allowed in this field.

### English

```
The Hexline is a top-down tower defence with a clean neon look and a long, demanding climb. Enemies follow the road to your core. Every tower you place, every upgrade and every branch decides whether the line holds.

[h2]Build, upgrade, branch[/h2]
[list]
[*]Four attack towers: Pulse, Burst, Stasis and Needle. Each one upgrades through three tiers, then branches into one of two specialisations: Strobe or Prism, Cluster or Nova, Gravity Well or Shatter, Spike or Hunter.
[*]Economy buildings: Vaults pay coins every wave, Miners and Extractors dig the deposits on each map.
[*]Towers gain experience and levels during a run. Three abilities, Barrage, Halt and Harvest, help when the road gets crowded.
[/list]

[h2]Thirty levels, then endless[/h2]
[list]
[*]A short tutorial, then five sectors of six levels. Every level has its own main enemy and its own boss every ten waves.
[*]Seven enemy types, from swarming Drones and armoured Bulwarks to Splitters, flying Gliders and healing Menders, and six bosses.
[*]Three stars per level: survive, lose almost no lives, destroy every boss.
[*]Once a level has three stars, it opens Endless mode with modifiers and a Threat slider that raises the danger and the rewards.
[/list]

[h2]A long road of research[/h2]
[list]
[*]A Star tree that you can reset at any time.
[*]A Lab with more than 300 upgrades, paid for with credits, dust, ingots, minerals and boss relics, with infinite upgrades at the end of every branch.
[*]Tower cores, map tiles, chests and daily contracts.
[/list]

[h2]Play together[/h2]
[list]
[*]Daily and weekly events with fixed rules, so every player gets the same challenge. Scores are checked by the server.
[*]Leaderboards for every level, plus a global ranking.
[*]Duels against other players, chat, titles and achievements.
[/list]

[h2]Fair and free[/h2]
No ads and nothing to buy that makes you stronger. The game is meant to be hard: you will lose runs, keep what you found and come back stronger.

Your progress is saved online with your Google account and shared with the web version and the Android app.
```

### Français

```
The Hexline est un tower defense vu de dessus, au style néon épuré, avec une longue progression exigeante. Les ennemis suivent la route jusqu'à votre noyau. Chaque tour posée, chaque amélioration et chaque branche décide si la ligne tient.

[h2]Construire, améliorer, spécialiser[/h2]
[list]
[*]Quatre tours d'attaque : Pulse, Burst, Stasis et Needle. Chacune monte sur trois niveaux puis se spécialise dans une de deux branches : Strobe ou Prism, Cluster ou Nova, Gravity Well ou Shatter, Spike ou Hunter.
[*]Des bâtiments d'économie : les coffres rapportent des pièces à chaque vague, les foreuses et extracteurs exploitent les gisements de chaque carte.
[*]Les tours gagnent de l'expérience et des niveaux pendant la partie. Trois capacités, Barrage, Halt et Harvest, aident quand la route se remplit.
[/list]

[h2]Trente niveaux, puis l'infini[/h2]
[list]
[*]Un court tutoriel, puis cinq secteurs de six niveaux. Chaque niveau a son ennemi principal et son boss toutes les dix vagues.
[*]Sept types d'ennemis, des essaims de Drones aux Bulwarks blindés, en passant par les Splitters, les Gliders volants et les Menders qui soignent, et six boss.
[*]Trois étoiles par niveau : survivre, ne perdre presque aucune vie, détruire chaque boss.
[*]Un niveau à trois étoiles ouvre le mode Sans fin, avec des modificateurs et un curseur de Menace qui augmente le danger et les récompenses.
[/list]

[h2]Une longue recherche[/h2]
[list]
[*]Un arbre d'étoiles que vous pouvez réinitialiser à tout moment.
[*]Un labo de plus de 300 améliorations, payées en crédits, poussières, lingots, minéraux et reliques de boss, avec des améliorations infinies au bout de chaque branche.
[*]Des noyaux de tour, des tuiles de carte, des coffres et des contrats quotidiens.
[/list]

[h2]Jouer ensemble[/h2]
[list]
[*]Des événements quotidiens et hebdomadaires aux règles fixes : chaque joueur a le même défi. Les scores sont vérifiés par le serveur.
[*]Un classement pour chaque niveau et un classement général.
[*]Des duels contre d'autres joueurs, un chat, des titres et des succès.
[/list]

[h2]Juste et gratuit[/h2]
Pas de pub, rien à acheter pour devenir plus fort. Le jeu se veut difficile : vous perdrez des parties, garderez ce que vous avez trouvé et reviendrez plus fort.

Votre progression est sauvegardée en ligne avec votre compte Google et partagée avec la version web et l'application Android.
```

## 5. Tags

Steam lets the developer pick up to 20 tags. The first five count the most for recommendations, so keep this order.

1. Tower Defense
2. Strategy
3. Free to Play (only if the game stays free)
4. Difficult
5. Minimalist
6. Indie
7. Singleplayer
8. Top-Down
9. Abstract
10. Colorful
11. Sci-fi
12. Futuristic
13. Replay Value
14. 2D
15. Score Attack
16. Asynchronous Multiplayer
17. Tactical
18. Real-Time
19. Stylized
20. Casual

## 6. System requirements

| | Minimum | Recommended |
| --- | --- | --- |
| OS | Windows 10 64-bit | Windows 11 64-bit |
| Processor | Dual core, 2 GHz | Quad core, 3 GHz |
| Memory | 4 GB RAM | 8 GB RAM |
| Graphics | Any DirectX 11 GPU, integrated is fine | Dedicated GPU for very long Endless runs |
| Network | Broadband internet connection | Broadband internet connection |
| Storage | 500 MB available space | 500 MB available space |
| Additional notes | Requires a Google account to save progress online. | |

## 7. Content survey (answers)

- Violence: abstract only. Geometric shapes are destroyed, no blood, no people, no animals.
- Sexual content, nudity, gambling with real money: none.
- In-game purchases: none today.
- User-generated content: yes, a text chat between players. It has a word filter (English and French), a report button and moderator mute. Steam asks this to be declared.
- Personal data: Google sign-in (first name, account id, chosen display name; no email), stored on the NovaFox game server in Europe (IONOS). Linked privacy policy.
- Age rating: suitable for everyone. All screenshots qualify as "suitable for all ages".

## 8. Store images (in `data\steam\store\art`)

| Steamworks slot | File | Size |
| --- | --- | --- |
| Header capsule | header-capsule.png | 920 x 430 |
| Small capsule | small-capsule.png | 462 x 174 |
| Main capsule | main-capsule.png | 1232 x 706 |
| Vertical capsule | vertical-capsule.png | 748 x 896 |
| Page background | page-background.png | 1438 x 810 |
| Library capsule | library-capsule.png | 600 x 900 |
| Library header | library-header.png | 920 x 430 |
| Library hero (no text) | library-hero.png | 3840 x 1240 |
| Library logo (transparent) | library-logo.png | 1280 x 720 |
| Community app icon | app-icon-184.jpg | 184 x 184 |
| Client and shortcut icon | ..\build\the-hexline.ico | 256 x 256 (+ smaller) |

All capsules show only the game title, as Steam requires.

## 9. Screenshots (in `data\steam\store\screenshots`, 1920 x 1080)

Upload in this order (the first ones are shown in search and on hover):

1. 02-full-defence.png
2. 01-boss-wave.png
3. menu-sectors.png
4. 03-splitters.png
5. menu-research.png
6. 04-gliders.png
7. 05-tower-panel.png

Mark all of them "suitable for all ages". `menu-mats.png`, `menu-chests.png` and `menu-events.png` are spares (Steam prefers gameplay, menus only when they show something unique).

## 10. Trailer (in `data\steam\store\trailer`)

`the-hexline-trailer.mp4`: about 46 seconds, 1920 x 1080, 30 fps, H.264 with AAC music (the game's own soundtrack). Real gameplay recorded from the game, with captions. Upload it as the first trailer, so it also becomes the 6-second microtrailer.

## 11. The game build

- Folder to upload: `data\steam\build\The Hexline` (made by `app\desktop\steam\build-steam.ps1`).
- Launch option: `The Hexline.exe`, operating system Windows, 64-bit.
- Install folder name: `The Hexline`.
- No redistributables needed (Electron includes everything).
- The app loads the live game from hexline.novafox.fr, so game updates do not need a new Steam build. A new Steam build is only needed when the desktop shell changes (icon, window, sign-in).
- Upload with SteamCMD using the scripts in `app\desktop\steam\steamworks` once Steam gives the App ID and Depot ID.
- Before release Valve requires that you play the game through the Steam client for at least 5 minutes.

## 12. Known limits worth knowing before launch

- Steam login is not supported: players need a Google account. Some Steam players dislike this. Adding "Sign in with Steam" later would remove the store notice.
- No controller support. On the Steam Deck the touch screen works like a mouse, but the game is not tested there yet.
- If paid items are ever added, Steam requires purchases inside the Steam version to go through Steam (Steam Wallet), not through Stripe or PayPal.
