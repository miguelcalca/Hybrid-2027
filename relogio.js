// Relógio: lê os tempos de cada treino e abre já preparado
(()=>{
const T_="(?:\\d+(?:-\\d+)?'(?:\\d+\")?|\\d+(?:-\\d+)?\"|\\d:\\d\\d)",RX=(s,f)=>new RegExp(s.replace(/~/g,T_),f);
const sec=t=>{let m=/^(\d):(\d\d)$/.exec(t);if(m)return m[1]*60+ +m[2];m=/^(\d+)'(\d+)"$/.exec(t);if(m)return m[1]*60+ +m[2];m=/^(?:\d+-)?(\d+)(['"])$/.exec(t);return m?m[1]*(m[2]=="'"?60:1):0};
const sp=(t,q)=>{const o=[];let d=0,s=0;for(let i=0;i<t.length;i++){const c=t[i];if(c=='(')d++;else if(c==')'&&d)d--;else if(!d&&t.startsWith(q,i)){o.push(t.slice(s,i));s=i+q.length;i+=q.length-1}}o.push(t.slice(s));return o.map(x=>x.trim()).filter(Boolean)};
const W=(n,s,v)=>({k:'w',n,s,v}),D=(s,v)=>({k:'r',n:'Descanso',s,v}),H=(n,v)=>({k:'m',n,v});
const lim=t=>t.replace(/\s*\(Score:[^)]*\)/g,'').replace(/[.;]\s+(?:Score|Respiração|Sem |Volume|Mãos|Entrar|Em cada|Treina|Os \d|Acabar)[\s\S]*$/,'').trim();
const cp=x=>x.charAt(0).toUpperCase()+x.slice(1);
// "3' Remo + 10 band pull-aparts + 4×5" Isometria + 20"/lado Copenhagen" em passos
function parte(p,v){let m=RX('^(\\d+)×(~)(?:/(lado|perna))?\\s+(.*)$').exec(p);
 if(m){const o=[],n=+m[1],r=RX(', (~) (?:fácil|a andar)').exec(m[4]),d=r?sec(r[1]):/isometri/i.test(m[4])?20:40,l=cp(m[4].replace(RX(', ~ (?:fácil|a andar).*$'),''));for(let i=0;i<n;i++){o.push(W(l,sec(m[2]),(v?v+' · ':'')+'Rep '+(i+1)+' de '+n));if(i<n-1)o.push(D(d))}return o}
 m=RX('^(~)(?:/(lado|perna))?\\s+(?:de )?(.*)$').exec(p);
 if(m)return m[2]?['1.º','2.º'].map(q=>W(cp(m[3])+' · '+q+' '+(m[2]=='perna'?'perna':'lado').replace('perna','lado'),sec(m[1]),v)):[W(cp(m[3].replace(/^a (?=\d)/,'Contínuo a ')),sec(m[1]),v)];
 return[H(p,v)]}
function cadeia(t,v){let ps=sp(t,' + ');ps=ps.flatMap(p=>{const o=[];sp(p,', ').forEach(x=>{if(o.length&&(!/^\d/.test(x)||RX('^~ (?:fácil|a andar)').test(x)))o[o.length-1]+=', '+x;else o.push(x)});return o});
 const o=[];ps.forEach(p=>parte(p,v).forEach(s=>{const u=o[o.length-1];if(s.k=='m'&&u&&u.k=='m')u.n+='\n'+s.n;else o.push(s)}));return o}
const rep=(n,f,d,nome)=>{const o=[];for(let i=0;i<n;i++){o.push(...f((nome||'Série')+' '+(i+1)+' de '+n,i));if(d&&i<n-1)o.push(D(d,'Entre '+({Ronda:'rondas',Volta:'voltas',Bloco:'blocos',Rep:'repetições',Intervalo:'intervalos',Tentativa:'tentativas',AMRAP:'AMRAPs'}[nome]||'séries')))}return o};
function linha(l,ctx){
 const pre=/^([A-H]\d?\))\s*/.exec(l),b=lim(pre?l.slice(pre[0].length):l);let m;
 const c=sp(b,': '),cab=c.length>1?c[0]:'',cor=c.length>1?c.slice(1).join(': '):b;
 if(m=RX('^Descanso:?\\s*(~)(.*)$').exec(b)){const f=/depois finisher For Time: (.*)$/.exec(b);return[D(sec(m[1]))].concat(f?[H(sp(f[1],' + ').join('\n'),'Finisher, contra o tempo')]:[])}
 if(/^Simulação/.test(cab)){const ps=sp(cor,' + ');return ps.map((x,i)=>H(x,'Passo '+(i+1)+' de '+ps.length))}
 if(/^TESTE 2k/.test(b))return[H(sp(b,' · ')[0],'Contra o tempo')];
 if(/^(Aquec|Pré-força|Arref)/.test(b))return cadeia(cab?cor:b.replace(/^(?:Aquec|Arref)\.?\s*/,''));
 if(/^Aproximação/.test(b))return sp(cor,', ').map((p,i,a)=>H(sp(p,' → ').join('\n'),'Aproximação '+(i+1)+' de '+a.length));
 if(/^Arrefecimento|^Build-up/.test(b)&&cab)return cadeia(cor);
 if(m=RX('(\\d+)×\\((~) ON([^/]*)/ (~) OFF\\)').exec(b)){const w=sec(m[2]),r=sec(m[4]),n=cp((cab||'Trabalho')+(m[3].trim()?' '+m[3].trim():'')+(b.slice(m.index+m[0].length).match(/^ @ [^.]*/)||[''])[0]);return rep(+m[1],v=>[W(n,w,v)],r,'Intervalo')}
 if(m=/^EMOM (\d+)'/.exec(b)){const its=cor.split(/(?:^|\s)\d\) /).map(x=>x.trim()).filter(Boolean),o=[];for(let i=0;i<+m[1];i++){const x=its[i%its.length]||'Trabalho',q=RX('^(~) (?:de )?(.*)$').exec(x),v='Minuto '+(i+1)+' de '+m[1];
   if(q&&sec(q[1])<60){o.push(W(cp(q[2]),sec(q[1]),v));o.push(Object.assign(D(60-sec(q[1]),v)))}else o.push(W(x,60,v+' · o que sobrar é descanso'))}
   if(o.length&&o[o.length-1].k=='r')o.pop();return o}
 if(m=RX('[Aa] cada (~) × (\\d+)').exec(b)){const s=sec(m[1]),L=ctx.let,q=c.length>1?cor:'';let seq=null;
   if(/\b[A-D]{2,}\b/.test(b)){if(/\+/.test(q)){seq=[];sp(q,', ').forEach(z=>{const r=RX('^\\+(~) de descanso').exec(z);r?seq.push(sec(r[1])):seq.push(...z.replace(/[^A-D]/g,''))})}else{const u=/\b([A-D]{2,}) × (\d+)/.exec(b);if(u)seq=[...u[1].repeat(+u[2])]}}
   if(seq){let i=0;const n=seq.filter(x=>typeof x=='string').length;return seq.map(x=>typeof x=='number'?D(x):W(x+' · '+(L[x]||''),s,'Janela '+(++i)+' de '+n))}
   const nm=cp(b.slice(0,m.index).trim()),tx=[nm,q||ctx.det.join('\n')].filter(Boolean).join(': ');return rep(+m[2],v=>[W(tx||'Trabalho',s,v+' · o que sobrar é descanso')],0,'Janela')}
 if(m=RX("(\\d+)×(~) AMRAP, descanso (~)").exec(b)){const K=Object.keys(ctx.let);return rep(+m[1],(v,i)=>{const k=K[i%K.length];return[W(k?k+' · '+ctx.let[k]:'AMRAP',sec(m[2]),v)]},sec(m[3]),'AMRAP')}
 if(/^TESTE 5RM/.test(b))return rep(4,v=>[H(sp(b,' · ')[0].replace('TESTE ','')+'\n5 reps limpas',v)],180,'Tentativa').map(x=>x.k=='r'?Object.assign(x,{v:'Se já acabaste, passa ao bloco seguinte'}):x);
 if(m=/(\d+) voltas?\b/.exec(cab)){if(/ → /.test(cor)){const ps=sp(cor,' → ');return rep(+m[1],(v,i)=>ps.flatMap(p=>RX('^~$').test(p)?[D(sec(p),v)]:parte(p,v)),0,'Volta')}}
 if(m=/(\d+) (volta|ronda|série|blocos de)s?\b/.exec(cab)){const r=RX('descanso (~)').exec(cab),st=cadeia(cor);
   return rep(+m[1],v=>st.some(x=>x.k!='m')?cadeia(cor,v):[H(sp(cor,' + ').join('\n'),v)],r?sec(r[1]):0,m[2]=='ronda'?'Ronda':m[2]=='volta'?'Volta':'Série')}
 if(m=RX('^(\\d+) blocos de (\\d+)×([^,]+), descanso (~) entre [^ ]+ e (~) entre blocos').exec(b))return rep(+m[1],(v)=>rep(+m[2],u=>[H(m[3],v+' · '+u)],sec(m[4]),'Rep'),sec(m[5]),'Bloco');
 if(m=/(\d+)×\(/.exec(b)){let d=1,j=m.index+m[0].length;const a=j;for(;j<b.length&&d;j++){if(b[j]=='(')d++;if(b[j]==')')d--}const dentro=b.slice(a,j-1),r=RX('(?:descanso (~)|(~) de descanso)').exec(b.slice(j)),ps=sp(dentro,', ');
   return rep(+m[1],v=>{const o=[];ps.forEach(p=>{const q=RX('^(~) de pausa').exec(p);if(q)o.push(Object.assign(D(sec(q[1]),v),{n:'Pausa'}));else o.push(H(sp(p,' + ').join('\n'),v))});return o},r?sec(r[1]||r[2]):0)}
 if(RX('^~').test(cab?cor:b)&&!/\d×/.test((cab?cor:b).split(' ')[0]))return cadeia(cab?cor:b);
 if((m=RX("^(.*?)\\s(~)$").exec(cab))&&/Mobilidade/.test(cab))return[W(m[1]+': '+cor,sec(m[2]))];
 if(m=RX('^(.*?) (~)$').exec(b))if(/^Mobilidade/.test(b))return[W(m[1],sec(m[2]))];
 if(m=/(?:^|\s)(\d+)×(\S+?)(?:,?\s+(.*))?$/.exec(b)){m[3]=m[3]||'';const r=RX('(?:descanso (~)|, (~) (?:a andar|de descanso))').exec(b),tx=(sp(m[3],', ')[0]||'').replace(/^descanso .*$/,''),t=RX('^(~)(?:/(perna|lado))?$').exec(m[2]),nm=[(/^Séries/.test(cab)?ctx.cab:cab||b.slice(0,m.index)).trim().replace(/,$/,''),(t?tx:(m[2]+' '+tx).trim())].filter(Boolean).join('\n');
   return rep(+m[1],v=>t?(t[2]?['1.º lado','2.º lado'].map(q=>W(nm+' · '+q,sec(t[1]),v)):[W(nm,sec(t[1]),v)]):[H(nm,v)],r?sec(r[1]||r[2]):0)}
 if(!cab&&sp(b,' + ').length<2&&!/for time|TESTE|\d/i.test(b))return[];
 return[H(sp(cab?cor:b,' + ').join('\n'),/TESTE|for time/i.test(b)?'Contra o tempo':'')]}
const CAB=RX("^(?:[A-H]\\d?\\)|Aquec|Pré-força|Arref|Extra|Séries(?! de)|Aproximação|Descanso(?! total)|\\d+ (?:voltas|rondas)|\\d+×~ AMRAP|A cada|~ (?:a|em|de) )");
function blocos(d){const ls=String(d).split('\n').map(x=>x.trim()).filter(Boolean),o=[];const PL=ls.map((l,i)=>/^(?:[A-H]\d?\)|Aquec|Pré-força|Arref|Reativo|Potência)/.test(l)?i:-1).filter(i=>i>=0);let cab='',amr=false;
 ls.forEach((l,i)=>{if(!CAB.test(l))return;if(amr&&/^[A-D]\) /.test(l))return;
  const ctx={let:{},det:[],cab:cab.replace(/^[A-H]\d?\)\s*/,'')};if(/^A cada|AMRAP/.test(l)||/^[A-H]\d?\) A cada/.test(l)){amr=/AMRAP/.test(l);for(let j=i+1;j<ls.length;j++){const q=/^([A-D])(?::|\)) (.*)$/.exec(ls[j]);if(q&&(amr||/^[A-D]:/.test(ls[j]))){ctx.let[q[1]]=q[2]}else if(CAB.test(ls[j])||/^(Objetivo|Transi|Total|Cad)/.test(ls[j]))break;else ctx.det.push(ls[j])}}
  let ps=[];try{ps=linha(l,ctx)}catch(e){ps=[]}
  if(/^[A-H]\d?\)/.test(l)){cab=lim(sp(l,' · ')[0]);const nx=ls[i+1]||'';if(/^(Séries|Aproximação|Ativação)/.test(nx)&&!/\d×|→|TESTE/.test(l))ps=[]}
  if(!ps.length)return;
  const nome=/^(Séries|Aproximação)/.test(l)?cab+' · '+sp(l,': ')[0]:sp(lim(l),': ')[0];
  o.push({src:/^(Séries|Aproximação)/.test(l)?cab:l,pk:PL.indexOf(i),nome:nome.length>60?nome.slice(0,58)+'…':nome,ps})});
 return o}
window.RELOGIO_BLOCOS=blocos;

document.head.insertAdjacentHTML('beforeend',`<style>
.rb{border:0;border-radius:999px;background:var(--ac);color:var(--bg);font-weight:700;font-size:13px;padding:6px 12px;letter-spacing:0;text-transform:none}
.bkh .rb{float:right;margin:0 0 4px 8px;padding:5px 11px}
.rt{width:100%;margin-top:8px;padding:11px;font-size:15px}
#rl{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;padding:18px;padding-top:calc(18px + env(safe-area-inset-top,0px));padding-bottom:calc(18px + env(safe-area-inset-bottom,0px));background:#0e171e;color:#fff;transition:background .2s;overflow:auto}
#rl[hidden]{display:none}#rl.w{background:#0f5a32}#rl.r{background:#0b4a6b}#rl.m{background:#1b2a35}#rl.z{background:#5a3d0a}
#rl button{border:0;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-weight:700;padding:14px 8px}
#rl .x{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;font-weight:600}#rl .x button{padding:8px 14px;flex:none}#rl .x span{flex:1}
#rl .c{flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;gap:8px;min-height:240px}
#rl .e{font-size:17px;font-weight:700}#rl .n{font-size:25px;font-weight:700;line-height:1.2;white-space:pre-line;overflow-wrap:anywhere}#rl .n.l{font-size:18px}
#rl .h{font-size:min(30vw,150px);line-height:1;font-weight:800;font-variant-numeric:tabular-nums}
#rl .q{font-size:34px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}#rl .q:empty,#rl .e:empty{display:none}
#rl .p{background:rgba(0,0,0,.28);border-radius:14px;padding:12px 14px;margin:10px 0;line-height:1.3}#rl .p:empty{display:none}#rl .p small{display:block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.75}#rl .p b{display:block;font-size:19px}#rl .p i{display:block;font-style:normal;font-size:15px;opacity:.85;margin-top:5px}
@media(max-height:700px){#rl .c{min-height:200px;gap:4px}#rl .h{font-size:min(24vw,110px)}#rl .n{font-size:20px}#rl .n.l{font-size:16px}#rl .q{font-size:28px}#rl .go{padding:15px}#rl .g1 button{padding:11px 6px}}
#rl .g1{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px}#rl .go{width:100%;background:#fff;color:#0e171e;padding:20px;font-size:20px}
#rf label{color:inherit}</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="rl" hidden role="dialog" aria-label="Relógio"><div class="x"><span id="rlb"></span><button id="rlv"></button><button id="rlx">Fechar</button></div><div class="c"><div class="q" id="rlq"></div><div class="e" id="rle"></div><div class="h" id="rlh"></div><div class="n" id="rln"></div></div><div class="p" id="rlp"></div><div class="g1"><button id="rl1" aria-label="Passo anterior">Anterior</button><button id="rl2">−10"</button><button id="rl3">+10"</button><button id="rl4" aria-label="Passo seguinte">Saltar</button></div><button class="go" id="rlg"></button></div>`);
const q=i=>document.getElementById(i),RL=q('rl');let P=[],I=0,fim=0,ini=0,pausa=0,tm=0,us=-1,sg=-1,rs=0,TV={},mex=false,ac=null,ID=null,acabou=false;
const som=(f,ms,g)=>{try{const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.value=f;a.gain.setValueAtTime(g||.25,t);a.gain.exponentialRampToValueAtTime(.001,t+ms/1000);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+ms/1000)}catch(e){}};
const vib=x=>{try{navigator.vibrate&&navigator.vibrate(x)}catch(e){}};
let wl=null;const ecra=on=>{try{if(window.App&&App.ecra)App.ecra(on);else if(on&&navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>wl=w).catch(()=>{});else if(wl){wl.release();wl=null}}catch(e){}};
const mm=s=>{s=Math.max(0,s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function junta(bs,de){const o=[];bs.slice(de).forEach((b,i)=>{const ant=i?bs[de+i-1].ps.slice(-1)[0]:null,p0=b.ps[0];
 if(i&&p0.k!='r'&&!(ant&&ant.k=='r'))o.push({k:'m',n:b.nome,v:'A seguir',go:'Começar',b:b.nome});
 if((!i||(!(ant&&ant.k=='r')&&p0.k!='r'))&&p0.k=='w')o.push({k:'z',n:p0.n,s:i?5:10,v:'Prepara-te',b:b.nome});
 const sg=bs[de+i+1];b.ps.forEach((p,y)=>o.push(Object.assign({b:b.nome,pk:b.pk},p,p.k=='r'&&!p.v&&sg&&y==b.ps.length-1?{v:'Antes do '+sg.nome}:{})))});return o}
// Tempo de cada ronda: vai para as notas do exercício (menos nas corridas)
const rd=p=>{const m=p&&p.k!='r'&&p.k!='z'&&/^Ronda (\d+) de \d+/.exec(p.v||'');return m?+m[1]:p&&p.k=='m'&&p.v=='Contra o tempo'?1:0};
const igual=(a,b)=>rd(a)&&rd(a)==rd(b)&&a.b==b.b;
function guarda(p){const n=rd(p);if(!ID||!n||!rs)return;const[w,i,j]=ID.split('-').map(Number);if(DAYS[w][i][2][j].t=='r')return;
 const k=p.b+'|'+p.pk,L=(TV[k]||(TV[k]=[]));L[n-1]=mm(Math.round((Date.now()-rs)/1000));const tx='Tempos: '+Array.from(L,x=>x||'-').join(' · ');
 const junta1=v=>/Tempos: [^\n]*/.test(v||'')?v.replace(/Tempos: [^\n]*/,tx):(v?v+'\n':'')+tx;
 if(p.pk>=0){const o=(S.p||(S.p={}))[ID]||(S.p[ID]={});const c=o[p.pk]||(o[p.pk]={});c.n=junta1(c.n)}else S.l[ID]=junta1(S.l[ID]);mex=true;save();DBW(ID)}
const passa=t0=>{const p=P[I];let x=I+1;if(rd(p)&&!igual(p,P[x]))guarda(p);vai(x,t0)};
// Voz: na app usa a voz do telemóvel
const VK='hyb27_voz';let voz=true,cal=0;try{voz=localStorage.getItem(VK)!='0'}catch(e){}
const temVoz=()=>!!((window.App&&App.fala)||window.speechSynthesis);
function fala(t){if(!voz||!t)return;try{if(window.App&&App.fala){App.fala(t);clearTimeout(cal);cal=setTimeout(()=>{try{App.calar()}catch(e){}},1500+t.length*85)}else if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-PT';speechSynthesis.speak(u)}}catch(e){}}
const dito=t=>t.split('\n').map(x=>x.replace(/\([^)]*\)/g,'').replace(/\s*@.*$/,'').replace(/^\d+×(?=\d)/,'').replace(/\bBBJ\b/g,'burpee broad jumps').replace(/\bDB\s+/g,'').replace(/\bKB\b/g,'kettlebell').replace(/\bMB\b/g,'bola').replace(/(\d+(?:,\d+)?)k\b/g,'$1 quilómetros').replace(/(\d+(?:,\d+)?)m\b/g,'$1 metros').replace(/\bk?cal\b/g,'calorias').replace(/\/(lado|perna|braço)/g,' por $1').replace(/\bZ1\b/g,'fácil').replace(/1\.º lado/,'primeiro lado').replace(/2\.º lado/,'segundo lado').replace(/\bRace\b.*$/,'').replace(/ · /g,', ').trim()).filter(Boolean).join(', ');
const dura=s=>s<60?s+' segundos':Math.floor(s/60)+(s<120?' minuto':' minutos')+(s%60?' e '+s%60:'');
function anuncia(i){const p=P[i],a=P[i-1];let u=null;for(let j=i-1;j>=0&&!u;j--)if(P[j].k=='w'||P[j].k=='m')u=P[j];const nv=(/^(Ronda|Volta) \d+ de \d+/.exec(p.v||'')||[])[0],av=(/^(Ronda|Volta) \d+ de \d+/.exec(u&&u.b==p.b&&u.v||'')||[])[0];
 if(p.k=='z')return fala('Prepara-te. '+dito(p.n));
 if(p.k=='r'){const x=P[i+1];return fala('Descanso'+(p.s>=45?', '+dura(p.s):'')+(x&&(!u||x.n!=u.n)?'. A seguir, '+dito(x.n):''))}
 if(p.v=='A seguir')return fala('A seguir, '+dito(p.n));
 if(p.k=='w'&&p.s<=10)return;if(a&&a.k=='z')return;
 fala((nv&&nv!=av?nv+'. ':'')+dito(p.n))}
function vai(i,t0){const ant=P[I],vinha=i==I+1&&!RL.hidden;I=i;us=-1;if(I>=P.length)return final();const p=P[I];ini=t0||Date.now();fim=p.s?ini+p.s*1000:0;if(pausa)pausa=Date.now();if(rd(p)&&!(vinha&&igual(ant,p)))rs=ini;setTimeout(()=>{if(P[I]==p&&!acabou)anuncia(I)},p.k=='m'?60:700);
 if(p.k=='w'){som(1175,650,.35);vib(500)}else if(p.k=='r'){som(440,650,.35);vib([150,100,150])}pinta()}
// Contagem "Ronda 1/3": nos descansos mostra a ronda que acabou de ser feita
const ct=p=>p&&p.v&&/\d+ de \d+/.test(p.v)?p.v.replace(/ · o que sobrar.*$/,'').replace(/(\d+) de (\d+)/g,'$1/$2'):'';
const cont=i=>{const p=P[i];if(!p||p.k=='z')return ct(P[i+1]);if(ct(p)||p.k!='r')return ct(p);const a=P[i-1];return a&&a.b==p.b?ct(a):''};
const vv=n=>PZ(n).replace(/<[^>]*>/g,'');
const nx=i=>{const p=P[i];return(p.s?mm(p.s)+' ':'')+vv(p.n).split('\n').join(' + ')};
function seg(i){const o=q('rlp');o.textContent='';const x=[];for(let j=i+1;j<P.length&&x.length<2;j++)if(P[j].k!='z')x.push(j);
 const el=(t,s)=>{const e=document.createElement(t);e.textContent=s;o.append(e)};el('small','A seguir');if(!x.length)return el('b','Fim do treino');
 const c=j=>P[j].k!='r'&&cont(j)&&cont(j)!=cont(i)?' · '+cont(j):'';el('b',nx(x[0])+c(x[0]));if(x[1])el('i','Depois: '+nx(x[1])+c(x[1]))}
function final(){acabou=true;clearInterval(tm);tm=0;ecra(false);RL.className='m';fala('Treino terminado');som(880,300);setTimeout(()=>som(1175,700,.35),320);vib([200,100,200,100,400]);
 q('rlb').textContent='';q('rlq').textContent='';q('rle').textContent='Terminado';q('rlh').textContent='✓';q('rln').textContent=Object.keys(TV).map(k=>k.split('|')[0]+'\n'+Array.from(TV[k],x=>x||'-').join(' · ')).join('\n');q('rln').className='n l';q('rlp').textContent='';q('rlg').textContent=ID?'Marcar treino como feito':'Fechar'}
function pinta(){if(acabou)return;const p=P[I],ag=pausa||Date.now(),s=p.s?Math.ceil((fim-ag)/1000):Math.floor((ag-ini)/1000);
 RL.className=p.k;q('rlb').textContent=p.b||'';q('rlq').textContent=cont(I);q('rle').textContent=ct(p)?(/o que sobrar/.test(p.v)?'O que sobrar é descanso':''):p.v||'';const h=mm(s);q('rlh').textContent=h;
 const nn=vv(p.n);q('rln').textContent=nn;q('rln').className='n'+(nn.length>70?' l':'');if(sg!=I||!q('rlp').textContent){sg=I;seg(I)}
 q('rlg').textContent=pausa?'Continuar':p.s?'Pausa':(p.go||'Feito');q('rl2').disabled=q('rl3').disabled=!p.s;q('rl2').style.opacity=q('rl3').style.opacity=p.s?1:.35;return s}
function tick(){if(pausa||acabou)return;let p=P[I];while(p&&p.s&&Date.now()>=fim){const f=fim;passa(f);if(acabou)return;p=P[I]}const s=pinta();if(p.s&&s!=us){us=s;if(s<=3&&s>0){som(880,130);vib(60)}}}
function abre(ps,id){if(!ps.length)return;P=ps;ID=id;sg=-1;I=-1;rs=0;TV={};mex=false;pausa=0;acabou=false;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}RL.hidden=false;document.body.style.overflow='hidden';if(location.hash!='#relogio')location.hash='relogio';ecra(true);clearInterval(tm);tm=setInterval(tick,150);vai(0)}
function fecha(){RL.hidden=true;document.body.style.overflow='';clearInterval(tm);tm=0;ecra(false);clearTimeout(cal);try{window.App&&App.calar?App.calar():window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}if(mex){mex=false;R()}}
const sai=()=>{fecha();if(location.hash=='#relogio')history.back()};
addEventListener('hashchange',()=>{if(location.hash!='#relogio'&&!RL.hidden)fecha()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!RL.hidden&&!acabou){ecra(true);tick()}});
q('rlx').onclick=sai;const vb=()=>{q('rlv').hidden=!temVoz();q('rlv').textContent=voz?'Voz: sim':'Voz: não'};vb();q('rlv').onclick=()=>{voz=!voz;try{localStorage.setItem(VK,voz?'1':'0')}catch(e){}vb();if(!voz)try{window.App&&App.calar?App.calar():speechSynthesis.cancel()}catch(e){}};
q('rl1').onclick=()=>{if(!acabou)vai(Math.max(0,I-1))};q('rl4').onclick=()=>{if(!acabou)vai(I+1)};
q('rl2').onclick=()=>{if(P[I].s&&!acabou){fim-=1e4;tick();if(!acabou)pinta()}};q('rl3').onclick=()=>{if(P[I].s&&!acabou){fim+=1e4;pinta()}};
q('rlg').onclick=()=>{if(acabou){if(ID){S.d[ID]=true;save();DBW(ID);R()}sai();return}if(pausa){const d=Date.now()-pausa;ini+=d;rs+=d;if(fim)fim+=d;pausa=0;pinta();return}if(P[I].s){pausa=Date.now();pinta()}else passa()};
RL.addEventListener('click',e=>e.stopPropagation());

// Relógio livre
q('modes').insertAdjacentHTML('afterend','<div class="row"><button class="rb" id="rlivre">Relógio livre</button></div><section class="day" id="rf" hidden style="margin-bottom:10px"><div class="two"><label>Trabalho (segundos)<input id="rf1" inputmode="numeric" value="40"></label><label>Descanso (segundos)<input id="rf2" inputmode="numeric" value="20"></label><label>Séries por bloco<input id="rf3" inputmode="numeric" value="2"></label><label>Blocos<input id="rf5" inputmode="numeric" value="3"></label><label>Descanso entre blocos (segundos)<input id="rf4" inputmode="numeric" value="180"></label></div><button class="rb rt" id="rf6">Começar</button></section>');
const FK='hyb27_relogio';try{(JSON.parse(localStorage.getItem(FK))||[]).forEach((v,i)=>q('rf'+(i+1)).value=v)}catch(e){}
q('rlivre').onclick=()=>{q('rf').hidden=!q('rf').hidden};
q('rf6').onclick=()=>{const v=[1,2,3,4,5].map(i=>Math.max(0,parseInt(q('rf'+i).value)||0));if(!v[0])return;try{localStorage.setItem(FK,JSON.stringify(v))}catch(e){}const n=Math.min(99,v[2]||1),b=Math.min(50,v[4]||1),ps=[];for(let j=0;j<b;j++){for(let i=0;i<n;i++){ps.push(W('Trabalho',v[0],'Série '+(i+1)+' de '+n+(b>1?' · bloco '+(j+1)+' de '+b:'')));if(v[1]&&i<n-1)ps.push(D(v[1]))}if(v[3]&&j<b-1)ps.push(D(v[3],'Entre blocos'))}abre(junta([{nome:'Relógio livre',ps}],0),null)};

// Botões nos treinos
function deco(){document.querySelectorAll('#grid .s').forEach(s=>{const b=s.querySelector('[data-o]');if(!b)return;const id=b.dataset.o,[w,i,j]=id.split('-').map(Number),x=DAYS[w][i][2][j];if(x.t=='d')return;const bs=blocos(KG(x.d)),dt=s.querySelector('.dt');
 const t=document.createElement('button');t.className='rb rt';t.textContent='▶ Começar o treino com relógio';t.onclick=()=>abre(bs.length?junta(bs,0):[Object.assign(H(x.h),{v:'Cronómetro'})],id);dt.prepend(t);
 const us=new Set();dt.querySelectorAll(':scope>.bk>.bkh').forEach(h=>{const c=h.textContent.trim(),k=c.slice(0,8),n=bs.findIndex((z,y)=>!us.has(y)&&z.src.startsWith(k));if(n<0)return;bs.forEach((z,y)=>{if(z.src==bs[n].src)us.add(y)});const e=document.createElement('button');e.className='rb';e.textContent='▶ Relógio';e.setAttribute('aria-label','Relógio: '+c);e.onclick=()=>abre(junta(bs,n),id);h.prepend(e)})})}
const R0=R;R=function(){R0();deco()};deco();
})();
