import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const [core,ui]=read('index.html').split(/<script[^>]*>/).slice(1).map(s=>s.split('</script>')[0])
new Function(core+ui)
const {parseCSV,summarize,exact}=new Function(core+';return {parseCSV,summarize,exact}')()
const rows=s=>parseCSV('date,symbol,gross,fees\n'+s)
test('demo and embedded sample agree',()=>{
 const csv=read('sample.csv')
 assert(ui.includes(csv))
 const {gross,fees,net,wins,dd}=summarize(parseCSV(csv))
 assert.deepEqual([gross,fees,net,wins,dd],[204000000n,42000000n,162000000n,7,43000000n])
})
test('initial drawdown and breakeven',()=>{
 const s=summarize(rows('2026-01-01,X,-5,1\n2026-01-01,Y,3,3'))
 assert.equal(s.dd,6000000n);assert.equal(s.wins,0)
})
test('sub-cent precision',()=>assert.equal(exact(rows('2026-01-01,A,0.1,0.100001')[0].net),'-0.000001'))
test('stable chronology',()=>assert.deepEqual(rows('2026-02-01,A,1,0\n2026-01-01,C,1,0\n2026-01-01,B,1,0').map(r=>r.symbol),['C','B','A']))
for(const bad of ['','2026-02-29,A,1,1','2026-01-01,=X,1,0','2026-01-01,A,1,-1','2026-01-01,A,NaN,1','2026-01-01,A,0.0000001,0','2026-01-01,A,1,1,1'])test('reject '+bad,()=>assert.throws(()=>rows(bad)))
test('UI smoke test with a minimal DOM',()=>{
 const elements={}
 const document={getElementById(id){return elements[id]??={clientWidth:338,value:'',click(){this.onclick()},replaceChildren(){},insertRow(){return {insertCell(){return this.lastChild={}}}}}}}
 new Function('document','Option','window',core+ui)(document,class {},{})
 assert.match(elements.stats.innerHTML,/162,00/)
 elements.symbol.value='ALPHA';elements.symbol.onchange()
 assert.match(elements.stats.innerHTML,/110,00/)
 assert.match(elements.plot.innerHTML,/polyline/)
})
