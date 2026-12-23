const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lp=(a,b,t)=>a+(b-a)*t;
const TOQUE=matchMedia('(pointer:coarse)').matches,CALMO=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WA='5511948442441';
const wa=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

/* ---------- escolhas que acompanham a visita ---------- */
const MAT={ave:['Avestruz','Os pontos marcam o lugar de cada pena. Nenhum é desenhado.'],jac:['Jacaré','Escamas que a natureza não repete. Duas peças nunca saem iguais.'],liso:['Couro liso','Sem estampa para esconder nada. Aqui se vê a mão de quem faz.']};
const COR={Caramelo:'#9c6238',Vinho:'#5c1a26',Preto:'#272321',Azul:'#25435f',Verde:'#21443a',Rosa:'#b88482','Off-white':'#d9d2c3'};
const PECA=['Bolsa de mão','Transversal','Carteira','Porta-cartão'],METAL={Dourado:['#7d6a45','#f3ead3','#b8a478'],Prateado:['#55595c','#ffffff','#a4a9ac'],Preto:['#0c0c0c','#77716c','#2b2927']};
const E={mat:'ave',cor:'Caramelo',peca:'Bolsa de mão',metal:'Dourado',ini:''};
try{const s=JSON.parse(localStorage.krivo||'{}');if(MAT[s.mat])E.mat=s.mat;if(COR[s.cor])E.cor=s.cor;if(PECA.includes(s.peca))E.peca=s.peca;if(METAL[s.metal])E.metal=s.metal;if(typeof s.ini==='string')E.ini=s.ini.slice(0,3)}catch{}
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);

/* ---------- som, todo gerado aqui ---------- */
let ac,mestre,som=false;
function ligaSom(v){som=v;$('#som').setAttribute('aria-pressed',v);$('#som').textContent=v?'Som ligado':'Som desligado';if(v&&!ac){ac=new(window.AudioContext||webkitAudioContext)();mestre=ac.createGain();mestre.connect(ac.destination);
  const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.frequency.value=55;o2.frequency.value=82.6;f.type='lowpass';f.frequency.value=190;g.gain.value=.05;o.type=o2.type='triangle';o.connect(f);o2.connect(f);f.connect(g).connect(mestre);o.start();o2.start()}
  if(ac){ac.resume();mestre.gain.setTargetAtTime(v?1:0,ac.currentTime,.15)}}
function ruido(d,fr,q,vol,tipo='bandpass'){if(!som)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type=tipo;f.frequency.value=fr;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(mestre);s.start()}
function grave(f0,f1,d,vol){if(!som)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(mestre);o.start();o.stop(t+d)}
const ponto=()=>{ruido(.05,2400,3,.14)},batida=()=>{grave(150,38,.4,.9);ruido(.07,1500,1,.7);ruido(.35,300,.8,.35)},lamina=()=>ruido(.13,3600,1.2,.2),rasgo=()=>{ruido(.8,1100,.6,.55);grave(70,30,.9,.4)};
$('#som').onclick=()=>ligaSom(!som);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():som&&ac.resume()});

/* ---------- couro em WebGL: textura real + logo original em relevo ---------- */
const gc=$('#gl'),gl=gc.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
const G={x:.5,y:.6,mix:1,rev:0,ouro:0,zoom:1,cut:-9,gap:0,lin:0,luz:1,onda:9,trilha:0,ty:0},A={...G};let texA='ave',texB='ave',tA=rgb(COR[E.cor]),tB=tA,U={},TX={},W=0,H=0,DPR=1;
const trC=document.createElement('canvas');trC.width=trC.height=256;const tr=trC.getContext('2d');
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;uniform vec2 R,L;uniform sampler2D A,B,M,T;uniform vec3 cA,cB;uniform float mixv,rev,ouro,zoom,cut,gap,lin,luz,onda,trilha,ty;
float lum(vec2 p){float a=texture2D(A,p*.62+.5).r,b=texture2D(B,p*.62+.5).r;float w=smoothstep(0.,.25,mixv*1.7-length(p)*.75+(b-.5)*.2);return mix(a,b,w);}
float msk(vec2 p){vec2 q=(p-vec2(0.,ty))/(.74*zoom)+.5;float k=texture2D(M,clamp(q,0.,1.)).r;float r=max(rev,trilha*texture2D(T,gl_FragCoord.xy/R).r);return length(q-.5)>.475?0.:k*r;}
float hh(vec2 p){float d=length(p-vec2(0.,ty)),o=onda*1.7;return lum(p)*.55-msk(p)*.95+.35*exp(-pow((d-o)*11.,2.))*max(0.,1.-onda);}
float linha(float x){return .015*sin(x*5.)+.006*sin(x*17.);}
void main(){float m=min(R.x,R.y);vec2 p=(gl_FragCoord.xy-.5*R)/m;float ed=0.,al=1.;
 vec2 u=p-vec2(0.,gap),d=p+vec2(0.,gap);float l=linha(p.x);if(gap>.0005){if(u.y>l){ed=u.y-l;p=u;}else if(d.y<l){ed=l-d.y;p=d;}else al=0.;}
 if(al<.5){gl_FragColor=vec4(0.);return;}
 float e=.0026;float h=hh(p);vec2 g=vec2(hh(p+vec2(e,0.))-h,hh(p+vec2(0.,e))-h)/e;vec3 n=normalize(vec3(-g*.021,1.));
 vec2 lp=(L*R-.5*R)/m;vec3 v=vec3(lp-p,.42);float di=length(v);vec3 ld=v/di;float df=max(dot(n,ld),0.);vec3 hv=normalize(ld+vec3(0.,0.,1.));float sp=pow(max(dot(n,hv),0.),38.);
 float w=smoothstep(0.,.25,mixv*1.7-length(p)*.75);vec3 c=mix(cA,cB,w);c=c*c;float k=lum(p);float f=1./(1.+di*di*2.6);
 vec3 col=c*(.35+k*.95)*(df*f*2.7+.04)+vec3(1.,.9,.78)*sp*f*.26;
 float mm=msk(p);col*=1.-.62*mm*(1.-ouro);
 vec3 au=vec3(.66,.54,.34)*(.16+df*f*1.9)+vec3(1.,.93,.78)*pow(max(dot(n,hv),0.),9.)*f*1.5;col=mix(col,au,mm*ouro*step(.001,ouro));
 float dl=abs(p.y-l);if(lin>.01){float feito=step(p.x,cut);col=mix(col,vec3(.93,.9,.84),(1.-feito)*lin*step(fract(p.x*16.),.55)*smoothstep(.0036,.0018,dl)*.85);col*=1.-feito*lin*smoothstep(.007,.001,dl)*.93;}
 if(gap>.0005){col=mix(vec3(.62,.42,.26)*.5,col,smoothstep(.004,.008,ed));col*=.45+.55*smoothstep(0.,.05,ed);}
 col*=luz;col=pow(col/(col+.62)*1.42,vec3(.4545*1.06));gl_FragColor=vec4(col,1.);}`;
let glOk=false;
function tex(u,src,rep){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);const r=rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);if(rep||u===2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
function iniGL(I){if(!gl)return;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 for(const n of 'R L A B M T cA cB mixv rev ouro zoom cut gap lin luz onda trilha ty'.split(' '))U[n]=gl.getUniformLocation(P,n);
 for(const k in MAT)TX[k]=tex(0,I[k],true);TX.M=tex(2,I.mask);TX.T=tex(3,trC);['A','B','M','T'].forEach((n,i)=>gl.uniform1i(U[n],i));glOk=true;mede()}
function mede(){DPR=Math.min(devicePixelRatio||1,TOQUE?1.25:1.5);const r=gc.getBoundingClientRect();W=r.width;H=r.height;gc.width=W*DPR|0;gc.height=H*DPR|0;if(gl)gl.viewport(0,0,gc.width,gc.height)}
function pinta(){if(!glOk)return;const b=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};b(0,TX[texA]);b(1,TX[texB]);b(2,TX.M);b(3,TX.T);if(A.trilha>.01)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,trC);
 gl.uniform2f(U.R,gc.width,gc.height);gl.uniform2f(U.L,A.x,A.y);gl.uniform3fv(U.cA,tA);gl.uniform3fv(U.cB,tB);for(const[k,v]of[['mixv','mix'],['rev','rev'],['ouro','ouro'],['zoom','zoom'],['cut','cut'],['gap','gap'],['lin','lin'],['luz','luz'],['onda','onda'],['trilha','trilha'],['ty','ty']])gl.uniform1f(U[k],A[v]);gl.drawArrays(gl.TRIANGLES,0,3)}
const PRETO=[.21,.18,.165];
function couro(m,c){if(m===texB&&c.join()===tB.join())return;if(A.mix>.5){texA=texB;tA=tB}texB=m;tB=c;A.mix=0}

/* ---------- ponteiro ---------- */
const M={x:.5,y:.45,t:0};addEventListener('pointermove',e=>{M.x=e.clientX/innerWidth;M.y=e.clientY/innerHeight;M.t=performance.now()},{passive:true});addEventListener('touchmove',e=>{const t=e.touches[0];M.x=t.clientX/innerWidth;M.y=t.clientY/innerHeight;M.t=performance.now()},{passive:true});
if(TOQUE)$('#dica1').textContent='Passe o dedo no couro';

/* ---------- botoes de escolha ---------- */
function grupo(el,itens,k,rot,cor){el.innerHTML='';for(const v of itens){const b=document.createElement('button');b.type='button';if(cor){b.style.setProperty('--c',COR[v]);b.setAttribute('aria-label',v);b.title=v}else b.textContent=rot?rot(v):v;b.onclick=()=>{E[k]=v;ponto();aplica()};b.dataset.k=k;b.dataset.v=v;el.append(b)}}
grupo($('#segMat'),Object.keys(MAT),'mat',m=>MAT[m][0]);grupo($('#oMat'),Object.keys(MAT),'mat',m=>MAT[m][0]);grupo($('#corPele'),Object.keys(COR),'cor',0,1);grupo($('#oCor'),Object.keys(COR),'cor',0,1);grupo($('#oPeca'),PECA,'peca');grupo($('#oMet'),Object.keys(METAL),'metal');
$('#oIni').value=E.ini;$('#oIni').oninput=e=>{E.ini=e.target.value.toUpperCase().replace(/[^A-ZÀ-Ý]/g,'').slice(0,3);e.target.value=E.ini;aplica()};
function aplica(){$$('[data-k]').forEach(b=>b.setAttribute('aria-pressed',E[b.dataset.k]===b.dataset.v));$('#mNome').textContent=MAT[E.mat][0];$('#mTxt').textContent=MAT[E.mat][1];$('#oCorN').textContent=E.cor.toLowerCase();
 const t=`${E.peca} em ${MAT[E.mat][0].toLowerCase()}, cor: ${E.cor.toLowerCase()}, metal: ${E.metal.toLowerCase()}${E.ini?`, iniciais: ${E.ini}`:''}`;$('#resumo').textContent=t+'.';$('#waSua').href=wa(`Olá, Kairos! Montei uma peça no site e queria um orçamento: ${t}.`);
 try{localStorage.krivo=JSON.stringify(E)}catch{}desenha()}
$('#waPil').href=wa('Olá, Kairos! Vim pelo site da Krivo e queria conversar sobre uma peça.');$('#waRen').href=wa('Olá, Kairos! Tenho uma bolsa parada e queria transformar numa peça nova. Posso mandar as fotos?');

/* ---------- corte ---------- */
let corte=0,aberto=false,abreV=0,pega=false;const faca=$('#faca');let ultS=0;
function poeFaca(){const m=Math.min(W,H)||1,x=lp(.07,.93,corte),px=(x-.5)*W/m;const l=.015*Math.sin(px*5)+.006*Math.sin(px*17);const vh=faca.parentElement.clientHeight;faca.style.transform=`translate(${x*W-21}px,${H/2-l*m-166}px) rotate(${pega?9:4}deg)`;G.cut=A.cut=corte<=0?-9:corte>=1?9:px}
faca.addEventListener('pointerdown',e=>{pega=true;faca.setPointerCapture(e.pointerId)});
faca.addEventListener('pointermove',e=>{if(!pega||aberto)return;const c=cl((e.clientX/innerWidth-.07)/.86);if(c>corte){corte=Math.min(c,corte+.09);if(performance.now()-ultS>85){ultS=performance.now();lamina();navigator.vibrate?.(5)}if(corte>.96)abre()}});
const solta=()=>pega=false;faca.addEventListener('pointerup',solta);faca.addEventListener('pointercancel',solta);
let autoC=false;faca.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();autoC=true}});
function abre(){if(aberto)return;aberto=true;corte=1;rasgo();navigator.vibrate?.([20,40,60]);faca.classList.add('foi');$('#corteA').classList.add('some');$('#corteB').classList.add('on')}

/* ---------- carimbo ---------- */
let gol=0,quando=0;const car=$('#carimbo'),po=$('#po'),px=po.getContext('2d');let gr=[];
function bate(){if(gol>=3||performance.now()-quando<430)return;quando=performance.now();car.classList.add('bate');setTimeout(()=>{gol++;batida();navigator.vibrate?.(45);A.onda=0;$('#golpes').children[gol-1].classList.add('on');$('#alvo').classList.remove('treme');void $('#alvo').offsetWidth;$('#alvo').classList.add('treme');G.rev=[0,.35,.7,1][gol];
  const cx=innerWidth/2,cy=innerHeight/2,r=car.offsetWidth/2;for(let i=0;i<70;i++){const a=Math.random()*6.283,v=2+Math.random()*7;gr.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,Math.cos(a)*v,Math.sin(a)*v-1,1,1+Math.random()*2.4])}
  setTimeout(()=>{car.classList.remove('bate');if(gol>=3){car.classList.add('foi');$('#marT').textContent='Gravado para sempre';$('#marP').textContent='O símbolo da Krivo, agora no seu couro.';$('#golpes').hidden=true;$('#golpes').style.display='none';$('#denovo').hidden=false}},130)},90)}
car.onclick=bate;$('#denovo').onclick=()=>{gol=0;G.rev=0;car.classList.remove('foi');$('#marT').textContent='Agora, a assinatura';$('#marP').textContent='Toque três vezes para gravar.';$('#golpes').style.display='';$('#denovo').hidden=true;[...$('#golpes').children].forEach(i=>i.classList.remove('on'))};
let poSujo=false;function poeira(){if(!gr.length){if(poSujo){px.clearRect(0,0,po.width,po.height);poSujo=false}return}if(po.width!==innerWidth){po.width=innerWidth;po.height=po.clientHeight}px.clearRect(0,0,po.width,po.height);poSujo=true;gr=gr.filter(g=>(g[0]+=g[2],g[1]+=g[3],g[3]+=.22,g[2]*=.97,g[4]-=.018)>0);for(const g of gr){px.globalAlpha=g[4];px.fillStyle='#e8cfa6';px.fillRect(g[0],g[1],g[5],g[5])}px.globalAlpha=1}

/* ---------- costura ---------- */
const lF=$('#lF'),lG=$('#lG'),lM=$('#lM'),ag=$('#agulha');let cLen=0,cAt=0,cPt=0;
function linha(){const s=$('#costura'),w=s.clientWidth,h=s.scrollHeight,mob=w<=820;$('#linha').setAttribute('viewBox',`0 0 ${w} ${h}`);let d;const y0=$('.cap-t').offsetTop+$('.cap-t').offsetHeight+30;
 if(mob){d=`M28 ${y0-40}`;for(let y=y0-40,i=0;y<h-60;y+=170,i++)d+=` q${i%2?-20:20} 85 0 170`}else{const X=w/2;d=`M${X} ${y0}`;$$('.ato').forEach((a,i)=>{const y=a.offsetTop,b=y+a.offsetHeight,s=i%2?-1:1,g=w*.055;const m=(y+b)/2;d+=` C${X} ${y} ${X+s*g} ${m-a.offsetHeight*.3} ${X+s*g} ${m} S${X} ${b} ${X} ${b+innerHeight*.11}`})}
 for(const p of[lF,lG,lM])p.setAttribute('d',d);cLen=lM.getTotalLength();lM.style.strokeDasharray=cLen}
function costura(r){const p=cl((innerHeight*.66-r.top)/(r.height-innerHeight*.15));cAt=lp(cAt,p,CALMO?1:.14);const L=cAt*cLen;lM.style.strokeDashoffset=cLen-L;if(cLen){const a=lF.getPointAtLength(L),b=lF.getPointAtLength(Math.min(cLen,L+4)),g=Math.atan2(b.y-a.y,b.x-a.x)*57.3-90;ag.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${g}) translate(0 26)`)}const n=L/52|0;if(n!==cPt){if(n>cPt)ponto();cPt=n}
 if(!CALMO)$$('.ato img').forEach(i=>{const q=i.parentElement.getBoundingClientRect();if(q.bottom>0&&q.top<innerHeight)i.style.transform=`translateY(${-13*cl((innerHeight-q.top)/(innerHeight+q.height))}%)`})}

/* ---------- galeria ---------- */
const PE=[['p01','Avestruz caramelo','Avestruz com metal dourado e cadeado. A série que mostrou a peça nascer em três partes.'],['p02','Avestruz azul','Azul aberto, pontos bem marcados, metal prateado.'],['p03','Jacaré claro','Alça curta e escamas à mostra, num tom quase de pedra.'],['p09','Puro Osso','Mão de esqueleto em relevo, metal dourado e alça com o símbolo da casa.'],['p04','Rosa e caramelo','A mesma forma em dois couros: escama rosa e liso caramelo.'],['p05','Duas cores','Aba vinho, corpo caramelo e porte de viagem.'],['p10','Puro Osso, na rua','A transversal preta em uso.'],['p06','Cargo','Bolsos frontais, couro escuro e cadeado.'],['p07','Off-white','Couro granulado claro, borda caramelo e cadeado prateado.'],['p08','Escama e off-white','A mesma forma em duas peles: uma com desenho natural, outra lisa e clara.'],['p11','Kroc','Escama em relevo, corrente grossa e atitude.'],['p12','Carteira Puro Osso','Costura grossa e a mão de esqueleto inteira.'],['p14','Kroc com corrente','A versão clutch, para levar na mão.'],['p15','Mini preta','Escama preta, ferragem dourada, tamanho mini.']];
let g3=null,gI=0,gCarrega=false;const gal=$('#galeria');
const galY=i=>gal.offsetTop+(gal.offsetHeight-innerHeight)*((i+.5)/(PE.length+1.9));
const vai=i=>scrollTo({top:galY(cl(i,0,PE.length-1)),behavior:CALMO?'auto':'smooth'});$('#gAnt').onclick=()=>vai(gI-1);$('#gProx').onclick=()=>vai(gI+1);$('#gNome').onclick=()=>luz(gI);
async function galeria(){if(gCarrega)return;gCarrega=true;try{const T=await import('./three.module.min.js');const cv=$('#cor'),R=new T.WebGLRenderer({canvas:cv,antialias:!TOQUE,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,TOQUE?1.4:1.75));const S=new T.Scene();S.background=new T.Color('#e2dfd8');S.fog=new T.Fog('#e2dfd8',6,22);const C=new T.PerspectiveCamera(58,1,.1,60),ld=new T.TextureLoader(),PASSO=3.4,FIM=-(PE.length*PASSO+7);
 const mt=ld.load('img/malha.png',t=>{t.wrapS=t.wrapT=T.RepeatWrapping});const grp=new T.Group();S.add(grp);const Lg=-FIM+14;
 const paredes=[-1,1].map(s=>{const m=mt;m.repeat.set(Lg/1.5,3);const a=new T.Mesh(new T.PlaneGeometry(Lg,6),new T.MeshBasicMaterial({color:'#d5d1c8'})),b=new T.Mesh(new T.PlaneGeometry(Lg,6),new T.MeshBasicMaterial({map:m,color:'#bdb7ab',transparent:true,opacity:.42}));for(const o of[a,b]){o.rotation.y=-s*Math.PI/2;o.position.set(s*(o===b?.99:1),1,FIM/2+5);grp.add(o)}return[a,b,s]});
 const chao=new T.Mesh(new T.PlaneGeometry(14,Lg),new T.MeshBasicMaterial({color:'#cfcbc2',transparent:true,opacity:.8}));chao.rotation.x=-Math.PI/2;chao.position.set(0,-1.62,FIM/2+5);grp.add(chao);
 const fita=[-1,1].map(s=>{const f=new T.Mesh(new T.PlaneGeometry(.05,Lg),new T.MeshBasicMaterial({color:'#ffffff'}));f.rotation.x=Math.PI/2;f.position.set(s,2.7,FIM/2+5);grp.add(f);return[f,s]});
 const al=[],pe=PE.map((p,i)=>{const s=i%2?1:-1,g=new T.Group();const mat=new T.MeshBasicMaterial({color:'#cbc6bb'}),q=new T.Mesh(new T.PlaneGeometry(1,1),mat),mo=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#f7f5f1'})),rf=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#d5d1c8'}));mo.position.z=-.02;g.add(mo,q);const g2=new T.Group();g2.add(rf);S.add(g,g2);q.userData.i=i;al.push(q);
   ld.load(`img/${p[0]}.webp`,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const r=t.image.width/t.image.height,a=r>1?1.5/r**.5:1.62,w=a*r;const h=a*1.18,ww=w*1.18;q.scale.set(ww,h,1);mo.scale.set(ww+.05,h+.05,1);rf.scale.set(ww,-h,1);rf.position.y=0;g2.userData.h=h;mat.map=t;mat.color.set('#fff');mat.needsUpdate=true;rf.material.map=t;rf.material.color.set('#ffffff');rf.material.needsUpdate=true;pos()});return{g,g2,s,z:-i*PASSO-3.2}});
 const lg=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.MeshBasicMaterial({map:ld.load('img/logo.webp'),color:'#231e1b',transparent:true,fog:false,opacity:0}));lg.position.set(0,.45,FIM-3);S.add(lg);
 let larg=0;function pos(){const est=C.aspect<.8,x=est?.8:1.95,wx=est?2.1:3.5;for(const[a,b,s]of paredes){a.position.x=s*wx;b.position.x=s*(wx-.02)}for(const[f,s]of fita)f.position.x=s*(wx-.35);for(const o of pe){o.g.position.set(o.s*x,.38,o.z);o.g.rotation.y=-o.s*(est?.3:.5);o.g2.position.set(o.s*x,-3.62-.0,o.z);o.g2.rotation.y=o.g.rotation.y}}
 function med(){const r=cv.getBoundingClientRect();if(!r.width)return;larg=r.width;R.setSize(r.width,r.height,false);C.aspect=r.width/r.height;C.fov=C.aspect<.8?70:56;C.updateProjectionMatrix();pos()}med();
 const rc=new T.Raycaster(),v2=new T.Vector2();const pega=e=>{const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(v2,C);return rc.intersectObjects(al)[0]?.object.userData.i};cv.onclick=e=>{const i=pega(e);if(i!=null)luz(i)};
 let cz=2,sob=-1;if(!TOQUE)cv.onpointermove=e=>{sob=pega(e)??-1;cv.style.cursor=sob>=0?'pointer':'default'};
 g3={med,quadro(p){const z=2-p*(PE.length+1.9)*PASSO;cz=lp(cz,z,CALMO?1:.11);C.position.set(Math.sin(cz*.5)*.1,.3+Math.sin(cz*1.9)*.025,cz);const o=TOQUE?0:(M.x-.5);const at=cl(Math.round(p*(PE.length+1.9)-.5),0,PE.length-1),fim=p*(PE.length+1.9)>PE.length+.2;C.rotation.y=lp(C.rotation.y,-o*.28-(fim?0:pe[at].s*(C.aspect<.8?.17:.24)),.06);C.rotation.x=lp(C.rotation.x,TOQUE?0:-(M.y-.5)*.16,.06);pe.forEach((k,i)=>{const e=i===sob?1.06:1;k.g.scale.setScalar(lp(k.g.scale.x,e,.15));const o=cl((cz-k.z-1.5)/.9);k.g.visible=k.g2.visible=o>.01;for(const m of[...k.g.children,...k.g2.children]){m.material.transparent=true;m.material.opacity=o}});lg.material.opacity=cl((p-.86)*9);R.render(S,C)}}}catch(e){console.warn('galeria simples',e);const d=document.createElement('div');d.className='grade';PE.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`<img src="img/${p[0]}.webp" alt="${p[1]}">`;b.onclick=()=>luz(i);d.append(b)});$('#cor').replaceWith(d)}}
const dl=$('#luz');let lz=0;function luz(i){lz=(i+PE.length)%PE.length;const p=PE[lz];$('#lI').src=`img/${p[0]}.webp`;$('#lI').alt=p[1];$('#lT').textContent=p[1];$('#lP').textContent=p[2];$('#lW').href=wa(`Olá, Kairos! Vi a peça "${p[1]}" no site e queria uma nesse estilo.`);ponto();if(!dl.open)dl.showModal()}
$('#lX').onclick=()=>dl.close();$('#lA').onclick=()=>luz(lz-1);$('#lN').onclick=()=>luz(lz+1);dl.onclick=e=>{if(e.target===dl)dl.close()};dl.onkeydown=e=>{if(e.key==='ArrowRight')luz(lz+1);if(e.key==='ArrowLeft')luz(lz-1)};

/* ---------- antes e depois ---------- */
const RN=[['Mala em mochila','r1a','r1b','Uma mala de viagem virou mochila com aba de couro.','mala','mochila'],['Sacola em baguete','r2a','r2b','A sacola com as iniciais da cliente virou uma baguete. As letras ficaram.','sacola','baguete']];
function ren(i){const r=RN[i];$('#adI').src=`img/${r[1]}.webp`;$('#adI').alt='Antes: '+r[4];$('#adB').src=`img/${r[2]}.webp`;$('#adB').alt='Depois: '+r[5];$('#renTxt').textContent=r[3];[...$('#segRen').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
RN.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r[0];b.onclick=()=>{ren(i);adS(i?50:58);ponto()};$('#segRen').append(b)});ren(0);
const ad=$('#ad'),adR=$('#adR'),adS=v=>{ad.style.setProperty('--x',v+'%');adR.value=v};adR.oninput=()=>adS(adR.value);ad.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)return;const r=ad.getBoundingClientRect();adS(cl((e.clientX-r.left)/r.width)*100)});

/* ---------- montador ---------- */
const bc=$('#bolsa'),b=bc.getContext('2d'),IM={};const cacheT={};
function pele(){const k=E.mat+E.cor;if(cacheT[k])return cacheT[k];const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.drawImage(IM[E.mat],0,0,1024,1024);x.fillStyle=E.mat==='liso'?'#ffffffa8':'#ffffff52';x.fillRect(0,0,1024,1024);x.globalCompositeOperation='multiply';x.fillStyle=COR[E.cor];x.fillRect(0,0,1024,1024);x.globalCompositeOperation='screen';x.fillStyle=COR[E.cor];x.globalAlpha=.16;x.fillRect(0,0,1024,1024);return cacheT[k]=c}
const metal=(x0,y0,x1,y1)=>{const g=b.createLinearGradient(x0,y0,x1,y1),m=METAL[E.metal];g.addColorStop(0,m[0]);g.addColorStop(.3,m[1]);g.addColorStop(.5,m[2]);g.addColorStop(.68,m[1]);g.addColorStop(1,m[0]);return g};
function forma(p,o={}){const pt=b.createPattern(pele(),'repeat');const s=o.s||.62;pt.setTransform(new DOMMatrix().translate(o.dx||60,o.dy||40).scale(s));b.save();b.shadowColor='#0007';b.shadowBlur=o.sb??40;b.shadowOffsetY=o.sy??22;b.fillStyle=COR[E.cor];b.fill(p);b.restore();b.save();b.clip(p);b.fillStyle=pt;b.fillRect(0,0,800,800);const g=b.createLinearGradient(100,150,700,720);g.addColorStop(0,'#ffffff38');g.addColorStop(.35,'#ffffff08');g.addColorStop(1,'#00000085');b.fillStyle=g;b.fillRect(0,0,800,800);b.lineWidth=16;b.strokeStyle='#0000003d';b.stroke(p);b.lineWidth=3;b.strokeStyle='#ffffff40';b.stroke(p);b.restore()}
function ptos(p){b.save();b.setLineDash([7,4.500]);b.lineCap='round';b.lineWidth=2.4;b.strokeStyle='#0006';b.translate(0,1.2);b.stroke(p);b.translate(0,-1.2);b.lineWidth=1.7;b.strokeStyle=E.cor==='Off-white'?'#94836a':'#e9dcc6a8';b.stroke(p);b.restore()}
function selo(x,y,r,cego){r*=.62;if(cego){b.save();b.globalAlpha=.55;const c=document.createElement('canvas');c.width=c.height=200;const q=c.getContext('2d');q.drawImage(IM.logo,0,0,200,200);q.globalCompositeOperation='source-in';q.fillStyle='#000';q.fillRect(0,0,200,200);b.drawImage(c,x-r,y-r,r*2,r*2);b.restore();return}
 b.save();b.shadowColor='#000c';b.shadowBlur=12;b.shadowOffsetY=6;b.beginPath();b.arc(x,y,r,0,7);b.fillStyle=metal(x-r,y-r,x+r,y+r);b.fill();b.restore();const c=document.createElement('canvas');c.width=c.height=240;const q=c.getContext('2d');q.drawImage(IM.logo,0,0,240,240);q.globalCompositeOperation='source-in';q.fillStyle=METAL[E.metal][0];q.fillRect(0,0,240,240);b.globalAlpha=.9;b.drawImage(c,x-r*.93,y-r*.93,r*1.86,r*1.86);b.globalAlpha=1}
const rr=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p},P2=d=>new Path2D(d);
function letras(x,y,t){if(!E.ini)return;b.save();b.font=`400 ${t*.72}px Jost`;b.textAlign='center';b.textBaseline='middle';b.fillStyle='#0009';b.fillText(E.ini,x+1.5,y+2.5);b.fillStyle=metal(x-60,y-20,x+60,y+20);b.fillText(E.ini,x,y);b.restore()}
function aro(x,y){b.save();b.lineWidth=5;b.strokeStyle=metal(x-18,y-18,x+18,y+18);b.shadowColor='#000a';b.shadowBlur=6;b.shadowOffsetY=3;b.beginPath();b.arc(x,y,13,0,7);b.stroke();b.restore()}
function alca(d,l){b.save();const p=P2(d);b.lineCap='round';b.shadowColor='#0009';b.shadowBlur=18;b.shadowOffsetY=10;b.lineWidth=l;b.strokeStyle=COR[E.cor];b.stroke(p);b.shadowColor='transparent';const t=b.createPattern(pele(),'repeat');t.setTransform(new DOMMatrix().scale(.4));b.strokeStyle=t;b.stroke(p);b.lineWidth=l*.92;b.strokeStyle='#0003';b.stroke(p);b.lineWidth=l*.6;b.strokeStyle=t;b.stroke(p);b.lineWidth=l*.18;b.strokeStyle='#ffffff40';b.translate(-l*.14,-l*.14);b.stroke(p);b.restore();if(l<24)ptos(p)}
function desenha(){if(!IM.logo||!IM.ave)return;b.setTransform(1.5,0,0,1.5,0,0);b.clearRect(0,0,800,800);const sh=b.createRadialGradient(400,0,10,400,0,330);sh.addColorStop(0,'#0007');sh.addColorStop(1,'#0000');b.save();b.translate(0,722);b.scale(1,.11);b.fillStyle=sh;b.fillRect(0,-400,800,800);b.restore();
 if(E.peca==='Bolsa de mão'){alca('M282 318C282 40 518 40 518 318',27);const c=P2('M168 300H632Q650 300 654 320L694 676Q698 712 662 712H138Q102 712 106 676L146 320Q150 300 168 300z');forma(c);ptos(P2('M134 660L168 340M632 340L666 660Q668 688 646 688H154Q132 688 134 660'));forma(P2('M160 294H640Q654 294 655 310C660 440 560 512 400 512S140 440 145 310Q146 294 160 294z'),{sb:22,sy:10,dx:200,dy:300});ptos(P2('M163 316C170 424 266 492 400 492S630 424 637 316'));aro(282,318);aro(518,318);selo(400,500,44);letras(400,626,46)}
 else if(E.peca==='Transversal'){alca('M150 392C30 60 770 60 650 392',20);forma(rr(112,372,576,322,[26,26,74,74]));ptos(rr(130,392,540,284,[16,16,60,60]));forma(P2('M118 364H682Q692 364 692 378V470Q692 548 614 552L186 552Q108 548 108 470V378Q108 364 118 364z'),{sb:20,sy:9,dx:240,dy:200});ptos(P2('M126 382V466Q126 530 190 534H610Q674 530 674 466V382'));aro(150,392);aro(650,392);selo(400,548,42);letras(400,456,54)}
 else if(E.peca==='Carteira'){forma(rr(96,232,608,392,26),{sb:46,sy:28});forma(rr(96,226,608,384,26),{sb:8,sy:4,dx:20});ptos(rr(116,246,568,344,16));b.fillStyle='#0004';b.fillRect(126,408,548,3);selo(590,508,56);letras(212,520,52)}
 else{b.save();b.translate(400,400);b.rotate(-.1);b.translate(-400,-400);const cr=rr(262,138,276,200,16);b.fillStyle='#e9e3d8';b.shadowColor='#0008';b.shadowBlur=14;b.fill(cr);b.shadowColor='transparent';forma(rr(228,188,344,470,24));forma(P2('M228 300Q400 356 572 300V634Q572 658 548 658H252Q228 658 228 634z'),{sb:14,sy:-3,dx:140});forma(P2('M228 392Q400 448 572 392V634Q572 658 548 658H252Q228 658 228 634z'),{sb:14,sy:-3,dx:20,dy:260});ptos(P2('M246 210V622Q246 640 264 640H536Q554 640 554 622V210'));selo(400,520,50);letras(400,608,38);b.restore()}
 b.setTransform(1,0,0,1,0,0)}
let bx=0,by=0;
$('#baixar').onclick=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');const g=x.createRadialGradient(540,560,40,540,560,760);g.addColorStop(0,'#f1efea');g.addColorStop(1,'#dcd8cf');x.fillStyle=g;x.fillRect(0,0,1080,1350);x.drawImage(bc,40,30,1000,1000);x.fillStyle='#191513';x.textAlign='center';x.font='300 50px Jost';x.fillText(E.peca,540,1120);x.font='400 32px Figtree';x.fillText(`${MAT[E.mat][0]}, ${E.cor.toLowerCase()}, metal ${E.metal.toLowerCase()}`,540,1178);x.font='400 26px Figtree';x.fillText('Desenho ilustrativo · @krivohandmade',540,1290);c.toBlob(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='minha-krivo.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})};

/* ---------- menu ---------- */
const cenas=$$('main>section'),menu=$('#menu');cenas.forEach(s=>{const li=document.createElement('li'),bt=document.createElement('button');bt.textContent=s.dataset.n;bt.onclick=()=>{fecha();scrollTo({top:s.offsetTop+(s.classList.contains('c2')||s.classList.contains('c5')||s.classList.contains('c6')?innerHeight*.12:2),behavior:'auto'})};li.append(bt);$('#lista').append(li)});
function fecha(){menu.hidden=true;$('#abre').setAttribute('aria-expanded',false);document.body.style.overflow=''}$('#abre').onclick=()=>{if(menu.hidden){menu.hidden=false;$('#abre').setAttribute('aria-expanded',true);document.body.style.overflow='hidden';ponto()}else fecha()};$('#marca').onclick=()=>{fecha();scrollTo({top:0,behavior:'auto'})};addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){fecha();$('#abre').focus()}});

/* ---------- filme ---------- */
let atual='',vivo=false;const topoEl=$('#topo'),peEl=$('#pe');const onde=$('#onde'),fundo=$('#fundo'),veu=$('#veu');
function quadro(t){requestAnimationFrame(quadro);if(!vivo||document.hidden)return;const vh=innerHeight,R={};let at=cenas[0];for(const s of cenas){const r=R[s.id]=s.getBoundingClientRect();if(r.top<vh*.5)at=s}if(at.id!==atual){atual=at.id;onde.textContent=at.dataset.n}
 const claro=y=>['galeria','renascer','sua'].some(i=>R[i].top<=y&&R[i].bottom>y);topoEl.classList.toggle('escuro',claro(38));peEl.classList.toggle('escuro',claro(vh-26));
 const pr=id=>cl(-R[id].top/Math.max(1,R[id].height-vh)),ve=id=>R[id].top<vh&&R[id].bottom>0;
 const ocioso=t-M.t>1800;let lx=M.x,ly=1-M.y;if(ocioso){lx=.5+Math.cos(t*.00062)*.27;ly=.53+Math.sin(t*.00094)*.17}
 const c1=ve('entrada')&&R.pele.top>vh*.5,c3=R.corte.top<vh*.5&&R.corte.bottom>vh*.5,c5=R.martelo.top<vh&&R.martelo.bottom>0,glv=ve('entrada')||ve('pele')||ve('corte')||c5;
 G.x=lx;G.y=ly;G.lin=0;G.trilha=0;G.zoom=1;G.ty=0;G.luz=1;if(!c5)G.rev=0;
 if(c1){const p=pr('entrada');G.trilha=1;G.rev=.3+p*1.2;G.zoom=1+p*p*9;G.ouro=0;G.ty=innerWidth<820?.1:.05;couro('liso',PRETO);G.luz=1-cl((p-.75)*2.5)*.7;$('.c1 .t-baixo').style.opacity=1-cl(p*3)}
 else if(!c5){G.rev=0;couro(E.mat,rgb(COR[E.cor]))}else{couro(E.mat,rgb(COR[E.cor]));G.rev=[0,.35,.7,1][gol];G.ouro=gol>=3?1:0;G.zoom=(car.offsetWidth/Math.min(W,H))/.74;G.ty=((H-vh)/2)/Math.min(W,H)}
 if(R.corte.top<vh*.6&&R.corte.bottom>0&&!c5){G.lin=R.corte.top<vh*.3?1:0;const p=pr('corte');if((autoC||p>.42)&&!aberto){corte+=.022;if(corte>=.97)abre();else if(t-ultS>90){ultS=t;lamina()}}poeFaca()}
 abreV=lp(abreV,aberto&&R.corte.top<vh*.5&&!c5?1:0,.045);G.gap=A.gap=c5||R.corte.top>vh*.5?0:abreV*Math.max(W,H)/Math.min(W,H)*.56;fundo.style.visibility=A.gap>.001&&c3?'visible':'hidden';if(aberto)veu.style.opacity=1;
 for(const k of['x','y','rev','ouro','zoom','lin','luz','trilha','ty'])A[k]=lp(A[k],G[k],k==='x'||k==='y'?.13:k==='zoom'||k==='ty'?.3:.1);A.mix=Math.min(1,A.mix+.017);A.onda=Math.min(9,A.onda+.022);
 if(c1){tr.globalCompositeOperation='source-over';tr.fillStyle='rgba(0,0,0,.012)';tr.fillRect(0,0,256,256);const x=A.x*256,y=(1-A.y)*256*(H?innerHeight/H:1),rx=W>H?26:44,g=tr.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');tr.save();tr.translate(x,y);tr.scale(1,W/H);tr.fillStyle=g;tr.fillRect(-60,-60*H/W-60,120,120+120*H/W);tr.restore()}
 if(glv)pinta();if(ve('costura'))costura(R.costura);poeira();
 if(R.galeria.top<vh*2.5)galeria();if(g3&&ve('galeria')){const p=pr('galeria');g3.quadro(p);const i=cl(Math.round(p*(PE.length+1.9)-.5),0,PE.length-1);if(i!==gI||!$('#gNome').textContent){gI=i;$('#gNome').textContent=PE[i][1]}$('.gal-t').style.opacity=1-cl(p*14-.4)}
 if(ve('sua')){const q=$('#palco').getBoundingClientRect(),tx=TOQUE?Math.sin(t*.0009)*.35:cl((M.x*innerWidth-q.left)/q.width-.5,-.6,.6),tt=TOQUE?Math.cos(t*.0007)*.15:cl(M.y-.5,-.5,.5);bx=lp(bx,tx,.08);by=lp(by,tt,.08);bc.style.transform=`rotateY(${bx*24}deg) rotateX(${-by*14}deg)`}}

/* ---------- entrada ---------- */
const img=(k,s)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IM[k]=i;ok(i)};i.onerror=no;i.src=s});
let feito=0;const itens=[['ave','img/tex-ave.webp'],['jac','img/tex-jac.webp'],['liso','img/tex-liso.webp'],['mask','img/mask.png'],['logo','img/logo.webp'],['corte','img/corte.webp']];
const passo=()=>{feito++;$('#pMed').style.clipPath=`inset(${100-feito/itens.length*100}% 0 0 0)`};
Promise.all([...itens.map(([k,s])=>img(k,s).then(passo)),document.fonts.load('600 40px Jost').catch(()=>{})]).then(()=>{try{iniGL(IM)}catch(e){console.warn(e)}if(!glOk){gc.style.background='#3a2417 url(img/tex-liso.webp)';gc.style.backgroundBlendMode='multiply'}aplica();linha();$('#pTxt').textContent='Uma peça de couro vai nascer nas suas mãos';$('#pBot').classList.add('on')}).catch(()=>{$('#pTxt').textContent='A conexão falhou. Recarregue a página.'});
// baixa o resto enquanto a pessoa brinca nas primeiras cenas
function adianta(){for(const f of['r1a','r1b','r2a','r2b',...PE.map(p=>p[0]),'h-peles','h-martelo','h-costura','p16','arco']){const i=new Image();i.src=`img/${f}.webp`;(adianta.g??=[]).push(i)}setTimeout(galeria,1500)}
function entra(s){if(s)ligaSom(true);if(s)batida();$('#porta').classList.add('foi');document.body.classList.remove('travado');vivo=true;scrollTo(0,0);adianta()}$('#comSom').onclick=()=>entra(true);$('#semSom').onclick=()=>entra(false);
history.scrollRestoration='manual';let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw&&TOQUE)return;lw=innerWidth;mede();linha();g3?.med()});new ResizeObserver(()=>linha()).observe($('#costura'));
requestAnimationFrame(quadro);
