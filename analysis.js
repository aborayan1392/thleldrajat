'use strict';
const Analysis=(()=>{const labels=['ممتاز','جيد جداً','جيد','مقبول','راسب'],thresholds=[90,80,70,50,0],palette=['#4caf50','#009688','#2196f3','#ff9800','#f44336'];
const normalize=s=>String(s).trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٫,]/g,'.');
// Scaled integer arithmetic, identical 6 decimal validation to the Kotlin version.
const number=s=>{const x=normalize(s);if(!/^\d+(\.\d{1,6})?$/.test(x)||x.length>18)return null;const [a,b='']=x.split('.');return BigInt(a)*1000000n+BigInt(b.padEnd(6,'0'));};
function exact(v,places=6){if(v===null)return '—';let t=v.toString().padStart(places+1,'0');return places?(t.slice(0,-places)+'.'+t.slice(-places)).replace(/\.?0+$/,'').replace(/^$/,'0'):t;}
// Avoid stripping zeros of integer part: decimal portion always included before trimming.
const ratio=(n,d)=>d===0n?null:(n*2n+d)/(d*2n);
const ar=s=>String(s).replace(/\d/g,c=>String.fromCharCode(1632+Number(c))).replace(/\./g,'٫').replace(/%/g,'٪');
const cat=(v,m)=>thresholds.findIndex(t=>v*100n>=m*BigInt(t));
function parseScores(raw,m){const a=raw.replace(/^\uFEFF/,'').split(/[\s،؛;]+/).filter(Boolean);if(!a.length)throw Error('أدخل درجات أولاً');return a.map((x,i)=>{const v=number(x);if(v===null||v>m)throw Error(`راجع الدرجة رقم ${i+1}: ${x} (من صفر إلى ${exact(m)})`);return exact(v);});}
function stats(r){const m=number(r.max);if(m===null||m<=0n)return null;let total=0n,high=null,low=null,counts=[0,0,0,0,0];for(const s of r.students){const v=number(s.score);if(v===null||v>m)return null;total+=v;counts[cat(v,m)]++;if(high===null||v>high)high=v;if(low===null||v<low)low=v;}const n=r.students.length, d=BigInt(n),avg=n?exact(ratio(total,d*10000n),2):'—',pct=i=>n?exact(ratio(BigInt(counts[i])*10000n,d),2):'0',pass=n?exact(ratio(BigInt(n-counts[4])*10000n,d),2)+'%':'—';const ranges=thresholds.map((t,i)=>exact(m*BigInt(t),8)+' – '+exact(i?m*BigInt(thresholds[i-1]):m*100n,8));return{m,n,total:exact(total),high:exact(high),low:exact(low),avg,pass,pct,counts,ranges};}
return {labels,thresholds,palette,normalize,number,exact,ar,cat,parseScores,stats};})();
if(typeof module!=='undefined')module.exports=Analysis;
