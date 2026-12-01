'use strict';
const $=id=>document.getElementById(id);
const STATE={drafts:[],selected:-1,saved:[],situations:[]};
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3700);}
async function request(url,options={}){
  const res=await fetch(url,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
  const data=await res.json(); if(!res.ok)throw Error(data.error||'Request failed'); return data;
}
const post=(url,b)=>request(url,{method:'POST',body:JSON.stringify(b)});
function editorText(){return $('draftEditor').value.trim();}
function sourceNote(mode){return mode==='optional-ai-provider'?'External AI provider':'Free offline templates';}
const VARIANTS=['Direct and accountable','Empathetic and reflective','Repair and next steps'];
function renderDrafts(list){
  STATE.drafts=list;STATE.selected=0;const parent=$('draftOptions');parent.replaceChildren();
  list.forEach((text,i)=>{
    const card=document.createElement('article');card.className='draft-card'+(i===0?' selected':'');
    const head=document.createElement('div');head.className='draft-header';
    const title=document.createElement('h4');title.textContent=`Option ${i+1} · ${VARIANTS[i]}`;
    const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent=i===0?'Selected':'Choose this';
    btn.addEventListener('click',()=>{STATE.selected=i;$('draftEditor').value=text;document.querySelectorAll('.draft-card').forEach((x,j)=>{x.classList.toggle('selected',j===i);x.querySelector('button').textContent=j===i?'Selected':'Choose this';}); toast(`Draft ${i+1} selected for editing.`);});
    head.append(title,btn);const p=document.createElement('p');p.textContent=text;card.append(head,p);parent.append(card);
  });
  $('draftEditor').value=list[0];$('draftEditor').dir=$('language').value==='ur'?'rtl':'auto';
}
async function generate(ev){ev.preventDefault();const b={incident:$('incident').value,recipientName:$('recipientName').value,impact:$('impact').value,relationship:$('relationship').value,format:$('format').value,tone:$('tone').value,length:$('length').value,language:$('language').value};const btn=$('generateBtn');btn.disabled=true;btn.textContent='Generating...';try{const r=await post('/api/generate',b);renderDrafts(r.drafts);$('draftSource').textContent=sourceNote(r.mode);if(r.warning)toast(r.warning);else toast('Three different drafts generated.');document.querySelector('#results').scrollIntoView({behavior:'smooth',block:'start'});}catch(e){toast(e.message);}finally{btn.disabled=false;btn.textContent='Generate 3 apology drafts →';}}
function renderChecklist(r){$('score').textContent=`${r.score}/${r.total}`;const p=$('checkItems');p.replaceChildren();r.items.forEach(item=>{const row=document.createElement('div');row.className='check-item'+(item.present?'':' miss');const flag=document.createElement('span');flag.className='flag';flag.textContent=item.present?'✓':'!';const content=document.createElement('div');const name=document.createElement('strong');name.textContent=item.key.charAt(0).toUpperCase()+item.key.slice(1);const detail=document.createElement('p');detail.textContent=item.present?'Potentially addressed in your wording.':item.tip;content.append(name,detail);row.append(flag,content);p.append(row);});}
async function check(){const txt=editorText();if(!txt)return toast('Write or choose a draft first.');try{renderChecklist(await post('/api/checklist',{text:txt}));}catch(e){toast(e.message);}}
async function improve(){const txt=editorText();if(!txt)return toast('Write or choose a draft first.');try{const result=await post('/api/improve',{text:txt,language:$('language').value,tone:$('tone').value});$('improvedText').value=result.text;$('improvement').hidden=false;toast(`Suggested improvements ready (${result.added.length} missing elements).`);}catch(e){toast(e.message);}}
async function copy(){const txt=editorText();if(!txt)return toast('No apology text to copy.');try{await navigator.clipboard.writeText(txt);toast('Current edited draft copied.');}catch{const el=$('draftEditor');el.focus();el.select();document.execCommand('copy');toast('Text copied.');}}
function exportPdf(){const txt=editorText();if(!txt)return toast('Enter an apology before exporting.');$('printBody').textContent=txt;$('printBody').dir=$('language').value==='ur'?'rtl':'auto';window.print();}
async function save(){const txt=editorText();if(!txt)return toast('Write a draft before saving.');const title=(txt.split('\n').find(Boolean)||'My apology').slice(0,55);try{await post('/api/drafts',{text:txt,title});toast('Draft saved in this browser session.');await loadSaved();}catch(e){toast(e.message);}}
function actionButton(text,fn,cls='secondary'){const b=document.createElement('button');b.textContent=text;b.className=cls;b.type='button';b.addEventListener('click',fn);return b;}
function renderSaved(list){const p=$('savedList');p.replaceChildren();if(!list.length){const text=document.createElement('p');text.className='empty-small';text.textContent='No saved drafts yet. Save your first apology above.';p.append(text);return;}
  list.forEach(d=>{
    const card=document.createElement('article');card.className='saved-card';const title=document.createElement('h4');title.textContent=d.title;const date=document.createElement('div');date.className='date';date.textContent=`Saved ${new Date(d.createdAt).toLocaleDateString()}`;
    const sample=document.createElement('p');sample.textContent=d.text;const actions=document.createElement('div');actions.className='actions';
    actions.append(actionButton('Open',()=>{$('draftEditor').value=d.text;location.hash='editor';toast('Draft loaded for editing.');}),actionButton('Delete',async()=>{if(!confirm('Delete this saved draft?'))return;try{await request('/api/drafts/'+d.id,{method:'DELETE'});await loadSaved();toast('Draft deleted.');}catch(e){toast(e.message);}},'outline'));
    const form=document.createElement('div');form.className='reminder-inputs';const input=document.createElement('input');input.type='date';input.value=d.remindAt||'';input.setAttribute('aria-label','Reminder date');const note=document.createElement('input');note.type='text';note.value=d.remindNote||'';note.placeholder='Reminder action';note.maxLength=300;note.setAttribute('aria-label','Reminder note');
    form.append(input,note,actionButton('Save reminder',async()=>{if(!input.value)return toast('Choose a reminder date.');try{await post(`/api/drafts/${d.id}/reminder`,{remindAt:input.value,note:note.value});await loadSaved();toast('In-app reminder saved.');}catch(e){toast(e.message);}}));
    if(d.remindAt)form.append(actionButton('Remove reminder',async()=>{try{await request(`/api/drafts/${d.id}/reminder`,{method:'DELETE'});await loadSaved();toast('Reminder removed.');}catch(e){toast(e.message);}},'outline'));
    card.append(title,date,sample,actions,form);p.append(card);
  });
}
async function loadSaved(){try{STATE.saved=await request('/api/drafts');renderSaved(STATE.saved);const due=await request('/api/reminders/due');if(due.length)$('savedList').setAttribute('aria-label',`${due.length} reminder(s) due`);}catch(e){toast(e.message);}}
async function boot(){
 $('apologyForm').addEventListener('submit',generate);$('checkBtn').addEventListener('click',check);$('improveBtn').addEventListener('click',improve);
 $('copyBtn').addEventListener('click',copy);$('exportBtn').addEventListener('click',exportPdf);$('saveBtn').addEventListener('click',save);$('refreshBtn').addEventListener('click',loadSaved);
 $('useImprovement').addEventListener('click',()=>{$('draftEditor').value=$('improvedText').value;$('improvement').hidden=true;toast('Revised text moved into editor.');});
 $('situationPreset').addEventListener('change',()=>{const p=STATE.situations.find(x=>x.id===$('situationPreset').value);if(p){$('incident').value=p.incident;$('impact').value=p.impact;}});
 try{const health=await request('/api/health');$('modeBadge').textContent=health.mode==='optional-ai-provider'?'Optional AI enabled':'Offline-ready demo';STATE.situations=await request('/api/situations');for(const s of STATE.situations){const op=document.createElement('option');op.value=s.id;op.textContent=s.label;$('situationPreset').append(op);}await loadSaved();}catch(e){toast('Cannot connect to the backend. '+e.message);}
}
boot();
