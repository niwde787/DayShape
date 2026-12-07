import {duration} from './domain.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function usageCharts(s,comparison,{overviewOnly=false}={}){
  const total=s.balance.recorded;
  const categories=s.categories.filter(c=>c.minutes>0).map(c=>({...c}));
  const unclassified=total-categories.reduce((n,c)=>n+c.minutes,0);
  if(unclassified>0)categories.push({name:'Other / unavailable activity',minutes:unclassified,color:'#89969b'});
  categories.sort((a,b)=>b.minutes-a.minutes);
  let angle=0;
  const segments=categories.map(c=>{const start=angle;angle+=c.minutes/total*100;return c.color+' '+start+'% '+angle+'%';});
  const bars=comparison.rows.slice(2).sort((a,b)=>Math.max(b.current,b.previousFull)-Math.max(a.current,a.previousFull)).slice(0,6);
  const max=Math.max(1,...bars.flatMap(r=>[r.current,r.previousFull]));
  const currentLabel=comparison.fullDates[6]>=s.today?'Selected week so far':'Selected week';
  const value=(n,coverage)=>coverage?duration(n):'No entries';
  const overview='<div class="pattern-metrics"><div><span>Recorded</span><strong>'+duration(total)+'</strong><small>'+s.coverage+' of '+s.elapsed+' elapsed days logged</small></div><div><span>All screen activities</span><strong>'+duration(s.screen)+'</strong><small>Included in recorded time</small></div><div><span>Not yet recorded</span><strong>'+duration(s.balance.unknown)+'</strong><small>Of the full 168-hour week</small></div></div>'+
    '<section class="pattern-chart"><h3>Where the recorded hours went</h3><p class="fine">Share of recorded time by category. Unrecorded hours are unknown and are not included in this chart.</p>'+(total?'<div class="pattern-distribution"><div class="pattern-donut" aria-hidden="true" style="background:conic-gradient('+segments.join(',')+')"><div><strong>'+duration(total)+'</strong><span>recorded</span></div></div><ul class="pattern-chart-legend">'+categories.map(c=>'<li><i style="background:'+c.color+'" aria-hidden="true"></i><span>'+esc(c.name)+'</span><b>'+duration(c.minutes)+'</b><small>'+Math.round(c.minutes/total*100)+'%</small></li>').join('')+'</ul></div>':'<p class="pattern-empty">No recorded activities in this week yet. Add what happened to start your chart.</p>')+'</section>';
  if(overviewOnly)return overview;
  return overview+'<section class="pattern-chart"><h3>Your busiest activities</h3><p class="fine">'+currentLabel+' compared with the previous full Monday–Sunday week. These bars show totals, not a like-for-like increase or decrease. See detailed comparisons below for matching weekdays.</p><div class="pattern-bar-key"><span><i class="current"></i>'+currentLabel+'</span><span><i class="previous"></i>Previous full week</span></div>'+(bars.length?bars.map(r=>'<div class="pattern-bar-row"><strong>'+esc(r.name)+'</strong><div><span class="pattern-bar-track"><i class="current" style="width:'+r.current/max*100+'%"></i></span><span>'+value(r.current,comparison.currentCoverage)+'</span></div><div><span class="pattern-bar-track"><i class="previous" style="width:'+r.previousFull/max*100+'%"></i></span><span>'+value(r.previousFull,comparison.previousFullCoverage)+'</span></div></div>').join(''):'<p class="pattern-empty">No recorded activities to compare yet.</p>')+'<p class="fine">Up to six busiest activities, using the same scale for every bar. Missing logs are unknown.</p></section>';
}
