#!/usr/bin/env python3
"""Uso: gerar_plano.py artefacto.html
Converte o index.html do artefacto "Hybrid, epoca 2027" no plano.html que a app Android vai buscar.
Nao inclui notas nem registos pessoais."""
import sys,os,time
h=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b):
    global h
    assert h.count(a)==1,(a,h.count(a)); h=h.replace(a,b)
rep("Os registos ficam guardados neste navegador.</span>","Os registos ficam guardados nesta app.</span><button class=\"rs\" id=\"exp\">Enviar novidades</button><button class=\"rs\" id=\"cop\">Cópia completa</button><button class=\"rs\" id=\"imp\">Repor registos</button>")
rep('<button class="rs" id="rs">Limpar registos</button></div>','<button class="rs" id="rs">Limpar registos</button></div>\n<div id="impv" class="day" hidden style="margin-top:10px"><label>Cola aqui o texto que guardaste com "Cópia completa"<textarea class="nt" id="impt" rows="4"></textarea></label><button class="tb" id="impb" style="margin-top:8px">Substituir os registos desta app</button><div class="hint" id="impm"></div></div>')
app='''<script>
// Só na app: cópia dos registos e botão "voltar" do telemóvel
if(location.hash)history.replaceState(null,'',location.pathname);
const MK='---HYBRID---';
const EK='hyb27_enviado';
function LINHAS(){const o={};DAYS.forEach((w,a)=>w.forEach(([n,d,ss],b)=>ss.forEach((x,c)=>{const id=a+'-'+b+'-'+c,p=(S.p||{})[id]||{},ks=Object.keys(p).filter(k=>p[k].n||p[k].r),kn=(S.k||{})[a+'-'+b];
 if(!S.d[id]&&!S.l[id]&&!(S.r||{})[id]&&!ks.length&&!(c==0&&kn))return;const nm=PARTS(x.d),t=[];
 t.push(n+' '+dl(d)+' · '+x.h+(S.d[id]?' · feito':'')+((S.r||{})[id]?' · RPE '+S.r[id]:'')+(c==0&&kn?' · joelho '+kn+'/10':''));
 ks.forEach(k=>t.push('  '+(nm[k]||'Parte '+(+k+1))+': '+(p[k].n||'')+(p[k].r?' (RPE '+p[k].r+')':'')));if(S.l[id])t.push('  Notas: '+S.l[id]);o[id]=t.join('\\n')})));
 Object.keys(S.t||{}).forEach(k=>(S.t[k]||[]).forEach(e=>{o['t:'+k+e.d+e.v]='Teste '+((TD.find(z=>z[0]==k)||[])[1]||k)+': '+e.v+' ('+e.d+')'}));return o}
const ENV=()=>{try{return JSON.parse(localStorage.getItem(EK))||{}}catch(e){return{}}};
const MARCA=o=>{try{localStorage.setItem(EK,JSON.stringify(o))}catch(e){}};
$('exp').onclick=()=>{const o=LINHAS(),v=ENV(),n=Object.keys(o).filter(k=>o[k]!=v[k]);if(!n.length){const b=$('exp');b.textContent='Sem novidades';setTimeout(()=>{b.textContent='Enviar novidades'},2500);return}
 if(window.App&&App.share){App.share('Hybrid, época 2027: novidades\\n\\n'+n.map(k=>o[k]).join('\\n'));MARCA(o)}};
$('cop').onclick=()=>{const o=LINHAS();if(window.App&&App.share)App.share('Hybrid, época 2027: cópia completa\\n\\n'+Object.values(o).join('\\n')+'\\n\\n'+MK+'\\n'+JSON.stringify(S))};
$('imp').onclick=()=>{$('impv').hidden=!$('impv').hidden;$('impm').textContent=''};
$('impb').onclick=()=>{try{const t=$('impt').value,i=t.lastIndexOf(MK),j=JSON.parse((i<0?t:t.slice(i+MK.length)).trim());if(!j||typeof j!='object'||!j.d||!j.l)throw 0;S=j;save();$('impt').value='';$('impm').textContent='Registos repostos.';R();calc()}catch(e){$('impm').textContent='Não reconheci esse texto. Cola tudo, incluindo a parte depois de '+MK+'.'}};
document.addEventListener('click',()=>{const h=V=='ep'?'':'#'+V;if(h&&!location.hash)location.hash=h});
addEventListener('hashchange',()=>{if(!location.hash&&V!='ep'){V='ep';R();scrollTo(0,0)}});
</script>
'''
rel=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'relogio.js'),encoding='utf-8').read()
j=h.rindex('</body>');h=h[:j]+app+'<script>\n'+rel+'</script>\n'+h[j:]

h=h.rstrip()+'\n<!--HYBRID-PLANO v%d-->\n'%int(time.time())
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'plano.html'),'w',encoding='utf-8',newline='\n').write(h)
