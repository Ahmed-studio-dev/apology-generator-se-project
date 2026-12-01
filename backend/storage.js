'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const file=path.join(__dirname,'..','data','drafts.json');
function read() { try { return JSON.parse(fs.readFileSync(file,'utf8')); } catch(e) { if(e.code==='ENOENT') return {}; throw e; } }
function write(store) { fs.mkdirSync(path.dirname(file),{recursive:true}); const tmp=file+'.'+process.pid+'.tmp'; fs.writeFileSync(tmp,JSON.stringify(store,null,2),{mode:0o600}); fs.renameSync(tmp,file); }
function mine(session) { return (read()[session]||[]).map(x=>({...x})); }
function put(session,text,title) { const all=read(); all[session]||=[]; const d={id:crypto.randomUUID(),text,title:title||'Untitled apology',createdAt:new Date().toISOString(),remindAt:null,remindNote:null}; all[session].unshift(d); write(all); return d; }
function change(session,id,updates) {const all=read(); const d=(all[session]||[]).find(x=>x.id===id); if(!d) return null; Object.assign(d,updates); write(all); return d;}
function remove(session,id) { const all=read(); const prev=(all[session]||[]).length; all[session]=(all[session]||[]).filter(x=>x.id!==id); if(all[session].length===prev) return false; write(all); return true; }
function due(session) { return mine(session).filter(d=>d.remindAt && Date.parse(d.remindAt)<=Date.now()); }
module.exports={mine,put,change,remove,due};
