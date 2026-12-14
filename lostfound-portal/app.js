const CATS=["ID Card","Wallet","Keys","Mobile Phone","Laptop / Electronics","Books / Notes","Bag","Clothing","Accessories","Other"];
const ICON={"ID Card":"🪪","Wallet":"👛","Keys":"🔑","Mobile Phone":"📱","Laptop / Electronics":"💻","Books / Notes":"📚","Bag":"🎒","Clothing":"🧥","Accessories":"⌚","Other":"📦"};
const LOCS=["Main Library","Cafeteria","Engineering Block","Science Block","Sports Ground","Hostel Area","Auditorium","Parking Lot","Admin Building"];
const day=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const it=(id,type,title,cat,desc,loc,ago,by,details,x)=>({id,type,title,cat,desc,loc,date:day(ago),details,by,status:'approved',verified:false,recovered:false,img:null,flags:0,...x});
const seed=()=>({meId:null,
users:[{id:'u1',name:'Aisha Khan',sid:'STU1001',email:'aisha@college.edu',pw:'demo123',role:'student',phone:'',blocked:false},
{id:'u2',name:'Rahul Mehta',sid:'STU1002',email:'rahul@college.edu',pw:'demo123',role:'student',phone:'',blocked:false},
{id:'u3',name:'Campus Admin',sid:'ADM001',email:'admin@college.edu',pw:'demo123',role:'admin',phone:'',blocked:false}],
items:[it('i1','lost','Student ID card, blue lanyard','ID Card','Lost near the reading hall. Blue lanyard attached.','Main Library',2,'u1','Name on card starts with A.'),
it('i2','found','ID card found with blue lanyard','ID Card','Found on a table on the second floor.','Main Library',1,'u2','Card shows a photo and a department stamp.',{verified:true}),
it('i3','lost','Brown leather wallet','Wallet','Left on a cafeteria table around lunch.','Cafeteria',3,'u1','Initials embossed inside.'),
it('i4','found','Keychain with three keys and a red tag','Keys','Handed in after football practice.','Sports Ground',2,'u2','Red tag reads 12B.',{verified:true}),
it('i5','lost','Black Samsung phone, cracked case','Mobile Phone','Dropped after the afternoon lab session.','Engineering Block',4,'u2','Lock screen shows a mountain.'),
it('i6','found','Dell laptop charger','Laptop / Electronics','Found plugged in at a lab desk.','Engineering Block',1,'u1','Label scratched at the end.',{status:'pending'}),
it('i7','found','Grey backpack','Bag','Left on an auditorium seat.','Auditorium',5,'u2','Blue zip pull.',{verified:true,recovered:true}),
it('i8','lost','Physics notes notebook','Books / Notes','Green cover, name on first page.','Science Block',6,'u1','Formula sheet taped inside.')],
claims:[{id:'c1',item:'i2',by:'u1',proof:'The card has my photo and a small cat sticker on the lanyard clip.',status:'pending',at:Date.now()-36e5}],
notifs:[{id:'n1',to:'u1',title:'Possible match found',msg:'"ID card found with blue lanyard" may match your lost ID card.',type:'match',read:false,at:Date.now()-72e5}]});
let S;try{S=JSON.parse(localStorage.getItem('lfp1'))}catch(e){}S=S||seed();
let uid=1,TAB='overview',F={q:'',type:'',cat:'',loc:'',days:'',ver:'',rec:''};
const $=s=>document.querySelector(s),save=()=>{try{localStorage.setItem('lfp1',JSON.stringify(S))}catch(e){}};
const nid=()=>'x'+Date.now().toString(36)+uid++,U=id=>S.users.find(u=>u.id==id),I=id=>S.items.find(i=>i.id==id),me=()=>U(S.meId),admins=()=>S.users.filter(u=>u.role=='admin');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const go=h=>location.hash==h?render():location.hash=h;
const note=(to,title,msg,type)=>S.notifs.unshift({id:nid(),to,title,msg,type,read:false,at:Date.now()});
const pub=u=>{if(!u)return'Unknown';const[a,b]=u.name.split(' ');return b?a+' '+b[0]+'.':a},mask=s=>s.slice(0,3)+'••••'+s.slice(-2);
const badge=(t,c)=>`<span class="bd b-${c}">${t}</span>`,cc={approved:'g',rejected:'r',pending:'y',closed:'m'};
const badges=i=>badge(i.type=='lost'?'Lost':'Found',i.type=='lost'?'r':'g')+(i.status=='pending'?badge('Pending Review','y'):i.status=='rejected'?badge('Rejected','r'):'')+(i.verified?badge('Verified','b'):'')+(!i.recovered&&S.claims.some(c=>c.item==i.id&&c.status=='approved')?badge('Claimed','o'):'')+(i.recovered?badge('Recovered','m'):'');
const empty=(t,m,a='')=>`<div class="card c"><h2>${t}</h2><p class="mu">${m}</p>${a}</div>`;
const lnk=(h,t,c='')=>`<a class="btn ${c}" href="${h}">${t}</a>`,btn=(a,id,t,c='ghost')=>`<button class="btn sm ${c}" data-a="${a}" data-id="${id}">${t}</button>`;
const stat=(n,l)=>`<div class="card stat"><b>${n}</b><span class="mu">${l}</span></div>`;
const authPrompt=()=>empty('Log in to continue','You need an account to do this.',lnk('#/login','Log in')+' '+lnk('#/register','Create account','ghost'));
const bad=(f,t)=>{const e=f.querySelector('.err');e.textContent=t;e.hidden=false};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),3200)}
function ask(msg,ok){const d=$('#dlg');d.querySelector('p').textContent=msg;d.returnValue='';d.onclose=()=>{if(d.returnValue=='ok')ok()};d.showModal()}
function shrink(file,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,480/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.7))};im.onerror=()=>cb(null);im.src=r.result};r.readAsDataURL(file)}
const STOP=/^(the|and|with|near|lost|found|was|for|from|left|after)$/,words=s=>new Set((s.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>!STOP.test(w)));
function matches(i){const w=words(i.title+' '+i.desc);return S.items.filter(o=>o.id!=i.id&&o.type!=i.type&&o.status=='approved'&&!o.recovered).map(o=>{let s=(o.cat==i.cat)*3+(o.loc==i.loc)*2+(Math.abs(new Date(o.date)-new Date(i.date))<6048e5);words(o.title+' '+o.desc).forEach(x=>{if(w.has(x))s++});return{o,s}}).filter(m=>m.s>=5).sort((a,b)=>b.s-a.s).slice(0,3).map(m=>m.o)}
const card=i=>`<a class="card item" href="#/item/${i.id}"><div class="ph">${i.img?`<img src="${i.img}" alt="">`:ICON[i.cat]}</div><div class="bdy">${badges(i)}<h3>${esc(i.title)}</h3><span class="small mu">${esc(i.loc)}, ${i.date}</span></div></a>`;

function home(){const a=S.items.filter(i=>i.status=='approved'),n=f=>a.filter(f).length;
return `<section class="hero"><h1>Lost something on campus? Find it here.</h1><p>Report what you lost, hand in what you found, and get matched with your belongings.</p><div class="row">${lnk('#/report/lost','Report Lost Item','or')}${lnk('#/report/found','Report Found Item','gn')}${lnk('#/browse','Browse Items','ghw')}</div></section>
<div class="stats sp">${stat(n(i=>i.type=='lost'&&!i.recovered),'Lost, still searching')}${stat(n(i=>i.type=='found'&&!i.recovered),'Found, waiting for owners')}${stat(n(i=>i.recovered),'Recovered')}</div>
<h2 class="sp">Recently reported</h2><div class="grid">${a.slice(0,4).map(card).join('')}</div>`}

const ov=o=>Array.isArray(o)?o:[o,o];
const sel=(k,opts,all)=>`<select data-k="${k}" aria-label="${all}"><option value="">${all}</option>${opts.map(ov).map(([v,l])=>`<option value="${esc(v)}"${F[k]==v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
function results(){const t=F.q.toLowerCase(),now=Date.now();
const r=S.items.filter(i=>i.status=='approved'&&(!F.type||i.type==F.type)&&(!F.cat||i.cat==F.cat)&&(!F.loc||i.loc==F.loc)&&(!F.ver||(F.ver=='y')==i.verified)&&(F.rec=='all'||(F.rec=='y')==i.recovered)&&(!F.days||now-new Date(i.date)<F.days*864e5)&&(!t||(i.title+' '+i.desc+' '+i.cat+' '+i.loc).toLowerCase().includes(t)));
return r.length?`<p class="mu" aria-live="polite">${r.length} item${r.length>1?'s':''} found</p><div class="grid">${r.map(card).join('')}</div>`:empty('No items match','Clear a filter or search with fewer words.')}
const browse=()=>`<h1>Browse items</h1><div class="card"><label for="q" style="margin-top:0">Search</label><input id="q" data-k="q" type="search" placeholder="e.g. blue wallet library" value="${esc(F.q)}"><div class="fg">${sel('type',[['lost','Lost'],['found','Found']],'Lost and found')}${sel('cat',CATS,'All categories')}${sel('loc',LOCS,'All locations')}${sel('days',[['7','Last 7 days'],['30','Last 30 days']],'Any date')}${sel('ver',[['y','Verified'],['n','Not verified']],'Any verification')}${sel('rec',[['y','Recovered'],['all','Active and recovered']],'Active only')}</div></div><div id="res" class="sp">${results()}</div>`;

function item(id){const i=I(id),m=me();
if(!i||(i.status!='approved'&&!(m&&(m.id==i.by||m.role=='admin'))))return empty('Item not found','This listing was removed or is still awaiting review.',lnk('#/browse','Browse items'));
const own=m&&m.id==i.by,adm=m?.role=='admin',found=i.type=='found',myc=m&&S.claims.find(c=>c.item==id&&c.by==m.id),mt=matches(i);let a;
if(!m)a=`<p>${lnk('#/login','Log in')} to claim this item or contact the reporter.</p>`;
else if(own)a=i.recovered?'':btn('rec',id,'Mark as recovered','gn');
else if(i.recovered)a='<p class="mu">This item has been recovered.</p>';
else if(myc)a=`<p>You already sent a request (${myc.status}). ${lnk('#/claims','View my claims','sm ghost')}</p>`;
else a=`<details><summary class="btn or">${found?'Claim This Item':'Contact Reporter'}</summary><form data-f="claim" data-id="${id}" novalidate><p class="err" role="alert" hidden></p><label for="pf">${found?'Proof of ownership':'Where and how did you find it?'}</label><textarea id="pf" name="proof" rows="4" placeholder="${found?'Details only the owner would know':'Place, time and condition'}"></textarea><p class="small mu">Sent to the reporter and campus admins inside the portal. Phone numbers and emails stay private.</p><button class="btn">Send request</button></form></details>`;
return `<a class="small" href="#/browse">Back to browse</a><article class="card sp"><div class="ph big">${i.img?`<img src="${i.img}" alt="Photo of ${esc(i.title)}">`:`<span role="img" aria-label="${esc(i.cat)}">${ICON[i.cat]}</span>`}</div><div class="sp">${badges(i)}</div><h1>${esc(i.title)}</h1>${i.status!='approved'?`<p class="err">This listing is ${i.status=='pending'?'awaiting admin review':'rejected'} and visible only to you and admins.</p>`:''}<p>${esc(i.desc)}</p><dl class="dl"><dt>Category</dt><dd>${esc(i.cat)}</dd><dt>${found?'Found':'Lost'} on</dt><dd>${i.date}</dd><dt>Location</dt><dd>${esc(i.loc)}</dd><dt>Reported by</dt><dd>${esc(pub(U(i.by)))}</dd><dt>Details</dt><dd>${found&&!own&&!adm?'<i class="mu">Hidden to protect the owner. Describe them in your claim.</i>':esc(i.details||'None given')}</dd></dl><div class="row sp">${a}${m&&!own?btn('flag',id,'Report listing'):''}</div></article>
${mt.length?`<h2 class="sp">Possible matches</h2><div class="grid">${mt.map(card).join('')}</div>`:''}`}

function report(t){if(!me())return authPrompt();t=t=='found'?'found':'lost';const L=t=='lost';
return `<h1>Report ${t} item</h1><form class="card narrow" data-f="report" data-t="${t}" novalidate><p class="err" role="alert" hidden></p>
<label for="ti">Item title</label><input id="ti" name="title" maxlength="80" placeholder="e.g. Black wallet with blue stripe">
<label for="ca">Category</label><select id="ca" name="cat">${CATS.map(c=>`<option>${c}</option>`).join('')}</select>
<label for="dt">Date ${t}</label><input id="dt" name="date" type="date" max="${day(0)}" value="${day(0)}">
<label for="lo">Approximate location</label><select id="lo" name="loc">${LOCS.map(c=>`<option>${c}</option>`).join('')}</select>
<label for="de">Description</label><textarea id="de" name="desc" rows="3" maxlength="500"></textarea>
<label for="dd">Distinguishing details${L?'':' (kept private to verify owners)'}</label><textarea id="dd" name="details" rows="2" placeholder="Brand, colour, serial number, marks"></textarea>
<label for="im">Photo (optional)</label><input id="im" name="img" type="file" accept="image/*">
<label for="cp">Contact preference</label><select id="cp" name="cp"><option>In-app messages</option><option>Masked email relay</option></select>
<p><button class="btn ${L?'or':'gn'}">Submit report</button></p></form>`}

function dash(){const m=me();if(!m)return authPrompt();const my=S.items.filter(i=>i.by==m.id);
return `<h1>Hi, ${esc(m.name.split(' ')[0])}</h1><div class="row">${lnk('#/report/lost','Report lost','or')}${lnk('#/report/found','Report found','gn')}${lnk('#/claims','My claims','ghost')}</div><div class="stats sp">${stat(my.length,'My reports')}${stat(my.filter(i=>i.status=='pending').length,'Pending review')}${stat(my.filter(i=>i.recovered).length,'Recovered')}${stat(S.claims.filter(c=>c.by==m.id).length,'Claims sent')}</div><h2 class="sp">My reports</h2>${my.length?`<div class="card">${my.map(i=>`<div class="li"><div><a href="#/item/${i.id}"><b>${esc(i.title)}</b></a><div>${badges(i)}</div></div>${!i.recovered&&i.status=='approved'?btn('rec',i.id,'Mark recovered'):''}</div>`).join('')}</div>`:empty('No reports yet','Report something you lost or found to get started.',lnk('#/report/lost','Report lost item','or'))}`}

function claims(){const m=me();if(!m)return authPrompt();
const row=(c,own)=>{const i=I(c.item);return `<div class="li"><div><a href="#/item/${i.id}"><b>${esc(i.title)}</b></a><div class="small mu">${own?'':'From '+esc(pub(U(c.by)))+', '}${new Date(c.at).toLocaleDateString()}</div></div>${badge(c.status[0].toUpperCase()+c.status.slice(1),cc[c.status])}</div>`};
const mine=S.claims.filter(c=>c.by==m.id),inc=S.claims.filter(c=>I(c.item)?.by==m.id);
return `<h1>My claims</h1>${mine.length?`<div class="card">${mine.map(c=>row(c,1)).join('')}</div>`:empty('No claims yet','Open a found item and choose Claim This Item.',lnk('#/browse','Browse items'))}<h2 class="sp">Requests on my items</h2>${inc.length?`<div class="card">${inc.map(c=>row(c,0)).join('')}</div>`:'<p class="mu">None yet. Admins review proof before anything is handed over.</p>'}`}

function notifs(){const m=me();if(!m)return authPrompt();const l=S.notifs.filter(n=>n.to==m.id);
const h=`<h1>Notifications</h1>${l.length?`<div class="card">${l.map(n=>`<div class="li${n.read?'':' un'}"><div><b>${esc(n.title)}</b><div class="mu">${esc(n.msg)}</div></div><span class="small mu">${new Date(n.at).toLocaleDateString()}</span></div>`).join('')}</div>`:empty('Nothing new','Claim updates and possible matches will show up here.')}`;
l.forEach(n=>n.read=true);save();return h}

const profile=()=>{const m=me();return m?`<h1>Profile and settings</h1><form class="card narrow" data-f="profile"><label for="a">Full name</label><input id="a" name="fullname" value="${esc(m.name)}"><p><b>Student ID</b><br>${mask(m.sid)} <span class="small mu">(hidden from other users)</span></p><p><b>College email</b><br>${esc(m.email)}</p><label for="b">Phone (private, never shown)</label><input id="b" name="phone" type="tel" value="${esc(m.phone)}"><p><button class="btn">Save changes</button></p></form>`:authPrompt()};
const help=()=>`<h1>Help and campus security</h1><div class="card">${[['How do I report a lost item?','Log in, choose Report Lost Item and add the details. An admin reviews it before it appears in Browse.'],['How do I claim a found item?','Open the item and choose Claim This Item. Describe details only the owner would know. Admins review your proof before handover.'],['Who can see my contact details?','Nobody. All contact happens through the portal, and student IDs are partly masked.'],['What does Verified mean?','The item was handed in to the security office or lost-and-found desk.']].map(([q,a])=>`<details><summary><b>${q}</b></summary><p>${a}</p></details>`).join('')}</div><div class="card sp"><h2>Campus security office</h2><p>Admin Building, Room 101. Open 24 hours.<br>Phone: ext. 1100 (sample)<br>Email: security@college.edu (sample)</p></div>`;

const auth=reg=>`<div class="narrow"><h1>${reg?'Create account':'Log in'}</h1><form class="card" data-f="${reg?'register':'login'}" novalidate><p class="err" role="alert" hidden></p>${reg?`<label for="n">Full name</label><input id="n" name="fullname" autocomplete="name"><label for="s">Student ID</label><input id="s" name="sid">`:''}<label for="e">${reg?'College email':'College email or student ID'}</label><input id="e" name="${reg?'email':'id'}" autocomplete="username"><label for="p">Password</label><input id="p" name="pw" type="password" autocomplete="${reg?'new':'current'}-password"><p><button class="btn">${reg?'Sign up':'Log in'}</button></p>${reg?'':'<button type="button" class="link" data-a="forgot">Forgot password?</button>'}</form><p>${reg?'Already registered? <a href="#/login">Log in</a>':'New here? <a href="#/register">Create an account</a>'}</p>${reg?'':'<div class="card small"><b>Demo accounts</b> (password demo123)<br>Student: aisha@college.edu<br>Admin: admin@college.edu</div>'}</div>`;

function admin(){const A=S.items,t=TAB;let b;
const tabs=['overview','reports','claims','users'].map(x=>`<button class="btn sm ${x==t?'':'ghost'}" data-a="tab" data-id="${x}"${x==t?' aria-pressed="true"':''}>${x[0].toUpperCase()+x.slice(1)}</button>`).join('');
if(t=='overview'){const cnt=CATS.map(c=>[c,A.filter(i=>i.cat==c).length]).filter(c=>c[1]).sort((a,b)=>b[1]-a[1]),mx=cnt[0]?.[1]||1;
b=`<div class="stats">${stat(A.filter(i=>i.type=='lost').length,'Lost reports')}${stat(A.filter(i=>i.type=='found').length,'Found reports')}${stat(A.filter(i=>i.recovered).length,'Recovered')}${stat(A.filter(i=>i.status=='pending').length,'Pending review')}</div><div class="card sp"><h2>Most common categories</h2>${cnt.map(([c,n])=>`<div class="bw"><span>${ICON[c]} ${c}</span><div class="bt"><div class="bar" style="width:${n/mx*100}%"></div></div><b>${n}</b></div>`).join('')||'<p class="mu">No reports yet.</p>'}</div>`}
else if(t=='reports')b=A.length?`<div class="card">${A.map(i=>`<div class="li"><div><a href="#/item/${i.id}"><b>${esc(i.title)}</b></a><div>${badges(i)}${i.flags?badge('Flagged x'+i.flags,'r'):''}</div><span class="small mu">By ${esc(pub(U(i.by)))}</span></div><div class="row">${i.status!='approved'?btn('ok',i.id,'Approve','gn'):''}${i.status=='pending'?btn('no',i.id,'Reject','dn'):''}${i.status=='approved'?btn('ver',i.id,i.verified?'Remove verified':'Mark verified'):''}${btn('del',i.id,'Remove','dn')}</div></div>`).join('')}</div>`:empty('No reports','Nothing to moderate.');
else if(t=='claims')b=S.claims.length?`<div class="card">${S.claims.map(c=>`<div class="li"><div><a href="#/item/${c.item}"><b>${esc(I(c.item)?.title)}</b></a> ${badge(c.status,cc[c.status])}<div class="small">${esc(pub(U(c.by)))} wrote: ${esc(c.proof)}</div></div>${c.status=='pending'?`<div class="row">${btn('cok',c.id,'Approve','gn')}${btn('cno',c.id,'Reject','dn')}</div>`:''}</div>`).join('')}</div>`:empty('No claims','Claim requests will appear here.');
else b=`<div class="card">${S.users.map(u=>`<div class="li"><div><b>${esc(u.name)}</b> ${badge(u.role,u.role=='admin'?'b':'m')}${u.blocked?badge('Blocked','r'):''}<div class="small mu">${esc(u.email)}, ${esc(u.sid)}</div></div>${u.role=='admin'?'':btn('blk',u.id,u.blocked?'Unblock':'Block',u.blocked?'ghost':'dn')}</div>`).join('')}</div>`;
return `<h1>Admin dashboard</h1><div class="row">${tabs}</div><div class="sp">${b}</div>`}

const ROUTES={'':home,browse,item:p=>item(p[1]),report:p=>report(p[1]),dashboard:dash,claims,notifs,profile,help,login:()=>auth(0),register:()=>auth(1),admin:()=>me()?.role=='admin'?admin():empty('Admins only','Log in with an administrator account.',lnk('#/login','Log in'))};
function nav(){const m=me(),h=location.hash||'#/',u=m?S.notifs.filter(n=>n.to==m.id&&!n.read).length:0,L=[['#/','Home'],['#/browse','Browse']];
if(m)L.push(['#/dashboard','My reports'],['#/claims','My claims'],['#/notifs','Alerts'+(u?` (${u})`:'')],['#/profile','Profile']),m.role=='admin'&&L.push(['#/admin','Admin']);
L.push(['#/help','Help']);if(!m)L.push(['#/login','Log in']);
$('nav').innerHTML=L.map(([a,t])=>`<a href="${a}"${h==a||(a!='#/'&&h.startsWith(a))?' aria-current="page"':''}>${t}</a>`).join('')+(m?'<button data-a="out">Log out</button>':'')}
function render(){const p=location.hash.slice(2).split('/');let v;
try{v=(ROUTES[p[0]]||(()=>empty('Page not found','That page does not exist.',lnk('#/','Go home'))))(p)}catch(x){v=empty('Something went wrong','Refresh the page and try again.')}
$('#app').innerHTML=v;nav();scrollTo(0,0);$('#app').focus({preventScroll:true})}

const act={
out(){S.meId=null;save();toast('Logged out');go('#/')},
forgot(){toast('Demo only: a reset link would go to your college email.')},
tab(id){TAB=id;render()},
rec(id){const i=I(id);ask('Mark this item as recovered? This closes the listing.',()=>{i.recovered=true;S.claims.filter(c=>c.item==id&&c.status=='pending').forEach(c=>{c.status='closed';note(c.by,'Item recovered',`"${i.title}" was marked as recovered.`,'recovered')});admins().forEach(a=>note(a.id,'Item recovered',`"${i.title}" was marked as recovered.`,'recovered'));save();toast('Marked as recovered');render()})},
flag(id){const i=I(id);ask('Report this listing as suspicious or inappropriate?',()=>{i.flags++;admins().forEach(a=>note(a.id,'Listing reported',`"${i.title}" was flagged by a student.`,'admin'));save();toast('Thanks, admins will review it')})},
ok(id){const i=I(id);i.status='approved';note(i.by,'Report approved',`"${i.title}" is now listed.`,'approval');matches(i).forEach(o=>{note(i.by,'Possible match',`"${o.title}" may match "${i.title}".`,'match');note(o.by,'Possible match',`"${i.title}" may match "${o.title}".`,'match')});save();toast('Report approved');render()},
no(id){const i=I(id);i.status='rejected';note(i.by,'Report rejected',`"${i.title}" did not pass review.`,'approval');save();render()},
ver(id){const i=I(id);i.verified=!i.verified;if(i.verified)note(i.by,'Item verified',`"${i.title}" is confirmed at the security office.`,'approval');save();render()},
del(id){ask('Remove this report and its claims?',()=>{S.items=S.items.filter(i=>i.id!=id);S.claims=S.claims.filter(c=>c.item!=id);save();render()})},
cok(id){const c=S.claims.find(c=>c.id==id),i=I(c.item);c.status='approved';note(c.by,'Claim approved',`Collect "${i.title}" from the security office.`,'claim');note(i.by,'Claim approved',`A claim on "${i.title}" was approved.`,'claim');save();render()},
cno(id){const c=S.claims.find(c=>c.id==id);c.status='rejected';note(c.by,'Claim rejected',`Your claim on "${I(c.item).title}" was not approved.`,'claim');save();render()},
blk(id){const u=U(id);u.blocked=!u.blocked;save();render()}};
['ok','no','ver','del','cok','cno','blk'].forEach(k=>{const f=act[k];act[k]=id=>me()?.role=='admin'&&f(id)});

const fn={
login(f){const d=Object.fromEntries(new FormData(f)),k=d.id.trim().toLowerCase(),u=S.users.find(u=>u.email==k||u.sid.toLowerCase()==k);
if(!u||u.pw!=d.pw)return bad(f,'Email, student ID or password is incorrect.');
if(u.blocked)return bad(f,'This account is suspended. Contact the campus security office.');
S.meId=u.id;save();toast('Welcome back, '+u.name.split(' ')[0]);go(u.role=='admin'?'#/admin':'#/dashboard')},
register(f){const d=Object.fromEntries(new FormData(f)),e=d.email.trim().toLowerCase(),s=d.sid.trim();
if(d.fullname.trim().length<2)return bad(f,'Enter your full name.');
if(s.length<3)return bad(f,'Enter your student ID.');
if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return bad(f,'Enter a valid college email address.');
if(d.pw.length<6)return bad(f,'Password must be at least 6 characters.');
if(S.users.some(u=>u.email==e||u.sid.toLowerCase()==s.toLowerCase()))return bad(f,'An account with this email or student ID already exists.');
const u={id:nid(),name:d.fullname.trim(),sid:s,email:e,pw:d.pw,role:'student',phone:'',blocked:false};S.users.push(u);S.meId=u.id;save();toast('Account created');go('#/dashboard')},
profile(f){const m=me(),d=Object.fromEntries(new FormData(f));m.name=d.fullname.trim()||m.name;m.phone=d.phone.trim();save();toast('Profile saved')},
claim(f){const m=me(),i=I(f.dataset.id),p=new FormData(f).get('proof').trim();
if(p.length<15)return bad(f,'Write at least 15 characters so admins can assess your request.');
S.claims.unshift({id:nid(),item:i.id,by:m.id,proof:p,status:'pending',at:Date.now()});
note(i.by,'New claim request',`Someone sent a request about "${i.title}".`,'claim');admins().forEach(a=>note(a.id,'Claim awaiting review',`${m.name} on "${i.title}".`,'admin'));
save();toast('Request sent. You will be notified of the decision.');go('#/claims')},
report(f){const d=Object.fromEntries(new FormData(f)),m=me();
if(d.title.trim().length<3)return bad(f,'Enter a title of at least 3 characters.');
if(d.desc.trim().length<10)return bad(f,'Add a description of at least 10 characters.');
const fin=img=>{S.items.unshift({id:nid(),type:f.dataset.t,title:d.title.trim(),cat:d.cat,desc:d.desc.trim(),loc:d.loc,date:d.date,details:d.details.trim(),by:m.id,status:'pending',verified:false,recovered:false,img,flags:0,cp:d.cp});
admins().forEach(a=>note(a.id,'New report to review',`"${d.title.trim()}" is awaiting moderation.`,'admin'));save();toast('Report submitted. An admin will review it soon.');go('#/dashboard')};
const file=f.elements.img.files[0];file?shrink(file,fin):fin(null)}};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a]?.(b.dataset.id)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-f]');if(f){e.preventDefault();fn[f.dataset.f](f)}});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){F[k]=e.target.value;$('#res').innerHTML=results()}});
addEventListener('hashchange',render);render();
