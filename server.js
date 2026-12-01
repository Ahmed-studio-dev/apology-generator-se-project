'use strict';
// Dependency-free Node.js HTTP server. Run: node backend/server.js
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {normalize,validateRequest,checklist,improve}=require('./generator');
const db=require('./storage');
const ai=require('./ai-service');
const ROOT=path.resolve(__dirname,'../frontend');
const SITUATIONS=[
  {id:'missed-event',label:'Missed an important event',incident:'I missed an important event I promised to attend.',impact:'It made you feel let down.'},
  {id:'broken-promise',label:'Broke a promise',incident:'I did not keep a promise I made.',impact:'It damaged your trust in me.'},
  {id:'harsh-words',label:'Said something hurtful',incident:'I used hurtful words during an argument.',impact:'My words caused you pain.'},
  {id:'work-mistake',label:'Made a mistake at work',incident:'I made a mistake that affected our work.',impact:'The team had extra work to do.'},
  {id:'late-service',label:'A customer service problem',incident:'I did not handle your request on time.',impact:'You experienced an avoidable delay.'},
];
function json(res,status,obj,extra={}){const body=JSON.stringify(obj);res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra});res.end(body);}
function getSession(req,res){
  const match=(req.headers.cookie||'').match(/(?:^|;\s*)ag_sid=([0-9a-f]{64})(?:;|$)/);
  if(match) return match[1];
  const id=crypto.randomBytes(32).toString('hex');
  res.setHeader('Set-Cookie',`ag_sid=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000`);
  return id;
}
async function body(req){let s='';for await (const c of req){s+=c; if(s.length>16000) throw Object.assign(Error('Request is too large.'),{status:413});} try{return JSON.parse(s||'{}');}catch{throw Object.assign(Error('Invalid JSON request.'),{status:400});}}
async function api(req,res,url,session) {
  const {pathname}=url, method=req.method;
  if(method==='GET'&&pathname==='/api/health')return json(res,200,{status:'ok',mode:ai.active()?'optional-ai-provider':'offline-rule-based',version:'1.0.0'});
  if(method==='GET'&&pathname==='/api/situations')return json(res,200,SITUATIONS);
  if(method==='POST'&&pathname==='/api/generate'){
    const b=normalize(await body(req)); const err=validateRequest(b);
    if(err)return json(res,400,{error:err});
    return json(res,200,await ai.produce(b));
  }
  if(method==='POST'&&pathname==='/api/checklist'){
    const b=await body(req);if(typeof b.text!=='string'||b.text.length>12000) return json(res,400,{error:'Provide text under 12000 characters.'});
    return json(res,200,checklist(b.text));
  }
  if(method==='POST'&&pathname==='/api/improve'){
    const b=await body(req);
    if(typeof b.text!=='string'||b.text.trim().length<5||b.text.length>12000)return json(res,400,{error:'Paste a draft of at least 5 characters (max 12000).'});
    return json(res,200,improve(b.text,b.language));
  }
  if(method==='GET'&&pathname==='/api/drafts')return json(res,200,db.mine(session));
  if(method==='POST'&&pathname==='/api/drafts'){
    const b=await body(req);
    if(typeof b.text!=='string'||b.text.trim().length<5||b.text.length>12000)return json(res,400,{error:'Please enter a valid draft (5-12000 characters).'});
    return json(res,201,db.put(session,b.text.trim(),String(b.title||'').slice(0,100)));
  }
  const draft=pathname.match(/^\/api\/drafts\/([0-9a-f-]{36})$/);
  if(draft&&method==='DELETE')return db.remove(session,draft[1])?json(res,200,{ok:true}):json(res,404,{error:'Draft not found.'});
  if(draft&&method==='PUT'){
    const b=await body(req);
    if(typeof b.text!=='string'||b.text.trim().length<5||b.text.length>12000)return json(res,400,{error:'Invalid draft text.'});
    const x=db.change(session,draft[1],{text:b.text.trim(),title:String(b.title||'Untitled apology').slice(0,100)});
    return x?json(res,200,x):json(res,404,{error:'Draft not found.'});
  }
  const remind=pathname.match(/^\/api\/drafts\/([0-9a-f-]{36})\/reminder$/);
  if(remind&&method==='POST'){
    const b=await body(req);
    if(typeof b.remindAt!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.remindAt)||!Number.isFinite(Date.parse(b.remindAt)))return json(res,400,{error:'Choose a valid reminder date.'});
    const x=db.change(session,remind[1],{remindAt:b.remindAt,remindNote:String(b.note||'Follow through on the promise.').slice(0,300)});
    return x?json(res,200,x):json(res,404,{error:'Draft not found.'});
  }
  if(remind&&method==='DELETE'){
    const x=db.change(session,remind[1],{remindAt:null,remindNote:null});
    return x?json(res,200,x):json(res,404,{error:'Draft not found.'});
  }
  if(method==='GET'&&pathname==='/api/reminders/due')return json(res,200,db.due(session));
  return json(res,404,{error:'Endpoint not found.'});
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png'};
function serve(req,res,url){
  let pathName=url.pathname==='/'?'/index.html':url.pathname;
  if(!/^\/(index\.html|app\.js|styles\.css|favicon\.svg)$/.test(pathName))return json(res,404,{error:'Not found.'});
  const target=path.join(ROOT,pathName);
  try{const data=fs.readFileSync(target);res.writeHead(200,{'Content-Type':types[path.extname(target)],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'"});res.end(data);}catch(e){json(res,404,{error:'File not found.'});}
}
const app=http.createServer(async(req,res)=>{
  const session=getSession(req,res);const url=new URL(req.url,'http://localhost');
  try{if(url.pathname.startsWith('/api/'))await api(req,res,url,session);else if(req.method==='GET')serve(req,res,url);else json(res,405,{error:'Method not allowed.'});}
  catch(e){json(res,e.status||500,{error:e.status?e.message:'Unexpected server error.'}); if(!e.status)console.error('Request failed:',e.message);}
});
if(require.main===module){const port=Number(process.env.PORT)||3000;app.listen(port,'127.0.0.1',()=>console.log(`Apology Generator ready: http://localhost:${port}`));}
module.exports={app};
