// ===================== SON =====================
// Chaque son est fabriqué au chargement en superposant plusieurs couches, puis saturé et calibré.
let AC=null,MUS=null,SFX=null,DUCK=null,AMBG=null,REV=null,NB=null;
const BUF={},SR=44100;
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}
 try{AC=new(window.AudioContext||window.webkitAudioContext)();
 const lim=AC.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=4;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.12;lim.connect(AC.destination);window.OUT=lim;
 MUS=AC.createGain();DUCK=AC.createGain();SFX=AC.createGain();AMBG=AC.createGain();MUS.connect(DUCK).connect(lim);SFX.connect(lim);AMBG.connect(DUCK);
 REV=AC.createConvolver();const l=AC.sampleRate*1.5|0,ir=AC.createBuffer(2,l,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<l;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/l,3.4)*(i<300?0:1)}
 REV.buffer=ir;const rg=AC.createGain();rg.gain.value=.55;REV.connect(rg).connect(SFX);
 NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;applyOpt();if(ambI!=null)ambiance(ambI)}catch(e){AC=null}}
// Notes de la musique
function tone(ty,f1,f2,du,v,t=0,out=SFX){if(!AC)return;t+=AC.currentTime;const o=AC.createOscillator(),n=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f2),t+du);n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(v,t+.006);n.gain.exponentialRampToValueAtTime(.0001,t+du);o.connect(n).connect(out);o.start(t);o.stop(t+du+.03)}
function noise(du,fq,v,ty='lowpass',t=0,out=SFX,f2){if(!AC)return;t+=AC.currentTime;const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type=ty;f.frequency.setValueAtTime(fq,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+du);const n=AC.createGain();n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(v,t+.005);n.gain.exponentialRampToValueAtTime(.0001,t+du);s.connect(f).connect(n).connect(out);s.start(t,Math.random()*.5);s.stop(t+du+.03)}

// ---- Boîte à outils : s = note qui glisse, n = souffle filtré, f = filtre ----
const NZ=new AudioBuffer({length:SR*2,sampleRate:SR,numberOfChannels:1});{const d=NZ.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function kit(c){const env=(g,t,du,v,a)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(du,a+.01))};
 const pan=(g,o,p)=>{if(p){const q=c.createStereoPanner();q.pan.value=p;g.connect(q).connect(o||c.destination)}else g.connect(o||c.destination)};
 return{
 s(ty,f1,f2,t,du,v,a=.002,o,p){const x=c.createOscillator(),g=c.createGain();x.type=ty;x.frequency.setValueAtTime(f1,t);x.frequency.exponentialRampToValueAtTime(f2,t+du);env(g,t,du,v,a);x.connect(g);pan(g,o,p);x.start(t);x.stop(t+du+.02)},
 n(ft,f1,f2,q,t,du,v,a=.002,o,p){const x=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();x.buffer=NZ;x.loop=true;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+du);env(g,t,du,v,a);x.connect(f).connect(g);pan(g,o,p);x.start(t,Math.random()*1.5);x.stop(t+du+.02)},
 f(ty,fr,q,v=1){const f=c.createBiquadFilter(),g=c.createGain();f.type=ty;f.frequency.value=fr;f.Q.value=q;g.gain.value=v;f.connect(g).connect(c.destination);return f},
 bell(f,t,du,v,r=[1,2.01,2.74,3.76,5.4]){r.forEach((m,i)=>this.s('sine',f*m,f*m*.998,t,du/(1+i*.5),v/(1+i*.7)))},
 glass(t0,sp,n,v){for(let i=0;i<n;i++){const f=rnd(2300,8200);this.s('sine',f,f*.97,t0+Math.pow(Math.random(),1.6)*sp,rnd(.04,.2),v*rnd(.3,1),.001,null,rnd(-.8,.8))}},
 zap(t0,sp,n,v){for(let i=0;i<n;i++){const t=t0+Math.random()*sp;this.n('bandpass',rnd(1800,6500),rnd(900,3000),2.5,t,rnd(.012,.05),v*rnd(.5,1),.001,null,rnd(-.6,.6));this.s('sawtooth',rnd(300,1500),rnd(80,300),t,.03,v*.3)}},
 thump(t,f,v,du){this.s('sine',f,f*.24,t,du,v)}}}
const PENTA=[784,880,1047,1175,1319,1568,1760,2093,2349,2637];
function crowd(k,t,du,v,lo,hi,a){for(let i=0;i<22;i++){const f=rnd(lo,hi),o=k.f('bandpass',rnd(500,1300),2.2,1);k.s('sawtooth',f,f*rnd(.8,1.25),t+rnd(0,.18),du*rnd(.6,1),v*.16,a*rnd(.7,1.3),o,rnd(-.9,.9))}
 for(const f of[520,950,1500,2500])k.n('bandpass',f,f*.85,1.3,t,du,v*.55,a)}

// nom : [durée, saturation, volume, écho, variantes, recette]
const SON={
// --- impacts ---
hit:[.32,2.2,.72,.14,3,k=>{k.n('highpass',3200,3000,.7,0,.018,1);k.n('bandpass',2000,650,.9,.002,.1,1.5);k.s('sine',240,60,0,.16,1.2);k.s('triangle',125,50,.008,.11,.6)}],
hitK:[.36,2.6,.8,.16,3,k=>{k.n('highpass',2400,2200,.7,0,.014,.8);k.n('bandpass',1150,320,.8,.002,.13,1.6);k.s('sine',195,44,0,.22,1.5);k.s('square',90,42,0,.05,.4)}],
heavy:[.65,3.4,.95,.28,3,k=>{k.n('highpass',3600,3000,.7,0,.02,1.1);k.n('bandpass',1500,240,.8,.002,.2,1.7);k.n('lowpass',3200,140,.7,.01,.4,1);k.s('sine',180,32,0,.46,1.8);k.s('square',80,36,0,.1,.6);k.n('bandpass',2600,900,1.5,.045,.05,.9)}],
crush:[1.5,3.8,1,.45,1,k=>{k.n('highpass',3000,2600,.7,0,.03,1.2);k.n('bandpass',1700,180,.7,0,.3,1.8);k.n('lowpass',4200,70,.7,.01,1.2,1.4);k.s('sine',150,22,0,1.2,2);k.s('sine',210,40,.06,.3,1.2);k.s('square',70,28,0,.2,.6);k.zap(.02,.3,8,.5)}],
body:[.55,2.4,.8,.22,2,k=>{k.n('lowpass',1000,80,.7,0,.3,1.6);k.s('sine',105,30,0,.32,1.7);k.n('lowpass',700,90,.7,.17,.16,.7);k.s('sine',85,34,.17,.16,.7)}],
block:[.24,2,.66,.12,3,k=>{k.n('bandpass',950,600,3,0,.08,1.6);k.s('triangle',340,180,0,.09,.9);k.s('sine',150,70,0,.14,1);k.n('highpass',4500,4000,.7,0,.012,.6)}],
parry:[1.3,1.3,.9,.6,1,k=>{k.bell(1320,0,1.1,.5,[1,1.5,2.12,2.83,4]);k.s('sine',660,2640,0,.12,.5);k.n('highpass',5000,9500,.7,0,.3,.45);k.s('sine',130,45,0,.22,1.1);k.n('bandpass',3000,1200,1,0,.05,1)}],
brk:[1,2.4,.95,.4,1,k=>{k.s('sine',190,34,0,.4,1.6);k.n('bandpass',1800,400,.8,0,.2,1.5);k.n('highpass',5200,3000,.7,0,.45,.7);k.glass(.01,.6,46,.4);k.s('sawtooth',420,60,0,.35,.35)}],
clash:[.7,2.6,.85,.4,1,k=>{k.s('sine',260,40,0,.4,1.5);k.n('bandpass',2400,500,.8,0,.3,1.4);k.glass(0,.3,14,.3);k.zap(0,.2,8,.6)}],
// --- gestes ---
swing:[.2,1.2,.36,.04,3,k=>{k.n('bandpass',650,2600,1.5,0,.17,1.2,.06)}],
swingK:[.27,1.3,.42,.05,3,k=>{k.n('bandpass',420,1900,1.3,0,.24,1.3,.09);k.n('lowpass',300,700,.7,0,.2,.5,.07)}],
swingH:[.36,1.5,.52,.08,3,k=>{k.n('bandpass',260,1700,1.1,0,.33,1.5,.13);k.n('highpass',2500,5200,.7,.08,.18,.3,.06);k.s('sine',70,150,0,.25,.4,.1)}],
jump:[.24,1.2,.38,.04,2,k=>{k.n('bandpass',500,1500,1,0,.18,1,.03);k.s('sine',130,270,0,.12,.6)}],
land:[.2,1.6,.48,.06,2,k=>{k.n('lowpass',800,110,.7,0,.13,1.3);k.s('sine',120,45,0,.12,1.1)}],
dash:[.36,1.3,.5,.08,2,k=>{k.n('bandpass',350,3000,.9,0,.3,1.4,.05);k.n('lowpass',500,120,.7,0,.12,.9)}],
step0:[.1,1.4,.2,.05,4,k=>{k.s('sine',rnd(180,215),105,0,.06,1);k.n('bandpass',620,480,3,0,.045,1)}],
step1:[.13,1.3,.19,.02,4,k=>{for(let i=0;i<7;i++)k.n('highpass',rnd(1800,4200),1800,.7,Math.random()*.07,rnd(.01,.03),rnd(.4,1));k.s('sine',105,58,0,.06,.7)}],
step2:[.1,1.4,.19,.1,4,k=>{k.n('bandpass',1500,900,1.6,0,.035,1);k.s('sine',115,58,0,.06,.9)}],
// --- projectiles : départ puis impact ---
pr_phone:[.55,1.4,.6,.16,1,k=>{k.s('sine',1175,1175,0,.13,.6);k.s('sine',1760,1760,.08,.22,.6);for(let i=0;i<5;i++)k.n('bandpass',900+i*160,2200,1.6,.05+i*.085,.1,1-i*.14,.035)}],
ph_phone:[.6,1.8,.62,.2,1,k=>{k.glass(0,.28,22,.45);k.n('highpass',4000,3000,.7,0,.06,.8);for(const t of[.09,.2])for(let i=0;i<4;i++)k.s('square',150,146,t+i*.018,.018,.3)}],
pr_spell:[.8,1.2,.62,.45,1,k=>{PENTA.forEach((f,i)=>k.s('sine',f,f*1.01,i*.032,.3,.4,.004,null,(i%2?.5:-.5)));k.n('highpass',5000,9000,.7,0,.5,.25,.1);k.s('triangle',392,1175,0,.3,.4,.05)}],
ph_spell:[.8,1.4,.62,.45,1,k=>{[...PENTA].reverse().forEach((f,i)=>k.s('sine',f,f*.96,i*.026,.26,.4,.002,null,(i%2?.6:-.6)));k.glass(0,.3,10,.25);k.s('sine',300,70,0,.2,.8)}],
pr_log:[.5,1.5,.58,.14,1,k=>{k.n('bandpass',3300,4300,7,0,.09,2.2,.01);k.n('bandpass',2900,2300,7,.11,.11,2.2,.01);[440,660,990].forEach((f,i)=>k.s('square',f,f,.05+i*.07,.1,.22));k.n('bandpass',500,1800,1.2,.05,.3,.7,.08)}],
ph_log:[.45,1.6,.58,.16,1,k=>{[990,740,494].forEach((f,i)=>k.s('square',f,f*.99,i*.06,.1,.28));k.n('bandpass',2800,1500,2,0,.15,1);for(let i=0;i<6;i++)k.n('highpass',4000,3500,.7,.03+Math.random()*.2,.02,.5)}],
pr_sun:[.7,2.2,.68,.2,1,k=>{k.n('lowpass',350,2800,.8,0,.5,1.5,.09);k.n('bandpass',700,300,.8,.12,.5,.9,.05);k.s('sawtooth',110,240,0,.3,.35,.05);for(let i=0;i<9;i++)k.n('highpass',2500,2000,.7,Math.random()*.5,.015,.7)}],
ph_sun:[.8,2.6,.75,.28,1,k=>{k.n('lowpass',4500,160,.7,0,.6,1.7);k.s('sine',170,38,0,.35,1.2);for(let i=0;i<14;i++)k.n('highpass',2800,2000,.7,.04+Math.random()*.6,.014,.8)}],
pr_wave:[.6,2.8,.68,.22,1,k=>{k.s('sawtooth',62,210,0,.42,.8,.03);k.s('sawtooth',63.5,214,0,.42,.8,.03);k.n('bandpass',300,1800,1,0,.4,1,.07);k.zap(0,.35,12,.6)}],
ph_wave:[.6,2.8,.75,.28,1,k=>{k.zap(0,.35,24,1);k.s('sawtooth',300,50,0,.3,.8);k.s('sine',140,36,0,.3,1.2)}],
pr_tira:[.42,1.4,.6,.12,1,k=>{k.n('bandpass',420,1700,1.1,0,.26,1.3,.05);k.s('sine',240,520,0,.16,.5,.02);for(let i=0;i<5;i++)k.n('bandpass',rnd(500,1100),400,3,.03+i*.04,.05,.6)}],
pr_volley:[.35,1.8,.62,.14,1,k=>{k.s('sine',330,120,0,.1,1.3);k.n('bandpass',900,400,1.4,0,.06,1.4);k.n('bandpass',500,1700,1.1,.04,.22,.7,.05)}],
ph_volley:[.4,2.2,.8,.2,1,k=>{k.s('sine',260,80,0,.16,1.5);k.s('triangle',520,190,0,.08,.7);k.n('bandpass',1300,420,1.2,0,.1,1.6)}],
pr_rn:[.5,1.8,.62,.14,1,k=>{for(const t of[0,.11]){k.s('square',220,330,t,.1,.4);k.n('bandpass',600,1900,1.2,t,.2,1.1,.05)}}],
ph_rn:[.6,2.4,.75,.2,1,k=>{for(const t of[0,.07]){k.n('bandpass',1500,400,.9,t,.12,1.5);k.s('square',160,70,t,.12,.6);k.s('sine',190,50,t,.2,1)}}],
ph_tira:[.6,1.9,.8,.16,1,k=>{k.n('lowpass',1500,180,1.2,0,.2,1.8);k.n('bandpass',900,260,2.4,.02,.16,1.4);k.s('sine',210,70,0,.14,1.1);for(let i=0;i<10;i++)k.n('bandpass',rnd(500,1700),rnd(250,500),4,.05+Math.random()*.35,rnd(.02,.06),rnd(.4,.9))}],
// --- coups spéciaux ---
sp_nail:[.95,2.2,.78,.32,1,k=>{k.s('sawtooth',80,760,.1,.5,.5,.12);k.s('sawtooth',81.5,775,.1,.5,.5,.12);k.s('sine',160,2200,.1,.5,.5,.1);k.n('bandpass',500,5200,1,.08,.5,1.1,.1);k.zap(.12,.5,22,.6);k.s('sine',1175,1175,0,.09,.5);k.s('sine',1760,1760,.06,.1,.5)}],
sp_aglae:[1.1,1.3,.75,.5,1,k=>{for(let i=0;i<20;i++){const f=PENTA[i%10]*(i>9?1.5:.75);k.s('sine',f,f,.02+i*.026,.32,.34,.003,null,Math.sin(i)*.7)}k.n('bandpass',400,4200,.9,.12,.42,1.3,.12);k.n('highpass',6000,9500,.7,.1,.7,.25,.2)}],
sp_lucie:[1,1.7,.78,.36,1,k=>{k.n('bandpass',3400,4200,7,0,.12,2,.01);k.s('triangle',70,2800,.14,.46,.9,.1);k.s('sine',140,5600,.14,.46,.4,.1);k.s('sawtooth',35,1400,.14,.46,.3,.1);k.bell(1568,.58,.4,.35);k.n('lowpass',200,6000,.8,.14,.46,.7,.3)}],
sp_leo:[1.1,2.4,.78,.3,1,k=>{k.n('bandpass',400,1500,1,.08,.24,1,.08);k.s('triangle',523,1047,.08,.24,.5,.03);k.s('sawtooth',1100,95,.36,.42,.6,.02);k.n('lowpass',3800,250,.8,.36,.6,1.7,.04);for(let i=0;i<14;i++)k.n('highpass',2600,2000,.7,.38+Math.random()*.5,.015,.8)}],
sp_rosalie:[.8,1.7,.72,.16,1,k=>{k.n('bandpass',350,2300,1,.06,.4,1.5,.09);k.n('highpass',2600,1500,.7,.2,.45,.6,.06);k.s('triangle',240,600,.05,.25,.4,.03)}],
sp_lison:[.8,1.8,.72,.18,1,k=>{for(const t of[.08,.38]){k.n('bandpass',420,2400,1.1,t,.26,1.4,.08);k.s('triangle',300,760,t,.2,.35,.03)}}],
sp_melie:[.95,1.9,.75,.2,1,k=>{k.n('bandpass',380,2600,.9,.08,.5,1.5,.1);k.n('highpass',2600,1600,.7,.12,.5,.5,.08);k.s('triangle',220,660,.05,.3,.5,.04);for(let i=0;i<10;i++)k.n('highpass',rnd(2200,3800),2000,.7,.12+Math.random()*.5,.02,.6)}],
sp_axel:[1.4,3,.85,.42,1,k=>{for(let i=0;i<8;i++)k.s('square',100+i*14,100+i*14,i*.024,.024,.35);k.zap(0,.2,9,.6);k.n('lowpass',6500,80,.7,.2,1,1.7);k.n('highpass',3500,2000,.7,.2,.07,1.4);k.s('sine',120,26,.2,.8,1.6);k.zap(.2,.4,20,.8)}],
// --- ultis ---
super:[1.5,2.6,.95,.55,1,k=>{k.s('sine',170,24,0,1.1,1.9);k.n('lowpass',5000,120,.7,0,.6,1.2);k.n('highpass',900,9000,.7,.15,.95,.7,.8);[110,165,220,277].forEach((f,i)=>{k.s('sawtooth',f,f,.05,1,.22,.02,null,i%2?.6:-.6);k.s('sawtooth',f*1.007,f*1.007,.05,1,.22,.02,null,i%2?-.6:.6)});k.bell(1760,.02,.8,.3)}],
charge:[3.15,2,.75,.3,1,k=>{k.s('sawtooth',50,420,0,3.05,.5,2.6);k.s('sawtooth',50.8,427,0,3.05,.5,2.6);k.s('sine',110,2100,0,3.05,.35,2.7);k.n('bandpass',250,5200,1,0,3.05,1.1,2.7);let t=0,i=0;while(t<2.95){k.s('sine',90+i*5,45,t,.12,.9);t+=Math.max(.05,.34-i*.016);i++}k.zap(.6,2.3,46,.4)}],
beam:[1.5,3,1,.4,1,k=>{for(let i=0;i<8;i++){k.n('lowpass',5200-i*250,1500,.7,i*.15,.42,1.1,.03,null,i%2?.5:-.5);k.s('sawtooth',58+i%3*4,52,i*.15,.36,.6,.02);k.s('sine',44,38,i*.15,.36,1.1,.03)}k.s('sawtooth',900,180,0,1.2,.4);k.zap(0,1.2,34,.6);k.n('highpass',3000,2500,.7,0,.05,1.4)}],
boom:[2.3,4,1,.6,1,k=>{k.n('highpass',2500,1500,.7,0,.05,1.5);k.n('lowpass',5200,55,.7,0,1.9,2);k.s('sine',130,19,0,1.8,2.2);k.s('sine',75,26,.09,1.2,1.4);k.n('bandpass',700,120,.7,.05,.8,1.2);for(let i=0;i<16;i++)k.n('lowpass',rnd(500,2200),150,1,.25+Math.random()*1.3,rnd(.04,.12),rnd(.2,.6),.002,null,rnd(-.8,.8))}],
crater:[2.1,3.8,1,.5,1,k=>{k.n('highpass',2800,1500,.7,0,.04,1.4);k.n('lowpass',4000,60,.7,0,1.2,1.9);k.s('sine',150,22,0,1.1,2.2);for(let i=0;i<34;i++){const t=.1+Math.pow(Math.random(),1.5)*1.5,p=rnd(-.9,.9);k.n('bandpass',rnd(500,2600),rnd(200,700),2,t,rnd(.03,.1),rnd(.4,1.1),.001,null,p);k.s('sine',rnd(110,260),60,t,.06,.5,.001,null,p)}}],
fall:[.5,1.4,.6,.2,1,k=>{k.s('sine',2300,230,0,.44,.6,.02);k.n('bandpass',3200,350,1,0,.46,1.3,.2)}],
powerup:[.5,2.2,.7,.3,1,k=>{k.s('sawtooth',120,640,0,.4,.6,.2);k.s('sawtooth',121.5,650,0,.4,.6,.2);k.n('bandpass',500,5000,1,0,.4,1.1,.25);k.zap(.05,.35,10,.4)}],
kiss:[.75,1.1,.85,.4,1,k=>{k.n('bandpass',800,2900,5,0,.085,1.8,.06);k.s('sine',380,1500,.075,.055,1.2);k.n('highpass',3500,3000,.7,.08,.02,1);[1568,1976,2349,3136].forEach((f,i)=>k.s('sine',f,f,.15+i*.06,.32,.3,.003))}],
heart:[2.1,1.1,.75,.55,1,k=>{[784,988,1175,1568,1319,1568,1976,2349].forEach((f,i)=>{k.bell(f,i*.185,.7,.4,[1,2,4.1]);if(i%2===0)k.s('triangle',f/4,f/4,i*.185,.5,.4,.01)})}],
tope:[.5,2,.85,.35,1,k=>{k.n('bandpass',1700,900,.9,0,.06,2);k.n('highpass',3200,2600,.7,0,.02,1.4);k.s('sine',260,120,0,.08,.9);k.bell(1319,.05,.4,.22)}],
charge2:[.5,1.6,.6,.2,1,k=>{k.s('triangle',260,780,0,.36,.6,.2);k.n('bandpass',500,2400,1,0,.36,.7,.2)}],
splat:[1.5,3,1,.25,1,k=>{k.n('lowpass',2600,130,1,0,.5,2);k.n('bandpass',1000,220,2,0,.32,1.7);k.s('sine',140,30,0,.5,1.8);for(let i=0;i<26;i++)k.n('bandpass',rnd(400,1900),rnd(180,500),4,.06+Math.pow(Math.random(),1.6)*1.1,rnd(.03,.09),rnd(.4,1.1),.003,null,rnd(-.8,.8))}],
sifflet:[.9,1.3,.5,.3,1,k=>{for(const[t,d]of[[0,.16],[.24,.5]]){k.s('sine',2850,2790,t,d,.7,.01);k.s('sine',3020,2960,t,d,.6,.01);k.n('bandpass',2900,2900,9,t,d,.9,.01)}}],
glisse:[2.4,1.7,.6,.15,1,k=>{k.n('bandpass',420,210,2.2,0,2.1,1,.4);for(let i=0;i<24;i++)k.n('bandpass',rnd(350,1300),rnd(160,380),5,Math.random()*2,rnd(.05,.14),rnd(.4,1),.01,null,rnd(-.8,.8));for(const t of[.5,.95,1.3,1.75])k.s('sine',rnd(110,150),45,t,.14,1)}],
flyup:[.8,1.4,.6,.35,1,k=>{k.s('sine',260,2600,0,.6,.5,.05);k.n('bandpass',350,5200,1,0,.65,1.3,.2);k.glass(.2,.4,10,.2)}],
ready:[1.1,1.7,.8,.5,1,k=>{[523,659,784,1047,1319].forEach((f,i)=>{k.s('sawtooth',f,f,i*.055,.5,.24);k.s('square',f/2,f/2,i*.055,.4,.14)});k.n('highpass',1500,9500,.7,0,.35,.6,.25);k.s('sine',130,48,0,.35,1.1);k.bell(2093,.24,.7,.25)}],
// --- match ---
ko:[2.8,4,1,.65,1,k=>{k.n('highpass',3000,2000,.7,0,.04,1.5);k.n('bandpass',1600,150,.7,0,.4,2);k.n('lowpass',5000,50,.7,0,2,1.7);k.s('sine',160,18,0,2.3,2.4);k.s('sine',95,28,.12,1,1.5);[92,137,196,268,371].forEach((f,i)=>k.s('sine',f,f*.99,.02,2.4/(1+i*.35),.5/(1+i*.3)))}],
gong:[2.4,1.6,.7,.5,1,k=>{[98,146,209,287,396,530].forEach((f,i)=>k.s('sine',f,f*.992,0,2.2/(1+i*.3),.7/(1+i*.25),.006));k.n('bandpass',900,300,.8,0,.25,.9)}],
bell:[1.6,1.5,.75,.4,1,k=>{for(const t of[0,.21]){k.bell(932,t,1.2,.5);k.n('highpass',4500,4000,.7,t,.015,.9)}}],
cheer:[3.2,1.5,.62,.35,1,k=>{crowd(k,0,2.9,1,170,420,.35);for(let i=0;i<150;i++)k.n('bandpass',rnd(900,2100),900,1.6,.15+Math.random()*2.6,.02,rnd(.3,.9),.001,null,rnd(-.95,.95));for(let i=0;i<3;i++)k.s('sine',rnd(1700,2100),rnd(2500,3000),.4+i*.6,.3,.1,.05,null,rnd(-.8,.8))}],
ooh:[1.4,1.4,.5,.35,1,k=>crowd(k,0,1.2,1,130,250,.25)],
victory:[3,1.8,.75,.45,1,k=>{const o=k.f('lowpass',2600,.7);[[392,0,.16],[392,.17,.16],[523,.34,.3],[659,.64,.16],[784,.82,1.7],[659,.82,1.7],[523,.82,1.7],[1047,1.15,1.5]].forEach(([f,t,d])=>{for(const m of[1,1.006,.5])k.s('sawtooth',f*m,f*m,t,d+.12,.3,.015,o)});for(const t of[0,.34,.82]){k.s('sine',130,40,t,.3,1.3);k.n('highpass',4000,6000,.7,t,.5,.35)}}],
tick:[.12,1.4,.5,.1,1,k=>{k.s('triangle',1400,1100,0,.05,1);k.n('bandpass',2600,2000,3,0,.02,1)}],
beat:[.5,2,.62,0,1,k=>{k.s('sine',78,38,0,.14,1.4,.008);k.s('sine',64,34,.19,.16,1,.008)}],
zap:[.35,1.6,.2,.2,3,k=>{k.zap(0,.28,14,1)}],
// --- menus ---
mv:[.09,1.4,.36,.05,1,k=>{k.s('triangle',620,430,0,.05,1);k.n('bandpass',2600,1800,2,0,.02,.9)}],
ok:[.4,1.7,.55,.2,1,k=>{k.s('sine',170,55,0,.13,1.2);k.s('square',523,523,0,.09,.3);k.s('square',1047,1047,.06,.2,.3);k.n('highpass',3500,6500,.7,0,.12,.5)}],
no:[.28,1.5,.45,.12,1,k=>{k.s('square',392,196,0,.18,.4);k.n('bandpass',1200,350,1,0,.15,.9)}],
lock:[.9,2.6,.8,.4,1,k=>{k.s('sine',180,34,0,.42,1.7);k.n('bandpass',1600,250,.8,0,.2,1.5);[262,392,523,784].forEach(f=>k.s('sawtooth',f,f,.01,.6,.22));k.n('highpass',5000,8500,.7,0,.35,.4)}],
vs:[1.7,3.4,.95,.5,1,k=>{k.n('bandpass',250,5200,.9,0,.34,1.4,.32);for(const t of[.34,.52]){k.s('sine',165,26,t,.7,1.9);k.n('lowpass',5000,90,.7,t,.7,1.6);k.n('highpass',3000,2500,.7,t,.03,1.2)}[98,147,196].forEach(f=>k.s('sawtooth',f,f,.52,.95,.3))}],
pause:[.4,1.3,.5,.2,1,k=>{k.s('triangle',784,523,0,.16,.8);k.s('triangle',523,392,.1,.22,.8)}],
// --- ambiances en boucle ---
amb0:[7,1,.3,0,1,k=>{for(let i=0;i<8;i++)k.n('lowpass',260,240,.6,i*.85-.0,1.9,1.2,.8);for(let i=0;i<14;i++)k.s('sawtooth',100,100,i*.5,.75,.05,.2,k.f('bandpass',1700,3,1));k.zap(3.1,.25,6,.16)}],
amb1:[7,1,.34,0,1,k=>{for(let i=0;i<8;i++)k.n('bandpass',rnd(300,480),rnd(260,560),.6,i*.85,2,1.6,.9,null,rnd(-.5,.5));for(const t of[.7,1.05,2.9,4.6,4.85,5.1]){const f=rnd(2600,3900),p=rnd(-.9,.9);k.s('sine',f,f*1.25,t,.09,.12,.02,null,p);k.s('sine',f*1.2,f*.9,t+.1,.1,.12,.02,null,p)}}],
amb2:[7,1,.34,0,1,k=>{for(let i=0;i<8;i++){k.n('lowpass',170,150,.7,i*.85,2,2.4,.9);k.n('bandpass',rnd(500,800),rnd(400,900),.7,i*.85,2,.6,.9,null,rnd(-.6,.6))}k.s('sine',300,294,1.6,1.1,.09,.2,null,-.7);k.s('sine',380,372,1.6,1.1,.09,.2,null,-.7)}]};

// un calcul de son abandonné au bout de 5 s
const vite=p=>Promise.race([p,new Promise((_,x)=>setTimeout(()=>x(Error('son trop long')),5000))]);
async function rendre(nom){const[du,dr,vol,,va,fn]=SON[nom],loop=nom.startsWith('amb');BUF[nom]=[];
 for(let v=0;v<va;v++){const c=new OfflineAudioContext(2,Math.ceil(du*SR),SR);fn(kit(c));const b=await vite(c.startRendering());
  const ch=[b.getChannelData(0),b.getChannelData(1)];let pk=0;for(const d of ch)for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]));
  // saturation douce, volume calibré, fin sans clic
  const n=ch[0].length,m=Math.tanh(dr),fo=Math.min(n,SR*.012|0);for(const d of ch){for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/pk*dr)/m*vol;if(!loop)for(let i=0;i<fo;i++)d[n-1-i]*=i/fo}
  if(loop){const x=SR|0,q=new AudioBuffer({length:n-x,sampleRate:SR,numberOfChannels:2});ch.forEach((d,j)=>{const o=q.getChannelData(j);for(let i=0;i<n-x;i++)o[i]=i<x?d[i]*(i/x)+d[n-x+i]*(1-i/x):d[i]});BUF[nom].push(q)}else BUF[nom].push(b)}}
// par petits groupes, les sons des coups d'abord : 76 calculs à la fois bloquaient Safari
async function preparerSons(){const tard=k=>/^amb/.test(k)?2:/^(sp_|pr_|ph_|glisse|splat|sifflet)/.test(k)?1:0,f=Object.keys(SON).sort((a,b)=>tard(a)-tard(b));
 const un=async()=>{while(f.length){const k=f.shift();try{await rendre(k)}catch(e){console.warn('son',k,e.message)}}};await Promise.all([un(),un(),un()])}

// ---- Lecture : x = position dans le décor (stéréo), r = vitesse, v = volume ----
const lastS={},FIXE=/^(parry|ready|heart|victory|bell|gong|super|charge|ok|mv|no|pause|lock|kiss|tope|splat|sifflet|glisse|charge2|pr_|ph_|sp_)/;
function snd(k,x,o={}){if(FAST||!AC||!BUF[k]||!BUF[k].length)return null;const n=AC.currentTime;if(n-(lastS[k]||-1)<.03)return null;lastS[k]=n;
 const s=AC.createBufferSource(),v=AC.createGain(),p=AC.createStereoPanner();s.buffer=BUF[k][Math.random()*BUF[k].length|0];s.playbackRate.value=(o.r||1)*(FIXE.test(k)||k.startsWith('v_')?1:rnd(.94,1.06));v.gain.value=o.v||1;
 p.pan.value=x==null?0:clamp((x-cam.x)/W*1.5-.75,-.8,.8);s.connect(v).connect(p).connect(SFX);const rv=SON[k]?SON[k][3]:.14;if(rv){const e=AC.createGain();e.gain.value=rv;p.connect(e).connect(REV)}s.start(n+(o.t||0));
 if(/^(heavy|crush|boom|splat|crater|ko|super|beam|brk|parry|vs)$/.test(k))baisser(k==='heavy'?.6:.28,k==='heavy'?.25:k==='super'||k==='ko'?1.3:.7);return s}
// La musique s'efface un instant derrière les gros coups
function baisser(a,du){const g=DUCK.gain,n=AC.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(a,n,.012);g.setTargetAtTime(1,n+du,.22)}
let ambI=null,ambS=null;
function ambiance(i){ambI=i;if(ambS){try{ambS.stop()}catch(e){}ambS=null}if(!AC||i==null||!BUF['amb'+i%3])return;ambS=AC.createBufferSource();ambS.buffer=BUF['amb'+i%3][0];ambS.loop=true;ambS.connect(AMBG);ambS.start()}
// Sons continus du combat : pas, cœur qui bat, chrono
function sonsCombat(dt){if(FAST||M.phase!=='fight')return;
 for(const f of P)if(f.st==='walk'){f.sd=(f.sd||0)+Math.abs(f.vx)*dt;if(f.sd>66){f.sd=0;snd('step'+M.stage%3,f.x)}}
 if(P.some(f=>f.hp>0&&f.hp<HP*.2)){M.hb=(M.hb||0)-dt;if(M.hb<=0){M.hb=.95;snd('beat')}}
 if(!M.train&&O.time&&M.tm<=10){const s=Math.ceil(M.tm);if(s!==M.ts){M.ts=s;snd('tick',null,{r:s<4?1.35:1})}}}

// ===================== VOIX DES PERSOS =====================
// a : cris d'attaque, h : douleurs (la dernière = K.O.), k : K.O., c : cri d'ulti
const VX={};for(const id of['nail','aglae','lucie','leo','axel','melie','olivia','lison','lucas','rosalie'])for(const k of'ahcw')VX[id+'_'+k]='';
Object.assign(VX,{/*__VOIX__*/});
function couper(b){const d=b.getChannelData(0),w=SR*.01|0,e=[];let mx=0;for(let i=0;i+w<=d.length;i+=w){let q=0;for(let j=0;j<w;j++)q+=d[i+j]*d[i+j];e.push(Math.sqrt(q/w));mx=Math.max(mx,e[e.length-1])}
 if(mx<.012)return[];const fond=[...e].sort((x,y)=>x-y)[e.length*.2|0],seuil=Math.max(mx*.1,Math.min(fond*3,mx*.4));
 const s=[];let a=-1,z=0;e.forEach((v,i)=>{if(v>seuil){if(a<0)a=i;z=i}else if(a>=0&&i-z>14){s.push([a,z]);a=-1}});if(a>=0)s.push([a,z]);
 return s.filter(([x,y])=>y-x>7).map(([x,y])=>extrait(d,Math.max(0,(x-1)*w),Math.min(d.length,(y+4)*w)))}
function extrait(d,x,y){x|=0;y|=0;const n=y-x,b=new AudioBuffer({length:n,sampleRate:SR,numberOfChannels:1});b.de=x;b.a=y;const o=b.getChannelData(0);let p=.001;for(let i=x;i<y;i++)p=Math.max(p,Math.abs(d[i]));
 for(let i=0;i<n;i++)o[i]=Math.tanh(d[x+i]/p*1.5)/Math.tanh(1.5)*.85*Math.min(1,i/120,(n-1-i)/900);return b}
const octets=d=>{const s=atob(d.split(',')[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
// Découpe un enregistrement en cris et les donne au perso
// lit directement un fichier WAV 16 bits, sans attendre le décodeur du navigateur
function wav(buf){const d=new DataView(buf);if(buf.byteLength<44||d.getUint32(0)!==0x52494646)return null;let p=12,f=null;while(p+8<=buf.byteLength){const id=d.getUint32(p),n=d.getUint32(p+4,true);if(id===0x666d7420)f={t:d.getUint16(p+8,true),c:d.getUint16(p+10,true),r:d.getUint32(p+12,true),b:d.getUint16(p+22,true)};
  else if(id===0x64617461){if(!f||f.b!==16||f.t!==1)return null;const m=Math.min(n,buf.byteLength-p-8)/2/f.c|0,k=SR/f.r,L=Math.max(1,m*k|0),o=new AudioBuffer({length:L,sampleRate:SR,numberOfChannels:1}),x=o.getChannelData(0);for(let i=0;i<L;i++){const j=i/k,a=j|0,b=Math.min(a+1,m-1),q=j-a;x[i]=(d.getInt16(p+8+a*2*f.c,true)*(1-q)+d.getInt16(p+8+b*2*f.c,true)*q)/32768}return o}p+=8+n+(n&1)}return null}
async function poserVoix(k,buf){const b=(wav(buf)||await vite(new OfflineAudioContext(1,1,SR).decodeAudioData(buf))),[id,t]=k.split('_');if(k==='uss'){BUF.v_uss=[extrait(b.getChannelData(0),0,b.length)];return 1}const g=couper(b);if(!g.length)return 0;
 if(t==='a'){const o=[...g].sort((x,y)=>x.duration-y.duration),n=Math.ceil(o.length/2);BUF['v_'+id+'_a']=o.slice(0,n);BUF['v_'+id+'_f']=o.slice(n).length?o.slice(n):o}
 else if(t==='h'){BUF['v_'+id+'_k']=[g[g.length-1]];BUF['v_'+id+'_h']=g.length>1?g.slice(0,-1):g}
 else{const d=b.getChannelData(0),x=g[0].de,y=g[g.length-1].a;BUF['v_'+k]=[extrait(d,x,y)];return 1}return g.length}
async function preparerVoix(){for(const k in VX){if(!VX[k].startsWith('data:'))continue;try{await poserVoix(k,octets(VX[k]))}catch(e){console.warn('voix',k,e)}}}
// Un perso ne crie jamais par-dessus lui-même : le nouveau cri coupe l'ancien
function cri(f,k,chance=1,id=f.id){if(FAST||!O.voice||Math.random()>chance||!BUF['v_'+id+'_'+k])return false;if(!AC)return false;
 if(f.vs){if(k==='a'&&AC.currentTime<f.vf)return false;try{f.vs.stop()}catch(e){}}
 const r=rnd(.97,1.03)*(f.sk&&f.sk.endsWith('_n')?.9:1);f.vs=snd('v_'+id+'_'+k,f.x,{v:O.voice/10*(k==='c'?1.25:.95),r:k==='c'||k==='w'?1:r});if(f.vs)f.vf=AC.currentTime+f.vs.buffer.duration;return true}
// Le même "uss" à chaque coup porté, pour tous les persos, jamais sur les ultis
function uss(f){if(!FAST&&O.voice&&BUF.v_uss)snd('v_uss',f.x,{v:O.voice/10*1.1,r:1})}
