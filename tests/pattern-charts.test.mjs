import {Window} from 'happy-dom';
import test from 'node:test';
import assert from 'node:assert/strict';
import {renamePhoneActivity} from '../domain.js';
import {weeklyInsights,previousWeekComparison,isScreen,insightsView} from '../insights.js';
import {usageCharts} from '../patterns-charts.js';
const profile={id:'p'};
const data={profiles:[profile],activities:[{id:'phone',profileId:'p',name:'Screen Time',category:'play',screenTime:false},{id:'sleep',profileId:'p',name:'Sleep',category:'rest'}],entries:[{id:'e',profileId:'p',activityId:'phone',date:'2026-12-07',kind:'actual',minutes:60},{id:'s',profileId:'p',activityId:'sleep',date:'2026-12-07',kind:'actual',minutes:480},{id:'old',profileId:'p',activityId:'phone',date:'2026-12-01',kind:'actual',minutes:120}],routines:[],goals:[]};
test('iPhone rename preserves IDs, history, screen classification and is idempotent',()=>{
 const next=renamePhoneActivity(data,'2026-12-07T12:00:00Z');
 assert.equal(next.activities[0].name,'iPhone');assert.equal(next.activities[0].id,'phone');assert.equal(next.activities[0].screenTime,true);
 assert.equal(renamePhoneActivity({...data,activities:[{...data.activities[0],screenTagVersion:2}]}).activities[0].screenTime,false);assert.equal(next.entries,data.entries);assert.equal(next.activities[1],data.activities[1]);assert.equal(data.activities[0].name,'Screen Time');assert.equal(renamePhoneActivity(next),next);assert.equal(isScreen(next.activities[0]),true);
 assert.equal(weeklyInsights(next,profile,'2026-12-07','2026-12-07').screen,60);
});
test('charts show exact amounts, correct proportions, shared bar scale and partial-week labels',()=>{
 const next=renamePhoneActivity(data),s=weeklyInsights(next,profile,'2026-12-07','2026-12-07'),c=previousWeekComparison(next,profile,'2026-12-07','2026-12-07');
 const html=usageCharts({...s,today:'2026-12-07'},c);
 assert.match(html,/iPhone/);assert.match(html,/Entertainment/);assert.match(html,/11%/);assert.match(html,/89%/);assert.match(html,/Selected week so far/);assert.match(html,/Previous full week/);assert.match(html,/width:12.5%/);assert.match(html,/width:25%/);assert.doesNotMatch(html,/NaN|Infinity/);
});
test('empty charts avoid meaningless zero-filled pie and distinguish missing logs',()=>{
 const next={...data,entries:[]},s=weeklyInsights(next,profile,'2026-12-07','2026-12-07'),c=previousWeekComparison(next,profile,'2026-12-07','2026-12-07');
 const html=usageCharts({...s,today:'2026-12-07'},c);assert.match(html,/No recorded activities/);assert.doesNotMatch(html,/conic-gradient|NaN|Infinity/);
});

test('simple overview keeps detailed comparisons behind one closed disclosure',()=>{
 const window=new Window();try{window.document.body.innerHTML=insightsView(renamePhoneActivity(data),profile,'2026-12-07');
 const card=window.document.querySelector('.insights-card');assert.equal(card.querySelectorAll(':scope > details').length,1);
 const details=card.querySelector(':scope > details');assert.equal(details.open,false);assert.equal(details.querySelector('summary').textContent,'More details');
 assert.ok(details.querySelector('.week-comparison'));assert.ok(details.querySelector('.week-history'));
 assert.equal(card.querySelectorAll('.pattern-donut').length,1);assert.equal(card.querySelectorAll('.pattern-bar-row').length,0);
 assert.equal(card.querySelector('[data-action=time-targets]').textContent,'Weekly settings');
 assert.doesNotMatch(card.textContent,/Weekly targets by category|Detailed week comparison & screen activities/);
 }finally{window.happyDOM.abort();}
});
