(() => {
'use strict';
const EW=globalThis.EW||{};
const R=()=>EW.rng?EW.rng.next():Math.random();

const STORAGE_KEY=EW.save?EW.save.KEY:'egowheel.save.v8';
const AUDIO_KEY=(EW.channel==='preview'?'egowheel.preview.':'egowheel.')+'audio.v1';
const VERSION=EW.save?EW.save.VERSION:8;
const BUILD_ID=EW.build?.version||'v25';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=(a,b)=>R()*(b-a)+a;
const int=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(R()*a.length)];
const uid=()=>Date.now().toString(36)+'-'+R().toString(36).slice(2,8);
const esc=v=>String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const RARITY_ORDER=['common','uncommon','rare','epic','legendary','mythic'];
const RARITY_CHANCES={common:52,uncommon:28,rare:13,epic:5,legendary:1.5,mythic:.5};
const FOUNDATION_RARITY_CHANCES={common:44,uncommon:30,rare:16,epic:7,legendary:2.5,mythic:.5};
const ARCHETYPE_RARITY_CHANCES={common:38,uncommon:30,rare:19,epic:8.5,legendary:3.5,mythic:1};
const FOUNDATION_RARITY_KEYS=new Set(['physique','potential','primaryWeapon','secondaryWeapon','egoStyle']);
const RARITY_LABELS={common:'Common',uncommon:'Uncommon',rare:'Rare',epic:'Epic',legendary:'Legendary',mythic:'Mythic'};
const RARITY_COLORS={common:'#77879b',uncommon:'#47b86a',rare:'#288fdb',epic:'#8659c7',legendary:'#d9a92d',mythic:'#dc405b'};

const ATTRS=[
 ['finishing','FINISHING'],['shotPower','SHOT POWER'],['dribbling','DRIBBLING'],['control','CONTROL'],
 ['speed','SPEED'],['acceleration','ACCELERATION'],['vision','VISION'],['passing','PASSING'],
 ['offBall','OFF BALL'],['physical','PHYSICAL'],['stamina','STAMINA'],['defense','DEFENCE'],
 ['reactions','REACTIONS'],['technique','TECHNIQUE'],['weakFoot','WEAK FOOT'],['ego','EGO']
];
const ATTR_KEYS=ATTRS.map(x=>x[0]);

function option(name,desc,rarity='common',effects={},short=null,meta={}){return{name,desc,rarity,effects,short:short||name,meta};}
function weighted(name,desc,weight,effects={},short=null,meta={}){return{name,desc,weight,effects,short:short||name,rarity:'common',meta};}

const MAIN_CHARACTERS=[
 'Yoichi Isagi','Rin Itoshi','Meguru Bachira','Seishiro Nagi','Reo Mikage','Shoei Barou','Hyoma Chigiri','Rensuke Kunigami',
 'Ryusei Shidou','Sae Itoshi','Oliver Aiku','Gin Gagamaru','Ikki Niko','Jyubei Aryu','Aoshi Tokimitsu','Tabito Karasu',
 'Eita Otoya','Yo Hiori','Kenyu Yukimiya','Ranze Kurona','Zantetsu Tsurugi','Jingo Raichi','Kiyora Jin','Nijiro Nanase',
 'Gurimu Igarashi','Asahi Naruhaya','Wataru Kuon','Junichi Wanima','Keisuke Wanima','Shuto Sendou','Miroku Darai',
 'Teppei Neru','Kazuma Niou','Gen Fukaku','Michael Kaiser','Alexis Ness','Don Lorenzo','Charles Chevalier','Agi'
];

const TEAM_DATA={
 'Team Z':{strength:61,stars:['Yoichi Isagi','Meguru Bachira','Hyoma Chigiri','Rensuke Kunigami','Gin Gagamaru','Jingo Raichi','Gurimu Igarashi']},
 'Team X':{strength:64,stars:['Shoei Barou']},
 'Team Y':{strength:59,stars:['Ikki Niko']},
 'Team W':{strength:61,stars:['Junichi Wanima','Keisuke Wanima']},
 'Team V':{strength:72,stars:['Seishiro Nagi','Reo Mikage','Zantetsu Tsurugi']}
};
const NEL_DATA={
 'Bastard München':{strength:91,master:'Noel Noa',stars:['Yoichi Isagi','Michael Kaiser','Alexis Ness','Rensuke Kunigami','Yo Hiori','Kenyu Yukimiya','Ranze Kurona','Kiyora Jin']},
 'Manshine City':{strength:87,master:'Chris Prince',stars:['Seishiro Nagi','Reo Mikage','Hyoma Chigiri','Agi']},
 'FC Barcha':{strength:82,master:'Lavinho',stars:['Meguru Bachira','Eita Otoya']},
 'Ubers':{strength:90,master:'Marc Snuffy',stars:['Shoei Barou','Oliver Aiku','Ikki Niko','Jyubei Aryu','Don Lorenzo']},
 'Paris X Gen':{strength:92,master:'Julian Loki',stars:['Rin Itoshi','Ryusei Shidou','Tabito Karasu','Aoshi Tokimitsu','Zantetsu Tsurugi','Nijiro Nanase','Charles Chevalier']}
};

const BUILD_STAGES=[
 {key:'position',chapter:'PLAYER CREATION',name:'Starting Position',prompt:'Where do you begin on the pitch?',mode:'equal',options:[
  option('Centre Forward','You begin closest to goal and live off finishing windows.','common',{finishing:5,shotPower:3,offBall:4,ego:2},'CF'),
  option('Second Striker','You attack between midfield and the centre-forward line.','common',{vision:4,passing:3,finishing:3,offBall:3},'SS'),
  option('Left Wing','You attack from the left before driving toward goal.','common',{speed:4,acceleration:4,dribbling:4},'LW'),
  option('Right Wing','You attack from the right before driving toward goal.','common',{speed:4,acceleration:4,dribbling:4},'RW'),
  option('False Nine','You leave the front line to manipulate space and create.','common',{vision:5,passing:4,control:3,offBall:2},'F9'),
  option('Attacking Midfielder','You begin as a creator with striker ambitions.','common',{vision:5,passing:5,technique:3},'AM'),
  option('Target Forward','You make strength, reach and finishing the basis of your game.','common',{physical:6,shotPower:4,finishing:2},'TARGET'),
  option('Pressing Forward','You create chances by hunting the ball as aggressively as the goal.','common',{stamina:5,defense:4,acceleration:3,ego:2},'PRESS')
 ]},
 {key:'foot',chapter:'PLAYER CREATION',name:'Dominant Foot',prompt:'Which side shapes your natural mechanics?',mode:'weights',options:[
  weighted('Right Foot','Your right side is the natural striking and passing platform.',55,{weakFoot:1},'RIGHT'),
  weighted('Left Foot','Your left-sided angles are less common and awkward to defend.',30,{technique:2,weakFoot:1},'LEFT'),
  weighted('Two-Footed','Neither side is merely a fallback; both are credible attacking tools.',15,{weakFoot:9,technique:3},'BOTH')
 ]},
 {key:'physique',chapter:'PLAYER CREATION',name:'Physical Profile',prompt:'What physical foundation do you bring into Blue Lock?',mode:'rarity',options:[
  option('Balanced Athlete','No dramatic edge, but no major physical weakness either.','common',{speed:2,physical:2,stamina:2}),
  option('Lean Runner','Repeated high-intensity movement comes naturally.','common',{speed:3,stamina:5,physical:-1}),
  option('Compact Build','A low centre of gravity supports turns and close control.','common',{dribbling:4,control:4,physical:1}),
  option('Tall Striker','Reach and leverage give you natural aerial presence.','common',{physical:4,shotPower:2,finishing:2}),
  option('Explosive Sprinter','The first five metres can separate you from a marker instantly.','uncommon',{acceleration:8,speed:5}),
  option('Power Frame','Contact rarely removes you from the action.','uncommon',{physical:9,shotPower:4}),
  option('Spring-Loaded Body','Elasticity helps with volleys, leaps and sudden direction changes.','rare',{acceleration:5,physical:5,technique:4}),
  option('Hyper-Flexible','Awkward body positions become usable football actions.','rare',{control:6,dribbling:5,technique:5}),
  option('Elite Genetic Specimen','Most athletic categories begin well above the project baseline.','epic',{speed:6,acceleration:6,physical:7,stamina:5}),
  option('Perfect Football Frame','Your body seems absurdly compatible with elite attacking football.','legendary',{speed:8,acceleration:8,physical:8,stamina:7,technique:3})
 ]},
 {key:'potential',chapter:'PLAYER CREATION',name:'Potential',prompt:'How quickly can your ability grow when Blue Lock starts applying pressure?',mode:'rarity',options:[
  option('Late Bloomer','Your current level is modest, but growth can arrive later.','common',{},null,{growth:.88,ceiling:84}),
  option('Solid Prospect','You have enough ceiling to become a professional with the right development.','common',{},null,{growth:1,ceiling:87}),
  option('High Potential','You respond unusually well to intense competition.','uncommon',{},null,{growth:1.12,ceiling:90}),
  option('National Prospect','Your growth rate and ceiling are already exceptional for your age.','rare',{},null,{growth:1.22,ceiling:93}),
  option('Prodigy','You learn advanced solutions much faster than most players.','epic',{},null,{growth:1.38,ceiling:96}),
  option('Genius','At least one part of your talent ignores ordinary development curves.','legendary',{},null,{growth:1.52,ceiling:98}),
  option('Generational Talent','Your career ceiling is realistically discussed in world-class terms.','mythic',{},null,{growth:1.7,ceiling:99})
 ]},
 {key:'primaryWeapon',chapter:'WEAPON',name:'Primary Weapon',prompt:'What first makes you dangerous enough to survive?',mode:'rarity',options:[
  option('Direct Shot','You strike before defenders can reset.','common',{finishing:7,reactions:3},'DIRECT SHOT'),
  option('Off-Ball Movement','You disappear from defensive attention and reappear in scoring space.','common',{offBall:8,vision:3},'OFF BALL'),
  option('Ball Control','Your first touch consistently creates the next action.','common',{control:8,technique:3},'CONTROL'),
  option('Long Shot','You force defenders to respect your range.','common',{shotPower:8,finishing:3},'LONG SHOT'),
  option('Acceleration','Your first burst creates separation before the race properly starts.','uncommon',{acceleration:10,speed:5},'BURST'),
  option('Creative Dribbling','You beat defenders through rhythm, feints and invention.','uncommon',{dribbling:10,control:5},'DRIBBLING'),
  option('Spatial Awareness','You constantly read the changing geometry of the field.','uncommon',{vision:10,offBall:5},'SPATIAL'),
  option('Trapping','Difficult passes become attacking opportunities through your first contact.','rare',{control:11,technique:6,finishing:3},'TRAP'),
  option('Predator Finishing','You read the keeper rather than merely aiming for the goal.','rare',{finishing:12,reactions:5,vision:3},'PREDATOR'),
  option('Puppet Passing','You manipulate teammate movement through delivery and timing.','rare',{passing:11,vision:7},'PUPPET'),
  option('Metavision Seed','Your scanning already hints at full-field predictive vision.','epic',{vision:14,offBall:7,reactions:5},'META SEED'),
  option('Chameleon Technique','You can reproduce useful fragments of techniques after understanding them.','epic',{technique:9,control:7,vision:6},'CHAMELEON'),
  option('Destroyer Instinct','Pressure makes your play more violent, direct and fearless.','legendary',{ego:13,finishing:8,physical:5},'DESTROYER'),
  option('Complete Ambidexterity','Both sides of your body function as real primary weapons.','mythic',{weakFoot:16,finishing:10,technique:8},'AMBIDEXTROUS')
 ]},
 {key:'secondaryWeapon',chapter:'WEAPON',name:'Secondary Weapon',prompt:'What keeps your main weapon useful when opponents adapt?',mode:'rarity',options:[
  option('One-Touch Passing','You keep combinations alive before pressure arrives.','common',{passing:6,vision:2}),
  option('Weak-Foot Training','Your weaker side becomes reliable enough to prevent easy defensive traps.','common',{weakFoot:6,technique:2}),
  option('Pressing Sense','You recognise pressing triggers before teammates do.','common',{defense:5,stamina:4,vision:2}),
  option('Ball Keeping','You protect possession until the next route opens.','common',{control:6,physical:3}),
  option('Stealth Movement','You attack blind spots instead of racing directly against defenders.','uncommon',{offBall:7,acceleration:3}),
  option('Kick Accuracy','Your passes and strikes repeatedly arrive in the intended zone.','uncommon',{passing:6,finishing:5,technique:3}),
  option('Vertical Leap','Your jumping reach changes which deliveries are playable.','uncommon',{physical:5,finishing:4}),
  option('Finesse Finish','Placement, disguise and timing matter more than raw force.','rare',{finishing:8,technique:5}),
  option('Counter-Pressing','Losing possession immediately triggers your best defensive work.','rare',{defense:8,stamina:5,ego:2}),
  option('Adaptive Dribbling','Your 1v1 choice changes according to the defender rather than a fixed move.','epic',{dribbling:9,vision:5,control:4}),
  option('Reflex Finishing','In chaotic box situations your body shoots before conscious planning catches up.','epic',{finishing:10,reactions:7}),
  option('Weapon Fusion','Your secondary tool naturally combines with your primary weapon.','legendary',{finishing:4,dribbling:4,vision:4,technique:5,ego:3})
 ]},
 {key:'egoStyle',chapter:'EGO',name:'Ego Style',prompt:'What kind of selfishness actually drives you?',mode:'rarity',options:[
  option('Adaptation Addict','You enjoy being forced to become a different player.', 'common',{vision:3,ego:4}),
  option('The King','You want the field to orbit your scoring.', 'common',{finishing:3,ego:5}),
  option('Freedom Seeker','Rigid instructions suffocate you; improvisation unlocks your best football.', 'common',{dribbling:3,ego:4}),
  option('Puzzle Solver','Every match becomes a chain of information problems.', 'common',{vision:5,reactions:3}),
  option('Hunter','You wait for vulnerability and attack it without sentiment.', 'common',{finishing:3,offBall:4}),
  option('Showman','Flair, humiliation and spectacle are part of winning.', 'common',{dribbling:4,technique:3,ego:2}),
  option('Challenger','The stronger the opponent, the more alive you become.', 'common',{ego:5,physical:2}),
  option('Controller','You want to dictate which choices everyone else is allowed to make.', 'common',{vision:4,passing:4,ego:2})
 ]},
 {key:'firstTeam',chapter:'FIRST SELECTION',name:'First Selection Team',prompt:'Which stratum team receives you?',mode:'equal',options:[
  option('Team Z','The chaotic underdogs containing Isagi, Bachira, Chigiri, Kunigami and Gagamaru.','common',{},'TEAM Z'),
  option('Team X','A group rapidly pulled into Barou’s orbit.','common',{},'TEAM X'),
  option('Team Y','A more analytical side shaped by Niko’s reading of the field.','common',{},'TEAM Y'),
  option('Team W','A coordinated group led by the Wanima twins.','common',{},'TEAM W'),
  option('Team V','The strongest opening trio: Nagi, Reo and Zantetsu.','common',{},'TEAM V')
 ]}
];




const HEIGHT_STAGE={key:'height',chapter:'PLAYER CREATION',name:'Height',prompt:'How tall is your player?',mode:'weights',options:[
 weighted('160 cm','Very short for elite football; sharp centre of gravity but contact is a challenge.',.6,{acceleration:3,control:2,physical:-4},'160',{heightCm:160}),
 weighted('163 cm','Low centre of gravity and explosive movement.',1.1,{acceleration:3,dribbling:1,physical:-3},'163',{heightCm:163}),
 weighted('166 cm','Compact and agile.',2,{acceleration:2,control:1,physical:-2},'166',{heightCm:166}),
 weighted('169 cm','Quick-footed and difficult to knock cleanly off balance.',3.5,{acceleration:2,control:1,physical:-1},'169',{heightCm:169}),
 weighted('172 cm','Below average height with useful agility.',6,{acceleration:1,control:1},'172',{heightCm:172}),
 weighted('175 cm','A balanced smaller frame.',9,{acceleration:1},'175',{heightCm:175}),
 weighted('178 cm','Balanced proportions with few obvious trade-offs.',13,{},'178',{heightCm:178}),
 weighted('181 cm','Close to the centre of the distribution.',16,{},'181',{heightCm:181}),
 weighted('184 cm','A little taller without sacrificing much mobility.',16,{physical:1},'184',{heightCm:184}),
 weighted('187 cm','Good reach and contact profile.',13,{physical:2,reactions:1},'187',{heightCm:187}),
 weighted('190 cm','Tall enough to influence aerial play significantly.',9,{physical:3,defense:1,acceleration:-1},'190',{heightCm:190}),
 weighted('193 cm','A powerful tall frame with major aerial upside.',6,{physical:4,defense:1,acceleration:-1},'193',{heightCm:193}),
 weighted('196 cm','Exceptional reach and presence.',3.5,{physical:5,defense:2,speed:-1,acceleration:-1},'196',{heightCm:196}),
 weighted('199 cm','Extremely tall even among professionals.',1.8,{physical:6,defense:2,speed:-2,acceleration:-2},'199',{heightCm:199}),
 weighted('202 cm','A freakishly tall football frame.',.7,{physical:7,defense:3,speed:-2,acceleration:-3},'202',{heightCm:202})
]};
BUILD_STAGES.splice(3,0,HEIGHT_STAGE);

const positionStage=BUILD_STAGES.find(s=>s.key==='position');
positionStage.options.push(
 option('Central Midfielder','You connect phases, progress possession and arrive where the game needs you.','common',{passing:4,vision:4,stamina:3,control:2},'CM'),
 option('Defensive Midfielder','You protect central space, read transitions and start attacks after regains.','common',{defense:6,vision:4,passing:3,stamina:3},'DM'),
 option('Left Back','You defend the flank, overlap when useful and survive isolated wide duels.','common',{defense:5,stamina:4,speed:3,passing:2},'LB'),
 option('Right Back','You defend the flank, overlap when useful and survive isolated wide duels.','common',{defense:5,stamina:4,speed:3,passing:2},'RB'),
 option('Left Wing-Back','You are responsible for both width and recovery over the entire flank.','common',{stamina:6,speed:4,passing:3,defense:3},'LWB'),
 option('Right Wing-Back','You are responsible for both width and recovery over the entire flank.','common',{stamina:6,speed:4,passing:3,defense:3},'RWB'),
 option('Centre Back','You defend the box, win duels and keep the line intact under pressure.','common',{defense:7,physical:5,reactions:3,vision:2},'CB'),
 option('Ball-Playing Centre Back','You break lines with passing while still carrying centre-back responsibility.','common',{defense:5,passing:5,vision:5,control:3},'BPCB'),
 option('Stopper','You step out aggressively to destroy attacks before they develop.','common',{defense:7,physical:6,acceleration:2,ego:2},'STOPPER'),
 option('Sweeper','You defend space behind the line through anticipation rather than constant contact.','common',{defense:6,vision:6,reactions:5,speed:2},'SW')
);

const ARCHETYPE_STAGE={key:'archetype',chapter:'PLAYER ARCHETYPE',name:'Player Archetype',prompt:'What kind of egoist does your natural game resemble?',mode:'rarity',options:[
 option('Clinical No. 9','Lives for efficient box movement and decisive finishing.','common',{finishing:4,offBall:4,reactions:2},'NO.9',{bonusText:'+ shot quality and finishing training',match:{goalP:.035,shots:.5},training:{finishing:.25}}),
 option('Space Hunter','Finds the patch of grass defenders forgot existed.','common',{offBall:5,vision:3,acceleration:2},'SPACE',{bonusText:'+ involvement from off-ball movement',match:{shots:.5,keyPasses:.3},training:{film:.2}}),
 option('Creative Playmaker','Treats teammates as moving pieces for chance creation.','common',{vision:4,passing:5,technique:2},'PLAYMAKER',{bonusText:'+ key passes and assist chance',match:{keyPasses:1,assistP:.045},training:{passing:.25,film:.15}}),
 option('1v1 Destroyer','Wants the defender isolated and beaten personally.','common',{dribbling:5,control:3,ego:2},'1V1',{bonusText:'+ dribble volume and success',match:{dribbles:1,dribbleP:.06},training:{duels:.3}}),
 option('Speed Demon','Turns open grass into a scoring chance before the defence can reset.','common',{speed:5,acceleration:5},'SPEED',{bonusText:'+ transition involvement',match:{shots:.35,dribbles:.5},training:{speed:.3}}),
 option('Power Striker','Wins collisions and converts force into shooting power.','common',{physical:5,shotPower:5},'POWER',{bonusText:'+ power-shot conversion',match:{goalP:.02,rating:.08},training:{gym:.3,finishing:.1}}),
 option('Target King','Pins centre-backs, protects service and dominates direct play.','common',{physical:6,control:3,finishing:2},'TARGET',{bonusText:'+ hold-up chances and aerial threat',match:{shots:.25,assistP:.02},training:{gym:.25}}),
 option('Aerial Predator','Attacks high balls as if every cross belongs to them.','common',{physical:4,finishing:4,reactions:3},'AERIAL',{bonusText:'+ finishing in high-contact games',match:{goalP:.025,shots:.25},training:{gym:.15,finishing:.15}}),
 option('Long-Range Cannon','Forces the defence to step out because distance is not safety.','common',{shotPower:6,technique:3,finishing:2},'CANNON',{bonusText:'+ extra shooting volume',match:{shots:.8,goalP:.01},training:{finishing:.2}}),
 option('Trap Genius','Can turn ugly service into an immediate attack.','common',{control:6,technique:5},'TRAP',{bonusText:'+ control protects performance floor',match:{performance:.08,dribbleP:.025},training:{duels:.15}}),
 option('Technical Artist','Solves tight spaces through touch, disguise and technique.','common',{technique:5,control:4,dribbling:4},'TECH',{bonusText:'+ dribble and creation efficiency',match:{dribbleP:.045,keyPasses:.35},training:{duels:.2,passing:.1}}),
 option('Pressing Demon','Treats defending as another route to the goal.','common',{defense:5,stamina:5,reactions:2},'PRESS',{bonusText:'+ defensive actions and transition chances',match:{defense:1.2,oppDefense:.05},training:{press:.3}}),
 option('Counterattack Assassin','Explodes into space the moment possession changes hands.','common',{speed:4,acceleration:4,offBall:4},'COUNTER',{bonusText:'+ better output against stronger teams',match:{underdog:.1,shots:.4},training:{speed:.15,film:.1}}),
 option('Shadow Runner','Lives just outside a marker’s field of attention.','common',{offBall:6,acceleration:3,reactions:2},'SHADOW',{bonusText:'+ shot volume from blind-side runs',match:{shots:.7},training:{film:.2}}),
 option('Reflex Poacher','Thrives when the box becomes too chaotic to consciously plan.','common',{reactions:6,finishing:4},'REFLEX',{bonusText:'+ conversion in high-event matches',match:{goalP:.03,performance:.04},training:{finishing:.2}}),
 option('Link-Up Conductor','Creates scoring routes through combinations rather than solo actions.','common',{passing:5,vision:4,control:2},'LINK',{bonusText:'+ assists and teammate goals',match:{keyPasses:.7,assistP:.035,mateGoals:.08},training:{passing:.3}}),
 option('Complete Forward','Has no single overwhelming identity but very few attacking holes.','common',{finishing:2,passing:2,dribbling:2,control:2,offBall:2,physical:2},'COMPLETE',{bonusText:'+ small bonus to every match phase',match:{goalP:.01,keyPasses:.25,dribbleP:.02,defense:.25,performance:.05},training:{finishing:.08,duels:.08,speed:.08,gym:.08,film:.08,passing:.08,press:.08}}),
 option('Chaos Egoist','Gets stronger as the match loses structure.','common',{ego:6,technique:3,reactions:3},'CHAOS',{bonusText:'+ higher ceiling on performance spins',match:{performance:.12},training:{ego:.35}}),
 option('Adaptive Solver','Reads what is failing and rebuilds their own game around it.','common',{vision:4,reactions:4,ego:3},'ADAPT',{bonusText:'+ better training and match-performance odds',match:{performance:.1},training:{finishing:.12,duels:.12,speed:.12,gym:.12,film:.12,passing:.12,press:.12,ego:.12}}),
 option('Two-Footed Killer','Creates shooting angles defenders normally remove.','common',{weakFoot:8,finishing:3,technique:2},'TWO-FOOT',{bonusText:'+ conversion and weak-side reliability',match:{goalP:.025},training:{finishing:.18}}),
 option('Defensive Forward','Can erase a build-up lane before becoming the first attacker.','common',{defense:6,stamina:4,physical:2},'DEF FWD',{bonusText:'+ tackles, interceptions and opponent suppression',match:{defense:1.5,oppDefense:.08},training:{press:.3}}),
 option('Transition Monster','Can attack, recover and attack again without disappearing from the game.','common',{stamina:6,speed:3,reactions:3},'TRANSITION',{bonusText:'+ involvement stays high when fitness drops',match:{performance:.06,energyShield:.08},training:{speed:.15,press:.2}}),
 option('Tempo Controller','Knows when a match needs acceleration and when it needs one extra touch.','common',{vision:5,passing:4,control:3},'TEMPO',{bonusText:'+ stable performance and creation',match:{performance:.07,keyPasses:.6},training:{film:.2,passing:.2}}),
 option('Clutch Specialist','Ordinary phases can be quiet, but decisive moments sharpen the ego.','common',{ego:5,reactions:4,finishing:2},'CLUTCH',{bonusText:'+ stronger odds in important fixtures',match:{clutch:.13},training:{ego:.25}})
,
 option('Lockdown Marker','Your best games make one elite attacker effectively disappear.','common',{defense:7,physical:4,reactions:3},'MARKER',{bonusText:'+ marking duels, tackles and opponent suppression',match:{defense:1.7,oppDefense:.09,performance:.05},training:{press:.35,gym:.12}}),
 option('Interception Predator','You hunt passing lanes before the ball is released.','common',{defense:6,vision:6,reactions:5},'INTERCEPTOR',{bonusText:'+ interceptions and transition starts',match:{defense:1.5,keyPasses:.25,performance:.06},training:{film:.3,press:.2}}),
 option('Aerial Enforcer','High balls and direct play become your territory.','common',{physical:7,defense:5,reactions:3},'ENFORCER',{bonusText:'+ clearances, duels and set-piece threat',match:{defense:1.3,clearances:1.1,shots:.15},training:{gym:.3}}),
 option('Ball-Playing Defender','You defend first, but possession after the regain becomes a weapon.','common',{defense:5,passing:6,vision:5,control:3},'BPD',{bonusText:'+ progression, key passes and stable defensive rating',match:{defense:.8,keyPasses:.7,performance:.07},training:{passing:.25,film:.2}}),
 option('Libero','You read danger early, sweep behind the line and carry into midfield.','common',{vision:6,defense:6,control:4,dribbling:2},'LIBERO',{bonusText:'+ interceptions, carries and build-up value',match:{defense:1.2,dribbles:.45,keyPasses:.35,performance:.08},training:{film:.25,duels:.1}}),
 option('Recovery Defender','You can be beaten once and still win the phase with pace and timing.','common',{speed:5,acceleration:5,defense:4,stamina:3},'RECOVERY',{bonusText:'+ recovery actions and defence against transitions',match:{defense:1,oppDefense:.06,performance:.05},training:{speed:.28,press:.15}}),
 option('Wide Duel Specialist','Wingers rarely get a clean 1v1 against you.','common',{defense:6,speed:4,acceleration:3,physical:2},'WIDE LOCK',{bonusText:'+ defensive actions against dribblers',match:{defense:1.4,oppDefense:.07},training:{press:.25,speed:.12}}),
 option('Engine Wing-Back','You repeatedly appear in both boxes without dropping out of the match.','common',{stamina:7,speed:4,passing:3,defense:3},'WING-BACK',{bonusText:'+ defensive volume, carries and chance creation',match:{defense:.7,keyPasses:.45,dribbles:.35,performance:.04},training:{speed:.2,passing:.12,press:.15}}),
 option('Midfield Anchor','You close central lanes and give everyone around you freedom to attack.','common',{defense:6,vision:5,passing:4,stamina:3},'ANCHOR',{bonusText:'+ interceptions, opponent suppression and progression',match:{defense:1.2,oppDefense:.06,keyPasses:.35},training:{film:.25,press:.2}}),
 option('Destroyer Six','You solve midfield problems through pressure, contact and repeat duels.','common',{defense:7,physical:5,stamina:5},'DESTROYER 6',{bonusText:'+ tackles and duel volume',match:{defense:1.8,performance:.04},training:{press:.3,gym:.2}}),
 option('Press-Bait Technician','You invite pressure, escape it, and break the opponent shape.','common',{control:6,passing:5,vision:4,physical:2},'PRESS BAIT',{bonusText:'+ progression and performance under pressure',match:{keyPasses:.55,dribbles:.35,performance:.09},training:{duels:.18,passing:.22}}),
 option('Defensive Commander','You organise the line, read danger and make teammates defend better.','common',{defense:6,vision:6,ego:4,reactions:3},'COMMANDER',{bonusText:'+ opponent suppression and defensive rating',match:{defense:1,oppDefense:.11,performance:.08},training:{film:.3,ego:.15}})
,
 option('Regista','You orchestrate from deep and turn possession into territory.','common',{passing:6,vision:6,control:3},'REGISTA',{bonusText:'+ deep creation and stable performance',match:{keyPasses:.9,performance:.08},training:{passing:.28,film:.22}}),
 option('Box-to-Box Engine','You want to be involved in every phase rather than own only one zone.','common',{stamina:7,defense:3,passing:3,offBall:3},'B2B',{bonusText:'+ mixed attacking and defensive volume',match:{defense:.7,keyPasses:.35,dribbles:.25,performance:.06},training:{speed:.12,press:.18,passing:.12}}),
 option('Deep-Lying Playmaker','You create from behind pressure instead of between the lines.','common',{passing:6,vision:7,technique:3},'DLP',{bonusText:'+ progression and key passes from deep',match:{keyPasses:1,performance:.07},training:{passing:.3,film:.2}}),
 option('Half-Space Creator','You live between full-back and centre-back and manufacture overloads.','common',{vision:5,passing:5,offBall:4,control:2},'HALF SPACE',{bonusText:'+ chance creation and late box involvement',match:{keyPasses:.8,shots:.25,assistP:.025},training:{film:.16,passing:.2}}),
 option('Inverted Full-Back','You leave the touchline and become an extra midfielder in possession.','common',{defense:4,passing:5,vision:5,control:3},'INVERTED',{bonusText:'+ build-up creation with defensive value',match:{defense:.7,keyPasses:.65,performance:.06},training:{passing:.2,film:.18}}),
 option('Overlap Specialist','Your timing outside the winger turns width into a repeated threat.','common',{stamina:5,speed:4,passing:4,offBall:3},'OVERLAP',{bonusText:'+ wide creation and repeated runs',match:{keyPasses:.6,dribbles:.3,performance:.04},training:{speed:.18,passing:.16}}),
 option('Underlap Specialist','You attack the inside channel from a nominally wide starting point.','common',{offBall:5,passing:4,acceleration:3,vision:3},'UNDERLAP',{bonusText:'+ late runs and cutback creation',match:{shots:.25,keyPasses:.55},training:{film:.15,speed:.12}}),
 option('Set-Piece Threat','Corners and free kicks create a second scoring identity.','common',{physical:4,finishing:3,technique:4},'SET PIECE',{bonusText:'+ occasional extra shot/assist value',match:{shots:.25,goalP:.012,assistP:.012},training:{finishing:.1,gym:.12}}),
 option('Raumdeuter','You contribute by appearing where structure has briefly failed.','common',{offBall:7,vision:4,reactions:4},'SPACE FINDER',{bonusText:'+ involvement without needing dribble volume',match:{shots:.45,keyPasses:.25,performance:.05},training:{film:.25}}),
 option('Press-Bait Eight','You invite midfield pressure to open the next line.','common',{control:6,passing:5,physical:3,vision:4},'PRESS BAIT 8',{bonusText:'+ press resistance and progression',match:{keyPasses:.55,dribbles:.4,performance:.08},training:{duels:.2,passing:.2}}),
 option('Counterpress Eight','Losing possession is simply the start of your next action.','common',{stamina:6,defense:5,reactions:4,passing:2},'COUNTERPRESS',{bonusText:'+ recoveries and transition creation',match:{defense:1,recoveries:.8,keyPasses:.25},training:{press:.28}}),
 option('One-Touch Connector','You keep attacks moving before the defence can lock onto you.','common',{passing:6,control:5,reactions:3},'ONE TOUCH',{bonusText:'+ combinations and assist chains',match:{keyPasses:.65,assistP:.025,mateGoals:.04},training:{passing:.24}}),
 option('Tempo Breaker','You deliberately change the speed of the game to disorganise opponents.','common',{vision:5,control:5,technique:4,ego:2},'TEMPO BREAK',{bonusText:'+ stable contribution and creation',match:{performance:.08,keyPasses:.45},training:{film:.18,passing:.15}}),
 option('Duel Monster','You actively seek physical and technical 1v1s because repeated wins tilt matches.','common',{physical:5,defense:4,dribbling:4,ego:3},'DUEL MONSTER',{bonusText:'+ both attacking and defensive duel volume',match:{defense:.8,dribbles:.6,performance:.05},training:{duels:.25,gym:.15}}),
 option('Playmaking Libero','You defend deep but want the first progressive action after every regain.','common',{defense:5,vision:6,passing:6,control:3},'PLAY LIBERO',{bonusText:'+ interceptions into immediate progression',match:{defense:1,keyPasses:.7,performance:.08},training:{film:.22,passing:.25}}),
 option('Utility Egoist','Your value is being able to solve a different role every match.','common',{vision:3,reactions:3,stamina:3,technique:3,ego:3},'UTILITY',{bonusText:'+ broad match and training consistency',match:{performance:.08,defense:.35,keyPasses:.25,dribbles:.2},training:{finishing:.06,duels:.06,speed:.06,gym:.06,film:.06,passing:.06,press:.06,defduels:.06,aerial:.06,shape:.06}})
]};
BUILD_STAGES.splice(1,0,ARCHETYPE_STAGE);

const primaryStage=BUILD_STAGES.find(s=>s.key==='primaryWeapon');
primaryStage.options.push(
 option('Power Shot','Pure force turns narrow openings into viable shots.','common',{shotPower:8,finishing:3},'POWER SHOT',{bonusText:'+3% conversion, +shot volume',match:{goalP:.03,shots:.35},training:{finishing:.15}}),
 option('Curve Shot','Bending strikes attack corners behind the keeper’s reach.','common',{technique:5,finishing:5},'CURVE',{bonusText:'+2.5% conversion',match:{goalP:.025},training:{finishing:.12}}),
 option('Volley Specialist','You are comfortable finishing before the ball reaches the ground.','common',{finishing:6,reactions:4,technique:3},'VOLLEY',{bonusText:'+ conversion from chaotic chances',match:{goalP:.025,performance:.03},training:{finishing:.18}}),
 option('Header Dominance','You consistently win and direct aerial service.','common',{physical:5,finishing:5},'HEADER',{bonusText:'+ aerial shot volume',match:{shots:.35,goalP:.02},training:{gym:.1,finishing:.12}}),
 option('Blind-Spot Runs','You enter the box from the defender’s dead angle.','uncommon',{offBall:9,acceleration:3},'BLIND SPOT',{bonusText:'+ extra shots',match:{shots:.7},training:{film:.2}}),
 option('Stop-and-Go Dribble','Sudden changes of pace freeze the defender’s feet.','uncommon',{dribbling:8,acceleration:5},'STOP-GO',{bonusText:'+ dribbles and success rate',match:{dribbles:1,dribbleP:.04},training:{duels:.22}}),
 option('Elastic Dribbling','Body elasticity creates escape routes in tiny spaces.','uncommon',{dribbling:8,control:6},'ELASTIC',{bonusText:'+6% dribble success',match:{dribbleP:.06},training:{duels:.25}}),
 option('Through-Ball Vision','You recognise the runner before the lane is obvious.','uncommon',{vision:8,passing:7},'THROUGH BALL',{bonusText:'+ key passes and assists',match:{keyPasses:1,assistP:.04},training:{passing:.25}}),
 option('Crossing','Wide service becomes a repeatable chance-creation weapon.','uncommon',{passing:7,technique:5},'CROSSING',{bonusText:'+ teammate goals and assists',match:{keyPasses:.7,assistP:.03,mateGoals:.07},training:{passing:.2}}),
 option('Hold-Up Play','You receive under contact and make the attack survive pressure.','uncommon',{physical:7,control:6},'HOLD-UP',{bonusText:'+ stable performance and assists',match:{performance:.05,assistP:.02},training:{gym:.18}}),
 option('Shot Fake','Your shooting threat becomes a dribbling weapon.','rare',{finishing:5,dribbling:7,technique:5},'SHOT FAKE',{bonusText:'+ dribbles and shooting quality',match:{dribbles:.6,dribbleP:.04,goalP:.015},training:{duels:.15,finishing:.12}}),
 option('Gyro Shot','Spin produces a late, awkward flight for the goalkeeper.','rare',{finishing:8,technique:7},'GYRO',{bonusText:'+4% conversion',match:{goalP:.04},training:{finishing:.2}}),
 option('Knuckleball','Unstable flight makes long-range strikes difficult to read.','rare',{shotPower:8,technique:7},'KNUCKLE',{bonusText:'+ long-range shot volume and conversion',match:{shots:.55,goalP:.025},training:{finishing:.2}}),
 option('Ball-Stealing','You turn reading and timing into immediate attacking turnovers.','rare',{defense:9,reactions:6},'STEAL',{bonusText:'+ defensive actions and opponent suppression',match:{defense:1.5,oppDefense:.07},training:{press:.25}}),
 option('Aerial Control','You can trap and redirect high balls without losing attack speed.','rare',{control:9,technique:6,physical:4},'AIR CONTROL',{bonusText:'+ performance floor and shot creation',match:{performance:.06,shots:.25},training:{duels:.15}}),
 option('Reflex Shooting','The body selects the finish before conscious thought catches up.','epic',{reactions:11,finishing:9},'REFLEX',{bonusText:'+5% conversion in high-pressure games',match:{goalP:.05,clutch:.06},training:{finishing:.25}}),
 option('Counter Timing','You recognise the exact instant a defensive line loses balance.','epic',{vision:8,offBall:9,acceleration:5},'COUNTER',{bonusText:'+ performance against stronger opponents',match:{underdog:.14,shots:.5},training:{film:.22}}),
 option('Perfect Feint Chain','Each defensive reaction becomes the setup for the next move.','epic',{dribbling:11,technique:8,ego:4},'FEINT CHAIN',{bonusText:'+10% dribble success',match:{dribbleP:.1,dribbles:1},training:{duels:.3}}),
 option('Predator Eye','Your attention narrows onto the goalkeeper’s vulnerable instant.','legendary',{finishing:12,vision:7,reactions:6},'PREDATOR EYE',{bonusText:'+7% conversion',match:{goalP:.07},training:{finishing:.28}}),
 option('Full Metavision','Continuous scanning turns the whole pitch into predictive information.','legendary',{vision:14,offBall:8,reactions:7,passing:5},'METAVISION',{bonusText:'+ performance, creation and interceptions',match:{performance:.15,keyPasses:1,defense:.7},training:{film:.35}}),
 option('Impossible First Touch','The first contact can kill, flick, redirect or instantly finish almost anything.','legendary',{control:14,technique:10,finishing:5},'FIRST TOUCH',{bonusText:'+ performance and chance quality',match:{performance:.12,goalP:.025,dribbleP:.035},training:{duels:.2}}),
 option('Flow-State Instinct','Elite pressure can unlock actions beyond your normal conscious level.','mythic',{ego:10,reactions:9,technique:6},'FLOW',{bonusText:'+ major boost to top performance tiers',match:{performance:.22,clutch:.12},training:{ego:.4}})
);


primaryStage.options.push(
 option('Man-Marking','You stay attached to a danger player until their preferred route disappears.','common',{defense:8,stamina:3},'MARKING',{bonusText:'+ defensive actions and star suppression',match:{defense:1.5,oppDefense:.08},training:{press:.25}}),
 option('Standing Tackle','Timing lets you win the ball without surrendering your feet.','common',{defense:8,reactions:4},'TACKLE',{bonusText:'+ tackle success',match:{defense:1.5},training:{press:.3}}),
 option('Body Block','You put your body between the shot and goal at the decisive instant.','common',{defense:7,physical:5,reactions:3},'BLOCK',{bonusText:'+ blocks and opponent scoring suppression',match:{blocks:1,oppDefense:.07},training:{gym:.15,press:.2}}),
 option('Aerial Dominance','You consistently win first contact against direct service.','uncommon',{defense:7,physical:7,reactions:3},'AIR DUEL',{bonusText:'+ clearances and aerial defence',match:{clearances:1.5,defense:1},training:{gym:.25}}),
 option('Passing-Lane Reading','You identify the pass before the receiver becomes dangerous.','uncommon',{defense:7,vision:8,reactions:5},'LANE READ',{bonusText:'+ interceptions and transition creation',match:{defense:1.4,keyPasses:.3,performance:.05},training:{film:.32}}),
 option('Recovery Pace','Your speed erases mistakes that would normally become chances.','uncommon',{speed:8,acceleration:7,defense:4},'RECOVERY',{bonusText:'+ transition defence and recovery actions',match:{defense:1,oppDefense:.06},training:{speed:.3}}),
 option('Long Diagonal','One regain can become an attack forty metres away.','rare',{passing:9,vision:7,technique:4},'DIAGONAL',{bonusText:'+ key passes from deep areas',match:{keyPasses:.9,assistP:.025},training:{passing:.3}}),
 option('Libero Carry','You step out of the line with the ball and create an overload yourself.','rare',{control:7,dribbling:6,vision:6,defense:4},'LIBERO RUN',{bonusText:'+ progressive carries and creation',match:{dribbles:.8,keyPasses:.4,performance:.06},training:{duels:.18}}),
 option('Last-Man Timing','You specialise in the single intervention that prevents a clear chance.','rare',{defense:10,reactions:8,speed:3},'LAST MAN',{bonusText:'+ blocks/interceptions in high-pressure games',match:{defense:1.6,blocks:.8,clutch:.05},training:{press:.3,film:.2}}),
 option('Defensive Metavision','Continuous scanning is used primarily to erase attacking routes.','epic',{defense:9,vision:12,reactions:7},'DEF META',{bonusText:'+ interceptions, blocks and defensive performance',match:{defense:2,blocks:.6,oppDefense:.1,performance:.12},training:{film:.38}}),
 option('Perfect Duel Sense','You read balance, body shape and touch well enough to dominate isolated duels.','epic',{defense:10,physical:6,reactions:6},'DUEL SENSE',{bonusText:'+ tackle/duel dominance',match:{defense:2.1,performance:.08},training:{press:.32,gym:.12}}),
 option('Fortress Aura','Attackers begin altering decisions simply because your zone feels closed.','legendary',{defense:13,physical:8,ego:5},'FORTRESS',{bonusText:'+ major opponent suppression and defensive volume',match:{defense:2.4,oppDefense:.14,performance:.12},training:{press:.35,gym:.18}}),
 option('Total Defensive Vision','You anticipate the entire attacking pattern before the final action forms.','mythic',{defense:14,vision:14,reactions:9},'TOTAL VISION',{bonusText:'+ elite interceptions, blocks and defensive performance',match:{defense:2.5,blocks:1,oppDefense:.16,performance:.18},training:{film:.45,press:.25}})
);

const secondaryStage=BUILD_STAGES.find(s=>s.key==='secondaryWeapon');
secondaryStage.options.push(
 option('Long-Range Threat','You can punish a defence for backing away.','common',{shotPower:5,finishing:3},'RANGE',{bonusText:'+ shot volume',match:{shots:.35},training:{finishing:.1}}),
 option('Body Feints','Small upper-body lies create genuine separation.','common',{dribbling:5,technique:3},'FEINT',{bonusText:'+ dribble success',match:{dribbleP:.025},training:{duels:.15}}),
 option('First-Touch Escape','Your first contact is designed to beat pressure, not merely control the ball.','common',{control:6,acceleration:2},'ESCAPE',{bonusText:'+ performance under pressure',match:{performance:.035},training:{duels:.12}}),
 option('Cutback Passing','You consistently find runners arriving behind the first defensive line.','common',{passing:5,vision:3},'CUTBACK',{bonusText:'+ assist chance',match:{assistP:.025,keyPasses:.25},training:{passing:.16}}),
 option('Recovery Speed','You can lose a duel and still re-enter the phase.','common',{speed:4,stamina:3,defense:2},'RECOVERY',{bonusText:'+ defensive volume',match:{defense:.5},training:{speed:.12,press:.1}}),
 option('Disguised Pass','Your body shape hides where the ball is actually going.','uncommon',{passing:6,technique:4},'DISGUISE',{bonusText:'+ key passes',match:{keyPasses:.5,assistP:.02},training:{passing:.18}}),
 option('Outside-Foot Technique','You create passing and shooting angles without resetting your body.','uncommon',{technique:6,weakFoot:3},'TRIVELA',{bonusText:'+ creation and conversion',match:{goalP:.012,keyPasses:.3},training:{passing:.1,finishing:.1}}),
 option('Press Resistance','Contact and pressure do not automatically end your possession.','uncommon',{control:6,physical:4},'PRESS RESIST',{bonusText:'+ stable performance',match:{performance:.06},training:{gym:.1,duels:.12}}),
 option('Interception Sense','You read the pass rather than chasing the receiver.','uncommon',{defense:6,vision:5},'INTERCEPT',{bonusText:'+ defensive actions',match:{defense:.8,oppDefense:.035},training:{press:.2}}),
 option('Near-Post Finish','You punish keepers who overprotect the far corner.','rare',{finishing:7,reactions:4},'NEAR POST',{bonusText:'+2.5% conversion',match:{goalP:.025},training:{finishing:.18}}),
 option('Lob Finish','You recognise when the keeper’s depth can be exploited.','rare',{finishing:6,technique:5},'LOB',{bonusText:'+2% conversion',match:{goalP:.02},training:{finishing:.15}}),
 option('Acrobatic Finish','Unbalanced balls can still become legitimate shots.','rare',{finishing:7,physical:4,technique:5},'ACROBAT',{bonusText:'+ shot conversion in chaos',match:{goalP:.02,performance:.035},training:{finishing:.18}}),
 option('Quick Release','You need less preparation time before passing or shooting.','rare',{reactions:6,technique:4},'QUICK',{bonusText:'+ performance and shot quality',match:{performance:.045,goalP:.015},training:{finishing:.1,passing:.1}}),
 option('Scanning Habit','You repeatedly refresh your picture of the pitch before the ball arrives.','rare',{vision:7,reactions:5},'SCAN',{bonusText:'+ performance and creation',match:{performance:.07,keyPasses:.35},training:{film:.22}}),
 option('Aerial Timing','You attack the ball at the instant the defender is least able to jump.','rare',{physical:4,reactions:6,finishing:5},'AIR TIMING',{bonusText:'+ aerial conversion',match:{goalP:.018,shots:.2},training:{gym:.1}}),
 option('Combination Chemistry','Short combinations become faster and more instinctive.','epic',{passing:7,control:5,vision:4},'CHEMISTRY',{bonusText:'+ teammate goals and assists',match:{mateGoals:.08,assistP:.035,keyPasses:.4},training:{passing:.2}}),
 option('Clutch Gear','Your decision speed improves when the match reaches a decisive state.','epic',{ego:6,reactions:6},'CLUTCH',{bonusText:'+ important-match performance',match:{clutch:.1},training:{ego:.25}}),
 option('Mini-Metavision','You cannot sustain full predictive scanning, but can access it in key phases.','epic',{vision:9,offBall:5,reactions:4},'MINI META',{bonusText:'+ performance and defensive reads',match:{performance:.09,defense:.45},training:{film:.25}}),
 option('Two-Stage Shot','A second shooting motion punishes defenders who commit to the first.','legendary',{finishing:9,technique:7,ego:4},'2-STAGE',{bonusText:'+4% conversion',match:{goalP:.04},training:{finishing:.22}}),
 option('Perfect Weak Foot','The supposed weaker side is almost impossible to target defensively.','legendary',{weakFoot:12,technique:5},'WEAK FOOT',{bonusText:'+2.5% conversion and stable technique',match:{goalP:.025,performance:.05},training:{finishing:.18}})
);


secondaryStage.options.push(
 option('Shoulder-to-Shoulder','You remain balanced through contact and move attackers away from preferred lines.','common',{physical:5,defense:4},'CONTACT',{bonusText:'+ duel success',match:{defense:.6},training:{gym:.18}}),
 option('Clearance Technique','You do not merely survive dangerous balls; you clear them into useful zones.','common',{defense:5,technique:3},'CLEAR',{bonusText:'+ clearances and transition quality',match:{clearances:.7,keyPasses:.15},training:{press:.12}}),
 option('Cover Shadow','Your positioning blocks one passing lane while you pressure another.','common',{defense:5,vision:4,stamina:2},'SHADOW',{bonusText:'+ interceptions and pressing value',match:{defense:.7,oppDefense:.035},training:{film:.18,press:.14}}),
 option('Back-Post Awareness','You consistently find danger arriving behind the line.','uncommon',{defense:6,reactions:5,vision:3},'BACK POST',{bonusText:'+ blocks and clearances',match:{blocks:.5,clearances:.5},training:{film:.2}}),
 option('Press Trigger','You recognise exactly when an opponent touch has become vulnerable.','uncommon',{defense:5,reactions:5,stamina:3},'TRIGGER',{bonusText:'+ tackle volume',match:{defense:.8},training:{press:.22}}),
 option('Line-Breaking Pass','You can bypass midfield from deep without surrendering possession.','rare',{passing:7,vision:6,technique:3},'LINE BREAK',{bonusText:'+ deep creation',match:{keyPasses:.55,assistP:.015},training:{passing:.22}}),
 option('Emergency Block','When structure fails, you still find a way to get between ball and goal.','rare',{defense:7,reactions:7,physical:3},'EMERGENCY',{bonusText:'+ clutch blocks',match:{blocks:.7,clutch:.04},training:{press:.2}}),
 option('Sweeper Timing','You leave the line only when the space behind absolutely requires it.','rare',{defense:7,vision:7,speed:3},'SWEEPER',{bonusText:'+ recoveries and interceptions',match:{defense:.8,performance:.05},training:{film:.24}}),
 option('Progressive Carry','You can turn a regain into controlled territory without forcing a pass.','epic',{control:7,dribbling:6,physical:3},'CARRY',{bonusText:'+ carries and build-up performance',match:{dribbles:.65,performance:.06},training:{duels:.18}}),
 option('Captaincy','Organisation and conviction improve the whole defensive unit around you.','epic',{ego:6,vision:5,defense:5},'CAPTAIN',{bonusText:'+ team defensive suppression',match:{oppDefense:.08,performance:.06},training:{ego:.22,film:.15}})
);


/* v12 creation variety expansion */
const physiqueStageV12=BUILD_STAGES.find(s=>s.key==='physique');
physiqueStageV12.options.push(
 option('Wirey Endurance','Light frame, huge work rate, difficult to completely exhaust.','common',{stamina:6,speed:2,physical:-2},'WIREY'),
 option('Low-Centre Dynamo','Compact legs and balance make changes of direction unusually sharp.','common',{acceleration:4,control:3,dribbling:2,physical:-1},'DYNAMO'),
 option('Broad-Shouldered','Strong through contact without being a pure heavyweight.','common',{physical:5,control:2,speed:-1},'BROAD'),
 option('Long-Limbed','Reach helps interceptions and awkward touches, though tight turns are harder.','common',{defense:3,reactions:2,control:-1,acceleration:-1},'LONG'),
 option('Marathon Engine','Repeated movement is your physical identity.','common',{stamina:8,speed:1,shotPower:-1},'ENGINE'),
 option('Heavy Core','Balance and resistance to contact are excellent; explosive starts are not.','common',{physical:7,control:2,acceleration:-2},'CORE'),
 option('Elastic Hips','Rotation and body feints come naturally.','uncommon',{dribbling:5,technique:4,control:2},'ELASTIC'),
 option('Fast-Twitch Frame','Short explosive actions are exceptional, but repeated output costs more.','uncommon',{acceleration:8,speed:4,stamina:-2},'FAST TWITCH'),
 option('Endurance Sprinter','You can repeat high-speed runs far more often than most.','uncommon',{speed:6,stamina:6,physical:-1},'ENDURANCE'),
 option('Contact Sprinter','You keep speed through shoulder contact.','uncommon',{speed:5,physical:5,acceleration:2},'CONTACT'),
 option('Explosive Jumper','Vertical power creates an aerial advantage despite ordinary height.','uncommon',{physical:5,reactions:3,acceleration:2},'JUMPER'),
 option('Natural Balance','You stay technically functional through bumps, turns and awkward landings.','uncommon',{control:5,physical:4,technique:2},'BALANCE'),
 option('Giant Frame','Size changes the geometry of duels, but costs some agility.','rare',{physical:10,defense:4,acceleration:-4,speed:-2},'GIANT'),
 option('Featherweight Technician','Very light movement and touch at the cost of contact strength.','rare',{control:7,dribbling:6,acceleration:4,physical:-5},'FEATHER'),
 option('Predatory Reflexes','Your body reacts before conscious thought catches up.','rare',{reactions:8,acceleration:3,ego:1},'REFLEX'),
 option('Durable Frame','You absorb workloads and contact with unusually little drop-off.','rare',{stamina:7,physical:7,fitness:0},'DURABLE'),
 option('Hypermobile Athlete','Extreme mobility opens unusual technical actions and recovery movements.','rare',{technique:6,control:5,reactions:3,physical:1},'HYPERMOBILE'),
 option('Elite Coordination','Running, striking and turning mechanics all begin unusually clean.','epic',{technique:6,control:5,acceleration:4,reactions:4},'COORDINATED'),
 option('Complete Athlete','No glaring physical weakness and several clear strengths.','epic',{speed:5,acceleration:5,physical:5,stamina:5,reactions:3},'COMPLETE ATHLETE'),
 option('Monster Frame','A rare combination of size, force and usable mobility.','legendary',{physical:11,speed:5,acceleration:3,stamina:5,defense:3},'MONSTER')
);

const egoStageV12=BUILD_STAGES.find(s=>s.key==='egoStyle');
egoStageV12.options.push(
 option('Devourer','You instinctively steal useful ideas from opponents and make them your own.','common',{vision:3,ego:4,technique:1},'DEVOURER',{statBias:{vision:.02,technique:.015}}),
 option('Perfectionist','Small technical mistakes bother you more than losing the duel itself.','common',{technique:4,control:3,ego:2},'PERFECTION',{statBias:{technique:.025,control:.02,stamina:-.01}}),
 option('Underdog','Being underestimated sharpens you rather than discouraging you.','common',{ego:4,stamina:2,reactions:2},'UNDERDOG',{statBias:{ego:.025,reactions:.015}}),
 option('Rivalry Addict','You need a specific opponent to drag your best football out of you.','common',{ego:4,reactions:3,physical:1},'RIVAL',{statBias:{reactions:.02,ego:.025}}),
 option('Cold Executor','Emotion disappears once the decisive action arrives.','common',{finishing:3,reactions:3,control:2},'EXECUTOR',{statBias:{finishing:.025,reactions:.02,dribbling:-.015}}),
 option('Artist','You care about solving football beautifully as much as efficiently.','common',{technique:4,dribbling:3,control:2},'ARTIST',{statBias:{technique:.025,dribbling:.02,defense:-.015}}),
 option('Provocateur','You deliberately drag opponents into emotional, physical games.','common',{ego:4,physical:3,defense:1},'PROVOKE',{statBias:{physical:.02,ego:.02,control:-.01}}),
 option('Disciple','You improve fastest when a stronger player gives you a model to chase.','common',{vision:2,technique:2,ego:2},'DISCIPLE',{statBias:{vision:.015,technique:.015}}),
 option('Rebel','Being told what not to do makes the forbidden option more attractive.','common',{ego:5,dribbling:2,technique:2},'REBEL',{statBias:{ego:.025,dribbling:.015,passing:-.015}}),
 option('Architect','You want the goal to emerge from a sequence you designed several actions earlier.','common',{vision:5,passing:3,ego:2},'ARCHITECT',{statBias:{vision:.03,passing:.02,acceleration:-.01}}),
 option('Gladiator','You understand yourself most clearly through direct contests.','common',{physical:4,ego:4,defense:2},'GLADIATOR',{statBias:{physical:.025,defense:.015,passing:-.01}}),
 option('Survivor','Your ego is less about beauty than refusing to disappear from the project.','common',{stamina:4,reactions:3,ego:3},'SURVIVOR',{statBias:{stamina:.025,reactions:.015}}),
 option('Collector','You measure progress in weapons, solutions and things you can now do.','common',{technique:3,vision:3,ego:3},'COLLECTOR',{statBias:{technique:.02,vision:.02}}),
 option('Tactician','Winning the positional battle matters more than being the loudest player.','common',{vision:5,defense:3,passing:2},'TACTICIAN',{statBias:{vision:.03,defense:.02,shotPower:-.01}}),
 option('Executioner','Once an opponent exposes a weakness, you attack the same wound until it breaks.','uncommon',{finishing:4,ego:5,offBall:2},'EXECUTIONER',{statBias:{finishing:.03,offBall:.02,passing:-.015}}),
 option('Chaos Lover','Broken structure makes you more comfortable, not less.','uncommon',{ego:5,reactions:4,dribbling:2},'CHAOS',{statBias:{reactions:.025,dribbling:.015,passing:-.01}}),
 option('Selfless Egoist','You use combinations and teammates to maximise your own decisive influence.','uncommon',{passing:4,vision:4,offBall:2},'SELFLESS',{statBias:{passing:.025,vision:.025}}),
 option('Apex Mentality','You assume the match has a hierarchy and intend to stand at its top.','rare',{ego:7,physical:2,finishing:2},'APEX',{statBias:{ego:.04,finishing:.015,passing:-.015}}),
 option('Blank-Slate Ego','You have unusually little attachment to one solution and can rebuild quickly.','rare',{vision:4,reactions:4,technique:3},'BLANK SLATE',{statBias:{vision:.02,reactions:.02,technique:.02}}),
 option('Transcendent Ego','Extreme pressure is where your self-image becomes clearest rather than weakest.','epic',{ego:9,reactions:5,technique:3},'TRANSCEND',{statBias:{ego:.045,reactions:.03}})
);

ARCHETYPE_STAGE.options.push(
 option('Second-Ball Hunter','You arrive first when structure breaks after a duel, block or save.','common',{reactions:5,offBall:4,stamina:2},'2ND BALL',{bonusText:'+ recoveries and loose-ball involvement',match:{recoveries:1,shots:.2},training:{press:.14,film:.12}}),
 option('Cut-In Winger','You begin wide but treat the half-space as the real route to goal.','common',{dribbling:5,finishing:3,offBall:3},'CUT IN',{bonusText:'+ shooting after carries',match:{shots:.45,dribbles:.5},training:{duels:.22,finishing:.1}}),
 option('Touchline Winger','You stretch the pitch and repeatedly isolate the full-back.','common',{speed:4,dribbling:5,passing:3},'TOUCHLINE',{bonusText:'+ dribbles and wide creation',match:{dribbles:.8,keyPasses:.45},training:{duels:.22,passing:.12}}),
 option('Inside Forward','You attack as a scorer from a nominally wide role.','common',{finishing:4,offBall:4,acceleration:3},'INSIDE FWD',{bonusText:'+ extra shooting from wide starting areas',match:{shots:.55,goalP:.015},training:{finishing:.16}}),
 option('Wide Playmaker','You create from the flank rather than simply crossing or dribbling.','common',{passing:5,vision:5,control:3},'WIDE PLAY',{bonusText:'+ key passes from wide areas',match:{keyPasses:.85,assistP:.02},training:{passing:.25}}),
 option('Mezzala','You drift out of central midfield into attacking half-spaces.','common',{passing:4,offBall:4,vision:4,stamina:2},'MEZZALA',{bonusText:'+ mixed creation and late arrivals',match:{keyPasses:.55,shots:.3},training:{film:.16,passing:.16}}),
 option('Carrilero','You connect midfield and flank while constantly covering transitions.','common',{stamina:5,passing:3,defense:3,vision:2},'CARRILERO',{bonusText:'+ recovery and linking volume',match:{defense:.6,keyPasses:.35,recoveries:.5},training:{press:.18,passing:.12}}),
 option('Deep Runner','You attack from midfield through long, delayed runs rather than constant occupation.','common',{stamina:5,offBall:5,acceleration:3},'DEEP RUN',{bonusText:'+ late shooting involvement',match:{shots:.4,performance:.04},training:{speed:.14,film:.15}}),
 option('Ball-Winning Eight','You press aggressively without becoming a pure holding midfielder.','common',{defense:5,stamina:5,reactions:3,passing:2},'BWM 8',{bonusText:'+ defensive actions with transition creation',match:{defense:.9,keyPasses:.25},training:{press:.28}}),
 option('Covering Centre-Back','Your first instinct is to protect space behind aggressive teammates.','common',{defense:6,speed:3,vision:4,reactions:3},'COVER CB',{bonusText:'+ recoveries and last-man actions',match:{defense:1.25,blocks:.45},training:{shape:.28,speed:.1}}),
 option('Front-Foot Centre-Back','You attack receivers before they can turn.','common',{defense:7,physical:4,acceleration:2},'FRONT FOOT',{bonusText:'+ tackles and pressure',match:{defense:1.45,oppDefense:.05},training:{defduels:.28}}),
 option('Overlap Centre-Back','You occasionally carry beyond midfield to create an unexpected overload.','uncommon',{defense:5,dribbling:4,passing:4,stamina:3},'OVERLAP CB',{bonusText:'+ carries and deep creation',match:{defense:.75,dribbles:.45,keyPasses:.35},training:{duels:.14,passing:.14}}),
 option('Set-Piece Centre-Back','You defend first but become a genuine scoring threat on dead balls.','uncommon',{defense:6,physical:5,finishing:3,reactions:2},'SET PIECE CB',{bonusText:'+ defensive value with occasional goal threat',match:{defense:1,shots:.22,goalP:.01},training:{aerial:.25}}),
 option('Transition Six','You specialise in the instant after possession changes hands.','common',{defense:5,reactions:5,passing:3,stamina:3},'TRANSITION 6',{bonusText:'+ recoveries and fast progression',match:{recoveries:.8,keyPasses:.35,defense:.7},training:{press:.22,film:.16}}),
 option('Press-Resistant Six','You invite pressure because escaping it opens the entire pitch.','uncommon',{control:6,passing:5,physical:3,vision:3},'PRESS 6',{bonusText:'+ stable progression under pressure',match:{keyPasses:.5,dribbles:.35,performance:.07},training:{duels:.2,passing:.2}}),
 option('False Full-Back','You begin as a defender and repeatedly appear as a midfielder in possession.','uncommon',{passing:5,vision:5,control:4,defense:3},'FALSE FB',{bonusText:'+ build-up and positional flexibility',match:{keyPasses:.6,defense:.55,performance:.06},training:{passing:.22,film:.18}}),
 option('Crossing Wing-Back','Your main attacking value is repeated high-quality delivery from wide zones.','common',{passing:6,stamina:5,speed:3},'CROSS WB',{bonusText:'+ wide chance creation',match:{keyPasses:.8,assistP:.025},training:{passing:.25,speed:.1}}),
 option('Inverted Winger','You receive wide but solve the game with central combinations and shooting angles.','common',{control:4,dribbling:4,vision:3,finishing:3},'INV WINGER',{bonusText:'+ mixed dribble, creation and shot value',match:{dribbles:.45,keyPasses:.35,shots:.3},training:{duels:.16,film:.12}}),
 option('Shadow Striker','You avoid being the highest player and attack the space another forward creates.','uncommon',{offBall:6,finishing:4,reactions:3},'SHADOW 10',{bonusText:'+ late goal involvement',match:{shots:.6,goalP:.012},training:{film:.2,finishing:.12}}),
 option('Pressing Ten','You create attacking chances by hunting central build-up.','common',{stamina:5,defense:4,vision:3,offBall:2},'PRESS 10',{bonusText:'+ recoveries and transition creation',match:{defense:.65,recoveries:.6,keyPasses:.25},training:{press:.25}}),
 option('Deep Target','You use strength and control to connect play from deeper than a normal target forward.','uncommon',{physical:6,control:5,passing:3,vision:2},'DEEP TARGET',{bonusText:'+ hold-up creation and stability',match:{keyPasses:.4,assistP:.015,performance:.05},training:{gym:.22,passing:.1}}),
 option('False Centre-Back','You step into midfield so aggressively that your nominal position becomes misleading.','rare',{defense:5,passing:6,vision:6,control:4},'FALSE CB',{bonusText:'+ deep progression with defensive responsibility',match:{defense:.7,keyPasses:.7,performance:.08},training:{film:.25,passing:.25}}),
 option('Emergency Goal Threat','Your normal role is secondary to an instinct for arriving in decisive chaos.','rare',{reactions:7,offBall:4,ego:3},'CHAOS THREAT',{bonusText:'+ decisive-event odds in broken games',match:{shots:.25,performance:.07,clutch:.06},training:{ego:.2,film:.12}}),
 option('Adaptive Generalist','You do not dominate one phase, but rapidly identify what the match lacks.','rare',{vision:4,reactions:4,technique:4,stamina:3,ego:2},'GENERALIST',{bonusText:'+ broad consistency and flexible training',match:{performance:.1,defense:.35,keyPasses:.3,dribbles:.25},training:{finishing:.07,duels:.07,speed:.07,gym:.07,film:.07,passing:.07,press:.07,defduels:.07,aerial:.07,shape:.07}})
);

const primaryV12=BUILD_STAGES.find(s=>s.key==='primaryWeapon');
primaryV12.options.push(
 option('Low Driven Shot','You strike through crowded spaces before the keeper can set.','common',{finishing:5,shotPower:5},'LOW DRIVE',{bonusText:'+ conversion in tight shooting windows',match:{goalP:.018,shots:.2},training:{finishing:.14}}),
 option('Chip Finish','You punish keepers who commit too early.','common',{finishing:5,technique:4},'CHIP',{bonusText:'+ specialist finishing conversion',match:{goalP:.016},training:{finishing:.13}}),
 option('Near-Post Blast','You attack the keeper’s supposedly safe side with speed and power.','common',{finishing:5,shotPower:5,reactions:2},'NEAR POST',{bonusText:'+ close-range shot conversion',match:{goalP:.02},training:{finishing:.15}}),
 option('Half-Volley','Bouncing balls become immediate shooting opportunities.','uncommon',{finishing:6,technique:6,reactions:3},'HALF VOLLEY',{bonusText:'+ chaotic-shot conversion',match:{goalP:.022,performance:.025},training:{finishing:.17}}),
 option('Outside-Foot Strike','You can bend shots without opening your body conventionally.','uncommon',{technique:7,finishing:5,weakFoot:2},'TRIVELA SHOT',{bonusText:'+ unusual shooting angles',match:{goalP:.022},training:{finishing:.16}}),
 option('Step-Over Chain','Repeated body feints let you manufacture the defender reaction you want.','common',{dribbling:6,acceleration:3,ego:2},'STEP-OVER',{bonusText:'+ take-ons and isolation value',match:{dribbles:.7,dribbleP:.03},training:{duels:.22}}),
 option('La Croqueta','Fast lateral touches slip through narrow pressure.','uncommon',{dribbling:7,control:6,acceleration:2},'CROQUETA',{bonusText:'+ tight-space dribble success',match:{dribbles:.55,dribbleP:.04},training:{duels:.22}}),
 option('Body-Swerve Dribble','You beat players without needing many touches.','common',{dribbling:5,acceleration:4,control:3},'SWERVE',{bonusText:'+ efficient take-ons',match:{dribbles:.55,dribbleP:.025},training:{duels:.18}}),
 option('Progressive Carry','You advance territory by carrying through pressure rather than passing around it.','common',{dribbling:5,control:4,physical:3},'CARRY',{bonusText:'+ carry volume and progression',match:{dribbles:.65,performance:.03},training:{duels:.18}}),
 option('Switch of Play','You can move the whole defensive block with one long pass.','common',{passing:7,vision:5,technique:2},'SWITCH',{bonusText:'+ deep key-pass creation',match:{keyPasses:.65},training:{passing:.24}}),
 option('Vertical Laser Pass','You attack narrow central lanes with speed and precision.','uncommon',{passing:8,vision:6,reactions:2},'LASER PASS',{bonusText:'+ line-breaking creation',match:{keyPasses:.8,assistP:.018},training:{passing:.27}}),
 option('No-Look Pass','Body orientation lies while the ball goes somewhere else.','rare',{passing:7,vision:7,technique:5},'NO LOOK',{bonusText:'+ deceptive chance creation',match:{keyPasses:.8,assistP:.02},training:{passing:.25}}),
 option('Press Trap','You deliberately show the opponent a route you are ready to steal.','uncommon',{defense:7,vision:6,reactions:4},'PRESS TRAP',{bonusText:'+ interceptions and turnovers',match:{defense:1.2,recoveries:.5},training:{press:.27,film:.2}}),
 option('Sliding Tackle','You can attack the ball from ranges most players cannot safely attempt.','uncommon',{defense:8,physical:4,reactions:3},'SLIDE',{bonusText:'+ duel volume with some risk',match:{defense:1.35},training:{defduels:.28}}),
 option('Aerial Interception','Reach and timing let you kill direct passes before they reach the receiver.','rare',{defense:8,reactions:6,physical:4},'AIR INTERCEPT',{bonusText:'+ clearances and interceptions',match:{defense:1.1,clearances:.8},training:{aerial:.3}}),
 option('Counterpress Trigger','You recognise the exact instant a lost ball becomes recoverable.','rare',{defense:7,stamina:6,reactions:5},'COUNTERPRESS',{bonusText:'+ recoveries after turnovers',match:{recoveries:1,defense:.8},training:{press:.3}}),
 option('Third-Man Run','You exploit combinations by becoming the runner nobody initially tracks.','rare',{offBall:8,vision:5,acceleration:3},'3RD MAN',{bonusText:'+ late involvement and chance creation',match:{shots:.3,keyPasses:.3},training:{film:.24}}),
 option('Tempo Dictation','You manipulate when possession speeds up or slows down.','epic',{vision:9,passing:8,control:5},'TEMPO',{bonusText:'+ stable creation and control',match:{keyPasses:.9,performance:.09},training:{passing:.28,film:.25}}),
 option('Duel Reading','You recognise the opponent’s balance before committing your own body.','epic',{defense:9,reactions:8,vision:5},'DUEL READ',{bonusText:'+ defensive duel and interception quality',match:{defense:1.7,blocks:.35,performance:.08},training:{defduels:.32,film:.22}}),
 option('Complete Scanning','You continuously refresh information before, during and after receiving.','legendary',{vision:13,reactions:8,control:5,offBall:4},'SCAN',{bonusText:'+ all-phase decision quality',match:{keyPasses:.8,defense:.65,performance:.14},training:{film:.4}})
);

const secondaryV12=BUILD_STAGES.find(s=>s.key==='secondaryWeapon');
secondaryV12.options.push(
 option('Backheel Link','You can keep combinations alive without turning toward the ball.','common',{passing:4,technique:3,reactions:2},'BACKHEEL',{bonusText:'+ combination creation',match:{keyPasses:.25},training:{passing:.12}}),
 option('Dummy Run','Your movement creates value even when you never receive the pass.','common',{offBall:5,ego:1},'DUMMY',{bonusText:'+ teammate goal creation',match:{mateGoals:.04,performance:.025},training:{film:.14}}),
 option('Shielding','You protect the ball long enough for the next action to appear.','common',{physical:4,control:4},'SHIELD',{bonusText:'+ stable possession under contact',match:{performance:.03},training:{gym:.12,duels:.1}}),
 option('Reverse Pass','You can attack the lane opposite your body orientation.','common',{passing:5,vision:4,technique:2},'REVERSE',{bonusText:'+ key-pass variety',match:{keyPasses:.3},training:{passing:.15}}),
 option('Cutback Delivery','You consistently find the dangerous runner behind the defensive line.','common',{passing:5,vision:3,offBall:2},'CUTBACK',{bonusText:'+ assist chance from wide areas',match:{assistP:.018,keyPasses:.25},training:{passing:.16}}),
 option('Delayed Run','You arrive after defenders have already committed to the first threat.','common',{offBall:5,reactions:3},'DELAY',{bonusText:'+ late shooting involvement',match:{shots:.25},training:{film:.15}}),
 option('Toe-Poke Finish','Minimal backlift lets you shoot in tiny spaces.','uncommon',{finishing:5,reactions:4},'TOE POKE',{bonusText:'+ close-range conversion',match:{goalP:.014},training:{finishing:.14}}),
 option('Heel-to-Heel Burst','A simple touch pattern gives you immediate separation.','uncommon',{acceleration:5,dribbling:4},'HEEL BURST',{bonusText:'+ take-on volume',match:{dribbles:.35},training:{speed:.12,duels:.12}}),
 option('Underlap Timing','You attack the inside lane while a teammate holds width.','uncommon',{offBall:5,vision:3,acceleration:2},'UNDERLAP',{bonusText:'+ half-space involvement',match:{shots:.18,keyPasses:.2},training:{film:.16}}),
 option('Overlap Timing','You choose the exact moment to go around the outside.','uncommon',{stamina:4,speed:3,offBall:3},'OVERLAP',{bonusText:'+ wide involvement',match:{keyPasses:.25,dribbles:.18},training:{speed:.12}}),
 option('Second-Ball Sense','You are unusually quick to attack rebounds and broken clearances.','uncommon',{reactions:6,offBall:3},'2ND BALL',{bonusText:'+ chaotic-phase involvement',match:{recoveries:.35,shots:.12},training:{film:.16}}),
 option('Tactical Foul Sense','You recognise when stopping the transition matters more than staying clean.','uncommon',{defense:5,vision:3,ego:2},'TACTICAL FOUL',{bonusText:'+ transition suppression with discipline risk',match:{oppDefense:.025,defense:.35},training:{press:.15}}),
 option('Covering Run','You instinctively protect the space a teammate has abandoned.','common',{defense:4,stamina:4,vision:2},'COVER',{bonusText:'+ recoveries and defensive stability',match:{recoveries:.45,defense:.3},training:{shape:.18}}),
 option('Near-Side Block','You close shooting angles early rather than reacting after the shot.','rare',{defense:6,reactions:5},'ANGLE BLOCK',{bonusText:'+ block frequency',match:{blocks:.45},training:{shape:.2}}),
 option('One-Touch Layoff','You can redirect difficult service into a teammate’s path immediately.','rare',{control:5,passing:5,reactions:3},'LAYOFF',{bonusText:'+ combination assist chains',match:{keyPasses:.35,mateGoals:.025},training:{passing:.18}}),
 option('Disguised Cross','Your delivery looks like a pass, shot or carry until the final action.','rare',{passing:6,technique:5,vision:3},'DISGUISED CROSS',{bonusText:'+ wide chance creation',match:{keyPasses:.4,assistP:.014},training:{passing:.2}}),
 option('Half-Turn Receive','You receive already oriented toward the next line.','rare',{control:6,vision:4,reactions:3},'HALF TURN',{bonusText:'+ progression and stable performance',match:{performance:.045,keyPasses:.2},training:{duels:.12,film:.14}}),
 option('Aggressive Step','You leave the line early to prevent the receiver turning.','rare',{defense:6,acceleration:3,reactions:3},'STEP OUT',{bonusText:'+ front-foot defensive actions',match:{defense:.55},training:{defduels:.18}}),
 option('Scanning Before Receive','You know more before the ball arrives than most players do afterwards.','epic',{vision:7,reactions:5,control:3},'PRE-SCAN',{bonusText:'+ stable creation and interception value',match:{performance:.065,keyPasses:.3,defense:.2},training:{film:.24}}),
 option('Pressure Release','One touch can eliminate the nearest press and expose the next line.','epic',{control:7,technique:5,acceleration:2},'RELEASE',{bonusText:'+ press resistance and carries',match:{dribbles:.3,performance:.06},training:{duels:.2}})
);


/* v13 additional creation diversity */
egoStageV12.options.push(
 option('Specialist','You would rather become terrifying at one thing than merely good at ten.','common',{ego:4,technique:2},'SPECIALIST',{statBias:{ego:.02,technique:.015}}),
 option('Opportunist','You do not need control of the match; you need one exploitable mistake.','common',{reactions:4,offBall:3,ego:2},'OPPORTUNIST',{statBias:{reactions:.025,offBall:.02}}),
 option('Pressure Junkie','Ordinary matches bore you; extreme stakes make decisions feel simpler.','common',{ego:5,reactions:3},'PRESSURE',{statBias:{ego:.03,reactions:.02}}),
 option('Rationalist','You distrust flair that cannot be repeated under pressure.','common',{vision:4,passing:3,control:2},'RATIONAL',{statBias:{vision:.02,passing:.02,dribbling:-.01}}),
 option('Gambler','You accept lower-percentage choices if the reward can break the match.','common',{ego:4,technique:3,vision:2},'GAMBLER',{statBias:{ego:.02,technique:.015,defense:-.01}}),
 option('Dominator','Winning is not enough; you want opponents to alter their game because of you.','uncommon',{ego:6,physical:3,offBall:2},'DOMINATOR',{statBias:{ego:.035,physical:.02}}),
 option('Mirror','Your sense of self sharpens by matching somebody else’s strength directly.','uncommon',{vision:3,technique:4,reactions:3},'MIRROR',{statBias:{technique:.02,reactions:.02}}),
 option('Isolationist','You trust your own solution before combinations or instructions.','common',{ego:5,dribbling:3},'ISOLATION',{statBias:{ego:.025,dribbling:.02,passing:-.025}}),
 option('Connector Ego','Your selfish goal is to become the player every decisive sequence requires.','common',{passing:4,vision:4,offBall:2},'CONNECTOR',{statBias:{passing:.025,vision:.025}}),
 option('Revenge Engine','Being beaten once gives you a target for the rest of the match.','uncommon',{ego:5,reactions:4,stamina:2},'REVENGE',{statBias:{ego:.025,reactions:.025,stamina:.01}}),
 option('Minimalist','You want the simplest repeatable action that produces the highest value.','common',{control:3,reactions:3,vision:3},'MINIMAL',{statBias:{control:.018,reactions:.018}}),
 option('Limit Breaker','You actively seek situations where your current game should fail.','rare',{ego:7,reactions:4,stamina:2},'LIMIT BREAK',{statBias:{ego:.04,reactions:.025}})
);

physiqueStageV12.options.push(
 option('Quick-Footed','Small corrective steps make your balance and close control unusually reliable.','common',{control:3,dribbling:3,acceleration:2},'QUICK FEET'),
 option('Barrel-Chested','A dense torso gives you leverage and contact stability.','common',{physical:6,control:2,acceleration:-1},'BARREL'),
 option('Long Strider','Once moving, each stride eats territory; the first step is less explosive.','common',{speed:5,stamina:2,acceleration:-2},'LONG STRIDE'),
 option('Short-Strider','Rapid foot turnover creates sharp starts and direction changes.','common',{acceleration:5,dribbling:2,speed:-1},'SHORT STRIDE'),
 option('Whip-Legged','Unusual leg speed gives striking and crossing actions extra snap.','uncommon',{shotPower:5,technique:3,passing:2},'WHIP LEG'),
 option('Dense Muscle','Strength is obvious, but excess mass costs a little repeat sprinting.','uncommon',{physical:8,shotPower:3,stamina:-2},'DENSE'),
 option('Elastic Ankles','Foot and ankle mobility improve touch angles and disguised technique.','uncommon',{technique:6,control:4,weakFoot:2},'ANKLES'),
 option('Natural Leaper','Jump mechanics create aerial reach beyond what height suggests.','rare',{physical:6,reactions:4,defense:2},'LEAPER'),
 option('Fine-Motor Prodigy','Tiny adjustments in foot position come unusually naturally.','rare',{technique:7,control:6,passing:2},'FINE MOTOR'),
 option('Recovery Machine','Your body returns to usable condition exceptionally quickly between high-intensity efforts.','epic',{stamina:8,reactions:3,physical:3},'RECOVERY')
);

ARCHETYPE_STAGE.options.push(
 option('Advanced Eight','You connect midfield control with repeated arrival around the box.','common',{passing:4,offBall:4,stamina:4,vision:2},'ADV 8',{bonusText:'+ late runs and creation',match:{shots:.25,keyPasses:.4},training:{passing:.14,film:.14}}),
 option('Roaming Playmaker','You move wherever possession needs an extra decision-maker.','common',{vision:6,passing:5,stamina:2},'ROAMER',{bonusText:'+ creation across multiple zones',match:{keyPasses:.8,performance:.06},training:{passing:.22,film:.18}}),
 option('Space-Crashing Eight','You attack the penalty area from midfield once defenders turn toward the ball.','common',{offBall:6,stamina:4,finishing:2},'CRASH 8',{bonusText:'+ box-arrival shooting volume',match:{shots:.4},training:{film:.18,finishing:.1}}),
 option('Transition Winger','You are most dangerous before the defensive block has time to form.','common',{speed:5,acceleration:4,offBall:3},'TRANS WING',{bonusText:'+ transition carries and shots',match:{dribbles:.4,shots:.35},training:{speed:.2}}),
 option('Direct Runner','Your first thought after receiving is territory, not circulation.','common',{speed:4,acceleration:4,dribbling:3,ego:2},'DIRECT RUN',{bonusText:'+ progressive carry volume',match:{dribbles:.65,performance:.03},training:{speed:.14,duels:.14}}),
 option('Ball Magnet','You constantly make yourself available and accumulate touches others avoid.','common',{control:5,offBall:4,stamina:3},'MAGNET',{bonusText:'+ stable involvement and combinations',match:{keyPasses:.3,performance:.07},training:{duels:.12,passing:.1}}),
 option('Wall-Pass Specialist','You dismantle pressure through give-and-go combinations.','common',{passing:5,control:4,offBall:3,reactions:2},'WALL PASS',{bonusText:'+ combination creation and movement',match:{keyPasses:.5,mateGoals:.035},training:{passing:.2}}),
 option('Duel Baiter','You deliberately invite a marker close enough to beat them.','uncommon',{control:5,dribbling:5,ego:3},'DUEL BAIT',{bonusText:'+ isolation dribble opportunities',match:{dribbles:.75,dribbleP:.025},training:{duels:.24}}),
 option('Late Box Runner','You spend most of the move outside danger, then arrive at exactly the wrong time for defenders.','common',{offBall:6,reactions:4,finishing:2},'LATE BOX',{bonusText:'+ late scoring involvement',match:{shots:.4,goalP:.008},training:{film:.18}}),
 option('Covering Six','You make aggressive teammates viable by protecting the space they abandon.','common',{defense:6,vision:5,stamina:4},'COVER 6',{bonusText:'+ recoveries and defensive stability',match:{defense:.8,recoveries:.7,oppDefense:.035},training:{shape:.25,press:.15}}),
 option('Sweeping Full-Back','You defend wide but read danger far enough ahead to cover central space too.','common',{defense:5,vision:5,speed:3,reactions:3},'SWEEP FB',{bonusText:'+ recoveries, interceptions and cover',match:{defense:.85,recoveries:.45},training:{shape:.22}}),
 option('Wide Destroyer','You treat the touchline as a cage for opposing wingers.','uncommon',{defense:7,speed:4,physical:3},'WIDE DESTROY',{bonusText:'+ wide duel suppression',match:{defense:1.35,oppDefense:.055},training:{defduels:.26,speed:.1}}),
 option('Aerial Centre-Back','Your zone becomes extremely difficult to attack through high service.','uncommon',{defense:7,physical:7,reactions:3},'AERIAL CB',{bonusText:'+ clearances and aerial dominance',match:{clearances:1.2,defense:.8},training:{aerial:.3}}),
 option('Hybrid Stopper-Libero','You alternate between stepping out and sweeping behind depending on the cue.','rare',{defense:8,vision:6,reactions:5,physical:3},'HYBRID CB',{bonusText:'+ broad defensive contribution',match:{defense:1.4,recoveries:.45,blocks:.3},training:{shape:.25,defduels:.18}}),
 option('False-Nine Creator','You abandon striker positioning to become the central playmaking reference.','uncommon',{vision:6,passing:5,control:4,offBall:2},'F9 CREATOR',{bonusText:'+ central creation with occasional scoring',match:{keyPasses:.75,shots:.15},training:{passing:.22,film:.18}}),
 option('Deep Presser','You defend forward from midfield and turn regains into attacks.','common',{defense:5,stamina:5,reactions:4,passing:2},'DEEP PRESS',{bonusText:'+ recoveries and transition creation',match:{defense:.9,recoveries:.65,keyPasses:.2},training:{press:.27}})
);

primaryV12.options.push(
 option('Shoulder Drop','A small body fake creates the half-step needed to escape pressure.','common',{dribbling:4,control:3,acceleration:2},'SHOULDER DROP',{bonusText:'+ efficient take-ons',match:{dribbles:.35},training:{duels:.14}}),
 option('Drag-Back Escape','You reverse direction without surrendering control.','common',{dribbling:5,control:5},'DRAG BACK',{bonusText:'+ tight-space survival',match:{dribbles:.35,performance:.025},training:{duels:.16}}),
 option('Roulette Turn','Rotation lets you carry through pressure from multiple angles.','uncommon',{dribbling:6,control:6,technique:3},'ROULETTE',{bonusText:'+ press-breaking carries',match:{dribbles:.55,dribbleP:.02},training:{duels:.2}}),
 option('First-Time Cross','You deliver before the defensive line can reset its body shape.','common',{passing:6,reactions:4,technique:2},'1ST CROSS',{bonusText:'+ immediate wide creation',match:{keyPasses:.45,assistP:.012},training:{passing:.18}}),
 option('Chipped Through Ball','You lift passes over the first defensive line into runner space.','uncommon',{passing:7,vision:6,technique:3},'CHIP PASS',{bonusText:'+ line-breaking assists',match:{keyPasses:.55,assistP:.016},training:{passing:.22}}),
 option('Line-Break Carry','You carry directly through midfield lines instead of around them.','uncommon',{dribbling:6,control:5,physical:3},'BREAK CARRY',{bonusText:'+ progressive carries',match:{dribbles:.55,performance:.04},training:{duels:.18}}),
 option('Backspin Trap','Spin control kills difficult balls and leaves them exactly where the next action needs them.','rare',{control:9,technique:7,reactions:3},'BACKSPIN',{bonusText:'+ first-touch stability',match:{performance:.075},training:{duels:.2}}),
 option('Body Orientation','You receive already shaped for the next pass, carry or interception.','common',{control:5,vision:4,reactions:3},'ORIENTATION',{bonusText:'+ all-phase efficiency',match:{performance:.045,keyPasses:.2},training:{film:.16}}),
 option('Reverse Press','You hide your pressing trigger until the receiver is committed.','rare',{defense:8,vision:6,reactions:5},'REV PRESS',{bonusText:'+ recoveries and interceptions',match:{defense:1,recoveries:.6},training:{press:.26,film:.18}}),
 option('Box Defence','You specialise in reading the final action inside your own penalty area.','rare',{defense:9,reactions:7,physical:4},'BOX DEF',{bonusText:'+ blocks and clearances',match:{blocks:.65,clearances:.65,defense:.8},training:{shape:.26,aerial:.14}}),
 option('Diagonal Carry','You advance from a wide or deep zone directly into the half-space.','rare',{dribbling:6,control:5,speed:3,vision:3},'DIAG CARRY',{bonusText:'+ progressive carries into creation',match:{dribbles:.45,keyPasses:.25},training:{duels:.17}}),
 option('One-Touch Combination','You can link several actions without slowing the attack to receive cleanly.','epic',{passing:8,reactions:6,control:5,vision:4},'ONE TOUCH',{bonusText:'+ fast combination chains',match:{keyPasses:.7,mateGoals:.05,performance:.06},training:{passing:.25}})
);

secondaryV12.options.push(
 option('Inside Touch','A simple touch across the defender opens a new body angle.','common',{control:4,dribbling:3},'INSIDE TOUCH',{bonusText:'+ small dribble reliability',match:{dribbles:.2},training:{duels:.1}}),
 option('Outside Touch','You escape pressure without bringing the ball across your body.','common',{control:4,technique:3},'OUTSIDE TOUCH',{bonusText:'+ receiving flexibility',match:{performance:.02},training:{duels:.1}}),
 option('First-Time Switch','You can reverse the point of attack before pressure reaches you.','common',{passing:5,vision:4,reactions:2},'1ST SWITCH',{bonusText:'+ quick progression',match:{keyPasses:.25},training:{passing:.15}}),
 option('Recovery Angle','You choose a recovery line that protects both ball and runner.','common',{defense:4,vision:3,speed:2},'REC ANGLE',{bonusText:'+ recoveries',match:{recoveries:.3,defense:.2},training:{shape:.15}}),
 option('Front-Foot Interception','You step into the receiver’s lane rather than waiting behind them.','uncommon',{defense:5,reactions:4,acceleration:2},'FRONT INT',{bonusText:'+ interceptions',match:{defense:.35,recoveries:.2},training:{press:.15}}),
 option('Aerial Cushion','You bring high service down into controllable space rather than merely winning contact.','uncommon',{control:5,physical:3,technique:3},'AIR CUSHION',{bonusText:'+ aerial receiving stability',match:{performance:.025},training:{aerial:.14}}),
 option('Blind-Side Check','You repeatedly scan the shoulder most players forget.','uncommon',{vision:5,reactions:3,defense:2},'BLIND CHECK',{bonusText:'+ interceptions and awareness',match:{defense:.3,performance:.025},training:{film:.17}}),
 option('Bounce Pass','You deliberately use a teammate as a wall to escape pressure.','uncommon',{passing:5,control:4,offBall:2},'BOUNCE',{bonusText:'+ combinations',match:{keyPasses:.25,mateGoals:.015},training:{passing:.16}}),
 option('Far-Post Run','You attack the space behind the last defender’s field of vision.','rare',{offBall:6,reactions:4,finishing:2},'FAR POST',{bonusText:'+ late scoring threat',match:{shots:.2,goalP:.007},training:{film:.16}}),
 option('Decoy Movement','Your run intentionally creates the lane for somebody else.','rare',{offBall:6,vision:3,ego:2},'DECOY',{bonusText:'+ teammate chance value',match:{mateGoals:.03,performance:.03},training:{film:.18}}),
 option('Second Press','You immediately re-engage after the first pressing action fails.','rare',{stamina:5,defense:4,reactions:3},'2ND PRESS',{bonusText:'+ repeat defensive actions',match:{defense:.35,recoveries:.25},training:{press:.18}}),
 option('Tempo Pause','You can delay an action just long enough for the defensive picture to change.','epic',{control:6,vision:6,technique:4},'PAUSE',{bonusText:'+ creative stability',match:{keyPasses:.3,performance:.05},training:{film:.18,passing:.14}})
);


if(!egoStageV12.options.some(o=>o.name==='Masochist')){
 egoStageV12.options.push(
  option('Masochist','Physical strain and self-imposed suffering sharpen your ego instead of merely wearing you down.','uncommon',{stamina:3,physical:3,ego:3},'MASOCHIST',{statBias:{stamina:.02,physical:.02,ego:.025},interaction:'masochist'})
 );
}


/* v21 small-wheel variety pass */
const potentialStageV21=BUILD_STAGES.find(s=>s.key==='potential');
potentialStageV21.options.push(
 option('Steady Developer','Growth is reliable rather than explosive, with a respectable long-term ceiling.','common',{},null,{growth:1.03,ceiling:88}),
 option('Fast Starter','You improve quickly early on, but your natural ceiling is a little lower than the most gifted prospects.','uncommon',{},null,{growth:1.20,ceiling:89}),
 option('Slow-Burn Ceiling','Early progress is frustratingly slow, but there is much more room above you than first appears.','uncommon',{},null,{growth:.96,ceiling:93}),
 option('Pressure Learner','Competition accelerates your development more than ordinary training ever did.','uncommon',{},null,{growth:1.17,ceiling:91}),
 option('Late-Blooming Prodigy','Your learning curve is initially ordinary, but your eventual technical ceiling is elite.','rare',{},null,{growth:1.06,ceiling:97}),
 option('Accelerated Prospect','Your development is unusually fast even if the final ceiling is not truly generational.','rare',{},null,{growth:1.30,ceiling:94}),
 option('Elite Trajectory','Both your learning speed and long-term ceiling already resemble an elite professional pathway.','epic',{},null,{growth:1.44,ceiling:97}),
 option('World-Class Trajectory','Your development profile points toward the very top level if the environment does not break you first.','legendary',{},null,{growth:1.60,ceiling:100}),
 option('Limitless Growth','Every solved problem appears to reveal another level above it. Your theoretical ceiling is almost meaningless.','mythic',{},null,{growth:1.80,ceiling:102})
);

/* v22 wheel variety pass */
const footStageV22=BUILD_STAGES.find(s=>s.key==='foot');
footStageV22.name='Footedness Profile';
footStageV22.prompt='How naturally can you use each side of your body?';
footStageV22.options=[
 weighted('Strong Right Foot','Your right side is dominant and your left is mainly supportive.',27,{weakFoot:0},'RIGHT'),
 weighted('Right-Footed, Trained Left','Right remains natural, but the left is useful under pressure.',24,{weakFoot:4,technique:1},'R + L'),
 weighted('Strong Left Foot','A naturally left-footed profile gives you less common angles.',18,{weakFoot:0,technique:1},'LEFT'),
 weighted('Left-Footed, Trained Right','Left remains dominant, while the right is genuinely serviceable.',12,{weakFoot:4,technique:2},'L + R'),
 weighted('Comfortably Two-Footed','You can pass, carry and strike credibly from either side.',10,{weakFoot:8,technique:2},'2 FOOT'),
 weighted('Near-Ambidextrous','There is only a small practical difference between your two feet.',6,{weakFoot:12,technique:3},'NEAR AMBI'),
 weighted('True Ambidexterity','Either foot can function as the primary tool in decisive actions.',3,{weakFoot:16,technique:5},'AMBIDEXTROUS')
];

const potentialStageV22=BUILD_STAGES.find(s=>s.key==='potential');
const potentialByName=Object.fromEntries(potentialStageV22.options.map(o=>[o.name,o]));
Object.assign(potentialByName['Late Bloomer'].meta,{growth:.92,ceiling:95});
Object.assign(potentialByName['Solid Prospect'].meta,{growth:1.0,ceiling:89});
Object.assign(potentialByName['High Potential'].meta,{growth:1.10,ceiling:92});
Object.assign(potentialByName['National Prospect'].meta,{growth:1.20,ceiling:95});
Object.assign(potentialByName['Prodigy'].meta,{growth:1.32,ceiling:98});
Object.assign(potentialByName['Genius'].meta,{growth:1.45,ceiling:101});
Object.assign(potentialByName['Generational Talent'].meta,{growth:1.60,ceiling:103});
potentialStageV22.options.push(
 option('Specialist Ceiling','Overall growth is measured, but one elite identity can keep expanding.','uncommon',{},'SPECIALIST',{growth:1.08,ceiling:96}),
 option('Breakthrough Magnet','Pressure repeatedly produces larger-than-normal developmental leaps.','epic',{},'BREAKTHROUGH',{growth:1.31,ceiling:101}),
 option('Evolution Freak','Your game seems to rebuild itself whenever the current version stops working.','legendary',{},'EVOLUTION',{growth:1.52,ceiling:102}),
 option('Anomalous Ceiling','Normal youth-development comparisons stop being particularly useful.','mythic',{},'ANOMALY',{growth:1.70,ceiling:104})
);

const egoStageV22=BUILD_STAGES.find(s=>s.key==='egoStyle');
egoStageV22.mode='rarity';
egoStageV22.options.push(
 option('Competitive Narcissist','You need proof that the decisive action belonged to you.','uncommon',{ego:5,finishing:2,reactions:2},'NARCISSIST',{statBias:{ego:.03,finishing:.015}}),
 option('Evolution Addict','Being forced to abandon a solved version of yourself is exciting rather than frightening.','rare',{ego:6,vision:3,reactions:3},'EVOLUTION',{statBias:{ego:.035,vision:.02,reactions:.02}}),
 option('Self-Concept Monster','Your strongest performances happen when the match confirms an extreme image of who you are.','epic',{ego:8,reactions:4,offBall:3},'SELF-CONCEPT',{statBias:{ego:.045,reactions:.025}}),
 option('Cold Genius','Emotion disappears under pressure and leaves only execution.','epic',{technique:5,reactions:5,control:3,ego:4},'COLD GENIUS',{statBias:{technique:.03,reactions:.03}}),
 option('World Devourer','Elite opponents become libraries of ideas you intend to steal and weaponise.','legendary',{vision:6,technique:5,ego:8,reactions:3},'DEVOURER+',{statBias:{vision:.035,technique:.03,ego:.04}}),
 option('Pressure Sovereign','The more important the match becomes, the more natural dominance feels.','legendary',{ego:9,reactions:5,physical:3},'SOVEREIGN',{statBias:{ego:.05,reactions:.03}}),
 option('Singularity','Your footballing self-concept develops in ways even Blue Lock cannot easily categorise.','mythic',{ego:12,vision:6,reactions:6,technique:4},'SINGULARITY',{statBias:{ego:.06,vision:.035,reactions:.035}})
);
const egoRaritySets={
 uncommon:['The King','Freedom Seeker','Puzzle Solver','Perfectionist','Rivalry Addict','Cold Executor','Artist','Disciple','Architect','Survivor','Tactician','Selfless Egoist','Pressure Junkie','Gambler','Mirror','Connector Ego','Revenge Engine','Masochist','Collector','Gladiator','Isolationist','Competitive Narcissist'],
 rare:['Devourer','Showman','Controller','Provocateur','Rebel','Executioner','Chaos Lover','Blank-Slate Ego','Dominator','Limit Breaker','Evolution Addict'],
 epic:['Apex Mentality','Transcendent Ego','Self-Concept Monster','Cold Genius'],
 legendary:['World Devourer','Pressure Sovereign'],
 mythic:['Singularity']
};
egoStageV22.options.forEach(o=>o.rarity='common');
Object.entries(egoRaritySets).forEach(([rarity,names])=>names.forEach(name=>{const o=egoStageV22.options.find(x=>x.name===name);if(o)o.rarity=rarity;}));

ARCHETYPE_STAGE.mode='rarity';
ARCHETYPE_STAGE.options.push(
 option('Metavision Conductor','You scan continuously and use the full field to manipulate several phases ahead.','epic',{vision:8,passing:6,reactions:5,offBall:3},'META CONDUCTOR',{bonusText:'+ elite scanning, creation and anticipation',match:{keyPasses:1,performance:.11,defense:.35},training:{film:.3,passing:.2}}),
 option('Predator-Eye Finisher','You read the goalkeeper and final defensive movement before choosing the strike.','epic',{finishing:8,reactions:6,vision:4,ego:3},'PREDATOR EYE',{bonusText:'+ elite finishing windows',match:{goalP:.04,shots:.55,performance:.06},training:{finishing:.3}}),
 option('Complete Libero','You defend like a centre-back and progress the match like a midfielder.','epic',{defense:7,vision:6,passing:5,control:4,reactions:3},'TOTAL LIBERO',{bonusText:'+ high-level defending and progression',match:{defense:1.1,keyPasses:.55,performance:.09},training:{shape:.22,passing:.2}}),
 option('Transition Sovereign','The instant possession changes, you become the most influential player on the pitch.','rare',{reactions:7,stamina:5,vision:4,acceleration:3},'TRANSITION+',{bonusText:'+ regains, carries and instant chance creation',match:{recoveries:.8,keyPasses:.45,dribbles:.3},training:{press:.22,film:.18}}),
 option('Total Footballer','You can become the missing function in almost any phase without losing your own threat.','legendary',{vision:6,reactions:6,technique:5,stamina:4,defense:4,finishing:4,passing:4},'TOTAL',{bonusText:'+ major all-phase influence',match:{performance:.16,keyPasses:.55,defense:.65,shots:.3},training:{film:.2,passing:.15,duels:.15,defduels:.15}}),
 option('Defensive Singularity','Your anticipation makes entire attacking routes feel unavailable to the opposition.','legendary',{defense:10,reactions:7,vision:6,physical:4},'DEF SINGULARITY',{bonusText:'+ exceptional defensive event frequency',match:{defense:1.9,blocks:.55,recoveries:.7,oppDefense:.08},training:{shape:.32,defduels:.28}}),
 option('Positionless Genius','Traditional positional labels fail to describe where your influence actually comes from.','legendary',{vision:7,technique:6,control:5,reactions:5,ego:4},'POSITIONLESS',{bonusText:'+ adaptable contribution across every zone',match:{performance:.15,keyPasses:.55,dribbles:.4,defense:.45},training:{film:.25,duels:.15,passing:.18}}),
 option('World-Class Anomaly','There is no ordinary tactical explanation for how many elite problems you can solve.','mythic',{finishing:6,vision:8,reactions:8,technique:7,control:6,ego:7},'ANOMALY',{bonusText:'+ extreme all-phase ceiling and breakthrough potential',match:{performance:.22,goalP:.02,keyPasses:.65,defense:.65,dribbles:.4},training:{film:.3,finishing:.2,passing:.2,duels:.2}})
);
const archetypeRaritySets={
 uncommon:['Complete Forward','Adaptive Solver','Two-Footed Killer','Transition Monster','Tempo Controller','Clutch Specialist','Interception Predator','Ball-Playing Defender','Libero','Defensive Commander','Regista','Box-to-Box Engine','Deep-Lying Playmaker','Half-Space Creator','Inverted Full-Back','Set-Piece Threat','Raumdeuter','Playmaking Libero','Utility Egoist','Mezzala','Press-Resistant Six','False Full-Back','Shadow Striker','False-Nine Creator','Hybrid Stopper-Libero'],
 rare:['Trap Genius','Technical Artist','Chaos Egoist','Lockdown Marker','Aerial Enforcer','Destroyer Six','Press-Bait Technician','Duel Monster','Adaptive Generalist','False Centre-Back','Emergency Goal Threat','Overlap Centre-Back','Set-Piece Centre-Back','Roaming Playmaker','Duel Baiter','Transition Sovereign'],
 epic:['Complete Libero','Metavision Conductor','Predator-Eye Finisher'],
 legendary:['Total Footballer','Defensive Singularity','Positionless Genius'],
 mythic:['World-Class Anomaly']
};
ARCHETYPE_STAGE.options.forEach(o=>o.rarity='common');
Object.entries(archetypeRaritySets).forEach(([rarity,names])=>names.forEach(name=>{const o=ARCHETYPE_STAGE.options.find(x=>x.name===name);if(o)o.rarity=rarity;}));

const NEL_STAGE={key:'nelClub',chapter:'NEO EGOIST LEAGUE',name:'Choose Your NEL Club',prompt:'Which European philosophy will reshape your final stage?',mode:'equal',options:Object.keys(NEL_DATA).map(n=>option(n,NEL_DATA[n].master+' leads a squad built around a distinct football philosophy.','common',{},n.replace('Bastard München','Bastard').replace('Manshine City','Manshine').replace('FC Barcha','Barcha').replace('Paris X Gen','PXG')))};

const TRAINING_ACTIONS=[
 {key:'finishing',name:'Finishing Lab',desc:'Repeated box entries, first-time shots and pressure finishing.',cost:12,effects:{finishing:2,shotPower:1,reactions:1},risk:.08},
 {key:'duels',name:'1v1 Duels',desc:'Take defenders on repeatedly and sharpen close control.',cost:13,effects:{dribbling:2,control:2,technique:1},risk:.1},
 {key:'speed',name:'Sprint Work',desc:'Acceleration and top-speed work. High reward, higher physical load.',cost:17,effects:{speed:2,acceleration:2,stamina:1},risk:.18},
 {key:'gym',name:'Strength Session',desc:'Build contact resistance and striking power.',cost:15,effects:{physical:2,shotPower:2},risk:.14},
 {key:'film',name:'Film Study',desc:'Study opponents, scanning patterns and off-ball triggers.',cost:5,effects:{vision:2,offBall:2,reactions:1},risk:.03},
 {key:'passing',name:'Combination Work',desc:'One-touch patterns, timing and progressive passing.',cost:9,effects:{passing:2,vision:1,control:1},risk:.05},
 {key:'press',name:'Pressing Drills',desc:'Defensive timing, stamina and transition pressure.',cost:13,effects:{defense:2,stamina:2,reactions:1},risk:.1},
 {key:'rest',name:'Rest & Recover',desc:'Restore the body and clear accumulated fatigue.',cost:-24,effects:{},risk:0},
 {key:'ego',name:'Ego Challenge',desc:'High-pressure self-imposed test. Can create a breakthrough or a collapse.',cost:14,effects:{ego:2},risk:.22}
,
 {key:'defduels',name:'Defensive Duels',desc:'Work on jockeying, tackle timing and surviving isolated 1v1s.',cost:13,effects:{defense:2,reactions:2,physical:1},risk:.09},
 {key:'aerial',name:'Aerial Defence',desc:'Headers, body positioning, clearances and second-ball reactions.',cost:14,effects:{defense:2,physical:2,reactions:1},risk:.11},
 {key:'shape',name:'Positioning Unit',desc:'Train line height, cover shadows, scanning and recovery positions.',cost:8,effects:{defense:2,vision:2,reactions:1},risk:.04}
];

TRAINING_ACTIONS.push(
 {key:'heading',name:'Heading & Set Pieces',desc:'Attack corners, work on aerial timing and finish headers under contact.',cost:13,effects:{physical:2,reactions:2,finishing:2},risk:.09},
 {key:'crossing',name:'Crossing & Delivery',desc:'Work on cutbacks, whipped crosses and early service.',cost:9,effects:{passing:3,technique:2,vision:1},risk:.04},
 {key:'weakfoot',name:'Weak-Foot Lab',desc:'Force technical actions onto your weaker side until it becomes trustworthy.',cost:11,effects:{weakFoot:4,technique:2,control:1},risk:.05},
 {key:'firsttouch',name:'First-Touch Laboratory',desc:'Receive awkward service under pressure and make the first touch solve the next action.',cost:8,effects:{control:3,technique:2,reactions:1},risk:.04},
 {key:'striking',name:'Ball-Striking Mechanics',desc:'Refine contact, body shape and repeatable power across different shot types.',cost:12,effects:{shotPower:3,finishing:2,technique:1},risk:.07},
 {key:'endurance',name:'Endurance Conditioning',desc:'Build repeat-sprint capacity and physical durability.',cost:16,effects:{stamina:4,physical:2,speed:1},risk:.13},
 {key:'agility',name:'Reaction & Agility',desc:'Sharp changes of direction, reaction cues and body-control work.',cost:12,effects:{reactions:3,acceleration:2,control:1},risk:.09},
 {key:'scanning',name:'Tactical Scanning',desc:'Constant shoulder checks, line awareness and positional prediction.',cost:6,effects:{vision:3,reactions:2,offBall:1,defense:1},risk:.03},
 {key:'progression',name:'Ball Progression',desc:'Carry or pass through pressure instead of circulating around it.',cost:10,effects:{passing:2,dribbling:2,control:2,vision:1},risk:.06},
 {key:'boxdef',name:'Penalty-Box Defence',desc:'Blocks, clearances, aerial positioning and last-man interventions.',cost:12,effects:{defense:3,reactions:2,physical:1},risk:.08}
);

const MATCH_PLANS=[
 {key:'balanced',name:'Balanced',desc:'Read the game and take what appears.',mods:{}},
 {key:'poacher',name:'Goal Hunter',desc:'Sacrifice some creation to attack scoring positions constantly.',mods:{finishing:6,offBall:6,ego:3,passing:-3}},
 {key:'creator',name:'Creator',desc:'Drop into pockets and prioritise chances for others.',mods:{vision:7,passing:7,offBall:2,finishing:-2}},
 {key:'dribbler',name:'Isolation',desc:'Seek 1v1s and destabilise the defensive line yourself.',mods:{dribbling:8,control:5,ego:2,stamina:-2}},
 {key:'pressing',name:'Predatory Press',desc:'Hunt turnovers and accept the physical load.',mods:{defense:8,stamina:5,reactions:4},extraLoad:7}
,
 {key:'lockdown',name:'Lockdown',desc:'Prioritise duels, marking and denying the opponent’s strongest attacker.',mods:{defense:10,physical:5,reactions:4,passing:-2},extraLoad:5},
 {key:'sweeper',name:'Sweep & Read',desc:'Protect space behind the line and hunt interceptions rather than diving into duels.',mods:{defense:7,vision:8,reactions:6,speed:2},extraLoad:3},
 {key:'progressor',name:'Play Through Pressure',desc:'Defend your zone, then take responsibility for progressing possession.',mods:{passing:8,vision:6,control:5,defense:3}},
 {key:'overlap',name:'Aggressive Overlap',desc:'Attack the flank repeatedly and accept the recovery burden.',mods:{speed:6,stamina:7,passing:5,dribbling:3,defense:-2},extraLoad:7},
 {key:'anchor',name:'Anchor',desc:'Stay central, screen the defence and make the game pass around you.',mods:{defense:9,vision:6,stamina:5,physical:3,offBall:-2}}
];

MATCH_PLANS.push(
 {key:'setpiece',name:'Set-Piece Target',desc:'Attack dead balls aggressively and accept fewer open-play touches.',mods:{physical:6,reactions:5,finishing:4,offBall:-2},extraLoad:2},
 {key:'aerialcontrol',name:'Aerial Control',desc:'Prioritise first contact on long balls, crosses and clearances.',mods:{physical:7,reactions:5,defense:4,speed:-2}},
 {key:'frontfoot',name:'Step Out',desc:'Defend aggressively in front of the receiver and hunt interceptions.',mods:{defense:7,acceleration:4,reactions:5,vision:2},extraLoad:3},
 {key:'counter',name:'Counter-Attack',desc:'Hold shape until the regain, then attack space immediately.',mods:{speed:6,acceleration:5,offBall:4,passing:2}},
 {key:'tempo',name:'Control Tempo',desc:'Slow the match down, own possession and choose when it accelerates.',mods:{passing:7,vision:7,control:5,stamina:-1}},
 {key:'markstar',name:'Erase Their Star',desc:'Sacrifice some freedom to track the opposition’s main threat.',mods:{defense:9,reactions:5,physical:4,offBall:-3},extraLoad:3},
 {key:'laterunner',name:'Late Arrival',desc:'Stay outside the first attack and arrive after defenders have committed.',mods:{offBall:7,reactions:5,finishing:3,defense:-2}},
 {key:'chaos',name:'Break Structure',desc:'Play aggressively and unpredictably, increasing both upside and risk.',mods:{ego:7,dribbling:5,acceleration:4,defense:-3}}
);

const POSITION_WEIGHTS={
 'Centre Forward':{finishing:2,shotPower:1.2,offBall:1.5,reactions:1.1,ego:1},
 'Second Striker':{finishing:1.4,vision:1.4,passing:1.2,offBall:1.3,control:1},
 'Left Wing':{speed:1.4,acceleration:1.4,dribbling:1.5,control:1,finishing:1},
 'Right Wing':{speed:1.4,acceleration:1.4,dribbling:1.5,control:1,finishing:1},
 'False Nine':{vision:1.7,passing:1.5,control:1.3,offBall:1.2,finishing:1},
 'Attacking Midfielder':{vision:1.8,passing:1.7,technique:1.3,control:1.2},
 'Target Forward':{physical:1.7,shotPower:1.4,finishing:1.4,control:1},
 'Pressing Forward':{stamina:1.5,defense:1.3,acceleration:1.2,offBall:1.2,finishing:1},
 'Central Midfielder':{passing:1.55,vision:1.45,control:1.25,stamina:1.15,defense:.8,technique:1},
 'Defensive Midfielder':{defense:1.8,vision:1.55,passing:1.3,stamina:1.25,physical:1.05,reactions:1},
 'Left Back':{defense:1.5,stamina:1.35,speed:1.2,acceleration:1.05,passing:1},
 'Right Back':{defense:1.5,stamina:1.35,speed:1.2,acceleration:1.05,passing:1},
 'Left Wing-Back':{stamina:1.5,speed:1.3,defense:1.2,passing:1.15,dribbling:.85,acceleration:1},
 'Right Wing-Back':{stamina:1.5,speed:1.3,defense:1.2,passing:1.15,dribbling:.85,acceleration:1},
 'Centre Back':{defense:2,physical:1.55,reactions:1.3,vision:1.05,stamina:.8},
 'Ball-Playing Centre Back':{defense:1.75,passing:1.45,vision:1.45,control:1.05,physical:1},
 'Stopper':{defense:2.05,physical:1.7,reactions:1.2,acceleration:.9,ego:.8},
 'Sweeper':{defense:1.85,vision:1.65,reactions:1.55,speed:1.05,passing:.85}
};

const POSITION_MATCH_PROFILE={
 'Centre Forward':{shots:1,defense:.45,creation:.7,carry:.7},
 'Second Striker':{shots:.9,defense:.55,creation:1,carry:.85},
 'Left Wing':{shots:.78,defense:.72,creation:.92,carry:1.2},
 'Right Wing':{shots:.78,defense:.72,creation:.92,carry:1.2},
 'False Nine':{shots:.72,defense:.62,creation:1.18,carry:.9},
 'Attacking Midfielder':{shots:.55,defense:.7,creation:1.3,carry:.85},
 'Target Forward':{shots:.92,defense:.68,creation:.65,carry:.5},
 'Pressing Forward':{shots:.72,defense:1.05,creation:.72,carry:.72},
 'Central Midfielder':{shots:.38,defense:1.08,creation:1.28,carry:.82},
 'Defensive Midfielder':{shots:.22,defense:1.55,creation:1.08,carry:.62},
 'Left Back':{shots:.25,defense:1.5,creation:.95,carry:.85},
 'Right Back':{shots:.25,defense:1.5,creation:.95,carry:.85},
 'Left Wing-Back':{shots:.34,defense:1.28,creation:1.08,carry:1},
 'Right Wing-Back':{shots:.34,defense:1.28,creation:1.08,carry:1},
 'Centre Back':{shots:.12,defense:1.9,creation:.58,carry:.3},
 'Ball-Playing Centre Back':{shots:.16,defense:1.7,creation:1.08,carry:.55},
 'Stopper':{shots:.1,defense:2.05,creation:.5,carry:.25},
 'Sweeper':{shots:.14,defense:1.8,creation:.95,carry:.55}
};

function playerHeight(){return state.run.selections.height?.meta?.heightCm||181;}
function heightAerialFactor(){return clamp(1+(playerHeight()-181)/45,.78,1.48);}
function activePositionName(){
 return state.run.career?.temporaryPosition||state.run.selections.position?.name||'Centre Forward';
}
function positionProfile(){
 const name=activePositionName();
 return POSITION_MATCH_PROFILE[name]||POSITION_MATCH_PROFILE['Centre Forward'];
}
function isDefensiveRole(){
 const name=activePositionName();
 return ['Defensive Midfielder','Left Back','Right Back','Left Wing-Back','Right Wing-Back','Centre Back','Ball-Playing Centre Back','Stopper','Sweeper'].includes(name);
}
function isMidfieldRole(){
 const name=activePositionName();
 return ['Central Midfielder','Defensive Midfielder','Attacking Midfielder','False Nine'].includes(name);
}


function randomName(){
 const first=['Haruto','Ren','Sora','Kaito','Riku','Yuto','Minato','Akira','Hayate','Shun','Taiga','Itsuki','Rei','Kou','Haru','Toma','Kei','Nao','Ryota','Seiya'];
 const last=['Amano','Kisaragi','Mizuno','Takeda','Shirakawa','Kanzaki','Aoyama','Kuroda','Fujimoto','Asakura','Naruse','Ishida','Sakurai','Hayashi','Morita','Tsukino','Endo','Kagawa','Matsuda','Kirishima'];
 return pick(first)+' '+pick(last);
}
function baseStats(){const s={};ATTR_KEYS.forEach(k=>s[k]=50);return s;}
function blankDevelopment(){const d={};ATTR_KEYS.forEach(k=>d[k]=0);return d;}
function defaultRun(){return{id:uid(),name:randomName(),mode:'build',buildIndex:0,statIndex:0,selections:{},baseStats:baseStats(),development:blankDevelopment(),potentialBonus:0,learnedWeapons:[],energy:100,confidence:52,form:0,fitness:100,injury:null,injuryLog:[],lastChanges:{},pendingTraining:null,pendingMatch:null,career:null,createdAt:Date.now()};}
function defaultState(){return{version:VERSION,run:defaultRun(),archive:[],ui:{view:'runView',fastSpin:false}};}
let loadNotes=[];
function load(){
 try{
  const res=EW.save.load(localStorage,{state:defaultState,run:defaultRun});
  loadNotes=res.notes||[];
  return res.state;
 }catch(_){loadNotes=['Save could not be read; started fresh.'];return defaultState();}
}

let state=load(),wheelRotation=0,spinning=false,toastTimer=null;
let audioEnabled=localStorage.getItem(AUDIO_KEY)!=='off',audioCtx=null,masterGain=null,sfxGain=null,musicGain=null,musicLoop=null,musicRunning=false;

function save(){try{EW.save.save(localStorage,state);const d=$('#saveDot'),t=$('#saveText');if(d)d.classList.add('busy');if(t)t.textContent='Saving';setTimeout(()=>{if(d)d.classList.remove('busy');if(t)t.textContent='Saved';},120);}catch(_){if($('#saveText'))$('#saveText').textContent='Save failed';}}
function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);}

function ensureAudio(){if(!audioEnabled)return null;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!audioCtx){audioCtx=new C();masterGain=audioCtx.createGain();sfxGain=audioCtx.createGain();musicGain=audioCtx.createGain();masterGain.gain.value=.82;sfxGain.gain.value=.82;musicGain.gain.value=.0001;sfxGain.connect(masterGain);musicGain.connect(masterGain);masterGain.connect(audioCtx.destination);}if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});return audioCtx;}
function envTone(target,f,d=0,dur=.05,g=.03,type='triangle',slide=null){const c=ensureAudio();if(!c||!target)return;const n=c.currentTime+d,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,slide),n+dur);a.gain.setValueAtTime(.0001,n);a.gain.exponentialRampToValueAtTime(g,n+.004);a.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(a);a.connect(target);o.start(n);o.stop(n+dur+.03);}
function tone(f,d=0,dur=.05,g=.03,type='triangle',slide=null){envTone(sfxGain,f,d,dur,g,type,slide);}
function musicTone(f,d=0,dur=.12,g=.035,type='triangle'){envTone(musicGain,f,d,dur,g,type);}
function spinSound(){let t=.03,g=.035,i=0;while(t<1.55&&i<38){tone(870+(i%3)*90,t,.014,.018,'square',520);t+=g;g*=1.07;i++;}}
function landSound(r){const rank=Math.max(0,RARITY_ORDER.indexOf(r));tone(150+rank*22,0,.13,.07,'triangle',90);tone(520+rank*80,.05,.18,.035,'sine');if(rank>=3)tone(900+rank*70,.13,.25,.028,'sine');}
function clickSound(){tone(420,0,.03,.018,'square',300);}
function whistleSound(){tone(1200,0,.1,.022,'sine',1500);tone(1350,.12,.1,.018,'sine',1050);}
function goalSound(){tone(160,0,.12,.05,'sawtooth',90);tone(640,.05,.22,.035,'triangle');tone(960,.14,.28,.025,'sine');}
function scheduleMusic(){if(!audioEnabled||!musicRunning)return;const bass=[98,110,123.47,110],arp=[659.25,783.99,987.77,783.99,587.33,659.25,880,659.25];for(let b=0;b<4;b++){musicTone(bass[b],b*.42,.25,.04,'triangle');musicTone(bass[b]*2,b*.42+.02,.08,.018,'square');}arp.forEach((f,i)=>musicTone(f,.03+i*.21,.08,.016,'triangle'));}
function startMusic(){const c=ensureAudio();if(!c||musicRunning)return;musicRunning=true;musicGain.gain.cancelScheduledValues(c.currentTime);musicGain.gain.setValueAtTime(Math.max(.0001,musicGain.gain.value),c.currentTime);musicGain.gain.linearRampToValueAtTime(.34,c.currentTime+.3);scheduleMusic();musicLoop=setInterval(scheduleMusic,1680);}
function stopMusic(){if(musicLoop){clearInterval(musicLoop);musicLoop=null;}if(audioCtx&&musicGain){musicGain.gain.cancelScheduledValues(audioCtx.currentTime);musicGain.gain.setValueAtTime(Math.max(.0001,musicGain.gain.value),audioCtx.currentTime);musicGain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.2);}musicRunning=false;}
function syncAudio(){const b=$('#soundBtn');if(b){b.textContent=audioEnabled?'🎵':'🔇';b.classList.toggle('active-audio',audioEnabled);}if(audioEnabled)startMusic();else stopMusic();}

const START_STAT_TABLE=[
 {value:25,weight:.3},{value:30,weight:.7},{value:35,weight:1.6},{value:40,weight:3.5},{value:45,weight:7},
 {value:50,weight:12},{value:55,weight:17},{value:60,weight:18.5},{value:65,weight:15.5},{value:70,weight:11.5},
 {value:75,weight:6.5},{value:80,weight:3.5},{value:85,weight:1.8},{value:90,weight:.8},{value:95,weight:.3}
];

function learnedWeapons(){state.run.learnedWeapons=state.run.learnedWeapons||[];return state.run.learnedWeapons;}
function gameplayBonuses(){
 const match={},training={};
 const sources=['archetype','primaryWeapon','secondaryWeapon','origin','temperament'].map(key=>state.run.selections[key]).filter(Boolean).concat(learnedWeapons());
 for(const source of sources){
  const meta=source?.meta||{};
  Object.entries(meta.match||{}).forEach(([k,v])=>match[k]=(match[k]||0)+v);
  Object.entries(meta.training||{}).forEach(([k,v])=>training[k]=(training[k]||0)+v);
 }
 return{match,training};
}
const STAT_TRADEOFFS={
 'Clinical No. 9':{defense:-.045,passing:-.025},'Creative Playmaker':{physical:-.025,shotPower:-.02},'1v1 Destroyer':{defense:-.035,passing:-.02},
 'Speed Demon':{physical:-.025,passing:-.02},'Power Striker':{acceleration:-.04,passing:-.035},'Target King':{speed:-.04,acceleration:-.035},
 'Long-Range Cannon':{defense:-.025,passing:-.02},'Pressing Demon':{finishing:-.025,technique:-.02},'Lockdown Marker':{finishing:-.05,dribbling:-.025},
 'Aerial Enforcer':{acceleration:-.045,dribbling:-.03},'Ball-Playing Defender':{finishing:-.035,acceleration:-.02},'Midfield Anchor':{finishing:-.04,dribbling:-.02},
 'Regista':{speed:-.035,finishing:-.025},'Box-to-Box Engine':{finishing:-.02,dribbling:-.015},'Deep-Lying Playmaker':{speed:-.03,physical:-.02},
 'Inverted Full-Back':{finishing:-.03,shotPower:-.02},'Set-Piece Threat':{speed:-.025,acceleration:-.025},'Utility Egoist':{},
 'The King':{passing:-.045,defense:-.03},'Freedom Seeker':{defense:-.035,passing:-.025},'Puzzle Solver':{physical:-.025,shotPower:-.02},
 'Hunter':{passing:-.03},'Showman':{defense:-.045,stamina:-.02},'Challenger':{passing:-.025,control:-.015},'Controller':{acceleration:-.03,finishing:-.02}
};
function startingStatBias(statKey){
 let bias=0;
 for(const key of ['archetype','egoStyle','origin','temperament','limitation']){
  const sel=state.run.selections[key];if(!sel)continue;
  const eff=Number(sel.effects?.[statKey]||0);
  bias+=clamp(eff*.008,-.055,.055);
  bias+=STAT_TRADEOFFS[sel.name]?.[statKey]||0;
  bias+=Number(sel.meta?.statBias?.[statKey]||0);
 }
 const physique=state.run.selections.physique;
 if(physique){
  const eff=Number(physique.effects?.[statKey]||0);
  bias+=clamp(eff*.004,-.025,.025);
 }
 return clamp(bias,-.14,.14);
}
function makeStatStage(index=state.run.statIndex||0){
 const [statKey,label]=ATTRS[index]||ATTRS[0],bias=startingStatBias(statKey);
 const opts=START_STAT_TABLE.map(r=>{
  const tilt=Math.exp(bias*((r.value-60)/18));
  return weighted(String(r.value),label+' begins at '+r.value+'.',Math.max(.03,r.weight*tilt),{},String(r.value),{statKey,value:r.value,bias});
 });
 const direction=bias>.018?'Your identity slightly favours a higher roll.':bias<-.018?'Your identity slightly favours a lower roll.':'Your identity barely shifts this attribute.';
 return{key:'stat_'+statKey,chapter:'STARTING ATTRIBUTES',name:label+' Rating',prompt:'Spin your exact starting '+label.toLowerCase()+' rating. '+direction+' The effect is deliberately small.',mode:'weights',options:opts};
}
function trainingOutcomeStage(){
 const action=TRAINING_ACTIONS.find(a=>a.key===state.run.pendingTraining)||TRAINING_ACTIONS[0];
 const affinity=gameplayBonuses().training[action.key]||0;
 if(action.key==='rest'){
  return{key:'trainingOutcome',chapter:'TRAINING RESULT',name:'Rest & Recovery',prompt:'How effective is the recovery block?',mode:'weights',options:[
   weighted('Sluggish Recovery','You recover, but nowhere near as much as hoped.',12,{},'SLUGGISH',{mult:.45,confidence:-2}),
   weighted('Normal Recovery','A routine recovery block restores useful fitness.',46-affinity*8,{},'NORMAL',{mult:1}),
   weighted('Good Recovery','You come back fresher than expected.',28+affinity*6,{},'GOOD',{mult:1.35,confidence:2}),
   weighted('Full Reset','Body and mind respond exceptionally well.',11+affinity*4,{},'FULL',{mult:1.75,confidence:5}),
   weighted('Mental Breakthrough','Rest creates clarity as well as recovery.',3+affinity*3,{},'BREAKTHROUGH',{mult:1.9,confidence:8,extraStat:'ego'})
  ]};
 }
 const risk=Math.max(0,action.risk||0),tr=EW.injuries.trainingRisk(injuryContext({risk}));
 return{key:'trainingOutcome',chapter:'TRAINING RESULT',name:action.name+' Result',prompt:'You chose the session. The wheel decides how well it actually goes.',mode:'weights',options:[
  weighted('Serious Training Injury','A bad movement ends the session and puts your place in immediate danger.',tr.serious,{},'SERIOUS INJURY',{mult:0,injury:true,serious:true,confidence:-12}),
  weighted('Training Injury','The session ends with a physical setback.',tr.minor,{},'INJURY',{mult:0,injury:true,confidence:-5}),
  weighted('Ego Collapse','The session gets inside your head; confidence and form crash.',2.5+risk*5,{},'EGO COLLAPSE',{mult:-.65,confidence:-12,form:-2}),
  weighted('Disaster Session','Timing is off and the work actively knocks confidence.',5+risk*8,{},'DISASTER',{mult:-.45,confidence:-7}),
  weighted('Poor Session','Very little sticks and one detail regresses.',11,{},'POOR',{mult:-.15,confidence:-3}),
  weighted('Average Session','The planned work lands at an ordinary level.',31-affinity*5,{},'AVERAGE',{mult:1}),
  weighted('Good Session','The session clearly improves the targeted tools.',28+affinity*8,{},'GOOD',{mult:1.5,confidence:2}),
  weighted('Excellent Session','You make a visible jump in the focus area.',16+affinity*10,{},'EXCELLENT',{mult:2.2,confidence:5}),
  weighted('Breakthrough','A training insight changes how the weapon functions.',6+affinity*8,{},'BREAKTHROUGH',{mult:3.1,confidence:8,extra:true}),
  weighted('Ego Awakening','The session unlocks a much larger leap than planned.',1.5+affinity*5,{},'AWAKENING',{mult:4,confidence:12,extra:true,awakening:true})
 ]};
}
function secondSelectionSurvivalStage(){
 const p=state.run.pendingSurvival||{},r=p.report||{};
 const merit=(r.rating||5)*8+(r.goals||0)*18+(r.assists||0)*11+(r.dribbles||0)*2+((r.tackles||0)+(r.interceptions||0))*2.4+((r.blocks||0)+(r.clearances||0)+(r.recoveries||0))*1.7;
 const rk=worldOf()?.players.me.rank||60;
 const chosenBoost=clamp((merit-48)*.7+(45-rk)/5,-18,34);
 return{key:'survivalOutcome',chapter:'SECOND SELECTION',name:'Will They Choose You?',prompt:'Your team lost. The winners may take one player. Your individual performance changes the odds — but rejection ends the run.',mode:'weights',options:[
  weighted('Rejected','The winners see no reason to take you. Your Blue Lock run ends here.',Math.max(8,42-chosenBoost),{},'REJECTED',{survive:false,confidence:-12}),
  weighted('Barely Chosen','You survive, but only just. The loss follows you into the next stage.',Math.max(10,30+chosenBoost*.25),{},'BARELY',{survive:true,confidence:-7,form:-1}),
  weighted('Chosen','Your individual value is obvious even in defeat. You are selected by the winners.',Math.max(10,25+chosenBoost*.55),{},'CHOSEN',{survive:true,confidence:3}),
  weighted('First Pick','They choose you immediately; your display mattered more than the result.',Math.max(2,3+chosenBoost*.2),{},'FIRST PICK',{survive:true,confidence:8,form:1})
 ]};
}
function endRun(status,reason){
 const c=state.run.career;if(!c)return;
 c.complete=true;c.eliminated=true;c.finalStatus=status;c.finalReason=reason||'Your Blue Lock run is over.';
 addMilestone('setback',status+'.');
 state.run.mode='complete';
 careerLog(status+': '+c.finalReason);
 save();renderAll();toast(status);
}
function firstSelectionQualified(){
 const c=state.run.career,t=c.totals,apps=Math.max(1,t.apps),avg=t.ratingTotal/apps;
 const teamPass=c.firstSelectionPoints>=5;
 const defActions=(t.tackles||0)+(t.interceptions||0)+(t.blocks||0)+(t.clearances||0)+(t.recoveries||0);
 let individualPass;
 if(isDefensiveRole())individualPass=(avg>=7.25&&defActions/apps>=4.5)||avg>=8.15;
 else if(isMidfieldRole())individualPass=(avg>=7.35&&((t.keyPasses||0)/apps>=2.4||t.assists>=3))||(t.goals+t.assists>=4);
 else individualPass=t.goals>=4||(t.goals>=3&&avg>=7.2)||(t.goals>=2&&t.assists>=3&&avg>=7.5);
 return{pass:teamPass||individualPass,teamPass,individualPass,avg,defActions};
}
function resolveSurvivalOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 const meta=outcome.meta||{};
 state.run.confidence=clamp(state.run.confidence+(meta.confidence||0),0,100);
 state.run.form=clamp(state.run.form+(meta.form||0),-3,3);
 state.run.pendingSurvivalResult=outcome;
 if(!meta.survive)careerLog('Second Selection: rejected by the winning side.');
 else{
  careerLog('Second Selection: '+outcome.name+'. You remain in Blue Lock.');
  const f=c.fixtures.find(x=>x.id===state.run.pendingSurvival?.fixtureId),w=worldOf();
  if(f?.cast&&w){c.squad=f.cast.opp.filter(id=>w.players[id]?.status==='active');careerLog('You join '+c.squad.map(id=>w.players[id].short).join(' & ')+'.');if(typeof onChosenByWinners==='function')onChosenByWinners(c.squad);}
 }
}
const BETWEEN_GAME_OUTCOMES=[
 weighted('Focused Training Block','You get a proper development window before the next fixture.',27,{},'TRAIN',{kind:'training'}),
 weighted('Learn From a Teammate','A teammate deliberately shows you something from their game.',11,{},'LEARN',{kind:'learn'}),
 weighted('Study an Opponent','You obsess over one player’s habits and steal a useful detail.',8,{},'STUDY',{kind:'learn'}),
 weighted('Recovery Window','The schedule gives your body a rare chance to reset.',10,{},'RECOVER',{kind:'direct',fitness:12,confidence:2}),
 weighted('Tactical Breakthrough','A positioning idea suddenly makes the pitch easier to read.',8,{},'TACTICS',{kind:'direct',stats:{vision:2,reactions:1,defense:1},confidence:3}),
 weighted('Weapon Inspiration','A training moment suggests a new way to use what you already have.',6,{},'WEAPON',{kind:'weapon'}),
 weighted('Ego Test','Something challenges your self-image before the next game.',7,{},'EGO TEST',{kind:'ego'}),
 weighted('Position Experiment','The staff make you work outside your normal comfort zone.',5,{},'EXPERIMENT',{kind:'positionExperiment'}),
 weighted('Overtraining','You push past the useful part of the session and carry fatigue forward.',5,{},'OVERTRAIN',{kind:'direct',fitness:-6,confidence:-2,form:-1}),
 weighted('Training Injury','A routine session turns into an injury scare.',4.5,{},'INJURY',{kind:'injury'}),
 weighted('Illness','You lose sharpness during the week and cannot prepare normally.',2.5,{},'ILLNESS',{kind:'direct',fitness:-9,confidence:-2}),
 weighted('Confidence Crisis','A bad week gets into your head before the match.',2.5,{},'CRISIS',{kind:'direct',confidence:-11,form:-1}),
 weighted('Unexpected Praise','A senior player or coach singles out something you did well.',4,{},'PRAISE',{kind:'direct',confidence:9,form:1}),
 weighted('Nothing Special','No breakthrough, no disaster. You simply reach the next fixture.',8,{},'QUIET',{kind:'direct'})
];

BETWEEN_GAME_OUTCOMES.push(
 weighted('Set-Piece Rehearsal','The staff build several corner and free-kick routines around your role.',7,{},'SET PIECES',{kind:'direct',stats:{reactions:1},tempMatch:{corner:.9,aerial:.7}}),
 weighted('Aerial Session','You spend the week attacking and defending high service.',6,{},'AERIAL',{kind:'direct',stats:{physical:1,reactions:1},tempMatch:{aerial:.8,clearances:.45}}),
 weighted('Defensive Unit Work','The back line rehearses cover, box defence and emergency rotations.',7,{},'DEF UNIT',{kind:'direct',stats:{defense:1,vision:1},tempMatch:{defense:.7,blocks:.4}}),
 weighted('Crossing Clinic','Repeated wide-delivery work improves the quality of your next-match service.',6,{},'CROSSING',{kind:'direct',stats:{passing:1},tempMatch:{keyPasses:.55,assistP:.018}}),
 weighted('Finishing Circuit','The week becomes a relentless sequence of finishing situations.',7,{},'FINISHING',{kind:'direct',stats:{finishing:1,reactions:1},tempMatch:{shots:.35,goalP:.012}}),
 weighted('Pressing Simulation','You rehearse pressing traps and immediate play after the regain.',6,{},'PRESS SIM',{kind:'direct',stats:{defense:1,stamina:1},tempMatch:{defense:.55,recoveries:.45}}),
 weighted('Team Chemistry Session','Extra combination work makes teammates more responsive to your decisions.',5,{},'CHEMISTRY',{kind:'direct',stats:{passing:1},tempMatch:{mateGoals:.1,keyPasses:.25}}),
 weighted('Specialist Coach','A positional coach isolates one weakness and gives you a focused correction.',5,{},'SPECIALIST',{kind:'training'}),
 weighted('Rival Session','You train specifically around the strengths of a player you cannot stop thinking about.',4.5,{},'RIVAL',{kind:'direct',stats:{ego:1,reactions:1},confidence:4,form:1}),
 weighted('Private Film Obsession','You spend far too long breaking down movement patterns frame by frame.',5,{},'FILM',{kind:'direct',stats:{vision:2,reactions:1},fitness:-2}),
 weighted('Physio Reset','A high-quality recovery intervention restores your body before the fixture.',6,{},'PHYSIO',{kind:'direct',fitness:18,confidence:2}),
 weighted('Cold Recovery Block','You prioritise recovery and mobility over technical work.',5,{},'RECOVERY',{kind:'direct',fitness:13,stats:{stamina:1}}),
 weighted('Full Match Simulation','Training becomes a high-intensity rehearsal of the upcoming game.',5,{},'SIMULATION',{kind:'direct',fitness:-5,form:1,tempMatch:{performance:.06}}),
 weighted('Leadership Responsibility','You are asked to organise teammates rather than focus only on yourself.',3.5,{},'LEADERSHIP',{kind:'direct',stats:{ego:2,vision:1},confidence:5}),
 weighted('Dead-Ball Duty','You unexpectedly become responsible for attacking set pieces.',3.5,{},'DEAD BALL',{kind:'direct',stats:{technique:1,passing:1},tempMatch:{corner:.55,keyPasses:.35}}),
 weighted('One-on-One Challenge Day','The session is built around repeated individual duels.',5,{},'DUEL DAY',{kind:'training'}),
 weighted('Tactical Role Trial','The coaching staff deliberately test whether you can solve another position.',4.5,{},'ROLE TRIAL',{kind:'positionExperiment'}),
 weighted('Weapon Lab','You spend the week trying to force an existing weapon into a new application.',4.5,{},'WEAPON LAB',{kind:'weapon'}),
 weighted('Mentor Intervention','A senior player pulls you aside for an unusually detailed lesson.',4,{},'MENTOR',{kind:'learn'}),
 weighted('Public Criticism','A coach openly questions part of your game and forces an ego response.',3,{},'CRITICISM',{kind:'ego'}),
 weighted('Minor Illness','You are not seriously ill, but the week leaves your body below its usual level.',3,{},'ILLNESS',{kind:'direct',fitness:-10,confidence:-2}),
 weighted('Perfect Recovery Week','Everything lines up: sleep, treatment and workload all land perfectly.',3,{},'RESET',{kind:'direct',fitness:25,confidence:4}),
 weighted('Sudden Growth Spurt','Something clicks physically and your development ceiling expands.',1.5,{},'GROWTH',{kind:'direct',stats:{physical:2,stamina:2},potential:1}),
 weighted('Obsessive Extra Work','You add unplanned work after the scheduled session.',4,{},'EXTRA WORK',{kind:'direct',fitness:-7,stats:{ego:1,technique:1}}),
 weighted('Team Conflict','A training disagreement damages confidence but sharpens competitive edge.',2.5,{},'CONFLICT',{kind:'direct',confidence:-6,form:-1,stats:{ego:1}})
);

const LEARNING_PLAYERS=[
 {name:'Yoichi Isagi',short:'ISAGI',desc:'Scanning and spatial problem solving.',stats:{vision:2,offBall:1,reactions:1}},
 {name:'Rin Itoshi',short:'RIN',desc:'Precision, control and ruthless decision making.',stats:{technique:2,finishing:1,vision:1}},
 {name:'Meguru Bachira',short:'BACHIRA',desc:'Creative dribbling and freedom under pressure.',stats:{dribbling:2,control:1,ego:1}},
 {name:'Seishiro Nagi',short:'NAGI',desc:'First touch and impossible-ball control.',stats:{control:2,technique:2}},
 {name:'Reo Mikage',short:'REO',desc:'Adaptability and rounded technical execution.',stats:{technique:1,passing:1,vision:1,control:1}},
 {name:'Shoei Barou',short:'BAROU',desc:'Power, finishing conviction and selfish attacking routes.',stats:{finishing:2,shotPower:1,ego:1}},
 {name:'Hyoma Chigiri',short:'CHIGIRI',desc:'Sprint mechanics and exploiting open grass.',stats:{speed:2,acceleration:2}},
 {name:'Rensuke Kunigami',short:'KUNIGAMI',desc:'Power striking and physical resilience.',stats:{shotPower:2,physical:2}},
 {name:'Oliver Aiku',short:'AIKU',desc:'Reading attackers, timing interventions and defensive leadership.',stats:{defense:2,vision:1,reactions:1}},
 {name:'Ikki Niko',short:'NIKO',desc:'Interception reading and defensive spatial awareness.',stats:{defense:1,vision:2,reactions:1}},
 {name:'Tabito Karasu',short:'KARASU',desc:'Press resistance, analysis and targeted duels.',stats:{control:1,vision:1,defense:1,physical:1}},
 {name:'Yo Hiori',short:'HIORI',desc:'Passing technique, vision and timing.',stats:{passing:2,vision:2}},
 {name:'Jyubei Aryu',short:'ARYU',desc:'Reach, aerial play and awkward-angle defending.',stats:{physical:2,defense:1,reactions:1}},
 {name:'Gin Gagamaru',short:'GAGAMARU',desc:'Reflexes and unconventional body control.',stats:{reactions:2,physical:1,technique:1}},
 {name:'Michael Kaiser',short:'KAISER',desc:'Elite shot execution and controlling attacking space.',stats:{finishing:2,offBall:1,ego:1}},
 {name:'Don Lorenzo',short:'LORENZO',desc:'Duel defending with ball-carrying confidence.',stats:{defense:2,dribbling:1,control:1}},
 {name:'Ryusei Shidou',short:'SHIDOU',desc:'Violent penalty-box instinct and finishing from unstable body positions.',stats:{finishing:2,reactions:1,ego:1}},
 {name:'Eita Otoya',short:'OTOYA',desc:'Blind-side movement and disappearing from a defender’s reference points.',stats:{offBall:2,acceleration:1,reactions:1}},
 {name:'Kenyu Yukimiya',short:'YUKIMIYA',desc:'Isolation dribbling and creating your own shooting lane.',stats:{dribbling:2,technique:1,ego:1}},
 {name:'Aoshi Tokimitsu',short:'TOKIMITSU',desc:'Explosive physicality, endurance and contact strength.',stats:{physical:2,stamina:2}},
 {name:'Jingo Raichi',short:'RAICHI',desc:'Relentless man-marking, stamina and ugly defensive work.',stats:{defense:2,stamina:1,physical:1}},
 {name:'Ranze Kurona',short:'KURONA',desc:'Fast support angles and one-touch combination movement.',stats:{passing:1,offBall:1,control:1,reactions:1}},
 {name:'Shuto Sendou',short:'SENDOU',desc:'Penalty-box timing and conventional attacking movement.',stats:{offBall:2,finishing:1,reactions:1}},
 {name:'Sae Itoshi',short:'SAE',desc:'World-class passing weight, tempo control and technical precision.',stats:{passing:2,vision:2}},
 {name:'Julian Loki',short:'LOKI',desc:'Explosive acceleration and decision-making at extreme speed.',stats:{speed:2,acceleration:2}},
 {name:'Zantetsu Tsurugi',short:'ZANTETSU',desc:'Direct explosive running and acceleration mechanics.',stats:{acceleration:2,speed:1,offBall:1}}

];

const LEARNED_WEAPON_LIBRARY={
 'Yoichi Isagi':{name:'Spatial Scanning',desc:'Continuous scanning improves off-ball reads and chance creation.',meta:{match:{keyPasses:.45,performance:.06},training:{film:.18}}},
 'Rin Itoshi':{name:'Precision Route',desc:'Cleaner technical execution improves decisive attacking actions.',meta:{match:{goalP:.014,keyPasses:.25},training:{finishing:.12,passing:.12}}},
 'Meguru Bachira':{name:'Monster Dribble',desc:'Creative 1v1 rhythm gives you more take-on opportunities.',meta:{match:{dribbles:.65,dribbleP:.025},training:{duels:.2}}},
 'Seishiro Nagi':{name:'Dead Touch',desc:'Elite first-contact control stabilises difficult attacking moments.',meta:{match:{performance:.06,shots:.12},training:{duels:.14}}},
 'Reo Mikage':{name:'Chameleon Fragment',desc:'Adaptability slightly improves several kinds of contribution.',meta:{match:{performance:.05,keyPasses:.2,defense:.2},training:{film:.1,passing:.1,duels:.1}}},
 'Shoei Barou':{name:'Predator Charge',desc:'Aggressive goal-hunting increases shooting involvement and conversion.',meta:{match:{shots:.35,goalP:.015},training:{finishing:.18}}},
 'Hyoma Chigiri':{name:'Red-Line Burst',desc:'Explosive separation improves carries and attacking runs.',meta:{match:{dribbles:.35,shots:.18},training:{speed:.2}}},
 'Rensuke Kunigami':{name:'Power Finish',desc:'Physical striking makes shooting windows more dangerous.',meta:{match:{goalP:.014,shots:.2},training:{gym:.15,finishing:.12}}},
 'Oliver Aiku':{name:'Defensive Reading',desc:'You identify danger earlier and convert reads into interventions.',meta:{match:{defense:.85,blocks:.3,performance:.05},training:{shape:.2,defduels:.15}}},
 'Ikki Niko':{name:'Interception Vision',desc:'Passing lanes become easier to read before they fully open.',meta:{match:{defense:.7,recoveries:.35,performance:.04},training:{film:.2}}},
 'Tabito Karasu':{name:'Targeted Duel',desc:'You become better at identifying and exploiting one opponent weakness.',meta:{match:{defense:.45,dribbles:.25,performance:.05},training:{duels:.16,defduels:.16}}},
 'Yo Hiori':{name:'Threaded Pass',desc:'Progressive passes create higher-quality chances through pressure.',meta:{match:{keyPasses:.7,assistP:.018},training:{passing:.2}}},
 'Jyubei Aryu':{name:'Long-Reach Aerials',desc:'Reach and timing increase aerial defending and set-piece threat.',meta:{match:{clearances:.6,shots:.14},training:{aerial:.2}}},
 'Gin Gagamaru':{name:'Instinctive Reaction',desc:'Unorthodox reflexes help in broken, unpredictable phases.',meta:{match:{blocks:.25,recoveries:.3,performance:.04},training:{shape:.12}}},
 'Michael Kaiser':{name:'Impact Strike',desc:'A brutally clean strike increases high-value shooting outcomes.',meta:{match:{goalP:.02,shots:.28},training:{finishing:.2}}},
 'Don Lorenzo':{name:'Zombie Carry',desc:'You defend physically and still carry through pressure after regains.',meta:{match:{defense:.55,dribbles:.45,performance:.05},training:{defduels:.12,duels:.12}}},
 'Ryusei Shidou':{name:'Impossible-Angle Finish',desc:'You can attack goal from unstable body positions others would abandon.',meta:{match:{goalP:.018,shots:.24},training:{finishing:.18}}},
 'Eita Otoya':{name:'Blind-Side Vanish',desc:'Movement off a marker’s shoulder creates extra off-ball involvement.',meta:{match:{shots:.15,keyPasses:.18,performance:.04},training:{film:.16}}},
 'Kenyu Yukimiya':{name:'Street Duel',desc:'Isolation dribbling becomes a reliable route to manufacture your own chance.',meta:{match:{dribbles:.5,shots:.15},training:{duels:.2}}},
 'Aoshi Tokimitsu':{name:'Anxious Engine',desc:'Nervous energy converts into relentless physical output.',meta:{match:{defense:.3,recoveries:.45,performance:.03},training:{gym:.16,press:.14}}},
 'Jingo Raichi':{name:'Sexy Football Marking',desc:'Obsessive man-marking improves defensive involvement and suppression.',meta:{match:{defense:.75,oppDefense:.045},training:{defduels:.2,press:.16}}},
 'Ranze Kurona':{name:'Planet Hotline',desc:'Quick support angles make combinations and third-man actions more frequent.',meta:{match:{keyPasses:.4,mateGoals:.035,performance:.035},training:{passing:.18}}},
 'Shuto Sendou':{name:'Box Timing',desc:'Conventional but sharp penalty-area movement increases useful shooting positions.',meta:{match:{shots:.25,goalP:.009},training:{film:.12,finishing:.12}}},
 'Sae Itoshi':{name:'World-Class Delivery',desc:'Passing weight and timing create dangerous chances from difficult zones.',meta:{match:{keyPasses:.85,assistP:.022,performance:.06},training:{passing:.24}}},
 'Julian Loki':{name:'Godspeed Burst',desc:'Extreme acceleration turns tiny gaps into immediate separation.',meta:{match:{dribbles:.45,shots:.22,performance:.055},training:{speed:.25}}},
 'Zantetsu Tsurugi':{name:'Left-Lane Explosion',desc:'Direct acceleration becomes a repeatable way to beat the first defender.',meta:{match:{dribbles:.32,shots:.12},training:{speed:.2}}}

};

function learningRewardStage(){
 const player=state.run.pendingLearningPlayer||state.run.selections.learningPlayer;
 const ego=state.run.selections.egoStyle?.name||'';
 let weaponWeight=4,perfectWeight=1.2,deepWeight=24,breakWeight=11;
 if(['Devourer','Collector'].includes(ego)){weaponWeight+=5;perfectWeight+=1.8;}
 if(ego==='World Devourer'){weaponWeight+=9;perfectWeight+=4;deepWeight+=4;breakWeight+=4;}
 if(ego==='Disciple'){deepWeight+=8;breakWeight+=5;}
 if(state.run.selections.primaryWeapon?.name==='Chameleon Technique'){weaponWeight+=3;perfectWeight+=1;}
 return{key:'learningReward',chapter:'LEARNING RESULT',name:'What Do You Take From '+(player?.name||'Them')+'?',prompt:'The same lesson can become nothing, a useful detail, a major evolution, or a stolen weapon.',mode:'weights',options:[
  weighted('Lesson Does Not Stick','You understand what they showed you, but cannot reproduce it under pressure.',7,{},'MISREAD',{scale:.25,confidence:-2}),
  weighted('Surface Detail','You pick up one useful detail, but it does not transform your game.',15,{},'DETAIL',{scale:.75,confidence:1}),
  weighted('Useful Lesson','The idea becomes a reliable part of your game.',30,{},'LESSON',{scale:1.45,confidence:3}),
  weighted('Applied Principle','You adapt the lesson to your own role instead of copying it literally.',18,{},'APPLIED',{scale:1.8,confidence:4}),
  weighted('Deep Assimilation','You understand why the technique works, not just what it looks like.',deepWeight,{},'DEEP',{scale:2.1,confidence:5,potential:1}),
  weighted('Breakthrough Lesson','The lesson changes how you solve similar situations.',breakWeight,{},'BREAK',{scale:2.8,confidence:7,potential:2}),
  weighted('Weapon Fragment','You steal one functional piece of their signature weapon, even if it is not yet complete.',weaponWeight*.75,{},'FRAGMENT',{scale:1.35,confidence:6,weapon:true}),
  weighted('Steal Their Weapon','You successfully adapt a fragment of their signature weapon into your own game.',weaponWeight,{},'WEAPON',{scale:1.65,confidence:8,weapon:true,potential:1}),
  weighted('Rival-Level Insight','For a moment, you understand the game at something close to their level.',Math.max(2,breakWeight*.45),{},'RIVAL INSIGHT',{scale:3.05,confidence:10,potential:2}),
  weighted('Perfect Devouring','You absorb the concept at an exceptional level and permanently expand your ceiling.',perfectWeight,{},'DEVOUR',{scale:3.3,confidence:12,weapon:true,potential:3})
 ]};
}

function addLearnedWeapon(playerName){
 const weapon=LEARNED_WEAPON_LIBRARY[playerName];if(!weapon)return null;
 const list=learnedWeapons(),existing=list.find(w=>w.name===weapon.name);
 if(existing)return existing;
 const copy={name:weapon.name,desc:weapon.desc,source:playerName,meta:JSON.parse(JSON.stringify(weapon.meta||{}))};
 list.push(copy);return copy;
}

function resolveLearningRewardOutcome(outcome){
 const c=state.run.career,player=state.run.pendingLearningPlayer||state.run.selections.learningPlayer;
 if(!c||!player||!outcome)return;
 state.run.lastChanges={};
 const scale=outcome.meta?.scale||1,base=player.meta?.learnStats||{};
 Object.entries(base).forEach(([k,v])=>changeStat(k,Math.max(1,Math.round(v*scale))));
 if(outcome.meta?.potential)raisePotential(outcome.meta.potential);
 let weapon=null;
 if(outcome.meta?.weapon)weapon=addLearnedWeapon(player.name);
 state.run.confidence=clamp(state.run.confidence+(outcome.meta?.confidence||0),0,100);
 const detail=(weapon?'New weapon: '+weapon.name+'. ':'')+(outcome.desc||'');
 setPrepResolution(c,c.betweenEvent,player.name+' → '+outcome.name,detail);
 completePrepEvent(c);
 careerLog('Learning: '+player.name+' → '+outcome.name+(weapon?' · learned '+weapon.name:'')+'.');
 state.run.pendingLearningPlayer=null;
}

function betweenGameStage(){
 const scare=EW.injuries.scareWeight(injuryContext());
 const options=BETWEEN_GAME_OUTCOMES.map(o=>o.name==='Training Injury'?Object.assign({},o,{weight:scare}):o);
 return{key:'betweenGame',chapter:'BETWEEN GAMES',name:'What Happens This Week?',prompt:'You do not choose the opportunity. Spin to see what Blue Lock gives you before the next match.',mode:'weights',options};
}
function positionExperimentStage(){
 const natural=state.run.selections.position?.name||'Centre Forward';
 const options=positionStage.options.filter(o=>o.name!==natural).map(o=>option(o.name,'You are trialled at '+o.name+' for the next fixture.','common',{},o.short||o.name,{positionName:o.name}));
 return{key:'positionExperiment',chapter:'POSITION EXPERIMENT',name:'Where Do They Put You?',prompt:'This is a temporary role for the next fixture, not a permanent position change.',mode:'equal',options};
}
function learningStage(){
 const fixture=currentFixture(),relevant=[...(fixture?.stars||[])];
 const pool=LEARNING_PLAYERS.filter(p=>relevant.includes(p.name));
 const src=pool.length>=4?pool:LEARNING_PLAYERS;
 return{key:'learningPlayer',chapter:'LEARN FROM ANOTHER PLAYER',name:'Who Influences Your Game?',prompt:'Spin the player whose football leaves something behind in yours.',mode:'equal',options:src.map(p=>option(p.name,p.desc,'common',{},p.short,{learnStats:p.stats}))};
}
function injuryEventStage(){
 return{key:'injuryEvent',chapter:'TRAINING SETBACK',name:'How Bad Is It?',prompt:'The injury scare is real. Spin the severity. Serious outcomes are rare.',mode:'weights',options:[
  weighted('False Alarm','Pain fades quickly; nothing meaningful is damaged.',30,{},'FINE',{fitness:-2}),
  weighted('Heavy Bruising','You are sore and restricted, but still available.',22,{},'BRUISED',{severity:'knock',fitness:-4}),
  weighted('Minor Knock','You can play, but you will not be completely free.',24,{},'KNOCK',{severity:'knock',fitness:-6}),
  weighted('Concussion Protocol','Protocol keeps you out of the next fixture.',5,{},'PROTOCOL',{severity:'strain',fitness:-6,confidence:-2}),
  weighted('Muscle Strain','A real restriction: you miss the next fixture.',11,{},'STRAIN',{severity:'strain',fitness:-8}),
  weighted('Serious Injury','You miss a major stretch and return diminished.',3,{},'SERIOUS',{severity:'serious',fitness:-14,confidence:-6}),
  weighted('Major Muscle Tear','Several fixtures lost and a long road back.',.6,{},'TEAR',{severity:'severe',fitness:-18,confidence:-8}),
  weighted('Medical Withdrawal','The injury is too severe to continue this Blue Lock run.',.12,{},'OUT',{eliminate:true,fitness:-30,confidence:-15})
 ]};
}
function egoEventStage(){
 return{key:'egoEvent',chapter:'EGO EVENT',name:'How Do You Respond?',prompt:'Pressure can create evolution, obsession, adaptation or collapse.',mode:'weights',options:[
  weighted('Ego Collapse','Doubt wins. Confidence and form fall hard.',8,{},'COLLAPSE',{confidence:-14,form:-2,stats:{ego:-1}}),
  weighted('Identity Fracture','You start questioning whether your current weapon is really yours.',6,{},'FRACTURE',{confidence:-9,form:-1,stats:{ego:-1,technique:1}}),
  weighted('Stagnation','You understand the problem but cannot yet solve it.',15,{},'STAGNATE',{confidence:-3}),
  weighted('Defiant Response','Criticism hardens rather than weakens you.',13,{},'DEFIANT',{confidence:6,stats:{ego:2,physical:1}}),
  weighted('Tactical Reframe','You stop forcing the old answer and begin seeing the problem differently.',13,{},'REFRAME',{confidence:4,stats:{vision:2,reactions:1}}),
  weighted('Rival Fixation','You turn the pressure into a very specific competitive target.',10,{},'RIVAL',{confidence:5,form:1,stats:{ego:2,reactions:1}}),
  weighted('Resolve','You stabilise and return to your own game.',17,{},'RESOLVE',{confidence:5,stats:{ego:1}}),
  weighted('Controlled Anger','You channel frustration into a more aggressive version of your existing game.',8,{},'ANGER',{confidence:7,form:1,stats:{ego:2,physical:1,shotPower:1}}),
  weighted('Breakthrough','You leave the week with a clearer weapon and stronger conviction.',7,{},'BREAKTHROUGH',{confidence:9,form:1,stats:{ego:2,vision:1},potential:1}),
  weighted('Flow Premonition','For brief stretches, decisions begin arriving before conscious thought.',2.2,{},'FLOW',{confidence:11,form:2,stats:{reactions:2,vision:2,ego:1},potential:1}),
  weighted('Ego Awakening','The pressure forces a genuine leap in how you see yourself on the pitch.',.8,{},'AWAKEN',{confidence:14,form:2,stats:{ego:4,reactions:2,technique:1},potential:2})
 ]};
}

function weaponEventStage(){
 const defensive=isDefensiveRole(),mid=isMidfieldRole();
 const opts=defensive?[
  weighted('Sharper Duel Timing','Your defensive weapon becomes cleaner in direct contests.',20,{},'DUEL',{stats:{defense:2,reactions:1}}),
  weighted('Better First Pass','Your regain now has a more dangerous next action.',15,{},'PROGRESS',{stats:{passing:2,vision:1}}),
  weighted('Aerial Detail','You improve body shape and timing in the air.',12,{},'AERIAL',{stats:{physical:1,defense:1,reactions:1},tempMatch:{aerial:.3}}),
  weighted('Scanning Habit','You refresh the picture earlier and defend with more information.',14,{},'SCAN',{stats:{vision:2,reactions:1}}),
  weighted('Aggressive Step','You become more confident leaving the line to meet the receiver early.',9,{},'STEP',{stats:{defense:2,acceleration:1},tempMatch:{defense:.25}}),
  weighted('Recovery Technique','Your turning line after being beaten becomes much cleaner.',8,{},'RECOVER',{stats:{speed:1,acceleration:1,reactions:1}}),
  weighted('Long Diagonal','You begin turning defensive regains directly into attacks.',8,{},'DIAGONAL',{stats:{passing:2,technique:1},tempMatch:{keyPasses:.2}}),
  weighted('Set-Piece Threat','You find a repeatable attacking movement on corners.',6,{},'SET PIECE',{stats:{finishing:1,physical:1,reactions:1},tempMatch:{corner:.45,aerial:.25}}),
  weighted('No Useful Discovery','The idea never becomes reliable enough to use.',8,{},'NOTHING',{})
 ]:mid?[
  weighted('Faster Release','You move the ball before pressure can settle.',18,{},'RELEASE',{stats:{passing:2,reactions:1}}),
  weighted('New Receiving Angle','Your first touch opens the next lane more often.',16,{},'ANGLE',{stats:{control:2,vision:1}}),
  weighted('Late-Run Timing','You become harder to track around the box.',13,{},'RUN',{stats:{offBall:2,reactions:1}}),
  weighted('Scanning Habit','You see the next phase earlier.',14,{},'SCAN',{stats:{vision:2,reactions:1}}),
  weighted('Press Resistance','You learn to invite pressure before escaping it.',10,{},'RESIST',{stats:{control:2,physical:1,vision:1}}),
  weighted('Third-Man Movement','You use a teammate’s pass as the trigger for your own run beyond them.',9,{},'THIRD MAN',{stats:{offBall:2,vision:1},tempMatch:{keyPasses:.2}}),
  weighted('Switch of Play','You recognise when the far side is the real attacking route.',7,{},'SWITCH',{stats:{passing:2,vision:1}}),
  weighted('Counterpress Cue','You identify the instant a lost ball is worth attacking again.',6,{},'COUNTERPRESS',{stats:{defense:1,stamina:1,reactions:1},tempMatch:{recoveries:.3}}),
  weighted('No Useful Discovery','The idea never becomes reliable enough to use.',7,{},'NOTHING',{})
 ]:[
  weighted('Cleaner Finishing Window','Your setup touch creates a better strike.',18,{},'FINISH',{stats:{finishing:2,control:1}}),
  weighted('New Run Pattern','You learn a different way to arrive in scoring space.',16,{},'RUN',{stats:{offBall:2,acceleration:1}}),
  weighted('Stronger Shot Shape','Technique and power align more consistently.',13,{},'SHOT',{stats:{shotPower:2,technique:1}}),
  weighted('1v1 Detail','You add a small but usable change of rhythm.',14,{},'1V1',{stats:{dribbling:2,control:1}}),
  weighted('Near-Post Route','You create a repeatable run that attacks the keeper’s blind side.',10,{},'NEAR POST',{stats:{offBall:2,reactions:1},tempMatch:{shots:.2}}),
  weighted('Back-to-Goal Detail','You become better at protecting service before turning or laying it off.',8,{},'HOLD UP',{stats:{physical:1,control:2,passing:1}}),
  weighted('Weak-Side Finish','You find a more trustworthy finishing action on your weaker side.',8,{},'WEAK SIDE',{stats:{weakFoot:2,finishing:1,technique:1}}),
  weighted('Pressing Trigger','You recognise a defensive cue that immediately creates an attacking transition.',6,{},'PRESS',{stats:{defense:1,reactions:1,stamina:1},tempMatch:{recoveries:.25}}),
  weighted('No Useful Discovery','The idea never becomes reliable enough to use.',7,{},'NOTHING',{})
 ];
 return{key:'weaponEvent',chapter:'WEAPON DEVELOPMENT',name:'What Do You Discover?',prompt:'The inspiration only matters if it becomes something usable.',mode:'weights',options:opts};
}

function contributionMomentCount(){
 const s=currentStats(),role=activePositionName();
 let count=6;
 if(s.stamina>=86)count++;
 if(['Pressing Forward','Central Midfielder','Defensive Midfielder','Left Wing-Back','Right Wing-Back'].includes(role)&&s.stamina>=74)count=Math.max(count,7);
 return clamp(count,6,7);
}
function emptyMatchContribution(){
 return{goals:0,assists:0,shots:0,keyPasses:0,dribbles:0,tackles:0,interceptions:0,blocks:0,clearances:0,recoveries:0,aerialDuels:0,yellowCards:0,redCards:0,setPieceGoals:0,oppBonusGoals:0,mistakes:0,bigMisses:0,bonusRating:0,ratingPenalty:0,labels:[]};
}
function injuryContext(extra={}){
 const c=state.run.career,stam=currentStats().stamina||60;
 return Object.assign({fitness:state.run.fitness??100,stamina:stam,fixtureNo:c?.fxNo||0,log:state.run.injuryLog||[],carrying:state.run.injury,rushed:!!state.run.injury?.rushed,blueLockPhase:!c?.postNelStarted},extra);
}
function planInjuryRisk(fixture){
 const plan=MATCH_PLANS.find(x=>x.key===state.run.career?.planKey)||MATCH_PLANS[0];
 const r=EW.injuries.matchRisk(injuryContext({planLoad:plan.extraLoad||0,importance:fixture?.importance||1}));
 const m=(state.run.career?.pro?.seasonMods?.injury||1)*(pressureMods()?.injury||1);r.matchEnding=Math.min(EW.injuries.MAX_MATCH_ENDING,r.matchEnding*m);r.knock*=m;
 return r;
}
function appendInjurySlices(opts,p,spins){
 if(p.injuryFired)return;
 const risk=p.injuryRisk||planInjuryRisk(currentFixture());
 const remaining=Math.max(1,spins-(p.spinIndex||0));
 const others=opts.reduce((t,o)=>t+o.weight,0);
 const offShare=EW.injuries.perSpinShare(risk.matchEnding,remaining),knockShare=EW.injuries.perSpinShare(risk.knock,remaining);
 const offW=EW.injuries.sliceWeightForShare(offShare,others),knockW=EW.injuries.sliceWeightForShare(knockShare,others+offW);
 opts.push(weighted('Picks Up a Knock','A heavy challenge leaves you sore, but you stay on.',knockW,{},'KNOCK',{contrib:{knock:1,ratingPenalty:.05}}));
 opts.push(weighted('Forced Off Injured','Your body gives way and your match ends early.',offW,{},'INJURED',{contrib:{injured:1,ratingPenalty:.6}}));
}
function contributionStage(){
 const fixture=currentFixture(),p=state.run.pendingMatch||{},idx=p.spinIndex||0,s=effectiveStats(),prof=positionProfile();
 const baseBonus=gameplayBonuses().match||{},temp=state.run.career?.tempMatchBonus||{},bonus={...baseBonus};
 Object.entries(temp).forEach(([k,v])=>bonus[k]=(bonus[k]||0)+v);
 const fit=(state.run.fitness??100),stam=s.stamina||60,fitnessBoost=(fit-75)*.035+(stam-60)*.012;
 let formBoost=state.run.form*1.8+(state.run.confidence-50)*.05+fitnessBoost;
 const egoStyle=state.run.selections.egoStyle?.name||'';
 if(egoStyle==='Rivalry Addict'&&state.run.career?.rival&&fixture?.stars?.includes(state.run.career.rival))formBoost+=3;
 if(egoStyle==='Underdog'&&fixture&&fixture.strength>overall())formBoost+=Math.min(3,(fixture.strength-overall())*.15);
 if(egoStyle==='Pressure Junkie'&&(fixture?.importance||1)>=1.6)formBoost+=2.2;
 const attack=(s.finishing+s.offBall+s.reactions+s.shotPower)/4;
 const create=s.passing*.45+s.vision*.35+s.control*.2;
 const carry=s.dribbling*.5+s.control*.25+s.acceleration*.25;
 const defend=s.defense*.45+s.reactions*.2+s.physical*.2+s.vision*.15;
 const finishQ=Math.max(0,s.finishing*.5+s.offBall*.2+s.reactions*.15+s.shotPower*.15-40);
 const safe=Math.max(0,overall(s)-fixture.strength+formBoost);
 const bad=Math.max(2,18-safe*.22-(s.reactions+s.control)/28);
 const role=activePositionName(),arch=state.run.selections.archetype?.name||'',heightFactor=heightAerialFactor(),planKey=state.run.career?.planKey||'balanced';
 const defenderSetPiece=['Centre Back','Ball-Playing Centre Back','Stopper','Sweeper'].includes(role)?1.6:isDefensiveRole()?1.2:1;
 const specialistSetPiece=['Set-Piece Centre-Back','Set-Piece Threat','Aerial Enforcer','Aerial Centre-Back'].includes(arch)?1.8:1;
 const planSetPiece=planKey==='setpiece'?1.55:planKey==='aerialcontrol'?1.25:1;
 const aerialThreat=clamp(((s.physical+s.reactions+s.finishing)/210)*heightFactor*defenderSetPiece*specialistSetPiece*planSetPiece,.35,3.2);
 const yellowAlready=(p.contributions?.yellowCards||0)>0;
 const pressureEgo=state.run.selections.egoStyle?.name||'';
 const importance=fixture?.importance||1;
 const pressureBoost=['Pressure Junkie','Limit Breaker','Apex Mentality','Pressure Sovereign','Singularity'].includes(pressureEgo)?Math.max(0,importance-1)*.7:0;
 const opts=[
  weighted('Straight Red Card','A reckless challenge or confrontation gets you sent off immediately.',Math.max(.06,.55-(s.reactions+s.defense)/400+Math.max(0,-state.run.form)*.12),{},'RED',{contrib:{sentOff:1,redCards:1,mistakes:1,ratingPenalty:1.4}}),
  weighted('Second Yellow','Already booked, you mistime another challenge and are sent off.',yellowAlready?Math.max(.06,.45-(s.reactions+s.defense)/500):.004,{},'2ND YELLOW',{contrib:{yellowCards:1,secondYellow:1,ratingPenalty:.65}}),
  weighted('Yellow Card','You stop a dangerous phase illegally and go into the book.',Math.max(.55,2.5-(s.reactions+s.defense)/130+prof.defense*.35),{},'YELLOW',{contrib:{yellowCards:1,ratingPenalty:.1}}),
  weighted('Tactical Foul','You deliberately kill a transition before it becomes a clear chance.',Math.max(.35,.75+prof.defense*1.05),{},'TACTICAL FOUL',{contrib:{yellowCards:1,recoveries:1,bonusRating:.04,ratingPenalty:.08}}),
  weighted('Major Error','A bad decision creates a dangerous moment for the opponent.',Math.max(.8,bad*.38),{},'ERROR',{contrib:{mistakes:1,ratingPenalty:.7}}),
  weighted('Own Goal','A desperate defensive action goes horribly wrong.',Math.max(.08,(80-s.reactions)*.015*prof.defense),{},'OWN GOAL',{contrib:{mistakes:1,oppBonusGoals:1,ratingPenalty:1.05}}),
  weighted('Lose Important Duel','You are beaten in a meaningful individual contest.',Math.max(1.7,bad*.7),{},'LOST DUEL',{contrib:{mistakes:1,ratingPenalty:.28}}),
  weighted('Waste Big Chance','You get a major opening but fail to convert it.',Math.max(.8,8+prof.shots*5-s.finishing*.08),{},'BIG MISS',{contrib:{shots:1,bigMisses:1,ratingPenalty:.18}}),
  weighted('Quiet Phase','The match moves around you without a decisive contribution.',10,{},'QUIET',{contrib:{}}),
  weighted('Shot on Target','You create a credible attempt without scoring.',Math.max(2,6+attack*.08*prof.shots+(bonus.shots||0)*2),{},'SHOT',{contrib:{shots:1,bonusRating:.04}}),
  weighted('Goal','You finish a decisive chance.',Math.max(.15,(finishQ*.2+Math.max(0,formBoost)*.35+pressureBoost)*Math.pow(prof.shots,.95)+(bonus.goalP||0)*90*Math.max(.35,prof.shots)),{},'GOAL',{contrib:{goals:1,shots:1,bonusRating:1.05}}),
  weighted('Brace Moment','You punish the opponent twice in the same spell.',Math.max(.04,(finishQ-22)*.03*prof.shots+(bonus.goalP||0)*18*prof.shots+Math.max(0,formBoost)*.08),{},'BRACE',{contrib:{goals:2,shots:2,bonusRating:2.05}}),
  weighted('Corner Header Won','You attack a corner aggressively and win first contact.',Math.max(.3,2.8*aerialThreat+(bonus.aerial||0)*2),{},'CORNER HEADER',{contrib:{shots:1,aerialDuels:1,bonusRating:.16}}),
  weighted('Header Goal From Corner','You rise above the defence and score from a corner.',Math.max(.04,.28*aerialThreat+(bonus.corner||0)*.8),{},'HEADER GOAL',{contrib:{goals:1,shots:1,aerialDuels:1,setPieceGoals:1,bonusRating:1.18}}),
  weighted('Aerial Duel Won','You dominate a high ball and control the next phase.',Math.max(.8,3.8*heightFactor*(s.physical/75)*prof.defense),{},'AERIAL WIN',{contrib:{aerialDuels:1,clearances:isDefensiveRole()?1:0,bonusRating:.12}}),
  weighted('Assist','You create the final pass for a goal.',Math.max(.3,Math.max(0,create-35)*.1*Math.pow(prof.creation,1.3)+(bonus.assistP||0)*85),{},'ASSIST',{contrib:{assists:1,keyPasses:1,bonusRating:.7}}),
  weighted('Key Pass','You create a chance that someone else fails to finish.',Math.max(2,create*.1*prof.creation+(bonus.keyPasses||0)*2+(egoStyle==='Architect'?2.2:0)),{},'KEY PASS',{contrib:{keyPasses:1,bonusRating:.12}}),
  weighted('Cross Creates Chance','Your delivery beats the first defender and finds a dangerous runner.',Math.max(1.1,(s.passing+s.vision)/35*prof.creation),{},'CROSS',{contrib:{keyPasses:1,bonusRating:.12}}),
  weighted('Switch of Play','A long pass moves the entire defensive block and opens the weak side.',Math.max(.8,(s.passing+s.vision)/42*prof.creation),{},'SWITCH',{contrib:{keyPasses:1,bonusRating:.09}}),
  weighted('Successful Take-On','You beat an opponent and carry the attack forward.',Math.max(2,carry*.09*prof.carry+(bonus.dribbles||0)*2+(['Gladiator','Isolationist','Artist'].includes(egoStyle)?1.4:0)),{},'DRIBBLE',{contrib:{dribbles:1,bonusRating:.1}}),
  weighted('Progressive Carry','You carry through pressure and advance the team into a better zone.',Math.max(1.1,carry*.065*prof.carry),{},'CARRY',{contrib:{dribbles:1,keyPasses:1,bonusRating:.16}}),
  weighted('Foul Won','You protect the ball or beat a man and force the opponent to foul you.',Math.max(.8,(s.control+s.physical+s.dribbling)/70),{},'FOUL WON',{contrib:{bonusRating:.07}}),
  weighted('Tackle Won','You stop an opponent cleanly and win possession.',Math.max(1,defend*.085*prof.defense+(bonus.defense||0)*1.7+(['Gladiator','Provocateur'].includes(egoStyle)?1.3:0)),{},'TACKLE',{contrib:{tackles:1,bonusRating:.11}}),
  weighted('Interception','You read the pass before it reaches danger.',Math.max(1,(s.vision+s.reactions+s.defense)/36*prof.defense+(bonus.defense||0)*1.5),{},'INTERCEPT',{contrib:{interceptions:1,bonusRating:.13}}),
  weighted('Shot Block','You get between the ball and goal in time.',Math.max(.7,defend*.05*prof.defense+(bonus.blocks||0)*2.2),{},'BLOCK',{contrib:{blocks:1,bonusRating:.18}}),
  weighted('Goal-Line Clearance','You recover behind the goalkeeper and prevent a certain goal.',Math.max(.15,(defend-55)*.035*prof.defense),{},'GOAL-LINE',{contrib:{clearances:1,blocks:1,bonusRating:.5}}),
  weighted('Dominant Clearance','You own a dangerous aerial or box situation.',Math.max(.7,defend*.045*prof.defense*heightFactor+(bonus.clearances||0)*2),{},'CLEAR',{contrib:{clearances:1,bonusRating:.1}}),
  weighted('Ball Recovery','You regain possession and reset the phase.',Math.max(1,(s.stamina+s.reactions+s.vision)/42*prof.defense),{},'RECOVERY',{contrib:{recoveries:1,bonusRating:.08}}),
  weighted('Press Forces Error','Your pressure forces a bad touch and creates an immediate transition.',Math.max(.6,(s.stamina+s.defense+s.reactions)/48*(role==='Pressing Forward'?1.4:1)),{},'PRESS WIN',{contrib:{recoveries:1,keyPasses:1,bonusRating:.2}}),
  weighted('Last-Man Stop','You erase a chance that looked certain to become a shot.',Math.max(.2,(defend-55)*.025*prof.defense+(bonus.blocks||0)*.8),{},'LAST MAN',{contrib:{tackles:1,blocks:1,bonusRating:.42}}),
  weighted('Turnover to Chance','You win the ball and immediately create a dangerous attack.',Math.max(.2,(defend+create-105)*.035*Math.min(1.4,prof.defense)),{},'TURNOVER',{contrib:{interceptions:1,keyPasses:1,bonusRating:.32}})
 ];
 const total=p.targetSpins||contributionMomentCount();
 applyMatchModifiers(opts,p,fixture);
 if(!p.ctx?.flow&&intentFor(p).key!=='react')for(const o of opts)o.weight*=intentWeight(o,p,fixture,s);
 appendInjurySlices(opts,p,total);
 if(p.ctx?.flow){const fe=EW.weapons.flowExpression(weaponsState()),left=p.ctx.flowLeft??3,fsh=opts.filter(o=>o.meta?.flow&&!o.meta?.flowFail).reduce((t,o)=>t+o.weight,0)/opts.reduce((t,o)=>t+o.weight,0);
  return{key:'contribution_'+idx,chapter:'◆ FLOW STATE · '+fe.name.toUpperCase(),name:(p.baseSpins&&idx>=p.baseSpins?'Stoppage Time · ':'')+'Flow Moment · '+left+' left',prompt:'Your weapon reaches a level you have never touched. Exceptional actions (◆) fill '+Math.round(fsh*100)+'% of the wheel; routine errors are almost gone.',mode:'weights',options:opts,flow:true};}
 return{key:'contribution_'+idx,chapter:'MATCH CONTRIBUTION',name:(p.baseSpins&&idx>=p.baseSpins?'Stoppage Time · ':'')+'Match Moment '+(idx+1)+' / '+total,prompt:'Role, height, fitness, form, weapons, cards and opponent all change the wheel. Spin what you actually do.',mode:'weights',options:opts};
}

function breakthroughChance(){
 const p=state.run.pendingMatch,fixture=currentFixture(),s=currentStats();if(!p||p.breakthroughUsed||p.breakthroughPending)return 0;
 let chance=.006+Math.max(0,(fixture?.strength||70)-overall())*.0006+Math.max(0,-state.run.form)*.003+(s.ego-50)*.0001;
 const ego=state.run.selections.egoStyle?.name||'';
 if(['Limit Breaker','Devourer','Puzzle Solver','Pressure Junkie','Transcendent Ego','Evolution Addict','World Devourer','Pressure Sovereign','Singularity'].includes(ego))chance+=.008;
 if(ego==='Singularity')chance+=.006;
 if((fixture?.importance||1)>=1.7)chance+=.004;
 if(p.flowFeats)chance+=.03*Math.min(2,p.flowFeats);
 return clamp(chance,.004,.09);
}
function breakthroughStatPool(){
 if(isDefensiveRole())return['defense','vision','reactions','physical','stamina','passing'];
 if(isMidfieldRole())return['vision','passing','control','reactions','stamina','technique'];
 return['finishing','offBall','reactions','dribbling','control','technique','ego'];
}
function breakthroughStage(){
 const ego=state.run.selections.egoStyle?.name||'',devour=['Devourer','Collector','Limit Breaker','Evolution Addict','World Devourer','Singularity'].includes(ego)?1.5:1;
 return{key:'matchBreakthrough',chapter:'MID-MATCH BREAKTHROUGH',name:'Your Game Evolves',prompt:'Pressure has opened a new solution. Spin what kind of evolution occurs.',mode:'weights',options:[
  weighted('Flash of Insight','One pattern suddenly becomes obvious and immediately usable.',34,{},'INSIGHT',{points:5,potential:0}),
  weighted('Adaptation','You alter your approach to solve what the opponent has been doing.',28,{},'ADAPT',{points:7,potential:1}),
  weighted('Weapon Evolution','Your existing weapon gains a new application under match pressure.',18*devour,{},'EVOLVE',{points:8,potential:1,evolveWeapon:true}),
  weighted('Pressure Clarity','Under pressure, your decisions accelerate for the rest of the match.',13,{},'CLARITY',{points:8,potential:1,form:1,extraMoment:1}),
  weighted('Ego Mutation','Your understanding of what kind of player you are changes mid-match.',5*devour,{},'MUTATE',{points:13,potential:3,ego:3,extraMoment:1}),
  weighted('Transcendent Breakthrough','The match permanently raises the level you can imagine reaching.',2*devour,{},'TRANSCEND',{points:16,potential:4,ego:4,extraMoment:2})
 ]};
}
function evolveCurrentWeapon(){
 const base=state.run.selections.primaryWeapon;if(!base)return null;
 const name='Evolved '+base.name,list=learnedWeapons(),existing=list.find(w=>w.name===name);if(existing)return existing;
 const bm=base.meta?.match||{};
 const match={};Object.entries(bm).forEach(([k,v])=>match[k]=v*1.35);
 if(!Object.keys(match).length)match.performance=.07;
 const w={name,desc:'A mid-match evolution of '+base.name+'.',source:'Mid-match breakthrough',meta:{match}};
 list.push(w);return w;
}
function resolveBreakthroughOutcome(outcome){
 const p=state.run.pendingMatch;if(!p||!outcome)return;
 const pool=breakthroughStatPool(),points=outcome.meta?.points||5;
 state.run.lastChanges={};
 for(let i=0;i<points;i++)changeStat(pick(pool),1);
 if(outcome.meta?.ego)changeStat('ego',outcome.meta.ego);
 if(outcome.meta?.potential)raisePotential(outcome.meta.potential);
 if(outcome.meta?.form)state.run.form=clamp(state.run.form+outcome.meta.form,-3,3);
 if(outcome.meta?.extraMoment)p.targetSpins=clamp((p.targetSpins||6)+outcome.meta.extraMoment,6,9);
 let evolved=null;
 if(outcome.meta?.evolveWeapon){const W=weaponsState();if(W){EW.weapons.award(W,EW.weapons.FAMILIES[W.primary.family].tags,{mult:4});p.evo=Object.assign({},p.evo,{adapted:true});evolved={name:W.primary.name+' (mastery surge)'};}}
 p.breakthroughUsed=true;
 careerLog('Mid-match breakthrough: '+outcome.name+(evolved?' · '+evolved.name:'')+'.');
}
function challengeEffectiveStats(){
 const s=currentStats(),fitness=state.run.fitness??100,stamina=s.stamina||60;
 const fatigue=Math.max(0,90-fitness)*.0018*clamp(1.18-stamina/190,.65,1);
 const condition=clamp(1-fatigue+(state.run.confidence-50)/1200+state.run.form*.0125,.84,1.08),inj=state.run.injury?.penalty||0,out={};
 ATTR_KEYS.forEach(k=>out[k]=clamp(s[k]*condition-inj,15,110));
 return out;
}
function challengeQuality(stats=challengeEffectiveStats()){
 // Role-aware: everyone must score 100, but defenders and midfielders lean on reactions,
 // technique and composure rather than pure finishing.
 const ov=overall(stats),def=isDefensiveRole(),mid=isMidfieldRole();
 const w=def?{finishing:.12,shotPower:.08,reactions:.2,technique:.14,control:.12,stamina:.1,ego:.08}:mid?{finishing:.18,shotPower:.1,reactions:.18,technique:.14,control:.1,stamina:.08,ego:.06}:{finishing:.27,shotPower:.14,reactions:.16,technique:.10,control:.07,stamina:.08,ego:.05};
 const base=Object.entries(w).reduce((t,[k,v])=>t+stats[k]*v,0)/Object.values(w).reduce((a,b)=>a+b,0)*.87;
 return clamp(base+ov*.13+state.run.form*.8+(state.run.confidence-50)*.035,25,105);
}
function challengePassChance(stats=challengeEffectiveStats()){
 const q=challengeQuality(stats);
 return clamp(.72+(q-66)*.022,.2,.95);
}
function challengeStage(){
 const q=challengeQuality(),pass=challengePassChance(),fail=1-pass;
 const nearFail=clamp(.30+(q-60)*.008,.24,.48);
 const badFail=clamp(.13-(q-60)*.004,.035,.16);
 const midFail=clamp(.24-(q-60)*.002,.14,.27);
 const restFail=Math.max(.08,1-nearFail-badFail-midFail);
 const highPass=clamp(.12+(q-68)*.01,.06,.34);
 const strongPass=clamp(.30+(q-68)*.007,.24,.44);
 const clearPass=Math.max(.22,1-highPass-strongPass);
 return{key:'challengeOutcome',chapter:'100 GOAL CHALLENGE',name:'How Many Do You Score?',prompt:'One spin. Your finishing profile and overall level set the odds. Current clear chance: '+Math.round(pass*100)+'%.',mode:'weights',options:[
  weighted('58 Goals','The pace of the machine overwhelms you.',fail*badFail*100,{},'58',{score:58}),
  weighted('74 Goals','You improve, but the clock wins comfortably.',fail*midFail*100,{},'74',{score:74}),
  weighted('88 Goals','A strong attempt that still falls short.',fail*restFail*100,{},'88',{score:88}),
  weighted('97 Goals','You come agonisingly close.',fail*nearFail*100,{},'97',{score:97}),
  weighted('100 Goals','You clear the line exactly.',pass*clearPass*100,{},'100',{score:100}),
  weighted('108 Goals','You solve the test with time to spare.',pass*strongPass*100,{},'108',{score:108}),
  weighted('120 Goals','The finishing test becomes a demonstration.',pass*highPass*100,{},'120',{score:120})
 ]};
}
function currentWheelStage(){
 if(state.run.mode==='nelSpin')return NEL_STAGE;
 if(state.run.mode==='statSpin')return makeStatStage();
 if(state.run.mode==='trainingSpin')return trainingOutcomeStage();
 if(state.run.mode==='betweenSpin')return betweenGameStage();
 if(state.run.mode==='learnSpin')return learningStage();
 if(state.run.mode==='learningRewardSpin')return learningRewardStage();
 if(state.run.mode==='positionExperimentSpin')return positionExperimentStage();
 if(state.run.mode==='injuryEventSpin')return injuryEventStage();
 if(state.run.mode==='egoEventSpin')return egoEventStage();
 if(state.run.mode==='weaponEventSpin')return weaponEventStage();
 if(state.run.mode==='contributionSpin')return contributionStage();
 if(state.run.mode==='breakthroughSpin')return breakthroughStage();
 if(state.run.mode==='duelSpin')return duelStage();
 if(state.run.mode==='criticalSpin')return criticalStage();
 if(state.run.mode==='challengeSpin')return challengeStage();
 if(state.run.mode==='survivalSpin')return secondSelectionSurvivalStage();
 if(state.run.mode==='selectionSpin')return selectionStage();
 if(state.run.mode==='sceneSpin')return sceneStage();
 return BUILD_STAGES[state.run.buildIndex];
}
function layoutFor(stage){
 const opts=stage.options;
 if(stage.mode==='equal'){const sh=1/opts.length;return opts.map((o,i)=>({opt:o,start:i*sh*360,end:(i+1)*sh*360,mid:(i+.5)*sh*360,share:sh}));}
 if(stage.mode==='weights'){const total=opts.reduce((s,o)=>s+(o.weight||1),0);let c=0;return opts.map(o=>{const sh=(o.weight||1)/total,st=c*360;c+=sh;return{opt:o,start:st,end:c*360,mid:(st+c*360)/2,share:sh};});}
 const rarityCurve=stage.key==='archetype'?ARCHETYPE_RARITY_CHANCES:(FOUNDATION_RARITY_KEYS.has(stage.key)?FOUNDATION_RARITY_CHANCES:RARITY_CHANCES);
 const present=RARITY_ORDER.filter(r=>opts.some(o=>o.rarity===r)),tierTotal=present.reduce((s,r)=>s+rarityCurve[r],0);let cursor=0,rows=[];
 present.forEach(r=>{const group=opts.filter(o=>o.rarity===r),tier=rarityCurve[r]/tierTotal,each=tier/group.length;group.forEach(o=>{const st=cursor*360;cursor+=each;rows.push({opt:o,start:st,end:cursor*360,mid:(st+cursor*360)/2,share:each});});});
 return rows;
}
function choose(stage){let roll=R(),chosen=layoutFor(stage).slice(-1)[0];for(const row of layoutFor(stage)){roll-=row.share;if(roll<=0){chosen=row;break;}}return chosen;}
function probability(stage,opt){const x=layoutFor(stage).find(r=>r.opt.name===opt.name);return x?x.share*100:0;}
function fmtPct(n){return n<1?n.toFixed(1)+'%':Math.round(n)+'%';}
function polar(cx,cy,r,a){const rad=(a-90)*Math.PI/180;return{x:cx+r*Math.cos(rad),y:cy+r*Math.sin(rad)};}
function annularPath(start,end,inner=73,outer=203){const span=end-start,g=Math.min(.55,span*.06),a=start+g/2,b=end-g/2,o1=polar(260,260,outer,a),o2=polar(260,260,outer,b),i1=polar(260,260,inner,b),i2=polar(260,260,inner,a),lg=b-a>180?1:0;return'M'+o1.x+' '+o1.y+' A'+outer+' '+outer+' 0 '+lg+' 1 '+o2.x+' '+o2.y+' L'+i1.x+' '+i1.y+' A'+inner+' '+inner+' 0 '+lg+' 0 '+i2.x+' '+i2.y+' Z';}
function sliceColor(opt,i,mode){if(opt.meta?.flowFail)return i%2?'#4b2470':'#5d2c86';if(opt.meta?.flow)return['#12b5d8','#7c5cf0','#19c9b3','#a05cf0'][i%4];if(mode==='equal'||mode==='weights'){const a=['#0d5ba6','#0a73c9','#17518d','#11406e','#23699f','#135b91','#0b4d80','#1c77ad'];return a[i%a.length];}const base={common:['#526175','#65748a'],uncommon:['#287e46','#36975a'],rare:['#17699f','#2286c6'],epic:['#5e3c91','#754bb3'],legendary:['#9f761b','#c29831'],mythic:['#a72d43','#cf3b55']},a=base[opt.rarity]||base.common;return a[i%a.length];}
function shortLabel(o){const r={'Centre Forward':'CF','Second Striker':'SS','Left Wing':'LW','Right Wing':'RW','False Nine':'F9','Attacking Midfielder':'AM','Bastard München':'Bastard','Manshine City':'Manshine','FC Barcha':'Barcha','Paris X Gen':'PXG'};const s=r[o.short]||r[o.name]||o.short||o.name;return s.length>17?s.slice(0,16)+'…':s;}
function wheelLabelText(o,span){
  const compact={
    'Centre Forward':'CF','Second Striker':'SS','Left Wing':'LW','Right Wing':'RW','False Nine':'F9',
    'Attacking Midfielder':'AM','Target Forward':'TARGET','Pressing Forward':'PRESS',
    'Right Foot':'RIGHT','Left Foot':'LEFT','Two-Footed':'BOTH',
    'Bastard München':'BASTARD','Manshine City':'MANSHINE','FC Barcha':'BARCHA','Paris X Gen':'PXG'
  };
  return compact[o.name]||compact[o.short]||shortLabel(o);
}
function wheelLabelLines(label,span){
  const max=span>=70?14:span>=35?11:span>=18?9:7;
  if(label.length<=max)return[label];
  const words=label.split(/\s+/);if(words.length===1)return[label.slice(0,max-1)+'…'];
  let a='',b='';
  for(const w of words){if(((a?a+' ':'')+w).length<=max||!a)a+=(a?' ':'')+w;else b+=(b?' ':'')+w;}
  if(b.length>max)b=b.slice(0,max-1)+'…';
  return[a,b].filter(Boolean).slice(0,2);
}
function wheelLabelSize(span){return span>=100?22:span>=55?18:span>=32?15:span>=20?12:span>=12?9:7;}
function renderWheel(){
 const stage=currentWheelStage(),layout=layoutFor(stage),g=$('#wheelGroup'),labels=$('#wheelLabels');
 $('#stageChapter').textContent=stage.chapter;$('#stageName').textContent=stage.name;$('#stagePrompt').textContent=stage.prompt;
 const mode=state.run.mode;
 if(mode==='statSpin')$('#stageCount').textContent='STAT '+((state.run.statIndex||0)+1)+' / '+ATTRS.length;
 else if(mode==='trainingSpin')$('#stageCount').textContent='TRAINING';
 else if(mode==='betweenSpin')$('#stageCount').textContent='BETWEEN';
 else if(mode==='learnSpin')$('#stageCount').textContent='LEARN';
 else if(mode==='learningRewardSpin')$('#stageCount').textContent='LESSON';
 else if(mode==='positionExperimentSpin')$('#stageCount').textContent='POSITION';
 else if(mode==='injuryEventSpin')$('#stageCount').textContent='INJURY';
 else if(mode==='egoEventSpin')$('#stageCount').textContent='EGO';
 else if(mode==='weaponEventSpin')$('#stageCount').textContent='WEAPON';
 else if(mode==='contributionSpin'){const p=state.run.pendingMatch||{};$('#stageCount').textContent='MOMENT '+((p.spinIndex||0)+1)+' / '+(p.targetSpins||6);}
 else if(mode==='breakthroughSpin')$('#stageCount').textContent='BREAKTHROUGH';
 else if(mode==='challengeSpin')$('#stageCount').textContent='100 GOALS';
 else if(mode==='survivalSpin')$('#stageCount').textContent='SURVIVAL';
 else if(mode==='nelSpin')$('#stageCount').textContent='NEL';
 else $('#stageCount').textContent=(state.run.buildIndex+1)+' / '+BUILD_STAGES.length;
 $('#stageMode').textContent=stage.mode==='equal'?layout.length+' equal outcomes':'Weighted outcomes';
 g.innerHTML='';labels.innerHTML='';
 const selected=state.run.selections[stage.key]?.name;
 const normalized=((wheelRotation%360)+360)%360;

 layout.forEach((row,i)=>{
   const p=document.createElementNS('http://www.w3.org/2000/svg','path');
   p.setAttribute('d',annularPath(row.start,row.end));p.setAttribute('fill',sliceColor(row.opt,i,stage.mode));p.setAttribute('class','wheel-slice'+(row.opt.meta?.flow&&!row.opt.meta?.flowFail?' flow-slice':''));
   if(row.opt.name===selected)p.style.filter='brightness(1.35) saturate(1.25) drop-shadow(0 0 5px #62d7ff)';
   g.appendChild(p);
   const span=row.end-row.start;
   if(span>=4.5){
     const screenAngle=(row.mid+normalized)%360,a=(screenAngle-90)*Math.PI/180,radius=span>=70?148:span>=35?151:span>=18?154:158;
     const x=260+radius*Math.cos(a),y=260+radius*Math.sin(a);
     const badge=document.createElementNS('http://www.w3.org/2000/svg','g');badge.setAttribute('class','wheel-badge');
     const label=(row.opt.meta?.flow&&!row.opt.meta?.flowFail?'◆ ':'')+wheelLabelText(row.opt,span).toUpperCase(),fs=span>=55?18:span>=30?16:span>=18?13:10,boxW=Math.max(48,Math.min(row.opt.meta?.flow?(span>=40?146:118):span>=55?112:94,label.length*(fs*.66)+22)),boxH=fs+18;
     const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');rect.setAttribute('x',x-boxW/2);rect.setAttribute('y',y-boxH/2);rect.setAttribute('width',boxW);rect.setAttribute('height',boxH);rect.setAttribute('rx',Math.min(12,boxH/2));rect.setAttribute('class','wheel-label-badge-bg'+(row.opt.meta?.flow&&!row.opt.meta?.flowFail?' flow-badge':''));badge.appendChild(rect);
     const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',x);t.setAttribute('y',y+.5);t.setAttribute('text-anchor','middle');t.setAttribute('dominant-baseline','middle');t.setAttribute('class','wheel-label overlay-label');t.setAttribute('font-size',fs);t.textContent=label;badge.appendChild(t);labels.appendChild(badge);
   }
 });

 g.style.transformOrigin='260px 260px';g.style.transform='rotate('+wheelRotation+'deg)';
 labels.style.transformOrigin='260px 260px';labels.style.transition='none';labels.style.transform='rotate(0deg)';labels.style.opacity='1';

 const picked=state.run.selections[stage.key];$('#nextBtn').disabled=!picked;$('#spinBtn').disabled=spinning||(wheelLocked(mode)&&!!picked);
 if(mode==='statSpin')$('#nextBtn').textContent=(state.run.statIndex>=ATTRS.length-1?'Enter Blue Lock':'Next Attribute');
 else if(mode==='trainingSpin')$('#nextBtn').textContent='Return to Match Prep';
 else if(mode==='betweenSpin'){
   const kind=picked?.meta?.kind;
   $('#nextBtn').textContent=kind==='training'?'Choose Training Focus':kind==='learn'?'Spin Who You Learn From':kind==='positionExperiment'?'Spin Temporary Position':kind==='injury'?'Spin Injury Severity':kind==='ego'?'Resolve Ego Test':kind==='weapon'?'Explore Weapon Development':'Continue to Match Plan';
 }
 else if(mode==='learnSpin')$('#nextBtn').textContent='Spin Learning Result';
 else if(mode==='learningRewardSpin'||mode==='positionExperimentSpin'||mode==='egoEventSpin'||mode==='weaponEventSpin')$('#nextBtn').textContent='Return to Match Plan';
 else if(mode==='injuryEventSpin')$('#nextBtn').textContent=picked?.meta?.eliminate?'Accept Medical Withdrawal':'Return to Match Plan';
 else if(mode==='contributionSpin'){const p=state.run.pendingMatch||{},last=(p.targetSpins||6)-1;$('#nextBtn').textContent=p.breakthroughPending?'Spin Breakthrough':(p.endedEarly?'Resolve Match':((p.spinIndex||0)<last?'Next Match Moment':'Resolve Match'));}
 else if(mode==='breakthroughSpin')$('#nextBtn').textContent='Return to Match';
 else if(mode==='duelSpin'||mode==='criticalSpin'){const p=state.run.pendingMatch||{};$('#nextBtn').textContent=(p.endedEarly||(p.spinIndex||0)>=(p.targetSpins||6)-1)?'Resolve Match':'Next Match Moment';}
 else if(mode==='challengeSpin')$('#nextBtn').textContent='View Challenge Result';
 else if(mode==='survivalSpin')$('#nextBtn').textContent=(picked?.meta?.survive?'Continue Second Selection':'Accept Elimination');
 else if(mode==='sceneSpin')$('#nextBtn').textContent='Return to Preparation';
 else if(mode==='selectionSpin')$('#nextBtn').textContent=(picked?.meta?.role==='out'?'Accept the Decision':'Continue to the U-20 Match');
 else if(mode==='nelSpin')$('#nextBtn').textContent='Enter Neo Egoist League';
 else $('#nextBtn').textContent=state.run.buildIndex===BUILD_STAGES.length-1?'Roll Starting Stats':'Next Build Stage';
 renderBuildStrip();renderIntentPanel();
}
function renderBuildStrip(){
 const mode=state.run.mode;
 if(mode==='nelSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">NEL Club Selection</span>';return;}
 if(mode==='trainingSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Training Quality</span>';return;}
 if(mode==='betweenSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Between-Game Event</span>';return;}
 if(mode==='learnSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Learn From Player</span>';return;}
 if(mode==='learningRewardSpin'){$('#stageStrip').innerHTML='<span class="stage-pill done">Choose Player</span><span class="stage-pill current">Learning Result</span>';return;}
 if(mode==='positionExperimentSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Temporary Position</span>';return;}
 if(mode==='injuryEventSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Injury Severity</span>';return;}
 if(mode==='egoEventSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Ego Response</span>';return;}
 if(mode==='weaponEventSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Weapon Discovery</span>';return;}
 if(mode==='breakthroughSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">MID-MATCH EVOLUTION</span>';return;}
 if(mode==='contributionSpin'){
  const n=(state.run.pendingMatch?.spinIndex||0)+1;
  const total=state.run.pendingMatch?.targetSpins||6;
  $('#stageStrip').innerHTML=Array.from({length:total},(_,j)=>j+1).map(i=>'<span class="stage-pill '+(i<n?'done ':'')+(i===n?'current':'')+'">Moment '+i+'</span>').join('');return;
 }
 if(mode==='challengeSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">100 Goal Challenge</span>';return;}
 if(mode==='survivalSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Selection Survival</span>';return;}
 if(mode==='sceneSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">Decision Outcome</span>';return;}
 if(mode==='selectionSpin'){$('#stageStrip').innerHTML='<span class="stage-pill current">U-20 Squad Decision</span>';return;}
 if(mode==='statSpin'){
  $('#stageStrip').innerHTML=ATTRS.map(([k,label],i)=>'<span class="stage-pill '+(state.run.selections['stat_'+k]?'done ':'')+(i===state.run.statIndex?'current':'')+'">'+(i+1)+'. '+esc(label)+'</span>').join('');
  return;
 }
 $('#stageStrip').innerHTML=BUILD_STAGES.map((s,i)=>'<button class="stage-pill '+(state.run.selections[s.key]?'done ':'')+(i===state.run.buildIndex?'current':'')+'" data-build="'+i+'" type="button">'+(i+1)+'. '+esc(s.name)+'</button>').join('');
}
function renderSpinResult(){
 const stage=currentWheelStage(),v=state.run.selections[stage.key],mode=state.run.mode;
 if(!v){
  let copy='Spin the current wheel.';
  if(mode==='statSpin')copy='Spin to set this exact starting attribute.';
  else if(mode==='trainingSpin')copy='The training focus is chosen. Spin how well the session actually goes.';
  else if(mode==='betweenSpin')copy='Spin what actually happens between these two fixtures.';
  else if(mode==='learnSpin')copy='Spin which player leaves something behind in your game.';
  else if(mode==='learningRewardSpin')copy='Spin how much of the lesson actually becomes part of your game.';
  else if(mode==='positionExperimentSpin')copy='Spin the role the staff make you play in the next fixture.';
  else if(mode==='injuryEventSpin')copy='Spin how serious the injury actually is.';
  else if(mode==='egoEventSpin')copy='Spin whether pressure breaks, stabilises or evolves your ego.';
  else if(mode==='weaponEventSpin')copy='Spin whether the idea becomes a usable weapon detail.';
  else if(mode==='contributionSpin')copy='Spin the action you actually contribute in this phase of the match.';
  else if(mode==='breakthroughSpin')copy='Pressure has triggered an evolution. Spin what changes inside the match.';
  else if(mode==='challengeSpin')copy='One spin decides your 100 Goal Challenge score.';
  $('#spinResult').innerHTML='<span class="result-eyebrow">'+esc(stage.chapter)+'</span><strong>'+esc(copy)+'</strong><p>'+esc(stage.prompt)+'</p>';return;
 }
 let extra='';
 if(v.meta?.bonusText)extra='<p><strong>Bonus:</strong> '+esc(v.meta.bonusText)+'</p>';
 if(mode==='statSpin')extra='<p>This is your raw starting '+esc(stage.name.replace(' Rating','').toLowerCase())+' before archetype, height, physique and weapon bonuses.</p>';
 if(mode==='trainingSpin')extra='<p>The quality result is applied to the training focus you chose.</p>';
 if(mode==='betweenSpin')extra='<p>This event determines what kind of preparation, setback or opportunity you get before the fixture.</p>';
 if(mode==='contributionSpin')extra='<p>This action is now locked into the match. This match has '+(state.run.pendingMatch?.targetSpins||6)+' contribution spins in total.</p>';
 if(mode==='challengeSpin')extra='<p>'+((v.meta?.score||0)>=100?'This clears the gate.':'Below 100 means elimination if you continue.')+'</p>';
 const rare=stage.mode==='rarity'?'<span class="result-rarity r-'+v.rarity+'">'+RARITY_LABELS[v.rarity]+' · '+fmtPct(probability(stage,v))+'</span>':'<span class="result-rarity r-rare">'+fmtPct(probability(stage,v))+'</span>';
 $('#spinResult').innerHTML='<span class="result-eyebrow">'+esc(stage.chapter)+'</span><strong>'+esc(v.name)+'</strong><p>'+esc(v.desc)+'</p>'+extra+rare;
}

function setupDerived(){
 const effects={};ATTR_KEYS.forEach(k=>effects[k]=0);
 Object.values(state.run.selections).forEach(v=>{if(!v||!v.effects)return;Object.entries(v.effects).forEach(([k,n])=>{if(k in effects)effects[k]+=n;});});
 return effects;
}
function potentialMeta(){return state.run.selections.potential?.meta||{growth:1,ceiling:87};}
function potentialCeiling(){return clamp((potentialMeta().ceiling||87)+(state.run.potentialBonus||0),80,105);}
function raisePotential(amount=1){
 state.run.potentialBonus=clamp((state.run.potentialBonus||0)+amount,0,10);
 return potentialCeiling();
}
function currentStats(){
 const setup=setupDerived(),stats={},ceil=potentialCeiling();
 ATTR_KEYS.forEach(k=>{
  const starting=(state.run.baseStats[k]||50)+(setup[k]||0);
  const cap=Math.max(starting,ceil,k==='ego'?Math.max(99,ceil):ceil);
  stats[k]=clamp(Math.round(starting+(state.run.development[k]||0)),20,cap);
 });
 return stats;
}
function overall(stats=currentStats()){
 const pos=activePositionName(),w=POSITION_WEIGHTS[pos]||POSITION_WEIGHTS['Centre Forward'];let num=0,den=0;
 ATTR_KEYS.forEach(k=>{const wt=w[k]||.35;num+=stats[k]*wt;den+=wt;});return Math.round(num/den);
}
function addChange(key,n){state.run.lastChanges[key]=(state.run.lastChanges[key]||0)+n;}
function changeStat(key,amount){
 const p=potentialMeta(),stats=currentStats(),ceil=potentialCeiling();if(!ATTR_KEYS.includes(key))return 0;
 const setup=setupDerived(),starting=(state.run.baseStats[key]||50)+(setup[key]||0),cap=Math.max(starting,ceil,key==='ego'?99:ceil);
 let n=amount;
 if(n>0){
  n=n*(p.growth||1);
  // Professionals are largely formed: all positive development tapers with age (applied once, here).
  const age=state.run.career?.pro?.age;
  if(age!=null){const f=age<=20?.55:age<=23?.4:age<=26?.25:age<=29?.12:.05;n*=f;n=Math.floor(n)+(R()<n-Math.floor(n)?1:0);if(n<=0)return 0;}
  else n=Math.max(1,Math.round(n));
  n=Math.min(n,Math.max(0,cap-stats[key]));
 }
 else n=Math.max(n,20-stats[key]);
 state.run.development[key]=(state.run.development[key]||0)+n;if(n)addChange(key,n);return n;
}

function firstSelectionFixtures(team){
 const order=team==='Team Z'?['Team X','Team Y','Team W','Team V']:Object.keys(TEAM_DATA).filter(x=>x!==team);
 return order.map((opp,i)=>({id:'fs'+i,stage:'First Selection',type:'match',team,opponent:opp,stars:TEAM_DATA[opp].stars,strength:TEAM_DATA[opp].strength,teamStrength:TEAM_DATA[team].strength,venue:'Blue Lock Stratum Match '+(i+1),importance:1}));
}
function preNelFixtures(team){
 return [
  ...firstSelectionFixtures(team),
  {id:'goal100',stage:'Second Selection',type:'challenge',team:'Individual Trial',opponent:'Blue Lock Man — 100 Goal Challenge',stars:['Blue Lock Man'],strength:72,teamStrength:overall(),venue:'Second Selection Gate',importance:1.2},
  {id:'2v2',stage:'Second Selection',type:'match',team:'Your 2-Man Side',opponent:'Barou & Naruhaya',stars:['Shoei Barou','Asahi Naruhaya'],strength:75,teamStrength:70,venue:'Second Selection 2v2',importance:1.2},
  {id:'3v3',stage:'Second Selection',type:'match',team:'Your 3-Man Side',opponent:'Rin / Aryu / Tokimitsu',stars:['Rin Itoshi','Jyubei Aryu','Aoshi Tokimitsu'],strength:84,teamStrength:77,venue:'Second Selection 3v3',importance:1.35},
  {id:'4v4',stage:'Second Selection',type:'match',team:'Your 4-Man Side',opponent:'Elite 4-Man Selection',stars:['Yoichi Isagi','Seishiro Nagi','Shoei Barou','Hyoma Chigiri'],strength:86,teamStrength:82,venue:'Second Selection 4v4',importance:1.4},
  {id:'world5',stage:'Second Selection',type:'match',team:'Cleared Selection Five',opponent:'World Five',stars:['Julian Loki','Leonardo Luna','Adam Blake','Pablo Cavasoz','Dada Silva'],strength:98,teamStrength:84,venue:'World Five Exhibition',importance:1.55},
  {id:'thirdA',stage:'Third Selection',type:'match',team:'Blue Lock Trial Side',opponent:'Team A Core',stars:['Rin Itoshi','Ryusei Shidou'],strength:89,teamStrength:86,venue:'Third Selection Trial 1',importance:1.45},
  {id:'thirdB',stage:'Third Selection',type:'match',team:'Blue Lock Trial Side',opponent:'Team B/C Core',stars:['Tabito Karasu','Eita Otoya','Seishiro Nagi','Kenyu Yukimiya'],strength:87,teamStrength:86,venue:'Third Selection Trial 2',importance:1.45},
  {id:'u20',stage:'U-20 Match',type:'match',team:'Blue Lock XI',opponent:'Japan U-20',stars:['Sae Itoshi','Oliver Aiku','Shuto Sendou','Miroku Darai','Teppei Neru','Kazuma Niou'],strength:92,teamStrength:90,venue:'Japan U-20 Match',importance:1.8}
 ];
}
function nelFixtures(club){
 const opps=Object.keys(NEL_DATA).filter(x=>x!==club),order=[...opps,...opps.slice().reverse()];
 return order.map((opp,i)=>({id:'nel'+i,stage:'Neo Egoist League',type:'match',team:club,opponent:opp,stars:NEL_DATA[opp].stars,strength:NEL_DATA[opp].strength,teamStrength:NEL_DATA[club].strength,venue:'NEL Matchday '+(i+1)+(i===order.length-1?' — Final Auction':''),importance:i<4?1.55:1.75}));
}
function postNelFixtures(club){
 const clubStrength=Math.max(NEL_DATA[club]?.strength||90,overall());
 return[
  {id:'pro1',stage:'Professional League',type:'match',team:club,opponent:'Rhein Adler',stars:['Michael Kaiser'],strength:93,teamStrength:clubStrength,venue:'Professional League — Opening Day',importance:1.5},
  {id:'pro2',stage:'Professional League',type:'match',team:club,opponent:'Royale Madrid',stars:['Sae Itoshi','Leonardo Luna'],strength:96,teamStrength:clubStrength,venue:'Professional League — European Showcase',importance:1.65},
  {id:'pro3',stage:'Professional League',type:'match',team:club,opponent:'Berserk Dortmund',stars:['Ryusei Shidou'],strength:94,teamStrength:clubStrength,venue:'Professional League — Derby Night',importance:1.6},
  {id:'pro4',stage:'Professional League',type:'match',team:club,opponent:'London Red',stars:['Adam Blake'],strength:95,teamStrength:clubStrength,venue:'Professional League — Title Run-In',importance:1.7,final:true,competition:'Professional League'},
  {id:'ccqf',stage:'Champions Cup',type:'match',competition:'Champions Cup',knockout:true,team:club,opponent:'Torino Ubers',stars:['Don Lorenzo','Oliver Aiku'],strength:97,teamStrength:clubStrength,venue:'Champions Cup Quarter-Final',importance:1.8},
  {id:'ccsf',stage:'Champions Cup',type:'match',competition:'Champions Cup',knockout:true,team:club,opponent:'Paris X Gen Elite',stars:['Julian Loki','Rin Itoshi'],strength:101,teamStrength:clubStrength,venue:'Champions Cup Semi-Final',importance:1.9},
  {id:'ccf',stage:'Champions Cup',type:'match',competition:'Champions Cup',knockout:true,team:club,opponent:'World Select XI',stars:['Julian Loki','Leonardo Luna','Michael Kaiser'],strength:104,teamStrength:clubStrength,venue:'Champions Cup Final',importance:2.0,final:true,},
  {id:'u20wc1',stage:'U-20 World Cup',type:'match',team:'Japan U-20',opponent:'Germany U-20',stars:['Michael Kaiser'],strength:96,teamStrength:95,venue:'U-20 World Cup Group Stage',importance:1.75},
  {id:'u20wc2',stage:'U-20 World Cup',type:'match',team:'Japan U-20',opponent:'England U-20',stars:['Adam Blake'],strength:95,teamStrength:95,venue:'U-20 World Cup Group Stage',importance:1.75},
  {id:'u20wcqf',stage:'U-20 World Cup',type:'match',competition:'U-20 World Cup',knockout:true,team:'Japan U-20',opponent:'Argentina U-20',stars:['Pablo Cavasoz'],strength:99,teamStrength:95,venue:'U-20 World Cup Quarter-Final',importance:1.9},
  {id:'u20wcsf',stage:'U-20 World Cup',type:'match',competition:'U-20 World Cup',knockout:true,team:'Japan U-20',opponent:'France U-20',stars:['Julian Loki'],strength:101,teamStrength:95,venue:'U-20 World Cup Semi-Final',importance:2.0},
  {id:'u20wcf',stage:'U-20 World Cup',type:'match',competition:'U-20 World Cup',knockout:true,team:'Japan U-20',opponent:'Spain U-20',stars:['Leonardo Luna'],strength:102,teamStrength:95,venue:'U-20 World Cup Final',importance:2.1,final:true,},
  {id:'elite1',stage:'Elite Club Season',type:'match',team:club,opponent:'Royale Madrid',stars:['Sae Itoshi','Leonardo Luna'],strength:100,teamStrength:Math.max(clubStrength,96),venue:'Elite Club Season — Matchday 1',importance:1.75},
  {id:'elite2',stage:'Elite Club Season',type:'match',team:club,opponent:'Paris X Gen Elite',stars:['Julian Loki','Rin Itoshi','Ryusei Shidou'],strength:101,teamStrength:Math.max(clubStrength,96),venue:'Elite Club Season — Matchday 2',importance:1.8},
  {id:'elite3',stage:'Elite Club Season',type:'match',team:club,opponent:'World Select XI',stars:['Michael Kaiser','Don Lorenzo','Julian Loki'],strength:102,teamStrength:Math.max(clubStrength,96),venue:'Elite Club Season — Championship Match',importance:1.95,final:true,competition:'Elite Club Season'},
  {id:'wc1',stage:'Senior World Cup',type:'match',team:'Japan',opponent:'Germany',stars:['Michael Kaiser'],strength:101,teamStrength:98,venue:'Senior World Cup Group Stage',importance:1.9},
  {id:'wc2',stage:'Senior World Cup',type:'match',team:'Japan',opponent:'Brazil',stars:['Dada Silva'],strength:102,teamStrength:98,venue:'Senior World Cup Group Stage',importance:1.95},
  {id:'wcqf',stage:'Senior World Cup',type:'match',competition:'Senior World Cup',knockout:true,team:'Japan',opponent:'Spain',stars:['Leonardo Luna'],strength:105,teamStrength:98,venue:'Senior World Cup Quarter-Final',importance:2.0},
  {id:'wcsf',stage:'Senior World Cup',type:'match',competition:'Senior World Cup',knockout:true,team:'Japan',opponent:'France',stars:['Julian Loki'],strength:107,teamStrength:98,venue:'Senior World Cup Semi-Final',importance:2.1},
  {id:'wcf',stage:'Senior World Cup',type:'match',competition:'Senior World Cup',knockout:true,team:'Japan',opponent:'World Champions',stars:['Julian Loki','Leonardo Luna','Adam Blake'],strength:108,teamStrength:98,venue:'Senior World Cup Final',importance:2.2,final:true,}
 ];
}

function beginStatRolls(){
 state.run.mode='statSpin';state.run.statIndex=0;wheelRotation=0;
 ATTR_KEYS.forEach(k=>delete state.run.selections['stat_'+k]);
 save();renderAll();toast('Now roll every starting attribute.');
}
function startCareer(){
 const team=state.run.selections.firstTeam?.name||'Team Z';
 state.run.mode='career';
 state.run.career={fixtureIndex:0,fixtures:preNelFixtures(team),prepared:false,betweenDone:false,betweenEvent:null,trainingAvailable:false,prepPhase:'event',trainingKey:null,trainingResult:null,planKey:'balanced',history:[],recentRatings:[],log:['Entered Blue Lock with '+team+'.'],report:null,totals:{apps:0,goals:0,assists:0,shots:0,keyPasses:0,dribbles:0,tackles:0,interceptions:0,blocks:0,clearances:0,recoveries:0,aerialDuels:0,yellowCards:0,redCards:0,setPieceGoals:0,ratingTotal:0,nelApps:0,nelGoals:0,nelAssists:0,nelDefActions:0,nelRatingTotal:0},firstSelectionPoints:0,thirdSelection:{apps:0,ratingTotal:0,goals:0,assists:0,defActions:0},bid:0,bidHistory:[],rival:null,postNelStarted:false,proClub:null,trophies:[],complete:false,eliminated:false,finalStatus:null,finalReason:null};
 ensureWorld();
 state.run.energy=100;state.run.potentialBonus=state.run.potentialBonus||0;state.run.learnedWeapons=state.run.learnedWeapons||[];state.run.confidence=55;state.run.form=0;state.run.fitness=100;state.run.injury=null;state.run.lastChanges={};
 save();renderAll();toast('Blue Lock career started.');
}
function currentFixture(){return state.run.career?.fixtures[state.run.career.fixtureIndex]||null;}
function careerLog(msg){const c=state.run.career;if(!c)return;c.log.unshift(msg);c.log=c.log.slice(0,20);}

const PREP_PHASE={EVENT:'event',TRAINING:'training',FOLLOWUP:'followup',READY:'ready'};
function setPrepPhase(c,phase){
 if(!c)return;
 c.prepPhase=phase;
 c.prepared=phase===PREP_PHASE.READY;
 c.trainingAvailable=phase===PREP_PHASE.TRAINING;
 c.betweenDone=phase===PREP_PHASE.READY;
}
function completePrepEvent(c){
 if(!c)return;
 setPrepPhase(c,PREP_PHASE.READY);
 state.run.pendingBetweenFollowup=null;
}
function prepFollowupMode(kind){
 return({learn:'learnSpin',positionExperiment:'positionExperimentSpin',injury:'injuryEventSpin',ego:'egoEventSpin',weapon:'weaponEventSpin'})[kind]||null;
}
function setPrepResolution(c,eventName,outcomeName,detail=''){
 if(!c)return;
 c.prepResolution={
  event:eventName||c.betweenEvent||state.run.selections.betweenGame?.name||'Between-game event',
  outcome:outcomeName||'Resolved',
  detail:detail||''
 };
}
function repairPrepResolution(c){
 if(!c||c.prepResolution)return;
 const event=c.betweenEvent||state.run.selections.betweenGame?.name;
 if(!event)return;
 const sel=state.run.selections;
 if(c.trainingResult){
  const action=TRAINING_ACTIONS.find(x=>x.key===c.trainingKey);
  setPrepResolution(c,event,(action?.name||'Training')+' → '+c.trainingResult);
  return;
 }
 if(sel.learningPlayer){setPrepResolution(c,event,sel.learningPlayer.name,sel.learningPlayer.desc||'');return;}
 if(sel.positionExperiment){setPrepResolution(c,event,sel.positionExperiment.name,'Temporary position for the next fixture.');return;}
 if(sel.injuryEvent){setPrepResolution(c,event,sel.injuryEvent.name,sel.injuryEvent.desc||'');return;}
 if(sel.egoEvent){setPrepResolution(c,event,sel.egoEvent.name,sel.egoEvent.desc||'');return;}
 if(sel.weaponEvent){setPrepResolution(c,event,sel.weaponEvent.name,sel.weaponEvent.desc||'');return;}
 const primary=sel.betweenGame;
 if(primary?.meta?.kind==='direct')setPrepResolution(c,event,'Resolved',primary.desc||'');
}
function repairPrepState(){
 const c=state.run.career;if(!c||c.complete||c.report)return;
 c.recentRatings=c.recentRatings||[];
 repairPrepResolution(c);
 // Recover old v12/v11 combinations into one deterministic phase.
 if(!c.prepPhase){
  if(c.prepared||c.betweenDone)c.prepPhase=PREP_PHASE.READY;
  else if(c.trainingAvailable)c.prepPhase=PREP_PHASE.TRAINING;
  else if(state.run.pendingBetweenFollowup)c.prepPhase=PREP_PHASE.FOLLOWUP;
  else c.prepPhase=PREP_PHASE.EVENT;
 }
 // A resolved follow-up must always be able to return to the match.
 const followModes=['learnSpin','learningRewardSpin','positionExperimentSpin','egoEventSpin','weaponEventSpin','injuryEventSpin'];
 if(followModes.includes(state.run.mode)){
  const stage=currentWheelStage();
  if(stage&&state.run.selections[stage.key]){
   if(state.run.mode!=='injuryEventSpin'||!state.run.pendingInjuryElimination)completePrepEvent(c);
  }
 }
 // If an old save is sitting in career with a finished event, repair it to READY.
 if(state.run.mode==='career'&&c.betweenEvent&&!c.trainingAvailable&&!state.run.pendingBetweenFollowup&&c.prepPhase!==PREP_PHASE.READY){
  completePrepEvent(c);
 }
 setPrepPhase(c,c.prepPhase);
 if(c.prepPhase===PREP_PHASE.EVENT&&!c.sceneChecked&&worldOf())maybeScene();
}
function resetMatchPreparation(c){
 if(!c)return;
 c.betweenEvent=null;c.trainingKey=null;c.trainingResult=null;c.prepResolution=null;c.tempMatchBonus=null;c.planKey='balanced';c.report=null;c.temporaryPosition=null;
 if(c.personalPrep?.key?.startsWith('scout:')&&c.adaptBonus)delete c.adaptBonus[c.personalPrep.actor];
 c.sceneChecked=false;c.forceDuel=null;c.lastScene=null;c.personalPrep=null;c.personalChallenge=null;if(c.pendingDecision?.type==='scene')c.pendingDecision=null;
 state.run.pendingBetweenFollowup=null;
 setPrepPhase(c,PREP_PHASE.EVENT);
 if(c.pro)proCatchUp();
}
function startBetweenEvent(){
 const c=state.run.career;if(!c||c.report)return;
 repairPrepState();
 if(c.prepPhase!==PREP_PHASE.EVENT||c.pendingDecision)return;
 delete state.run.selections.betweenGame;
 state.run.mode='betweenSpin';wheelRotation=0;save();renderAll();clickSound();
}
function applyDirectBetween(meta={}){
 state.run.lastChanges={};
 Object.entries(meta.stats||{}).forEach(([k,v])=>changeStat(k,v));
 if(meta.fitness)state.run.fitness=clamp(state.run.fitness+meta.fitness,20,100);
 if(meta.confidence)state.run.confidence=clamp(state.run.confidence+meta.confidence,0,100);
 if(meta.form)state.run.form=clamp(state.run.form+meta.form,-3,3);
 if(meta.potential)raisePotential(meta.potential);
 if(meta.tempMatch){
  const c=state.run.career;c.tempMatchBonus=c.tempMatchBonus||{};
  Object.entries(meta.tempMatch).forEach(([k,v])=>c.tempMatchBonus[k]=(c.tempMatchBonus[k]||0)+v);
 }
}
function resolveBetweenGameOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 c.betweenEvent=outcome.name;
 c.prepResolution={event:outcome.name,outcome:null,detail:outcome.desc||''};
 const meta=outcome.meta||{};
 if(meta.kind==='direct'){
  if(outcome.name==='Overtraining'&&state.run.selections.egoStyle?.name==='Masochist'){
   state.run.lastChanges={};
   changeStat('stamina',3);changeStat('physical',3);changeStat('ego',2);
   state.run.fitness=clamp(state.run.fitness-4,20,100);
   state.run.confidence=clamp(state.run.confidence+5,0,100);
   setPrepResolution(c,outcome.name,'Pain Becomes Fuel','Your Masochist ego converts excessive training load into permanent growth.');
   completePrepEvent(c);careerLog('Masochist interaction: overtraining becomes a development spike.');
  }else{
   applyDirectBetween(meta);setPrepResolution(c,outcome.name,'Resolved',outcome.desc||'');completePrepEvent(c);careerLog('Between games: '+outcome.name+'.');
  }
 }else if(meta.kind==='training'){
  setPrepPhase(c,PREP_PHASE.TRAINING);careerLog('Between games: a focused training block opens.');
 }else{
  state.run.pendingBetweenFollowup=meta.kind;
  setPrepPhase(c,PREP_PHASE.FOLLOWUP);
  careerLog('Between games: '+outcome.name+'.');
 }
}
function resolvePositionExperiment(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 c.temporaryPosition=outcome.meta?.positionName||outcome.name;
 state.run.lastChanges={};
 const role=c.temporaryPosition;
 const gains={
  'Centre Forward':{finishing:1,offBall:1},'Second Striker':{vision:1,offBall:1},'Left Wing':{dribbling:1,acceleration:1},'Right Wing':{dribbling:1,acceleration:1},
  'False Nine':{vision:1,control:1},'Attacking Midfielder':{passing:1,vision:1},'Target Forward':{physical:1,control:1},'Pressing Forward':{stamina:1,defense:1},
  'Central Midfielder':{passing:1,stamina:1},'Defensive Midfielder':{defense:1,vision:1},'Left Back':{defense:1,stamina:1},'Right Back':{defense:1,stamina:1},
  'Left Wing-Back':{stamina:1,speed:1},'Right Wing-Back':{stamina:1,speed:1},'Centre Back':{defense:1,physical:1},'Ball-Playing Centre Back':{defense:1,passing:1},
  'Stopper':{defense:1,physical:1},'Sweeper':{defense:1,vision:1}
 }[role]||{vision:1};
 const flexible=['Adaptive Generalist','Utility Egoist'].includes(state.run.selections.archetype?.name);Object.entries(gains).forEach(([k,v])=>changeStat(k,flexible?v*2:v));
 state.run.confidence=clamp(state.run.confidence+1,0,100);
 setPrepResolution(c,c.betweenEvent,outcome.name,'Temporary position for the next fixture.');
 completePrepEvent(c);
 careerLog('Position experiment: trialled at '+role+' for the next fixture.');
}
function resolveLearningOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 state.run.pendingLearningPlayer=outcome;
 careerLog('Learning opportunity: '+outcome.name+' becomes your model.');
}
function resolveInjuryEventOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 const m=outcome.meta||{};state.run.fitness=clamp(state.run.fitness+(m.fitness||0),20,100);state.run.confidence=clamp(state.run.confidence+(m.confidence||0),0,100);
 if(m.eliminate){state.run.pendingInjuryElimination=outcome.name;careerLog('Training injury: medical withdrawal is being considered.');return;}
 if(m.severity)registerInjury(m.severity,'training');
 setPrepResolution(c,c.betweenEvent,outcome.name,outcome.desc||'');completePrepEvent(c);careerLog('Training injury outcome: '+outcome.name+'.');
}
function resolveEgoEventOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 applyDirectBetween(outcome.meta||{});setPrepResolution(c,c.betweenEvent,outcome.name,outcome.desc||'');completePrepEvent(c);careerLog('Ego event: '+outcome.name+'.');
}
function resolveWeaponEventOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 applyDirectBetween(outcome.meta||{});setPrepResolution(c,c.betweenEvent,outcome.name,outcome.desc||'');completePrepEvent(c);careerLog('Weapon development: '+outcome.name+'.');
}
function registerInjury(sevKey,source){
 const c=state.run.career,fx=c?.fxNo||0,inj=EW.injuries.makeInjury(sevKey,source,source==='match'?fx:fx-1),sev=EW.injuries.SEVERITY[sevKey];
 state.run.injuryLog=state.run.injuryLog||[];
 state.run.injuryLog.push({fx,severity:sevKey,source,matchEnding:!!sev?.matchEnding&&source==='match'});
 state.run.injuryLog=state.run.injuryLog.slice(-40);
 // Never stack: a new injury only replaces the current one if it is worse.
 const cur=state.run.injury,score=x=>x?((x.out||0)*3+(x.limited||0)+(x.penalty||0)/10):0;
 if(!cur||score(inj)>score(cur))state.run.injury=inj;
 if(sev?.matchEnding)state.run.fitness=clamp(state.run.fitness-(sev.out?10:5),EW.injuries.FITNESS_FLOOR,100);
 careerLog('Injury ('+source+'): '+inj.name+(inj.out?' — out for '+inj.out+' fixture'+(inj.out===1?'':'s'):' — limited next fixture')+'.');
 if(c)c.milestoneQueue=(c.milestoneQueue||[]);
 return inj;
}
function betweenFixtureRecovery(mode){
 const c=state.run.career,completed=c?.fxNo||0;if(c)c.fxNo=completed+1;
 if(state.run.injury&&(state.run.injury.since??-1)<completed){const t=EW.injuries.tick(EW.injuries.normalize(state.run.injury),mode);state.run.injury=t.injury;if(t.healed)careerLog('You are fully fit again.');}
 const stamina=currentStats().stamina||60;
 state.run.fitness=clamp(state.run.fitness+EW.injuries.recoveryBetweenFixtures(state.run.fitness,stamina),EW.injuries.FITNESS_FLOOR,100);
}
// ===== MATCH CONTEXT ENGINE: tags, objectives, live score, momentum, Flow, duels =====
const OUTCOME_TAGS={
 'Straight Red Card':['card','neg'],'Second Yellow':['card','neg'],'Yellow Card':['card','neg'],'Tactical Foul':['card','def'],
 'Major Error':['error','neg'],'Own Goal':['error','neg','def'],'Lose Important Duel':['duel','neg'],'Waste Big Chance':['finish','neg'],'Quiet Phase':['quiet'],
 'Shot on Target':['finish','shot'],'Goal':['finish','goal'],'Brace Moment':['finish','goal','star'],'Corner Header Won':['aerial','shot'],'Header Goal From Corner':['aerial','goal'],
 'Aerial Duel Won':['aerial','def'],'Assist':['pass','create','star'],'Key Pass':['pass','create'],'Cross Creates Chance':['pass','create','wide'],'Switch of Play':['pass','vision'],
 'Successful Take-On':['dribble','carry'],'Progressive Carry':['dribble','carry','create'],'Foul Won':['dribble','control'],'Tackle Won':['def','duel'],'Interception':['def','read'],
 'Shot Block':['def','block'],'Goal-Line Clearance':['def','block','star'],'Dominant Clearance':['def','aerial'],'Ball Recovery':['def','read'],'Press Forces Error':['def','press'],
 'Last-Man Stop':['def','duel','star'],'Turnover to Chance':['def','read','create'],'Picks Up a Knock':['injury'],'Forced Off Injured':['injury'],'Combination Play':['pass','create','combo']
};
const OBJECTIVES=[
 {key:'balanced',name:'Play Your Game',desc:'No special intention. Read the match and react.',roles:'all',mods:{}},
 {key:'goals',name:'Hunt Goals',desc:'Attack scoring chances aggressively. Fewer creative and defensive actions; misses hurt more.',roles:'att mid',mods:{finish:1.3,goal:1.1,create:.85,def:.85},neg:{finish:1.15}},
 {key:'create',name:'Create Chances',desc:'Prioritise the final pass and progression over your own shot.',roles:'all',mods:{create:1.32,pass:1.15,finish:.8}},
 {key:'defend',name:'Defensive Dominance',desc:'Win every duel and own your zone. Little attacking output; more cards.',roles:'mid def att',mods:{def:1.35,finish:.75,create:.9},neg:{card:1.15}},
 {key:'rival',name:'Target the Star',desc:'Seek out their most dangerous player. Far more likely to trigger a direct duel; tempers rise.',roles:'all',mods:{star:1.1},neg:{card:1.15},duel:2.4,requiresStar:true},
 {key:'weapon',name:'Develop Your Weapon',desc:'Force situations that use your primary weapon. Mastery grows much faster; some phases are wasted experimenting.',roles:'all',weapon:1.15,xp:1.8,neg:{error:1.1},quiet:1.2},
 {key:'team',name:'Play for the Result',desc:'Sacrifice personal glory for the team: more combinations and team goals, fewer selfish shots.',roles:'all',mods:{create:1.15,finish:.9},mate:1.15,result:1.6},
 {key:'showcase',name:'Individual Showcase',desc:'Play for a statement performance. Higher highs, lower lows.',roles:'att mid def',mods:{star:1.3},neg:{all:1.25},quiet:.8}
];
function roleGroup(){return isDefensiveRole()?'def':isMidfieldRole()?'mid':'att';}
function objectiveOptions(fixture=currentFixture()){
 const g=roleGroup(),hasStar=!!duelCandidate(fixture);
 return OBJECTIVES.filter(o=>(o.roles==='all'||o.roles.split(' ').includes(g))&&(!o.requiresStar||hasStar)).map(o=>{
  if(g==='def'&&o.key==='create')return Object.assign({},o,{name:'Build From the Back',desc:'Turn defensive security into progression: line-breaking passes and carries.'});
  if(g==='def'&&o.key==='rival')return Object.assign({},o,{name:'Mark Their Star',desc:'Take their most dangerous attacker personally. A direct duel becomes much more likely.'});
  return o;
 });
}
function currentObjective(){const c=state.run.career;return OBJECTIVES.find(o=>o.key===c?.objectiveKey)||OBJECTIVES[0];}
function chooseObjective(key){const c=state.run.career;if(!c||c.report)return;if(!objectiveOptions().some(o=>o.key===key))return;c.objectiveKey=key;save();renderCareer();clickSound();}
function weaponsState(){return state.run.selections.primaryWeapon?EW.weapons.ensure(state.run,state.run.selections):null;}
function momentMinute(p,i){const start=p.startMinute||0,base=p.baseSpins||p.targetSpins||6,n=Math.max(1,base);if(p.baseSpins&&(i||0)>=p.baseSpins)return 90+((i||0)-p.baseSpins+1)*2;return Math.round(start+((i||0)+.5)*(90-start)/n);}
function matchBaseLambdas(fixture){
 const s=effectiveStats(),prof=positionProfile(),bonus=gameplayBonuses().match||{},temp=state.run.career?.tempMatchBonus||{};
 // In professional football your own goals/assists are counted explicitly; your rating only nudges the
 // team relative to an 80-rated baseline (avoids double counting a superstar).
 const ownStrength=fixture.pro?fixture.teamStrength+(overall()-80)*.12+state.run.form*1.2:fixture.teamStrength+overall()*.14+state.run.form*1.4;
 // Both sides' scoring depends on the matchup, not on absolute strength.
 const mate=clamp(1.0+(ownStrength-fixture.strength)/16+((s.passing+s.vision)/2-65)/200+(bonus.mateGoals||0)+(temp.mateGoals||0),.15,3)*.82;
 const help=((s.defense+s.reactions+s.stamina)/3)*prof.defense;
 const opp=clamp(1.05+(fixture.strength-fixture.teamStrength)/16-help/500-(bonus.oppDefense||0)-(temp.oppDefense||0),.12,3.8);
 return{mate,opp,ownStrength};
}
function duelCandidate(fixture){
 const w=worldOf();if(!w||!fixture?.cast)return null;
 const ids=(fixture.cast.opp||[]).filter(id=>w.players[id]&&id!=='me');if(!ids.length)return null;
 const rel=id=>(typeof relationFor==='function'?relationFor(id,true):null);
 const def=isDefensiveRole();
 const score=id=>{const q=w.players[id],r=rel(id);let v=(q.named?(q.tier===1?30:15):0)+q.ovr*.4;if(r)v+=r.rivalry*.6+r.respect*.1;const attacker=['CF','WG','AM'].includes(q.pos);if(def===attacker)v+=12;return v;};
 const best=ids.slice().sort((a,b)=>score(b)-score(a))[0];
 const q=w.players[best];return(q.named||(rel(best)?.rivalry||0)>=30)?best:null;
}
function scheduleDuel(p,fixture){
 const c=state.run.career,forced=c?.forceDuel&&fixture?.cast?.opp?.includes(c.forceDuel)?c.forceDuel:null;
 if(forced){const n=p.targetSpins||6;return{oppId:forced,at:clamp(int(2,n-2),1,n-1),approach:null,done:false,forced:true};}
 const id=duelCandidate(fixture);if(!id)return null;
 const r=typeof relationFor==='function'?relationFor(id,true):null,obj=currentObjective();
 const am=arcMods(fixture);let chance=.15+(r?r.rivalry/300:0)+((fixture.importance||1)>=1.6?.06:0)+(am?.duel?.[id]||0);
 if(fixture.pro)chance*=.75; // professional calendars are long: keep confrontations special
 chance*=obj.duel||1;chance=clamp(chance,0,.75);
 if(R()>=chance)return null;
 const n=p.targetSpins||6;return{oppId:id,at:clamp(int(1,n-2),1,n-1),approach:null,done:false};
}
function flowChance(p,fixture){
 if(p.ctx.flow||p.ctx.flowed||p.endedEarly)return 0;
 const s=currentStats(),gap=(fixture.strength||70)-overall(s),ego=state.run.selections.egoStyle?.name||'';
 const chal=Math.exp(-Math.pow((gap-4)/8,2))*1.6+.4;
 const egoMult=['Adaptation Addict','Puzzle Solver','Transcendent Ego','Limit Breaker','Challenger','World Devourer','Pressure Sovereign','Singularity','Freedom Seeker','Evolution Addict'].includes(ego)?1.8:1;
 const imp=Math.min(1.6,fixture.importance||1),conf=Math.pow(Math.max(20,state.run.confidence)/60,1.1);
 const W=weaponsState(),mastery=1+.08*(W?.primary?.level||0);
 const duelRel=p.duel&&typeof relationFor==='function'?relationFor(p.duel.oppId,true):null,rival=1+(duelRel?duelRel.rivalry/100:0);
 const form=1+Math.max(0,state.run.form)*.12,mom=1+Math.max(0,p.ctx.mom)*.1;
 return clamp(.00138*chal*egoMult*imp*conf*mastery*rival*form*mom,0,.026);
}
function applyMatchModifiers(opts,p,fixture){
 const ctx=p.ctx||{tg:0,og:0,mom:0},idx=p.spinIndex||0,minute=momentMinute(p,idx),diff=ctx.tg-ctx.og,late=minute>=65,imp=fixture?.importance||1;
 const obj=currentObjective(),W=weaponsState(),inFlow=!!ctx.flow;
 const w=worldOf(),hier=w&&fixture?.cast?hierarchyFactor(w,fixture.cast.mine):1;
 const relMod=typeof relationMatchModifier==='function'?relationMatchModifier(fixture):null;
 const counter=typeof counterPressureFor==='function'?counterPressureFor(fixture):null;
 const pm=pressureMods(),am=arcMods(fixture);
 for(const o of opts){
  const tags=OUTCOME_TAGS[o.name]||o.meta?.tags||[];o.meta=Object.assign({},o.meta,{tags});
  if(tags.includes('injury'))continue;
  const neg=tags.includes('neg'),has=t=>tags.includes(t);let m=1;
  if(late&&diff<0){if(has('finish')||has('goal')||has('shot'))m*=1.25;if(has('card'))m*=1.3;if(has('def')&&!neg)m*=.9;}
  if(late&&diff>0){if(has('def'))m*=1.2;if(o.name==='Tactical Foul')m*=1.5;if(has('finish')&&!neg)m*=.88;}
  if(late&&diff===0&&imp>=1.5){if(has('goal')||has('star'))m*=1.15;if(neg&&has('finish'))m*=1.1;}
  if(!neg&&!has('quiet')&&!has('card'))m*=1+.05*ctx.mom;else if(neg)m*=Math.max(.75,1-.04*ctx.mom);
  for(const [t,v] of Object.entries(obj.mods||{}))if(has(t)&&!neg)m*=v;
  for(const [t,v] of Object.entries(obj.neg||{}))if(neg&&(t==='all'||has(t)))m*=v;
  if(has('quiet')&&obj.quiet)m*=obj.quiet;
  if(obj.weapon&&W&&!neg&&EW.weapons.FAMILIES[W.primary?.family]?.tags.some(t=>has(t)))m*=obj.weapon;
  m*=EW.weapons.weightMultiplier(W,tags,{counter});
  if(has('finish')&&!neg)m*=hier;
  if(relMod)m*=relMod(tags,o.name);
  // Professional matchups: elite opponents suppress attacking output; weaker ones concede more.
  if(fixture?.pro&&!neg&&(has('goal')||has('finish')||has('shot')||has('create')||has('pass')||has('dribble')))m*=clamp(1+((fixture.teamStrength||95)-(fixture.strength||95))*.025,.7,1.15);
  if(pm){if(neg)m*=pm.neg;if(has('star')&&!neg)m*=pm.star;if(has('card'))m*=pm.card;if(W&&!neg&&EW.weapons.FAMILIES[W.primary?.family]?.tags.some(t=>has(t)))m*=pm.weapon;}
  if(am){if(has('star')&&!neg)m*=am.star;if(has('card'))m*=am.card;if(W&&!neg&&EW.weapons.FAMILIES[W.primary?.family]?.tags.some(t=>has(t)))m*=am.weapon;if(am.perf){if(neg)m*=Math.max(.6,1-am.perf*2);else if(!has('quiet'))m*=1+am.perf*2;}}
  o.weight=Math.max(.01,o.weight*m);
 }
 // Evolution / combination opportunities and Flow-only slices
 const total=opts.reduce((t,o)=>t+o.weight,0);
 for(const sp of EW.weapons.specialSlices(W,{role:roleGroup()})){
  opts.push(weighted(sp.name,sp.desc,sp.weight*total/100*(inFlow?1.6:1),{},sp.name.toUpperCase().slice(0,14),{contrib:sp.contrib,tags:sp.tags,special:true}));
 }
 if(typeof relationSlices==='function')relationSlices(opts,fixture,total);
 if(inFlow&&EW.flow){
  const gap=(fixture?.pro?(fixture.strength||95)-(fixture.teamStrength||95)+(80-overall())*.3:(fixture?.strength||70)-overall());
  p.flowWheel=EW.flow.reshape(opts,{family:W?.primary?.family||'finish',role:roleGroup(),gap,importance:imp},(n,d,wt,l,meta)=>weighted(n,d,wt,{},l,meta));
 }
}
const FLOW_CONTRIB={
 finish:{goals:1,shots:1,bonusRating:1.4},move:{goals:1,shots:1,bonusRating:1.35},vision:{assists:1,keyPasses:1,interceptions:1,bonusRating:1.2},
 dribble:{dribbles:2,goals:1,shots:1,bonusRating:1.35},pass:{assists:1,keyPasses:2,bonusRating:1.2},speed:{dribbles:1,goals:1,shots:1,bonusRating:1.3},
 control:{goals:1,shots:1,keyPasses:1,bonusRating:1.35},defend:{interceptions:1,tackles:1,blocks:1,bonusRating:1.1,oppSuppress:1},aerial:{aerialDuels:2,goals:1,setPieceGoals:1,shots:1,bonusRating:1.3},
 adapt:{goals:1,keyPasses:1,shots:1,bonusRating:1.3}
};
function hierarchyFactor(w,mine){
 const ranks=(mine||[]).map(id=>w.players[id]?.rank).filter(Boolean).sort((a,b)=>a-b),me=w.players.me.rank;
 if(ranks.length<3||!me)return 1;const pos=ranks.indexOf(me)/(ranks.length-1);
 return pos<=.1?1.08:pos>=.66?.94:1;
}
function momentumDelta(tags,contrib){
 if(tags.includes('goal')||contrib.goals)return 2;if(contrib.assists)return 1.5;
 if(tags.includes('neg'))return tags.includes('error')?-1.5:-.6;
 if(tags.includes('quiet')||tags.includes('card')||tags.includes('injury'))return 0;return .5;
}
/** Advance the live match through the segment that this moment represents. */
function playSegment(p,fixture,tags,contrib){
 const ctx=p.ctx,n=Math.max(1,p.baseSpins||p.targetSpins||6),minute=momentMinute(p,p.spinIndex||0),obj=currentObjective();
 const stoppage=!!(p.baseSpins&&(p.spinIndex||0)>=p.baseSpins);
 const segShare=stoppage?.025:(90-(p.startMinute||0))/90/n;
 for(let i=0;i<(contrib.goals||0);i++){ctx.tg++;ctx.timeline.push({m:clamp(minute+i*3,1,99),t:'goal',txt:(i?'Another goal':'Goal')+' — you'});}
 if(contrib.penalty){if(R()<.78){ctx.tg++;ctx.timeline.push({m:minute,t:'mate',txt:'Penalty won by you — converted'});}else ctx.timeline.push({m:minute,t:'flow',txt:'Penalty won by you — saved'});}
 if(contrib.chanceFor){if(R()<.62){ctx.tg++;ctx.timeline.push({m:minute,t:'mate',txt:'Teammate finishes the chance you created'});}}
 if(contrib.surge)ctx.mom=clamp(ctx.mom+2.2,-3,3);
 for(let i=0;i<(contrib.assists||0);i++){ctx.tg++;ctx.timeline.push({m:minute,t:'assist',txt:'Assist — your pass is finished'});}
 if(contrib.oppBonusGoals){ctx.og+=contrib.oppBonusGoals;ctx.timeline.push({m:minute,t:'og',txt:'Own goal'});}
 if(contrib.oppGoal){ctx.og+=1;ctx.timeline.push({m:minute,t:'opp',txt:'Opponent scores after beating you'});}
 let oppL=ctx.base.opp*segShare*(1-.045*ctx.mom),mateL=ctx.base.mate*segShare*(1+.045*ctx.mom)*(obj.mate||1);
 const defCount=tags.includes('def')&&!tags.includes('neg')?1:0;
 if(defCount)oppL*=.72;if(contrib.oppSuppress)oppL*=.3;if(tags.includes('error'))oppL*=1.8;
 if(contrib.oppChance&&R()<.45){ctx.og++;ctx.timeline.push({m:minute,t:'opp',txt:'Opponent converts the chance you allowed'});}
 if(tags.includes('error')&&R()<.32){ctx.og++;ctx.timeline.push({m:minute,t:'opp',txt:'Your error is punished'});}
 const og=poisson(Math.max(0,oppL)),mg=poisson(Math.max(0,mateL));
 for(let i=0;i<mg;i++){ctx.tg++;ctx.timeline.push({m:clamp(minute+int(-4,4),1,stoppage?99:90),t:'mate',txt:'Teammate scores'});}
 for(let i=0;i<og;i++){ctx.og++;ctx.timeline.push({m:clamp(minute+int(-4,4),1,stoppage?99:90),t:'opp',txt:'Opponent scores'});}
 ctx.mom=clamp(ctx.mom*.7+momentumDelta(tags,contrib)-og*1+mg*.6,-3,3);
}
function finishRemainingSegments(p,fixture,a){
 const ctx=p.ctx,n=Math.max(1,p.baseSpins||p.targetSpins||6),done=(p.spinIndex||0)+1,left=Math.max(0,n-done);if(!left)return;
 const share=(90-(p.startMinute||0))/90/n*left,red=!!a.sentOff;
 const og=poisson(ctx.base.opp*share*(red?1.3:1)),mg=poisson(ctx.base.mate*share*(red?.7:.95));
 const from=momentMinute(p,done);
 for(let i=0;i<mg;i++){ctx.tg++;ctx.timeline.push({m:int(from,90),t:'mate',txt:'Teammate scores (you are off the pitch)'});}
 for(let i=0;i<og;i++){ctx.og++;ctx.timeline.push({m:int(from,90),t:'opp',txt:'Opponent scores'+(red?' against ten men':'')});}
}
function opponentDuelStats(q){
 if(!q)return{att:70,def:70,weak:'df',weakVal:60};
 const ch=EW.data.CHARACTERS.find(c=>c.id===q.id),scale=ch&&ch.ovr?q.ovr/ch.ovr:1;
 const base=q.prof?Object.fromEntries(Object.entries(q.prof).map(([k,v])=>[k,v*scale])):(()=>{const o=q.ovr,P={CF:{sh:8,pa:2,dr:2,ps:-6,vi:-2,df:-18,ph:2},WG:{sh:0,pa:8,dr:6,ps:-2,vi:-4,df:-14,ph:-4},AM:{sh:0,pa:0,dr:5,ps:6,vi:6,df:-12,ph:-6},CM:{sh:-6,pa:-2,dr:0,ps:6,vi:4,df:0,ph:0},DM:{sh:-12,pa:-4,dr:-6,ps:2,vi:4,df:8,ph:4},FB:{sh:-12,pa:6,dr:-2,ps:0,vi:-2,df:6,ph:0},CB:{sh:-16,pa:-4,dr:-10,ps:-4,vi:2,df:10,ph:8}}[q.pos]||{};return Object.fromEntries(['sh','pa','dr','ps','vi','df','ph'].map(k=>[k,o+(P[k]||0)]));})();
 const weak=Object.entries(base).filter(([k])=>k!=='ps').sort((a,b)=>a[1]-b[1])[0];
 return{att:base.sh*.4+base.dr*.4+base.pa*.2,def:base.df*.6+base.ph*.2+base.pa*.2,weak:weak[0],weakVal:weak[1],raw:base};
}
const DUEL_APPROACHES=[
 {key:'force',name:'Force Your Weapon',desc:'Back your primary weapon head-on. Mastery helps; a rival who has read you resists.'},
 {key:'adapt',name:'Adapt Mid-Duel',desc:'Change your solution live. Harder, but success can evolve your weapon.'},
 {key:'exploit',name:'Exploit a Weakness',desc:'Attack a different part of their game with your secondary strengths.'}
];
function duelOdds(approach){
 const p=state.run.pendingMatch,w=worldOf(),q=w?.players[p?.duel?.oppId],o=opponentDuelStats(q),s=effectiveStats(),W=weaponsState();
 const def=isDefensiveRole(),fam=EW.weapons.FAMILIES[W?.primary?.family]||EW.weapons.FAMILIES.finish;
 const famStat=fam.stats.reduce((t,k)=>t+(s[k]||60),0)/fam.stats.length;
 let their=(def?o.att:o.def)*.5+(q?.ovr||70)*.5+2+(q?.tier===1?2:0),counter=(typeof counterPressureFor==='function'?counterPressureFor(currentFixture())?.[W?.primary?.family]:0)||0;
 const ego=state.run.selections.egoStyle?.name||'';
 let my;
 if(approach==='force')my=famStat+(W?.primary?.level||0)*2.5+(W?.primary?.tier||0)*2-counter*12;
 else if(approach==='adapt')my=(s.vision+s.reactions+s.technique)/3-6+(['Adaptation Addict','Puzzle Solver','Devourer','World Devourer','Evolution Addict','Chameleon'].includes(ego)?6:0)+(state.run.selections.primaryWeapon?.name==='Chameleon Technique'?4:0);
 else{const keys=def?['defense','physical','reactions','speed']:['dribbling','passing','shotPower','speed','technique'];const vals=keys.filter(k=>!fam.stats.includes(k)).map(k=>s[k]||50).sort((a,b)=>b-a);my=((vals[0]||50)+(vals[1]||vals[0]||50))/2-2+Math.min(4,Math.max(0,(their-o.weakVal)*.15));}
 my+=(state.run.confidence-50)*.06+state.run.form*.8;
 if(p?.ctx?.flow)my+=8;
 const cc=state.run.career;my+=(cc?.duelBonus?.[q?.id]||0)*.6;if(approach==='adapt'){my+=(cc?.adaptBonus?.[q?.id]||0)*.6;my+=(pressureMods()?.adapt||0)*.3+(arcMods(currentFixture())?.adapt||0)*.3;}
 their+=Math.min(6,(relStore()[q?.id]?.enc?.counters||0)*2);
 return{p:1/(1+Math.exp(-(my-their)/8)),my:Math.round(my),their:Math.round(their),opp:q,type:def?'defend':'attack',weak:o.weak};
}
function duelStage(){
 const p=state.run.pendingMatch||{},d=p.duel||{},q=worldOf()?.players[d.oppId],name=q?q.short:'Their star';
 if(!d.approach)return{key:'duel_wait_'+(p.spinIndex||0),chapter:'CONFRONTATION',name:'You vs '+name,prompt:'Choose your approach below before the duel is spun.',mode:'equal',options:DUEL_APPROACHES.map(a=>option(a.name,a.desc,'common',{},a.key.toUpperCase()))};
 const od=duelOdds(d.approach),pr=od.p,attack=od.type==='attack';
 const C=attack?{dec:{goals:1,shots:1,bonusRating:1.3},win:{shots:1,keyPasses:1,dribbles:1,bonusRating:.35},beat:{ratingPenalty:.25,mistakes:1},hum:{bigMisses:1,shots:1,ratingPenalty:.5}}:{dec:{tackles:1,blocks:1,bonusRating:.9,oppSuppress:1},win:{tackles:1,interceptions:1,bonusRating:.35,oppSuppress:1},beat:{ratingPenalty:.35,oppChance:1},hum:{ratingPenalty:.6,oppGoal:1}};
 return{key:'duel_'+(p.spinIndex||0),chapter:'CONFRONTATION · '+DUEL_APPROACHES.find(a=>a.key===d.approach).name.toUpperCase(),name:'You vs '+(q?q.name:'Their star'),prompt:'Your '+od.my+' vs their '+od.their+' → '+Math.round(pr*100)+'% to come out on top.',mode:'weights',options:[
  weighted('Decisive Victory',attack?'You beat '+name+' completely and score.':'You erase '+name+' and the attack dies with them.',28*Math.pow(pr,1.6),{},'DECISIVE',{duel:'decisive',contrib:C.dec,tags:attack?['goal','finish','star']:['def','duel','star']}),
  weighted('Win the Duel','You get the better of '+name+'.',42*pr,{},'WIN',{duel:'win',contrib:C.win,tags:attack?['dribble','create']:['def','duel']}),
  weighted('Stalemate','Neither of you gives an inch.',22,{},'STALEMATE',{duel:'stalemate',contrib:{},tags:['quiet']}),
  weighted('Beaten',name+' gets the better of you.',34*(1-pr),{},'BEATEN',{duel:'beaten',contrib:C.beat,tags:['duel','neg']}),
  weighted('Humiliated',name+' makes you look ordinary.',14*Math.pow(1-pr,1.6),{},'HUMILIATED',{duel:'humiliated',contrib:C.hum,tags:['duel','neg','error']})
 ]};
}
function chooseDuelApproach(key){
 const p=state.run.pendingMatch;if(!p?.duel||p.duel.approach||state.run.mode!=='duelSpin')return;
 if(!DUEL_APPROACHES.some(a=>a.key===key))return;p.duel.approach=key;wheelRotation=0;save();renderAll();clickSound();
}
function resolveDuelOutcome(outcome){
 const p=state.run.pendingMatch;if(!p?.duel||!outcome)return;
 const d=p.duel,q=worldOf()?.players[d.oppId],key=outcome.meta?.duel;
 d.done=true;d.result=key;d.name=q?.name;
 applyContribution(p,outcome,outcome.meta?.tags||[]);
 const W=weaponsState(),minute=momentMinute(p,p.spinIndex||0);
 if(key==='decisive'||key==='win'){
  if(d.approach==='force'&&W)EW.weapons.award(W,EW.weapons.FAMILIES[W.primary.family].tags,{mult:2});
  if(d.approach==='exploit'&&W?.secondary)EW.weapons.award({primary:null,secondary:W.secondary},EW.weapons.FAMILIES[W.secondary.family].tags,{mult:2});
  if(d.approach==='adapt'){p.evo=Object.assign({},p.evo,{adapted:true});if(W)EW.weapons.award(W,EW.weapons.FAMILIES[W.primary.family].tags.concat(['star']),{mult:2.5});}
  p.evo=Object.assign({},p.evo,{duelWin:true,decisive:p.evo?.decisive||key==='decisive'});
 }
 if(key==='humiliated')state.run.confidence=clamp(state.run.confidence-4,0,100);
 if(key==='decisive')state.run.confidence=clamp(state.run.confidence+3,0,100);
 p.ctx.timeline.push({m:minute,t:'duel',txt:'Duel vs '+(q?.short||'their star')+': '+outcome.name+(d.approach==='adapt'&&(key==='win'||key==='decisive')?' (adapted)':'')});
 if(typeof onDuelResult==='function')onDuelResult(d.oppId,key,d.approach);
 rivalryHistory(d.oppId,key,d.approach);
 const cc=state.run.career;if(cc?.duelBonus)delete cc.duelBonus[d.oppId];if(cc?.adaptBonus)delete cc.adaptBonus[d.oppId];
}
function applyContribution(p,outcome,tags){
 const target=p.contributions||(p.contributions=emptyMatchContribution()),add=outcome.meta?.contrib||{};
  for(const [k,v] of Object.entries(add)){if(['labels','secondYellow','oppSuppress','oppChance','oppGoal','penalty','chanceFor','surge','endFlow'].includes(k))continue;target[k]=(target[k]||0)+v;}
 target.labels.push(outcome.name);
 const fixture=currentFixture(),wasFlow=!!p.ctx?.flow,isFlowAct=!!outcome.meta?.flow&&!outcome.meta?.flowFail;
 if(p.ctx&&fixture)playSegment(p,fixture,tags,add);
 const W=weaponsState();
 if(W&&!tags.includes('injury')){const mult=(state.run.career?.xpMultNext||1)*(currentObjective().xp||1)*(wasFlow?2:1)*(isFlowAct?1.6:1)*((fixture?.importance||1)>=1.6?1.3:1);EW.weapons.award(W,isFlowAct?tags.concat(EW.weapons.FAMILIES[W.primary?.family]?.tags||[]):tags,{mult});}
 if(wasFlow&&EW.flow)flowRecord(p,outcome,tags);
}
/** What the player achieved inside Flow is the reward: milestones, rivals, partners, confidence. */
function flowAftermath(rep,fixture){
 const fs=rep.flowSummary||{feats:0},c=state.run.career;if(!c)return;
 c.flowFeats=(c.flowFeats||0)+fs.feats;rep.flowLines=[];
 const best=(rep.flowLog||[]).find(x=>x.flowAction)||(rep.flowLog||[]).find(x=>x.feat);
 if(fs.feats>=2){addMilestone('flow',fs.verdict+': '+fs.feats+' exceptional actions in Flow vs '+fixture.opponent+(best?' ('+best.name+')':'')+'.');c.flowMasterclasses=(c.flowMasterclasses||0)+1;}
 else if(fs.feats===1&&!c.flowFeatFirst){c.flowFeatFirst=true;addMilestone('flow','First exceptional Flow action: '+(best?.name||'a Flow moment')+' vs '+fixture.opponent+'.');}
 if(!fs.feats){rep.flowLines.push('The Flow came and went without an exceptional action. The feeling stays with you.');return;}
 const w=worldOf(),star=rep.duel?.oppId||duelCandidate(fixture);
 if(star&&w?.players[star]){const q=w.players[star];relAdjust(star,{rivalry:4+3*fs.feats,respect:3+3*fs.feats},'Watched you in Flow vs '+fixture.opponent+(best?': '+best.name:'')+'.');rep.flowLines.push(q.short+' saw that. Rivalry +'+(4+3*fs.feats)+', respect +'+(3+3*fs.feats)+'.');}
 const mates=(fixture.cast?.mine||[]).map(id=>({id,r:relationFor(id,true)})).filter(x=>x.r&&(x.r.partnership?.stage||0)>=1).sort((a,b)=>(b.r.partnership.stage-a.r.partnership.stage)||(b.r.compat-a.r.compat));
 if(mates.length&&EW.partnerships){const m=mates[0],q=w.players[m.id];EW.partnerships.apply(m.r,{xp:4*fs.feats});m.r.flowShared=(m.r.flowShared||0)+1;rep.flowLines.push('You and '+(q?.short||'your partner')+' were on the same wavelength: partnership +'+(4*fs.feats)+' XP.');}
 state.run.confidence=clamp(state.run.confidence+2*fs.feats,0,100);
 if(fs.feats>=2)rep.flowLines.push('A strong chance your weapon evolves after a performance like this.');
}
function flowRecord(p,outcome,tags){
 const minute=momentMinute(p,p.spinIndex||0),r=EW.flow.record(p.ctx,outcome,tags,minute);
 if(outcome.meta?.flow)p.ctx.timeline.push({m:minute,t:'flow',txt:(outcome.meta.flowFail?'◇ ':'◆ ')+outcome.name+(outcome.meta.flowFail?'':' (Flow)')});
 if(r.feat){p.flowFeats=(p.flowFeats||0)+1;p.evo=Object.assign({},p.evo,{flow:true});state.run.confidence=clamp(state.run.confidence+2,0,100);if(typeof flowFeatSound==='function')flowFeatSound();}
 if(r.ended){p.flowEndedNow=true;p.ctx.timeline.push({m:minute,t:'flow',txt:outcome.meta?.contrib?.endFlow?'Flow shattered':'Flow fades'});}
}

function resolveContributionOutcome(outcome){
 const p=state.run.pendingMatch;if(!p||!outcome)return;
 const tags=OUTCOME_TAGS[outcome.name]||outcome.meta?.tags||[],add=outcome.meta?.contrib||{};
 const wasFlow=!!p.ctx?.flow;
 applyContribution(p,outcome,tags);
 resolveIntent(outcome,p,currentFixture(),wasFlow);
 const target=p.contributions,minute=momentMinute(p,p.spinIndex||0);
 if(add.secondYellow||(target.yellowCards||0)>=2){target.sentOff=1;target.redCards=(target.redCards||0)+1;p.endedEarly=true;}
 if(add.sentOff||add.secondYellow||(target.sentOff&&!p.redLogged)){p.redLogged=true;p.ctx?.timeline.push({m:minute,t:'card',txt:'Sent off'});}
 if(add.injured||add.knock){
  p.injuryFired=true;
  const sev=add.injured?EW.injuries.rollSeverity(EW.rng.current,injuryContext()):'knock';
  p.injurySeverity=sev;p.injuryMoment=p.spinIndex||0;
  p.ctx?.timeline.push({m:minute,t:'injury',txt:add.injured?'Forced off injured':'Picks up a knock'});
 }
 if(add.sentOff||add.injured)p.endedEarly=true;
 const fixture=currentFixture();
 if(!p.endedEarly&&p.ctx&&fixture&&!p.ctx.flowed&&(p.forceFlow||(p.spinIndex||0)>=1&&R()<flowChance(p,fixture))){p.forceFlow=false;
  const last=(p.targetSpins||6)-1,extra=EW.flow.start(p.ctx,minute,p.spinIndex||0,last);p.flowJustTriggered=true;
  if(extra){if(!p.baseSpins)p.baseSpins=p.targetSpins||6;p.targetSpins=(p.targetSpins||6)+extra;p.flowExtra=extra;}
  p.ctx.timeline.push({m:minute,t:'flow',txt:'FLOW — '+EW.weapons.flowExpression(weaponsState()).name+(extra?' (time bends: +'+extra+' stoppage-time moment'+(extra>1?'s':'')+')':'')});flowSound();
  const c=state.run.career;c.flowCount=(c.flowCount||0)+1;
  if(c.flowCount===1)addMilestone('flow','First Flow state: '+fixture.team+' vs '+fixture.opponent+', '+minute+"'.");
 }
 if(!p.endedEarly&&!p.breakthroughUsed&&!p.breakthroughPending&&R()<breakthroughChance())p.breakthroughPending=true;
}
function cleanSheetRatingBonus(oppGoals,profile=positionProfile()){
 if(oppGoals!==0)return 0;
 const role=activePositionName();
 if(['Centre Back','Ball-Playing Centre Back','Stopper','Sweeper'].includes(role))return .45;
 if(role==='Defensive Midfielder')return .36;
 if(['Left Back','Right Back','Left Wing-Back','Right Wing-Back'].includes(role))return .38;
 if(role==='Central Midfielder')return .16;
 if(role==='Pressing Forward')return .08;
 return 0;
}
function contributionRating(a,result,profile=positionProfile(),oppGoals=null){
 const defScale=clamp(.74+profile.defense*.30,.84,1.3);
 const attackScale=clamp(.78+profile.shots*.22,.8,1.06);
 const createScale=clamp(.82+profile.creation*.16,.88,1.06);
 const positive=(a.bonusRating||0)*.45+
  (a.goals||0)*.92*attackScale+
  (a.assists||0)*.68*createScale+
  (a.keyPasses||0)*.095*createScale+
  (a.dribbles||0)*.085*clamp(.8+profile.carry*.16,.85,1.06)+
  (a.tackles||0)*.125*defScale+
  (a.interceptions||0)*.16*defScale+
  (a.blocks||0)*.21*defScale+
  (a.clearances||0)*.115*defScale+
  (a.recoveries||0)*.09*defScale+
  (a.aerialDuels||0)*.07*clamp(.8+profile.defense*.22,.85,1.25);
 const penalty=(a.ratingPenalty||0)+(a.sentOff?1.1:0)+(a.injured?.35:0);
 const resultAdj=result==='WIN'?.18:result==='LOSS'?-.14:0;
 const cleanSheet=oppGoals===null?0:cleanSheetRatingBonus(oppGoals,profile);
 return clamp(5.68+positive+cleanSheet-penalty+resultAdj,3.2,10);
}
function updateRollingForm(c,rep){
 if(!c||rep.type!=='match')return;
 c.recentRatings=c.recentRatings||[];
 c.recentRatings.push(rep.rating);
 c.recentRatings=c.recentRatings.slice(-5);
 let weighted=0,total=0;
 c.recentRatings.forEach((r,i)=>{
  const w=1+i*.18;weighted+=r*w;total+=w;
 });
 const avg=total?weighted/total:rep.rating;
 const resultAdj=rep.result==='WIN'?.18:rep.result==='LOSS'?-.12:0;
 const target=clamp((avg-6.45)*1.45+resultAdj,-3,3);
 state.run.form=Math.round(target*2)/2;
}
function resolveKnockoutScore(fixture,teamGoals,oppGoals,ownStrength){
 if(!fixture?.knockout||teamGoals!==oppGoals)return{teamGoals,oppGoals,result:teamGoals>oppGoals?'WIN':teamGoals<oppGoals?'LOSS':'DRAW',decidedBy:null,shootout:null};
 const edge=(ownStrength-(fixture.strength||ownStrength))+state.run.form*1.4+(state.run.confidence-50)*.035;
 const win=R()<clamp(.5+edge*.012,.28,.72);
 if(R()<.46){
  if(win)teamGoals++;else oppGoals++;
  return{teamGoals,oppGoals,result:win?'WIN':'LOSS',decidedBy:'AET',shootout:null};
 }
 const loserPens=int(3,5),winnerPens=loserPens+1;
 return{teamGoals,oppGoals,result:win?'WIN':'LOSS',decidedBy:'PENALTIES',shootout:win?{team:winnerPens,opp:loserPens}:{team:loserPens,opp:winnerPens}};
}

function finalizeContributionMatch(){
 const c=state.run.career,fixture=currentFixture(),p=state.run.pendingMatch;if(!c||!fixture||!p)return;
 const a=p.contributions||emptyMatchContribution(),prof=positionProfile();
 if(!p.ctx)p.ctx={tg:(a.goals||0)+(a.assists||0),og:a.oppBonusGoals||0,mom:0,timeline:[],flow:false,base:matchBaseLambdas(fixture)};
 if(p.endedEarly)finishRemainingSegments(p,fixture,a);
 const ownStrength=p.ctx.base.ownStrength||fixture.teamStrength;
 let teamGoals=p.ctx.tg,oppGoals=p.ctx.og;
 const resolved=resolveKnockoutScore(fixture,teamGoals,oppGoals,ownStrength);teamGoals=resolved.teamGoals;oppGoals=resolved.oppGoals;
 if(resolved.decidedBy)p.ctx.timeline.push({m:resolved.decidedBy==='AET'?118:120,t:'ko',txt:resolved.decidedBy==='AET'?'Decided in extra time':'Decided on penalties'});
 const result=resolved.result;
 const rating=contributionRating(a,result,prof,oppGoals);
 const startMin=p.startMinute||0;
 const minutes=a.sentOff?clamp(momentMinute(p,p.spinIndex)-startMin+int(-4,4),5,89):a.injured?clamp(momentMinute(p,p.injuryMoment)-startMin+int(-4,4),3,88):(state.run.injury?.limited?int(62,85):90-startMin);
 if(a.sentOff){state.run.confidence=clamp(state.run.confidence-8,0,100);state.run.form=clamp(state.run.form-1,-3,3);}
 if(p.injurySeverity)registerInjury(p.injurySeverity,'match');
 const rep={type:'match',passed:true,minutes,cleanSheet:oppGoals===0,decidedBy:resolved.decidedBy,shootout:resolved.shootout,goals:a.goals||0,assists:a.assists||0,shots:a.shots||0,keyPasses:a.keyPasses||0,dribbles:a.dribbles||0,tackles:a.tackles||0,interceptions:a.interceptions||0,blocks:a.blocks||0,clearances:a.clearances||0,recoveries:a.recoveries||0,aerialDuels:a.aerialDuels||0,yellowCards:a.yellowCards||0,redCards:a.redCards||0,setPieceGoals:a.setPieceGoals||0,mistakes:a.mistakes||0,bigMisses:a.bigMisses||0,teamGoals,oppGoals,result,rating,contributionLabels:[...(a.labels||[])]};
 rep.timeline=p.ctx.timeline.slice().sort((x,y)=>x.m-y.m);rep.flow=!!(p.ctx.flow||p.ctx.flowed);rep.flowMinute=p.ctx.flowMinute||null;if(rep.flow&&EW.flow){rep.flowLog=(p.ctx.flowLog||[]).slice();rep.flowSummary=EW.flow.summary(rep.flowLog);rep.flowName=EW.weapons.flowExpression(weaponsState()).name;rep.flowExtra=p.flowExtra||0;}rep.objective=p.objective||'balanced';
 rep.duel=p.duel&&p.duel.done?{oppId:p.duel.oppId,name:p.duel.name,result:p.duel.result,approach:p.duel.approach}:null;
 if(currentObjective().result&&rep.result==='WIN')rep.rating=clamp(rep.rating+.12,3.2,10);
 rep.moments=matchMoments(rep,fixture);
 rep.intentLog=(p.intentLog||[]).slice();if(rep.intentLog.length)rep.moments.push('Intentions: '+rep.intentLog.filter(x=>x.success).length+' worked, '+rep.intentLog.filter(x=>x.negative).length+' backfired.');
 if(rep.flow)flowAftermath(rep,fixture);
 afterMatchWeapons(rep,fixture,p);
 c.report=rep;applyPostMatch(rep,fixture);recordHistory();if(rep.goals)goalSound();
 state.run.pendingMatch=null;
}
function afterMatchWeapons(rep,fixture,p){
 const W=weaponsState();if(!W)return;rep.weaponLines=[];
 const cc=state.run.career,trig=Object.assign({rating:rep.rating,importance:fixture.importance||1},p.evo||{});if(cc.evoTriggerNext){trig.adapted=true;cc.evoTriggerNext=false;}cc.xpMultNext=null;
 const evos=EW.weapons.tryEvolve(W,trig,EW.rng.current);
 evos.forEach(ev=>{
  evolveSound();rep.weaponLines.push('WEAPON EVOLUTION: '+ev.base+' → '+ev.name+' (through '+ev.how+').');
  addMilestone('evolution',ev.base+' evolved into '+ev.name+' through '+ev.how+'.');
  (EW.weapons.FAMILIES[ev.family]?.stats||[]).slice(0,2).forEach(k=>changeStat(k,1));
  careerLog('Weapon evolution: '+ev.name+'.');
 });
 const tot=state.run.career.totals;
 EW.weapons.checkCombos(W,currentStats(),playerHeight(),tot).forEach(cb=>{rep.weaponLines.push('NEW COMBINATION WEAPON: '+cb.name+' — '+cb.desc);addMilestone('combo','Unlocked combination weapon: '+cb.name+'.');careerLog('Combination weapon unlocked: '+cb.name+'.');});
 [W.primary,W.secondary].filter(Boolean).forEach(sl=>{if(sl._lastLevel!==undefined&&sl.level>sl._lastLevel)rep.weaponLines.push(sl.name+' mastery reaches level '+sl.level+'.');sl._lastLevel=sl.level;});
}
function resolveChallengeOutcome(outcome){
 const c=state.run.career,fixture=currentFixture();if(!c||!fixture||!outcome)return;
 const score=outcome.meta?.score||0,passed=score>=100,rating=clamp(4.5+(score-70)*.07,4,9.5);
 const rep={type:'challenge',passed,challengeScore:score,rating,goals:0,assists:0,shots:score,keyPasses:0,dribbles:0,tackles:0,interceptions:0,blocks:0,clearances:0,recoveries:0,teamGoals:0,oppGoals:0,result:passed?'CLEAR':'FAIL',moments:[passed?'You score '+score+' and clear the 100 Goal Challenge.':'You score '+score+'. The target is 100, so the run is in elimination territory.']};
 c.report=rep;applyPostMatch(rep,fixture);recordHistory();state.run.pendingMatch=null;
}
function trainingAffinity(actionKey){
 return gameplayBonuses().training[actionKey]||0;
}
function resolveTrainingOutcome(outcome){
 const c=state.run.career,action=TRAINING_ACTIONS.find(x=>x.key===state.run.pendingTraining);
 if(!c||!action||!outcome)return;
 state.run.lastChanges={};
 const meta=outcome.meta||{},affinity=trainingAffinity(action.key),egoName=state.run.selections.egoStyle?.name||'',qualityBoost=egoName==='Perfectionist'&&['Excellent Session','Breakthrough','Ego Awakening'].includes(outcome.name)?1.22:1;
 const mult=(meta.mult??1)*(1+affinity)*qualityBoost;
 const stamina=currentStats().stamina||60;
 if(action.key==='rest'){
  const fitnessGain=Math.round((22+stamina*.10)*mult);
  state.run.fitness=clamp(state.run.fitness+fitnessGain,20,100);
  state.run.confidence=clamp(state.run.confidence+(meta.confidence||0),0,100);
  if(meta.extraStat)changeStat(meta.extraStat,2);
  careerLog(action.name+': '+outcome.name+' (+'+fitnessGain+' fitness).');
 }else{
  const fitnessLoad=Math.max(1,Math.round(action.cost*.38-stamina*.022));
  state.run.fitness=clamp(state.run.fitness-fitnessLoad,20,100);
  if(meta.injury){
   state.run.fitness=clamp(state.run.fitness-6,EW.injuries.FITNESS_FLOOR,100);
   registerInjury(meta.serious?(R()<.75?'strain':'serious'):(R()<.7?'knock':'strain'),'training');
  }else{
   const developmentScale=1.75;
   Object.entries(action.effects).forEach(([k,v])=>{
    const raw=v*mult*developmentScale;
    const amount=mult<0?-Math.max(1,Math.round(Math.abs(raw))):Math.max(1,Math.round(raw));
    if(amount)changeStat(k,amount);
   });
   if(meta.extra){
    const pool=Object.keys(action.effects).filter(k=>ATTR_KEYS.includes(k));
    if(pool.length)changeStat(pick(pool),meta.awakening?5:3);
   }
   if(outcome.name==='Breakthrough'){raisePotential(1);}
   if(outcome.name==='Ego Awakening'){raisePotential(2);}
  }
  state.run.confidence=clamp(state.run.confidence+(meta.confidence||0),0,100);
  if(meta.form)state.run.form=clamp(state.run.form+meta.form,-3,3);
  else if(outcome.name==='Disaster Session'||outcome.name==='Poor Session')state.run.form=clamp(state.run.form-1,-3,3);
  if(outcome.name==='Breakthrough'||outcome.name==='Ego Awakening')state.run.form=clamp(state.run.form+1,-3,3);
  careerLog(action.name+': '+outcome.name+'.');
 }
 c.trainingKey=action.key;c.trainingResult=outcome.name;setPrepResolution(c,c.betweenEvent,action.name+' → '+outcome.name,outcome.desc||'');completePrepEvent(c);
}
function applyTraining(key){
 const c=state.run.career;if(!c||c.report)return;repairPrepState();if(c.prepPhase!==PREP_PHASE.TRAINING)return;
 const action=TRAINING_ACTIONS.find(x=>x.key===key);if(!action)return;
 state.run.pendingTraining=key;
 delete state.run.selections.trainingOutcome;
 state.run.mode='trainingSpin';
 wheelRotation=0;
 save();renderAll();clickSound();
}
function injuryBlocksFixture(fixture=currentFixture()){
 const inj=state.run.injury;return !!(inj&&(inj.out||0)>0&&fixture&&fixture.type==='match');
}
function injuryRoomOptions(){
 const inj=state.run.injury;if(!inj)return[];
 const opts=[
  {key:'rest',name:'Rest Fully',desc:'Sit this fixture out. Maximum physical recovery (+18 fitness).'},
  {key:'rehab',name:'Prioritise Rehabilitation',desc:'Sit out, but attack the rehab programme: can shorten the final stage of recovery (+8 fitness, +2 confidence).'}
 ];
 if(inj.out===1&&['offKnock','strain','legacy','knock'].includes(inj.severity))opts.push({key:'rush',name:'Take the Risk — Play',desc:'Declare yourself available. You play with a larger penalty and roughly double injury risk.'});
 return opts;
}
function simulateAbsentFixture(fixture){
 const own=fixture.teamStrength||70;
 const teamGoals=poisson(clamp(.45+(own-58)/40,.15,3)),oppGoals=poisson(clamp(.72+(fixture.strength-62)/34-(own-60)/120,.1,3.8));
 const r=resolveKnockoutScore(fixture,teamGoals,oppGoals,own);
 return{type:'absent',passed:true,minutes:0,goals:0,assists:0,shots:0,keyPasses:0,dribbles:0,tackles:0,interceptions:0,blocks:0,clearances:0,recoveries:0,teamGoals:r.teamGoals,oppGoals:r.oppGoals,result:r.result,decidedBy:r.decidedBy,shootout:r.shootout,rating:5.4,moments:['You watch from the stands while injured.']};
}
function chooseInjuryRoom(key){
 const c=state.run.career,fixture=currentFixture(),inj=state.run.injury;if(!c||!fixture||c.report||!injuryBlocksFixture(fixture))return;
 if(!injuryRoomOptions().some(o=>o.key===key))return;
 if(key==='rush'){
  inj.out=0;inj.limited=Math.max(1,inj.limited||0);inj.penalty=(inj.penalty||5)+4;inj.rushed=true;inj.matches=inj.limited;
  careerLog('You declare yourself fit early. The medical staff are not happy.');
  save();renderAll();return;
 }
 const rep=simulateAbsentFixture(fixture);rep.recoveryMode=key;
 if(key==='rest')state.run.fitness=clamp(state.run.fitness+18,EW.injuries.FITNESS_FLOOR,100);
 else{state.run.fitness=clamp(state.run.fitness+8,EW.injuries.FITNESS_FLOOR,100);state.run.confidence=clamp(state.run.confidence+2,0,100);}
 if(fixture.stage==='First Selection'){if(rep.result==='WIN')c.firstSelectionPoints+=3;else if(rep.result==='DRAW')c.firstSelectionPoints+=1;}
 state.run.confidence=clamp(state.run.confidence-2,0,100);
 c.report=rep;worldAfterFixture(fixture,rep);recordHistory();
 careerLog(fixture.stage+' (absent, injured): '+fixture.team+' '+rep.teamGoals+'–'+rep.oppGoals+' '+fixture.opponent+'.');
 save();renderAll();
}
function treatKnock(){
 const c=state.run.career,inj=state.run.injury;if(!c||c.report||!inj||(inj.out||0)>0)return;repairPrepState();if(c.prepPhase!==PREP_PHASE.EVENT)return;
 inj.limited=Math.max(0,(inj.limited||0)-1);inj.matches=inj.limited;
 if(inj.limited<=0)state.run.injury=null;
 state.run.fitness=clamp(state.run.fitness+10,EW.injuries.FITNESS_FLOOR,100);
 c.betweenEvent='Reduced Load';
 setPrepResolution(c,'Reduced Load','Treatment',state.run.injury?'The knock eases but has not fully cleared.':'The knock clears before kick-off.');
 completePrepEvent(c);careerLog('You skip the week\'s work to treat the knock.');save();renderAll();
}
function choosePlan(key){const c=state.run.career;if(!c||c.report)return;repairPrepState();if(c.prepPhase!==PREP_PHASE.READY)return;if(!MATCH_PLANS.some(x=>x.key===key))return;c.planKey=key;save();renderCareer();clickSound();}

function poisson(lambda){let L=Math.exp(-lambda),k=0,p=1;do{k++;p*=R();}while(p>L&&k<12);return k-1;}
function effectiveStats(){
 const s=currentStats(),fitness=clamp(state.run.fitness??100,20,100),stamina=s.stamina||60;
 const lowFitness=Math.max(0,90-fitness),staminaBuffer=clamp((stamina-45)/130,0,.38);
 const fitnessPenalty=lowFitness*.0024*(1-staminaBuffer),freshBonus=Math.max(0,fitness-92)*.0012;
 let factor=clamp(.99-fitnessPenalty+freshBonus+(state.run.confidence-50)/950+state.run.form*.02,.78,1.10);
 if(state.run.selections.egoStyle?.name==='Survivor'&&fitness<60)factor+=.025;
 const inj=state.run.injury?.penalty||0,plan=MATCH_PLANS.find(x=>x.key===state.run.career.planKey)||MATCH_PLANS[0],out={};
 ATTR_KEYS.forEach(k=>out[k]=clamp(s[k]*factor+(plan.mods[k]||0)-inj,15,110));
 return out;
}
function matchMoments(rep,fixture){
 const m=[],defActions=(rep.tackles||0)+(rep.interceptions||0)+(rep.blocks||0)+(rep.clearances||0)+(rep.recoveries||0);
 const meaningful=(rep.goals||0)+(rep.assists||0)+(rep.keyPasses||0)+(rep.dribbles||0)+defActions+(rep.aerialDuels||0);
 if(rep.cleanSheet&&isDefensiveRole())m.push('You help preserve a clean sheet from your defensive role.');
 if(rep.setPieceGoals)m.push('You score '+rep.setPieceGoals+' goal'+(rep.setPieceGoals===1?'':'s')+' from set-piece situations.');
 if(rep.aerialDuels>=2)m.push('You win '+rep.aerialDuels+' important aerial duels.');
 if(rep.yellowCards)m.push('You receive '+rep.yellowCards+' yellow card'+(rep.yellowCards===1?'':'s')+'.');
 if(rep.redCards)m.push('Your match ends with a red card.');
 if(rep.goals===1)m.push('You score once against '+fixture.opponent+'.');
 if(rep.goals>1)m.push('You score '+rep.goals+' goals and become the centre of the match.');
 if(rep.assists===1)m.push('You create one goal for a teammate.');
 if(rep.assists>1)m.push('You supply '+rep.assists+' assists.');
 if(rep.keyPasses>=2)m.push('You create '+rep.keyPasses+' dangerous chances with key passes.');
 if(rep.dribbles>=4)m.push('You repeatedly beat opponents in possession ('+rep.dribbles+' successful carries/dribbles).');
 if(rep.tackles>=2)m.push('You win '+rep.tackles+' tackles and repeatedly kill attacks at source.');
 if(rep.interceptions>=2)m.push('You read '+rep.interceptions+' passing lanes before they can become chances.');
 if(rep.blocks>=1)m.push('You make '+rep.blocks+' important shot block'+(rep.blocks===1?'':'s')+'.');
 if(rep.clearances>=2)m.push('You deal with '+rep.clearances+' dangerous balls through clearances.');
 if(rep.recoveries>=3)m.push('You recover possession '+rep.recoveries+' times and restart the attack.');
 if(defActions>=5)m.push('Your defensive output becomes one of the match’s defining features ('+defActions+' actions).');
 if(rep.duel)m.push(({decisive:'You decisively beat ',win:'You win your duel with ',stalemate:'Your duel with ',beaten:'You are beaten in your duel with ',humiliated:'You are humiliated by '})[rep.duel.result]+(rep.duel.name||'their star')+(rep.duel.result==='stalemate'?' ends in a stalemate.':'.'));
 if(rep.flow){const fs=rep.flowSummary||{feats:0};m.push(fs.feats>=2?'In Flow from '+rep.flowMinute+"' you produce "+fs.feats+' exceptional actions — a '+fs.verdict.toLowerCase()+'.':fs.feats===1?'You enter Flow at '+rep.flowMinute+"' and turn it into something exceptional.":'You enter Flow at '+rep.flowMinute+"', but the exceptional moment never quite arrives.");}
 if(!m.length&&meaningful===0)m.push('You play a relatively quiet match without a decisive individual moment.');
 else if(!m.length)m.push('You contribute useful work across the match without one dominant headline moment.');
 return m;
}

// ===== LIVING WORLD INTEGRATION (src/engine/world.js, src/engine/market.js) =====
function worldOf(){return state.run.career?.world||null;}
function worldStageFor(stage){return({'First Selection':'first','Second Selection':'second','Third Selection':'third','U-20 Match':'u20','Neo Egoist League':'nel'})[stage]||'pro';}
function syncMe(){
 const w=worldOf();if(!w)return;const me=w.players.me;
 me.name=state.run.name||me.name;me.short=(state.run.name||'You').split(' ').slice(-1)[0];me.ovr=overall();
 me.pos=EW.world.groupOf(state.run.selections.position?.name);me.role=state.run.selections.position?.name||me.role;
 me.weapon=state.run.selections.primaryWeapon?.name||'—';me.pot=potentialCeiling();me.conf=Math.round(state.run.confidence);me.form=state.run.form;
}
function teamStrengthTable(){const t={};Object.entries(TEAM_DATA).forEach(([k,v])=>t[k]=v.strength);return t;}
function ensureWorld(){
 const c=state.run.career;if(!c)return null;if(c.world)return c.world;
 const team=state.run.selections.firstTeam?.name||'Team Z';
 const order=c.fixtures.filter(f=>f.stage==='First Selection').map(f=>f.opponent);
 c.world=EW.world.create(EW.rng.current,{protagonist:{name:state.run.name,positionName:state.run.selections.position?.name||'Centre Forward',ovr:overall(),team,weapon:state.run.selections.primaryWeapon?.name},teamStrengths:teamStrengthTable(),myOrder:order.length?order:null});
 // Careers migrated mid-run get a world fast-forwarded to their current stage.
 const f=currentFixture(),w=c.world,rng=EW.rng.current;
 if(f&&f.stage!=='First Selection'){
  for(let r=0;r<4;r++)EW.world.playFirstSelectionRound(w,rng,r);
  w.schedule.forEach(rd=>rd.forEach(m=>{if(m.mine&&!m.done){const A=w.teams[m.a],B=w.teams[m.b];const res=EW.world.simulateMatch(w,rng,A.ids,B.ids,A.strength,B.strength,{});EW.world.applyResult(A,res.ga,res.gb);EW.world.applyResult(B,res.gb,res.ga);m.done=true;}}));
  EW.world.resolveFirstSelection(w,rng,24);
  EW.world.resetStageStats(w,worldStageFor(f.stage)==='nel'?'second':worldStageFor(f.stage));
  const done=c.fixtures.slice(0,c.fixtureIndex).map(x=>x.id),cuts={goal100:112,'2v2':92,'3v3':75,'4v4':60,thirdA:48};
  Object.entries(cuts).forEach(([id,n])=>{if(done.includes(id))EW.world.cull(w,rng,n,'Second Selection');});
  if(f.stage==='Neo Egoist League'||c.postNelStarted){EW.world.cull(w,rng,36,'Third Selection');EW.world.setupNEL(w,rng,state.run.selections.nelClub?.name||'Bastard München',NEL_DATA);EW.market.updateAll(w,rng,{initial:true});}
  careerLog('Living world generated for this migrated career.');
 }
 syncMe();EW.world.computeRankings(c.world);
 return c.world;
}
function meanOvr(w,ids){const xs=(ids||[]).map(id=>w.players[id]?.ovr).filter(x=>typeof x==='number');return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:70;}
function castNames(w,ids,n=4){return(ids||[]).filter(id=>id!=='me'&&w.players[id]).sort((a,b)=>(w.players[b].named-w.players[a].named)||(w.players[b].ovr-w.players[a].ovr)).slice(0,n).map(id=>w.players[id].name);}
function ensureFixtureCast(fixture){
 const c=state.run.career;if(!fixture||!c)return null;if(fixture.cast)return fixture.cast;
 const w=ensureWorld();if(!w)return null;
 const P=w.players,rng=EW.rng.current;let mine=null,opp=null;
 fixture.baseStrength=fixture.baseStrength??fixture.strength;fixture.baseTeamStrength=fixture.baseTeamStrength??fixture.teamStrength;
 if(fixture.stage==='First Selection'&&w.teams[fixture.team]&&w.teams[fixture.opponent]){
  mine=w.teams[fixture.team].ids.slice();opp=w.teams[fixture.opponent].ids.slice();fixture.stars=castNames(w,opp);
 }else if(['2v2','3v3','4v4','world5'].includes(fixture.id)){
  const need={'2v2':1,'3v3':2,'4v4':3,world5:4}[fixture.id];
  c.squad=(c.squad||[]).filter(id=>P[id]?.status==='active');
  while(c.squad.length<need){const add=EW.world.pickCast(w,rng,1,P.me.ovr,c.squad)[0];if(!add)break;c.squad.push(add);}
  c.squad=c.squad.slice(0,need);mine=['me',...c.squad];
  if(fixture.id==='world5'){opp=[];fixture.team='Blue Lock Five';}
  else{
   const ref={'2v2':[70,66],'3v3':[74,70],'4v4':[71,71]}[fixture.id];
   opp=EW.world.pickCast(w,rng,need+1,ref[0]+1,c.squad);
   fixture.team=need===1?'You & '+P[c.squad[0]].short:'Your '+(need+1)+'-Man Side';
   fixture.opponent=opp.map(id=>P[id].short).join(' / ');fixture.stars=opp.map(id=>P[id].name);
   fixture.strength=Math.round(fixture.baseStrength+(meanOvr(w,opp)-ref[0])*.6);
   fixture.teamStrength=Math.round(fixture.baseTeamStrength+(meanOvr(w,c.squad)-ref[1])*.5);
  }
 }else if(fixture.id==='thirdA'||fixture.id==='thirdB'){
  const pool=EW.world.topRanked(w,22);
  opp=rng.shuffle(pool).sort((a,b)=>(P[b].named-P[a].named)).slice(0,5);
  mine=['me',...EW.world.topRanked(w,10,opp)];
  fixture.stars=castNames(w,opp);fixture.opponent='Trial XI: '+castNames(w,opp,2).map(n=>n.split(' ').slice(-1)[0]).join(' & ');
  fixture.strength=Math.round(fixture.baseStrength+(meanOvr(w,opp)-({thirdA:79,thirdB:75})[fixture.id])*.6);
 }else if(fixture.id==='u20'){
  mine=['me',...EW.world.topRanked(w,10)];opp=['sae','sendou','darai','aiku','neru','niou'].filter(id=>P[id]);
 }else if(fixture.stage==='Neo Egoist League'&&w.nel?.clubs[fixture.team]&&w.nel.clubs[fixture.opponent]){
  mine=w.nel.clubs[fixture.team].ids.slice();opp=w.nel.clubs[fixture.opponent].ids.slice();fixture.stars=castNames(w,opp);
  fixture.strength=EW.world.nelClubStrength(w,fixture.opponent);fixture.teamStrength=EW.world.nelClubStrength(w,fixture.team);
 }
 else if(worldStageFor(fixture.stage)==='pro'&&w.nel){
  const clubIds=n=>Object.values(P).filter(q=>!q.isMe&&q.club===n&&['active','external'].includes(q.status)).map(q=>q.id);
  if(/^Japan/.test(fixture.team))mine=['me',...Object.values(P).filter(x=>x.blueLock&&x.status==='active'&&!x.isMe).sort((a,b)=>b.ovr-a.ovr).slice(0,10).map(x=>x.id)];
  else mine=['me',...clubIds(state.run.career.pro?.club||P.me.club)];
  opp=fixture.international?[]:clubIds(fixture.opponent);
  if(!opp.length){const map={'Paris X Gen':'Paris X Gen','Ubers':'Ubers'},key=Object.keys(map).find(k=>fixture.opponent.includes(k));if(key)opp=clubIds(map[key]);}
  if(/Germany/.test(fixture.opponent)&&P.kaiser)opp=['kaiser','ness'].filter(id=>P[id]);
  if(opp.length){const extra=castNames(w,opp,3);fixture.stars=Array.from(new Set([...extra,...(fixture.stars||[])])).slice(0,4);}
 }
 if(!mine&&!opp)return null;
 fixture.cast={mine:mine||['me'],opp:opp||[]};
 return fixture.cast;
}
function worldAfterFixture(fixture,rep){
 const w=ensureWorld(),c=state.run.career;if(!w||!fixture||!rep)return;
 syncMe();
 const rng=EW.rng.current,cast=ensureFixtureCast(fixture),me=w.players.me,beforeRank=me.rank,beforeBid=me.bid;
 const stage=worldStageFor(fixture.stage);
 if(w.stage!==stage&&stage!=='nel'&&stage!=='pro')EW.world.resetStageStats(w,stage);
 let detail=null;
 if((rep.type==='match'||rep.type==='absent')&&cast)detail=EW.world.recordProtagonistMatch(w,rng,cast.mine,cast.opp,rep,{oppStrength:fixture.strength,myStrength:fixture.teamStrength,oppName:fixture.opponent,myName:fixture.team,nel:stage==='nel',absent:rep.type==='absent'});
 if(stage==='first'){
  const r=c.fixtures.slice(0,c.fixtureIndex).filter(f=>f.stage==='First Selection').length;
  if(w.teams[fixture.team]&&w.teams[fixture.opponent])EW.world.recordFirstSelectionResult(w,fixture.team,fixture.opponent,rep.teamGoals||0,rep.oppGoals||0);
  EW.world.playFirstSelectionRound(w,rng,r);
 }else if(stage==='nel'&&w.nel){
  const mc=w.nel.clubs[fixture.team],oc=w.nel.clubs[fixture.opponent];
  if(mc&&oc){EW.world.applyResult(mc,rep.teamGoals||0,rep.oppGoals||0);EW.world.applyResult(oc,rep.oppGoals||0,rep.teamGoals||0);}
  EW.world.playNELRound(w,rng,fixture.team,fixture.opponent);
 }else if(stage!=='pro'){
  EW.world.backgroundRound(w,rng,{exclude:[...(cast?.mine||[]),...(cast?.opp||[])]});
 }
 const cuts={goal100:112,'2v2':92,'3v3':75,'4v4':60,thirdA:48};
 if(cuts[fixture.id])EW.world.cull(w,rng,cuts[fixture.id],fixture.stage,[...(c.squad||[]),...(cast?.opp||[])]);
 EW.world.computeRankings(w);
 let drama=[];
 if(stage==='nel'&&w.nel){drama=EW.market.updateAll(w,rng);c.bid=me.bid;c.bidHistory.push(c.bid);c.bidClub=me.bidClub;}
 c.rankHistory=(c.rankHistory||[]).concat([{fx:c.fxNo||0,rank:me.rank,of:w.rankings.length,stage:fixture.stage}]).slice(-80);
 rep.rankBefore=beforeRank;rep.rankAfter=me.rank;rep.rankOf=w.rankings.length;
 if(stage==='nel'){rep.bidBefore=beforeBid;rep.bidAfter=me.bid;rep.marketPos=EW.market.position(w,'me');rep.cutoff=EW.market.cutoff(w);}
 rep.scorers=detail?.scorers||null;rep.oppScorers=detail?.oppScorers||null;rep.standout=detail?.standout||null;
 rep.news=drama.map(d=>d.text);
 if(beforeRank&&me.rank&&rep.type==='match'){
  const mv=beforeRank-me.rank,scale=Math.max(3,w.rankings.length/40),conf=clamp(Math.round(mv/scale),-3,4);
  if(conf)state.run.confidence=clamp(state.run.confidence+conf,0,100);
 }
 c.bestRank=Math.min(c.bestRank||999,me.rank||999);
 relationsAfterMatch(fixture,rep);
 Object.entries(relStore()).forEach(([id,r])=>{if(w.players[id]?.status==='eliminated'&&!r.eliminated){r.eliminated=true;EW.relationships.adjust(r,{});if(r.rivalry>=40||r.trust>=55){const l=w.players[id].name+', your '+(r.rivalry>=40?'rival':'partner')+', has been eliminated.';(c.pendingDrama=c.pendingDrama||[]).push(l);careerLog(l);}}});
 rep.dramaLines=(c.pendingDrama||[]).slice();c.pendingDrama=[];
 narrativeAfterFixture(fixture,rep,beforeRank);
 c.lastObjective=rep.objective;
 mainRival();
}
function qualificationStatus(){
 const c=state.run.career,w=worldOf(),f=currentFixture();if(!c||!w||!f)return null;
 if(c.pro&&f.pro)return proStatusLine();
 const me=w.players.me,total=w.rankings.length;
 if(f.stage==='First Selection'&&w.teams[me.team]){
  const table=EW.world.standings(w,5),pos=table.findIndex(t=>t.name===me.team)+1,top=EW.world.teamTopScorer(w,w.teams[me.team]);
  const lines=[me.team+' '+pos+(pos===1?'st':pos===2?'nd':pos===3?'rd':'th')+' in Building 5 ('+w.teams[me.team].pts+' pts) — top 2 qualify',
   (top&&top.id==='me'?'You lead your team in goals ('+me.ss.g+')':'Team top scorer: '+(top?top.short+' ('+top.ss.g+')':'—')+' · you '+me.ss.g),
   'Ego\'s evaluation: #'+me.rank+' of '+total+' (top 24 survive individually)'];
  const safe=pos<=2||(top&&top.id==='me')||me.rank<=24;
  return{tone:safe?'safe':'danger',label:safe?'ON COURSE':'AT RISK',lines};
 }
 if(f.stage==='Second Selection'){
  const next={goal100:112,'2v2':92,'3v3':75,'4v4':60,world5:56}[f.id];
  return{tone:me.rank<=(next||60)*.7?'safe':'warn',label:'SURVIVAL',lines:['Blue Lock rank #'+me.rank+' of '+total,next?'Field shrinks to ~'+next+' after this stage':'Exhibition: no cut',f.id==='goal100'?'Individual gate: 100 goals or elimination':'Lose and the winners decide whether to take you']};
 }
 if(f.stage==='Third Selection'||f.stage==='U-20 Match'){
  const tone=me.rank<=14?'safe':me.rank<=30?'warn':'danger';
  return{tone,label:me.rank<=14?'IN THE XI':me.rank<=30?'BORDERLINE':'OUTSIDE',lines:['Blue Lock rank #'+me.rank+' of '+total,'U-20 squad: top 14 certain, 15–30 borderline','Lose the U-20 match and the project ends']};
 }
 if(f.stage==='Neo Egoist League'&&w.nel){
  const pos=EW.market.position(w,'me'),cut=EW.market.cutoff(w),gap=me.bid-cut,left=c.fixtures.filter((x,i)=>i>=c.fixtureIndex&&x.stage==='Neo Egoist League').length;
  return{tone:pos<=18?'safe':pos<=EW.market.QUALIFY?'warn':'danger',label:pos<=EW.market.QUALIFY?'INSIDE TOP 23':'OUTSIDE TOP 23',lines:['Auction position #'+pos+' · ¥'+me.bid+'m','Cutoff (23rd): ¥'+cut+'m · '+(gap>=0?'+':'')+gap+'m',left+' NEL fixture'+(left===1?'':'s')+' left']};
 }
 return null;
}

// ===== RELATIONSHIPS (src/engine/relationships.js) =====
function relStore(){const c=state.run.career;if(!c)return{};c.relations=c.relations||{};return c.relations;}
function relationFor(id,peek){
 const w=worldOf(),p=w?.players[id];if(!p||p.isMe)return null;
 const store=relStore();if(!store[id]){if(peek)return null;store[id]=EW.relationships.create(p,w.players.me);}
 const r=store[id];if(p.status==='eliminated'&&!r.eliminated){r.eliminated=true;EW.relationships.adjust(r,{});}
 return r;
}
function relationBars(rel){
 const ax=[['respect','RESPECT'],['rivalry','RIVALRY'],['compat','COMPATIBILITY'],['trust','TRUST'],['hostility','HOSTILITY']];
 return'<div class="rel-bars">'+ax.map(([k,l])=>'<div class="rel-bar '+k+'"><span>'+l+'</span><i><b style="width:'+Math.round(rel[k])+'%"></b></i><em>'+Math.round(rel[k])+'</em></div>').join('')+'</div>';
}
function relAdjust(id,delta,momentText){
 const r=relationFor(id);if(!r)return null;const before=r.status;
 EW.relationships.adjust(r,delta||{});
 const f=currentFixture();
 if(momentText)EW.relationships.moment(r,momentText,{stage:f?.stage||'',fx:state.run.career?.fxNo||0});
 if(r.status!==before)onStatusChange(id,r,before);
 return r;
}
function onStatusChange(id,r,before){
 const c=state.run.career,p=worldOf()?.players[id];if(!c||!p)return;
 const notable=['Rival','Respected Rival','Nemesis','Partner','Trusted Partner','Strained','Conquered Rival'];
 if(!notable.includes(r.status))return;
 const line=p.name+' is now your '+r.status.toLowerCase()+'.';
 c.pendingDrama=(c.pendingDrama||[]).concat([line]);careerLog(line);
 c.flags=c.flags||{};
 if(/Rival|Nemesis/.test(r.status)&&!c.flags.firstRival){c.flags.firstRival=id;addMilestone('rival','First serious rival: '+p.name+'.');}
 if(/Partner/.test(r.status)&&!c.flags.firstPartner){c.flags.firstPartner=id;addMilestone('partner','First real partnership: '+p.name+'.');}
}
function mainRival(){
 const w=worldOf();if(!w)return null;const store=relStore();
 const best=Object.entries(store).filter(([id,r])=>r.rivalry>=30&&w.players[id]).sort((a,b)=>(b[1].rivalry+(b[1].eliminated?-40:0))-(a[1].rivalry+(a[1].eliminated?-40:0)))[0];
 if(!best)return null;const c=state.run.career;c.rival=w.players[best[0]].name;
 return{id:best[0],name:w.players[best[0]].name,status:best[1].status,rel:best[1]};
}
function relationsAfterMatch(fixture,rep){
 const w=worldOf(),c=state.run.career;if(!w||!fixture?.cast||rep.type!=='match')return;
 const mates=fixture.cast.mine.filter(id=>id!=='me'&&(w.players[id]?.named||relStore()[id])),opps=fixture.cast.opp.filter(id=>w.players[id]?.named||relStore()[id]);
 const res=rep.result==='WIN'?1:rep.result==='LOSS'?-1:0,myDef=(rep.tackles||0)+(rep.interceptions||0)+(rep.blocks||0)+(rep.clearances||0)+(rep.recoveries||0);
 const W=weaponsState(),famTags=EW.weapons.FAMILIES[W?.primary?.family]?.tags||[],weaponUses=(rep.contributionLabels||[]).filter(l=>(OUTCOME_TAGS[l]||[]).some(t=>famTags.includes(t))).length;
 c.lastAssistedBy=null;
 mates.forEach(id=>{
  const r=relationFor(id);if(!r)return;r.enc.with++;const pers=EW.relationships.persOf(w.players[id]);
  const fed=(rep.scorers||[]).filter(s=>s.id===id&&s.assist==='me').length,fedMe=(rep.scorers||[]).filter(s=>s.id==='me'&&s.assist===id).length;
  const d={trust:res>0?2:0,compat:res>0?1:0};
  if(fed){d.trust+=6*fed;d.compat+=4*fed;r.enc.assistsTo+=fed;}
  if(fedMe){d.trust+=4;d.compat+=3;r.enc.assistsFrom+=fedMe;c.lastAssistedBy=id;}
  if(rep.rating>=8)d.respect=4;if(rep.rating<5.8)d.respect=-3;
  if(pers.selfish>.8&&(rep.goals||0)>0&&!fedMe)d.rivalry=3;
  relAdjust(id,d,fed?'Scored from your pass vs '+fixture.opponent+'.':fedMe?'Set up your goal vs '+fixture.opponent+'.':null);
 });
 opps.forEach(id=>{
  const r=relationFor(id);if(!r)return;r.enc.against++;const q=w.players[id],pers=EW.relationships.persOf(q);
  if(res>0)r.enc.wins++;else if(res<0)r.enc.losses++;
  const d={rivalry:2+(rep.goals||0)*4*(.6+pers.pride*.6),respect:(rep.goals||0)*3+(rep.rating>=7.8?4:0)};
  const attacker=['CF','WG','AM'].includes(q.pos);
  if(isDefensiveRole()&&attacker&&myDef>=4){d.rivalry+=3;d.respect+=4;}
  if(rep.standout?.id===id&&rep.rating<6.2){d.rivalry+=5;d.respect-=5;c.flags=c.flags||{};c.flags['beatenBy_'+id]=true;}
  if(rep.rating>=8.2&&res>0&&pers.pride>.7){d.hostility=4;}
  if(weaponUses>=2&&pers.analytic>=.6)d.read=1;
  const txt=(rep.goals||0)>=2?'You scored '+rep.goals+' against them.':rep.standout?.id===id&&rep.rating<6.2?'They dominated you.':res>0&&rep.rating>=7.8?'You beat them, and played well doing it.':null;
  relAdjust(id,d,txt);
 });
 // Ranking overtakes: named players you pass notice you.
 Object.entries(relStore()).forEach(([id,r])=>{const q=w.players[id];if(!q||q.status!=='active'||!q.rank||!q.prevRank)return;const me=w.players.me;
  if(me.prevRank>q.prevRank&&me.rank<q.rank){const pers=EW.relationships.persOf(q);relAdjust(id,{rivalry:3+pers.pride*4},'You overtook them in the rankings.');}});
}
function onDuelResult(id,key,approach){
 const w=worldOf(),c=state.run.career,q=w?.players[id];const r=relationFor(id);if(!r||!q)return;const pers=EW.relationships.persOf(q);
 r.enc.duels++;c.flags=c.flags||{};
 const won=key==='decisive'||key==='win',lost=key==='beaten'||key==='humiliated';
 if(won){r.enc.duelWins++;delete c.flags['beatenBy_'+id];}
 const d=won?{rivalry:10+pers.pride*6,respect:key==='decisive'?10:6,hostility:key==='decisive'&&pers.pride>.8?6:0,read:approach==='force'&&pers.analytic>=.6?1:0}:lost?{rivalry:9,respect:key==='humiliated'?-8:-3}:{rivalry:5,respect:3};
 if(lost)c.flags['beatenBy_'+id]=true;
 const say=won?EW.relationships.line(q,'lostTo'):lost?EW.relationships.line(q,'beatYou'):'';
 relAdjust(id,d,(won?'You won a duel':lost?'They won a duel':'A drawn duel')+(say?': "'+say+'"':'.'));
 if(c.flags.decisive===id){
  delete c.flags.decisive;
  if(won){r.arc='conquered';q.pot=Math.max(q.ovr,q.pot-2);raisePotential(2);state.run.confidence=clamp(state.run.confidence+8,0,100);addMilestone('rivalry','Settled the rivalry with '+q.name+' in a decisive duel.');EW.world.addNews(w,(state.run.name||'An egoist')+' wins the decisive duel against '+q.name+'.','star');}
  else if(lost){r.arc='lost';q.pot=Math.min(99,q.pot+2);state.run.confidence=clamp(state.run.confidence-8,0,100);addMilestone('setback','Lost the decisive duel to '+q.name+'. The rivalry now defines them.');EW.world.addNews(w,q.name+' wins the decisive duel against '+(state.run.name||'their rival')+'.','star');}
  EW.relationships.adjust(r,{});
 }
}
function onDraftChoice(id,others){
 relAdjust(id,{trust:12,compat:6,respect:4},'You chose them to join your side.');
 const p=worldOf()?.players[id];if(p)state.run.career.pendingDrama=(state.run.career.pendingDrama||[]).concat(['"'+EW.relationships.line(p,'partner')+'" — '+p.short]);
 others.forEach(o=>relAdjust(o,{respect:-4,rivalry:10,hostility:4},'You picked someone else over them.'));
}
function onChosenByWinners(ids){ids.forEach(id=>relAdjust(id,{trust:8,respect:6},'They chose you after beating you.'));}
function relationMatchModifier(fixture){
 const w=worldOf();if(!w||!fixture?.cast)return null;const store=relStore(),temp=state.run.career?.tempMatchBonus||{};
 const mates=fixture.cast.mine.filter(id=>store[id]),opps=fixture.cast.opp.filter(id=>store[id]);
 let create=1,assistDown=1,star=1,card=1;
 mates.forEach(id=>{const r=store[id],pers=EW.relationships.persOf(w.players[id]);if(/Partner/.test(r.status))create*=1+r.compat/400;if(r.hostility>=45&&pers.selfish>=.7)assistDown*=.88;});
 opps.forEach(id=>{const r=store[id],pers=EW.relationships.persOf(w.players[id]);if(r.rivalry>=50){star*=1.06;if(pers.volatility>.6)card*=1.12;}});
 const perf=temp.performance||0,cardRisk=temp.cardRisk?1.4:1,errDown=temp.errorDown?.8:1;
 return(tags,name)=>{let m=1;const neg=tags.includes('neg');
  if(!neg&&(tags.includes('create')||tags.includes('pass')))m*=create;
  if(name==='Assist')m*=assistDown;if(tags.includes('star')&&!neg)m*=star;if(tags.includes('card'))m*=card*cardRisk;
  if(neg)m*=Math.max(.5,1-perf*2)*errDown;else if(!tags.includes('quiet'))m*=1+perf*2;
  return m;};
}
function relationSlices(opts,fixture,total){
 const w=worldOf();if(!w||!fixture?.cast)return;const store=relStore(),fam=weaponsState()?.primary?.family;
 const pm=pressureMods(),am=arcMods(fixture),comboMult=(pm?.combo||1)*(am?.combo||1);
 const mates=fixture.cast.mine.filter(id=>store[id]&&w.players[id]);
 const ranked=mates.map(id=>({id,r:store[id],sl:EW.partnerships.slice(store[id],w.players[id],fam,total)})).filter(x=>x.sl).sort((a,b)=>(b.r.partnership.stage-a.r.partnership.stage)||(b.r.compat-a.r.compat));
 if(ranked.length){const sl=ranked[0].sl;opts.push(weighted(sl.name,sl.desc,sl.weight*comboMult,{},sl.name.toUpperCase().slice(0,14),{contrib:sl.contrib,tags:sl.tags,partner:sl.partner,special:true}));return;}
 const partner=mates.filter(id=>/Partner/.test(store[id].status)||(store[id].partnership?.stage||0)>=1).sort((a,b)=>store[b].compat-store[a].compat)[0];
 if(!partner)return;const p=w.players[partner],r=store[partner];
 opts.push(weighted('Combination Play','A one-two with '+p.short+' rips the defence open.',total*.02*(r.compat/60)*comboMult,{},'COMBO '+p.short.toUpperCase().slice(0,8),{contrib:{keyPasses:1,assists:1,bonusRating:.75},tags:['pass','create','combo'],partner}));
}
function counterPressureFor(fixture){
 const w=worldOf(),W=weaponsState();if(!w||!W?.primary||!fixture?.cast)return null;const store=relStore();let v=0;
 fixture.cast.opp.forEach(id=>{const r=store[id];if(!r)return;const pers=EW.relationships.persOf(w.players[id]);v=Math.max(v,pers.analytic*Math.min(1,(r.read||0)/6)*.5+Math.min(.25,(r.enc?.counters||0)*.08));});
 return v?{[W.primary.family]:v}:null;
}
function partnershipHtml(id,r,p){
 const ps=r.partnership||{};if(!ps.stage&&!r.formerPartnerBroken)return'';
 const next=EW.partnerships.XP[ps.stage+1],pct=next?Math.min(100,Math.round(ps.xp/next*100)):100;
 const tech=ps.stage>=4?EW.partnerships.techniqueFor(p,weaponsState()?.primary?.family):null;
 return'<div class="partner-box"><span class="kicker">PARTNERSHIP</span><strong>'+esc(EW.partnerships.STAGES[ps.stage]||'Broken')+(r.formerPartnerBroken&&!ps.stage?' (ended)':'')+'</strong><i class="pbar"><b style="width:'+pct+'%"></b></i>'+(tech?'<em>Signature: '+esc(tech.name)+' — '+esc(tech.desc)+'</em>':ps.stage>=3?'<em>Combination play unlocked on the wheel.</em>':'')+(ps.tension>=3?'<em class="danger">Tension is building.</em>':'')+'</div>';
}
function renderRivals(){
 const box=$('#rivalsContent');if(!box)return;const w=worldOf(),store=relStore();
 if(!w){box.innerHTML='<div class="empty-state">Start a career to meet your rivals.</div>';return;}
 const list=Object.entries(store).map(([id,r])=>({id,r,p:w.players[id]})).filter(x=>x.p).sort((a,b)=>(b.r.rivalry+b.r.trust+b.r.compat/2)-(a.r.rivalry+a.r.trust+a.r.compat/2));
 if(!list.length){box.innerHTML='<div class="empty-state">Nobody knows your name yet. Play against named egoists to start relationships.</div>';return;}
 box.innerHTML=list.map(({id,r,p})=>{const e=r.enc;return'<article class="rival-card '+(r.status||'').toLowerCase().replace(/\s+/g,'-')+'"><button type="button" class="rival-head" data-player="'+esc(id)+'">'+portraitHtml(id,r.rivalry>=55?'confident':r.trust>=55?'elated':'neutral',56)+'<div><span class="kicker">'+esc(EW.relationships.identities(r).join(' · '))+'</span><h3>'+esc(p.name)+'</h3><small>'+esc(EW.world.GROUP_LABEL[p.pos])+' · '+esc(p.club||p.team||'')+' · OVR '+Math.round(p.ovr)+(p.rank&&p.status==='active'?' · #'+p.rank:'')+'</small></div><span class="rival-quote">'+(r.rivalry>=50?'“'+esc(EW.relationships.line(p,'rival'))+'”':'')+'</span></button>'+relationBars(r)+'<div class="rival-meta"><span>Played with <b>'+e.with+'</b></span><span>Against <b>'+e.against+'</b> ('+e.wins+'W '+e.losses+'L)</span><span>Duels <b>'+e.duelWins+'/'+e.duels+'</b></span><span>Assists to/from <b>'+e.assistsTo+'/'+e.assistsFrom+'</b></span>'+((r.read||0)>=2?'<span class="read">Has read your weapon ('+r.read+')</span>':'')+((r.enc.counters||0)?'<span class="read">Evolved to beat you ×'+r.enc.counters+'</span>':'')+'</div>'+partnershipHtml(id,r,p)+intentRivalHtml(r)+rivalryRecordHtml(r)+(r.moments.length?'<div class="profile-timeline">'+r.moments.slice(-4).reverse().map(m=>'<div class="timeline-row"><span>'+esc(m.stage||'')+'</span><strong>'+esc(m.text)+'</strong></div>').join(''):'')+(r.moments.length?'</div>':'')+'</article>';}).join('');
}
// ===== EVENT DIRECTOR (src/engine/director.js) =====
function directorContext(fixture){
 const c=state.run.career,w=worldOf();if(!c||!w)return null;
 const cast=ensureFixtureCast(fixture)||{mine:[],opp:[]},me=w.players.me,s=currentStats();
 const ranked=ATTR_KEYS.filter(k=>k!=='ego'&&k!=='weakFoot').map(k=>[k,s[k]]).sort((a,b)=>a[1]-b[1]),label=k=>(ATTRS.find(a=>a[0]===k)||[k,k])[1].toLowerCase();
 const nel=w.nel&&fixture.stage==='Neo Egoist League'?(()=>{const board=EW.market.leaderboard(w),pos=board.findIndex(p=>p.id==='me')+1;return{pos,cutoff:EW.market.cutoff(w),bid:me.bid,bidClub:me.bidClub,club:me.club,left:c.fixtures.filter((x,i)=>i>=c.fixtureIndex&&x.stage==='Neo Egoist League').length,near:board.slice(Math.max(0,pos-3),pos+2).map(p=>p.id).filter(id=>id!=='me')};})():null;
 const q=qualificationStatus(),hist=c.events||{};
 const atRisk=!!q&&q.tone==='danger'&&(fixture.stage!=='First Selection'||c.fixtures.filter((x,i)=>i>=c.fixtureIndex&&x.stage==='First Selection').length<=2);
 return{pro:c.pro||null,world:w,stage:fixture.stage,worldStage:worldStageFor(fixture.stage),fxNo:c.fxNo||0,importance:fixture.importance||1,rank:me.rank,prevRank:me.prevRank,total:w.rankings.length,
  lastRating:c.recentRatings?.slice(-1)[0],ratings:c.recentRatings||[],form:state.run.form,conf:state.run.confidence,fitness:state.run.fitness,role:roleGroup(),myPos:me.pos,
  egoStyle:state.run.selections.egoStyle?.name||'',mates:cast.mine.filter(id=>id!=='me'),opps:cast.opp,rels:relStore(),players:w.players,flags:c.flags||{},
  last:hist.last||{},counts:hist.counts||{},lastCat:hist.lastCat,lastSceneFx:hist.lastSceneFx,W:weaponsState(),stats:s,
  weakKey:ranked[0][0],weakLabel:label(ranked[0][0]),strongKey:ranked[ranked.length-1][0],nel,atRisk,riskText:q?q.lines.join(' · ')+'. If this goes wrong, your run could end.':'',
  lastResult:c.history?.length?(c.history[c.history.length-1].summary||'').split(' ')[0]:null,lastObjective:c.lastObjective,lastAssistedBy:c.lastAssistedBy};
}
function maybeScene(){
 const c=state.run.career,f=currentFixture();if(!c||!f||c.report||c.pendingDecision||c.sceneChecked)return;
 c.sceneChecked=true;if(f.type!=='match'||injuryBlocksFixture(f)){save();return;}
 const ctx=directorContext(f);if(!ctx)return;
 const fromArc=arcScene();
 const n=narrative(),majorLive=EW.arcs.active(n).some(a=>a.major&&a.stage>=1),recent=(c.events?.lastSceneFx??-9)>=(c.fxNo||0)-1;
 const sc=fromArc||((recent||majorLive)&&R()<.55?null:EW.director.choose(ctx,EW.rng.current));
 if(sc)c.pendingDecision=Object.assign({type:'scene'},sc);
 save(); // persist the decision so a reload cannot re-roll the scene
}
function oddsBar(d){return'<i class="odds-bar" aria-hidden="true"><b class="s" style="width:'+(d.success*100)+'%"></b><b class="m" style="width:'+(d.mixed*100)+'%"></b><b class="f" style="width:'+(d.failure*100)+'%"></b></i>';}
function choiceCardHtml(raw){
 const ch=EW.decisions.normalizeChoice(raw),t=EW.decisions.TIERS[ch.risk];
 return'<button type="button" class="draft-card choice-card risk-'+ch.risk+'" data-choice="'+esc(ch.key)+'"><span class="risk-tag" style="--risk:'+t.color+'">'+t.label.toUpperCase()+(ch.irreversible?' · IRREVERSIBLE':'')+'</span><strong>'+esc(ch.label)+'</strong><span>'+esc(ch.hint||'')+'</span>'+(ch.reward?'<em class="reward">Reward: '+esc(ch.reward)+'</em>':'')+(ch.failHint?'<em class="danger">If it fails: '+esc(ch.failHint)+'</em>':ch.risk==='extreme'?'<em class="danger">Failure is severe.</em>':'')+'<b class="odds">'+esc(EW.decisions.label(ch))+'</b>'+oddsBar(ch.dist)+'</button>';
}
function renderSceneDecision(box,d){
 const w=worldOf(),p=d.actor?w?.players[d.actor]:null,r=p?relationFor(p.id,true):null;
 const stage=typeof sceneStageHtml==='function'?sceneStageHtml(d,p,r):'';
 box.innerHTML='<span class="kicker">'+esc(d.cat.toUpperCase())+(d.major?' · MAJOR':'')+(d.arcLabel?' · '+esc(d.arcLabel):'')+'</span><h3>'+esc(d.title)+'</h3>'+stage+(p&&!stage?'<button type="button" class="scene-actor" data-player="'+esc(p.id)+'"><strong>'+esc(p.name)+'</strong><span>'+esc(r?r.status:(EW.data.PERSONALITIES[p.pers]||{}).label||'')+' · OVR '+Math.round(p.ovr)+'</span></button>':'')+'<p>'+esc(d.text)+'</p><div class="draft-grid">'+d.choices.map(choiceCardHtml).join('')+'</div>';
}
function chooseScene(key){
 const c=state.run.career,d=c?.pendingDecision;if(!d||d.type!=='scene'||state.run.mode==='sceneSpin')return;
 const ch=d.choices.find(x=>x.key===key);if(!ch)return;
 state.run.pendingScene={scene:d,choice:ch};delete state.run.selections.sceneOutcome;state.run.mode='sceneSpin';wheelRotation=0;save();renderAll();clickSound();
}
function sceneStage(){
 const ps=state.run.pendingScene;
 const ch=ps?EW.decisions.normalizeChoice(ps.choice):EW.decisions.normalizeChoice({odds:.5,label:'?'});
 const title=ps?.scene?.title||'Decision';
 // Wheel weights ARE the probabilities: the segment sizes equal the advertised odds.
 return{key:'sceneOutcome',chapter:'DECISION · '+title.toUpperCase(),name:ch.label,prompt:EW.decisions.TIERS[ch.risk].label+' choice — '+EW.decisions.label(ch)+'.',mode:'weights',options:EW.decisions.wheelOptions(ch,weighted)};
}
function resolveSceneOutcome(outcome){
 const c=state.run.career,ps=state.run.pendingScene;if(!c||!ps||!outcome)return;
 const tier=outcome.meta?.tier||'mixed',d=ps.scene,eff=Object.assign({},ps.choice[tier]||{});
 if(eff.arc)eff.arc=d.arcId?Object.assign({id:d.arcId},eff.arc):null;
 if(d.arcId&&!eff.arc)eff.arc={id:d.arcId,note:ps.choice.label+' ('+outcome.name.toLowerCase()+')'};
 applySceneEffects(eff,d.actor);
 c.riskLog=(c.riskLog||[]).concat([{risk:EW.decisions.normalizeChoice(ps.choice).risk,tier,fx:c.fxNo||0}]).slice(-80);
 c.events=c.events||{history:[],last:{},counts:{}};const h=c.events;
 h.last[d.id]=c.fxNo||0;h.counts[d.id]=(h.counts[d.id]||0)+1;h.lastCat=d.cat;h.lastSceneFx=c.fxNo||0;
 h.history.push({id:d.id,actor:d.actor,choice:ps.choice.key,tier,fx:c.fxNo||0,stage:currentFixture()?.stage||''});h.history=h.history.slice(-80);
 if(d.actor)relAdjust(d.actor,{},d.title+': '+ps.choice.label+' ('+outcome.name.toLowerCase()+').');
 careerLog(d.title+' — '+ps.choice.label+': '+outcome.name+'.');
 c.lastScene={title:d.title,choice:ps.choice.label,result:outcome.name,text:eff.text||''};
 c.pendingDecision=null;
}
function awakenEgo(actor){
 const W=weaponsState();if(!W)return;const ego=state.run.selections.egoStyle?.name||'Ego',q=actor?worldOf()?.players[actor]:null;
 if(W.awakened){W.awakened.level=Math.min(3,(W.awakened.level||1)+1);return;}
 W.awakened={name:ego+' Awakening',family:W.primary?.family||'adapt',level:1,against:q?.name||null,fx:state.run.career?.fxNo||0};
 careerLog('EGO AWAKENING: '+W.awakened.name+' unlocked.');
}
function forceEvolution(){
 const W=weaponsState();if(!W?.primary||W.primary.tier>=3)return null;
 const slot=W.primary,name=EW.weapons.evolutionName(slot);slot.tier++;slot.xp=Math.max(slot.xp,EW.weapons.LEVELS[Math.min(4,slot.tier+1)]);slot.level=EW.weapons.levelFor(slot.xp);
 const ev={slot:'primary',family:slot.family,base:slot.name,name,tier:slot.tier,how:'a breakthrough'};W.evolutions.push(ev);
 addMilestone('evolution',slot.name+' evolved into '+name+' through a breakthrough.');careerLog('Weapon evolution: '+name+'.');return ev;
}
function swapPrimarySecondary(){
 const sel=state.run.selections,W=weaponsState();if(!sel.primaryWeapon||!sel.secondaryWeapon||!W)return;
 const pw=sel.primaryWeapon;sel.primaryWeapon=sel.secondaryWeapon;sel.secondaryWeapon=pw;
 const wp=W.primary;W.primary=W.secondary;W.secondary=wp;careerLog('Identity change: '+sel.primaryWeapon.name+' is now your primary weapon.');
}
function applySceneEffects(eff,actor){
 const c=state.run.career;if(!c||!eff)return;c.flags=c.flags||{};state.run.lastChanges={};
 if(eff.conf)state.run.confidence=clamp(state.run.confidence+eff.conf,0,100);
 if(eff.form)state.run.form=clamp(state.run.form+eff.form,-3,3);
 if(eff.fitness)state.run.fitness=clamp(state.run.fitness+eff.fitness,EW.injuries.FITNESS_FLOOR,100);
 Object.entries(eff.stats||{}).forEach(([k,v])=>changeStat(k,v));
 if(eff.potential)raisePotential(eff.potential);
 if(eff.rel&&actor)relAdjust(actor,eff.rel);
 Object.entries(eff.relOther||{}).forEach(([id,dl])=>relAdjust(id,dl));
 if(eff.flag&&actor){const r=relationFor(actor);if(r)r.noticed=true;}
 if(eff.clearFlag)delete c.flags[eff.clearFlag];
 if(eff.temp){c.tempMatchBonus=c.tempMatchBonus||{};Object.entries(eff.temp).forEach(([k,v])=>c.tempMatchBonus[k]=(c.tempMatchBonus[k]||0)+v);}
 if(eff.duelForce)c.forceDuel=eff.duelForce;
 if(eff.decisive)c.flags.decisive=eff.decisive;
 if(eff.duelBonus){c.duelBonus=c.duelBonus||{};Object.entries(eff.duelBonus).forEach(([k,v])=>c.duelBonus[k]=(c.duelBonus[k]||0)+v);}
 if(eff.adaptBonus){c.adaptBonus=c.adaptBonus||{};Object.entries(eff.adaptBonus).forEach(([k,v])=>c.adaptBonus[k]=(c.adaptBonus[k]||0)+v);}
 const W=weaponsState();
 if(eff.xpBonus&&W?.primary){W.primary.xp+=eff.xpBonus;W.primary.level=EW.weapons.levelFor(W.primary.xp);}
 if(eff.xpMult)c.xpMultNext=eff.xpMult;
 if(eff.objective)c.objectiveKey=eff.objective;
 if(eff.readReset){const r=relationFor(eff.readReset);if(r)r.read=0;}
 if(eff.readHalf){const r=relationFor(eff.readHalf);if(r)r.read=Math.floor((r.read||0)/2);}
 if(eff.evolveTrigger)c.evoTriggerNext=true;
 if(eff.milestone)addMilestone('event',eff.milestone);
 if(eff.rivalsNotice)Object.entries(relStore()).forEach(([id,r])=>{if(r.rivalry>=20)relAdjust(id,{rivalry:eff.rivalsNotice});});
 if(eff.bidBoost){const w=worldOf();if(w?.players.me){w.players.me.bid+=eff.bidBoost;c.bid=w.players.me.bid;}}
 if(eff.arc&&eff.arc.id){const n=narrative();EW.arcs.apply(n,eff.arc,null,c.fxNo||0);}
 if(eff.pressure){const n=narrative();Object.entries(eff.pressure).forEach(([k,v])=>{n.pressure[k]=clamp((n.pressure[k]||0)+v,0,100);});}
 if(eff.spawnArc){const n=narrative(),t=EW.arcs.tpl(eff.spawnArc.type);if(t&&!EW.arcs.active(n).some(a=>a.type===t.type))EW.arcs.start(n,t,{actors:eff.spawnArc.actors||['me'],causes:eff.spawnArc.causes||[],pressure:45},c.fxNo||0);}
 if(eff.partnership){const id=eff.partnership.id||actor;const r=id&&relationFor(id);if(r){const before=r.partnership?.stage||0;EW.partnerships.apply(r,eff.partnership);if(eff.partnership.break&&before>0)careerLog('Partnership with '+(worldOf()?.players[id]?.name||id)+' has ended.');}}
 if(eff.npc){const q=worldOf()?.players[eff.npc.id];if(q){if(eff.npc.ovr)q.ovr=Math.min(q.pot+1,q.ovr+eff.npc.ovr);if(eff.npc.form)q.form=clamp(q.form+eff.npc.form,-3,3);}}
 if(eff.awaken)awakenEgo(actor);
 if(eff.evolveNow)forceEvolution();
 if(eff.swapWeapons)swapPrimarySecondary();
 if(eff.xpPenalty&&W?.primary){W.primary.xp=Math.max(0,W.primary.xp-eff.xpPenalty);W.primary.level=EW.weapons.levelFor(W.primary.xp);}
 if(eff.learnFrom){const q=worldOf()?.players[eff.learnFrom];if(q){const lw=addLearnedWeapon(q.name);changeStat(pick(breakthroughStatPool()),2);if(lw)careerLog('Learned '+lw.name+' from '+q.name+'.');}}
 if(eff.moment)queueMoment(Object.assign({actors:actor?['me',actor]:['me']},eff.moment));
 if(eff.managerTrust&&c.pro)c.pro.managerTrust=clamp((c.pro.managerTrust||50)+eff.managerTrust,0,100);
 if(eff.rep&&c.pro)Object.entries(eff.rep).forEach(([k,v])=>{c.pro.reputation[k]=clamp((c.pro.reputation[k]||0)+v,0,100);});
 if(eff.transferRequest&&c.pro)c.pro.transferRequest=true;
 if(eff.money&&c.pro){const id=eff.money.id||('evt-'+(c.fxNo||0)+'-'+eff.money.label);if(eff.money.amount<0)spend(id,eff.money.label,-eff.money.amount,'event');else ledgerAdd(id,eff.money.label||'Event',eff.money.amount,'event');}
 if(eff.obligations&&c.pro)c.pro.obligationsDone+=eff.obligations;
 if(eff.wellbeing&&c.pro)c.pro.wellbeing=clamp(c.pro.wellbeing+eff.wellbeing,0,100);
 if(eff.raise&&c.pro?.contract){c.pro.contract.salary=Math.round(c.pro.contract.salary*(1+eff.raise));careerLog('New salary: '+EW.finances.fmt(c.pro.contract.salary)+' a year.');}
 if(eff.clubTrust){const w=worldOf(),f=currentFixture();(f?.cast?.mine||[]).filter(id=>w.players[id]?.named).forEach(id=>relAdjust(id,{trust:eff.clubTrust}));}
}

// ===== v26 NARRATIVE PRESSURE ENGINE INTEGRATION =====
function narrative(){const c=state.run.career;if(!c)return null;c.narrative=c.narrative||{arcs:[],history:[],pressure:EW.pressure.blank(),flags:{},nextId:1};const n=c.narrative;n.arcs=n.arcs||[];n.history=n.history||[];n.pressure=n.pressure||EW.pressure.blank();n.flags=n.flags||{};n.nextId=n.nextId||1;return n;}
function pressureMods(){const n=narrative();return n?EW.pressure.modifiers(n.pressure,state.run.selections.egoStyle?.name||''):null;}
function arcMods(fixture){const n=narrative(),w=worldOf();if(!n||!w)return null;try{return EW.arcs.modifiers(n,arcContext(fixture||currentFixture(),true));}catch(_){return null;}}
function cutLineFor(stage){return({first:24,second:60,third:30,u20:30,nel:EW.market.QUALIFY,pro:30})[stage]||40;}
function arcContext(fixture,light){
 const c=state.run.career,w=worldOf();if(!c||!w)return null;
 const base=light?{players:w.players,rels:relStore(),stats:currentStats(),W:weaponsState(),opps:fixture?.cast?.opp||[],mates:(fixture?.cast?.mine||[]).filter(id=>id!=='me'),role:roleGroup()}:directorContext(fixture||currentFixture())||{};
 const n=narrative(),pro=c.pro||null;
 return Object.assign(base,{world:w,me:w.players.me,rankings:w.rankings,pressure:n.pressure,pressureMods:pressureMods(),facts:n.lastFacts||null,cutLine:cutLineFor(worldStageFor((fixture||currentFixture())?.stage)),
  recentRatings:c.recentRatings||[],lastRating:(c.recentRatings||[]).slice(-1)[0],pro,fxNo:c.fxNo||0,worldStage:worldStageFor((fixture||currentFixture())?.stage),role:roleGroup(),
  lastChanceFixture:!!(fixture&&base.atRisk),bestMateTrust:Math.max(0,...(base.mates||[]).map(id=>relStore()[id]?.trust||0))});
}
/** Facts about the match that just happened, used by pressure, arcs and partnerships. */
function matchFacts(fixture,rep,beforeRank){
 const w=worldOf(),c=state.run.career,me=w.players.me,cast=fixture.cast||{mine:[],opp:[]};
 const W=weaponsState(),famTags=EW.weapons.FAMILIES[W?.primary?.family]?.tags||[],labels=rep.contributionLabels||[];
 const weaponUses=labels.filter(l=>(OUTCOME_TAGS[l]||[]).some(t=>famTags.includes(t))&&!(OUTCOME_TAGS[l]||[]).includes('neg')).length;
 const weaponFails=labels.filter(l=>(OUTCOME_TAGS[l]||[]).includes('neg')&&(OUTCOME_TAGS[l]||[]).some(t=>(EW.weapons.FAMILIES[W?.primary?.family]?.neg||[]).includes(t))).length;
 const oppNamed=cast.opp.filter(id=>w.players[id]?.named),mateNamed=cast.mine.filter(id=>id!=='me'&&w.players[id]?.named);
 const analytic=oppNamed.some(id=>EW.relationships.persOf(w.players[id]).analytic>=.6&&(relStore()[id]?.read||0)>=3);
 const assistsTo={};(rep.scorers||[]).forEach(s=>{if(s.assist==='me'&&s.id!=='me')assistsTo[s.id]=(assistsTo[s.id]||0)+1;});
 const assistedBy=(rep.scorers||[]).find(s=>s.id==='me'&&s.assist&&s.assist!=='me')?.assist||null;
 const losses=(c.history||[]).slice(-3).filter(h=>/^LOSS/.test(h.summary||'')).length;
 const overtakenBy=Object.keys(relStore()).find(id=>{const q=w.players[id];return q?.rank&&q.prevRank&&me.prevRank&&q.prevRank>me.prevRank&&q.rank<me.rank&&relStore()[id].rivalry>=30;})||null;
 const overtook=Object.keys(relStore()).find(id=>{const q=w.players[id];return q?.rank&&q.prevRank&&me.prevRank&&me.prevRank>q.prevRank&&me.rank<q.rank;})||null;
 if(overtook){const r=relStore()[overtook];if(r){r.overtaken=true;r.enc.overtakes=(r.enc.overtakes||0)+1;}}
 const partnerTension=mateNamed.filter(id=>(relStore()[id]?.partnership?.tension||0)>=3).length;
 return{fx:c.fxNo||0,stage:fixture.stage,result:rep.result,rating:rep.type==='match'?rep.rating:null,goals:rep.goals||0,assists:rep.assists||0,duel:rep.duel||null,flow:!!rep.flow,objective:rep.objective,
  oppIds:oppNamed,mateIds:mateNamed,weaponUses,countered:analytic&&weaponFails>=1,weaponFailed:weaponFails>=2,bigMisses:rep.bigMisses||0,
  lossStreak:losses,rivalOutshone:!!(rep.standout&&rep.standout.side==='opp'&&relStore()[rep.standout.id]?.rivalry>=30&&rep.rating<6.6),
  lostDuel:!!(rep.duel&&['beaten','humiliated'].includes(rep.duel.result)),overtakenBy,overtook,overtakenByRival:!!overtakenBy,
  rankDrop:beforeRank&&me.rank?me.rank-beforeRank:0,atRisk:qualificationStatus()?.tone==='danger',partnerTension,
  hostileTeammates:mateNamed.filter(id=>(relStore()[id]?.hostility||0)>=45).length,assistsTo,assistedBy,importance:fixture.importance||1};
}
function narrativeAfterFixture(fixture,rep,beforeRank){
 const c=state.run.career,w=worldOf(),n=narrative();if(!c||!w||!n||!rep)return;
 const rng=EW.rng.current,lines=[];
 const facts=rep.type==='match'?matchFacts(fixture,rep,beforeRank):{fx:c.fxNo||0,stage:fixture.stage,result:rep.result,rating:null,oppIds:[],mateIds:[],atRisk:qualificationStatus()?.tone==='danger'};
 if(c.pro)Object.assign(facts,proPressureFacts());
 n.lastFacts=facts;
 const delta=EW.pressure.update(n.pressure,facts);
 // Character agency
 try{EW.agency.tick(w,facts,rng).forEach(e=>{if(e.type!=='ambition'||(relStore()[e.id]?.rivalry||0)>=30||(relStore()[e.id]?.trust||0)>=50)lines.push(e.text);});}catch(_){}
 EW.agency.rivalAdaptation(w,relStore(),c.fxNo||0,rng).forEach(e=>{lines.push(e.text);relAdjust(e.id,{rivalry:4},null);});
 // Partnerships
 if(rep.type==='match')(facts.mateIds||[]).forEach(id=>{
  const r=relationFor(id);if(!r)return;const q=w.players[id];
  const linked=(facts.assistsTo[id]||0)+(facts.assistedBy===id?1:0)+(rep.contributionLabels||[]).filter(l=>l.includes(q.short)||l.startsWith('Combination')).length;
  r.enc.linked=(r.enc.linked||0)+linked;
  const ch=EW.partnerships.afterMatch(r,q,{played:true,linked,win:rep.result==='WIN',importance:fixture.importance||1,flow:!!(rep.flowSummary&&rep.flowSummary.feats>0),selfish:(facts.objective==='goals'||facts.objective==='showcase')&&!linked},weaponsState()?.primary?.family);
  if(ch&&ch.to>ch.from){const t=EW.partnerships.STAGES[ch.to];lines.push('Partnership with '+q.name+': '+t+'.');if(ch.to===4){const tech=EW.partnerships.techniqueFor(q,weaponsState()?.primary?.family);addMilestone('partner','Signature technique with '+q.name+': '+tech.name+'.');queueMoment({title:'Signature Technique',tone:'triumph',text:'You and '+q.short+' created '+tech.name+'. '+tech.desc,actors:['me',id]});}}
  else if(ch&&ch.to<ch.from)lines.push('Your partnership with '+q.name+' is slipping.');
 });
 // Arcs
 const ctx=arcContext(currentFixture()||fixture);
 const res=EW.arcs.tick(n,ctx,rng);
 res.started.forEach(a=>{const d=EW.arcs.describe(a);if(a.major)lines.push('New storyline: '+d.label+(a.actors[1]?' — '+(w.players[a.actors[1]]?.name||''):'')+'.');});
 res.advanced.forEach(a=>{const d=EW.arcs.describe(a);if(a.stage>=2)lines.push(d.label+' escalates ('+d.stage+').');});
 res.ended.forEach(a=>{const d=EW.arcs.describe(a);if(a.resolution!=='fizzled')lines.push(d.label+' — '+a.resolution.replace(/_/g,' ')+'.');});
 rep.dramaLines=(rep.dramaLines||[]).concat(lines.slice(0,5));
 rep.pressureDelta=delta;
}
/** Arc scenes take priority over generic director events, within the same pacing budget. */
function arcScene(){
 const c=state.run.career,n=narrative(),f=currentFixture();if(!n||!f)return null;
 const ctx=arcContext(f);if(!ctx)return null;
 const pick=EW.arcs.pendingScene(n,ctx);if(!pick)return null;
 const hist=c.events||{};
 if(!pick.scene.major&&(hist.lastSceneFx??-9)>=(c.fxNo||0)-1&&R()<.75)return null;
 EW.arcs.markShown(pick.arc,c.fxNo||0);
 const t=EW.arcs.tpl(pick.arc.type);
 return{type:'scene',id:'arc:'+pick.arc.type+':'+pick.arc.stage,arcId:pick.arc.id,arcLabel:t.label+' · '+EW.arcs.stageName(pick.arc),cat:pick.scene.cat||'story',actor:pick.scene.actor||null,title:pick.scene.title,text:pick.scene.text,major:!!pick.scene.major||pick.arc.stage>=3,
  choices:pick.scene.choices.map(ch=>EW.decisions.normalizeChoice(ch))};
}
// --- Career-defining moments ---
function queueMoment(m){const c=state.run.career;if(!c)return;c.pendingMoments=(c.pendingMoments||[]).concat([Object.assign({fx:c.fxNo||0,stage:currentFixture()?.stage||''},m)]).slice(-4);c.defining=(c.defining||[]).concat([{title:m.title,text:m.text,tone:m.tone,fx:c.fxNo||0,stage:currentFixture()?.stage||''}]).slice(-20);addMilestone('defining',m.title+': '+m.text);}
function showNextMoment(){
 const c=state.run.career,box=$('#momentModal');if(!box||!c?.pendingMoments?.length||globalThis.__EGOWHEEL_TEST__?.headless)return;
 if(!box.hidden)return;const m=c.pendingMoments[0];
 const portraits=(m.actors||['me']).map(id=>typeof portraitHtml==='function'?portraitHtml(id,m.tone==='tragedy'?'defeated':'elated',96):'').join('<span class="moment-vs">'+(m.actors&&m.actors.length>1?'&amp;':'')+'</span>');
 $('#momentBody').innerHTML='<div class="moment-card '+esc(m.tone||'triumph')+'"><span class="kicker">CAREER-DEFINING MOMENT</span><div class="moment-portraits">'+portraits+'</div><h2>'+esc(m.title)+'</h2><p>'+esc(m.text)+'</p></div>';
 box.hidden=false;if(m.tone==='tragedy'){tone(220,0,.5,.05,'sine',110);}else evolveSound();$('#momentClose').focus();
}
function closeMoment(){const c=state.run.career;$('#momentModal').hidden=true;if(c?.pendingMoments?.length){c.pendingMoments.shift();save();}setTimeout(showNextMoment,250);}
// --- In-match critical moments (risk-tiered decisions resolved on the wheel) ---
function genericCritical(fixture,p){
 const w=worldOf(),star=duelCandidate(fixture)||(fixture.cast?.opp||[]).find(id=>w.players[id])||null;
 const minute=momentMinute(p,p.spinIndex||0),diff=p.ctx.tg-p.ctx.og;
 const ctx=arcContext(fixture);if(!ctx)return null;
 const fakeArc={flags:{},pressure:30};
 const S=star?(w.players[star]?.short||'they'):'their best defender';
 return buildCritical(ctx,fakeArc,star,{title:'Critical Moment — '+minute+"'",text:(diff<0?'You’re a goal down. ':diff===0?'Level, and time is running out. ':'One goal up, and they are throwing everything forward. ')+'The ball breaks to you with '+S+' closing.'});
}
function buildCritical(ctx,arc,actor,flavour){
 // Reuse the template builder from arc-templates via a tiny shim (same odds logic everywhere).
 const t=EW.data.ARC_TEMPLATES.find(x=>x.type==='weapon_counter');
 const fakeCtx=Object.assign({},ctx,{opps:[actor]});
 const fakeArc=Object.assign({stage:3,flags:{}},arc,{actors:['me',actor]});
 const spec=t.critical(fakeCtx,fakeArc);if(!spec)return null;
 return Object.assign(spec,{title:flavour.title,text:flavour.text});
}
function scheduleCritical(p,fixture){
 const n=narrative();if(!n||!fixture?.cast)return null;
 const ctx=arcContext(fixture);if(!ctx)return null;
 const fromArc=EW.arcs.criticalFor(n,ctx),last=(p.targetSpins||6)-1;
 if(fromArc){fromArc.arc.flags.criticalUsedFx=ctx.fxNo;return{arcId:fromArc.arc.id,spec:fromArc.spec,at:Math.max(2,last-1),choice:null,done:false};}
 // Generic clutch moments: decided now, but only fire if the score is close when the moment arrives.
 const imp=fixture.importance||1;
 if(imp>=1.2&&R()<(imp>=1.6?.32:.22))return{arcId:null,spec:null,generic:true,conditional:true,at:Math.max(2,last-1),choice:null,done:false};
 return null;
}
function activeCritical(){
 const p=state.run.pendingMatch,f=currentFixture();if(!p?.critical)return null;
 if(!p.critical.spec&&p.critical.generic){
  if(p.critical.conditional&&Math.abs(p.ctx.tg-p.ctx.og)>1){p.critical.done=true;return null;}
  p.critical.spec=genericCritical(f,p);if(!p.critical.spec){p.critical.done=true;return null;}}
 return p.critical;
}
function criticalStage(){
 const p=state.run.pendingMatch,cr=activeCritical();
 if(!cr)return{key:'crit_none',chapter:'CRITICAL MOMENT',name:'—',prompt:'',mode:'equal',options:[option('—','','common')]};
 if(!cr.choice)return{key:'crit_wait_'+(p.spinIndex||0),chapter:'CRITICAL MOMENT',name:cr.spec.title,prompt:'Choose how you respond below. The wheel then decides with the exact odds shown.',mode:'equal',options:cr.spec.options.map(o=>option(o.label,o.hint,'common',{},EW.decisions.TIERS[EW.decisions.normalizeChoice(o).risk].label.toUpperCase()))};
 const ch=EW.decisions.normalizeChoice(cr.choice);
 return{key:'crit_'+(p.spinIndex||0),chapter:'CRITICAL MOMENT · '+EW.decisions.TIERS[ch.risk].label.toUpperCase(),name:ch.label,prompt:EW.decisions.label(ch)+'.',mode:'weights',options:EW.decisions.wheelOptions(ch,weighted)};
}
/** In Flow, critical-moment odds improve (shown truthfully on the cards and the wheel). */
function flowCritical(o){
 const ch=EW.decisions.normalizeChoice(o),p=state.run.pendingMatch;
 if(!p?.ctx?.flow)return ch;
 const t=EW.decisions.TIERS[ch.risk],s=Math.min(Math.min(.97,t.max+.12),ch.dist.success*1.3+.1);
 return Object.assign({},ch,{dist:EW.decisions.distribution(s,ch.dist.mixed/Math.max(.0001,1-ch.dist.success)),odds:s,flowBoost:true,hint:(ch.hint||'')+' (Flow: odds raised)'});
}
function chooseCritical(key){
 const cr=activeCritical();if(!cr||cr.choice||state.run.mode!=='criticalSpin')return;
 const o=cr.spec.options.find(x=>x.key===key);if(!o)return;cr.choice=flowCritical(o);wheelRotation=0;save();renderAll();clickSound();
}
function resolveCriticalOutcome(outcome){
 const p=state.run.pendingMatch,cr=activeCritical();if(!p||!cr||!cr.choice||!outcome)return;
 const tier=outcome.meta?.tier||'mixed',res=cr.choice[tier]||{},att=roleGroup()!=='def';
 const tags=tier==='success'?(att?['goal','finish','star']:['def','star']):tier==='fail'?['neg','error']:['quiet'];
 applyContribution(p,{name:'Critical: '+cr.choice.label+' ('+outcome.name+')',meta:{contrib:res.contrib||{}}},tags);
 const n=narrative();
 const eff=Object.assign({},res.eff||{});
 if(eff.arc&&cr.arcId)eff.arc=Object.assign({id:cr.arcId},eff.arc);else delete eff.arc;
 applySceneEffects(eff,cr.spec.actor);
 cr.done=true;cr.result=tier;
 p.ctx.timeline.push({m:momentMinute(p,p.spinIndex||0),t:'crit',txt:'CRITICAL ('+EW.decisions.TIERS[cr.choice.risk].label+'): '+cr.choice.label+' — '+outcome.name});
 p.criticalLog=(p.criticalLog||[]).concat([{label:cr.choice.label,risk:cr.choice.risk,tier,odds:cr.choice.dist.success}]);
 const c=state.run.career;c.riskLog=(c.riskLog||[]).concat([{risk:cr.choice.risk,tier,fx:c.fxNo||0}]).slice(-80);
}
function renderCriticalPanel(){
 const box=$('#criticalPanel');if(!box)return;const show=state.run.mode==='criticalSpin';box.hidden=!show;if(!show)return;
 const cr=activeCritical();if(!cr){box.innerHTML='';return;}
 const w=worldOf(),q=w?.players[cr.spec.actor],p=state.run.pendingMatch;
 const head='<div class="crit-head">'+(typeof portraitHtml==='function'?portraitHtml('me',p?.ctx?.flow?'intense':'focused',56,false,p?.ctx?.flow?'flow':'')+'<span class="duel-vs">VS</span>'+portraitHtml(cr.spec.actor,'confident',56,true):'')+'<div><span class="kicker">CRITICAL MOMENT</span><strong>'+esc(cr.spec.title)+'</strong><p>'+esc(cr.spec.text)+'</p></div></div>';
 box.innerHTML=head+(cr.choice?'<p class="duel-chosen">Your choice: <b>'+esc(cr.choice.label)+'</b> — '+esc(EW.decisions.label(cr.choice))+'</p>':'<div class="draft-grid crit-grid">'+cr.spec.options.map(o=>choiceCardHtml(flowCritical(o)).replace('data-choice=','data-critical=')).join('')+'</div>');
}

function proPressureFacts(){return typeof proFacts==='function'?proFacts():{};}
// ===== v26 PROFESSIONAL LIFE (src/engine/pro-career.js, finances.js) =====
function proState(){return state.run.career?.pro||null;}
function ledgerAdd(id,label,amount,cat){const p=proState();return p?EW.finances.add(p.finances,id,label,amount,cat,EW.pro.period(p)):false;}
function spend(id,label,cost,cat){const p=proState();return p?EW.finances.spend(p.finances,id,label,cost,cat,EW.pro.period(p)):false;}
function proCtx(){syncMe();const w=worldOf(),me=w?.players.me;return{ovr:overall(),pot:potentialCeiling(),pos:me?.pos||EW.world.groupOf(state.run.selections.position?.name),form:state.run.form,stress:narrative()?.pressure?.stress||0,bid:state.run.career?.bid||0};}
function proFacts(){
 const p=proState();if(!p||!p.contract)return{};
 const fair=EW.pro.valuation(proCtx(),p)*1000*.33,over=Math.max(0,p.contract.salary-fair)/Math.max(1,fair);
 const obligations=p.sponsors.reduce((t,s)=>t+s.obligations,0)-p.obligationsDone;
 return{expectation:Math.min(16,Math.round(over*20)),mediaHeat:p.reputation.media>55&&(narrative()?.lastFacts?.rating||7)<6.3?8:0,stressLoad:Math.max(0,Math.round(obligations*3+(60-p.wellbeing)/6))};
}
function japanPool(){
 const w=worldOf();if(!w)return['me'];syncMe();
 const ids=Object.values(w.players).filter(p=>p.isMe||(p.blueLock&&p.status==='active')||['sae','sendou','darai','neru','niou'].includes(p.id)).sort((a,b)=>b.ovr-a.ovr).map(p=>p.id);
 return ids;
}
function annotateOffers(offers){
 const w=worldOf();if(!w)return offers;const store=relStore();
 offers.forEach(o=>{const here=Object.values(w.players).filter(q=>q.club===o.club&&q.named&&!q.isMe&&['active','external'].includes(q.status));
  o.rivals=here.filter(q=>(store[q.id]?.rivalry||0)>=40).map(q=>q.name);o.partners=here.filter(q=>(store[q.id]?.trust||0)>=55||(store[q.id]?.partnership?.stage||0)>=2).map(q=>q.name);o.stars=here.filter(q=>q.ovr>=85).map(q=>q.name).slice(0,3);});
 return offers;
}
function bestOffer(offers){return offers.slice().sort((a,b)=>(b.salary*(b.role==='starter'?1.2:1))-(a.salary*(a.role==='starter'?1.2:1)))[0];}
function startProfessional(){
 const c=state.run.career;if(!c)return;
 const w=ensureWorld();
 if(!c.pro)c.pro=EW.pro.create({age:18,bidRank:w&&w.nel?EW.market.position(w,'me'):null});
 c.postNelStarted=true;c.complete=false;c.eliminated=false;c.finalStatus=null;c.finalReason=null;c.trophies=c.trophies||[];
 const nel=state.run.selections.nelClub?.name;
 const offers=annotateOffers(EW.pro.offers(c.pro,proCtx(),EW.rng.current,{nelClub:nel,count:3}));
 c.pendingProDecision={type:'contract',initial:true,offers};
 state.run.mode='pro';careerLog('Professional contract offers have arrived.');
 save();renderAll();toast('Your first contract offers are in.');
}
function contractValid(){const p=proState();return!!(p?.contract&&p.contract.endsSeason>=p.season);}
function signContract(id){
 const c=state.run.career,p=proState(),d=c?.pendingProDecision;if(!p||!d||!['contract','seasonEnd'].includes(d.type))return;
 const o=(d.offers||[]).find(x=>x.id===id);if(!o)return;
 const first=!p.contract,prev=p.club;
 EW.pro.sign(p,o);c.proClub=o.club;const w=worldOf();if(w)w.players.me.club=o.club;
 if(first){addMilestone('contract','First professional contract: '+o.club+' ('+EW.finances.fmt(o.salary)+' a year, '+o.role+').');queueMoment({title:'First Contract',tone:'triumph',text:'You signed for '+o.club+' — '+EW.finances.fmt(o.salary)+' a year. Blue Lock made you a professional.',actors:['me']});}
 else if(prev!==o.club){addMilestone('transfer','Transferred from '+prev+' to '+o.club+' at age '+p.age+'.');queueMoment({title:'Transfer',tone:'triumph',text:'You leave '+prev+' for '+o.club+'. '+(o.partners.length?'Waiting there: '+o.partners.join(', ')+'.':o.rivals.length?'Your rival '+o.rivals[0]+' is already there.':'A new dressing room to conquer.'),actors:['me']});
  w&&Object.entries(relStore()).forEach(([id,r])=>{const q=w.players[id];if(q?.club===prev&&r.trust>=55)relAdjust(id,{trust:-4},'You left '+prev+'.');if(q?.club===o.club&&r.trust>=55)relAdjust(id,{trust:6},'Reunited at '+o.club+'.');});}
 else careerLog('Contract renewed with '+o.club+'.');
 if(d.type==='contract'){c.pendingProDecision=null;beginProSeason();return;}
 d.contractDone=true;d.offers=[];save();renderAll();
}
function stayAtClub(){const c=state.run.career,d=c?.pendingProDecision;if(!d||d.type!=='seasonEnd'||!contractValid())return;d.contractDone=true;d.offers=[];careerLog('You stay at '+proState().club+'.');save();renderAll();}
function acceptSponsorOffer(offerId){
 const c=state.run.career,p=proState(),d=c?.pendingProDecision;if(!p||!d)return;
 const sp=(d.sponsorOffers||[]).find(x=>x.offerId===offerId);if(!sp)return;
 if(EW.pro.acceptSponsor(p,sp)){d.acceptedSponsors=(d.acceptedSponsors||[]).concat([sp.id]);addMilestone('sponsor','Sponsorship with '+sp.brand+' ('+EW.finances.fmt(sp.monthly)+'/month).');}
 d.sponsorOffers=d.sponsorOffers.filter(x=>x.offerId!==offerId);save();renderAll();
}
function declineSponsorOffer(offerId){const d=state.run.career?.pendingProDecision;if(!d)return;d.sponsorOffers=(d.sponsorOffers||[]).filter(x=>x.offerId!==offerId);save();renderAll();}
function nextProSeason(){const c=state.run.career,d=c?.pendingProDecision;if(!d||d.type!=='seasonEnd')return;if(!contractValid()){toast('You need a contract for next season.');return;}c.pendingProDecision=null;beginProSeason();}
function npcProMoves(){
 const w=worldOf(),p=proState();if(!w||!p)return;const rng=EW.rng.current;
 Object.values(w.players).filter(q=>q.named&&!q.isMe&&['active','external'].includes(q.status)&&q.club).forEach(q=>{
  const cur=EW.pro.club(q.club);
  if(q.ovr>=cur.prestige+2&&rng.next()<.3){
   const opts=EW.data.PRO_CLUBS.filter(c=>c.name!==q.club&&c.prestige>cur.prestige&&c.prestige<=q.ovr+3);
   if(!opts.length)return;const to=opts[Math.floor(rng.next()*opts.length)].name,from=q.club;q.club=to;
   const r=relStore()[q.id];
   if(q.tier===1||r)EW.world.addNews(w,q.name+' transfers from '+from+' to '+to+'.','transfer');
   if(r&&to===p.club)careerLog(q.name+' joins your club.');
  }
  q.ovr=Math.max(55,q.ovr+(q.ovr<q.pot?.6:-.3));
 });
}
function beginProSeason(){
 const c=state.run.career,p=proState(),w=worldOf();if(!c||!p)return;
 npcProMoves();
 const pool=japanPool(),rank=pool.indexOf('me')+1,selected=rank>0&&rank<=23;
 p.intlSelected=selected;
 const t=EW.pro.tournamentFor(p);
 const store=relStore();
 const rivalClubs=[...new Set(Object.entries(store).filter(([id,r])=>(r.rivalry>=40||r.trust>=55)&&w?.players[id]?.club&&['active','external'].includes(w.players[id].status)).map(([id])=>w.players[id].club).filter(n=>n!==p.club))];
 const fx=EW.pro.seasonFixtures(p,{rivalClubs,ccQualified:(p.lastPosition||20)<=4,intl:{selected,window:true,windowOpp:pick(['South Korea','Australia','USA','Mexico','Uruguay']),tournament:t}},EW.rng.current);
 c.fixtures=c.fixtures.concat(fx);c.fixtureIndex=c.fixtures.length-fx.length;
 if(w)w.stage='pro';
 p.seasonMods={injury:1};p.freeTime=1;
 state.run.mode='career';resetMatchPreparation(c);c.pendingProDecision=null;
 careerLog('Season '+p.season+' begins: '+p.club+', age '+p.age+(selected?' · Japan squad #'+rank:' · not in the Japan squad')+(t&&selected?' · '+t.name+' this summer':'')+'.');
 save();renderAll();
}
/** Called whenever a new fixture becomes current: live through the months in between. */
function proCatchUp(){
 const p=proState(),f=currentFixture();if(!p||!f||!f.pro||f.season!==p.season)return;
 let ticked=0;while(p.month<f.month&&p.month<10){EW.pro.monthTick(p,proCtx(),EW.rng.current);ticked++;}
 p.freeTime=1;
 if(ticked){const comfort=(EW.data.HOUSING.find(h=>h.id===p.lifestyle.home)||{}).comfort||0,rec=p.lifestyle.owned.reduce((t,id)=>t+((EW.data.ITEMS.find(x=>x.id===id)||{}).recovery||0),0);state.run.fitness=clamp(state.run.fitness+comfort+rec,EW.injuries.FITNESS_FLOOR,100);}
}
function proRecordHighlight(rep,fixture){
 const p=proState();if(!p||!fixture.pro||rep.type!=='match')return;
 const def=(rep.tackles||0)+(rep.interceptions||0)+(rep.blocks||0)+(rep.clearances||0)+(rep.recoveries||0);
 if(fixture.international){p.intl=p.intl||{caps:0,goals:0};p.intl.caps++;p.intl.goals+=rep.goals||0;p.reputation.football=clamp(p.reputation.football+(rep.rating-6.8)*1.2+(rep.goals||0),0,100);return;}
 const s=p.seasonStats,h=p.history[p.history.length-1];
 s.apps++;s.g+=rep.goals||0;s.a+=rep.assists||0;s.d+=def;s.rt+=rep.rating;s.highlights++;s.played++;s.points+=rep.result==='WIN'?3:rep.result==='DRAW'?1:0;
 if(h){h.apps++;h.g+=rep.goals||0;h.a+=rep.assists||0;h.d+=def;h.rt+=rep.rating;}
 const b=p.contract?.bonuses||{},bonus=(rep.goals||0)*(b.goal||0)+(rep.assists||0)*(b.assist||0)+(rep.cleanSheet?(b.cleanSheet||0):0)+(rep.result==='WIN'?(b.win||0):0);
 if(bonus>0)ledgerAdd('hb-'+fixture.id,'Match bonuses · '+fixture.opponent,bonus,'bonus');
 p.sponsors.filter(x=>x.perfBonus).forEach(x=>{if(rep.goals)ledgerAdd('spb-'+x.id+'-'+fixture.id,x.brand+' goal bonus',rep.goals*Math.round(x.monthly*.25),'sponsor');});
 p.managerTrust=clamp(p.managerTrust+(rep.rating-6.8)*3*(fixture.importance||1),0,100);
 p.reputation.football=clamp(p.reputation.football+(rep.rating-6.8)*.9*(fixture.importance||1)+(rep.goals||0)*.6,0,100);
 p.reputation.media=clamp(p.reputation.media+(rep.rating>=8?2:0)+(rep.flow?2:0),0,100);
 if(p.contract){const want=p.managerTrust>=70?'starter':p.managerTrust<=32?'rotation':p.contract.role;if(want!==p.contract.role&&!(p.contract.role==='prospect'&&want==='rotation')){p.contract.role=want;careerLog(want==='starter'?'The manager makes you a regular starter.':'You lose your starting place.');}}
}
function applyAgeDelta(delta){
 const pool=delta>0?breakthroughStatPool():['speed','acceleration','stamina','physical','reactions'];
 state.run.lastChanges={};for(let i=0;i<Math.abs(delta)*2;i++)changeStat(pick(pool),delta>0?1:-1);
}
function finishProSeason(){
 const c=state.run.career,p=proState();if(!c||!p)return;
 while(p.month<10)EW.pro.monthTick(p,proCtx(),EW.rng.current);
 const delta=EW.pro.ageDelta(p.age,EW.rng.current,currentStats().physical);if(delta)applyAgeDelta(delta);
 c.peakOvr=Math.max(c.peakOvr||0,overall());
 const sum=EW.pro.seasonEnd(p,proCtx(),EW.rng.current);
 annotateOffers(p.offers);
 sum.honours.forEach(h=>{const t=h.split(' — ')[0]+' '+sum.season;if(!c.trophies.includes(t))c.trophies.push(t);addMilestone('trophy','Won the '+h+' (season '+sum.season+').');});
 sum.awards.forEach(a=>addMilestone('award',a+' (season '+sum.season+').'));
 if(sum.droppedSponsors.length)careerLog('Sponsor ended the deal over missed obligations: '+sum.droppedSponsors.join(', ')+'.');
 c.pendingProDecision={type:'seasonEnd',summary:sum,offers:p.offers,sponsorOffers:p.sponsorOffers||[],acceptedSponsors:[],contractDone:false,mustRetire:EW.pro.mustRetire(p,overall())};
 state.run.mode='pro';careerLog('Season '+sum.season+' over: '+sum.club+' finished '+ordinal(sum.position)+'.');save();renderAll();
}
function retireNow(){
 const c=state.run.career,p=proState();if(!c||!p)return;
 p.retired=true;c.pendingProDecision=null;
 const ep=buildProEpilogue();c.epilogue=ep;c.complete=true;c.eliminated=false;
 c.finalStatus='RETIRED — '+ep.legacy;
 c.finalReason='Retires at '+ep.retirementAge+' after '+ep.lifetime.apps+' senior appearances, '+ep.lifetime.goals+' goals, '+ep.lifetime.assists+' assists and a peak OVR of '+ep.peakOvr+'. Career earnings: '+EW.finances.fmt(p.finances.totals.income)+'.';
 addMilestone('retire','Retired at '+ep.retirementAge+' as '+ep.legacy+'.');
 state.run.mode='complete';careerLog(c.finalStatus);save();renderAll();toast('Career complete.');
}
function buildProEpilogue(){
 const c=state.run.career,p=proState(),t=c.totals,rt=p.routineTotals||{apps:0,g:0,a:0,d:0,rt:0};
 const def=(t.tackles||0)+(t.interceptions||0)+(t.blocks||0)+(t.clearances||0)+(t.recoveries||0);
 const lifetime={apps:(t.apps||0)+rt.apps,goals:(t.goals||0)+rt.g,assists:(t.assists||0)+rt.a,defActions:def+rt.d,ratingTotal:(t.ratingTotal||0)+rt.rt,caps:p.intl?.caps||0,intGoals:p.intl?.goals||0};
 const seasons=p.seasonLog.map(s=>({age:s.age,club:s.club,ovr:s.ovr,apps:s.apps,goals:s.g,assists:s.a,defActions:s.d,rating:s.avg||0,honours:s.honours,awards:s.awards,events:['Finished '+ordinal(s.position)]}));
 const ep={completed:true,startAge:p.startAge,retirementAge:p.age,peakOvr:Math.max(c.peakOvr||0,overall()),retirementOvr:overall(),club:p.club,seasons,honours:p.honours.slice(),awards:p.awards.slice(),transfers:p.transfers.slice(),lifetime,
  averageRating:Number((lifetime.apps?lifetime.ratingTotal/lifetime.apps:0).toFixed(2)),majorInjuries:(state.run.injuryLog||[]).filter(e=>['serious','severe','career'].includes(e.severity)).length,finalResolution:null,earnings:p.finances.totals.income,home:p.lifestyle.home};
 ep.legacy=epilogueLegacy(ep);return ep;
}
// --- free time, shop, investments ---
function lifeAction(key,arg){
 const c=state.run.career,p=proState();if(!p||state.run.mode!=='career'||p.freeTime<=0){toast('No free time right now.');return;}
 const n=narrative(),per=EW.pro.period(p);
 if(key==='train'){changeStat(pick(breakthroughStatPool()),1);changeStat(pick(breakthroughStatPool()),1);state.run.fitness=clamp(state.run.fitness-8,EW.injuries.FITNESS_FLOOR,100);n.pressure.stress=clamp(n.pressure.stress+6,0,100);careerLog('Free time: extra training.');}
 else if(key==='recover'){state.run.fitness=clamp(state.run.fitness+15,EW.injuries.FITNESS_FLOOR,100);n.pressure.stress=clamp(n.pressure.stress-10,0,100);p.wellbeing=clamp(p.wellbeing+5,0,100);careerLog('Free time: full recovery.');}
 else if(key==='social'){const q=worldOf()?.players[arg];if(!q)return;relAdjust(arg,{trust:6,compat:4,hostility:-3},'Spent time together away from football.');p.socialRecent=true;p.wellbeing=clamp(p.wellbeing+4,0,100);n.pressure.relationship=clamp(n.pressure.relationship-8,0,100);if(R()<.15){const r=relationFor(arg);if(r)EW.partnerships.apply(r,{xp:4});}careerLog('Free time with '+q.name+'.');}
 else if(key==='commercial'){const owed=p.sponsors.reduce((t,s)=>t+s.obligations,0);if(p.obligationsDone<owed){p.obligationsDone++;careerLog('Free time: sponsor commitment fulfilled.');}else{ledgerAdd('appear-'+per,'Paid appearance',Math.round(100+p.reputation.media*15),'commercial');careerLog('Free time: paid public appearance.');}p.reputation.media=clamp(p.reputation.media+2,0,100);n.pressure.stress=clamp(n.pressure.stress+5,0,100);}
 else if(key==='specialist'){if(!spend('spec-'+per,'Specialist session',2000,'training')){toast('Specialist sessions cost ¥2m.');return;}const W=weaponsState();if(W?.primary){W.primary.xp+=5;W.primary.level=EW.weapons.levelFor(W.primary.xp);}changeStat(pick(breakthroughStatPool()),1);careerLog('Free time: specialist session.');}
 else return;
 p.freeTime--;save();renderAll();
}
function moveHome(id){
 const p=proState(),h=EW.data.HOUSING.find(x=>x.id===id);if(!p||!h||p.lifestyle.home===id)return;
 if(h.buy){if(!p.lifestyle.owned.includes('home_'+id)){if(!spend('home-'+id,'Bought '+h.name,h.buy,'housing')){toast('You cannot afford '+h.name+' yet.');return;}p.lifestyle.owned.push('home_'+id);addMilestone('purchase','Bought a home: '+h.name+' ('+EW.finances.fmt(h.buy)+').');queueMoment({title:'A Place of Your Own',tone:'triumph',text:'You bought '+h.name+'. Not bad for someone who started in a Blue Lock dormitory.',actors:['me']});}}
 else if(p.finances.cash<h.rent*2){toast('You need two months of rent up front.');return;}
 p.lifestyle.home=id;careerLog('Moved into: '+h.name+'.');save();renderAll();
}
function buyItem(id){
 const p=proState(),it=EW.data.ITEMS.find(x=>x.id===id);if(!p||!it||p.lifestyle.owned.includes(id))return;
 if(it.price>0&&!spend('item-'+id,'Bought '+it.name,it.price,it.cat==='vehicle'?'vehicle':'lifestyle')){toast('Not enough money.');return;}
 p.lifestyle.owned.push(id);p.lifestyle.satisfaction=Math.min(10,(p.lifestyle.satisfaction||0)+(it.satisfaction||0));p.reputation.media=clamp(p.reputation.media+(it.image||0)*2,0,100);
 if(it.price>=100000)addMilestone('purchase','Major purchase: '+it.name+' ('+EW.finances.fmt(it.price)+').');
 if(!p.firstPurchase&&it.price>=2000){p.firstPurchase=it.name;addMilestone('purchase','First big purchase as a professional: '+it.name+'.');}
 careerLog('Bought '+it.name+'.');save();renderAll();
}
function buyTraining(id){
 const p=proState(),t=EW.data.TRAINING.find(x=>x.id===id);if(!p||!t)return;
 p.trainingBought[p.season]=p.trainingBought[p.season]||[];if(p.trainingBought[p.season].includes(id)){toast('Already booked this season.');return;}
 if(!spend('train-'+p.season+'-'+id,t.name,t.price,'training')){toast('Not enough money.');return;}
 p.trainingBought[p.season].push(id);
 const lifetime=Object.values(p.trainingBought).flat().filter(x=>x===id).length;
 if(t.stats){const pts=Math.max(1,Math.round(t.points/(1+(lifetime-1)*.5)));for(let i=0;i<pts;i++)changeStat(pick(t.stats),1);} // diminishing returns
 if(t.xp){const W=weaponsState();if(W?.primary){W.primary.xp+=t.xp;W.primary.level=EW.weapons.levelFor(W.primary.xp);}}
 if(t.injury)p.seasonMods=Object.assign({},p.seasonMods,{injury:t.injury});
 if(t.stress){const n=narrative();n.pressure.stress=clamp(n.pressure.stress+t.stress,0,100);}
 careerLog('Invested in: '+t.name+'.');save();renderAll();
}
// --- fast-forward (same rules as playing) ---
function simHighlight(){
 const c=state.run.career,f=currentFixture(),p=proState();if(!c||!f||!p||c.report||state.run.mode!=='career')return false;
 c.pendingDecision=null;
 if(injuryBlocksFixture(f)){chooseInjuryRoom('rest');if(c.report)advanceFixture();return true;}
 ensureFixtureCast(f);
 const ctx=proCtx(),app=EW.pro.simAppearance(ctx,p,EW.rng.current,f.importance||1);
 if(!app.played){const rep=simulateAbsentFixture(f);rep.recoveryMode='rest';rep.moments=['Unused substitute.'];c.report=rep;worldAfterFixture(f,rep);recordHistory();advanceFixture();return true;}
 const own=(f.teamStrength||90)+ctx.ovr*.06;
 let tg=poisson(clamp(1.0+(own-f.strength)/16,.2,3)),og=poisson(clamp(1.05+(f.strength-(f.teamStrength||90))/16,.12,3.8));
 tg=Math.max(tg,(app.g||0)+(app.a||0));
 const r=resolveKnockoutScore(f,tg,og,own);
 const rep={type:'match',simulated:true,minutes:90,goals:app.g,assists:app.a,shots:app.g+1,keyPasses:app.a,dribbles:0,tackles:Math.floor(app.d/2),interceptions:Math.ceil(app.d/2),blocks:0,clearances:0,recoveries:0,aerialDuels:0,yellowCards:0,redCards:0,setPieceGoals:0,mistakes:0,bigMisses:0,
  teamGoals:r.teamGoals,oppGoals:r.oppGoals,result:r.result,decidedBy:r.decidedBy,shootout:r.shootout,rating:clamp(app.r,4,9.5),cleanSheet:r.oppGoals===0,contributionLabels:['Simulated'],timeline:[],moments:['Simulated fixture.'],objective:'balanced'};
 c.report=rep;applyPostMatch(rep,f);recordHistory();advanceFixture();return true;
}
function autoProDecision(policy={}){
 const c=state.run.career,p=proState(),d=c?.pendingProDecision;if(!d||!p)return;
 if(d.type==='contract'){const o=policy.contract?d.offers.find(x=>x.id===policy.contract(d.offers))||bestOffer(d.offers):bestOffer(d.offers);signContract(o.id);return;}
 if(d.type==='seasonEnd'){
  if(d.mustRetire||(EW.pro.canRetire(p)&&p.age>=(policy.retireAge||35))){retireNow();return;}
  if(!d.contractDone){if(contractValid()&&!d.offers.some(o=>!o.current&&o.salary>p.contract.salary*1.3))stayAtClub();else if(d.offers.length)signContract((d.offers.find(o=>o.current)||bestOffer(d.offers)).id);else{d.offers=annotateOffers(EW.pro.offers(p,proCtx(),EW.rng.current,{current:p.club,includeCurrent:true,renewal:true,count:2}));signContract(d.offers[0].id);}}
  const sp=(d.sponsorOffers||[]).find(x=>x.obligations<=2);if(sp)acceptSponsorOffer(sp.offerId);
  nextProSeason();
 }
}
function simulateSeasonForward(){let g=0;const startSeason=proState()?.season;while(g++<40&&state.run.mode==='career'&&proState()?.season===startSeason&&simHighlight());save();renderAll();}
function simulateToRetirement(){
 if(!proState())return;let g=0;
 while(g++<600){
  const c=state.run.career,p=proState();if(!p||p.retired||c.complete)break;
  if(state.run.mode==='pro'&&c.pendingProDecision){autoProDecision({});continue;}
  if(state.run.mode==='career'){if(c.report){advanceFixture();continue;}if(!simHighlight())break;continue;}
  break;
 }
 save();renderAll();
}
function ensureProMigration(){
 const c=state.run.career;if(!c||!c.postNelStarted||c.pro||c.complete||c.epilogue?.completed)return;
 const club=c.proClub||state.run.selections.nelClub?.name||'Bastard München';
 c.pro=EW.pro.create({age:18});
 const o=EW.pro.offers(c.pro,proCtx(),EW.rng.current,{current:club,includeCurrent:true,count:1}).find(x=>x.club===club)||EW.pro.offers(c.pro,proCtx(),EW.rng.current,{current:club,includeCurrent:true,count:1})[0];
 EW.pro.sign(c.pro,o);c.pro.legacy=true;
 const keepTo=state.run.pendingMatch||c.report?c.fixtureIndex+1:c.fixtureIndex;
 const oldStages=['Professional League','Champions Cup','U-20 World Cup','Elite Club Season','Senior World Cup'];
 c.fixtures=c.fixtures.filter((f,i)=>i<keepTo||!oldStages.includes(f.stage));
 careerLog('Upgraded to the v26 professional life: contract with '+club+'.');
}
function proStatusLine(){const p=proState();if(!p)return null;return{tone:p.managerTrust>=55?'safe':p.managerTrust>=35?'warn':'danger',label:'PRO · '+(p.contract?.role||'free agent').toUpperCase(),lines:[p.club+' · Season '+p.season+' · '+(EW.pro.MONTHS[Math.min(9,p.month)]||''),'Cash '+EW.finances.fmt(p.finances.cash)+' · '+EW.finances.fmt(p.contract?.salary||0)+'/yr','Manager trust '+Math.round(p.managerTrust)+' · Wellbeing '+Math.round(p.wellbeing)]};}

// ===== v26 PROFESSIONAL LIFE UI =====
function offerCardHtml(o,mode){
 const f=EW.finances.fmt;
 return'<div class="offer-card'+(o.current?' current':'')+'"><div class="offer-head"><strong>'+esc(o.club)+'</strong><span>'+esc(o.league)+' · prestige '+o.prestige+(o.current?' · current club':'')+'</span></div>'
  +'<div class="offer-terms"><div><span>SALARY</span><b>'+f(o.salary)+'/yr</b></div><div><span>LENGTH</span><b>'+o.years+' yrs</b></div><div><span>SIGNING</span><b>'+f(o.signing)+'</b></div><div><span>ROLE</span><b>'+esc(o.role)+'</b></div></div>'
  +'<p>'+esc(o.promise)+' · Goal bonus '+f(o.bonuses.goal)+'</p>'
  +(o.partners?.length?'<p class="good">Partner there: '+esc(o.partners.join(', '))+'</p>':'')+(o.rivals?.length?'<p class="bad">Rival there: '+esc(o.rivals.join(', '))+'</p>':'')+(o.stars?.length?'<p>Stars: '+esc(o.stars.join(', '))+'</p>':'')
  +'<button type="button" class="button primary full" data-sign="'+esc(o.id)+'">'+(mode==='renew'&&o.current?'Renew':'Sign')+'</button></div>';
}
function renderProPanel(){
 const box=$('#proPanel');if(!box)return;const c=state.run.career,p=proState(),d=c?.pendingProDecision;
 const show=state.run.mode==='pro'&&!!d;box.hidden=!show;if(!show){box.innerHTML='';return;}
 const env=EW.sprites.env(d.type==='contract'?'office':'city'),f=EW.finances.fmt;
 let html='<div class="scene-stage pro-stage" style="'+(env?'background-image:url('+env+')':'')+'"><div class="scene-actor-px me">'+portraitHtml('me',d.type==='contract'?'elated':'focused',96)+'<span>'+esc(state.run.name||'You')+'</span></div><div class="pro-stage-txt"><span class="kicker">'+(d.type==='contract'?'BEYOND BLUE LOCK':'END OF SEASON '+d.summary.season)+'</span><h3>'+(d.type==='contract'?'Your First Professional Contract':esc(d.summary.club)+' finished '+ordinal(d.summary.position))+'</h3></div></div>';
 if(d.type==='contract'){
  html+='<p>The NEL is over and clubs want you. Your auction value set the market — but your salary is what you actually earn. Bigger clubs pay more and promise fewer minutes.</p><div class="offer-grid">'+d.offers.map(o=>offerCardHtml(o)).join('')+'</div>';
 }else{
  const s=d.summary,inc=s.income||{},net=Object.values(inc).reduce((a,b)=>a+b,0);
  html+='<div class="bio-grid"><div><span>APPS</span><strong>'+s.apps+'</strong></div><div><span>G / A</span><strong>'+s.g+' / '+s.a+'</strong></div><div><span>DEF</span><strong>'+s.d+'</strong></div><div><span>AVG</span><strong>'+(s.avg||'—')+'</strong></div><div><span>OVR</span><strong>'+s.ovr+'</strong></div><div><span>NET MONEY</span><strong>'+f(net)+'</strong></div></div>'
   +(s.honours.length||s.awards.length?'<p class="good">'+esc([...s.honours,...s.awards].join(' · '))+'</p>':'')
   +(s.droppedSponsors?.length?'<p class="bad">Sponsor lost (missed obligations): '+esc(s.droppedSponsors.join(', '))+'</p>':'')
   +'<p class="profile-sub">Income: '+Object.entries(inc).map(([k,v])=>esc(k)+' '+f(v)).join(' · ')+'</p>';
  if(d.mustRetire)html+='<p class="bad">Your body has decided. It is time to retire.</p><button type="button" class="button primary full" data-pro="retire">Retire</button>';
  else{
   if(!d.contractDone){
    const valid=contractValid();
    html+='<div class="subhead"><div><span class="kicker">CONTRACT</span><h3>'+(valid?(p.contract.endsSeason-p.season+1)+' season(s) left at '+esc(p.club):'Your contract has expired')+'</h3></div></div>';
    if(d.offers.length)html+='<div class="offer-grid">'+d.offers.map(o=>offerCardHtml(o,'renew')).join('')+'</div>';else html+='<p class="profile-sub">No other clubs made offers this summer.</p>';
    if(valid)html+='<button type="button" class="button secondary full" data-pro="stay">Stay at '+esc(p.club)+'</button>';
    else if(!d.offers.length)html+='<button type="button" class="button secondary full" data-pro="freeagent">Ask your agent to find a club</button>';
   }else html+='<p class="good">Contract settled: '+esc(p.club)+' until season '+p.contract.endsSeason+' ('+f(p.contract.salary)+'/yr).</p>';
   if(d.sponsorOffers?.length)html+='<div class="subhead"><div><span class="kicker">SPONSORSHIP OFFERS</span><h3>Your name has value</h3></div></div><div class="offer-grid">'+d.sponsorOffers.map(sp=>'<div class="offer-card"><div class="offer-head"><strong>'+esc(sp.brand)+'</strong><span>'+f(sp.monthly)+'/month · '+sp.years+' season(s)</span></div><p>'+esc(sp.desc)+' Obligations: '+sp.obligations+' commercial commitment(s) per season (use free time). Miss them and the deal ends.</p><div class="av-actions"><button type="button" class="button primary" data-sponsor="'+esc(sp.offerId)+'">Accept</button><button type="button" class="button ghost" data-decline="'+esc(sp.offerId)+'">Decline</button></div></div>').join('')+'</div>';
   html+='<div class="av-actions">'+(EW.pro.canRetire(p)?'<button type="button" class="button ghost" data-pro="retire">Retire now</button>':'')+'<button type="button" class="button primary" data-pro="next"'+(contractValid()?'':' disabled')+'>Start season '+p.season+' (age '+p.age+')</button></div>';
  }
 }
 box.innerHTML=html;
}
function freeAgentOffers(){const c=state.run.career,p=proState(),d=c?.pendingProDecision;if(!d)return;d.offers=annotateOffers(EW.pro.offers(p,proCtx(),EW.rng.current,{current:p.club,includeCurrent:true,renewal:true,count:3}));save();renderAll();}
function renderLife(){
 const box=$('#lifeContent');if(!box)return;const c=state.run.career,p=proState();
 if(!p){box.innerHTML='<div class="empty-state">Professional life begins when you survive the NEL and sign your first contract. Contracts, salary, your home, sponsors and off-pitch choices all live here.</div>';return;}
 const f=EW.finances.fmt,home=EW.data.HOUSING.find(h=>h.id===p.lifestyle.home)||EW.data.HOUSING[0],env=EW.sprites.env(home.comfort>=3?'city':'apartment');
 const inCareer=state.run.mode==='career'&&!c.report&&!state.run.pendingMatch,ft=p.freeTime>0&&inCareer;
 const mates=Object.entries(relStore()).filter(([id,r])=>worldOf()?.players[id]&&!worldOf().players[id].isMe&&['active','external'].includes(worldOf().players[id].status)&&(r.trust>=35||r.rivalry>=40)).sort((a,b)=>(b[1].trust+b[1].rivalry)-(a[1].trust+a[1].rivalry)).slice(0,4);
 const owed=p.sponsors.reduce((t,s)=>t+s.obligations,0);
 const bar=(l,v)=>'<div class="rel-bar"><span>'+l+'</span><i><b style="width:'+Math.round(v)+'%;background:var(--blue)"></b></i><em>'+Math.round(v)+'</em></div>';
 let html='<div class="scene-stage life-stage" style="'+(env?'background-image:url('+env+')':'')+'"><div class="scene-actor-px me">'+portraitHtml('me',p.wellbeing>=65?'elated':p.wellbeing<40?'frustrated':'confident',96)+'<span>'+esc(state.run.name||'You')+'</span></div><div class="pro-stage-txt"><span class="kicker">'+esc(p.club||'Free agent')+' · SEASON '+p.season+' · '+(EW.pro.MONTHS[Math.min(9,p.month)])+' · AGE '+p.age+'</span><h3>'+esc(home.name)+'</h3><button type="button" class="button compact secondary" data-life="look">Barber &amp; stylist</button></div></div>';
 html+='<div class="bio-grid"><div><span>CASH</span><strong>'+f(p.finances.cash)+'</strong></div><div><span>SALARY</span><strong>'+f(p.contract?.salary||0)+'/yr</strong></div><div><span>CONTRACT</span><strong>to S'+(p.contract?.endsSeason||'—')+'</strong></div><div><span>ROLE</span><strong>'+esc(p.contract?.role||'—')+'</strong></div><div><span>THIS SEASON</span><strong>'+p.seasonStats.apps+' · '+p.seasonStats.g+'G '+p.seasonStats.a+'A</strong></div><div><span>CAREER EARNINGS</span><strong>'+f(p.finances.totals.income)+'</strong></div></div>';
 html+='<div class="rel-bars">'+bar('WELLBEING',p.wellbeing)+bar('MANAGER TRUST',p.managerTrust)+bar('FOOTBALL REP',p.reputation.football)+bar('MEDIA PROFILE',p.reputation.media)+bar('CONDUCT',p.reputation.conduct)+'</div>';
 html+='<div class="subhead"><div><span class="kicker">FREE TIME '+(ft?'· 1 ACTION AVAILABLE':'· USED')+'</span><h3>Between fixtures, every hour costs something</h3></div></div><div class="action-grid life-actions">'
  +[['train','Extra training','Two attribute points; fatigue and stress.'],['recover','Recover','+15 fitness, less stress, better wellbeing.'],['commercial',owed>p.obligationsDone?'Sponsor commitment ('+p.obligationsDone+'/'+owed+')':'Paid appearance','Media profile; stress. Sponsors require these.'],['specialist','Specialist session (¥2m)','Weapon mastery and one attribute point.']].map(([k,n,d])=>'<button type="button" class="training-action" data-life="'+k+'"'+(ft?'':' disabled')+'><strong>'+n+'</strong><span>'+d+'</span></button>').join('')
  +mates.map(([id,r])=>'<button type="button" class="training-action" data-life="social" data-arg="'+esc(id)+'"'+(ft?'':' disabled')+'><strong>Time with '+esc(worldOf().players[id].short)+'</strong><span>'+esc(EW.relationships.identities(r).slice(0,2).join(' · '))+' · trust and wellbeing</span></button>').join('')+'</div>';
 html+='<div class="subhead"><div><span class="kicker">CAREER PACE</span><h3>Play, or move time forward</h3></div></div><div class="av-actions life-ff">'+(inCareer&&currentFixture()?'<button type="button" class="button secondary" data-life="sim1">Simulate next fixture</button><button type="button" class="button secondary" data-life="simseason">Simulate rest of season</button>':'')+'<button type="button" class="button ghost" data-life="simall">Simulate to retirement</button>'+(EW.pro.canRetire(p)&&state.run.mode!=='complete'?'<button type="button" class="button ghost" data-life="retire">Retire</button>':'')+'</div>';
 html+='<div class="subhead"><div><span class="kicker">HOME</span><h3>Where you live</h3></div></div><div class="shop-grid">'+EW.data.HOUSING.map(h=>{const own=p.lifestyle.owned.includes('home_'+h.id),cur=p.lifestyle.home===h.id;return'<button type="button" class="shop-item'+(cur?' on':'')+'" data-home="'+h.id+'"'+(cur?' disabled':'')+'><strong>'+esc(h.name)+'</strong><span>'+esc(h.desc)+'</span><em>'+(cur?'Current home':own?'Owned — move back':h.buy?'Buy '+f(h.buy):f(h.rent)+'/month')+' · comfort '+h.comfort+'</em></button>';}).join('')+'</div>';
 html+='<div class="subhead"><div><span class="kicker">LIFESTYLE</span><h3>Spend it, or save it</h3></div></div><div class="shop-grid">'+EW.data.ITEMS.map(it=>{const own=p.lifestyle.owned.includes(it.id);return'<button type="button" class="shop-item'+(own?' on':'')+'" data-item="'+it.id+'"'+(own?' disabled':'')+'><strong>'+esc(it.name)+'</strong><span>'+esc(it.desc)+'</span><em>'+(own?'Owned':it.price?f(it.price):f(it.monthly)+'/month')+(it.upkeep?' · upkeep '+f(it.upkeep)+'/month':'')+'</em></button>';}).join('')+'</div>';
 const booked=p.trainingBought[p.season]||[];
 html+='<div class="subhead"><div><span class="kicker">INVEST IN YOURSELF</span><h3>One of each per season · returns diminish</h3></div></div><div class="shop-grid">'+EW.data.TRAINING.map(t=>'<button type="button" class="shop-item'+(booked.includes(t.id)?' on':'')+'" data-train-inv="'+t.id+'"'+(booked.includes(t.id)?' disabled':'')+'><strong>'+esc(t.name)+'</strong><span>'+esc(t.desc)+'</span><em>'+(booked.includes(t.id)?'Booked this season':f(t.price))+'</em></button>').join('')+'</div>';
 html+='<div class="subhead"><div><span class="kicker">SPONSORS</span><h3>'+(p.sponsors.length?p.sponsors.length+' active deal(s)':'No sponsors yet')+'</h3></div></div>'+(p.sponsors.length?p.sponsors.map(sp=>'<p class="profile-sub"><b>'+esc(sp.brand)+'</b> · '+f(sp.monthly)+'/month · until season '+sp.untilSeason+' · '+sp.obligations+' commitment(s)/season</p>').join(''):'<p class="profile-sub">Strong seasons and media profile attract offers at the end of each season.</p>');
 html+='<div class="subhead"><div><span class="kicker">CLUB HISTORY</span><h3>Your career so far</h3></div></div><div class="table-wrap"><table class="league"><thead><tr><th>Club</th><th>Seasons</th><th>Apps</th><th>G</th><th>A</th><th>DEF</th><th>Avg</th><th>Honours</th></tr></thead><tbody>'+p.history.map(h=>'<tr><td>'+esc(h.club)+'<br><small>'+esc(h.how)+'</small></td><td>'+h.from+'–'+(h.to||'now')+'</td><td>'+h.apps+'</td><td>'+h.g+'</td><td>'+h.a+'</td><td>'+h.d+'</td><td>'+(h.apps?(h.rt/h.apps).toFixed(2):'—')+'</td><td>'+esc(h.honours.join(', ')||'—')+'</td></tr>').join('')+'</tbody></table></div>';
 html+='<div class="subhead"><div><span class="kicker">LEDGER</span><h3>Where the money came from and went</h3></div></div><div class="ledger">'+p.finances.ledger.slice(-14).reverse().map(e=>'<div class="'+(e.amount>=0?'in':'out')+'"><span>'+esc(e.period)+'</span><b>'+esc(e.label)+'</b><em>'+(e.amount>=0?'+':'')+f(e.amount)+'</em></div>').join('')+'</div>';
 box.innerHTML=html;
}
function onLifeClick(e){
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.home)return moveHome(b.dataset.home);
 if(b.dataset.item)return buyItem(b.dataset.item);
 if(b.dataset.trainInv)return buyTraining(b.dataset.trainInv);
 const k=b.dataset.life;if(!k)return;
 if(k==='look')return openAvatarEditor();
 if(k==='sim1'){simHighlight();save();renderAll();return;}
 if(k==='simseason')return simulateSeasonForward();
 if(k==='simall'){if(confirm('Simulate the rest of your career to retirement? Decisions will be made automatically.'))simulateToRetirement();return;}
 if(k==='retire'){if(confirm('Retire now? This ends your career.'))retireNow();return;}
 lifeAction(k,b.dataset.arg);
}
function onProPanelClick(e){
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.sign)return signContract(b.dataset.sign);
 if(b.dataset.sponsor)return acceptSponsorOffer(b.dataset.sponsor);
 if(b.dataset.decline)return declineSponsorOffer(b.dataset.decline);
 const k=b.dataset.pro;if(k==='stay')stayAtClub();if(k==='next')nextProSeason();if(k==='retire'&&confirm('Retire now? This ends your career.'))retireNow();if(k==='freeagent')freeAgentOffers();
}

function applyPostMatch(rep,fixture){
 const c=state.run.career,t=c.totals;
 if(rep.type==='match'){
  const defActions=(rep.tackles||0)+(rep.interceptions||0)+(rep.blocks||0)+(rep.clearances||0)+(rep.recoveries||0);
  t.apps++;t.goals+=rep.goals;t.assists+=rep.assists;t.shots+=rep.shots;t.keyPasses+=rep.keyPasses;t.dribbles+=rep.dribbles;
  t.tackles+=rep.tackles;t.interceptions+=rep.interceptions;t.blocks+=rep.blocks||0;t.clearances+=rep.clearances||0;t.recoveries+=rep.recoveries||0;t.aerialDuels=(t.aerialDuels||0)+(rep.aerialDuels||0);t.yellowCards=(t.yellowCards||0)+(rep.yellowCards||0);t.redCards=(t.redCards||0)+(rep.redCards||0);t.setPieceGoals=(t.setPieceGoals||0)+(rep.setPieceGoals||0);t.ratingTotal+=rep.rating;
  if(fixture.stage==='Neo Egoist League'){t.nelApps++;t.nelGoals+=rep.goals;t.nelAssists+=rep.assists;t.nelDefActions+=defActions;t.nelRatingTotal+=rep.rating;}
  if(fixture.stage==='Third Selection'){c.thirdSelection=c.thirdSelection||{apps:0,ratingTotal:0,goals:0,assists:0,defActions:0};c.thirdSelection.apps++;c.thirdSelection.ratingTotal+=rep.rating;c.thirdSelection.goals+=rep.goals;c.thirdSelection.assists+=rep.assists;c.thirdSelection.defActions+=defActions;}
  if(fixture.stage==='First Selection'){if(rep.result==='WIN')c.firstSelectionPoints+=3;else if(rep.result==='DRAW')c.firstSelectionPoints+=1;}
 }
 if(rep.type==='match'){
  const stamina=currentStats().stamina||60,planLoad=(MATCH_PLANS.find(x=>x.key===c.planKey)?.extraLoad||0)*.35,importance=fixture.importance||1;
  const fitnessLoss=EW.injuries.matchFitnessLoss(stamina,importance,planLoad/.35,rep.minutes??90);
  state.run.fitness=clamp(state.run.fitness-fitnessLoss,EW.injuries.FITNESS_FLOOR,100);
 }
 if(rep.type==='match'){
  const confDelta=rep.rating>=8.3?7:rep.rating>=7.3?4:rep.rating>=6.6?2:rep.rating>=6.0?0:rep.rating>=5.3?-3:-6;
  state.run.confidence=clamp(state.run.confidence+confDelta,0,100);
  updateRollingForm(c,rep);
 }else{
  state.run.confidence=clamp(state.run.confidence+(rep.rating>=7?2:rep.rating<6?-2:0),0,100);
 }
 state.run.lastChanges={};
 const totalDef=(rep.tackles||0)+(rep.interceptions||0)+(rep.blocks||0)+(rep.clearances||0)+(rep.recoveries||0);
 const growthPool=rep.goals?['finishing','offBall','reactions','shotPower']:rep.assists?['passing','vision','control','offBall']:totalDef>=4?['defense','reactions','stamina','physical','vision']:['ego','stamina','technique','vision'];
 const importance=fixture.importance||1;
 const growthBudget=rep.rating<5?-1:rep.rating<5.8?0:rep.rating<6.5?2:rep.rating<7.2?4:rep.rating<8?6:rep.rating<8.8?8:10;
 if(growthBudget<0){changeStat(pick(growthPool),-1);}
 else{
  // Professionals are mostly formed: match-driven growth tapers with age (Blue Lock is where players are forged).
  const points=Math.max(0,Math.round(growthBudget*(.82+importance*.16)));
  for(let i=0;i<points;i++)changeStat(pick(growthPool),1);
 }
 worldAfterFixture(fixture,rep);
 trackMilestones(rep,fixture);
 proRecordHighlight(rep,fixture);
 careerLog(fixture.stage+': '+(rep.type==='challenge'?rep.result:(fixture.team+' '+rep.teamGoals+'–'+rep.oppGoals+' '+fixture.opponent))+' · rating '+rep.rating.toFixed(1));
}
function playFixture(){
 const c=state.run.career,fixture=currentFixture();if(!c||!fixture||c.report)return;repairPrepState();if(c.prepPhase!==PREP_PHASE.READY)return;
 if(injuryBlocksFixture(fixture))return;
 if(fixture.type==='challenge'){
  state.run.pendingMatch={fixtureId:fixture.id};
  delete state.run.selections.challengeOutcome;
  state.run.mode='challengeSpin';
 }else{
  ensureFixtureCast(fixture);
  const bench=(fixture.id==='u20'&&c.u20Role==='bench')||(!!fixture.pro&&!fixture.international&&!!c.pro?.contract&&c.pro.contract.role!=='starter'&&R()<(c.pro.contract.role==='prospect'?.65:.4));
  const targetSpins=bench?4:contributionMomentCount();
  state.run.pendingMatch={fixtureId:fixture.id,spinIndex:0,targetSpins,startMinute:bench?55:0,contributions:emptyMatchContribution()};
  const pm=state.run.pendingMatch;
  pm.injuryRisk=planInjuryRisk(fixture);
  pm.ctx={tg:0,og:0,mom:0,timeline:[],flow:false,base:matchBaseLambdas(fixture)};
  pm.duel=scheduleDuel(pm,fixture);pm.objective=currentObjective().key;
  pm.critical=scheduleCritical(pm,fixture);if(pm.critical&&pm.duel&&pm.critical.at===pm.duel.at)pm.duel.at=Math.max(1,pm.critical.at-1);
  for(let i=0;i<12;i++)delete state.run.selections['duel_'+i];
  for(let i=0;i<12;i++)delete state.run.selections['contribution_'+i];
  state.run.mode='contributionSpin';
 }
 wheelRotation=0;save();renderAll();clickSound();
}
function advanceFixture(){
 const c=state.run.career,fixture=currentFixture();if(!c||!c.report)return;
 const rep=c.report;

 // The 100 Goal Challenge is a real elimination gate: no infinite retries.
 if(fixture.id==='goal100'&&!rep.passed){
  endRun('ELIMINATED — 100 GOAL CHALLENGE','You failed to score 100 goals before the clock expired. There is no retry.');
  return;
 }

 // Losing a small-sided Second Selection match puts your individual value on trial.
 if(['2v2','3v3','4v4'].includes(fixture.id)&&rep.result==='LOSS'){
  state.run.pendingSurvival={fixtureId:fixture.id,report:{rating:rep.rating,goals:rep.goals,assists:rep.assists,dribbles:rep.dribbles,tackles:rep.tackles,interceptions:rep.interceptions,blocks:rep.blocks||0,clearances:rep.clearances||0,recoveries:rep.recoveries||0}};
  state.run.pendingSurvivalResult=null;
  delete state.run.selections.survivalOutcome;
  state.run.mode='survivalSpin';wheelRotation=0;
  save();renderAll();toast('Your team lost. Spin to see if the winners choose you.');
  return;
 }

 // Winning a small-sided match: you choose who from the losing side joins you.
 if(['2v2','3v3'].includes(fixture.id)&&rep.result==='WIN'&&!(c.draftDone||{})[fixture.id]){
  const w=worldOf(),opts=(fixture.cast?.opp||[]).filter(id=>w?.players[id]?.status==='active');
  if(opts.length){c.pendingDecision={type:'draft',fixtureId:fixture.id,options:opts};save();renderAll();toast('You won. Choose who joins your side.');return;}
 }
 // First Selection: weak teams can still produce one surviving top individual.
 const nextFixture=c.fixtures[c.fixtureIndex+1];
 if(fixture.stage==='First Selection'&&(!nextFixture||nextFixture.stage!=='First Selection')){
  const q=firstSelectionQualified(),w=ensureWorld();syncMe();
  const res=(w&&EW.world.resolveFirstSelection(w,EW.rng.current,24).me)||{};
  const teamPass=w?res.teamPass:q.teamPass;
  if(!(teamPass||res.topScorer||res.egoPass||q.individualPass)){
   endRun('ELIMINATED — FIRST SELECTION','Your team finished '+(res.position||'outside the top two')+(res.position?(res.position===3?'rd':'th'):'')+' in Building 5, you were not its top scorer, and Ego ranked you #'+(res.rank||'?')+' — outside the individual survival line.');
   return;
  }
  addMilestone('selection',teamPass?'Survived the First Selection with your team.':res.topScorer?'Survived the First Selection as your team\'s top scorer.':'Survived the First Selection on Ego\'s individual evaluation (#'+res.rank+').');
  careerLog(teamPass?'First Selection cleared: your team finished in the top two.':res.topScorer?'First Selection survived as your team\'s top scorer.':'First Selection survived on Ego\'s individual evaluation (rank #'+res.rank+').');
  if(w)EW.world.resetStageStats(w,'second');
 }

 // Third Selection can cost you the U-20 match without killing the whole run.
 if(fixture.id==='thirdB'&&worldOf()&&!c.u20Role){
  const w=worldOf();syncMe();EW.world.computeRankings(w);const rk=w.players.me.rank;
  const third=c.thirdSelection||{apps:0,ratingTotal:0};const avg=third.apps?third.ratingTotal/third.apps:rep.rating;
  if(rk<=14){c.u20Role='starter';careerLog('Selected for the Blue Lock XI (rank #'+rk+').');}
  else if(rk<=30){state.run.pendingSelection={rank:rk,avg};delete state.run.selections.selectionOutcome;state.run.mode='selectionSpin';wheelRotation=0;save();renderAll();toast('Borderline. Spin the selection decision.');return;}
  else{c.u20Role='out';}
 }
 if(fixture.id==='thirdB'&&c.u20Role==='out'){skipU20(rep);return;}
 if(fixture.id==='thirdB'&&!worldOf()){
  const third=c.thirdSelection||{apps:0,ratingTotal:0,goals:0,assists:0,defActions:0};
  const thirdAvg=third.apps?third.ratingTotal/third.apps:rep.rating;
  const defPerGame=third.apps?(third.defActions||0)/third.apps:0;
  const attackingCase=(third.goals+third.assists)>=2;
  const defensiveCase=isDefensiveRole()&&defPerGame>=4.5&&thirdAvg>=6.8;
  const midfieldCase=isMidfieldRole()&&thirdAvg>=7.05;
  const weakTrial=thirdAvg<6.45||(!attackingCase&&!defensiveCase&&!midfieldCase&&thirdAvg<7.35);
  if(weakTrial){
   careerLog('Third Selection: you are not chosen for the Blue Lock XI. You miss the Japan U-20 match.');
   state.run.confidence=clamp(state.run.confidence-8,0,100);
   state.run.form=clamp(state.run.form-1,-3,3);
   betweenFixtureRecovery();c.fixtureIndex+=2;resetMatchPreparation(c);
   if(c.fixtureIndex>=c.fixtures.length){state.run.mode='nelSpin';wheelRotation=0;save();renderAll();return;}
   save();renderAll();return;
  }
 }

 // Losing the U-20 match destroys this Blue Lock run.
 if(fixture.id==='u20'&&rep.result==='LOSS'){
  endRun('BLUE LOCK PROJECT DEFEATED','Japan U-20 defeated Blue Lock. Your route through the project ends with the loss.');
  return;
 }

 if(fixture.final&&fixture.competition&&rep.result==='WIN'){
  c.trophies=c.trophies||[];
  if(!c.trophies.includes(fixture.competition)){c.trophies.push(fixture.competition);careerLog('Trophy won: '+fixture.competition+'.');}
 }
 if(fixture.knockout&&rep.result==='LOSS'){
  careerLog('Eliminated from '+fixture.competition+' at '+fixture.venue+'.');
  betweenFixtureRecovery();
  let nextIndex=c.fixtureIndex+1;
  while(nextIndex<c.fixtures.length&&c.fixtures[nextIndex].competition===fixture.competition)nextIndex++;
  c.fixtureIndex=nextIndex;resetMatchPreparation(c);
  if(c.fixtureIndex>=c.fixtures.length){completeCareer();return;}
  save();renderAll();toast('Eliminated from '+fixture.competition+'. Career continues.');
  return;
 }
  betweenFixtureRecovery(rep.type==='absent'?rep.recoveryMode:undefined);
 c.fixtureIndex++;resetMatchPreparation(c);
 if(c.fixtureIndex>=c.fixtures.length){
  if(!state.run.selections.nelClub&&!c.pro){state.run.mode='nelSpin';wheelRotation=0;save();renderAll();toast('Choose your Neo Egoist League club.');return;}
  completeCareer();return;
 }
 save();renderAll();
}
function skipU20(rep){
 const c=state.run.career;
 careerLog('Third Selection: you are not chosen for the Blue Lock XI. You watch the Japan U-20 match from the stands.');
 const w=worldOf();if(w)EW.world.addNews(w,'The Blue Lock XI defeat Japan U-20. You were not in the squad.','world');
 state.run.confidence=clamp(state.run.confidence-8,0,100);state.run.form=clamp(state.run.form-1,-3,3);
 betweenFixtureRecovery();c.fixtureIndex+=2;resetMatchPreparation(c);
 if(c.fixtureIndex>=c.fixtures.length){state.run.mode='nelSpin';wheelRotation=0;save();renderAll();return;}
 save();renderAll();
}
function selectionStage(){
 const p=state.run.pendingSelection||{rank:22,avg:6.8},edge=(22-p.rank)*2.6+(p.avg-7)*18;
 return{key:'selectionOutcome',chapter:'THIRD SELECTION',name:'Does Ego Pick You?',prompt:'You are ranked #'+p.rank+' with a '+p.avg.toFixed(2)+' trial average. Borderline players live or die on this call.',mode:'weights',options:[
  weighted('Left Out','Ego names the squad. Your name is not on it.',Math.max(6,34-edge),{},'LEFT OUT',{role:'out'}),
  weighted('Named on the Bench','You are in the squad, but you must earn minutes from the bench.',36,{},'BENCH',{role:'bench'}),
  weighted('Starting XI','Ego trusts your weapon from the first whistle.',Math.max(6,26+edge),{},'STARTER',{role:'starter'})
 ]};
}
function resolveSelectionOutcome(outcome){
 const c=state.run.career;if(!c||!outcome)return;
 c.u20Role=outcome.meta?.role||'out';
 careerLog('U-20 selection: '+outcome.name+'.');
 if(c.u20Role!=='out')addMilestone('selection','Survived a borderline U-20 selection: '+outcome.name+'.');
}
function resolveDraft(id){
 const c=state.run.career,d=c?.pendingDecision;if(!d||d.type!=='draft'||!d.options.includes(id))return;
 c.squad=(c.squad||[]).concat([id]);c.draftDone=Object.assign({},c.draftDone,{[d.fixtureId]:true});c.pendingDecision=null;
 const w=worldOf(),p=w?.players[id];
 careerLog('You pick '+(p?.name||id)+' to join your side.');
 if(typeof onDraftChoice==='function')onDraftChoice(id,d.options.filter(x=>x!==id));
 advanceFixture();
}
function addMilestone(type,text){
 const c=state.run.career;if(!c)return;c.milestones=c.milestones||[];
 const f=currentFixture();
 c.milestones.push({type,text,fx:c.fxNo||0,stage:f?.stage||''});c.milestones=c.milestones.slice(-60);
}
function enterNEL(){
 const club=state.run.selections.nelClub?.name;if(!club)return;
 const c=state.run.career,w=ensureWorld();
 if(w&&!w.nel){syncMe();EW.world.cull(w,EW.rng.current,40,'U-20 Match');EW.world.setupNEL(w,EW.rng.current,club,NEL_DATA);EW.market.updateAll(w,EW.rng.current,{initial:true});c.bid=w.players.me.bid;c.bidHistory.push(c.bid);EW.world.addNews(w,'The NEL auction opens. Only the top '+EW.market.QUALIFY+' Blue Lock players by value will survive.','market');}c.fixtures=c.fixtures.concat(nelFixtures(club));state.run.mode='career';resetMatchPreparation(c);careerLog('Signed into '+club+' under '+NEL_DATA[club].master+'.');save();renderAll();toast('Neo Egoist League begins.');
}
function canContinueBeyondNEL(){
 const c=state.run.career;
 return !!(c&&c.complete&&!c.eliminated&&!c.postNelStarted&&state.run.selections.nelClub);
}
function startPostNelCareer(){
 const c=state.run.career;if(!c||c.postNelStarted)return;
 const club=state.run.selections.nelClub?.name||c.proClub||'Bastard München';
 c.postNelStarted=true;c.proClub=club;c.complete=false;c.eliminated=false;c.finalStatus=null;c.finalReason=null;c.trophies=c.trophies||[];
 c.fixtures=c.fixtures.concat(postNelFixtures(club));
 state.run.mode='career';resetMatchPreparation(c);
 careerLog('Professional career begins with '+club+'. The NEL was only the start.');
 save();renderAll();toast('Professional career unlocked.');
}
function continueProCareer(){if(canContinueBeyondNEL())startProfessional();}

const EPILOGUE_CLUBS=[
 {name:'Manshine City',prestige:89},{name:'Bastard München',prestige:94},{name:'Ubers',prestige:92},{name:'Paris X Gen',prestige:93},{name:'FC Barcha',prestige:88},
 {name:'Royale Madrid',prestige:98},{name:'Rhein Adler',prestige:95},{name:'London Red',prestige:94},{name:'Berserk Dortmund',prestige:92},{name:'Torino Ubers',prestige:93}
];
function epilogueRoleRates(){
 const role=state.run.selections.position?.name||'Centre Forward';
 if(['Centre Forward','Second Striker','Target Forward','Pressing Forward'].includes(role))return{goal:.52,assist:.20,def:1.15};
 if(['Left Wing','Right Wing','False Nine','Attacking Midfielder'].includes(role))return{goal:.32,assist:.30,def:1.35};
 if(['Central Midfielder'].includes(role))return{goal:.18,assist:.30,def:2.65};
 if(['Defensive Midfielder'].includes(role))return{goal:.12,assist:.20,def:4.15};
 if(['Left Back','Right Back','Left Wing-Back','Right Wing-Back'].includes(role))return{goal:.07,assist:.18,def:4.35};
 return{goal:.06,assist:.10,def:5.15};
}
function clubPrestige(name){return EPILOGUE_CLUBS.find(x=>x.name===name)?.prestige||88;}
function canSimulateCareerEpilogue(){
 const c=state.run.career;
 return !!(c&&c.complete&&!c.eliminated&&c.postNelStarted&&!c.epilogue?.completed);
}
function resolveHistoricalWorldCupDraw(c){
 if(!c||c.epilogueFinalResolution)return c?.epilogueFinalResolution||null;
 const idx=[...(c.history||[])].map((h,i)=>({h,i})).reverse().find(x=>x.h.stage==='Senior World Cup'&&x.h.opponent==='World Champions'&&/^DRAW\s+\d+[–-]\d+/.test(x.h.summary||''))?.i;
 if(idx===undefined)return null;
 const hist=c.history[idx],m=(hist.summary||'').match(/^DRAW\s+(\d+)[–-](\d+)/);
 if(!m)return null;
 const avg=c.totals.apps?c.totals.ratingTotal/c.totals.apps:7,winChance=clamp(.5+(overall()-88)*.008+(avg-7)*.05,.34,.72),win=R()<winChance;
 const loserPens=int(3,5),winnerPens=loserPens+1,shoot=win?winnerPens+'–'+loserPens:loserPens+'–'+winnerPens;
 hist.summary=hist.summary.replace(/^DRAW\s+(\d+)[–-](\d+)/,(win?'WIN ':'LOSS ')+m[1]+'–'+m[2]+' ('+shoot+' pens)');
 const li=(c.log||[]).findIndex(x=>x.includes('Senior World Cup:')&&x.includes('World Champions'));
 if(li>=0)c.log[li]=c.log[li].replace(/Japan\s+\d+[–-]\d+\s+World Champions/,'Japan '+m[1]+'–'+m[2]+' World Champions ('+shoot+' pens) · '+(win?'WIN':'LOSS'));
 if(win){
  c.trophies=c.trophies||[];
  if(!c.trophies.includes('Senior World Cup'))c.trophies.push('Senior World Cup');
 }
 c.epilogueFinalResolution=(win?'Japan win':'Japan lose')+' the previously drawn Senior World Cup final '+shoot+' on penalties after '+m[1]+'–'+m[2]+'.';
 careerLog(c.epilogueFinalResolution);
 return c.epilogueFinalResolution;
}
function epilogueLegacy(ep){
 const worldAwards=ep.awards.filter(x=>x.includes('World Player of the Year')).length;
 const worldCups=ep.honours.filter(x=>x.includes('Senior World Cup')).length+(state.run.career.trophies||[]).filter(x=>/^Senior World Cup/.test(x)).length;
 const score=ep.peakOvr+worldAwards*4+worldCups*5+ep.honours.length*.55+Math.min(8,ep.lifetime.goals/100)+Math.min(5,ep.lifetime.assists/120);
 if(score>=132)return'All-Time Great';
 if(score>=123)return'World Football Legend';
 if(score>=114)return'Global Icon';
 if(score>=106)return'International Great';
 if(score>=98)return'Club Legend';
 return'Elite Veteran';
}
function simulateCareerEpilogue(){
 if(state.run.career?.pro){simulateToRetirement();return;}
 const c=state.run.career;if(!canSimulateCareerEpilogue())return;
 const finalResolution=resolveHistoricalWorldCupDraw(c);
 c.detailedFinalStatus=c.detailedFinalStatus||c.finalStatus;
 const startAge=21,stamina=currentStats().stamina||60,physical=currentStats().physical||60;
 const retirementAge=clamp(35+Math.round((stamina-70)/22)+int(-1,2),33,39);
 let club=c.proClub||state.run.selections.nelClub?.name||'Manshine City',ovr=overall(),peakOvr=ovr;
 const detailedApps=Math.max(1,c.totals.apps||1),role=epilogueRoleRates();
 const historicGoal=(c.totals.goals||0)/detailedApps,historicAssist=(c.totals.assists||0)/detailedApps;
 const historicDef=((c.totals.tackles||0)+(c.totals.interceptions||0)+(c.totals.blocks||0)+(c.totals.clearances||0)+(c.totals.recoveries||0))/detailedApps;
 const baseGoal=historicGoal*.58+role.goal*.42,baseAssist=historicAssist*.55+role.assist*.45,baseDef=historicDef*.58+role.def*.42;
 const lifetime={apps:c.totals.apps||0,goals:c.totals.goals||0,assists:c.totals.assists||0,defActions:Math.round(historicDef*detailedApps),ratingTotal:c.totals.ratingTotal||0,caps:0,intGoals:0};
 const honours=[],awards=[],transfers=[],seasons=[];let majorInjuries=0,captain=false;
 for(let age=startAge;age<retirementAge;age++){
  const ageCurve=age<=24?pick([0,1,1,2]):age<=28?pick([0,0,1,1]):age<=31?pick([-1,0,0,1]):age<=34?pick([-1,-1,0,0]):pick([-2,-1,-1,0]);
  const injuryChance=clamp(.055+Math.max(0,age-30)*.017-Math.max(0,stamina-70)*.0012,.035,.28),events=[],seasonHonours=[],seasonAwards=[];
  let apps=int(34,47),injuryPenalty=0;
  if(R()<injuryChance){
   majorInjuries++;const severe=R()<.28;const missed=severe?int(14,24):int(6,13);apps=Math.max(16,apps-missed);injuryPenalty=severe?-.35:-.12;
   events.push(severe?'Major injury costs '+missed+' matches.':'Injury interruption costs '+missed+' matches.');
  }
  const rating=clamp(6.65+(ovr-82)*.052+rand(-.34,.34)+injuryPenalty,6.05,9.25);
  let delta=ageCurve+(rating>=8.25&&age<=30?1:0)+(rating<6.65?-1:0)-(majorInjuries>=3&&age>=31?1:0);
  if(age>=33&&physical<65)delta--;
  ovr=clamp(ovr+delta,62,103);peakOvr=Math.max(peakOvr,ovr);
  const outputScale=clamp(.80+(ovr-78)/52,.72,1.30),ageFade=age>=34?.90:1;
  const goals=Math.max(0,Math.round(apps*baseGoal*outputScale*ageFade*rand(.80,1.20)));
  const assists=Math.max(0,Math.round(apps*baseAssist*outputScale*rand(.80,1.20)));
  const defActions=Math.max(0,Math.round(apps*baseDef*clamp(.84+(ovr-80)/60,.74,1.26)*rand(.84,1.16)));
  const prestige=clubPrestige(club),teamPower=(ovr+prestige)/2;
  if(R()<clamp(.10+(teamPower-86)*.026,.05,.56)){seasonHonours.push('League Title');honours.push('League Title — '+club+' (Age '+age+')');}
  if(R()<clamp(.10+(teamPower-87)*.018,.06,.38)){seasonHonours.push('Domestic Cup');honours.push('Domestic Cup — '+club+' (Age '+age+')');}
  if(R()<clamp(.035+(teamPower-91)*.018,.025,.32)){seasonHonours.push('Champions Cup');honours.push('Champions Cup — '+club+' (Age '+age+')');}
  if(age===startAge+4||age===startAge+8||age===startAge+12||age===startAge+16){
   const wcWin=R()<clamp(.07+(ovr-86)*.016,.05,.36),caps=int(5,8),ig=Math.max(0,Math.round(caps*baseGoal*.48*rand(.7,1.25)));
   lifetime.caps+=caps;lifetime.intGoals+=ig;
   events.push('Senior World Cup: '+(wcWin?'Japan win the tournament.':'Japan fall short of the title.'));
   if(wcWin){seasonHonours.push('Senior World Cup');honours.push('Senior World Cup — Japan (Age '+age+')');}
  }else{
   const caps=age>=35?int(2,6):int(6,11),ig=Math.max(0,Math.round(caps*baseGoal*.42*rand(.7,1.25)));lifetime.caps+=caps;lifetime.intGoals+=ig;
  }
  if(age===startAge+2||age===startAge+6||age===startAge+10||age===startAge+14){
   if(R()<clamp(.22+(ovr-84)*.025,.15,.68)){seasonHonours.push('Continental Championship');honours.push('Continental Championship — Japan (Age '+age+')');}
  }
  if(goals>=30){seasonAwards.push('Golden Boot');awards.push('Golden Boot — Age '+age);}
  if(role.def>=4&&defActions>=apps*4.5&&rating>=7.65){seasonAwards.push('Defender of the Year');awards.push('Defender of the Year — Age '+age);}
  if(rating>=8.05&&R()<.42){seasonAwards.push('League Player of the Year');awards.push('League Player of the Year — Age '+age);}
  if(ovr>=91&&rating>=7.7&&R()<.52){seasonAwards.push('World Best XI');awards.push('World Best XI — Age '+age);}
  if(ovr>=95&&rating>=8.05&&R()<clamp(.12+(ovr-95)*.04+(rating-8)*.16,.10,.48)){seasonAwards.push('World Player of the Year');awards.push('World Player of the Year — Age '+age);}
  if(!captain&&age>=26&&ovr>=91&&R()<.32){captain=true;events.push('Named captain at '+club+'.');}
  if(age<=31&&R()<.18&&ovr>=clubPrestige(club)-1){
   const candidates=EPILOGUE_CLUBS.filter(x=>x.name!==club&&x.prestige>=clubPrestige(club)+1&&x.prestige<=ovr+5);
   if(candidates.length){const old=club,next=pick(candidates).name;club=next;transfers.push(old+' → '+next+' (Age '+age+')');events.push('Transfers from '+old+' to '+next+'.');}
  }else if(age>=33&&R()<.13){
   const candidates=EPILOGUE_CLUBS.filter(x=>x.name!==club&&x.prestige<=clubPrestige(club));
   if(candidates.length){const old=club,next=pick(candidates).name;club=next;transfers.push(old+' → '+next+' (Age '+age+')');events.push('Veteran move from '+old+' to '+next+'.');}
  }
  lifetime.apps+=apps;lifetime.goals+=goals;lifetime.assists+=assists;lifetime.defActions+=defActions;lifetime.ratingTotal+=rating*apps;
  seasons.push({age,club,ovr,apps,goals,assists,defActions,rating:Number(rating.toFixed(2)),honours:seasonHonours,awards:seasonAwards,events});
 }
 const retirementOvr=ovr,lifetimeAvg=lifetime.apps?lifetime.ratingTotal/lifetime.apps:0;
 const ep={completed:true,startAge,retirementAge,peakOvr,retirementOvr,club,seasons,honours,awards,transfers,lifetime,averageRating:Number(lifetimeAvg.toFixed(2)),majorInjuries,finalResolution};
 ep.legacy=epilogueLegacy(ep);c.epilogue=ep;c.finalStatus='RETIRED — '+ep.legacy;
 c.finalReason='Retires at '+retirementAge+' after '+lifetime.apps+' senior appearances, '+lifetime.goals+' goals, '+lifetime.assists+' assists and a peak OVR of '+peakOvr+'.';
 careerLog('Career epilogue complete: retires at '+retirementAge+' as '+ep.legacy+'.');
 save();renderAll();toast('Full career simulated to retirement.');
}
function renderCareerEpilogue(){
 const box=$('#careerEpilogue'),c=state.run.career,e=c?.epilogue;
 if(!box)return;
 if(!e?.completed){box.hidden=true;box.innerHTML='';return;}
 box.hidden=false;
 const seasons=e.seasons.map(s=>'<div class="epilogue-season"><div class="epilogue-season-head"><span>AGE '+s.age+' · '+esc(s.club)+'</span><strong>OVR '+s.ovr+'</strong></div><div class="epilogue-season-stats"><span>'+s.apps+' apps</span><span>'+s.goals+' G</span><span>'+s.assists+' A</span><span>'+s.defActions+' DEF</span><span>'+s.rating.toFixed(2)+' AVG</span></div>'+((s.honours.length||s.awards.length||s.events.length)?'<p>'+[...s.honours,...s.awards,...s.events].map(esc).join(' · ')+'</p>':'')+'</div>').join('');
 box.innerHTML='<div class="subhead"><div><span class="kicker">CAREER EPILOGUE</span><h3>'+esc(e.legacy)+'</h3></div><span class="small-status">RETIRED '+e.retirementAge+'</span></div>'+(e.finalResolution?'<div class="epilogue-resolution">'+esc(e.finalResolution)+'</div>':'')+'<div class="epilogue-lifetime"><div><span>APPS</span><strong>'+e.lifetime.apps+'</strong></div><div><span>GOALS</span><strong>'+e.lifetime.goals+'</strong></div><div><span>ASSISTS</span><strong>'+e.lifetime.assists+'</strong></div><div><span>DEF</span><strong>'+e.lifetime.defActions+'</strong></div><div><span>PEAK</span><strong>'+e.peakOvr+'</strong></div><div><span>CAPS</span><strong>'+e.lifetime.caps+'</strong></div></div><p class="epilogue-summary">'+e.honours.length+' later-career trophies · '+e.awards.length+' individual honours · '+e.transfers.length+' transfers · '+e.majorInjuries+' major injury interruptions</p><div class="epilogue-seasons">'+seasons+'</div>';
}

function completeCareer(){
 if(state.run.career?.pro&&!state.run.career.pro.retired){finishProSeason();return;}
 const c=state.run.career,s=currentStats(),ov=overall(s),bid=c.bid||Math.max(5,Math.round((ov-50)*2+c.totals.goals*8+c.totals.assists*5));
 c.bid=bid;c.trophies=c.trophies||[];
 if(!c.postNelStarted){
  const w=worldOf(),pos=w&&w.nel?EW.market.position(w,'me'):(bid>=30?1:99),cut=w&&w.nel?EW.market.cutoff(w):30;
  c.finalMarketPos=pos;c.finalCutoff=cut;
  if(pos>EW.market.QUALIFY){
   c.complete=true;c.eliminated=true;c.finalStatus='ELIMINATED — NEL FINAL CUT ('+pos+(pos===24?'th — one place short':'th')+')';
   c.finalReason='Your final ¥'+bid+'m valuation ranks '+pos+'th. The 23rd place stood at ¥'+cut+'m. Only the top '+EW.market.QUALIFY+' continue.';
   state.run.mode='complete';careerLog(c.finalStatus+': '+c.finalReason);save();renderAll();toast(c.finalStatus);return;
  }
  careerLog(pos>=21?'You survive the NEL by a hair: '+pos+'th place, ¥'+bid+'m.':'NEL auction complete: '+pos+(pos===1?'st':pos===2?'nd':pos===3?'rd':'th')+' at ¥'+bid+'m. You are in the top '+EW.market.QUALIFY+'.');
  c.qualifiedPos=pos;c.highestBid=Math.max(c.highestBid||0,bid);addMilestone(pos>=21?'selection':'rank',pos>=21?'Survived the NEL cut by a hair: '+pos+'th at ¥'+bid+'m.':'Finished the NEL auction '+ordinal(pos)+' at ¥'+bid+'m.');
  startProfessional();return;
 }
 const avg=c.totals.apps?c.totals.ratingTotal/c.totals.apps:0,trophies=c.trophies.length;
 let status='Established Professional';
 if(c.trophies.some(t=>/^Senior World Cup/.test(t)))status='World Champion';
 else if(ov>=98&&avg>=8.2)status='World-Class Superstar';
 else if(ov>=94||avg>=7.8)status='International Star';
 else if(ov>=89||avg>=7.35)status='Elite Professional';
 else if(ov>=84)status='Top-Flight Professional';
 c.complete=true;c.eliminated=false;c.finalStatus=status;
 c.finalReason='Your extended career ends after '+c.totals.apps+' appearances with '+trophies+' major '+(trophies===1?'trophy':'trophies')+' and a peak OVR of '+ov+'.';
 state.run.mode='complete';careerLog('Final career status: '+status+'.');save();renderAll();toast('Career complete: '+status);
}

function renderCondition(){
 const confidence=clamp(Math.round(state.run.confidence??50),0,100);
 const form=clamp(Number(state.run.form??0),-3,3);
 const fitness=clamp(Math.round(state.run.fitness??100),0,100);
 const formPct=Math.round(((form+3)/6)*100);
 $('#confidenceValue').textContent=confidence;
 $('#formValue').textContent=(form>0?'+':'')+form;
 $('#fitnessValue').textContent=fitness;
 $('#confidenceBar').style.width=confidence+'%';
 $('#formBar').style.width=formPct+'%';
 $('#fitnessBar').style.width=fitness+'%';
}
function canRetryRebalancedGoal100(){
 const c=state.run.career,fixture=currentFixture();
 if(!c||c.goal100BalanceRetryUsed||fixture?.id!=='goal100')return false;
 const failedReport=!!(c.report&&c.report.type==='challenge'&&!c.report.passed);
 const eliminatedHere=!!(c.complete&&c.eliminated&&c.finalStatus==='ELIMINATED — 100 GOAL CHALLENGE');
 return failedReport||eliminatedHere;
}
function retryRebalancedGoal100(){
 const c=state.run.career;if(!canRetryRebalancedGoal100())return;
 c.goal100BalanceRetryUsed=true;
 c.complete=false;c.eliminated=false;c.finalStatus=null;c.finalReason=null;c.report=null;
 state.run.mode='career';state.run.pendingMatch=null;
 delete state.run.selections.challengeOutcome;
 setPrepPhase(c,PREP_PHASE.READY);
 careerLog('Balance update: one-time 100 Goal Challenge retry granted with the same player.');
 save();renderAll();toast('100 Goal Challenge reopened.');
}
function renderCareer(){
 const show=state.run.mode==='career'||state.run.mode==='complete'||state.run.mode==='pro';
 $('#setupPanel').hidden=show;$('#careerPanel').hidden=!show;
 if(!show)return;
 const c=state.run.career,fixture=currentFixture();
 renderProPanel();
 if(state.run.mode==='pro'){
  ['#prepArea','#matchReport','#advanceFixtureBtn','#retryGoal100Btn','#continueProCareerBtn','#simulateCareerEpilogueBtn','#careerEpilogue','#decisionPanel'].forEach(sel=>{const e=$(sel);if(e)e.hidden=true;});
  $('#careerStage').textContent='PROFESSIONAL LIFE';$('#fixtureTitle').textContent=c.pendingProDecision?.type==='contract'?'Contract Offers':'Season Review';$('#fixtureSubtitle').textContent='Decide your next chapter.';$('#fixtureCount').textContent='S'+(c.pro?.season||1);$('#fixtureType').textContent='PRO';
  renderCareerLog();return;
 }
 if(c.complete){
  const eliminated=!!c.eliminated;
  $('#careerStage').textContent=eliminated?'RUN ENDED':'CAREER COMPLETE';
  $('#fixtureTitle').textContent=c.finalStatus||'Career Complete';
  $('#fixtureSubtitle').textContent=c.finalReason||('Final bid: ¥'+(c.bid||0)+'m');
  $('#fixtureCount').textContent='FINAL';$('#fixtureType').textContent=eliminated?'ELIMINATED':c.epilogue?.completed?'RETIRED':canSimulateCareerEpilogue()?'EPILOGUE READY':'ARCHIVE READY';
  $('#prepArea').hidden=true;$('#matchReport').hidden=false;
  const ep=c.epilogue?.completed?c.epilogue:null,lt=ep?ep.lifetime:c.totals,defTotal=ep?(lt.defActions||0):((lt.tackles||0)+(lt.interceptions||0)+(lt.blocks||0)+(lt.clearances||0)+(lt.recoveries||0));
  $('#matchReport').innerHTML='<span class="result-eyebrow '+(eliminated?'loss':'win')+'">'+(eliminated?'ELIMINATED':ep?'RETIRED':'SURVIVED')+'</span><h3>'+esc(c.finalStatus||'Career Complete')+'</h3><p>'+esc(c.finalReason||'Your Blue Lock run is complete.')+'</p><div class="performance-line"><span>APPS <b>'+lt.apps+'</b></span><span>GOALS <b>'+lt.goals+'</b></span><span>ASSISTS <b>'+lt.assists+'</b></span><span>DEF <b>'+defTotal+'</b></span><span>'+(ep?'PEAK':'BID')+' <b>'+(ep?ep.peakOvr:'¥'+(c.bid||0)+'m')+'</b></span></div>';
  $('#matchReport').innerHTML+='<div class="subhead"><div><span class="kicker">CAREER BIOGRAPHY</span><h3>What made this footballer</h3></div></div>'+biographyHtml(careerSummary(),false);
  $('#advanceFixtureBtn').hidden=true;$('#retryGoal100Btn').hidden=!canRetryRebalancedGoal100();$('#continueProCareerBtn').hidden=!canContinueBeyondNEL();$('#simulateCareerEpilogueBtn').hidden=!canSimulateCareerEpilogue();renderCareerEpilogue();renderCareerLog();return;
 }
 $('#continueProCareerBtn').hidden=true;$('#simulateCareerEpilogueBtn').hidden=true;$('#careerEpilogue').hidden=true;
 $('#prepArea').hidden=!!c.report;
 $('#careerStage').textContent=fixture.stage;$('#fixtureTitle').textContent=fixture.venue;
 $('#fixtureSubtitle').textContent=fixture.type==='challenge'?'Resolve the between-game event, choose your plan, then spin the 100-goal result.':'Resolve the between-game event first. Then choose a match plan and spin the actual actions you contribute.';
 $('#fixtureCount').textContent=(c.fixtureIndex+1)+' / '+c.fixtures.length;$('#fixtureType').textContent=fixture.type.toUpperCase();
 $('#homeLabel').textContent=fixture.type==='challenge'?'PLAYER':'YOUR SIDE';$('#homeTeam').textContent=fixture.team;const roleNote=c.temporaryPosition?' · TEMP '+(positionStage.options.find(o=>o.name===c.temporaryPosition)?.short||c.temporaryPosition):'';$('#homeStars').textContent=fixture.type==='challenge'?'One attempt. 100 goals required.':'OVR '+overall()+' · '+(state.run.selections.primaryWeapon?.name||'No weapon')+roleNote;
 $('#awayTeam').textContent=fixture.opponent;$('#awayStars').textContent=(fixture.stars||[]).slice(0,4).join(' · ');$('#fixtureStageTag').textContent=fixture.stage;$('#fixtureVenue').textContent=fixture.venue;
 renderCondition();renderTraining();renderPlans();renderObjectives();renderPersonalPrep();renderDash();renderDecision();
 const inj=$('#injuryNotice');if(state.run.injury){inj.hidden=false;const ij=state.run.injury;inj.textContent=ij.name+(ij.out>0?' — unavailable for '+ij.out+' fixture(s)':' — playing limited ('+(ij.limited||0)+' fixture(s), −'+(ij.penalty||0)+' to effective attributes)')+(ij.rushed?' · rushed back':'')+'.';}else inj.hidden=true;
 repairPrepState();$('#playMatchBtn').disabled=c.prepPhase!==PREP_PHASE.READY;
 $('#playMatchBtn').textContent=fixture.type==='challenge'?'Spin 100 Goal Challenge':'Begin Contribution Spins';
 const goalRetry=canRetryRebalancedGoal100();
 $('#matchReport').hidden=!c.report;
 $('#advanceFixtureBtn').hidden=!c.report||goalRetry||!!c.pendingDecision;
 $('#retryGoal100Btn').hidden=!goalRetry;
 if(c.report)renderMatchReport(c.report,fixture);
 renderCareerLog();
}
function renderTraining(){
 const c=state.run.career;repairPrepState();
 const phase=c.prepPhase||PREP_PHASE.EVENT;
 const eventPanel=$('#betweenEventPanel'),trainingPanel=$('#trainingChoicePanel'),completedPanel=$('#completedPrepPanel'),planPanel=$('#matchPlanPanel');
 const blocked=injuryBlocksFixture(),room=$('#injuryRoomPanel');
 eventPanel.hidden=blocked||phase!==PREP_PHASE.EVENT;
 trainingPanel.hidden=blocked||phase!==PREP_PHASE.TRAINING;
 completedPanel.hidden=blocked||phase!==PREP_PHASE.READY;
 planPanel.hidden=blocked||phase!==PREP_PHASE.READY;
 room.hidden=!blocked;
 if(blocked){
  const inj=state.run.injury;
  $('#injuryRoomTitle').textContent=inj.name+' — out for '+inj.out+' more fixture'+(inj.out===1?'':'s');
  $('#injuryRoomActions').innerHTML=injuryRoomOptions().map(o=>'<button type="button" class="training-action" data-injury="'+o.key+'"><strong>'+esc(o.name)+'</strong><span>'+esc(o.desc)+'</span></button>').join('');
 }
 const knock=state.run.injury&&!(state.run.injury.out>0)&&(state.run.injury.limited||0)>0;
 $('#treatKnockBtn').hidden=!(knock&&phase===PREP_PHASE.EVENT)||!!c.pendingDecision;
 $('#betweenGameBtn').disabled=!!c.pendingDecision;
 if(phase===PREP_PHASE.EVENT&&c.pendingDecision?.type==='scene')$('#betweenEventText').textContent='Resolve the situation above first.';
 if(phase===PREP_PHASE.EVENT&&c.lastScene&&!c.pendingDecision)$('#betweenEventText').textContent=c.lastScene.title+' → '+c.lastScene.result+'. '+c.lastScene.text+' Now spin the between-game event.';
 if(phase===PREP_PHASE.READY){
  repairPrepResolution(c);
  const r=c.prepResolution||{event:c.betweenEvent||'Between-game event',outcome:'Resolved',detail:''};
  $('#completedPrepEvent').textContent=r.event+' → '+r.outcome;
  $('#completedPrepOutcome').textContent=r.detail||'This fixture’s pre-match event has been completed. Choose your match plan below.';
 }
 if(phase===PREP_PHASE.EVENT){
  $('#prepHeading').textContent='See what happens before the match';
  $('#prepStatus').textContent='Event not spun';
  $('#betweenEventText').textContent='Spin first. The result can create training, learning, recovery, injury, tactical growth, an ego event or something stranger.';
 }else if(phase===PREP_PHASE.TRAINING){
  $('#prepHeading').textContent='Training opportunity';
  $('#prepStatus').textContent=c.betweenEvent||'Training';
 }else if(phase===PREP_PHASE.FOLLOWUP){
  $('#prepHeading').textContent='Resolve the event';
  $('#prepStatus').textContent=c.betweenEvent||'Follow-up required';
 }else{
  $('#prepHeading').textContent='Ready for the fixture';
  $('#prepStatus').textContent=c.trainingResult||c.betweenEvent||'Prepared';
 }
 $('#trainingActions').innerHTML=TRAINING_ACTIONS.map(a=>'<button type="button" class="training-action '+(c.trainingKey===a.key?'selected':'')+'" data-train="'+a.key+'" '+(phase!==PREP_PHASE.TRAINING?'disabled':'')+'><strong>'+esc(a.name)+'</strong><span>'+esc(a.desc)+'</span><em>'+(a.cost<0?'Recovery focus':'Physical load '+Math.max(1,Math.round(a.cost*.38))+' · quality is spun')+'</em></button>').join('');
}
function renderPlans(){
 const c=state.run.career;
 repairPrepState();const ready=c.prepPhase===PREP_PHASE.READY;$('#matchPlans').innerHTML=MATCH_PLANS.map(p=>'<button type="button" class="plan-button '+(c.planKey===p.key?'selected':'')+'" data-plan="'+p.key+'" '+(!ready||c.report?'disabled':'')+'><strong>'+esc(p.name)+'</strong><span>'+esc(p.desc)+'</span></button>').join('');
}
function renderMatchReport(r,f){
 if(r.type==='absent'){
  const cls=r.result==='WIN'?'win':r.result==='LOSS'?'loss':'draw';
  $('#matchReport').innerHTML='<span class="result-eyebrow '+cls+'">'+r.result+' · ABSENT</span><div class="scoreline"><strong>'+r.teamGoals+' – '+r.oppGoals+'</strong><small>'+esc(f.team)+' vs '+esc(f.opponent)+'</small></div><p>You were injured and watched from the stands ('+(r.recoveryMode==='rehab'?'rehabilitation focus':'full rest')+').</p><div class="performance-line"><span>FITNESS <b>'+Math.round(state.run.fitness)+'</b></span></div>';return;
 }
 if(r.type==='challenge'){
  $('#matchReport').innerHTML='<span class="result-eyebrow '+(r.passed?'win':'loss')+'">'+esc(r.result)+'</span><div class="scoreline"><strong>'+r.challengeScore+'/100</strong></div><p>'+esc(r.moments.join(' '))+'</p><div class="performance-line"><span>RATING <b>'+r.rating.toFixed(1)+'</b></span><span>FITNESS <b>'+Math.round(state.run.fitness)+'</b></span></div>';return;
 }
 const cls=r.result==='WIN'?'win':r.result==='LOSS'?'loss':'draw';
 const defTotal=(r.tackles||0)+(r.interceptions||0)+(r.blocks||0)+(r.clearances||0)+(r.recoveries||0);
 const spins=(r.contributionLabels||[]).map(x=>'<span class="contribution-chip">'+esc(x)+'</span>').join('');
 $('#matchReport').innerHTML='<span class="result-eyebrow '+cls+'">'+r.result+'</span><div class="scoreline"><strong>'+r.teamGoals+' – '+r.oppGoals+'</strong><small>'+esc(f.team)+' vs '+esc(f.opponent)+(r.decidedBy==='AET'?' · AET':r.decidedBy==='PENALTIES'&&r.shootout?' · '+r.shootout.team+'–'+r.shootout.opp+' pens':'')+'</small></div>'+(r.flow?flowReportHtml(r):'')+timelineBlock(r)+'<div class="contribution-summary">'+spins+'</div><div class="performance-line"><span>G <b>'+r.goals+'</b></span><span>A <b>'+r.assists+'</b></span><span>SHOTS <b>'+r.shots+'</b></span><span>KEY PASSES <b>'+r.keyPasses+'</b></span><span>DRIBBLES <b>'+r.dribbles+'</b></span><span>TACKLES <b>'+r.tackles+'</b></span><span>INTERCEPTIONS <b>'+r.interceptions+'</b></span><span>BLOCKS <b>'+(r.blocks||0)+'</b></span><span>CLEARANCES <b>'+(r.clearances||0)+'</b></span><span>RECOVERIES <b>'+(r.recoveries||0)+'</b></span><span>AERIAL <b>'+(r.aerialDuels||0)+'</b></span><span>YC <b>'+(r.yellowCards||0)+'</b></span><span>RC <b>'+(r.redCards||0)+'</b></span><span>DEF ACTIONS <b>'+defTotal+'</b></span><span>RATING <b>'+r.rating.toFixed(1)+'</b></span></div><div class="moment-list">'+r.moments.map(m=>'<p>• '+esc(m)+'</p>').join('')+'</div>'+reportWorldBlock(r);
}
function reportWorldBlock(r){
 const parts=[];
 if(r.scorers?.length||r.oppScorers?.length){
  const fmt=x=>esc(x.id==='me'?'You':x.name.split(' ').slice(-1)[0])+(x.assist?' <small>('+(x.assist==='me'?'your assist':esc(worldOf()?.players[x.assist]?.short||''))+')</small>':'');
  parts.push('<div class="scorers"><span>⚽ '+(r.scorers||[]).map(fmt).join(', ')+'</span>'+(r.oppScorers?.length?'<span class="opp">'+r.oppScorers.map(fmt).join(', ')+'</span>':'')+'</div>');
 }
 if(r.standout)parts.push('<p class="standout">Standout '+(r.standout.side==='mate'?'teammate':'opponent')+': <b>'+esc(r.standout.name)+'</b> ('+r.standout.r.toFixed(1)+')</p>');
 const chips=[];
 if(r.rankAfter)chips.push('<span>RANK <b>#'+r.rankAfter+'</b> '+moveTag(r.rankBefore,r.rankAfter)+'</span>');
 if(r.bidAfter!=null){const d=r.bidAfter-(r.bidBefore||r.bidAfter);chips.push('<span>VALUE <b>¥'+r.bidAfter+'m</b> <span class="mv '+(d>0?'up':d<0?'down':'flat')+'">'+(d>0?'▲':d<0?'▼':'—')+(d?Math.abs(d):'')+'</span></span>');chips.push('<span>AUCTION <b>'+ordinal(r.marketPos)+'</b> · CUT ¥'+r.cutoff+'m</span>');}
 if(chips.length)parts.push('<div class="performance-line world-line">'+chips.join('')+'</div>');
 if(r.news?.length)parts.push('<div class="news-list compact">'+r.news.map(n=>'<div class="news market">'+esc(n)+'</div>').join('')+'</div>');
 if(r.weaponLines?.length)parts.push('<div class="moment-list weapon">'+r.weaponLines.map(m=>'<p>⬢ '+esc(m)+'</p>').join('')+'</div>');
 if(r.dramaLines?.length)parts.push('<div class="moment-list drama">'+r.dramaLines.map(m=>'<p>◆ '+esc(m)+'</p>').join('')+'</div>');
 return parts.join('');
}

// ===== WORLD UI: dashboard, rankings, dossiers, decisions =====
function moveTag(prev,cur){
 if(!prev||!cur||prev===cur)return'<span class="mv flat" aria-label="no change">—</span>';
 const d=prev-cur;return d>0?'<span class="mv up" aria-label="up '+d+'">▲'+d+'</span>':'<span class="mv down" aria-label="down '+(-d)+'">▼'+(-d)+'</span>';
}
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function renderDash(){
 const box=$('#careerDash');if(!box)return;const c=state.run.career,w=worldOf();
 if(!c||!w){box.innerHTML='';return;}
 const me=w.players.me,q=qualificationStatus(),f=currentFixture(),nel=!!w.nel&&f?.stage==='Neo Egoist League';
 const rival=typeof mainRival==='function'?mainRival():null;
 const tiles=[
  '<div class="dash-tile rank"><span>BLUE LOCK RANK</span><strong>#'+(me.rank||'—')+'<small>/'+w.rankings.length+'</small>'+moveTag(me.prevRank,me.rank)+'</strong></div>',
  nel?'<div class="dash-tile"><span>AUCTION VALUE</span><strong>¥'+me.bid+'m</strong>'+moveTag(me.prevBid?-me.prevBid:null,me.bid?-me.bid:null).replace(/▲(\d+)/,(m,d)=>'▲¥'+d+'m').replace(/▼(\d+)/,(m,d)=>'▼¥'+d+'m')+'</div>':'<div class="dash-tile"><span>OVERALL</span><strong>'+overall()+'</strong><em>'+esc(state.run.selections.primaryWeapon?.short||state.run.selections.primaryWeapon?.name||'')+'</em></div>',
  '<div class="dash-tile"><span>MAIN RIVAL</span><strong class="small">'+esc(rival?rival.name:'None yet')+'</strong>'+(rival?'<em>'+esc(rival.status)+'</em>':'')+'</div>'
 ];
 const n=narrative(),arcs=n?EW.arcs.active(n):[],press=n?EW.pressure.top(n.pressure,3):[];
 const story=(arcs.length||press.length)?'<div class="story-strip">'+arcs.map(a=>{const d=EW.arcs.describe(a),who=a.actors[1]&&w.players[a.actors[1]]?' · '+w.players[a.actors[1]].short:'';return'<span class="arc-chip stage-'+a.stage+(a.major?' major':'')+'" title="Pressure '+d.pressure+'">'+esc(d.label+who)+' <b>'+esc(d.stage)+'</b></span>';}).join('')+press.map(x=>'<span class="press-chip" title="'+esc(x.desc)+'">'+esc(x.label)+' pressure <b>'+Math.round(x.value)+'</b></span>').join('')+'</div>':'';
 box.innerHTML='<div class="dash-tiles">'+tiles.join('')+'</div>'+story+(q?'<div class="qual-strip '+q.tone+'"><b>'+esc(q.label)+'</b><span>'+q.lines.map(esc).join('</span><span>')+'</span></div>':'');
}
let rankTab=null;
function defaultRankTab(){const w=worldOf();return w?.nel?'auction':'bluelock';}
function playerRow(p,i,extra=''){
 const me=p.isMe?' me':'',st=p.status==='eliminated'?' out':'';
 return'<button type="button" class="rank-row'+me+st+'" data-player="'+esc(p.id)+'"><span class="rk">'+(i??'')+'</span><span class="nm">'+portraitHtml(p.id,p.isMe?'confident':'neutral',26)+'<span class="nmt"><b>'+esc(p.isMe?(state.run.name||'You')+' (YOU)':p.name)+'</b><small>'+esc(EW.world.GROUP_LABEL[p.pos]||p.pos)+' · '+esc(p.club||p.team||'')+(p.status==='eliminated'?' · eliminated ('+esc(p.elimStage||'')+')':'')+'</small></span></span><span class="ov">'+Math.round(p.ovr)+'</span>'+extra+'</button>';
}
function renderRanks(){
 const box=$('#ranksContent');if(!box)return;const w=worldOf();
 if(!w){box.innerHTML='<div class="empty-state">Start a career to enter the Blue Lock programme.</div>';return;}
 rankTab=rankTab||defaultRankTab();
 $$('#rankTabs .tab').forEach(t=>{t.classList.toggle('active',t.dataset.tab===rankTab);t.setAttribute('aria-selected',t.dataset.tab===rankTab?'true':'false');});
 const P=w.players;
 if(rankTab==='bluelock'){
  const ids=w.rankings,meIdx=ids.indexOf('me'),show=new Set(ids.slice(0,30));
  for(let i=Math.max(0,meIdx-3);i<=Math.min(ids.length-1,meIdx+3);i++)show.add(ids[i]);
  let last=-1,html='<div class="rank-head"><span>#</span><span>PLAYER</span><span>OVR</span><span>SCORE</span><span>MOVE</span></div>';
  ids.forEach((id,i)=>{if(!show.has(id))return;if(last>=0&&i>last+1)html+='<div class="rank-gap">· · ·</div>';last=i;const p=P[id];html+=playerRow(p,i+1,'<span class="sc">'+(p.score??'—')+'</span>'+moveTag(p.prevRank,p.rank));});
  const elim=Object.values(P).filter(p=>p.named&&p.status==='eliminated');
  html+=elim.length?'<div class="subhead"><div><span class="kicker">FALLEN</span><h3>Named egoists eliminated</h3></div></div>'+elim.map(p=>playerRow(p,'✕')).join(''):'';
  box.innerHTML='<p class="rank-note">Stage-aware score: ability + Ego\'s position-fair evaluation of this stage + team results + survival. '+w.rankings.length+' egoists remain.</p>'+html;
 }else if(rankTab==='standings'){
  if(w.nel){
   const clubs=Object.values(w.nel.clubs).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));
   box.innerHTML='<div class="table-wrap"><table class="league"><thead><tr><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>'+clubs.map(t=>'<tr'+(t.ids.includes('me')?' class="me"':'')+'><td>'+esc(t.name)+'</td><td>'+(t.w+t.d+t.l)+'</td><td>'+t.w+'</td><td>'+t.d+'</td><td>'+t.l+'</td><td>'+(t.gf-t.ga)+'</td><td><b>'+t.pts+'</b></td></tr>').join('')+'</tbody></table></div>';
  }else{
   let html='';
   [5,1,2,3,4].forEach(b=>{const table=EW.world.standings(w,b);html+='<div class="table-wrap"><h3 class="tbl-title">Building '+b+(b===5?' (yours)':'')+'</h3><table class="league"><thead><tr><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th><th>Top scorer</th></tr></thead><tbody>'+table.map((t,i)=>{const ts=EW.world.teamTopScorer(w,t);return'<tr class="'+(t.ids.includes('me')?'me ':'')+(i<2?'q':'')+'"><td>'+esc(t.name)+'</td><td>'+(t.w+t.d+t.l)+'</td><td>'+t.w+'</td><td>'+t.d+'</td><td>'+t.l+'</td><td>'+(t.gf-t.ga)+'</td><td><b>'+t.pts+'</b></td><td>'+esc(ts?(ts.isMe?'You':ts.short)+' ('+ts.ss.g+')':'—')+'</td></tr>';}).join('')+'</tbody></table></div>';});
   box.innerHTML='<p class="rank-note">First Selection: the top two teams in each building qualify; every other team\'s top scorer survives individually.</p>'+html;
  }
 }else if(rankTab==='auction'){
  if(!w.nel){box.innerHTML='<div class="empty-state">The auction opens when the Neo Egoist League begins.</div>';return;}
  const board=EW.market.leaderboard(w),cut=EW.market.QUALIFY;
  let html='<div class="rank-head auction"><span>#</span><span>PLAYER</span><span>OVR</span><span>BID</span><span>Δ</span></div>';
  board.forEach((p,i)=>{
   if(i===cut)html+='<div class="cutoff-line"><span>TOP '+cut+' CUTOFF · ¥'+EW.market.cutoff(w)+'m</span></div>';
   const d=p.bid-(p.prevBid||p.bid),n=p.nel||{apps:0,g:0,a:0,d:0,rt:0};
   html+=playerRow(p,i+1,'<span class="sc">¥'+p.bid+'m<small>'+esc(p.bidClub||'')+'</small></span><span class="mv '+(d>0?'up':d<0?'down':'flat')+'">'+(d>0?'▲':d<0?'▼':'—')+(d?Math.abs(d):'')+'</span>').replace('</small></span></span><span class="ov">',' · '+n.apps+' apps '+n.g+'G '+n.a+'A '+n.d+'D'+(n.apps?' · avg '+(n.rt/n.apps).toFixed(2):'')+'</small></span></span><span class="ov">');
  });
  const ext=Object.values(w.players).filter(p=>p.status==='external'&&p.club).sort((a,b)=>b.bid-a.bid);
  html+='<div class="subhead"><div><span class="kicker">CLUB PLAYERS</span><h3>Valued, but not in the Blue Lock race</h3></div></div>'+ext.map(p=>playerRow(p,'',' <span class="sc">¥'+p.bid+'m</span>')).join('');
  box.innerHTML='<p class="rank-note">Bids are each club\'s valuation of ability, potential, recent position-fair performances, big-game displays and consistency. Only the top '+cut+' Blue Lock players continue.</p>'+html;
 }else{
  box.innerHTML='<div class="news-list">'+(w.news.length?w.news.map(n=>'<div class="news '+esc(n.tag)+'"><span>'+esc(n.tag.toUpperCase())+'</span>'+esc(n.text)+'</div>').join(''):'<div class="empty-state">No news yet.</div>')+'</div>';
 }
}
function openDossier(id){
 const w=worldOf(),p=w?.players[id];if(!p)return;
 if(p.isMe){state.ui.view='profileView';renderView();renderProfile();return;}
 const pers=EW.data.PERSONALITIES[p.pers]||EW.data.PERSONALITIES.procedural,st=p.st,avg=st.apps?(st.rt/st.apps).toFixed(2):'—';
 const prof=p.prof?Object.entries({SHOOT:p.prof.sh,PACE:p.prof.pa,DRIBBLE:p.prof.dr,PASS:p.prof.ps,VISION:p.prof.vi,DEFEND:p.prof.df,PHYSICAL:p.prof.ph}).map(([k,v])=>'<div class="stat detailed-stat"><span>'+k+'</span><strong>'+v+'</strong><i><b style="width:'+v+'%"></b></i></div>').join(''):'<p class="profile-sub">Scouting notes: strength — '+esc(p.strength||'—')+'; weakness — '+esc(p.weakness||'—')+'.</p>';
 const rel=typeof relationFor==='function'?relationFor(id):null;
 const relHtml=rel?'<div class="profile-block"><span class="kicker">RELATIONSHIP WITH YOU</span><h3>'+esc(EW.relationships.identities(rel).join(' · '))+'</h3>'+relationBars(rel)+(rel.moments?.length?'<div class="profile-timeline">'+rel.moments.slice(-5).reverse().map(m=>'<div class="timeline-row"><span>'+esc(m.stage||'')+'</span><strong>'+esc(m.text)+'</strong></div>').join('')+'</div>':'')+'</div>':'';
 const mood=rel?(rel.hostility>=45||rel.rivalry>=60?'angry':rel.rivalry>=35?'confident':rel.trust>=55?'elated':'neutral'):'neutral';
 const env=EW.sprites.env(rel&&rel.rivalry>=35?'corridor':p.status==='eliminated'?'locker':'pitch');
 const tags=rel?EW.relationships.identities(rel).slice(0,3):[];
 const moods=p.named&&!illustratedSlotFor(p.id)?'<div class="ds-moods" aria-hidden="true">'+['confident','intense','angry','defeated'].map(e=>portraitHtml(p.id,e,30)).join('')+'</div>':'';
 const stage='<div class="dossier-stage'+(p.named?' named':'')+'" style="background-image:url('+env+')"><div class="ds-portrait">'+portraitHtml(p.id,mood,120)+'</div><div class="ds-plate"><span class="kicker">'+(p.named?'NAMED EGOIST':'BLUE LOCK ENTRANT')+' · '+esc(p.status.toUpperCase())+'</span><h2 id="dossierName">'+esc(p.name)+'</h2><span class="ds-role">'+esc(p.role||EW.world.GROUP_LABEL[p.pos])+' · OVR <b>'+Math.round(p.ovr)+'</b>'+(p.rank?' · #'+p.rank:'')+'</span>'+(tags.length?'<div class="ds-tags">'+tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'')+moods+'</div></div>';
 $('#dossierBody').innerHTML=stage+'<p class="profile-sub">'+esc(p.arch||pers.label)+' · Weapon: <b>'+esc(p.weapon||'—')+'</b><br>'+esc(p.club||p.team||'')+(p.bid?' · ¥'+p.bid+'m':'')+' · Form '+(p.form>0?'+':'')+p.form+'</p><div class="stats-grid detailed">'+prof+'</div><div class="profile-block"><span class="kicker">CAREER</span><h3>'+st.apps+' apps · '+st.g+' G · '+st.a+' A · '+st.d+' DEF · avg '+avg+'</h3>'+(p.last?'<p class="profile-sub">Last match: '+p.last.r+' rating'+(p.last.opp?' vs '+esc(p.last.opp):'')+'</p>':'')+(p.ms.length?'<p class="profile-sub">'+p.ms.map(esc).join('<br>')+'</p>':'')+'<p class="profile-sub">Personality: '+esc(pers.label)+'</p></div>'+relHtml;
 const amb=p.amb?'<div class="profile-block"><span class="kicker">AMBITION</span><h3>'+esc(p.amb.label)+'</h3><i class="pbar"><b style="width:'+Math.round(p.amb.progress)+'%"></b></i>'+(p.amb.achieved?'<p class="profile-sub">Achieved.</p>':'')+'</div>':'';
 const soc=w.social?EW.agency.socialFor(w,p.id).filter(x=>w.players[x.other]).slice(0,5):[];
 const socHtml=soc.length?'<div class="profile-block"><span class="kicker">RELATIONSHIPS WITH OTHERS</span>'+soc.map(x=>'<p class="profile-sub">'+esc(x.kind)+' with <b>'+esc(w.players[x.other].name)+'</b></p>').join('')+'</div>':'';
 $('#dossierBody').insertAdjacentHTML('beforeend',amb+socHtml);
 $('#dossierModal').hidden=false;$('#dossierClose').focus();
}
function closeDossier(){$('#dossierModal').hidden=true;}
function renderDecision(){
 const box=$('#decisionPanel');if(!box)return;const c=state.run.career,d=c?.pendingDecision,w=worldOf();
 if(!d){box.hidden=true;box.innerHTML='';return;}
 box.hidden=false;
 const anchor=d.type==='scene'?$('#prepArea'):$('#matchReport');
 if(anchor&&anchor.parentNode&&box.nextElementSibling!==anchor&&typeof anchor.parentNode.insertBefore==='function')anchor.parentNode.insertBefore(box,anchor);
 if(d.type==='draft'){
  box.innerHTML='<span class="kicker">SECOND SELECTION · YOUR CHOICE</span><h3>Choose who joins your side</h3><p>You won. One player from the losing side joins you for the next stage. The other stays behind.</p><div class="draft-grid">'+d.options.map(id=>{const p=w.players[id],rel=typeof relationFor==='function'?relationFor(id):null;return'<button type="button" class="draft-card" data-draft="'+esc(id)+'"><strong>'+esc(p.name)+'</strong><span>'+esc(EW.world.GROUP_LABEL[p.pos])+' · OVR '+Math.round(p.ovr)+' · '+esc(p.weapon||'')+'</span><em>'+esc((EW.data.PERSONALITIES[p.pers]||{}).label||'')+(rel?' · '+esc(rel.status)+' · compatibility '+Math.round(rel.compat):'')+'</em></button>';}).join('')+'</div>';
 }else if(typeof renderSceneDecision==='function')renderSceneDecision(box,d);
}

// ===== MATCH PRESENTATION =====
function renderMatchHud(){
 const hud=$('#matchHud'),duel=$('#duelPanel'),shell=$('#wheelShell');if(!hud)return;
 const mode=state.run.mode,p=state.run.pendingMatch,f=currentFixture(),live=['contributionSpin','duelSpin','criticalSpin','breakthroughSpin'].includes(mode)&&p?.ctx&&f;
 hud.hidden=!live;duel.hidden=!(live&&mode==='duelSpin');
 shell.classList.toggle('flow',!!(live&&p.ctx.flow));shell.classList.toggle('duel',!!(live&&mode==='duelSpin'));
 if(!live)return;
 const ctx=p.ctx,minute=momentMinute(p,p.spinIndex||0),mom=Math.round(ctx.mom),obj=currentObjective();
 const bars=Array.from({length:7},(_,i)=>{const v=i-3;return'<i class="'+(v===0?'mid':(v<0&&mom<=v)||(v>0&&mom>=v)?(v<0?'neg on':'pos on'):'')+'"></i>';}).join('');
 hud.innerHTML='<div class="hud-min">'+minute+"'</div>"+'<div class="hud-score"><span>'+esc(f.team)+'</span><strong>'+ctx.tg+' – '+ctx.og+'</strong><span>'+esc(f.opponent)+'</span></div><div class="hud-meta"><span class="hud-mom" title="Momentum" aria-label="Momentum '+mom+'">'+bars+'</span><span class="hud-obj">'+esc(obj.name)+'</span>'+(ctx.flow?'<span class="hud-flow">FLOW · '+(ctx.flowLeft??3)+'</span>':'')+'</div>'+(p.flowJustTriggered?'<div class="flow-burst" role="status">'+portraitHtml('me','intense',44,false,'flow')+'<b>◆ FLOW STATE</b><span>'+esc(EW.weapons.flowExpression(weaponsState()).name)+'</span>'+(p.flowExtra?'<em>Time bends — +'+p.flowExtra+' stoppage-time moment'+(p.flowExtra>1?'s':'')+'</em>':'<em>The next '+(ctx.flowLeft??3)+' moments are yours</em>')+'</div>':p.flowEndedNow?'<div class="flow-fade">The Flow fades'+(ctx.flowLog?' · '+ctx.flowLog.filter(x=>x.feat).length+' exceptional action'+(ctx.flowLog.filter(x=>x.feat).length===1?'':'s'):'')+'</div>':'');
 if(mode==='duelSpin'){
  const w=worldOf(),q=w?.players[p.duel?.oppId],W=weaponsState(),rel=typeof relationFor==='function'&&q?relationFor(q.id,true):null;
  const side=(title,name,line1,line2,cls,pid,ex)=>'<div class="duel-side '+cls+'">'+portraitHtml(pid,ex,64,cls==='them',cls==='me'&&p.ctx?.flow?'flow':'')+'<div class="duel-txt"><span>'+title+'</span><strong>'+esc(name)+'</strong><em>'+esc(line1)+'</em><small>'+esc(line2)+'</small></div></div>';
  const approaches=!p.duel.approach?'<div class="duel-approaches">'+DUEL_APPROACHES.map(a=>{const o=duelOdds(a.key);return'<button type="button" class="training-action" data-duel="'+a.key+'"><strong>'+esc(a.name)+' · '+Math.round(o.p*100)+'%</strong><span>'+esc(a.desc)+'</span></button>';}).join('')+'</div>':'<p class="duel-chosen">Approach: <b>'+esc(DUEL_APPROACHES.find(a=>a.key===p.duel.approach).name)+'</b></p>';
  const myEvo=W?.primary?.tier?' · '+EW.weapons.evolutionName({family:W.primary.family,tier:W.primary.tier-1,name:W.primary.name}):'';
  duel.innerHTML='<div class="duel-split">'+side('YOU',state.run.name||'You','OVR '+overall()+' · '+(W?.primary?.name||''),'Mastery L'+(W?.primary?.level||0)+myEvo,'me','me',p.ctx?.flow?'intense':'focused')+'<div class="duel-vs">VS</div>'+side(q?.named?'NAMED EGOIST':'OPPONENT',q?.name||'Their star','OVR '+Math.round(q?.ovr||0)+' · '+(q?.weapon||''),rel?rel.status+' · rivalry '+Math.round(rel.rivalry):((EW.data.PERSONALITIES[q?.pers]||{}).label||''),'them',q?.id,rel&&rel.rivalry>=50?'angry':'confident')+'</div>'+approaches;
 }
}
function renderObjectives(){
 const c=state.run.career,row=$('#objectiveRow');if(!row||!c)return;repairPrepState();const ready=c.prepPhase===PREP_PHASE.READY;
 const opts=objectiveOptions(),cur=c.objectiveKey&&opts.some(o=>o.key===c.objectiveKey)?c.objectiveKey:'balanced';
 row.innerHTML=opts.map(o=>'<button type="button" class="plan-button '+(cur===o.key?'selected':'')+'" data-objective="'+o.key+'" '+(!ready||c.report?'disabled':'')+'><strong>'+esc(o.name)+'</strong><span>'+esc(o.desc)+'</span></button>').join('');
}
function timelineBlock(r){
 if(!r.timeline?.length)return'';
 const icon={goal:'⚽',assist:'A',mate:'⚽',opp:'✕',og:'✕',card:'■',injury:'✚',flow:'◆',duel:'⚔',ko:'⏱'};
 return'<div class="timeline">'+r.timeline.map(e=>'<div class="tl '+e.t+'"><b>'+e.m+"'</b><span>"+(icon[e.t]||'•')+'</span>'+esc(e.txt)+'</div>').join('')+'</div>';
}

// ===== v26 PIXEL-ART PRESENTATION =====
function myAppearance(){
 if(!state.run.appearance)state.run.appearance=Object.assign(EW.appearances.procedural('me-'+state.run.id),{number:11});
 return EW.appearances.normalize(state.run.appearance);
}
function myKitName(){
 const c=state.run.career,f=currentFixture();
 if(c?.pro?.club)return /^Japan/.test(f?.team||'')?f.team:c.pro.club;
 if(f&&/^Japan/.test(f.team||''))return f.team;
 if(state.run.selections.nelClub&&worldOf()?.nel)return state.run.selections.nelClub.name;
 if(f&&['2v2','3v3','4v4','world5','thirdA','thirdB','u20'].includes(f.id))return'Blue Lock';
 return state.run.selections.firstTeam?.name||'Blue Lock';
}
function appearanceFor(id){
 if(id==='me')return{a:myAppearance(),kit:EW.appearances.kitFor(myKitName())};
 const w=worldOf(),p=w?.players[id];
 if(!p)return{a:EW.appearances.procedural(String(id||'x')),kit:EW.appearances.kitFor('Blue Lock')};
 const a=Object.assign({},EW.appearances.forPlayer(p));
 return{a,kit:EW.appearances.kitFor(p.club||p.team||'Blue Lock')};
}
// Full illustrated character roster: all named game characters receive an authored artwork
// slot; random players draw from 184 illustrations, assigned without repeats until the
// roster uses every design. The editable protagonist still uses the custom sprite renderer.
const ILLUSTRATED_SHEETS={
 pilot:{url:'./assets/portraits/egowheel-v26-pilot.webp',cols:6,rows:3,w:144,h:178,image:null,ready:false,failed:false},
 expansion:{url:'./assets/portraits/egowheel-v26-expansion.webp',cols:5,rows:4,w:192,h:240,image:null,ready:false,failed:false},
 namedComplete:{url:'./assets/portraits/egowheel-v26-named-framed.webp',cols:6,rows:4,w:160,h:200,image:null,ready:false,failed:false},
 randA:{url:'./assets/portraits/egowheel-v26-random-a-framed.webp',cols:10,rows:5,w:128,h:160,image:null,ready:false,failed:false},
 randB:{url:'./assets/portraits/egowheel-v26-random-b-framed.webp',cols:10,rows:6,w:128,h:160,image:null,ready:false,failed:false},
 randC:{url:'./assets/portraits/egowheel-v26-random-c-framed.webp',cols:10,rows:6,w:128,h:160,image:null,ready:false,failed:false}
};
const ILLUSTRATED_NAMED={
 nagi:['pilot',0],rin:['pilot',1],barou:['pilot',2],shidou:['pilot',3],kaiser:['pilot',4],chigiri:['pilot',5],
 isagi:['expansion',0],bachira:['expansion',1],reo:['expansion',2],sae:['expansion',3],karasu:['expansion',4],
 aiku:['expansion',5],kunigami:['expansion',6],hiori:['expansion',7],niko:['expansion',8],lorenzo:['expansion',9],
 gagamaru:['namedComplete',0],
 raichi:['namedComplete',1],
 igarashi:['namedComplete',2],
 kuon:['namedComplete',3],
 naruhaya:['namedComplete',4],
 nanase:['namedComplete',5],
 wanima_j:['namedComplete',6],
 wanima_k:['namedComplete',7],
 zantetsu:['namedComplete',8],
 otoya:['namedComplete',9],
 yukimiya:['namedComplete',10],
 kurona:['namedComplete',11],
 aryu:['namedComplete',12],
 tokimitsu:['namedComplete',13],
 kiyora:['namedComplete',14],
 sendou:['namedComplete',15],
 darai:['namedComplete',16],
 neru:['namedComplete',17],
 niou:['namedComplete',18],
 ness:['namedComplete',19],
 chevalier:['namedComplete',20],
 agi:['namedComplete',21]
};
const ILLUSTRATED_GENERATED=[
 ...Array.from({length:12},(_,i)=>['pilot',6+i]),
 ...Array.from({length:10},(_,i)=>['expansion',10+i]),
 ...Array.from({length:42},(_,i)=>['randA',i]),
 ...Array.from({length:60},(_,i)=>['randB',i]),
 ...Array.from({length:60},(_,i)=>['randC',i])
];
const illustratedPortraitCache=new Map();
let illustratedWorldRef=null,illustratedRosterSlots=null;
function illustratedHash(key){
 key=String(key);
 let h=2166136261;
 for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}
 return h>>>0;
}
function illustratedSlotFor(id){
 if(id==='me'||!id)return null;
 if(Object.prototype.hasOwnProperty.call(ILLUSTRATED_NAMED,id))return ILLUSTRATED_NAMED[id];
 const w=worldOf(),p=w?.players?.[id];
 if(!p||p.named)return null;
 if(illustratedWorldRef!==w||!illustratedRosterSlots){
  illustratedWorldRef=w;
  illustratedRosterSlots=new Map();
  const ids=Object.keys(w.players).filter(k=>k!=='me'&&!w.players[k].named);
  ids.sort((a,b)=>illustratedHash(a)-illustratedHash(b)||a.localeCompare(b));
  const total=ILLUSTRATED_GENERATED.length,offset=illustratedHash('ego-illustrated-'+ids.length)%total;
  // 73 and 184 are coprime: first 184 generated footballers receive unique images.
  ids.forEach((key,i)=>illustratedRosterSlots.set(key,ILLUSTRATED_GENERATED[(offset+i*73)%total]));
 }
 return illustratedRosterSlots.get(id)||ILLUSTRATED_GENERATED[illustratedHash(id)%ILLUSTRATED_GENERATED.length];
}
function illustratedPortraitSrc(id){
 const loc=illustratedSlotFor(id);
 if(!loc||typeof document==='undefined')return '';
 const [sheetName,slot]=loc,sheet=ILLUSTRATED_SHEETS[sheetName];
 if(!sheet||sheet.failed)return '';
 if(!sheet.ready){
  if(!sheet.image&&typeof Image==='function'){
   const img=new Image();sheet.image=img;
   img.onload=()=>{sheet.ready=true;if(typeof renderAll==='function')renderAll();};
   img.onerror=()=>{sheet.failed=true;};
   img.src=sheet.url;
  }
  return '';
 }
 const key=sheetName+':'+slot;
 if(illustratedPortraitCache.has(key))return illustratedPortraitCache.get(key);
 const canvas=document.createElement('canvas');
 if(!canvas||typeof canvas.getContext!=='function'||typeof canvas.toDataURL!=='function')return '';
 canvas.width=sheet.w;canvas.height=sheet.h;
 const ctx=canvas.getContext('2d');if(!ctx)return '';
 // The source atlas cells have already been recropped to final frame proportions.
 // Do not shrink, add padding, or draw a border inside another border.
 ctx.imageSmoothingEnabled=true;
 ctx.drawImage(sheet.image,(slot%sheet.cols)*sheet.w,Math.floor(slot/sheet.cols)*sheet.h,sheet.w,sheet.h,0,0,sheet.w,sheet.h);
 const result=canvas.toDataURL('image/webp',.94);
 illustratedPortraitCache.set(key,result);
 return result;
}
function portraitSrc(id,ex){
 const art=illustratedPortraitSrc(id);
 if(art)return art;
 const x=appearanceFor(id);
 return EW.sprites.portrait(x.a,ex||'neutral',x.kit);
}
function portraitHtml(id,ex,size,mirror,extra){
 const s=size||48,loc=illustratedSlotFor(id),art=illustratedPortraitSrc(id),src=art||portraitSrc(id,ex);
 const sheet=art&&loc?ILLUSTRATED_SHEETS[loc[0]]:null;
 const h=Math.round(s*(sheet?sheet.h/sheet.w:EW.sprites.H/EW.sprites.W));
 const x=appearanceFor(id),named=id!=='me'&&!!EW.appearances.NAMED[id];
 const style='width:'+s+'px;height:'+h+'px;--acc:'+(x.a?.accent||'#1598ff')+';--kit:'+(x.kit?.main||'#0f2a52');
 const cls='px-portrait'+(art?' illustrated':'')+(mirror?' mirror':'')+(named?' named':'')+(id==='me'?' mine':'')+(s<=32?' tiny':'')+(extra?' '+extra:'');
 if(!src)return'<span class="'+cls+' px-fallback" style="'+style+'" aria-hidden="true"></span>';
 return'<img class="'+cls+'" src="'+src+'" width="'+s+'" height="'+h+'" style="'+style+'" alt="" loading="lazy">';
}
function expressionsFor(d,r){
 const cat=d.cat||'';let me='focused',them='neutral';
 if(r){if(r.hostility>=45||r.rivalry>=60)them='angry';else if(r.rivalry>=35)them='confident';else if(r.trust>=55)them='elated';}
 if(/selection|personal/.test(cat))me='frustrated';
 if(/team/.test(cat)&&r&&r.trust>=50&&r.hostility<30)them='frustrated';
 if(/initiated/.test(cat))them=r&&r.rivalry>=35?'confident':'elated';
 if(/pro/.test(cat))me='focused';
 return{me,them};
}
const SCENE_ENV={rivalry:'corridor',team:'locker',personal:'training',selection:'corridor',market:'office',pro:'office',initiated:'pitch',story:'corridor',exceptional:'pitch',life:'apartment'};
function sceneStageHtml(d,p,r){
 const env=EW.sprites.env(SCENE_ENV[d.cat]||'corridor');
 const ex=expressionsFor(d,r);
 return'<div class="scene-stage" style="'+(env?'background-image:url('+env+')':'')+'"><div class="scene-actor-px me">'+portraitHtml('me',ex.me,96)+'<span>'+esc((state.run.name||'You').split(' ').slice(-1)[0])+'</span></div>'+(p?'<button type="button" class="scene-actor-px them" data-player="'+esc(p.id)+'">'+portraitHtml(p.id,ex.them,96,true)+'<span>'+esc(p.short)+(r?' · '+esc(EW.relationships.identities(r).slice(0,2).join(' · ')):'')+'</span></button>':'')+'</div>';
}
function openAvatarEditor(){
 const c=state.run.career,pro=c?.pro;
 EW.avatarEditor.open({appearance:myAppearance(),kit:EW.appearances.kitFor(myKitName()),title:pro?'STYLIST & BARBER':'A FACE FOR YOUR EGO',
  cash:pro?pro.finances.cash:null,priceFor:pro?avatarPrice:null,
  onSave:(a,cost)=>{if(pro&&cost>0){if(!spend('style-'+(c.fxNo||0)+'-'+Object.keys(a).filter(k=>a[k]!==myAppearance()[k]).join('.'),'New look',cost,'lifestyle')){toast('Not enough money.');return;}}
   state.run.appearance=a;save();renderAll();toast('Appearance saved.');}});
}
function avatarPrice(k,v,orig){
 const owned=state.run.career?.pro?.lifestyle?.owned||[];
 if(v===orig)return 0;
 if(k==='hairTip'&&v!=='none')return 300;
 if(k==='hairStyle'||k==='hairLen')return 80;
 if(k==='hairColor')return 150;
 if(k==='accessory'&&v!=='none')return owned.includes('acc_'+v)?0:({headband:40,glasses:600,earring:1200,hairclip:30,wristband:60})[v]||0;
 if(k==='mark'&&v==='paint')return 20;
 return 0;
}

function renderCareerLog(){const c=state.run.career;$('#careerLog').innerHTML=(c?.log||[]).slice(0,8).map(x=>'<div>'+esc(x)+'</div>').join('')||'<div>No career events yet.</div>';}

function renderPlayer(){
 const stats=currentStats(),c=state.run.career,e=c?.epilogue?.completed?c.epilogue:null,ov=e?.peakOvr||overall(stats),baseTot=c?.totals||{apps:0,goals:0,assists:0,ratingTotal:0},tot=e?e.lifetime:baseTot;
 $('#playerTitle').textContent=state.run.name||'Unnamed Egoist';
 const mp=$('#myPortrait');if(mp)mp.innerHTML=portraitHtml('me',c?.complete&&c?.eliminated?'defeated':'confident',88);$('#playerName').value=state.run.name||'';$('#overallBadge').textContent=(e?'PEAK ':'OVR ')+ov;
 const naturalPos=state.run.selections.position?.short||state.run.selections.position?.name||'—';const tempPos=c?.temporaryPosition?(positionStage.options.find(o=>o.name===c.temporaryPosition)?.short||c.temporaryPosition):null;$('#identityPosition').textContent=tempPos?(naturalPos+' → '+tempPos):naturalPos;$('#identityHeight').textContent=state.run.selections.height?(playerHeight()+' cm'):'—';$('#identityFirstTeam').textContent=state.run.selections.firstTeam?.name||'—';$('#identityNel').textContent=e?(e.club||state.run.selections.nelClub?.name||'—'):(state.run.selections.nelClub?.name||'—');$('#identityBid').textContent=c?.bid?'¥'+c.bid+'m':'—';
 $('#totalApps').textContent=tot.apps||0;$('#totalGoals').textContent=tot.goals||0;$('#totalAssists').textContent=tot.assists||0;const totalDef=e?(tot.defActions||0):((tot.tackles||0)+(tot.interceptions||0)+(tot.blocks||0)+(tot.clearances||0)+(tot.recoveries||0));$('#totalDefActions').textContent=totalDef;$('#avgRating').textContent=e?e.averageRating:(tot.apps?(tot.ratingTotal/tot.apps).toFixed(2):'—');
 const archSel=state.run.selections.archetype;
 const primarySel=state.run.selections.primaryWeapon;
 const secondarySel=state.run.selections.secondaryWeapon;
 $('#archetypeLabel').textContent=archSel?(archSel.name+(archSel.meta&&archSel.meta.bonusText?' — '+archSel.meta.bonusText:'')):'—';
 $('#primaryWeaponLabel').textContent=primarySel?(primarySel.name+(primarySel.meta&&primarySel.meta.bonusText?' — '+primarySel.meta.bonusText:'')):'—';
 $('#secondaryWeaponLabel').textContent=secondarySel?(secondarySel.name+(secondarySel.meta&&secondarySel.meta.bonusText?' — '+secondarySel.meta.bonusText:'')):'—';
 $('#rivalLabel').textContent=c?.rival||'—';
 $('#statsGrid').innerHTML=ATTRS.map(([k,label])=>{const d=state.run.lastChanges[k]||0;return'<div class="stat detailed-stat"><span>'+label+'</span><strong>'+stats[k]+'</strong>'+(d?'<em class="'+(d>0?'up':'down')+'">'+(d>0?'+':'')+d+'</em>':'')+'<i><b style="width:'+stats[k]+'%"></b></i></div>';}).join('');
 const changed=Object.entries(state.run.lastChanges).filter(x=>x[1]).map(([k,v])=>(v>0?'+':'')+v+' '+(ATTRS.find(a=>a[0]===k)?.[1]||k));$('#statTrendSummary').textContent=e?('Retired at '+e.retirementAge+' · peak '+e.peakOvr):(changed.length?changed.slice(0,2).join(' · '):'Live development');
 const rows=BUILD_STAGES.map(s=>{const v=state.run.selections[s.key];return'<div class="dossier-row"><span>'+esc(s.name)+'</span><strong>'+esc(v?.name||'—')+'</strong></div>';});if(state.run.selections.nelClub)rows.push('<div class="dossier-row"><span>NEL CLUB</span><strong>'+esc(state.run.selections.nelClub.name)+'</strong></div>');if(e)rows.push('<div class="dossier-row"><span>RETIREMENT CLUB</span><strong>'+esc(e.club)+'</strong></div>');$('#dossierList').innerHTML=rows.join('');
 const epilogueRequired=!!(c?.complete&&!c.eliminated&&c.postNelStarted);
 $('#archiveBtn').disabled=!(c?.complete)||(epilogueRequired&&!e);
}
function renderProfile(){
 const c=state.run.career,s=currentStats(),e=c?.epilogue?.completed?c.epilogue:null,base=c?.totals||{apps:0,goals:0,assists:0,ratingTotal:0},tot=e?e.lifetime:base;
 const defActions=e?(tot.defActions||0):((tot.tackles||0)+(tot.interceptions||0)+(tot.blocks||0)+(tot.clearances||0)+(tot.recoveries||0));
 const avg=e?e.averageRating:(tot.apps?(tot.ratingTotal/tot.apps).toFixed(2):'—');
 const epBlock=e?'<div class="profile-block"><span class="kicker">FULL CAREER</span><h3>'+esc(e.legacy)+' · retired '+e.retirementAge+'</h3><p class="profile-sub">Peak OVR: '+e.peakOvr+' · Retirement OVR: '+e.retirementOvr+'<br>International: '+e.lifetime.caps+' caps · '+e.lifetime.intGoals+' goals<br>Later-career trophies: '+e.honours.length+' · Individual honours: '+e.awards.length+'<br>Transfers: '+esc(e.transfers.join(' · ')||'None')+'</p></div>':'';
 $('#profileContent').innerHTML='<div class="profile-hero"><span class="kicker">'+(e?'RETIRED EGOIST':'CURRENT EGOIST')+'</span><div class="profile-title">'+esc(state.run.name)+'</div><div class="profile-sub">'+(e?'PEAK '+e.peakOvr:'OVR '+overall(s))+' · '+esc(state.run.selections.primaryWeapon?.name||'No primary weapon')+' · '+(c?.bid?'¥'+c.bid+'m bid':'No bid yet')+'</div></div><div class="profile-block"><span class="kicker">CAREER NUMBERS</span><h3>'+tot.apps+' appearances · '+tot.goals+' goals · '+tot.assists+' assists</h3><p class="profile-sub">Defensive actions: '+defActions+'<br>Average rating: '+avg+'<br>First Selection points: '+(c?.firstSelectionPoints||0)+'<br>Detailed-run trophies: '+esc((c?.trophies||[]).join(' · ')||'—')+'<br>Rival: '+esc(c?.rival||'—')+'</p></div>'+epBlock+identityProfileHtml()+weaponProfileBlock()+'<div class="profile-block"><span class="kicker">LEARNED WEAPONS</span><h3>'+(learnedWeapons().length?learnedWeapons().map(w=>esc(w.name)).join(' · '):'None yet')+'</h3><p class="profile-sub">'+(learnedWeapons().length?learnedWeapons().map(w=>esc(w.name)+' — '+esc(w.source||'evolved')).join('<br>'):'Learn from elite players or trigger breakthroughs to add permanent weapons.')+'</p></div><div class="profile-block"><span class="kicker">MATCH HISTORY</span><h3>Detailed career timeline</h3><div class="profile-timeline">'+(c?.history?.slice().reverse().map(h=>'<div class="timeline-row"><span>'+esc(h.stage)+' · '+esc(h.opponent)+'</span><strong>'+esc(h.summary)+'</strong></div>').join('')||'<div class="empty-state">Play your first match to begin the timeline.</div>')+'</div></div>';
}
function weaponProfileBlock(){
 const W=weaponsState();if(!W)return'';
 const row=sl=>{if(!sl)return'';const fam=EW.weapons.FAMILIES[sl.family],next=EW.weapons.nextLevelAt(sl.xp),pct=next?Math.round(sl.xp/next*100):100;return'<div class="weapon-row"><div><strong>'+esc(sl.name)+'</strong><span>'+esc(fam?.label||'')+' family · Level '+sl.level+(sl.tier?' · Evolution '+sl.tier+': '+esc(EW.weapons.evolutionName({family:sl.family,tier:sl.tier-1,name:sl.name})):'')+'</span></div><i><b style="width:'+pct+'%"></b></i><small>'+(next?Math.floor(sl.xp)+' / '+next+' mastery':'Mastered')+'</small></div>';};
 const combos=(W.combos||[]).map(k=>EW.weapons.COMBOS.find(c=>c.key===k)).filter(Boolean);
 return'<div class="profile-block"><span class="kicker">WEAPON MASTERY</span><h3>Your football identity</h3>'+row(W.primary)+row(W.secondary)+(combos.length?'<p class="profile-sub"><b>Combination weapons:</b> '+combos.map(c=>esc(c.name)).join(' · ')+'</p>':'<p class="profile-sub">Combination weapons unlock when specific attributes and a history of relevant actions come together.</p>')+(W.evolutions.length?'<div class="profile-timeline">'+W.evolutions.map(e=>'<div class="timeline-row"><span>'+esc(e.base)+'</span><strong>→ '+esc(e.name)+' ('+esc(e.how)+')</strong></div>').join('')+'</div>':'')+'</div>';
}

// ===== CAREER HISTORY & BIOGRAPHY =====
function trackMilestones(rep,fixture){
 const c=state.run.career;if(!c||rep.type!=='match')return;const t=c.totals,w=worldOf();
 c.peakOvr=Math.max(c.peakOvr||0,overall());
 if(rep.goals&&t.goals===rep.goals)addMilestone('first','First goal in Blue Lock: vs '+fixture.opponent+' ('+fixture.stage+').');
 if(rep.goals>=3)addMilestone('hattrick','Hat-trick against '+fixture.opponent+' ('+fixture.stage+').');
 if(rep.rating>=9&&!(c.flags||{}).first9){c.flags=c.flags||{};c.flags.first9=true;addMilestone('masterclass','First 9+ performance: '+rep.rating.toFixed(1)+' vs '+fixture.opponent+'.');}
 const me=w?.players.me;
 if(me?.rank&&me.rank<=10&&!(c.flags||{}).top10){c.flags=c.flags||{};c.flags.top10=true;addMilestone('rank','Broke into the Blue Lock top 10 (#'+me.rank+').');}
 if(me?.rank===1&&!(c.flags||{}).rank1){c.flags.rank1=true;addMilestone('rank','Ranked #1 in Blue Lock.');}
 if(rep.duel&&rep.duel.result==='decisive'&&w?.players[rep.duel.oppId]?.tier===1)addMilestone('elite','Decisively beat '+rep.duel.name+' in a direct duel.');
 if(c.bid&&c.bid>(c.highestBid||0)){c.highestBid=c.bid;}
 if(fixture.final&&fixture.competition&&rep.result==='WIN')addMilestone('trophy','Won the '+fixture.competition+'.');
}
const MILESTONE_PRIORITY={trophy:9,rivalry:9,elite:8,evolution:8,flow:7,hattrick:7,selection:7,rank:6,combo:6,setback:6,rival:5,partner:5,masterclass:5,first:4,event:4};
function careerSummary(){
 const c=state.run.career,w=worldOf();if(!c)return null;
 const store=c.relations||{},rels=Object.entries(store).map(([id,r])=>({id,r,p:w?.players[id]})).filter(x=>x.p);
 const rivals=rels.filter(x=>x.r.rivalry>=30).sort((a,b)=>b.r.rivalry-a.r.rivalry).slice(0,3).map(x=>({name:x.p.name,status:x.r.status,duels:x.r.enc.duelWins+'/'+x.r.enc.duels}));
 const partners=rels.filter(x=>x.r.trust>=50&&x.r.compat>=55).sort((a,b)=>b.r.trust-a.r.trust).slice(0,2).map(x=>({name:x.p.name,status:x.r.status,assists:x.r.enc.assistsTo+x.r.enc.assistsFrom}));
 const W=weaponsState(),weapons=W?[W.primary,W.secondary].filter(Boolean).map(sl=>({name:sl.name,level:sl.level,evolved:sl.tier?EW.weapons.evolutionName({family:sl.family,tier:sl.tier-1,name:sl.name}):null})):[];
 const combos=(W?.combos||[]).map(k=>EW.weapons.COMBOS.find(x=>x.key===k)?.name).filter(Boolean);
 const ms=(c.milestones||[]).slice().sort((a,b)=>(MILESTONE_PRIORITY[b.type]||3)-(MILESTONE_PRIORITY[a.type]||3)).slice(0,8).sort((a,b)=>a.fx-b.fx);
 const t=c.totals;
 const pro=c.pro,proSum=pro?{clubs:pro.history.map(h=>({club:h.club,from:h.from,to:h.to,apps:h.apps,g:h.g,a:h.a,how:h.how})),earnings:pro.finances.totals.income,cash:pro.finances.cash,home:(EW.data.HOUSING.find(h=>h.id===pro.lifestyle.home)||{}).name,firstPurchase:pro.firstPurchase||null,sponsors:pro.sponsors.map(x=>x.brand),seasons:pro.seasonLog.length,awards:pro.awards.length,honours:pro.honours.length}:null;
 const defining=(c.defining||[]).slice(-6);
 return{pro:proSum,defining,peakOvr:Math.max(c.peakOvr||0,overall()),bestRank:c.bestRank&&c.bestRank<999?c.bestRank:null,highestBid:Math.max(c.highestBid||0,c.bid||0)||null,marketPos:c.qualifiedPos||c.finalMarketPos||null,
  apps:t.apps,goals:t.goals,assists:t.assists,def:(t.tackles||0)+(t.interceptions||0)+(t.blocks||0)+(t.clearances||0)+(t.recoveries||0),avg:t.apps?+(t.ratingTotal/t.apps).toFixed(2):null,
  flows:c.flowCount||0,weapons,combos,rivals,partners,milestones:ms.map(m=>({stage:m.stage,text:m.text,type:m.type})),trophies:(c.trophies||[]).slice(),position:state.run.selections.position?.name||'',weapon:state.run.selections.primaryWeapon?.name||''};
}
function biographyHtml(sm,compact){
 if(!sm)return'';
 const row=(k,v)=>v===null||v===undefined||v===''?'':'<div><span>'+k+'</span><strong>'+esc(String(v))+'</strong></div>';
 return'<div class="bio"><div class="bio-grid">'+row('PEAK OVR',sm.peakOvr)+row('BEST RANK',sm.bestRank?'#'+sm.bestRank:null)+row('TOP BID',sm.highestBid?'¥'+sm.highestBid+'m':null)+row('APPS',sm.apps)+row('G / A',sm.goals+' / '+sm.assists)+row('DEF',sm.def)+row('AVG',sm.avg)+row('FLOW',sm.flows||null)+'</div>'
  +(sm.weapons.length?'<p><b>Weapons:</b> '+sm.weapons.map(x=>esc(x.name)+(x.evolved?' → '+esc(x.evolved):'')+' (L'+x.level+')').join(' · ')+(sm.combos.length?' · Combos: '+sm.combos.map(esc).join(', '):'')+'</p>':'')
  +(sm.rivals.length?'<p><b>Rivals:</b> '+sm.rivals.map(x=>esc(x.name)+' ('+esc(x.status)+', duels '+x.duels+')').join(' · ')+'</p>':'')
  +(sm.partners.length?'<p><b>Partners:</b> '+sm.partners.map(x=>esc(x.name)+' ('+esc(x.status)+')').join(' · ')+'</p>':'')
  +(sm.trophies.length?'<p><b>Trophies:</b> '+sm.trophies.map(esc).join(' · ')+'</p>':'')
  +(sm.pro?'<p><b>Clubs:</b> '+sm.pro.clubs.map(x=>esc(x.club)+' ('+x.from+'–'+(x.to||'end')+', '+x.apps+' apps, '+x.g+'G)').join(' → ')+'</p><p><b>Career earnings:</b> '+EW.finances.fmt(sm.pro.earnings)+(sm.pro.home?' · Home: '+esc(sm.pro.home):'')+(sm.pro.firstPurchase?' · First big purchase: '+esc(sm.pro.firstPurchase):'')+'</p>':'')
  +(sm.defining?.length?'<p><b>Defining moments:</b> '+sm.defining.map(d=>esc(d.title)+(d.stage?' ('+esc(d.stage)+')':'')).join(' · ')+'</p>':'')
  +(sm.milestones.length&&!compact?'<div class="profile-timeline">'+sm.milestones.map(m=>'<div class="timeline-row"><span>'+esc(m.stage)+'</span><strong>'+esc(m.text)+'</strong></div>').join('')+'</div>':'')
  +(sm.milestones.length&&compact?'<details><summary>Career-defining moments ('+sm.milestones.length+')</summary><div class="profile-timeline">'+sm.milestones.map(m=>'<div class="timeline-row"><span>'+esc(m.stage)+'</span><strong>'+esc(m.text)+'</strong></div>').join('')+'</div></details>':'')+'</div>';
}
// ===== DEBUG PANEL (?debug=1) =====
const DEBUG=(()=>{try{return/[?&]debug=1/.test(globalThis.location?.search||'');}catch(_){return false;}})();
function renderDebug(){
 if(!DEBUG)return;let box=document.getElementById('debugPanel');
 if(!box){box=document.createElement('div');box.id='debugPanel';box.className='debug-panel';document.body.appendChild(box);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-dbg]');if(!b)return;if(b.dataset.dbg==='toggle'){box.classList.toggle('open');renderDebug();}if(b.dataset.dbg==='copy'){try{navigator.clipboard.writeText(JSON.stringify(state));toast('State copied.');}catch(_){}}if(b.dataset.dbg==='fit'){state.run.fitness=100;state.run.injury=null;save();renderAll();}});}
 const c=state.run.career,f=currentFixture(),w=worldOf();let body='';
 try{
  const lines=['seed: '+(EW.rng.urlSeed??'(time)'),'mode: '+state.run.mode+' · fixture '+(c?c.fixtureIndex:'-')+' · fxNo '+(c?.fxNo??'-')];
  if(c&&f){const r=planInjuryRisk(f);lines.push('injury risk this match: '+(r.matchEnding*100).toFixed(2)+'% off / '+(r.knock*100).toFixed(2)+'% knock '+(r.reasons.length?'('+r.reasons.join(', ')+')':''));}
  if(w){const me=w.players.me;lines.push('rank #'+me.rank+' score '+me.score+' (ovr '+me.ovr+', stage apps '+me.ss.apps+')');if(w.nel){const b=EW.market.breakdown(me);lines.push('market: ability '+b.ability.toFixed(0)+' pot '+b.potential.toFixed(0)+' form '+b.form.toFixed(0)+' vol '+b.volume.toFixed(0)+' big '+b.big+' cons -'+b.consistency.toFixed(0)+' → ¥'+me.bid+'m ('+me.bidClub+')');}}
  if(state.run.pendingMatch&&['contributionSpin','duelSpin'].includes(state.run.mode)){const st=currentWheelStage(),tot=st.options.reduce((t,o)=>t+(o.weight||1),0);lines.push('wheel: '+st.options.slice().sort((a,b)=>(b.weight||1)-(a.weight||1)).slice(0,10).map(o=>o.name+' '+((o.weight||1)/tot*100).toFixed(1)+'%').join(' · '));lines.push('flow chance next moment: '+(flowChance(state.run.pendingMatch,f)*100).toFixed(2)+'%');}
  if(c&&w){const ctx=directorContext(f);if(ctx){const cand=EW.director.CATALOGUE.map(ev=>{let a=null;try{a=ev.actor(ctx);}catch(_){}return a?ev.id+':'+ev.weight(ctx,a).toFixed(1):null;}).filter(Boolean);lines.push('director candidates: '+(cand.join(' · ')||'none'));}}
  const n=narrative();if(n){lines.push('pressure: '+Object.entries(n.pressure).map(([k,v])=>k+' '+Math.round(v)).join(' · '));lines.push('arcs: '+(EW.arcs.active(n).map(a=>a.type+'['+EW.arcs.stageName(a)+' p'+Math.round(a.pressure)+']').join(' · ')||'none'));}
  const rel=Object.entries(c?.relations||{}).slice(0,12).map(([id,r])=>id+' R'+Math.round(r.respect)+' V'+Math.round(r.rivalry)+' C'+Math.round(r.compat)+' T'+Math.round(r.trust)+' H'+Math.round(r.hostility)+' read'+(r.read||0));
  if(rel.length)lines.push('relations: '+rel.join(' | '));
  body=lines.map(esc).join('\n');
 }catch(e){body='debug error: '+esc(e.message);}
 box.innerHTML='<button type="button" data-dbg="toggle">DEBUG</button>'+(box.classList.contains('open')?'<pre>'+body+'</pre><button type="button" data-dbg="copy">Copy state</button> <button type="button" data-dbg="fit">Full fitness</button>':'');
}
// ===== SOUND CUES =====
function flowSound(){[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,i*.08,.5,.03,'sine'));[1568,2093].forEach((f,i)=>tone(f,.5+i*.12,.6,.012,'triangle'));}
function flowFeatSound(){[784,988,1318].forEach((f,i)=>tone(f,i*.05,.3,.028,'triangle'));}
function flowReportHtml(r){
 const fs=r.flowSummary||{feats:0,moments:0,verdict:'Flow'},log=r.flowLog||[];
 const rows=log.map(x=>'<li class="'+(x.feat?'ok':x.fail?'bad':'')+'"><span>'+x.m+"'</span><b>"+(x.feat?'◆':x.fail?'◇':'·')+'</b>'+esc(x.name)+'</li>').join('');
 return'<div class="flow-report'+(fs.feats>=2?' great':fs.feats?' good':'')+'"><div class="fr-top">'+portraitHtml('me',fs.feats>=2?'elated':fs.feats?'confident':'frustrated',56,false,'flow')+'<div class="fr-head"><span>◆ FLOW STATE · '+r.flowMinute+"'"+(r.flowExtra?' · +'+r.flowExtra+' stoppage':'')+'</span><strong>'+esc(fs.verdict)+'</strong><em>'+esc(r.flowName||'')+' · '+fs.feats+' exceptional / '+fs.moments+' moments</em></div></div>'+(rows?'<ol>'+rows+'</ol>':'')+((r.flowLines||[]).length?'<div class="fr-lines">'+r.flowLines.map(l=>'<p>'+esc(l)+'</p>').join('')+'</div>':'')+'</div>';
}
function duelSound(){tone(220,0,.18,.05,'sawtooth',160);tone(330,.12,.2,.04,'square',240);}
function evolveSound(){[392,523,659,880,1175].forEach((f,i)=>tone(f,i*.06,.26,.028,'triangle'));}

function renderArchive(){
 const g=$('#archiveGrid');if(!state.archive.length){g.innerHTML='<div class="empty-state">No completed careers yet.</div>';return;}
 const n=v=>v===null||v===undefined?'—':v;
 g.innerHTML=state.archive.map(p=>'<article class="archive-card'+(p.eliminated?' elim':'')+'">'+(p.appearance?'<img class="px-portrait archive-px" src="'+EW.sprites.portrait(EW.appearances.normalize(p.appearance),p.eliminated?'defeated':'elated',EW.appearances.kitFor(p.club||'Blue Lock'))+'" width="64" height="70" alt="">':'')+'<span class="kicker">'+(p.retirementAge?'PEAK ':'OVR ')+n(p.overall)+(p.position?' · '+esc(p.position):'')+'</span><h3>'+esc(p.name)+'</h3><div class="archive-meta">'+esc(p.status)+' · '+(p.retirementAge?'Retired '+p.retirementAge+' · ':'')+(p.club?esc(p.club):'No NEL club')+'<br>'+(p.bid?'¥'+p.bid+'m · ':'')+n(p.goals)+' goals · '+n(p.assists)+' assists · '+n(p.defActions)+' defensive actions'+(p.trophies!==undefined?'<br>'+p.trophies+' major honours'+(p.awards?' · '+p.awards+' individual awards':''):'')+(p.reason?'<br><em>'+esc(p.reason)+'</em>':'')+'</div>'+(p.summary?biographyHtml(p.summary,true):'<p class="archive-legacy">Archived before v25: detailed biography not recorded.</p>')+'</article>').join('');
}
function recordHistory(){
 const c=state.run.career,f=currentFixture(),r=c?.report;if(!c||!f||!r)return;
 c.history.push({stage:f.stage,opponent:f.opponent,summary:r.type==='absent'?'ABSENT (injured) · team '+r.result+' '+r.teamGoals+'–'+r.oppGoals:r.type==='challenge'?r.result+' '+r.challengeScore+'/100':r.result+' '+r.teamGoals+'–'+r.oppGoals+(r.decidedBy==='AET'?' AET':r.decidedBy==='PENALTIES'&&r.shootout?' ('+r.shootout.team+'–'+r.shootout.opp+' pens)':'')+' · '+r.goals+'G '+r.assists+'A · '+((r.tackles||0)+(r.interceptions||0)+(r.blocks||0)+(r.clearances||0)+(r.recoveries||0))+' DEF · '+r.rating.toFixed(1)});
}

function syncFastSpin(){const b=$('#fastSpinBtn');if(b){b.classList.toggle('active-audio',!!state.ui.fastSpin);b.setAttribute('aria-pressed',state.ui.fastSpin?'true':'false');}}
function renderView(){const v=state.ui.view||'runView';$$('.view').forEach(x=>x.classList.toggle('active',x.id===v));$$('.nav-button').forEach(x=>x.classList.toggle('active',x.dataset.view===v));}
function renderAll(){
 repairPrepState();
 if(globalThis.__EGOWHEEL_TEST__?.headless)return;
 const wheelMode=['build','statSpin','trainingSpin','betweenSpin','learnSpin','learningRewardSpin','positionExperimentSpin','injuryEventSpin','egoEventSpin','weaponEventSpin','contributionSpin','duelSpin','criticalSpin','breakthroughSpin','challengeSpin','survivalSpin','selectionSpin','sceneSpin','nelSpin'].includes(state.run.mode);
 $('#setupPanel').hidden=!wheelMode;if(wheelMode){renderWheel();renderSpinResult();}
 renderMatchHud();renderCriticalPanel();renderIntentPanel();renderDebug();showNextMoment();
 renderCareer();renderPlayer();renderProfile();renderArchive();renderRanks();renderRivals();renderLife();renderView();syncAudio();syncFastSpin();
 $('#quickBuildBtn').hidden=state.run.mode!=='build';
}

function wheelLocked(mode=state.run.mode){return mode!=='build'&&mode!=='statSpin';}
function spinDurationMs(){return state.ui?.fastSpin?520:1650;}
function spinCurrent(){
 if(spinning)return;
 const mode=state.run.mode,stage=currentWheelStage();
 // Career wheels are single-use: once a result is locked it cannot be re-rolled.
 if(wheelLocked(mode)&&state.run.selections[stage.key])return;
 if(mode==='duelSpin'&&!state.run.pendingMatch?.duel?.approach){toast('Choose your approach first.');return;}
 if(mode==='criticalSpin'&&!activeCritical()?.choice){toast('Choose your response first.');return;}
 if(audioEnabled)startMusic();
 const chosen=choose(stage),desired=360-chosen.mid,dur=spinDurationMs();
 spinning=true;
 const previousRotation=wheelRotation;wheelRotation+=1440+((desired-(wheelRotation%360)+360)%360);const spinDelta=wheelRotation-previousRotation;
 const g=$('#wheelGroup'),labels=$('#wheelLabels');
 g.style.transition='transform '+(dur/1000)+'s cubic-bezier(.08,.72,.12,1)';
 if(labels){labels.style.opacity='1';labels.style.transformOrigin='260px 260px';labels.style.transition='transform '+(dur/1000)+'s cubic-bezier(.08,.72,.12,1)';labels.style.transform='rotate(0deg)';}
 $('#spinBtn').disabled=true;
 spinSound();
 requestAnimationFrame(()=>{g.style.transform='rotate('+wheelRotation+'deg)';if(labels)labels.style.transform='rotate('+spinDelta+'deg)';});
 setTimeout(()=>{
  state.run.selections[stage.key]=chosen.opt;
  if(mode==='statSpin'&&chosen.opt.meta){state.run.baseStats[chosen.opt.meta.statKey]=chosen.opt.meta.value;state.run.lastChanges={[chosen.opt.meta.statKey]:0};}
  if(mode==='trainingSpin')resolveTrainingOutcome(chosen.opt);
  if(mode==='betweenSpin')resolveBetweenGameOutcome(chosen.opt);
  if(mode==='learnSpin')resolveLearningOutcome(chosen.opt);
  if(mode==='learningRewardSpin')resolveLearningRewardOutcome(chosen.opt);
  if(mode==='positionExperimentSpin')resolvePositionExperiment(chosen.opt);
  if(mode==='injuryEventSpin')resolveInjuryEventOutcome(chosen.opt);
  if(mode==='egoEventSpin')resolveEgoEventOutcome(chosen.opt);
  if(mode==='weaponEventSpin')resolveWeaponEventOutcome(chosen.opt);
  if(mode==='contributionSpin')resolveContributionOutcome(chosen.opt);
  if(mode==='breakthroughSpin')resolveBreakthroughOutcome(chosen.opt);
  if(mode==='duelSpin')resolveDuelOutcome(chosen.opt);
  if(mode==='criticalSpin')resolveCriticalOutcome(chosen.opt);
  if(mode==='challengeSpin')resolveChallengeOutcome(chosen.opt);
  if(mode==='survivalSpin')resolveSurvivalOutcome(chosen.opt);
  if(mode==='selectionSpin')resolveSelectionOutcome(chosen.opt);
  if(mode==='sceneSpin')resolveSceneOutcome(chosen.opt);
  spinning=false;
  landSound(stage.mode==='rarity'?chosen.opt.rarity:'rare');
  if(!globalThis.__EGOWHEEL_TEST__?.headless){renderWheel();renderSpinResult();renderPlayer();renderMatchHud();renderCriticalPanel();showNextMoment();}save();
 },dur+30);
}

function nextBuild(){
 const mode=state.run.mode,stage=currentWheelStage();if(!state.run.selections[stage.key])return;

 if(mode==='betweenSpin'){
  const kind=state.run.selections.betweenGame?.meta?.kind;
  if(kind==='learn'){state.run.mode='learnSpin';delete state.run.selections.learningPlayer;wheelRotation=0;save();renderAll();return;}
  if(kind==='positionExperiment'){state.run.mode='positionExperimentSpin';delete state.run.selections.positionExperiment;wheelRotation=0;save();renderAll();return;}
  if(kind==='injury'){state.run.mode='injuryEventSpin';delete state.run.selections.injuryEvent;wheelRotation=0;save();renderAll();return;}
  if(kind==='ego'){state.run.mode='egoEventSpin';delete state.run.selections.egoEvent;wheelRotation=0;save();renderAll();return;}
  if(kind==='weapon'){state.run.mode='weaponEventSpin';delete state.run.selections.weaponEvent;wheelRotation=0;save();renderAll();return;}
  state.run.mode='career';wheelRotation=0;save();renderAll();return;
 }
 if(mode==='learnSpin'){
  state.run.mode='learningRewardSpin';delete state.run.selections.learningReward;wheelRotation=0;save();renderAll();return;
 }
 if(mode==='learningRewardSpin'||mode==='positionExperimentSpin'||mode==='egoEventSpin'||mode==='weaponEventSpin'){
  completePrepEvent(state.run.career);state.run.mode='career';wheelRotation=0;save();renderAll();return;
 }
 if(mode==='injuryEventSpin'){
  if(state.run.pendingInjuryElimination){
   const why=state.run.pendingInjuryElimination;state.run.pendingInjuryElimination=null;
   endRun('MEDICALLY WITHDRAWN','A '+why.toLowerCase()+' ends your Blue Lock run before the next fixture.');
   return;
  }
  completePrepEvent(state.run.career);state.run.mode='career';wheelRotation=0;save();renderAll();return;
 }
 if(mode==='trainingSpin'){state.run.pendingTraining=null;state.run.mode='career';wheelRotation=0;save();renderAll();return;}
 if(mode==='challengeSpin'){state.run.mode='career';wheelRotation=0;save();renderAll();return;}
 if(mode==='contributionSpin'){
  const p=state.run.pendingMatch;if(!p)return;
  const lastIndex=(p.targetSpins||6)-1;
  if(p.breakthroughPending){
   p.breakthroughPending=false;
   p.resumeAfterBreakthrough=(p.endedEarly||(p.spinIndex||0)>=lastIndex)?'finalize':'next';
   delete state.run.selections.matchBreakthrough;
   state.run.mode='breakthroughSpin';wheelRotation=0;save();renderAll();return;
  }
  if(!p.endedEarly&&(p.spinIndex||0)<lastIndex){
   p.spinIndex++;p.flowJustTriggered=false;p.flowEndedNow=false;
   if(p.duel&&!p.duel.done&&p.spinIndex===p.duel.at){state.run.mode='duelSpin';toast('Confrontation!');duelSound();}
   else if(p.critical&&!p.critical.done&&p.spinIndex===p.critical.at&&activeCritical()){state.run.mode='criticalSpin';toast('Critical moment!');duelSound();}
   wheelRotation=0;save();renderAll();return;
  }
  finalizeContributionMatch();state.run.mode='career';wheelRotation=0;save();renderAll();return;
 }
 if(mode==='breakthroughSpin'){
  const p=state.run.pendingMatch;if(!p)return;
  const resume=p.resumeAfterBreakthrough||'next';p.resumeAfterBreakthrough=null;
  const currentLast=(p.targetSpins||6)-1;
  if(resume==='finalize'&&(p.spinIndex||0)>=currentLast){finalizeContributionMatch();state.run.mode='career';wheelRotation=0;save();renderAll();return;}
  p.spinIndex++;state.run.mode=(p.duel&&!p.duel.done&&p.spinIndex===p.duel.at)?'duelSpin':(p.critical&&!p.critical.done&&p.spinIndex===p.critical.at&&activeCritical())?'criticalSpin':'contributionSpin';wheelRotation=0;save();renderAll();return;
 }
 if(mode==='duelSpin'||mode==='criticalSpin'){
  const p=state.run.pendingMatch;if(!p)return;
  const lastIndex=(p.targetSpins||6)-1;
  if(p.endedEarly||(p.spinIndex||0)>=lastIndex){finalizeContributionMatch();state.run.mode='career';wheelRotation=0;save();renderAll();return;}
  p.spinIndex++;state.run.mode='contributionSpin';wheelRotation=0;save();renderAll();return;
 }
 if(mode==='survivalSpin'){
  const result=state.run.pendingSurvivalResult;
  if(!result)return;
  if(!result.meta?.survive){endRun('ELIMINATED — SECOND SELECTION','Your team lost and the winners chose somebody else. You leave Blue Lock.');return;}
  betweenFixtureRecovery();
  const career=state.run.career;
  career.fixtureIndex++;resetMatchPreparation(career);
  state.run.pendingSurvival=null;state.run.pendingSurvivalResult=null;state.run.mode='career';wheelRotation=0;
  save();renderAll();return;
 }
 if(mode==='sceneSpin'){state.run.pendingScene=null;state.run.mode='career';wheelRotation=0;save();renderAll();return;}
 if(mode==='selectionSpin'){
  const c=state.run.career;state.run.pendingSelection=null;state.run.mode='career';wheelRotation=0;
  if(c.u20Role==='out'){skipU20(c.report);return;}
  advanceFixture();return;
 }
 if(mode==='nelSpin'){enterNEL();return;}
 if(mode==='statSpin'){
  if(state.run.statIndex<ATTRS.length-1){state.run.statIndex++;wheelRotation=0;save();renderAll();return;}
  startCareer();return;
 }
 if(state.run.buildIndex<BUILD_STAGES.length-1){state.run.buildIndex++;wheelRotation=0;save();renderAll();return;}
 beginStatRolls();
}

function quickBuild(){
 BUILD_STAGES.forEach(s=>{state.run.selections[s.key]=choose(s).opt;});
 ATTRS.forEach((_,i)=>{const st=makeStatStage(i),picked=choose(st).opt;state.run.selections[st.key]=picked;state.run.baseStats[picked.meta.statKey]=picked.meta.value;});
 state.run.buildIndex=BUILD_STAGES.length-1;state.run.statIndex=ATTRS.length-1;
 startCareer();clickSound();
}
function newRun(force=false){const progressed=Object.keys(state.run.selections).length||state.run.career;if(progressed&&!force&&!confirm('Start a new player? The current unarchived career will be replaced.'))return;state.run=defaultRun();wheelRotation=0;save();renderAll();clickSound();}
function archiveCareer(){
 const c=state.run.career;if(!c?.complete)return;
 const e=c.epilogue?.completed?c.epilogue:null;
 if(!c.eliminated&&c.postNelStarted&&!e){toast('Simulate the rest of this career before archiving.');return;}
 const t=e?e.lifetime:c.totals,def=e?(t.defActions||0):((t.tackles||0)+(t.interceptions||0)+(t.blocks||0)+(t.clearances||0)+(t.recoveries||0));
 state.archive.unshift({id:state.run.id,name:state.run.name,overall:e?e.peakOvr:overall(),status:c.finalStatus,eliminated:!!c.eliminated,reason:c.finalReason||null,bid:c.bid,goals:t.goals||0,assists:t.assists||0,apps:t.apps||0,defActions:def,club:e?.club||state.run.selections.nelClub?.name||null,retirementAge:e?.retirementAge||null,trophies:e?e.honours.length+(c.trophies||[]).length:(c.trophies||[]).length,awards:e?.awards.length||0,savedAt:Date.now()});
 state.archive[0].summary=careerSummary();state.archive[0].appearance=myAppearance();state.archive[0].position=state.run.selections.position?.name||null;state.archive[0].weapon=state.run.selections.primaryWeapon?.name||null;
 save();renderArchive();toast(state.run.name+' archived.');newRun(true);
}

function bind(){
 document.addEventListener('pointerdown',()=>{if(audioEnabled){ensureAudio();startMusic();}},{once:true});
 $('#personalPrepPanel')?.addEventListener('click',e=>{const b=e.target.closest('[data-personal-prep]');if(b)choosePersonalPrep(b.dataset.personalPrep);});
 $('#intentPanel')?.addEventListener('click',e=>{const b=e.target.closest('[data-intent]');if(b)chooseIntent(b.dataset.intent);});
 $('#spinBtn').addEventListener('click',spinCurrent);$('#nextBtn').addEventListener('click',nextBuild);$('#quickBuildBtn').addEventListener('click',quickBuild);
 $('#playerName').addEventListener('input',e=>{state.run.name=e.target.value.slice(0,36);renderPlayer();save();});
 $('#editLookBtn')?.addEventListener('click',openAvatarEditor);
 $('#randomNameBtn').addEventListener('click',()=>{state.run.name=randomName();renderPlayer();save();clickSound();});
 $('#betweenGameBtn').addEventListener('click',startBetweenEvent);
 $('#treatKnockBtn').addEventListener('click',treatKnock);
 $('#injuryRoomActions').addEventListener('click',e=>{const b=e.target.closest('[data-injury]');if(b)chooseInjuryRoom(b.dataset.injury);});
 $('#trainingActions').addEventListener('click',e=>{const b=e.target.closest('[data-train]');if(b)applyTraining(b.dataset.train);});
 $('#matchPlans').addEventListener('click',e=>{const b=e.target.closest('[data-plan]');if(b)choosePlan(b.dataset.plan);});
 $('#objectiveRow')?.addEventListener('click',e=>{const b=e.target.closest('[data-objective]');if(b)chooseObjective(b.dataset.objective);});
 $('#duelPanel')?.addEventListener('click',e=>{const b=e.target.closest('[data-duel]');if(b)chooseDuelApproach(b.dataset.duel);});
 $('#criticalPanel')?.addEventListener('click',e=>{const b=e.target.closest('[data-critical]');if(b)chooseCritical(b.dataset.critical);});
 $('#momentClose')?.addEventListener('click',closeMoment);
 $('#playMatchBtn').addEventListener('click',playFixture);
 $('#advanceFixtureBtn').addEventListener('click',advanceFixture);$('#retryGoal100Btn').addEventListener('click',retryRebalancedGoal100);$('#continueProCareerBtn').addEventListener('click',continueProCareer);$('#simulateCareerEpilogueBtn').addEventListener('click',simulateCareerEpilogue);
 $('#archiveBtn').addEventListener('click',archiveCareer);$('#newRunBtn').addEventListener('click',()=>newRun(false));
 $('#stageStrip').addEventListener('click',e=>{const b=e.target.closest('[data-build]');if(!b||state.run.mode!=='build')return;const i=Number(b.dataset.build);if(i<=state.run.buildIndex||state.run.selections[BUILD_STAGES[i]?.key]){state.run.buildIndex=clamp(i,0,BUILD_STAGES.length-1);wheelRotation=0;renderAll();}});
 $$('.nav-button').forEach(b=>b.addEventListener('click',()=>{state.ui.view=b.dataset.view;renderView();if(state.ui.view==='ranksView')renderRanks();if(state.ui.view==='rivalsView')renderRivals();if(state.ui.view==='lifeView')renderLife();if(state.ui.view==='profileView')renderProfile();if(state.ui.view==='archiveView')renderArchive();save();clickSound();}));
 $('#exportBtn')?.addEventListener('click',exportBackup);
 $('#importBtn')?.addEventListener('click',()=>$('#importFile').click());
 $('#importFile')?.addEventListener('change',e=>{importBackup(e.target.files?.[0]);e.target.value='';});
 $('#fastSpinBtn')?.addEventListener('click',()=>{state.ui.fastSpin=!state.ui.fastSpin;save();syncFastSpin();toast(state.ui.fastSpin?'Quick animations on — outcomes unchanged.':'Full spin animations on.');});
 $('#rankTabs')?.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;rankTab=b.dataset.tab;renderRanks();clickSound();});
 $('#ranksContent')?.addEventListener('click',e=>{const b=e.target.closest('[data-player]');if(b)openDossier(b.dataset.player);});
 $('#dossierClose')?.addEventListener('click',closeDossier);
 $('#dossierModal')?.addEventListener('click',e=>{if(e.target.id==='dossierModal')closeDossier();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDossier();});
 $('#lifeContent')?.addEventListener('click',onLifeClick);
 $('#proPanel')?.addEventListener('click',onProPanelClick);
 $('#rivalsContent')?.addEventListener('click',e=>{const b=e.target.closest('[data-player]');if(b)openDossier(b.dataset.player);});
 $('#decisionPanel')?.addEventListener('click',e=>{const pa=e.target.closest('[data-player]');if(pa){openDossier(pa.dataset.player);return;}const b=e.target.closest('[data-draft]');if(b){resolveDraft(b.dataset.draft);return;}const sc=e.target.closest('[data-choice]');if(sc&&typeof chooseScene==='function')chooseScene(sc.dataset.choice);});
 $('#clearArchiveBtn').addEventListener('click',()=>{if(state.archive.length&&confirm('Delete all archived careers on this device?')){state.archive=[];save();renderArchive();}});
 $('#soundBtn').addEventListener('click',()=>{audioEnabled=!audioEnabled;localStorage.setItem(AUDIO_KEY,audioEnabled?'on':'off');if(audioEnabled){ensureAudio();clickSound();startMusic();}else stopMusic();syncAudio();});
}
function exposeTestApi(){
 const hook=globalThis.__EGOWHEEL_TEST__;if(!hook)return;
 Object.assign(hook,{
  get state(){return state;},set state(v){state=v;},
  spinCurrent,nextBuild,quickBuild,newRun,startBetweenEvent,applyTraining,choosePlan,playFixture,advanceFixture,
  continueProCareer,simulateCareerEpilogue,archiveCareer,currentWheelStage,currentFixture,currentStats,effectiveStats,overall,
  layoutFor,choose,contributionStage,TRAINING_ACTIONS,MATCH_PLANS,save,load,renderAll,chooseIntent,identityLedger,intentWeight,resolveIntent,BUILD_STAGES,prepPersonalOptions,choosePersonalPrep,rivalryHistory,
  injuryBlocksFixture,injuryRoomOptions,chooseInjuryRoom,treatKnock,planInjuryRisk,registerInjury,
  worldOf,ensureWorld,resolveDraft,qualificationStatus,objectiveOptions,chooseObjective,chooseDuelApproach,duelOdds,weaponsState,flowChance,
  pendingWheelChoice(){return(state.run.mode==='duelSpin'&&!state.run.pendingMatch?.duel?.approach)||(state.run.mode==='criticalSpin'&&!activeCritical()?.choice);},
  resolveWheelChoice(policy){if(state.run.mode==='criticalSpin'){const cr=activeCritical();chooseCritical(policy.critical?policy.critical(cr.spec.options):cr.spec.options[0].key);return;}chooseDuelApproach(policy.duel?policy.duel(DUEL_APPROACHES):'force');},
  narrative,arcContext,pressureMods,queueMoment,activeCritical,resolveContributionOutcome,finalizeContributionMatch,flowCritical,momentMinute,
  startProfessional,signContract,stayAtClub,nextProSeason,retireNow,simHighlight,simulateToRetirement,simulateSeasonForward,lifeAction,buyItem,moveHome,buyTraining,proState,finishProSeason,acceptSponsorOffer,
  canRetire(){const p=proState();return!!p&&EW.pro.canRetire(p);},
  pendingProDecision(){return state.run.mode==='pro'&&!!state.run.career?.pendingProDecision;},
  resolveProDecision(policy){autoProDecision(policy||{});},
  pendingDecision(){return !!state.run.career?.pendingDecision&&state.run.mode==='career';},relStore,relationFor,mainRival,directorContext,ensureFixtureCast,sceneStage,sceneStage,
  resolveDecision(policy){const d=state.run.career.pendingDecision;if(d.type==='draft')resolveDraft(policy.pick?policy.pick(d.options.map(k=>({key:k}))):d.options[0]);else if(typeof chooseScene==='function')chooseScene(policy.scene?policy.scene(d.choices):d.choices[0].key);},
  forcePosition(name){const o=positionStage.options.find(x=>x.name===name);if(o){state.run.selections.position=o;}}
 });
}
function exportBackup(){
 try{
  const blob=new Blob([EW.save.exportJSON(state)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='egowheel-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  toast('Backup exported.');
 }catch(_){toast('Export failed.');}
}
function importBackup(file){
 if(!file)return;const reader=new FileReader();
 reader.onload=()=>{try{const next=EW.save.importJSON(String(reader.result),{state:defaultState,run:defaultRun});if(!confirm('Replace the current career and archive with this backup?'))return;state=next;save();renderAll();toast('Backup imported.');}catch(e){toast(e.message||'Import failed.');}};
 reader.readAsText(file);
}
function renderBuildBadge(){const b=$('#buildBadge');if(!b)return;if(EW.channel!=='preview'){b.hidden=true;return;}b.hidden=false;const bi=EW.build||{};b.textContent='PREVIEW '+(EW.release||'v26')+' · '+(bi.commit&&bi.commit!=='local'?bi.commit.slice(0,7):'local');b.title='Overhaul preview build'+(bi.date?' deployed '+bi.date:'')+'. Saves are separate from the live game.';}
function init(){try{ensureProMigration();}catch(_){}if(EW.agency&&EW.director&&!EW.director.CATALOGUE.some(e=>e.cat==='initiated'))EW.director.CATALOGUE.push(...EW.agency.initiatedEvents());exposeTestApi();bind();renderBuildBadge();renderAll();if(loadNotes.length)toast(loadNotes.join(' '));if('serviceWorker'in navigator)navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});}

/* v27 — Identity & Consequence. Additive fields keep v9 saves readable. */
const INTENTS=[
 {key:'react',name:'Read the game',desc:'Let the match dictate your next contribution.',tags:[],stat:null,up:1,down:1,risk:1},
 {key:'finish',name:'Demand the finish',desc:'Hunt shots and goals; force the issue and risk wasting chances.',tags:['goal','finish','shot'],stat:'finishing',up:1.65,down:.78,risk:1.36},
 {key:'combine',name:'Create a chemical reaction',desc:'Look for a teammate and manufacture a chance. Less personal shooting.',tags:['pass','create','combo'],stat:'passing',up:1.65,down:.76,risk:1.12},
 {key:'isolate',name:'Break the marker',desc:'Take on an opponent yourself. More carries and dribbles; turnovers can hurt.',tags:['dribble','carry','duel'],stat:'dribbling',up:1.72,down:.79,risk:1.34},
 {key:'hunt',name:'Hunt the ball',desc:'Press, intercept and win the next duel; mistimed challenges bring cards.',tags:['def','press','read','block'],stat:'defense',up:1.62,down:.78,risk:1.30},
 {key:'reset',name:'Control the tempo',desc:'Protect the ball, reduce mistakes and look for simple progression; fewer highlights.',tags:['pass','control','vision','read'],stat:'control',up:1.22,down:.78,risk:.63}
];
const identityStages=[
 {key:'origin',chapter:'PLAYER IDENTITY',name:'Football Origins',prompt:'Where did your football identity begin?',mode:'equal',options:[
  option('Street Cage Graduate','Small spaces taught you to improvise; structured positioning is less natural.','common',{dribbling:3,control:3,defense:-2,offBall:-1},'STREET',{intent:'isolate',training:{duels:.12}}),
  option('Academy Castoff','You understand systems, but you arrive with something to prove.','common',{vision:3,passing:2,ego:2,physical:-2},'CASTOFF',{intent:'combine',training:{film:.12}}),
  option('School Team Captain','You became the dependable centre of an ordinary team.','common',{stamina:3,passing:2,ego:1,dribbling:-2},'CAPTAIN',{intent:'combine',training:{passing:.12}}),
  option('Futsal Specialist','Five-a-side taught you rapid decisions and close-range tricks.','common',{control:3,technique:3,speed:-2},'FUTSAL',{intent:'isolate',training:{duels:.12}}),
  option('Track Convert','Your running is ahead of your football education.','common',{speed:4,acceleration:3,technique:-3,passing:-2},'TRACK',{intent:'isolate',training:{speed:.14}}),
  option('Defender Reinvented','You learned to kill attacks before learning to start them.','common',{defense:4,reactions:2,finishing:-2},'CONVERT',{intent:'hunt',training:{press:.14}}),
  option('Provincial Goal Machine','You were a star against weaker opposition; this is your first true test.','common',{finishing:4,shotPower:2,vision:-2},'LOCAL ACE',{intent:'finish',training:{finishing:.12}}),
  option('Tactical Obsessive','Hours studying football made the game intelligible before it became instinctive.','common',{vision:4,passing:2,acceleration:-2},'STUDENT',{intent:'reset',training:{film:.14}}),
  option('Sunday League Survivor','Physical duels and bad pitches made you resilient.','common',{physical:3,stamina:3,control:-2},'SURVIVOR',{intent:'hunt',training:{gym:.12}}),
  option('Unscouted Natural','Nobody refined your technique; you learned from your own mistakes.','common',{ego:3,reactions:2,technique:-2},'NATURAL',{intent:'finish',training:{ego:.12}})
 ]},
 {key:'temperament',chapter:'PLAYER IDENTITY',name:'Competitive Temperament',prompt:'How do you behave when the game becomes personal?',mode:'equal',options:[
  option('Ice Veins','High-stakes decisions are easier when you refuse to rush.','common',{reactions:2,control:2,ego:-1},'ICE',{intent:'reset',risk:.88}),
  option('Volcanic','You turn frustration into action, sometimes too eagerly.','common',{ego:4,physical:1,control:-2},'VOLCANIC',{intent:'hunt',risk:1.15}),
  option('Quietly Obsessive','Repetition and private improvement matter more than recognition.','common',{technique:2,vision:2,physical:-1},'OBSESSIVE',{intent:'reset',risk:.95}),
  option('Combative Showman','Being watched makes you want to humiliate your marker.','common',{ego:3,dribbling:2,defense:-2},'SHOWMAN',{intent:'isolate',risk:1.12}),
  option('Ruthless Pragmatist','A goal matters more than whether the route to it looks impressive.','common',{finishing:2,reactions:2,technique:-1},'PRAGMATIC',{intent:'finish',risk:.94}),
  option('Empathic Competitor','You read the personalities around you and use that knowledge.','common',{passing:3,vision:2,ego:-2},'EMPATH',{intent:'combine',risk:.94}),
  option('Defiant Underdog','Every stronger rival is an invitation rather than a warning.','common',{ego:3,stamina:2,control:-1},'DEFIANT',{intent:'hunt',risk:1.06}),
  option('Restless Inventor','A conventional solution is never quite satisfying.','common',{technique:3,dribbling:1,passing:-1},'INVENTOR',{intent:'isolate',risk:1.08})
 ]},
 {key:'limitation',chapter:'PLAYER IDENTITY',name:'Fatal Flaw',prompt:'What must you overcome to become complete? Every weakness can be worked around.',mode:'equal',options:[
  option('Tunnel Vision','When chasing your own goal, nearby teammates disappear from your thinking.','common',{vision:-4,passing:-2,ego:2},'TUNNEL',{weakIntent:'finish',weakStat:'vision'}),
  option('Overthinking','Too many options delay your first decisive action.','common',{reactions:-4,acceleration:-1,vision:2},'OVERTHINK',{weakIntent:'isolate',weakStat:'reactions'}),
  option('Contact Aversion','Physical pressure makes you hurry your decisions.','common',{physical:-4,control:-1,technique:2},'CONTACT',{weakIntent:'hunt',weakStat:'physical'}),
  option('Predictable Rhythm','The same reliable movement becomes easy to anticipate.','common',{dribbling:-3,technique:-2,control:2},'RHYTHM',{weakIntent:'isolate',weakStat:'technique'}),
  option('Hero Complex','You attempt the spectacular even when a pass is available.','common',{passing:-3,vision:-2,shotPower:2},'HERO',{weakIntent:'finish',weakStat:'passing'}),
  option('Slow Starter','You need time to find the rhythm of a competitive match.','common',{acceleration:-3,reactions:-2,stamina:2},'SLOW START',{weakIntent:'hunt',weakStat:'reactions'}),
  option('Fear of Failure','You sometimes choose the comfortable pass instead of the decisive one.','common',{ego:-4,finishing:-1,control:2},'FEAR',{weakIntent:'finish',weakStat:'ego'}),
  option('Overgenerous','You make space for others at the expense of your own threat.','common',{finishing:-3,offBall:-2,passing:2},'GENEROUS',{weakIntent:'combine',weakStat:'offBall'}),
  option('Loose Discipline','When the contest becomes personal, your timing deteriorates.','common',{defense:-3,reactions:-2,physical:2},'DISCIPLINE',{weakIntent:'hunt',weakStat:'defense'})
 ]},
 {key:'ambition',chapter:'PLAYER IDENTITY',name:'Personal Dream',prompt:'What would make your career worth remembering?',mode:'equal',options:[
  option('World’s Greatest Scorer','Become the name every goalkeeper fears.','common',{},'TOP SCORER',{intent:'finish',goal:12}),
  option('The Irreplaceable Partner','Create a combination that nobody can stop.','common',{},'PARTNER',{intent:'combine',goal:12}),
  option('Conquer Every Marker','Make even the strongest opponents rethink their football.','common',{},'CONQUER',{intent:'isolate',goal:12}),
  option('The Unbreakable Wall','Become the player who ends other egoists’ dreams.','common',{},'WALL',{intent:'hunt',goal:12}),
  option('The Architect of Victory','Own the rhythm, not just the scoreline.','common',{},'ARCHITECT',{intent:'reset',goal:12}),
  option('A Football Revolution','Prove a nobody can invent an entirely new way to play.','common',{},'REVOLUTION',{intent:'react',goal:18})
 ]}
];
BUILD_STAGES.push(...identityStages);
const newArches=[
 ['Blind-Side Finisher','Finishes by breaking the defender’s sightline rather than their body.','common',{offBall:5,reactions:3,finishing:2,physical:-2},'finish',{shots:.45,goalP:.015},{film:.16}],
 ['Second-Ball Vulture','Turns loose clearances and ricochets into immediate threats.','common',{reactions:5,offBall:3,finishing:2,passing:-2},'finish',{shots:.45},{finishing:.16}],
 ['Touchline Locksmith','Draws a full-back wide before slipping through the gap inside.','common',{dribbling:4,control:4,acceleration:2,defense:-2},'isolate',{dribbles:.65},{duels:.18}],
 ['Half-Space Surgeon','Finds a diagonal route between full-back and centre-back.','uncommon',{vision:5,passing:4,offBall:3,physical:-2},'combine',{keyPasses:.65,assistP:.02},{passing:.18}],
 ['Pressing Architect','Coaxes opponents into a trap instead of chasing aimlessly.','uncommon',{vision:5,defense:4,stamina:3,shotPower:-2},'hunt',{defense:.8,oppDefense:.025},{press:.2,film:.12}],
 ['Contact Artist','Uses collisions to roll away with the ball.','uncommon',{physical:5,control:5,dribbling:3,speed:-2},'isolate',{dribbles:.55,performance:.03},{gym:.15,duels:.13}],
 ['Dead-Ball Engineer','Shapes set pieces into rehearsed scoring routes.','uncommon',{technique:5,passing:4,shotPower:3,speed:-2},'combine',{keyPasses:.5,corner:.3},{passing:.2}],
 ['Counterweight','Balances the rest of the side and denies dangerous transitions.','common',{defense:5,vision:3,stamina:3,finishing:-2},'hunt',{defense:.85,oppDefense:.03},{press:.18}],
 ['Rhythm Thief','Drains momentum from an opponent and accelerates at the perfect instant.','rare',{vision:5,control:5,reactions:4,shotPower:-2},'reset',{performance:.055,keyPasses:.4},{film:.25}],
 ['Weak-Side Phantom','Appears on the far side exactly when the defence commits.','rare',{offBall:6,acceleration:4,vision:3,physical:-2},'finish',{shots:.6,goalP:.02},{speed:.16,film:.13}],
 ['Duel Cartographer','Builds a mental map of opponents’ preferred moves.','rare',{defense:5,vision:5,reactions:4,finishing:-2},'hunt',{defense:1,performance:.04},{film:.25}],
 ['Inverted Orchestrator','Moves inside from a nominal wide role to direct attacks.','rare',{passing:5,vision:5,control:4,physical:-2},'combine',{keyPasses:.8,assistP:.02},{passing:.25}],
 ['False-Touch Illusionist','Disguises whether the first contact will be a shot, pass or dribble.','epic',{technique:6,control:5,dribbling:4,physical:-2},'isolate',{dribbles:.75,goalP:.02},{duels:.24}],
 ['Gravity Forward','Pulls multiple markers toward you and frees everyone else.','epic',{physical:5,ego:5,offBall:4,speed:-2},'combine',{keyPasses:.7,mateGoals:.08},{gym:.2}],
 ['Emergency General','Reads the collapse of a defensive structure before anyone else.','epic',{defense:6,vision:5,reactions:4,finishing:-3},'hunt',{defense:1.2,blocks:.4,clutch:.06},{film:.25}],
 ['Phase-Shifting Egoist','Changes from creator to scorer as the opponent adjusts.','legendary',{vision:5,finishing:5,control:4,ego:3},'reset',{performance:.08,goalP:.015,keyPasses:.4},{film:.15,finishing:.15}]
];
for(const [name,desc,rarity,effects,intent,match,training] of newArches)ARCHETYPE_STAGE.options.push(option(name,desc,rarity,effects,name,{intent,match,training,bonusText:'Favours '+INTENTS.find(x=>x.key===intent).name.toLowerCase()}));
function identityLedger(){
 const c=state.run.career;if(!c)return null;
 const l=c.identity||(c.identity={actions:{},dreamEarned:false,flawOvercome:false,history:[]});
 l.actions=l.actions||{};l.history=l.history||[];return l;
}
function intentFor(p){return INTENTS.find(x=>x.key===p?.intents?.[p.spinIndex||0])||INTENTS[0];}
function intentTarget(fixture,side,intent){
 const w=worldOf(),ids=(fixture?.cast?.[side]||[]).filter(id=>id!=='me'&&w?.players[id]);
 const store=relStore();
 return ids.slice().sort((a,b)=>{
  const score=id=>{const q=w.players[id],r=store[id];return side==='mine'?(r?.trust||25)+(r?.compat||45)*.6+q.ovr*.3:(r?.rivalry||0)*.8+q.ovr*.65+(r?.intentReads?.[intent]||0)*3;};
  return score(b)-score(a);
 })[0]||null;
}
function intentRead(p,fixture,intent){
 const id=intentTarget(fixture,'opp',intent),r=id?relationFor(id,true):null;
 return {id,value:Math.min(6,Math.max(0,r?.intentReads?.[intent]||0))};
}
function intentWeight(o,p,fixture,stats){
 const a=intentFor(p);if(a.key==='react'||p.ctx?.flow)return 1;
 const tags=o.meta?.tags||OUTCOME_TAGS[o.name]||[],negative=tags.includes('neg')||tags.includes('card'),fits=a.tags.some(t=>tags.includes(t));
 const repeats=(p.intentLog||[]).slice(-2).filter(x=>x.key===a.key).length;
 const read=intentRead(p,fixture,a.key).value;
 const affinity=['archetype','origin','temperament'].filter(k=>state.run.selections[k]?.meta?.intent===a.key).length;
 const flaw=state.run.selections.limitation?.meta,weak=flaw?.weakIntent===a.key&&!state.run.career?.identity?.flawOvercome;
 const quality=clamp((stats[a.stat]||60)/70,.65,1.35);
 if(tags.includes('injury'))return 1;
 if(negative){const risk=a.risk*(state.run.selections.temperament?.meta?.risk||1);return fits||tags.includes('error')||tags.includes('card')?clamp(risk*(weak?1.18:1)*(1+.09*repeats+.045*read),.45,2.15):a.key==='reset'?.75:1;}
 if(fits)return clamp(a.up*(.8+.2*quality)*(1+.06*affinity)*(1-.10*repeats-.055*read)*(weak?.91:1),.65,2.2);
 if(tags.includes('quiet'))return a.key==='reset'?1.15:a.down;
 return a.down;
}
function chooseIntent(key){
 const p=state.run.pendingMatch;if(!p||state.run.mode!=='contributionSpin'||p.ctx?.flow||spinning||state.run.selections['contribution_'+(p.spinIndex||0)]||!INTENTS.some(x=>x.key===key))return false;
 p.intents=p.intents||{};p.intents[p.spinIndex||0]=key;save();
 if(!globalThis.__EGOWHEEL_TEST__?.headless){renderWheel();renderSpinResult();}return true;
}
function resolveIntent(outcome,p,fixture,wasFlow){
 const a=intentFor(p),idx=p.spinIndex||0;if(wasFlow||a.key==='react')return;
 p.intentLog=p.intentLog||[];if(p.intentLog.some(x=>x.index===idx))return;
 const tags=outcome.meta?.tags||OUTCOME_TAGS[outcome.name]||[],negative=tags.includes('neg')||tags.includes('card'),success=!negative&&a.tags.some(t=>tags.includes(t)),l=identityLedger();
 if(!l)return;
 const row=l.actions[a.key]||(l.actions[a.key]={attempts:0,success:0,fail:0});
 row.attempts++;if(success)row.success++;if(negative)row.fail++;
 const actor=intentTarget(fixture,a.key==='combine'?'mine':'opp',a.key),q=worldOf()?.players[actor];
 if(actor&&q&&(success||negative)){
  if(a.key==='combine'){
   const rel=relAdjust(actor,success?{trust:2,compat:2,respect:1}:{trust:-2,compat:-1},success?'You deliberately tried to combine and opened a route.':'A forced combination broke down.');
   if(success&&rel&&EW.partnerships)EW.partnerships.apply(rel,{xp:1});
  }else if(a.key!=='reset'){
   const rel=relAdjust(actor,success?{rivalry:2,respect:1}:{rivalry:1,hostility:1},success?'You imposed your '+a.name.toLowerCase()+' approach.':'They punished your attempted approach.');
   if(rel){rel.intentReads=rel.intentReads||{};rel.intentReads[a.key]=clamp((rel.intentReads[a.key]||0)+(success?1:.5),0,6);}
  }
 }
 const text=a.name+': '+(success?'worked':negative?'backfired':'no decisive result')+(q?' · '+q.name:'');
 p.intentLog.push({index:idx,key:a.key,success,negative,actor,text});
 l.history.push({fx:state.run.career.fxNo||0,text});l.history=l.history.slice(-24);
 if(p.ctx?.timeline)p.ctx.timeline.push({m:momentMinute(p,idx),t:'intent',txt:text});
 const dream=state.run.selections.ambition?.meta,flaw=state.run.selections.limitation?.meta;
 if(!l.flawOvercome&&flaw?.weakIntent===a.key&&row.success>=8){l.flawOvercome=true;changeStat(flaw.weakStat,3);addMilestone('identity','Overcame '+state.run.selections.limitation.name+' through eight successful attempts.');}
 const total=Object.values(l.actions).reduce((n,x)=>n+x.success,0);
 if(!l.dreamEarned&&dream&&(dream.intent==='react'?total: l.actions[dream.intent]?.success||0)>=dream.goal){l.dreamEarned=true;raisePotential(1);addMilestone('identity','Personal dream milestone: '+state.run.selections.ambition.name+'.');}
}
function renderIntentPanel(){
 const box=$('#intentPanel');if(!box)return;const p=state.run.pendingMatch;
 box.hidden=state.run.mode!=='contributionSpin'||!p||!!p.ctx?.flow;if(box.hidden)return;
 const a=intentFor(p),stageKey='contribution_'+(p.spinIndex||0),done=!!state.run.selections[stageKey],fixture=currentFixture(),read=intentRead(p,fixture,a.key);
 const stage=contributionStage(),total=stage.options.reduce((n,o)=>n+o.weight,0),positive=stage.options.filter(o=>{const t=o.meta?.tags||OUTCOME_TAGS[o.name]||[];return !t.includes('neg')&&!t.includes('card')&&a.tags.some(k=>t.includes(k));}).reduce((n,o)=>n+o.weight,0);
 const q=worldOf()?.players[read.id],memory=a.key!=='react'&&read.value>=2&&q?' · '+q.name+' has studied this approach ('+read.value.toFixed(1)+'/6)':'';
 box.innerHTML='<span class="kicker">YOUR INTENTION</span><h3>What are you trying to do this moment?</h3><p class="profile-sub">Choose an approach before spinning. The wheel still decides the outcome. Repetition makes you readable.</p><div class="plan-grid">'+INTENTS.map(x=>'<button type="button" data-intent="'+x.key+'" class="plan-button '+(x.key===a.key?'selected':'')+'" '+(done||spinning?'disabled':'')+'><strong>'+esc(x.name)+'</strong><span>'+esc(x.desc)+'</span></button>').join('')+'</div><p class="profile-sub">'+esc(a.key==='react'?'Neutral approach — no added risk.':Math.round(100*positive/total)+'% chance of a matching positive action'+memory)+'</p>'+(done?'<p>'+esc(p.intentLog?.find(x=>x.index===(p.spinIndex||0))?.text||'Moment resolved.')+'</p>':'');
}
function identityProfileHtml(){
 const l=state.run.career?.identity,dream=state.run.selections.ambition,flaw=state.run.selections.limitation;
 if(!dream&&!l)return '';
 const successes=Object.values(l?.actions||{}).reduce((n,x)=>n+x.success,0);
 const progress=dream?.meta?.intent==='react'?successes:l?.actions?.[dream?.meta?.intent]?.success||0;
 const rows=INTENTS.filter(x=>x.key!=='react').map(x=>{const v=l?.actions?.[x.key];return '<div class="dossier-row"><span>'+esc(x.name)+'</span><strong>'+(v?.success||0)+' / '+(v?.attempts||0)+' worked</strong></div>';}).join('');
 return '<div class="profile-block"><span class="kicker">EGO IDENTITY</span><h3>'+esc(dream?.name||'Your evolving identity')+'</h3><p class="profile-sub">'+(dream?esc(String(Math.min(progress,dream.meta.goal))+' / '+dream.meta.goal+' successful actions · '+(l?.dreamEarned?'Dream milestone achieved':'In pursuit')):'')+(flaw?'<br>Fatal flaw: '+esc(flaw.name)+(l?.flawOvercome?' — overcome':' — '+(l?.actions?.[flaw.meta.weakIntent]?.success||0)+'/8 successes'):'')+'</p>'+rows+(l?.history?.length?'<div class="profile-timeline">'+l.history.slice(-5).reverse().map(x=>'<div class="timeline-row"><span>FIXTURE '+x.fx+'</span><strong>'+esc(x.text)+'</strong></div>').join('')+'</div>':'')+'</div>';
}
function intentRivalHtml(r){
 const entries=Object.entries(r.intentReads||{}).filter(([,n])=>n>=1).sort((a,b)=>b[1]-a[1]);if(!entries.length)return '';
 return '<p class="profile-sub">Scouted tendencies: '+entries.map(([k,v])=>esc(INTENTS.find(x=>x.key===k)?.name||k)+' '+v.toFixed(1)+'/6').join(' · ')+'</p>';
}


/* Optional personal preparation: one decision per fixture, no additional wheel. */
function prepPersonalOptions(){
 const c=state.run.career,f=currentFixture(),w=worldOf();if(!c||!w||!f||f.type==='challenge'||c.complete||c.report||c.pendingDecision||c.prepPhase!==PREP_PHASE.READY||injuryBlocksFixture(f))return [];
 const cast=f.cast||ensureFixtureCast(f),store=relStore(),opts=[];
 if(!cast)return opts;
 const mates=cast.mine.filter(id=>id!=='me'&&w.players[id]).sort((a,b)=>(store[b]?.trust||25)-(store[a]?.trust||25)||w.players[b].ovr-w.players[a].ovr);
 const opps=cast.opp.filter(id=>w.players[id]).sort((a,b)=>(store[b]?.rivalry||0)-(store[a]?.rivalry||0)||w.players[b].ovr-w.players[a].ovr);
 for(const id of mates.slice(0,2)){
  const q=w.players[id];opts.push({key:'bond:'+id,title:'Train with '+q.short,desc:'−4 fitness · +trust and compatibility · stronger combinations this match',actor:id,kind:'bond'});
 }
 for(const id of opps.slice(0,2)){
  const q=w.players[id];opts.push({key:'scout:'+id,title:'Study '+q.short,desc:'−3 fitness · better adaptation in a duel; disrupt their reading of your approach',actor:id,kind:'scout'});
  const rel=store[id];if(!c.forceDuel&&(rel?.rivalry||0)>=25&&state.run.fitness>=55)opts.push({key:'challenge:'+id,title:'Call out '+q.short,desc:'−5 fitness · guarantee a confrontation; more rivalry and pressure',actor:id,kind:'challenge'});
 }
 opts.push({key:'recover',title:'Protect your condition',desc:'+5 fitness · give up personal preparation',kind:'recover'});
 return opts.filter(o=>o.kind==='recover'||state.run.fitness>=40);
}
function choosePersonalPrep(key){
 const c=state.run.career;if(state.run.mode!=='career'||!c||c.personalPrep)return false;
 const o=prepPersonalOptions().find(x=>x.key===key);if(!o)return false;
 const r=o.actor?relationFor(o.actor):null,q=worldOf()?.players[o.actor];
 if(o.kind==='recover')state.run.fitness=clamp(state.run.fitness+5,EW.injuries.FITNESS_FLOOR,100);
 if(o.kind==='bond'){
  state.run.fitness=clamp(state.run.fitness-4,EW.injuries.FITNESS_FLOOR,100);
  relAdjust(o.actor,{trust:4,compat:3},'You spent extra time rehearsing a combination together.');
  if(r&&EW.partnerships)EW.partnerships.apply(r,{xp:3});
  c.tempMatchBonus=c.tempMatchBonus||{};c.tempMatchBonus.keyPasses=(c.tempMatchBonus.keyPasses||0)+.35;c.tempMatchBonus.assistP=(c.tempMatchBonus.assistP||0)+.012;
 }
 if(o.kind==='scout'){
  state.run.fitness=clamp(state.run.fitness-3,EW.injuries.FITNESS_FLOOR,100);
  c.adaptBonus=c.adaptBonus||{};c.adaptBonus[o.actor]=(c.adaptBonus[o.actor]||0)+6;
  if(r){r.intentReads=r.intentReads||{};for(const k of Object.keys(r.intentReads))r.intentReads[k]=Math.max(0,r.intentReads[k]-1);}
  relAdjust(o.actor,{respect:1},'You studied their movements before the fixture.');
 }
 if(o.kind==='challenge'){
  state.run.fitness=clamp(state.run.fitness-5,EW.injuries.FITNESS_FLOOR,100);
  c.forceDuel=o.actor;relAdjust(o.actor,{rivalry:5,hostility:2},'You challenged them to settle it on the pitch.');
  c.personalChallenge=o.actor;
  state.run.confidence=clamp(state.run.confidence+2,0,100);
 }
 c.personalPrep={key:o.key,title:o.title,actor:o.actor||null,desc:o.desc};
 careerLog(o.title+' — '+o.desc+'.');save();renderAll();return true;
}
function renderPersonalPrep(){
 const box=$('#personalPrepPanel');if(!box)return;const c=state.run.career,f=currentFixture();
 box.hidden=!c||!f||f.type==='challenge'||c.report||c.prepPhase!==PREP_PHASE.READY||!!c.pendingDecision||injuryBlocksFixture(f);if(box.hidden)return;
 if(c.personalPrep){box.innerHTML='<span class="kicker">PERSONAL PREPARATION · COMPLETE</span><p><strong>'+esc(c.personalPrep.title)+'</strong> · '+esc(c.personalPrep.desc)+'</p>';return;}
 const opts=prepPersonalOptions();
 box.innerHTML='<details><summary><strong>Personal preparation</strong> — optional, choose one</summary><p class="profile-sub">Use your last opportunity before kickoff to build a relationship, prepare a counter or recover.</p><div class="plan-grid">'+opts.map(o=>'<button type="button" class="plan-button" data-personal-prep="'+esc(o.key)+'"><strong>'+esc(o.title)+'</strong><span>'+esc(o.desc)+'</span></button>').join('')+'</div></details>';
}
function rivalryHistory(id,key,approach){
 const c=state.run.career,r=relationFor(id),q=worldOf()?.players[id];if(!c||!r||!q)return;
 const won=key==='decisive'||key==='win',lost=key==='beaten'||key==='humiliated',prev=r.lastDirectDuel;
 const h=r.duelHistory||(r.duelHistory=[]),record={fx:c.fxNo||0,result:key,approach,stage:currentFixture()?.stage||''};
 h.push(record);r.duelHistory=h.slice(-16);r.lastDirectDuel=key;
 if(won){r.winStreak=(r.winStreak||0)+1;r.lossStreak=0;}
 else if(lost){r.lossStreak=(r.lossStreak||0)+1;r.winStreak=0;}else{r.winStreak=0;r.lossStreak=0;}
 if(won&&['beaten','humiliated'].includes(prev)){
  r.revengeWins=(r.revengeWins||0)+1;state.run.confidence=clamp(state.run.confidence+3,0,100);
  relAdjust(id,{rivalry:4,respect:4},'Revenge: you won the rematch after losing the previous duel.');
  addMilestone('rivalry','Revenge against '+q.name+' after a previous defeat.');
 }
 if(lost&&r.lossStreak===2){relAdjust(id,{rivalry:6,hostility:2},'Two consecutive defeats. You need to find a different answer.');}
 if(won&&r.winStreak===3){relAdjust(id,{respect:7,rivalry:4},'Three consecutive duel victories. They now have to evolve to catch you.');}
 if(c.personalChallenge===id){
  state.run.confidence=clamp(state.run.confidence+(won?4:lost?-5:0),0,100);
  relAdjust(id,won?{respect:3,rivalry:3}:lost?{respect:-3,rivalry:3}:{rivalry:2},won?'You backed up your challenge.':lost?'Your public challenge ended in defeat.':'Your challenge remains unresolved.');
  c.personalChallenge=null;
 }
}
function rivalryRecordHtml(r){
 if(!r.duelHistory?.length)return '';
 return '<p class="profile-sub">Direct encounters: '+r.duelHistory.slice(-5).map(d=>esc(d.result.replace('_',' '))).join(' · ')+'<br>'+((r.winStreak||0)>1?'Win streak '+r.winStreak:(r.lossStreak||0)>1?'Losing streak '+r.lossStreak:'No current streak')+' · Revenge wins '+(r.revengeWins||0)+'</p>';
}

init();
})();