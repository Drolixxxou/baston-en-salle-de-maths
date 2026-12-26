// ===================== JEU EN LIGNE =====================
// Un joueur crée la partie et reçoit un code, l'autre entre ce code. Les deux appareils se parlent directement (WebRTC).
// L'appareil qui a créé la partie calcule le combat ; l'autre envoie ses touches et affiche ce qu'il reçoit.
const NET={p:null,c:null,code:'',moi:0,ok:false,n:0,ev:[],recu:0,opt:null,joue:false};
const enLigne=()=>CFG.mode==='net'&&NET.ok,invite=()=>enLigne()&&NET.moi===1;
const PREF='baston-salle-maths-',LETTRES='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const envoie=o=>{if(NET.c&&NET.c.open)try{NET.c.send(o)}catch(e){}};
function netMenu(msg=''){if(NET.p)netFin();show('net',`<div class="dim" style="position:absolute;inset:0"></div><div class="bar"><h1 class="imp">Jeu en ligne</h1><span style="font-size:20px">Chacun sur son appareil, téléphone ou PC</span></div><div class="menu" style="top:230px;width:700px">${li('netN','Nouvelle partie','Tu reçois un code à donner à l\'autre joueur.')}${li('netJ','Rejoindre une partie','Entre le code que l\'autre joueur t\'a donné.')}${li('home','Retour','')}</div>${msg?`<div class="hint" style="left:84px;right:auto;bottom:150px;font-size:24px;background:var(--rg)">${msg}</div>`:''}<div class="desc"></div>`,{back:()=>menu()})}
function netPair(id,ouvert){if(!window.Peer)return netMenu('Le jeu en ligne n\'a pas pu se charger.');const p=NET.p=new Peer(id,window.OPTIONS_PEER||{debug:0});p.on('open',ouvert);
 p.on('error',e=>{if(NET.p!==p)return;if(e.type==='unavailable-id'){p.destroy();NET.p=null;return netNouvelle()}
  if(NET.ok&&(e.type==='network'||e.type==='disconnected'||e.type==='server-error'))return; // la partie continue sans le serveur
  netMenu(e.type==='peer-unavailable'?'Aucune partie avec ce code.':'Connexion impossible. Vérifie internet.')});return p}
function netNouvelle(){NET.moi=0;NET.code=Array.from({length:4},()=>LETTRES[Math.random()*LETTRES.length|0]).join('');attente('Création de la partie…','');
 const p=netPair(PREF+NET.code,()=>{attente('Donne ce code à l\'autre joueur',`<div class="code imp">${NET.code}</div><div class="cop it imp" data-a="netC">Copier le lien</div>`);});if(p)p.on('connection',c=>{if(NET.c){c.on('open',()=>{c.send({t:'plein'});setTimeout(()=>c.close(),300)});return}NET.c=c;netBranche(c)})}
// Sur téléphone, un clavier dans le jeu : celui du téléphone cacherait tout l'écran
function PAVE(code){let k=code;const dessine=()=>{show('netj',`<div class="dim" style="position:absolute;inset:0"></div><div class="bar"><h1 class="imp">Rejoindre une partie</h1><span style="font-size:20px">Entre le code à 4 caractères</span></div><div id="pav"><div class="cas">${[0,1,2,3].map(i=>`<b class="imp ${i===k.length?'ici':''}">${k[i]||''}</b>`).join('')}</div><div class="let">${[...LETTRES].map(l=>`<button class="imp" data-l="${l}">${l}</button>`).join('')}<button class="imp eff" data-l="-">Effacer</button></div></div>`,{back:()=>netMenu()});ui.firstChild.style.animation='none';
 ui.querySelectorAll('#pav button').forEach(b=>b.onclick=()=>{audio();const l=b.dataset.l;snd('mv');if(l==='-')k=k.slice(0,-1);else if(k.length<4)k+=l;if(k.length===4)netEntre(k);else dessine()})};
 if(k.length===4)netEntre(k);else dessine()}
function netRejoindre(pre=''){if(TAC)return PAVE(pre);show('netj',`<div class="dim" style="position:absolute;inset:0"></div><div class="bar"><h1 class="imp">Rejoindre une partie</h1><span style="font-size:20px">Entre le code à 4 caractères</span></div><form id="fc"><input id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="Code de la partie" value="${pre}"><button class="imp" type="submit">Jouer</button></form>`,{back:()=>netMenu()});
 const i=$('#cod');i.oninput=()=>{i.value=i.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};setTimeout(()=>i.focus(),60);$('#fc').onsubmit=e=>{e.preventDefault();const k=i.value;if(k.length!==4){snd('no');return}i.blur();netEntre(k)}}
function netEntre(k){NET.moi=1;NET.code=k;attente('Connexion à la partie '+k+'…','');
  const p=netPair(undefined,()=>{const c=p.connect(PREF+k,{reliable:true,serialization:'json'});NET.c=c;netBranche(c);setTimeout(()=>{if(NET.c===c&&!NET.ok&&scr==='attente')netMenu('La connexion n\'aboutit pas. Essayez tous les deux sur le même Wi-Fi.')},20000)})}
function attente(t,corps){show('attente',`<div class="dim" style="position:absolute;inset:0"></div><div class="bar"><h1 class="imp">${NET.code?'Partie '+NET.code:'Jeu en ligne'}</h1><span style="font-size:20px">${TAC?'':'Échap pour annuler'}</span></div><div class="att"><div class="imp">${t}</div>${corps||''}</div><div class="menu" style="top:600px">${li('netA','Annuler')}</div>`,{back:()=>netMenu()})}
function netBranche(c){c.on('open',()=>{NET.ok=true;NET.recu=performance.now();CFG.mode='net';ARC=null;snd('lock');if(NET.moi===0){NET.opt=null;envoie({t:'bonjour',r:O.rounds,tm:O.time})}CFG.c=['nail','lucie'];select()});c.on('data',netRecoit);c.on('close',()=>{if(NET.c===c&&NET.ok)netCoupe('L\'autre joueur est parti.')});c.on('error',()=>{})}
function netFin(){const p=NET.p;envoie({t:'fin'});NET.ok=false;NET.joue=false;NET.c=null;NET.p=null;NET.ev=[];if(NET.opt){O.rounds=NET.opt.r;O.time=NET.opt.tm;NET.opt=null}if(p)setTimeout(()=>p.destroy(),200);if(CFG.mode==='net')CFG.mode='cpu'}
function netCoupe(m){if(!NET.ok)return;netFin();M=null;PR=[];U=null;GAT=null;paused=false;music2('menu');ambiance(null);netMenu(m)}
const COURT=v=>Math.round(v*100)/100;
function netRecoit(d){if(!d||typeof d!=='object')return;const a=1-NET.moi;NET.recu=performance.now();
 switch(d.t){
 case'bonjour':NET.opt={r:O.rounds,tm:O.time};O.rounds=clamp(d.r|0,1,3);O.time=[60,99,0].includes(d.tm)?d.tm:99;break;
 case'plein':netCoupe('Cette partie est déjà complète.');break;
 case'fin':netCoupe('L\'autre joueur est parti.');break;
 case'sel':if(ORDER.includes(d.id)&&scr==='select'){CFG.c[a]=d.id;if(d.ok&&!lock[a]){lock[a]=1;snd('lock')}drawSelect();netPret()}else if(ORDER.includes(d.id)){NET.sel=d}break;
 case'go':if(NET.moi===1){CFG.c=d.c.map(x=>ORDER.includes(x)?x:'nail');CFG.stage=clamp(d.s|0,0,STAGES.length-1);fight()}break;
 case'k':if(NET.moi===0&&d.k in O.keys[0]){K[1][d.k]=d.v?1:0;if(d.v&&P[1])press(P[1],d.k)}break;
 case'p':if(NET.moi===0&&P[1]&&(d.k==='dashF'||d.k==='dashB'))press(P[1],d.k);break;
 case's':if(NET.moi===1)netApplique(d);break;
 case'win':if(NET.moi===1&&scr!=='win'&&M){if(d.st)d.st.forEach((s,i)=>P[i].stat=s);endMatch(d.w)}break;
 case're':if(NET.moi===0&&scr==='win')fight();break;
 case'chx':if(scr==='win'||scr==='stage'||scr==='attente'){NET.sel=null;select();music2('menu')}break}}
function netPret(){if(!lock[0]||!lock[1])return;setTimeout(()=>{if(scr!=='select'||!NET.ok)return;NET.moi===0?stageSel():attente('L\'autre joueur choisit le décor…','')},450)}
// ---- touches ----
function agir(k,v){ // une touche du joueur local, clavier ou écran tactile
 const s=enLigne()?NET.moi:0,f=P[s];if(!f)return;const dist=invite();
 if(dist)envoie({t:'k',k,v});else K[s][k]=v;
 if(!v)return;if(!dist)press(f,k);
 if(k==='left'||k==='right'){const n=performance.now();if(f.tap.k===k&&n-f.tap.t<250){const q=(k==='right')===(f.dir>0)?'dashF':'dashB';dist?envoie({t:'p',k:q}):press(f,q);f.tap={}}else f.tap={k,t:n}}}
// ---- image du combat envoyée 30 fois par seconde ----
const CHP=['x','y','vx','vy','dir','hp','sh','ult','st','t','gh','gt','fl','combo','ct','wins','inv','ev','n','low','wd','dd','dur','hang','con'];
const copie=(o,l)=>{const r={};for(const k of l){const v=o[k];if(v!=null)r[k]=typeof v==='number'?COURT(v):v}return r};
function netTic(){if(++NET.n%2)return;
 const s={t:'s',m:[M.phase,COURT(M.t),COURT(M.tm),M.round,M.lab,M.win,M.perf?1:0,M.said?1:0],cb:M.cb||0,g:[COURT(sup),COURT(stop),COURT(slow),COURT(shake),COURT(flash),flashC],
  f:P.map(f=>({...copie(f,CHP),mk:f.st==='atk'?f.mk:0,cd:Object.values(f.cd).map(COURT),gs:f.ghost.slice(-5).map(q=>[COURT(q.x),COURT(q.y),q.d,q.fr,COURT(q.l),q.sk||0])})),
  pr:PR.map(p=>[p.k,p.o.side,COURT(p.x),COURT(p.y),p.vx,COURT(p.t),p.alt?1:0,p.by]),
  rg:RG.slice(-12).map(r=>({...r,x:COURT(r.x),y:COURT(r.y),t:COURT(r.t),rot:COURT(r.rot||0)})),tx:TX.slice(-8).map(t=>({...t,x:COURT(t.x),y:COURT(t.y),life:COURT(t.life)})),ln:LN,ev:NET.ev};
 if(U)s.u={s:U.f.side,t:COURT(U.t),pid:U.pid,p:U.p?copie(U.p,['x','y','fr','dir','rot','fx','fy','av']):0,tr:U.tr.slice(-3).map(q=>q.map(COURT)),nt:U.tr.length,vb:U.bx==null?0:[COURT(U.bx),COURT(U.nx),COURT(U.ix)],gat:GAT?1:0};
 NET.ev=[];envoie(s)}
function netApplique(d){if(!M||scr!=='fight'&&scr!=='pause')return;const m=d.m;M.phase=m[0];M.t=m[1];M.tm=m[2];M.round=m[3];M.lab=m[4];M.win=m[5];M.perf=m[6];M.said=m[7];M.cb=d.cb||null;[sup,stop,slow]=d.g;shake=Math.max(shake,d.g[3]);flash=d.g[4];flashC=d.g[5];
 d.f.forEach((q,i)=>{const f=P[i],ax=f.x+(f.ex||0);for(const k of CHP)if(k in q)f[k]=q[k];f.mk=q.mk;f.mv=q.mk?MV[q.mk]:null;Object.keys(f.cd).forEach((k,j)=>f.cd[k]=q.cd[j]);f.ghost=q.gs.map(g=>({x:g[0],y:g[1],d:g[2],fr:g[3],l:g[4],sk:g[5]||undefined}));const e=ax-f.x;f.ex=Math.abs(e)<70?e:0});
 PR=d.pr.map(p=>({k:p[0],o:P[p[1]],x:p[2],y:p[3],vx:p[4],t:p[5],alt:p[6],by:p[7]}));RG=d.rg;TX=d.tx;LN=d.ln;
 if(d.u){const u=d.u;if(!U)U={tr:[]};U.f=P[u.s];U.o=P[1-u.s];U.t=u.t;U.pid=u.pid||undefined;U.p=u.p||null;if(u.vb)[U.bx,U.nx,U.ix]=u.vb;if(u.nt<U.tr.length)U.tr=[];for(let i=Math.max(0,u.tr.length-(u.nt-U.tr.length));i<u.tr.length;i++)U.tr.push(u.tr[i]);if(u.gat&&!GAT)GAT={t:0}}else{U=null;GAT=null}
 NET.rejoue=true;for(const e of d.ev){if(e[0]==='s')snd(e[1],e[2]??undefined,e[3]||{});else if(e[0]==='p')part(e[1]);else if(e[0]==='c')crack(e[1]);else if(e[0]==='v'&&Array.isArray(e[1]))say(e[1].slice(0,6).map(q=>[String(q[0]).slice(0,60),+q[1]||1,+q[2]||1]))}NET.rejoue=false}
// Entre deux images reçues, l'invité prolonge les mouvements
function netAvance(dt){T+=dt;for(const p of PT){p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.rock&&p.y>FLOOR&&p.vy>0){p.y=FLOOR;p.vy*=-.35;p.vx*=.5}p.life-=dt}PT=PT.filter(p=>p.life>0);
 shake=Math.max(0,shake-dt*42);flash=Math.max(0,flash-dt*3.4);for(const t of TX){t.life-=dt;t.y-=24*dt}for(const r of RG)r.t+=dt;RG=RG.filter(r=>r.t<r.d);for(const l of LN)l.t+=dt;for(const c of CR)c.t+=dt;CR=CR.filter(c=>c.t<6);TX=TX.filter(t=>t.life>0);
 for(const f of P)f.ex=(f.ex||0)*Math.pow(.00001,dt);
 if(stop>0){stop-=dt}else if(performance.now()-NET.recu<250){const e=slow>0?dt*.3:dt;M.t+=e;if(sup>0)sup-=dt;else if(U)U.t+=e;if(!U)for(const f of P){f.t+=e;f.x=clamp(f.x+f.vx*e,34,WW-34);if(f.y<0){f.vy+=2420*e;f.y=Math.min(0,f.y+f.vy*e)}}for(const p of PR){p.t+=e;p.x+=p.vx*e}}
 camStep(dt)}
// Sur l'appareil qui calcule : chaque son et chaque éclat est aussi envoyé à l'autre
{const s0=snd,p0=part,c0=crack,v0=say,note=e=>{if(!NET.rejoue&&!FAST&&enLigne()&&NET.moi===0&&scr==='fight'&&NET.ev.length<40)NET.ev.push(e)};
 snd=(k,x,o={})=>{if(k!=='zap')note(['s',k,x==null?null:Math.round(x),o.r||o.v||o.t?o:0]);return s0(k,x,o)};
 part=o=>{if(NET.ev.length<26){const q={};for(const k in o)q[k]=typeof o[k]==='number'?COURT(o[k]):o[k];note(['p',q])}return p0(o)};
 crack=x=>{note(['c',x]);return c0(x)};say=l=>{note(['v',l]);return v0(l)}}
// Chacun fait signe toutes les secondes ; sans nouvelles pendant 10 s, la partie s'arrête
setInterval(()=>{if(!NET.ok)return;envoie({t:'ici'});if(performance.now()-NET.recu>10000)netCoupe('La connexion avec l\'autre joueur est perdue.')},1000);
addEventListener('pagehide',()=>{if(NET.p){envoie({t:'fin'});NET.p.destroy()}});
