'use strict';
const {test,before,after} = require('node:test');
const assert=require('node:assert/strict');
const {app}=require('../backend/server');
const {normalize,validateRequest,draft,checklist,improve}=require('../backend/generator');
let base;
before(async()=>{await new Promise(r=>app.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${app.address().port}`;});
after(async()=>{await new Promise(r=>app.close(r));});
async function r(path,options={},cookie='') {const response=await fetch(base+path,{...options,headers:{...options.headers,...(cookie?{Cookie:cookie}:{})}});return {status:response.status,cookie:response.headers.get('set-cookie'),data:await response.json()};}
const body=(x)=>({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(x)});
const b={incident:'I missed an important birthday dinner',impact:'My friend felt disappointed',relationship:'friend',tone:'warm',length:'medium',format:'text',language:'en'};
test('health: offline mode and frontend loads',async()=>{const h=await r('/api/health');assert.equal(h.status,200);assert.equal(h.data.status,'ok');const home=await fetch(base+'/');assert.equal(home.status,200);assert.match(await home.text(),/Find the right words/);});
test('invalid situation returns useful 400 error',async()=>{const x=await r('/api/generate',body({...b,incident:'a'}));assert.equal(x.status,400);assert.match(x.data.error,/at least 5/);});
test('generation returns 3 distinct drafts for English, Roman Urdu and Urdu',async()=>{
 for(const language of ['en','rur','ur']){const x=await r('/api/generate',body({...b,language}));assert.equal(x.status,200);assert.equal(x.data.drafts.length,3);assert.equal(new Set(x.data.drafts).size,3);assert(x.data.drafts.every(d=>d.includes(b.incident)));if(language==='ur')assert.match(x.data.drafts[0],/[\u0600-\u06ff]/);if(language==='rur')assert.match(x.data.drafts[0],/maafi/i);}
});
test('tone, length, format and relationship affect output',()=>{
 const baseText=draft(b);assert.notEqual(baseText,draft({...b,tone:'formal'}));assert.notEqual(baseText,draft({...b,length:'short'}));assert.notEqual(baseText,draft({...b,length:'detailed'}));assert.notEqual(baseText,draft({...b,format:'email'}));assert.notEqual(baseText,draft({...b,relationship:'teacher'}));assert.match(draft({...b,format:'email'}),/Subject:/);
});
test('checklist provides six feedback elements and improve is non-destructive',async()=>{
 const x=await r('/api/checklist',body({text:'I am sorry.'}));assert.equal(x.status,200);assert.equal(x.data.items.length,6);const imp=await r('/api/improve',body({text:'I am sorry about this.',language:'en'}));assert.equal(imp.status,200);assert.match(imp.data.text,/I am sorry about this/);assert(imp.data.added.length>0);
});
test('situation presets endpoint',async()=>{const x=await r('/api/situations');assert.equal(x.status,200);assert(x.data.length>=5);});
test('draft history and reminders CRUD are isolated by session',async()=>{
  const first=await r('/api/health');const second=await r('/api/health');const c1=first.cookie.split(';')[0],c2=second.cookie.split(';')[0];assert.notEqual(c1,c2);
  const save=await r('/api/drafts',body({text:'I am sorry. I will repair this.',title:'Test'}),c1);assert.equal(save.status,201);
  const id=save.data.id;
  assert.equal((await r('/api/drafts',{},c1)).data.length,1);
  assert.equal((await r('/api/drafts',{},c2)).data.length,0);
  assert.equal((await r('/api/drafts/'+id,{method:'DELETE'},c2)).status,404);
  const updated=await r('/api/drafts/'+id,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({text:'I am sorry, I will change.',title:'Updated'})},c1);assert.equal(updated.data.title,'Updated');
  const remind=await r('/api/drafts/'+id+'/reminder',body({remindAt:'2020-01-01',note:'Follow up'}),c1);assert.equal(remind.status,200);
  assert.equal((await r('/api/reminders/due',{},c1)).data.length,1);
  assert.equal((await r('/api/reminders/due',{},c2)).data.length,0);
  assert.equal((await r('/api/drafts/'+id+'/reminder',{method:'DELETE'},c1)).status,200);
  assert.equal((await r('/api/reminders/due',{},c1)).data.length,0);
  assert.equal((await r('/api/drafts/'+id,{method:'DELETE'},c1)).status,200);
  assert.equal((await r('/api/drafts',{},c1)).data.length,0);
});
test('validation, missing endpoints, bad JSON and static path protection',async()=>{
 const x=await r('/api/drafts',body({text:'a'}));assert.equal(x.status,400);
 assert.equal((await r('/api/unknown')).status,404);
 const bogus=await r('/api/checklist',{method:'POST',headers:{'content-type':'application/json'},body:'{' });assert.equal(bogus.status,400);
 const forbidden=await fetch(base+'/backend/server.js');assert.equal(forbidden.status,404);
});
