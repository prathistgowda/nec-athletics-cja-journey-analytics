import { DEFAULT_INPUT, PRESETS, evaluate } from './engine.js';
const $=s=>document.querySelector(s);
const SELECTS=[
 ['entryPage','Athletics entry page',['schedule','live-stats','roster','recap','facilities']],
 ['segment','Audience segment',['prospective-students','families-alumni','local-fans','all-visitors']],
 ['identityMode','Identity stitching',['cross-domain','login-stitched','ecid-only']],
 ['attributionModel','Attribution model',['linear','first-touch','last-touch','none']],
 ['spikeHandling','Game-day spike handling',['segmented','blended']],
 ['consentMode','Consent / collection',['governed','missing','over-collect']],
 ['ajoFollowUp','AJO follow-up readiness',['ready','not-ready','no-consent']]
];
const CHECKS=[
 ['crossDomainLinked','Cross-domain identity linked'],['segmentDefined','Segment defined'],
 ['falloutDefined','Fallout defined'],['waterfallDefined','Waterfall defined'],['cohortDefined','Cohort defined'],
 ['gameDaySpike','Game-day spike present'],['governanceLabels','Governance labels applied']
];
let state={...DEFAULT_INPUT};
const form=$('#controls');
form.innerHTML=SELECTS.map(([k,l,opts])=>`<label>${l}<select name="${k}">${opts.map(o=>`<option ${state[k]===o?'selected':''}>${o}</option>`).join('')}</select></label>`).join('')
 +CHECKS.map(([k,l])=>`<label class="check"><input type="checkbox" name="${k}" ${state[k]?'checked':''}> ${l}</label>`).join('')
 +`<label>Lookback window (days)<input type="number" name="sessionWindowDays" min="1" max="90" value="${state.sessionWindowDays}"></label>
   <label>Synthetic base visitors<input type="number" name="baseVisitors" min="100" step="100" value="${state.baseVisitors}"></label>`;
$('#presets').innerHTML=PRESETS.map(p=>`<button data-preset="${p.id}">${p.name}</button>`).join('');
function syncForm(){for(const el of form.elements){if(el.type==='checkbox')el.checked=!!state[el.name];else el.value=state[el.name];}}
function reportText(r){return [
 'NEC Athletics CJA Journey Analytics · Apr–Jul 2023 (synthetic case study)',
 `Score ${r.score}/100 · ${r.readiness} · ${r.verdict}`,
 `Reported persons ${r.reportedPersons} · stitched ${r.stitchedPersons} · attribution credit ${r.attributionCredit}`,
 'Funnel: '+r.funnel.map(f=>`${f.step}=${f.people}`).join(' → '),
 'Findings: '+(r.findings.length?r.findings.map(f=>`[${f.severity}] ${f.title} — fix: ${f.fix}`).join(' | '):'none'),
 'Honesty: college-side CJA reporting only; illustrative/synthetic numbers; no official NEC data.'
].join('\n');}
function render(){
 const r=evaluate(state);
 $('#verdict').innerHTML=`<div class="score ${r.readiness}">${r.score}</div><strong class="${r.readiness}">${r.readiness} · ${r.verdict}</strong>
 <p>Reported persons <b>${r.reportedPersons.toLocaleString()}</b> · stitched <b>${r.stitchedPersons.toLocaleString()}</b> · attribution credit <b>${r.attributionCredit.toLocaleString()}</b> apply submits (illustrative).</p>`;
 const max=r.funnel[0].people||1;
 $('#funnel').innerHTML=r.funnel.map(f=>`<div class="funnel-row"><span>${f.step} — <b>${f.people.toLocaleString()}</b> (${(f.rate*100).toFixed(1)}%)</span><div class="bar"><i style="width:${Math.max(2,f.people/max*100)}%"></i></div></div>`).join('');
 $('#waterfall').innerHTML='<table><tr><th>Entry</th><th>Share</th><th>Request info</th></tr>'+r.waterfall.map(x=>`<tr><td>${x.entry}</td><td>${(x.share*100).toFixed(0)}%</td><td>${x.requestInfo.toLocaleString()}</td></tr>`).join('')+'</table>';
 $('#cohort').innerHTML=`<p><b>${r.cohort.label}</b> · ${r.cohort.windowDays}-day window · request-info rate ${(r.cohort.requestInfoRate*100).toFixed(2)}% · apply rate ${(r.cohort.applyRate*100).toFixed(2)}%</p>`;
 $('#findings').innerHTML=r.findings.length?r.findings.map(f=>`<article class="finding ${f.severity}"><strong>[${f.severity}] ${f.title}</strong><p>${f.detail}</p><p><b>Fix:</b> ${f.fix}</p><p><b>Impact:</b> ${f.impact}</p></article>`).join(''):'<p>No findings. Journey analytics design is ready.</p>';
 $('#evidence').innerHTML='<table><tr><th>Layer</th><th>Question</th><th>Status</th></tr>'+r.evidence.map(e=>`<tr><td>${e.layer}</td><td>${e.question}</td><td class="${e.status}"><b>${e.status}</b></td></tr>`).join('')+'</table>';
 $('#timeline').innerHTML=r.timeline.map(t=>`<li><b>${t.stage}:</b> ${t.detail}</li>`).join('');
 $('#report').textContent=reportText(r);
 return r;
}
form.addEventListener('input',()=>{for(const el of form.elements){state[el.name]=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;}render();});
$('#presets').addEventListener('click',e=>{const p=PRESETS.find(x=>x.id===e.target.dataset.preset);if(!p)return;state={...DEFAULT_INPUT,...p.input};syncForm();render();});
$('#copy').onclick=()=>navigator.clipboard?.writeText($('#report').textContent);
$('#download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(evaluate(state),null,2)],{type:'application/json'}));a.download='nec-athletics-cja-evidence.json';a.click();};
render();
