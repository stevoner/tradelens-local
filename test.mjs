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
test('Binance newest first and residual inventory',()=>{
 const a=parseCSV(read('binance.csv'))
 assert.equal(a.open,1);assert.equal(a[0].net,1978000n)
})
test('Bybit fee paid in base asset',()=>{
 const a=parseCSV(read('bybit.csv'))
 assert.equal(a.open,0);assert.equal(a[0].fees,220000n);assert.equal(a[0].net,19760000n)
})
test('FIFO splits purchases and fees',()=>{
 const a=parseCSV('Date(UTC),Pair,Side,Price,Executed,Amount,Fee\n2026-01-01,AUSDT,BUY,4,2A,8USDT,0.2USDT\n2026-01-02,AUSDT,BUY,6,2A,12USDT,0.4USDT\n2026-01-03,AUSDT,SELL,7,3A,21USDT,0.1USDT\n2026-01-04,AUSDT,SELL,7,1A,7USDT,0.1USDT')
 assert.deepEqual(a.map(x=>x.net),[6500000n,700000n])
})
for(const [reason,bad] of [
 ['currency',read('binance.csv').replace('0.012USDT','0.012BNB')],
 ['missing',read('bybit.csv').replace('9.99','11')],
 ['duplicate',read('bybit.csv').replace('2,12,','2,11,')],
 ['pair',read('bybit.csv').replace('ABCUSDT','ABCETH')],
 ['sales',read('bybit.csv').split('\n').slice(0,2).join('\n')],
 ['format','hello\n1']])test(reason,()=>assert.throws(()=>parseCSV(bad),{message:reason}))
test('UI switches languages, keeps symbol, handles failed imports',async()=>{
 const elements={}
 const gradient={addColorStop(){}}
 const ctx=new Proxy({createLinearGradient(){return gradient}},{get:(o,k)=>o[k]||(()=>{})})
 const document={documentElement:{},querySelectorAll(){return []},getElementById(id){return elements[id]??={value:id==='lang'?'ru':'',clientWidth:300,clientHeight:230,getContext:()=>ctx,click(){this.onclick()},replaceChildren(){this.value=''},setAttribute(){},insertRow(){return {insertCell(){return this.lastChild={}}}}}}}
 new Function('document','Option','window',core+ui)(document,class {},{})
 assert.match(elements.stats.innerHTML,/162,00/)
 elements.symbol.value='ALPHA';elements.symbol.onchange()
 for(const [lang,label] of [['en','Net P&L'],['uk','Чистий результат'],['ru','Чистый итог']]){
  elements.lang.value=lang;elements.lang.onchange()
  assert.equal(elements.symbol.value,'ALPHA')
  assert(elements.stats.innerHTML.includes(label))
  assert.match(elements.stats.innerHTML,/110[.,]00/)
 }
 await elements.file.onchange({target:{files:[{text:async()=>'oops'}]}})
 assert.match(elements.error.textContent,/предыдущие/)
 assert.match(elements.stats.innerHTML,/110,00/)
})
