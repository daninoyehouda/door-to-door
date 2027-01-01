/* documents: one A4 page drawn on the phone, in the customer's language, saved as PDF */
const QW={he:{t:'הצעת מחיר',d:'תאריך',c:'לכבוד',w:'העבודה',p:'מחיר',dp:a=>`מחיר עם מקדמה של ${a} לשמירת התאריך`,was:a=>`במקום ${a}`,s:'אפשר גם כמנוי',f:a=>`ביקור ראשון: ${a}`,v:a=>`${a} לביקור`,m:a=>`${a} לחודש, לביקור הבא`,add:'תוספת לכלוך קשה'},fr:{t:'Devis',d:'Date',c:'Client',w:'Travail',p:'Prix',dp:a=>`Prix avec un acompte de ${a} pour réserver la date`,was:a=>`au lieu de ${a}`,s:'Aussi en abonnement',f:a=>`Première visite : ${a}`,v:a=>`${a} par visite`,m:a=>`${a} par mois, pour la visite suivante`,add:'Supplément forte saleté'},en:{t:'Quote',d:'Date',c:'For',w:'Work',p:'Price',dp:a=>`Price with a ${a} deposit to hold the date`,was:a=>`instead of ${a}`,s:'Also as a subscription',f:a=>`First visit: ${a}`,v:a=>`${a} a visit`,m:a=>`${a} a month, for the next visit`,add:'Heavy dirt'}};
/* x: {l, title, meta:[left,right], cl, who, blocks:[{h, lines}], rows:[{a,b,big,sub}], ok, foot} */
async function docCanvas(x){await Promise.all(['400','500','600'].flatMap(w=>[document.fonts.load(w+' 40px Plex','אב'),document.fonts.load(w+' 40px Plex','ab')])).catch(()=>{});
  const rtl=x.l=='he',doc=D.business[0].settings?.doc||{},W=1240,M=96,S=rtl?W-M:M,E=rtl?M:W-M,cv=document.createElement('canvas'),g=cv.getContext('2d'),ltr=t=>'\u2066'+t+'\u2069',mk=draw=>{let y=0;
    const T=(t,yy,f,col,end)=>{if(!draw)return;g.font=f;g.fillStyle=col;g.direction=rtl?'rtl':'ltr';g.textAlign=end?(rtl?'left':'right'):(rtl?'right':'left');g.fillText(t,end?E:S,yy)},wrap=(t,f,max)=>{g.font=f;const out=[];for(const p of String(t).split('\n')){let r='';for(const k of p.split(/\s+/)){const n=r?r+' '+k:k;if(g.measureText(n).width>max&&r){out.push(r);r=k}else r=n}if(r)out.push(r)}return out};
    if(draw){g.fillStyle='#fff';g.fillRect(0,0,W,cv.height);g.fillStyle='#0a3a42';g.fillRect(0,0,W,270)}
    T(x.title,132,'600 72px Plex','#fff');T(doc.name||D.business[0].name,206,'400 36px Plex','#cfe3e6');if(doc.phone)T(ltr(doc.phone),206,'400 36px Plex','#cfe3e6',1);
    y=350;x.meta.forEach((m,i)=>m&&T(m,y,'500 34px Plex','#5a6a6e',i));y+=96;T(x.cl,y,'400 30px Plex','#5a6a6e');y+=54;for(const r of wrap(x.who,'600 46px Plex',W-2*M)){T(r,y,'600 46px Plex','#182427');y+=58}
    for(const b of x.blocks){y+=36;T(b.h,y,'400 30px Plex','#5a6a6e');y+=54;for(const r of b.lines.flatMap(t=>wrap(t,'500 38px Plex',W-2*M))){T(r,y,'500 38px Plex','#182427');y+=56}}
    if(x.table){const cols=[0,.52,.66,.84],w=W-2*M,pos=i=>rtl?W-M-w*cols[i]:M+w*cols[i],cell=(t,i,yy,f,col)=>{if(!draw)return;g.font=f;g.fillStyle=col;g.direction=rtl?'rtl':'ltr';if(i==3){g.textAlign=rtl?'left':'right';g.fillText(t,E,yy)}else{g.textAlign=rtl?'right':'left';g.fillText(t,pos(i),yy)}};y+=36;x.table.head.forEach((t,i)=>cell(t,i,y,'400 28px Plex','#5a6a6e'));y+=18;for(const r of x.table.rows){if(draw){g.fillStyle='#e1e7e8';g.fillRect(M,y,w,2)}y+=50;const ls=wrap(r[0],'500 36px Plex',w*.5);ls.forEach((t,i)=>cell(t,0,y+i*44,'500 36px Plex','#182427'));cell(ltr(r[1]),1,y,'500 36px Plex','#182427');cell(ltr(r[2]),2,y,'500 36px Plex','#182427');cell(ltr(r[3]),3,y,'600 36px Plex','#182427');y+=(ls.length-1)*44+22}}
    y+=22;if(draw){g.fillStyle='#e1e7e8';g.fillRect(M,y,W-2*M,3)}y+=74;
    for(const r of x.rows){const f=(r.big?'600 48px':'500 40px')+' Plex',ls=wrap(r.a,r.big?'600 40px Plex':f,W-2*M-300);T(ltr(r.b),y,f,'#182427',1);for(const t of ls){T(t,y,r.big?'600 40px Plex':f,'#182427');y+=54}if(r.sub)for(const t of wrap(r.sub,'500 32px Plex',W-2*M)){T(t,y-6,'500 32px Plex',r.big?'#182427':'#5a6a6e');y+=46}y+=22}
    if(x.ok){T(x.ok,y,'600 40px Plex','#0c7a4b');y+=60}
    if(x.tail){y+=14;T(x.tail.h,y,'400 30px Plex','#5a6a6e');y+=54;for(const r of x.tail.lines.flatMap(t=>wrap(t,'500 36px Plex',W-2*M))){T(r,y,'500 36px Plex','#182427');y+=54}}
    if(draw&&x.foot)T(x.foot,cv.height-70,'400 28px Plex','#5a6a6e');return y};
  cv.width=W;const h=mk(false)+(x.foot?170:90);cv.height=Math.max(1754,h);mk(true);return cv}
const jpg=cv=>new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('The page could not be made')),'image/jpeg',.93));
async function toPdf(cv){const im=new Uint8Array(await(await jpg(cv)).arrayBuffer()),enc=new TextEncoder(),parts=[],off=[];let n=0;const add=p=>{const b=typeof p=='string'?enc.encode(p):p;parts.push(b);n+=b.length},obj=(i,s,st)=>{off[i]=n;add(`${i} 0 obj\n${s}\n`);if(st){add('stream\n');add(st);add('\nendstream\n')}add('endobj\n')},w=595,h=+(595*cv.height/cv.width).toFixed(2),c=enc.encode(`q ${w} 0 0 ${h} 0 0 cm /I Do Q`);
  add('%PDF-1.4\n%\u00e2\u00e3\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);obj(4,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${im.length}>>`,im);obj(5,`<</Length ${c.length}>>`,c);
  const x=n;add('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(off[i]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
/* preview, then the phone's share menu: WhatsApp, Mail, Files */
/* the PDF as a link, so the chat opens with any number, also one that is not in the phone's contacts */
async function pdfLink(pdf,name){if(!navigator.onLine)throw new Error('no internet');const id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join(''),path=`${B()}/${id}/${name}.pdf`,{error}=await sb.storage.from('docs').upload(path,pdf,{contentType:'application/pdf',cacheControl:'3600'});if(error)throw new Error(error.message);return sb.storage.from('docs').getPublicUrl(path).data.publicUrl}
const LINKS={he:{q:n=>`היי ${n}, הצעת המחיר שלך כאן:`,s:n=>`היי ${n}, סיכום התשלום כאן:`,a:'\n\nההצעה המלאה כאן:\n'},fr:{q:n=>`Bonjour ${n}, voici votre devis :`,s:n=>`Bonjour ${n}, voici le récapitulatif de votre paiement :`,a:'\n\nLe devis complet est ici :\n'},en:{q:n=>`Hi ${n}, here is your quote:`,s:n=>`Hi ${n}, here is your payment summary:`,a:'\n\nThe full quote is here:\n'}};
async function showPdf({spec,title,file,c,tpl,ref,back,again,name='quote',msg,warn,edit}){open(`<div class="in">${head(title)}<p class="dim">Making the PDF…</p></div>`);let cv,pdf;try{cv=await docCanvas(spec);pdf=await toPdf(cv)}catch(e){shut();return toast('Not made: '+e.message)}
  const f=new File([pdf],file.replace(/[\\/:*?"<>|]/g,' ')+'.pdf',{type:'application/pdf'}),u=URL.createObjectURL(pdf),p=URL.createObjectURL(await jpg(cv));
  open(`<div class="in">${head(title)}${warn?`<p class="s" role="alert"><b>${esc(warn)}</b></p>`:''}${again?langBar(c,again):''}<img src="${p}" alt="${esc(title)} for ${esc(sn(c))}" style="width:100%;border-radius:18px;border:1px solid var(--line)">${edit?'<button class="btn" id="d-e">Change this quote</button>':''}${c.phone?`<label>Message, you can change it<textarea id="d-m" dir="auto" rows="5">${esc(msg.text)}</textarea></label><p class="dim s">The link to the PDF is added at the end.</p>`+'<a class="btn p" id="d-w" aria-disabled="true" target="_blank" rel="noopener">Preparing WhatsApp…</a><p class="dim s" id="d-wt">Opens the chat with this number, also if it is not in your contacts. The client gets a link to the PDF.</p>':'<p class="s">Add a phone number to send it on WhatsApp.</p>'}<button class="btn ${c.phone?'':'p'}" id="d-s">Share another way</button><p class="dim s">Mail, or the PDF file itself to a saved contact.${c.email?` Email: ${esc(c.email)}`:''}</p><a class="btn" href="${u}" download="${esc(f.name)}">Save the PDF</a><button class="btn" id="d-b">${back.t}</button></div>`);
  if(edit)$('#d-e').onclick=edit;if(c.phone){const a=$('#d-w'),ta=$('#d-m');let url='';const put=()=>{if(url)a.href=waLink(c,ta.value.trim()+msg.tail+url)};grow(ta);ta.oninput=()=>{grow(ta);put()};a.onclick=e=>{if(!a.href)return e.preventDefault();noteSent(c.id,tpl,ref);setTimeout(()=>{if(askDoor)shut();toast('WhatsApp opened')},400)};pdfLink(pdf,name).then(u=>{url=u;put();a.textContent='Send on WhatsApp';a.removeAttribute('aria-disabled')},e=>{a.textContent='WhatsApp link not ready';$('#d-wt').textContent=`The link could not be made: ${e.message}. Close and try again, or use "Share another way".`})}
  $('#d-b').onclick=back.f;$('#d-s').onclick=async()=>{if(await shareFiles([f])){noteSent(c.id,tpl,ref);toast('Shared')}}}
const sumSpec=(i,text,j,c)=>{const l=lng(c),w=W_[l],paid=+j.paid||0,left=i.total-paid;return{l,title:w.t,meta:[`${w.n} \u2066${i.number}\u2069`,`${w.d} \u2066${at(i.issued_at||new Date()).toLocaleDateString('en-GB')}\u2069`],cl:w.c,who:sn(c),blocks:[{h:w.w,lines:text.split('\n')}],rows:[{a:w.s,b:money(i.total,i.currency)},{a:w.p,b:money(paid,i.currency)},...(left>0?[{a:w.l,b:money(left,i.currency),big:1}]:[])],ok:left>0?'':w.ok,foot:w.x}};
const showDoc=(i,t,j,c)=>showPdf({spec:sumSpec(i,t,j,c),title:'Payment summary '+i.number,file:i.number,c,tpl:'Payment summary',ref:i.number,name:'summary',msg:{text:LINKS[lng(c)].s(first(c.name)),tail:'\n'},back:{t:'Back to the job',f:()=>jobSheet(j.id)}});
async function quoteDoc(id,lines,text){const q=D.quote.find(x=>x.id==id),c=cu(q.customer_id),l=lng(c),w=QW[l],k=q.currency;if(!lines){const{data,error}=await sb.from('quote_line').select('*').eq('quote_id',id);if(error)return toast('Opening an older quote needs internet');lines=data||[]}
  const dep=q.deposit_price??q.door_price,door=q.door_price??dep,cut=+q.discount||0,gap=door-dep,care=q.care,ch=chain(q),pl=D.plan.filter(p=>p.quote_id==id),x={lines:lines.map(i=>({s:D.service.find(s=>s.id==i.service_id),desc:i.description,n:+i.quantity,unit:+i.unit_price,hard:!!i.difficulty})),full:dep+cut,dep,door,deposit:gap?cfg().deposit?.[k]||0:0,cut,bld:q.in_building,care,bdep:+q.basic_price||0,bdoor:(+q.basic_price||0)+gap,k,own:q.form?.price!=null},b=bill(x,l),{w:z,m}=b,
  CD={he:{h:'כלול במחיר',x:'לא כלול במחיר',s:'ניקוי בקיטור',o:'טיפול נגד ריחות',f:' (לריפוד)'},fr:{h:'Compris dans le prix',x:'Non compris',s:'Nettoyage vapeur',o:'Traitement anti-odeurs',f:' (tissus)'},en:{h:'Included in the price',x:'Not included',s:'Steam cleaning',o:'Anti-odour treatment',f:' (fabrics)'}}[l],mix=x.lines.some(i=>i.s&&!FAB.includes(i.s.category))?CD.f:'',extra=q.form?.text||'';
  const rows=[...(b.showSum&&b.items.length?[{a:z.sub,b:m(b.sum)}]:[]),...(b.differs?[{a:b.adj,b:m(x.full)}]:[]),...(cut?[{a:b.cutName,b:'−'+m(cut)}]:[]),...(b.two?[{a:z.dep,b:m(dep),big:1,sub:z.pay(m(x.deposit),m(b.left))},{a:z.no,b:m(door),sub:z.all}]:[{a:z.price,b:m(dep),big:1}]),...(care=='both'&&q.basic_price?[{a:z.bas,b:m(x.bdep),sub:b.two?z.bp(m(Math.max(0,x.bdep-x.deposit)),m(x.bdoor)):''}]:[])];
  showPdf({spec:{l,title:w.t,meta:[`${w.d} \u2066${at(q.sent_at||q.created_at).toLocaleDateString('en-GB')}\u2069`,ch.length>1?(q.version>1?z.rep(q.version):z.ver(1)):''],cl:w.c,who:sn(c),table:b.items.length?{head:z.head,rows:b.items.map(i=>[i.name,i.qty,i.unit,i.total])}:null,blocks:[...(!b.items.length||extra?[{h:w.w,lines:[extra||q.summary||'']}]:[]),...(care?[{h:care=='basic'?CD.x:CD.h,lines:[CD.s+mix+', '+CD.o+mix]}]:[])],rows,tail:pl.length?{h:w.s,lines:[w.f(m(pl[0].first_price??pl[0].price)),...pl.map(p=>`${ev(p.every_months,l)}: ${p.pay_by=='month'?w.m(m(p.monthly_price)):w.v(m(p.price))}`)]}:null},title:`Quote for ${sn(c)}${ch.length>1?`, version ${q.version||1}`:''}`,file:`${w.t} ${sn(c)}${ch.length>1?` v${q.version||1}`:''}`,c,tpl:'quote',ref:`PDF${ch.length>1?' v'+(q.version||1):''}, ${m(dep)}`,warn:ch[0].id!=q.id?`This is an old version. The latest is version ${ch[0].version}.`:'',edit:ch[0].id==q.id?()=>editQuote(q.id):null,again:()=>quoteDoc(id,lines,text&&(()=>text(true))),msg:text?{text:text(),tail:LINKS[l].a}:{text:LINKS[l].q(first(c.name)),tail:'\n'},back:{t:'Open the customer',f:()=>custSheet(c.id)}})}
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(d?.qpdf)quoteDoc(d.qpdf);if(d?.qnew!=null)quoteNew(d.qnew||null)});

/* quote first, the contact is saved with it */
function quoteNew(did){const d=did&&D.door_now.find(x=>x.id==did),p=d&&P(d.property_id),c={id:uid(),business_id:B(),name:'',phone:null,email:null,language:'he',source:d?'door':'other',note:null,door_id:d?.id||null,city_id:p?.city_id||null,address:p?.address||null,_new:1};D.customer.push(c);quoteSheet(c.id)}
dlg.addEventListener('close',()=>{if(D?.customer?.some(c=>c._new))D.customer=D.customer.filter(c=>!c._new)});
const whoBox=c=>c._new?`<h2>Who is it for?</h2><div class="two"><label>Name<input id="nc-name" dir="auto" autocomplete="off"></label><label>Phone<input id="nc-phone" type="tel" autocomplete="off"></label><label>Email<input id="nc-email" type="email" autocomplete="off" placeholder="If they want it"></label></div>`:'';
const whoIn=(c,i,v)=>{if(!c._new)return;if(i=='nc-name')c.name=v.trim();if(i=='nc-phone')c.phone=intl(v);if(i=='nc-email')c.email=v.trim()||null};
function keepNew(){const c=cu(qd.c);if(!c._new)return true;if(!c.name){$('#nc-name').focus();toast('Write their name');return false}if(!c.phone&&!c.email&&!keepNew.ok){keepNew.ok=1;$('#nc-phone').focus();toast('No phone or email. Tap again to save anyway');return false}
  const dup=c.phone&&D.customer.find(x=>x.phone==c.phone&&x.id!=c.id);if(dup&&keepNew.dup!=c.phone){keepNew.dup=c.phone;toast(`${sn(dup)} already has this number. Tap again to add anyway`);return false}
  keepNew.ok=0;delete c._new;const{...row}=c;save('customer',row,'add');const d=c.door_id&&D.door_now.find(x=>x.id==c.door_id);if(d&&(!res(d)||res(d)=='no_answer'))mark(d,'follow_up');toGoogle(c);return true}

/* Google Contacts, through a small script in the owner's own Google account */
const gc=()=>D.business[0].settings?.gc||{},gName=c=>{const d=D.door_now.find(x=>x.id==c.door_id),t=d&&P(d.property_id).kind=='tower';return /\d/.test(c.name)||!t?c.name:`${c.name} דירה ${d.label}`};
async function toGoogle(c){const g=gc();if(!g.url||!c.phone||c._new)return false;c.google_synced_at=null;try{const r=await(await fetch(g.url,{method:'POST',body:JSON.stringify({key:g.key,id:c.google_id||'',name:gName(c),phone:c.phone,email:c.email||'',address:where(c),note:c.note||''})})).json();if(!r.ok)throw new Error(r.error);c.google_id=r.id;c.google_synced_at=new Date().toISOString();save('customer',{id:c.id,google_id:c.google_id,google_synced_at:c.google_synced_at},'update');LS.set('d2d-g-why','');return true}catch(e){toGoogle.why=gSay(e.message);LS.set('d2d-g-why',toGoogle.why);if(!dlg.open)draw();return false}}
/* the reason in plain words, with the fix */
const gSay=m=>/People is not defined/i.test(m)?'The People API is missing in your script. Open the script, next to Services tap +, choose People API, Add. Then Deploy, Manage deployments, the pencil, Version: New version, Deploy.':/permission|authoriz|scope|403/i.test(m)?'Google did not give the script permission for contacts. Open the script, choose the function "test", press Run and allow access. Then Deploy, Manage deployments, the pencil, New version, Deploy. ('+m+')':m
/* the rest, one by one: new customers always, everybody once the owner asked for it. It goes on where it stopped */
let gBusy=false,gBad=new Set(),gWhy='';const gList=()=>{const g=gc();return D.customer.filter(c=>!c.google_synced_at&&!c.archived_at&&!c._new&&c.phone&&(g.all||c.created_at&&at(c.created_at)>=at(g.since)))},gAll=()=>D.customer.filter(c=>!c.archived_at&&!c._new&&c.phone);
const gShow=()=>{const e=$('#g-n');if(!e)return;const a=gAll(),n=a.filter(c=>c.google_synced_at).length;e.innerHTML=`<b>${n} of ${a.length}</b> customers with a phone number are in Google Contacts.${gBusy&&gc().all?' Sending, keep the app open…':''}${gBad.size&&!gBusy?` ${gBad.size} did not work: ${esc(gWhy)}`:''}`;const b=$('#g-all');b.hidden=n==a.length;b.disabled=gBusy;b.textContent=gBusy?'Sending…':`Send the other ${a.length-n} to Google`};
async function googleRest(){const g=gc();if(gBusy||!g.url||!navigator.onLine||!gList().length)return;gBusy=true;let miss=0;try{for(;;){const c=gList().find(c=>!gBad.has(c.id));if(!c||!navigator.onLine)break;gShow();if(await toGoogle(c))miss=0;else{gWhy=toGoogle.why||'no answer';if(/quota|rate|too many/i.test(gWhy)&&miss<5){miss++;await new Promise(r=>setTimeout(r,googleRest.wait));continue}gBad.add(c.id);if(++miss>=3)break}}}finally{gBusy=false;gShow();if(!Q.length&&!dlg.open)load()}}
googleRest.wait=30000;
setInterval(()=>{if(D&&user)googleRest()},60000);
const gScript=k=>`// Door to door: saves customers in your Google Contacts, and a daily copy in your Google Drive
const KEY = '${k}';
function doPost(e) {
  try {
    const c = JSON.parse(e.postData.contents);
    if (c.key !== KEY) return out({ ok: false, error: 'Wrong key' });
    if (c.backup) return out(backup(c.backup, c.data));
    const FIELDS = 'metadata,names,phoneNumbers,emailAddresses';
    const tail = n => String(n || '').replace(/\\D/g, '').slice(-9);
    const last = tail(c.phone);
    let old = null;
    if (c.id) { try { old = People.People.get(c.id, { personFields: FIELDS }); } catch (x) {} }
    if (!old) {
      People.People.searchContacts({ query: '', readMask: 'phoneNumbers' });
      Utilities.sleep(1500);
      for (const q of [c.phone, '0' + last, last]) {
        const found = People.People.searchContacts({ query: q, readMask: 'metadata,phoneNumbers', pageSize: 10 }).results || [];
        const hit = found.map(r => r.person).find(p => (p.phoneNumbers || []).some(n => tail(n.value) === last));
        if (hit) { old = People.People.get(hit.resourceName, { personFields: FIELDS }); break; }
      }
    }
    if (old) {
      // keep every number and email already there, only add what is missing
      const phones = old.phoneNumbers || [], mails = old.emailAddresses || [];
      if (!phones.some(n => tail(n.value) === last)) phones.push({ value: c.phone, type: 'mobile' });
      if (c.email && !mails.some(m => m.value.toLowerCase() === c.email.toLowerCase())) mails.push({ value: c.email });
      const r = People.People.updateContact({ etag: old.etag, names: [{ givenName: c.name }], phoneNumbers: phones, emailAddresses: mails },
        old.resourceName, { updatePersonFields: 'names,phoneNumbers,emailAddresses' });
      return out({ ok: true, id: r.resourceName });
    }
    const person = { names: [{ givenName: c.name }], phoneNumbers: [{ value: c.phone, type: 'mobile' }] };
    if (c.email) person.emailAddresses = [{ value: c.email }];
    if (c.address) person.addresses = [{ streetAddress: c.address }];
    if (c.note) person.biographies = [{ value: c.note }];
    return out({ ok: true, id: People.People.createContact(person).resourceName });
  } catch (x) { return out({ ok: false, error: String(x.message || x) }); }
}
function backup(name, data) {
  const FOLDER = 'Door to door backups', it = DriveApp.getFoldersByName(FOLDER);
  const dir = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
  const old = dir.getFilesByName(name + '.json');
  const file = dir.createFile(name + '.json', data, 'application/json');
  while (old.hasNext()) { const f = old.next(); if (f.getId() !== file.getId()) f.setTrashed(true); }
  const all = [], fs = dir.getFiles();
  while (fs.hasNext()) { const f = fs.next(); if (/^\\d{4}-\\d\\d-\\d\\d\\.json$/.test(f.getName())) all.push(f); }
  all.sort((a, b) => a.getName() < b.getName() ? 1 : -1).slice(30).forEach(f => f.setTrashed(true));
  return { ok: true };
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function test() { DriveApp.getRootFolder(); People.People.searchContacts({ query: 'a', readMask: 'names' }); }
`;
function googleSheet(){const g=gc(),key=g.key||[...crypto.getRandomValues(new Uint8Array(18))].map(x=>x.toString(16).padStart(2,'0')).join('');open(`<form id="fgc">${head('Google Contacts')}${g.url?`<p>Connected. New customers, and changes to a name, phone or email, go to Google by themselves.</p><p id="g-n" aria-live="polite"></p><button type="button" class="btn p" id="g-all"></button><p class="dim s">Someone already in Google with the same number is updated, not added twice. Their name in Google becomes the name in the app. Other numbers and emails stay.</p>`:''}<${g.url?'details':'div'} class="gsetup">${g.url?'<summary>Change the connection</summary>':''}<p>${g.url?'Only needed if you make a new script.':'Do this once, on a computer. New customers then go to your Google Contacts by themselves, and a backup goes to your Google Drive every day.'}</p><button type="button" class="btn" id="g-copy">1. Copy the script</button><p class="dim s">2. Open script.google.com, start a new project and paste it over everything.<br>3. Next to Services tap +, choose People API, Add.<br>4. Choose the function "test", press Run, and allow access.<br>5. Deploy, New deployment, Web app. Execute as: Me. Who has access: Anyone. Then copy the web app URL.</p><label>6. Paste the URL here<input id="g-url" type="url" required value="${esc(g.url)}" placeholder="https://script.google.com/macros/s/…/exec"></label><p class="dim s">The script holds a secret key. Do not share it.</p><button class="btn ${g.url?'':'p'}" id="g-save">Save and test</button></${g.url?'details':'div'}></form>`);
  if(g.url){gShow();$('#g-all').onclick=()=>{gBad.clear();keep({all:true});googleRest();gShow()}}
  const keep=o=>{const s=structuredClone(D.business[0].settings||{});s.gc={...s.gc,...o};D.business[0].settings=s;save('business',{id:B(),settings:s},'update')};
  $('#g-copy').onclick=()=>{if(!gc().key)keep({key});copy(gScript(key))};
  $('#fgc').onsubmit=async e=>{e.preventDefault();const u=$('#g-url').value.trim(),b=$('#g-save');if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u))return toast('The URL must start with https://script.google.com and end with /exec');b.disabled=true;b.textContent='Testing…';let why='';try{const r=await(await fetch(u,{method:'POST',body:JSON.stringify({key:key+'x'})})).json();if(r.error!='Wrong key')why=r.error||'unexpected answer'}catch{why='no answer. Check that access is set to Anyone'}
    if(why){b.disabled=false;b.textContent='Save and test';return toast('Not connected: '+why)}keep({key,url:u,since:g.since||new Date().toISOString()});shut();toast('Connected')}}

/* what the evening WhatsApp reading did */
const autoCard=()=>{const l=D.auto_change.filter(a=>!a.seen_at),ch=l.filter(a=>a.kind=='change'),qs=l.filter(a=>a.kind=='question'),row=a=>`<div class="li"><button class="g" ${a.customer_id?`data-c="${a.customer_id}"`:''} style="text-align:start">${a.customer_id?`<b dir="auto">${esc(sn(cu(a.customer_id)))}</b><br>`:''}<span class="s" dir="auto">${esc(veil(a.what))}</span></button><button class="btn ico" data-seen="${a.id}" aria-label="Done">${ic('ok')}</button></div>`;return l.length?`${qs.length?`<div class="box"><div class="row"><b class="g">Your answer is needed</b><span class="dim s">${qs.length}</span></div>${qs.map(row).join('')}</div>`:''}${ch.length?`<div class="box"><div class="row"><b class="g">Updated from WhatsApp</b><button class="btn" data-seen="all">Got it</button></div>${ch.map(row).join('')}</div>`:''}`:''};
document.addEventListener('click',e=>{const s=e.target.closest('[data-seen]')?.dataset.seen;if(!s)return;const t=new Date().toISOString();D.auto_change.filter(a=>!a.seen_at&&(s=='all'?a.kind=='change':a.id==s)).forEach(a=>{a.seen_at=t;save('auto_change',{id:a.id,seen_at:t},'update')});draw()});

document.addEventListener('click',async e=>{const b=e.target.closest('[data-g1]');if(!b)return;const c=cu(b.dataset.g1);b.disabled=true;b.textContent='Sending…';const ok=await toGoogle(c);b.disabled=false;b.textContent=ok?'Update in Google Contacts':'Send to Google Contacts';toast(ok?'In Google Contacts':'Not sent: '+(toGoogle.why||'no answer'))});
