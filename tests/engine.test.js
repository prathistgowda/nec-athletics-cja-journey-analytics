import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_INPUT, PRESETS, evaluate } from '../src/engine.js';

test('clean recruiting journey passes ready',()=>{const r=evaluate();assert.equal(r.readiness,'PASS');assert.equal(r.verdict,'READY');assert.ok(r.score>=85);});
test('eight presets exist and evaluate',()=>{assert.equal(PRESETS.length,8);for(const p of PRESETS){const r=evaluate(p.input);assert.ok(r.score>=0&&r.score<=100,p.id);}});
test('funnel is monotonic decreasing',()=>{const r=evaluate();for(let i=1;i<r.funnel.length;i++)assert.ok(r.funnel[i].people<=r.funnel[i-1].people);});
test('cross-domain break is critical and reduces program views',()=>{const clean=evaluate();const broken=evaluate({crossDomainLinked:false});assert.ok(broken.findings.some(f=>f.code==='CROSS_DOMAIN_BREAK'));assert.ok(broken.funnel[1].people<clean.funnel[1].people);});
test('ecid-only inflates reported persons',()=>{const r=evaluate({identityMode:'ecid-only',crossDomainLinked:false});assert.ok(r.reportedPersons>r.segmentVisitors);assert.ok(r.findings.some(f=>f.code==='ECID_ONLY_INFLATION'));});
test('game-day spike increases visitors',()=>{assert.ok(evaluate({gameDaySpike:true}).segmentVisitors>evaluate({gameDaySpike:false}).segmentVisitors);});
test('blended spike is flagged',()=>{assert.ok(evaluate({spikeHandling:'blended'}).findings.some(f=>f.code==='SPIKE_BLENDED'));});
test('missing segment and fallout are flagged',()=>{const r=evaluate({segmentDefined:false,falloutDefined:false});assert.ok(r.findings.some(f=>f.code==='SEGMENT_MISSING'));assert.ok(r.findings.some(f=>f.code==='FALLOUT_MISSING'));});
test('attribution none gives zero credit',()=>{const r=evaluate({attributionModel:'none'});assert.equal(r.attributionCredit,0);assert.ok(r.findings.some(f=>f.code==='ATTRIBUTION_MISSING'));});
test('attribution models order first >= linear >= last',()=>{const f=evaluate({attributionModel:'first-touch'}).attributionCredit;const l=evaluate({attributionModel:'linear'}).attributionCredit;const last=evaluate({attributionModel:'last-touch'}).attributionCredit;assert.ok(f>=l&&l>=last);});
test('over-collection and missing labels flagged',()=>{const r=evaluate({consentMode:'over-collect',governanceLabels:false});assert.ok(r.findings.some(f=>f.code==='OVER_COLLECT'));assert.ok(r.findings.some(f=>f.code==='GOVERNANCE_LABELS_MISSING'));});
test('AJO follow-up without consent fails',()=>{const r=evaluate({ajoFollowUp:'no-consent',consentMode:'missing'});assert.equal(r.readiness,'FAIL');assert.ok(r.findings.some(f=>f.code==='AJO_NO_CONSENT'));});
test('evidence table has five layers',()=>{assert.equal(evaluate().evidence.length,5);});
test('deterministic same input same output',()=>{assert.deepEqual(evaluate({entryPage:'roster'}),evaluate({entryPage:'roster'}));});
test('roster entry converts better than live stats',()=>{assert.ok(evaluate({entryPage:'roster'}).funnel[4].people>evaluate({entryPage:'live-stats'}).funnel[4].people);});
