export const DEFAULT_INPUT = Object.freeze({
  entryPage: 'schedule',
  segment: 'prospective-students',
  identityMode: 'cross-domain',
  crossDomainLinked: true,
  segmentDefined: true,
  falloutDefined: true,
  waterfallDefined: true,
  cohortDefined: true,
  attributionModel: 'linear',
  gameDaySpike: true,
  spikeHandling: 'segmented',
  consentMode: 'governed',
  governanceLabels: true,
  ajoFollowUp: 'ready',
  sessionWindowDays: 30,
  baseVisitors: 10000
});

const ENTRY = {
  'schedule':   { label:'Schedule',    programRate:.34, requestRate:.42, applyStartRate:.55, applySubmitRate:.72 },
  'live-stats': { label:'Live stats',  programRate:.22, requestRate:.36, applyStartRate:.50, applySubmitRate:.68 },
  'roster':     { label:'Roster / player', programRate:.41, requestRate:.48, applyStartRate:.58, applySubmitRate:.74 },
  'recap':      { label:'Game recap',  programRate:.28, requestRate:.39, applyStartRate:.52, applySubmitRate:.70 },
  'facilities': { label:'Facilities',  programRate:.46, requestRate:.51, applyStartRate:.60, applySubmitRate:.76 }
};
const SEGMENT_FACTOR = { 'all-visitors':1, 'prospective-students':.38, 'families-alumni':.27, 'local-fans':.35 };
const STITCH = { 'ecid-only':{rate:.58,inflation:1.42}, 'login-stitched':{rate:.81,inflation:1.16}, 'cross-domain':{rate:.93,inflation:1.04} };

function finding(severity,code,title,detail,fix,impact){return{severity,code,title,detail,fix,impact};}

export function evaluate(raw={}) {
  const input={...DEFAULT_INPUT,...raw};
  const findings=[];
  const entry=ENTRY[input.entryPage]||ENTRY.schedule;
  const stitch=STITCH[input.identityMode]||STITCH['cross-domain'];
  const crossDomainOk = input.identityMode!=='cross-domain' || input.crossDomainLinked;

  if(input.identityMode==='ecid-only') findings.push(finding('critical','ECID_ONLY_INFLATION','ECID-only identity inflates people','Device identity is treated as a person across athletics and admissions pages.','Stitch ECID to a known ID at login/request-info and report person inflation explicitly.','CJA fallout denominators and cohort sizes are overstated.'));
  if(input.identityMode==='cross-domain' && !input.crossDomainLinked) findings.push(finding('critical','CROSS_DOMAIN_BREAK','Cross-domain journey breaks at the domain hop','Athletics visit and program/apply activity land as different people.','Use a shared identity namespace / cross-domain stitching and validate the hop with test journeys.','Schedule → program → apply fallout cannot be trusted.'));
  if(!input.segmentDefined) findings.push(finding('high','SEGMENT_MISSING','Audience segment is not defined','Prospective students, families/alumni, and local fans are blended into one denominator.','Define governed CJA segments per audience before comparing conversion.','Recruiting signal is diluted by fan traffic.'));
  if(input.segment==='all-visitors' && input.segmentDefined) findings.push(finding('medium','SEGMENT_TOO_BROAD','All-visitors segment hides recruiting intent','A broad segment mixes game-day fans with prospective students.','Report prospective-student fallout separately from all-visitors.','Apply conversion looks weak even when recruiting journey is healthy.'));
  if(!input.falloutDefined) findings.push(finding('high','FALLOUT_MISSING','Fallout steps are not defined','Schedule → program → request info → apply has no ordered fallout definition.','Define ordered fallout with a stated session/lookback window.','Drop-off point cannot be located.'));
  if(!input.waterfallDefined) findings.push(finding('medium','WATERFALL_MISSING','Waterfall contribution is not defined','Entry-page contribution to downstream steps is not separated.','Add waterfall by entry page (schedule/live stats/roster/recap/facilities).','Best recruiting entry pages stay invisible.'));
  if(!input.cohortDefined) findings.push(finding('medium','COHORT_MISSING','Cohort view is not defined','Game-day cohorts are not followed into request-info/apply behaviour.','Define cohort by first athletics visit week and follow downstream conversion.','Spike traffic quality cannot be judged.'));
  if(input.attributionModel==='none') findings.push(finding('high','ATTRIBUTION_MISSING','No attribution model selected','Athletics touchpoints get no governed credit for request-info/apply.','Choose and document first/last/linear attribution; compare models before deciding.','Athletics contribution is under- or over-claimed.'));
  if(input.gameDaySpike && input.spikeHandling==='blended') findings.push(finding('high','SPIKE_BLENDED','Game-day spike is blended into baseline','Spike visitors distort conversion rates and cohort quality.','Segment game-day spike traffic and report baseline vs spike separately.','A big game looks like a recruiting collapse.'));
  if(input.consentMode==='missing') findings.push(finding('critical','CONSENT_MISSING','Consent state is missing','Follow-up eligibility cannot be proven for athletics visitors.','Capture and propagate consent with source/time/identity before any follow-up.','AJO follow-up must not send.'));
  if(input.consentMode==='over-collect') findings.push(finding('high','OVER_COLLECT','Collection exceeds reporting need','Free-text/query data risks collecting more than the CJA reporting purpose needs.','Strip query/free-text at collection, block identity fields, audit derived fields.','Governance and privacy risk with no reporting benefit.'));
  if(!input.governanceLabels) findings.push(finding('medium','GOVERNANCE_LABELS_MISSING','Governance labels are not applied','Athletics/admissions datasets have no data-governance labelling.','Apply governance labels and document permitted use per dataset.','Downstream activation can misuse reporting data.'));
  if(input.ajoFollowUp==='no-consent') findings.push(finding('critical','AJO_NO_CONSENT','AJO follow-up is ready but consent is not proven','Journey follow-up would activate without a consent gate.','Gate AJO entry/send on consent and suppression proof.','Follow-up becomes a compliance risk.'));
  if(input.ajoFollowUp==='not-ready') findings.push(finding('low','AJO_NOT_READY','AJO follow-up is not ready','CJA insight exists, but no governed follow-up journey is prepared.','Prepare AJO follow-up only after identity + consent proof passes.','Insight does not become action.'));
  if(Number(input.sessionWindowDays)<7) findings.push(finding('medium','WINDOW_TOO_SHORT','Lookback window is too short','Athletics-to-apply journeys often span more than a few days.','Use a documented 30-day (or tested) lookback window for fallout/cohort.','Late applications are credited to nothing.'));

  const spikeMultiplier = input.gameDaySpike ? 1.8 : 1;
  const segmentVisitors = Math.round(Number(input.baseVisitors) * (SEGMENT_FACTOR[input.segment]??1) * spikeMultiplier);
  const reportedPersons = Math.round(segmentVisitors * stitch.inflation * (crossDomainOk?1:1.18));
  const stitchedPersons = Math.round(segmentVisitors * stitch.rate);
  const program = Math.round(segmentVisitors * entry.programRate * (crossDomainOk?1:.62));
  const requestInfo = Math.round(program * entry.requestRate);
  const applyStart = Math.round(requestInfo * entry.applyStartRate);
  const applySubmit = Math.round(applyStart * entry.applySubmitRate);
  const funnel=[
    {step:`Athletics · ${entry.label}`, people:segmentVisitors, rate:1},
    {step:'Program view', people:program, rate:segmentVisitors?program/segmentVisitors:0},
    {step:'Request info', people:requestInfo, rate:program?requestInfo/program:0},
    {step:'Apply start', people:applyStart, rate:requestInfo?applyStart/requestInfo:0},
    {step:'Apply submit', people:applySubmit, rate:applyStart?applySubmit/applyStart:0}
  ];
  const waterfall=[
    {entry:'Schedule', share:.31},{entry:'Live stats',share:.24},{entry:'Roster / player',share:.19},
    {entry:'Game recap',share:.16},{entry:'Facilities',share:.10}
  ].map(x=>({...x, requestInfo:Math.round(requestInfo*x.share)}));
  const cohort={ label: input.gameDaySpike?'Game-day cohort':'Baseline cohort', visitors:segmentVisitors,
    requestInfoRate: segmentVisitors?+(requestInfo/segmentVisitors).toFixed(4):0,
    applyRate: segmentVisitors?+(applySubmit/segmentVisitors).toFixed(4):0,
    windowDays:Number(input.sessionWindowDays) };
  const attributionCredit = input.attributionModel==='none'?0:
    input.attributionModel==='first-touch'?applySubmit:
    input.attributionModel==='last-touch'?Math.round(applySubmit*.46):Math.round(applySubmit*.68);

  const penalty=findings.reduce((s,f)=>s+({critical:24,high:15,medium:8,low:3}[f.severity]||0),0);
  const score=Math.max(0,Math.min(100,100-penalty));
  const readiness=score>=85?'PASS':score>=60?'WARN':'FAIL';
  const verdict=readiness==='PASS'?'READY':readiness==='WARN'?'READY WITH FIXES':'NOT READY';
  const timeline=[
    {stage:'Athletics entry',detail:`${entry.label} visit captured for ${input.segment}.`},
    {stage:'Identity stitching',detail:`${input.identityMode}; stitch rate ${(stitch.rate*100).toFixed(0)}%, reported-person inflation ×${stitch.inflation}.`},
    {stage:'Cross-domain hop',detail:crossDomainOk?'Athletics → program/apply journey stays one person.':'Domain hop splits the person.'},
    {stage:'CJA fallout',detail:input.falloutDefined?`Ordered fallout over ${input.sessionWindowDays} days.`:'Fallout not defined.'},
    {stage:'Attribution',detail:input.attributionModel==='none'?'No model selected.':`${input.attributionModel} credit = ${attributionCredit} apply submits (illustrative).`},
    {stage:'AJO follow-up',detail:input.ajoFollowUp==='ready'?'Follow-up ready with consent gate.':input.ajoFollowUp==='no-consent'?'Follow-up ready WITHOUT consent proof — hold.':'Follow-up not prepared.'}
  ];
  const evidence=[
    {layer:'Collection',question:'Athletics events captured without over-collection?',status:input.consentMode==='over-collect'?'FAIL':input.consentMode==='missing'?'WARN':'PASS'},
    {layer:'Identity',question:'Person stitching + cross-domain hop proven?',status:(input.identityMode==='ecid-only'||!crossDomainOk)?'FAIL':input.identityMode==='login-stitched'?'WARN':'PASS'},
    {layer:'CJA analysis',question:'Segments + fallout/waterfall/cohort defined?',status:(!input.segmentDefined||!input.falloutDefined)?'FAIL':(!input.waterfallDefined||!input.cohortDefined)?'WARN':'PASS'},
    {layer:'Attribution',question:'Attribution model documented?',status:input.attributionModel==='none'?'FAIL':'PASS'},
    {layer:'Governance / AJO',question:'Consent + labels gate follow-up?',status:(input.consentMode==='missing'||input.ajoFollowUp==='no-consent')?'FAIL':!input.governanceLabels?'WARN':'PASS'}
  ];
  return {input,score,readiness,verdict,funnel,waterfall,cohort,attributionCredit,reportedPersons,stitchedPersons,segmentVisitors,findings,timeline,evidence};
}

export const PRESETS=[
  {id:'clean-recruiting',name:'Clean recruiting journey',input:{}},
  {id:'cross-domain-break',name:'Cross-domain break',input:{crossDomainLinked:false}},
  {id:'ecid-inflation',name:'ECID-only inflation',input:{identityMode:'ecid-only',crossDomainLinked:false}},
  {id:'spike-blended',name:'Game-day spike blended',input:{spikeHandling:'blended',segment:'all-visitors'}},
  {id:'segment-missing',name:'Segment missing',input:{segmentDefined:false,segment:'all-visitors'}},
  {id:'attribution-none',name:'Attribution missing',input:{attributionModel:'none',waterfallDefined:false,cohortDefined:false}},
  {id:'over-collect',name:'Consent over-collection',input:{consentMode:'over-collect',governanceLabels:false}},
  {id:'ajo-no-consent',name:'AJO follow-up, no consent',input:{ajoFollowUp:'no-consent',consentMode:'missing'}}
];
