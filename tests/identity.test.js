'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{createGame}=require('./harness');
test('v27 creation adds identity stages and archetypes without shifting legacy indices',()=>{
 const {api:a}=createGame({seed:'identity'});
 assert.deepEqual(Array.from(a.BUILD_STAGES.slice(-4),s=>s.key),['origin','temperament','limitation','ambition']);
 a.quickBuild();for(const k of ['origin','temperament','limitation','ambition'])assert.ok(a.state.run.selections[k]);
 assert.ok(a.BUILD_STAGES.find(x=>x.key==='archetype').options.some(o=>o.name==='Gravity Forward'));
});
test('per-moment intention reshapes odds, and selection is saved and locked',()=>{
 const {api:a}=createGame({seed:'intent'});a.quickBuild();a.forcePosition('Centre Forward');
 const s=a.state;s.run.career.prepPhase='ready';s.run.mode='contributionSpin';
 s.run.pendingMatch={spinIndex:0,targetSpins:6,contributions:{yellowCards:0,labels:[]},ctx:{tg:0,og:0,mom:0,timeline:[],flow:false,base:{mate:1,opp:1}}};
 const share=()=>{const os=a.contributionStage().options;return os.find(x=>x.name==='Goal').weight/os.reduce((n,x)=>n+x.weight,0);};
 const base=share();assert.ok(a.chooseIntent('finish'));assert.ok(share()>base*1.12);assert.equal(s.run.pendingMatch.intents[0],'finish');
 s.run.selections.contribution_0={name:'Goal'};assert.equal(a.chooseIntent('hunt'),false);
});
test('intent ledger is idempotent and procedural opponents can become known',()=>{
 const {api:a}=createGame({seed:'consequence'});a.quickBuild();const c=a.state.run.career,f=a.currentFixture(),w=a.worldOf();
 a.ensureFixtureCast(f);const p={spinIndex:0,intents:{0:'finish'},ctx:{timeline:[]}};
 const o={name:'Goal',meta:{tags:['goal','finish'],contrib:{goals:1}}};
 a.resolveIntent(o,p,f,false);a.resolveIntent(o,p,f,false);
 assert.equal(a.identityLedger().actions.finish.success,1);assert.equal(p.intentLog.length,1);
 const id=Object.keys(w.players).find(id=>!w.players[id].named&&!w.players[id].isMe);assert.ok(a.relationFor(id));
 assert.ok(a.relStore()[id]);
});
test('legacy career without new creation fields continues to build a ledger',()=>{
 const {api:a}=createGame({seed:'legacy-identity'});a.quickBuild();
 for(const k of ['origin','temperament','limitation','ambition'])delete a.state.run.selections[k];
 assert.ok(a.identityLedger().actions);assert.ok(a.currentStats().finishing>0);
});

test('personal preparation is optional and can only be used once per fixture',()=>{
 const {api:a}=createGame({seed:'prep'});a.quickBuild();const c=a.state.run.career;c.prepPhase='ready';c.prepared=true;c.betweenDone=true;
 a.state.run.fitness=80;
 assert.ok(a.prepPersonalOptions().some(x=>x.key==='recover'));
 assert.equal(a.choosePersonalPrep('recover'),true);assert.equal(a.state.run.fitness,85);
 assert.equal(a.choosePersonalPrep('recover'),false);assert.equal(a.state.run.fitness,85);
});
test('direct rival rematch memories and revenge persist',()=>{
 const {api:a}=createGame({seed:'revenge'});a.quickBuild();const w=a.worldOf(),id=Object.keys(w.players).find(id=>w.players[id].named&&!w.players[id].isMe);
 a.rivalryHistory(id,'beaten','force');a.rivalryHistory(id,'win','adapt');
 const r=a.relationFor(id);assert.equal(r.duelHistory.length,2);assert.equal(r.revengeWins,1);assert.equal(r.winStreak,1);
});
