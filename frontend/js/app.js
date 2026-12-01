/* SmartStock — aplicação integrada com API REST + SQLite (com fallback local para testes). */
const $=s=>document.querySelector(s),e=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const brl=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}),fd=d=>new Date(d).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
const API="http://localhost:3000/api",KEY="smartstock.v1";let S,apiOnline=false,auth=false,route="dashboard",F={q:"",cat:"",sit:"",ord:"nome",mp:"",mt:"",d1:"",d2:"",rt:"geral",rc:"",rd1:"",rd2:""},chat=[];
const st=p=>p.qty<=0?"out":p.qty<=p.min?"low":"ok",BD={ok:["Normal","g1"],low:["Estoque baixo","y1"],out:["Sem estoque","r1"]};
const badge=p=>`<span class="bd ${BD[st(p)][1]}">${BD[st(p)][0]}</span>`;

function seed(){const L=[["Notebook Pro 14","Informática",12,5,5890],["Mouse sem fio","Periféricos",48,15,89.9],["Teclado mecânico","Periféricos",7,10,349],["Monitor 27” 4K","Informática",4,4,2199],["Webcam Full HD","Periféricos",0,8,259],["Cadeira ergonômica","Mobiliário",9,3,1290],["Mesa regulável","Mobiliário",2,3,1850],["Headset USB","Periféricos",31,10,199.9],["Cabo HDMI 2m","Acessórios",120,40,29.9],["Hub USB-C","Acessórios",0,12,159],["Pen drive 64GB","Acessórios",65,20,42],["Roteador Wi‑Fi 6","Redes",14,6,449]];
const now=Date.now(),D=864e5,products=L.map((x,i)=>({id:"P-"+String(i+1).padStart(3,"0"),nome:x[0],cat:x[1],qty:x[2],min:x[3],price:x[4],date:new Date(now-(40-i)*D).toISOString()}));
let r=7,rnd=()=>(r=(r*9301+49297)%233280)/233280,moves=[];
for(let i=0;i<34;i++){const p=products[Math.floor(rnd()*products.length)];moves.push({id:"M-"+String(i+1).padStart(4,"0"),pid:p.id,tipo:rnd()>.45?"in":"out",qty:1+Math.floor(rnd()*14),date:new Date(now-(13-i*13/34)*D+i*36e5).toISOString()})}
return{products,moves,np:13,nm:35,cfg:{company:"Nova Aurora Distribuidora",cnpj:"",email:"contato@novaaurora.com",defMin:5,alerts:true}}}

function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(x){}if(!S||!S.products)S=seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(x){}}

async function syncFromApi(){
  try{
    const res=await fetch(`${API}/state`);
    if(!res.ok)throw new Error();
    const data=await res.json();
    S={...S,products:data.products,moves:data.moves,cfg:data.cfg};
    apiOnline=true;
    save();
    if(auth)render();
  }catch(_){
    apiOnline=false;
  }
}

const prod=id=>S.products.find(p=>p.id==id),cats=()=>[...new Set(S.products.map(p=>p.cat))].sort();
function toast(m,er){const t=document.createElement("div");t.className="t"+(er?" e":"");t.textContent=m;$("#toast").append(t);setTimeout(()=>t.remove(),3200)}
function modal(h){$("#modal").innerHTML=`<div class="mb" role="dialog">${h}</div>`;$("#modal").classList.add("on");const f=$("#modal input,#modal select");if(f&&innerWidth>640)f.focus()}
function close(){$("#modal").classList.remove("on")}
const NAV=[["dashboard","▦","Dashboard"],["produtos","▤","Produtos"],["movimentacao","⇅","Estoque"],["relatorios","▥","Relatórios"],["assistente","✦","Assistente"],["config","⚙","Config."]];

/* LOGIN */
function showLogin(){$("#app").hidden=true;$("#login").hidden=false;$("#login").innerHTML=`<div class="card"><div class="brand" style="padding:0 0 6px"><div class="logo">▣</div>SmartStock</div><p class="sub" style="margin:0 0 18px">Gestão de estoque com alertas, API e IA.</p><label>E-mail<input id="em" type="email" value="demo@smartstock.com" autocomplete="username"></label><label>Senha<input id="pw" type="password" value="123456" autocomplete="current-password"></label><div class="err" id="le"></div><button class="btn" style="width:100%" data-a="login">Entrar</button><p class="sub" style="margin:14px 0 0;font-size:12px">Use qualquer e-mail válido e senha com 6+ caracteres para acessar a plataforma.</p></div>`}
function doLogin(){const em=$("#em").value.trim(),pw=$("#pw").value,er=$("#le");if(!/^\S+@\S+\.\S+$/.test(em))return er.textContent="Informe um e-mail válido.";if(pw.length<6)return er.textContent="A senha precisa ter ao menos 6 caracteres.";er.textContent="";$("#login").innerHTML='<div class="spin"></div>';setTimeout(async()=>{await syncFromApi();auth=true;$("#login").hidden=true;$("#app").hidden=false;toast("Bem-vindo ao SmartStock!");go(location.hash.slice(1)||"dashboard")},400)}

/* VIEWS */
const hdr=(t,s,x="")=>`<div class="top"><div><div class="mbrand"><span class="logo">▣</span>SmartStock</div><h1>${t}</h1><div class="sub">${s}</div></div><div class="row">${x}<span class="chip" style="${apiOnline?'border-color:#26C78B66;color:var(--gn)':''}">${apiOnline?'API + SQLite Online':'Modo Local'}</span><button class="btn g s" data-a="logout">Sair</button></div></div>`;
function kp(l,v,c="",h=""){return`<div class="card kpi ${c}"><span>${l}</span><b>${v}</b>${h?`<span class="h">${h}</span>`:""}</div>`}
function chart(){const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return{k:d.toDateString(),l:d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}),i:0,o:0}});
S.moves.forEach(m=>{const d=days.find(x=>x.k==new Date(m.date).toDateString());if(d)d[m.tipo=="in"?"i":"o"]+=m.qty});const mx=Math.max(10,...days.map(d=>Math.max(d.i,d.o)));
return`<svg viewBox="0 0 560 190" width="100%" role="img" aria-label="Entradas e saídas dos últimos 7 dias">`+[0,.5,1].map(f=>`<line x1="30" x2="560" y1="${150-f*130}" y2="${150-f*130}" stroke="#2A3240"/><text x="0" y="${154-f*130}" fill="#98A2B3" font-size="10">${Math.round(mx*f)}</text>`).join("")+days.map((d,i)=>{const x=44+i*75;return`<rect x="${x}" y="${150-d.i/mx*130}" width="22" height="${d.i/mx*130}" rx="4" fill="#26C78B"><title>${d.l}: ${d.i} un. de entrada</title></rect><rect x="${x+26}" y="${150-d.o/mx*130}" width="22" height="${d.o/mx*130}" rx="4" fill="#F16C75"><title>${d.l}: ${d.o} un. de saída</title></rect><text x="${x+24}" y="172" fill="#98A2B3" font-size="11" text-anchor="middle">${d.l}</text>`}).join("")+`</svg><div class="legend"><span><i style="background:#26C78B"></i>Entradas (un.)</span><span><i style="background:#F16C75"></i>Saídas (un.)</span></div>`}
function wk(){const s=new Date(Date.now()-6*864e5).setHours(0,0,0,0);let i=0,o=0;S.moves.forEach(m=>{if(new Date(m.date)>=s){if(m.tipo=="in")i+=m.qty;else o+=m.qty}});return`<div class="sum"><div><b style="color:var(--gn)">+${i}</b><span>entradas</span></div><div><b style="color:var(--rd)">−${o}</b><span>saídas</span></div><div><b>${i>=o?"+":"−"}${Math.abs(i-o)}</b><span>saldo</span></div></div>`}
function dash(){const P=S.products,it=S.products.reduce((a,p)=>a+p.qty,0),low=P.filter(p=>st(p)=="low"),out=P.filter(p=>st(p)=="out"),need=[...out,...low],val=P.reduce((a,p)=>a+p.qty*p.price,0),rec=[...S.moves].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
return hdr("Dashboard","Visão geral do estoque, calculada em tempo real")+(S.cfg.alerts&&need.length?`<div class="card ban"><span>${need.length} produto(s) precisam de reposição: ${out.length} sem estoque e ${low.length} com estoque baixo.</span><a href="#produtos">Ver produtos</a></div>`:"")+`<div class="grid k5" style="margin-bottom:14px">${kp("Valor estimado",brl(val),"p","quantidade × preço unitário")}${kp("Produtos cadastrados",P.length,"",cats().length+" categorias")}${kp("Itens em estoque",it.toLocaleString("pt-BR"),"",P.length?"média de "+Math.round(it/P.length)+" por produto":"")}${kp("Estoque baixo",low.length,low.length?"w":"","no mínimo ou abaixo")}${kp("Sem estoque",out.length,out.length?"d":"","quantidade zerada")}</div>
<div class="grid g2"><div class="card"><h2>Entradas e saídas · últimos 7 dias</h2>${wk()}${chart()}</div><div class="card"><h2>Precisam de reposição <span class="chip">${need.length}</span></h2>${need.length?need.map(p=>`<div class="li"><div>${e(p.nome)}<br><span class="sub">${p.qty} em estoque · mín. ${p.min}</span><div class="pb"><i style="width:${Math.min(100,p.min?p.qty/p.min*100:0)}%;background:var(--${st(p)=="out"?"rd":"yl"})"></i></div></div>${badge(p)}</div>`).join(""):'<div class="empty">Tudo em ordem por aqui.</div>'}</div></div>
<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Movimentações recentes</h2><a class="lk" href="#movimentacao">Ver histórico</a></div>${rec.length?rec.map(m=>{const p=prod(m.pid);return`<div class="li"><span>${p?e(p.nome):"(produto excluído)"}<br><span class="sub">${fd(m.date)}</span></span><b style="color:var(--${m.tipo=="in"?"gn":"rd"})">${m.tipo=="in"?"+":"−"}${m.qty}</b></div>`}).join(""):'<div class="empty">Nenhuma movimentação registrada.</div>'}</div>`}

function plist(){let L=S.products.filter(p=>(!F.q||p.nome.toLowerCase().includes(F.q.toLowerCase()))&&(!F.cat||p.cat==F.cat)&&(!F.sit||st(p)==F.sit));
const o={nome:(a,b)=>a.nome.localeCompare(b.nome),qty:(a,b)=>a.qty-b.qty,price:(a,b)=>b.price-a.price,date:(a,b)=>b.date.localeCompare(a.date)};return L.sort(o[F.ord])}
const sel=(k,opts,ph)=>`<select data-f="${k}" aria-label="${ph}">${ph?`<option value="">${ph}</option>`:""}${opts.map(o=>`<option value="${e(o[0])}" ${F[k]==o[0]?"selected":""}>${e(o[1])}</option>`).join("")}</select>`;
function prods(){const L=plist();return hdr("Produtos","Cadastre, edite e acompanhe a situação de cada item",`<button class="btn" data-a="pnew">+ Novo produto</button>`)+`<div class="bar"><input data-f="q" value="${e(F.q)}" placeholder="Pesquisar por nome…" aria-label="Pesquisar">${sel("cat",cats().map(c=>[c,c]),"Todas as categorias")}${sel("sit",[["ok","Normal"],["low","Estoque baixo"],["out","Sem estoque"]],"Todas as situações")}${sel("ord",[["nome","Nome (A–Z)"],["qty","Menor quantidade"],["price","Maior preço"],["date","Mais recentes"]],"")}</div>`+
`<div class="sub" style="margin:0 0 8px">${L.length} de ${S.products.length} produtos</div>`+(L.length?`<div class="tw"><table><tr><th>ID</th><th>Nome</th><th>Categoria</th><th class="n">Qtd.</th><th class="n">Mín.</th><th class="n">Preço</th><th>Situação</th><th>Cadastro</th><th></th></tr>${L.map(p=>`<tr><td class="sub">${p.id}</td><td><b>${e(p.nome)}</b></td><td>${e(p.cat)}</td><td class="n" style="color:var(--${st(p)=="ok"?"tx":st(p)=="low"?"yl":"rd"});font-weight:600">${p.qty}</td><td class="n">${p.min}</td><td class="n">${brl(p.price)}</td><td>${badge(p)}</td><td class="sub">${new Date(p.date).toLocaleDateString("pt-BR")}</td><td><button class="btn g s" data-a="pedit" data-id="${p.id}">Editar</button> <button class="btn g s" data-a="pdel" data-id="${p.id}">Excluir</button></td></tr>`).join("")}</table></div>`:'<div class="card empty">Nenhum produto encontrado. Ajuste os filtros ou cadastre um novo item.</div>')}
function pform(id){const p=id?prod(id):{nome:"",cat:"",qty:0,min:S.cfg.defMin,price:""};modal(`<h2>${id?"Editar produto":"Novo produto"}</h2><label>Nome<input id="fn" value="${e(p.nome)}"></label><label>Categoria<input id="fc" list="cl" value="${e(p.cat)}"><datalist id="cl">${cats().map(c=>`<option value="${e(c)}">`).join("")}</datalist></label><div class="row"><label style="flex:1">Quantidade<input id="fq" type="number" min="0" step="1" value="${p.qty}"></label><label style="flex:1">Estoque mínimo<input id="fm" type="number" min="0" step="1" value="${p.min}"></label></div><label>Preço unitário (R$)<input id="fp" type="number" min="0" step="0.01" value="${p.price}"></label><div class="err" id="fe"></div><div class="row" style="justify-content:flex-end"><button class="btn g" data-a="close">Cancelar</button><button class="btn" data-a="psave" data-id="${id||""}">Salvar</button></div>`)}

async function psave(id){
  const nome=$("#fn").value.trim(),cat=$("#fc").value.trim(),qty=Number($("#fq").value),min=Number($("#fm").value),price=Number($("#fp").value),er=$("#fe");
  if(nome.length<2)return er.textContent="Informe o nome do produto.";
  if(!cat)return er.textContent="Informe a categoria.";
  if(!Number.isInteger(qty)||qty<0)return er.textContent="A quantidade deve ser um inteiro igual ou maior que 0.";
  if(!Number.isInteger(min)||min<0)return er.textContent="O estoque mínimo deve ser um inteiro igual ou maior que 0.";
  if(!(price>0)||$("#fp").value==="")return er.textContent="O preço deve ser maior que 0.";
  if(S.products.some(p=>p.id!=id&&p.nome.toLowerCase()==nome.toLowerCase()))return er.textContent="Já existe um produto com esse nome.";

  if(id){
    Object.assign(prod(id),{nome,cat,qty,min,price});
    if(apiOnline)await fetch(`${API}/produtos/${id}`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({nome,cat,qty,min,price})}).catch(()=>{});
  }else{
    if(apiOnline){
      const res=await fetch(`${API}/produtos`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nome,cat,qty,min,price})}).catch(()=>null);
      if(res&&res.ok){const novo=await res.json();S.products.push(novo);}
    }else{
      S.products.push({id:"P-"+String(S.np++).padStart(3,"0"),nome,cat,qty,min,price,date:new Date().toISOString()});
    }
  }
  save();close();toast(id?"Produto atualizado.":"Produto cadastrado.");render();
}

function mlist(){return S.moves.filter(m=>(!F.mp||m.pid==F.mp)&&(!F.mt||m.tipo==F.mt)&&(!F.d1||m.date.slice(0,10)>=F.d1)&&(!F.d2||m.date.slice(0,10)<=F.d2)).sort((a,b)=>b.date.localeCompare(a.date))}
function moves(){const L=mlist();return hdr("Movimentação","Registre entradas e saídas; o estoque e os alertas se atualizam sozinhos",`<button class="btn" data-a="mnew">+ Registrar</button>`)+`<div class="bar">${sel("mp",S.products.map(p=>[p.id,p.nome]),"Todos os produtos")}${sel("mt",[["in","Entradas"],["out","Saídas"]],"Todos os tipos")}<input type="date" data-f="d1" value="${F.d1}" aria-label="De"><input type="date" data-f="d2" value="${F.d2}" aria-label="Até"></div>`+(L.length?`<div class="tw"><table><tr><th>ID</th><th>Produto</th><th>Tipo</th><th class="n">Qtd.</th><th>Data e hora</th></tr>${L.map(m=>{const p=prod(m.pid);return`<tr><td class="sub">${m.id}</td><td>${p?e(p.nome):"(excluído)"}</td><td><span class="bd ${m.tipo=="in"?"g1":"r1"}">${m.tipo=="in"?"Entrada":"Saída"}</span></td><td class="n">${m.qty}</td><td class="sub">${fd(m.date)}</td></tr>`}).join("")}</table></div>`:'<div class="card empty">Nenhuma movimentação neste filtro.</div>')}
function mform(){if(!S.products.length)return toast("Cadastre um produto primeiro.",1);modal(`<h2>Registrar movimentação</h2><label>Produto<select id="mp2">${S.products.map(p=>`<option value="${p.id}">${e(p.nome)} (${p.qty} em estoque)</option>`).join("")}</select></label><label>Tipo<select id="mt2"><option value="in">Entrada</option><option value="out">Saída</option></select></label><label>Quantidade<input id="mq" type="number" min="1" step="1" value="1"></label><div class="err" id="fe"></div><div class="row" style="justify-content:flex-end"><button class="btn g" data-a="close">Cancelar</button><button class="btn" data-a="msave">Confirmar</button></div>`)}

async function msave(){
  const p=prod($("#mp2").value),tipo=$("#mt2").value,q=Number($("#mq").value),er=$("#fe");
  if(!Number.isInteger(q)||q<1)return er.textContent="Informe uma quantidade inteira maior que 0.";
  if(tipo=="out"&&q>p.qty)return er.textContent=`Saída maior que o estoque: só há ${p.qty} un. de ${p.nome}.`;

  if(apiOnline){
    const res=await fetch(`${API}/movimentacoes`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pid:p.id,tipo,qty:q})}).catch(()=>null);
    if(res&&res.ok){
      const data=await res.json();
      p.qty=data.produto.qty;
      S.moves.push(data.movimentacao);
    }
  }else{
    p.qty+=tipo=="in"?q:-q;
    S.moves.push({id:"M-"+String(S.nm++).padStart(4,"0"),pid:p.id,tipo,qty:q,date:new Date().toISOString()});
  }
  save();close();toast(tipo=="in"?"Entrada registrada.":"Saída registrada.");
  if(st(p)!="ok")toast(`Alerta: ${p.nome} está com ${BD[st(p)][0].toLowerCase()}.`,1);
  render();
}

function report(){let P=S.products.filter(p=>!F.rc||p.cat==F.rc),t=F.rt,v=P.reduce((a,p)=>a+p.qty*p.price,0);const pr=p=>[p.id,p.nome,p.cat,p.qty,p.min,brl(p.price),BD[st(p)][0]],H=["ID","Produto","Categoria","Qtd.","Mín.","Preço","Situação"];
if(t=="mov"){const R=S.moves.filter(m=>{const p=prod(m.pid);return(!F.rc||(p&&p.cat==F.rc))&&(!F.rd1||m.date.slice(0,10)>=F.rd1)&&(!F.rd2||m.date.slice(0,10)<=F.rd2)}).sort((a,b)=>b.date.localeCompare(a.date));return{H:["ID","Produto","Categoria","Tipo","Qtd.","Data"],R:R.map(m=>{const p=prod(m.pid);return[m.id,p?p.nome:"(excluído)",p?p.cat:"-",m.tipo=="in"?"Entrada":"Saída",m.qty,fd(m.date)]}),v}}
if(t=="baixo")P=P.filter(p=>st(p)=="low");if(t=="zero")P=P.filter(p=>st(p)=="out");if(t=="valor")return{H:["Categoria","Itens","Valor em estoque"],R:cats().filter(c=>!F.rc||c==F.rc).map(c=>{const L=P.filter(p=>p.cat==c);return[c,L.reduce((a,p)=>a+p.qty,0),brl(L.reduce((a,p)=>a+p.qty*p.price,0))]}),v};return{H,R:P.map(pr),v}}
function reps(){const r=report();return hdr("Relatórios","Dados reais da aplicação, com filtros e exportação",`<button class="btn" data-a="csv">Exportar CSV</button><button class="btn g" data-a="ccopy">Copiar CSV</button>`)+`<div class="bar">${sel("rt",[["geral","Geral de produtos"],["mov","Movimentações"],["baixo","Abaixo do mínimo"],["zero","Sem estoque"],["valor","Valor por categoria"]],"")}${sel("rc",cats().map(c=>[c,c]),"Todas as categorias")}<input type="date" data-f="rd1" value="${F.rd1}" aria-label="De"><input type="date" data-f="rd2" value="${F.rd2}" aria-label="Até"></div><div class="grid k5" style="margin-bottom:14px">${kp("Linhas no relatório",r.R.length)}${kp("Valor total do estoque"+(F.rc?" (categoria)":""),brl(r.v))}</div>`+(r.R.length?`<div class="tw"><table><tr>${r.H.map(h=>`<th>${h}</th>`).join("")}</tr>${r.R.map(x=>`<tr>${x.map(c=>`<td>${e(c)}</td>`).join("")}</tr>`).join("")}</table></div>`:'<div class="card empty">Nenhum dado para este relatório e filtro.</div>')+`<p class="sub">O período filtra apenas o relatório de movimentações.</p>`}
function csv(){const r=report();return[r.H,...r.R].map(x=>x.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(";")).join("\n")}
function sets(){const c=S.cfg;return hdr("Configurações","Empresa e parâmetros do sistema")+`<div class="grid g2"><div class="card"><h2>Empresa e estoque</h2><label>Nome da empresa<input id="sc" value="${e(c.company)}"></label><label>CNPJ<input id="sj" value="${e(c.cnpj)}" placeholder="00.000.000/0000-00"></label><label>E-mail de contato<input id="se" type="email" value="${e(c.email)}"></label><label>Estoque mínimo padrão (novos produtos)<input id="sm" type="number" min="0" value="${c.defMin}"></label><label style="display:flex;gap:8px;align-items:center;color:var(--tx)"><input id="sa" type="checkbox" style="width:auto;margin:0" ${c.alerts?"checked":""}>Exibir faixa de alerta no dashboard</label><div class="err" id="fe"></div><button class="btn" data-a="ssave">Salvar configurações</button></div>
<div class="card"><h2>Sobre o SmartStock</h2><p class="sub">Versão 2.0 Full-Stack · projeto do Programa de Estágio de Férias DEV, Eniac.</p><p class="sub">Persistência ativa em Banco de Dados SQLite via API REST Node.js + Express, com Webhooks prontos para n8n e Agentes de IA.</p><button class="btn g" data-a="reset">Restaurar dados iniciais no banco</button></div></div>`}

async function ssave(){
  const m=Number($("#sm").value),er=$("#fe");
  if($("#sc").value.trim().length<2)return er.textContent="Informe o nome da empresa.";
  if(!/^\S+@\S+\.\S+$/.test($("#se").value))return er.textContent="E-mail inválido.";
  if(!Number.isInteger(m)||m<0)return er.textContent="O mínimo padrão deve ser um inteiro igual ou maior que 0.";
  Object.assign(S.cfg,{company:$("#sc").value.trim(),cnpj:$("#sj").value.trim(),email:$("#se").value.trim(),defMin:m,alerts:$("#sa").checked});
  if(apiOnline)await fetch(`${API}/config`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(S.cfg)}).catch(()=>{});
  save();toast("Configurações salvas.");render();
}

/* ASSISTENTE */
const nz=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function ask(q){const n=nz(q),P=S.products,low=P.filter(p=>st(p)=="low"),out=P.filter(p=>st(p)=="out"),ls=a=>a.map(p=>`• ${e(p.nome)}: ${p.qty} un. (mín. ${p.min})`).join("<br>");
if(/reposi|repor|comprar|precisa/.test(n))return out.length+low.length?`Precisam de reposição:<br>${ls([...out,...low])}`:"Nenhum produto precisa de reposição agora.";
if(/sem estoque|zerad|esgot/.test(n))return out.length?`Sem estoque:<br>${ls(out)}`:"Nenhum produto está sem estoque.";
if(/baixo|minimo/.test(n))return low.length?`Com estoque baixo:<br>${ls(low)}`:"Nenhum produto com estoque baixo.";
if(/valor|quanto vale|total/.test(n))return`O estoque vale ${brl(P.reduce((a,p)=>a+p.qty*p.price,0))}, com ${P.reduce((a,p)=>a+p.qty,0)} itens em ${P.length} produtos.`;
if(/movimenta|ultim|recente|historico/.test(n)){const r=[...S.moves].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);return"Últimas movimentações:<br>"+r.map(m=>`• ${fd(m.date)} · ${m.tipo=="in"?"entrada":"saída"} de ${m.qty} · ${prod(m.pid)?e(prod(m.pid).nome):"(excluído)"}`).join("<br>")}
if(/resumo|situacao|atencao|panorama/.test(n))return`Resumo: ${P.length} produtos, ${out.length} sem estoque e ${low.length} com estoque baixo. Valor estimado: ${brl(P.reduce((a,p)=>a+p.qty*p.price,0))}.${out.length?` Prioridade: ${e(out[0].nome)}.`:""}`;
const c=cats().find(c=>n.includes(nz(c)));if(c)return`Categoria ${e(c)}:<br>`+P.filter(p=>p.cat==c).map(p=>`• ${e(p.nome)}: ${p.qty} un. (${BD[st(p)][0]})`).join("<br>");
const f=P.filter(p=>nz(p.nome).split(/\s+/).some(w=>w.length>2&&n.includes(w)));if(f.length)return f.slice(0,4).map(p=>`${e(p.nome)}: ${p.qty} un., mín. ${p.min}, ${brl(p.price)} · ${BD[st(p)][0]}`).join("<br>");
return"Não entendi. Tente: “o que precisa de reposição?”, “resumo do estoque”, “últimas movimentações”, “valor total” ou o nome de um produto."}
function ai(){return hdr("Assistente","Consultas inteligentes sobre os dados do estoque em tempo real")+`<div class="card"><p class="sub" style="margin-top:0">Conectado aos dados em tempo real da API (endpoint <code>/api/ia/contexto-estoque</code> disponível para integração com n8n e LLMs).</p><div class="chat" id="chat">${chat.length?chat.map(m=>`<div class="m ${m.u?"u":""}">${m.u?e(m.t):m.t}</div>`).join(""):'<div class="sub">Pergunte algo ou toque em uma sugestão.</div>'}</div><div class="row" style="margin-bottom:10px">${["O que precisa de reposição?","Resumo do estoque","Últimas movimentações","Valor total"].map(s=>`<button class="btn g s" data-a="ask" data-q="${s}">${s}</button>`).join("")}</div><div class="row"><input id="aq" style="flex:1" placeholder="Digite sua pergunta…"><button class="btn" data-a="send">Enviar</button></div></div>`}
function send(q){q=(q||"").trim();if(!q)return;chat.push({u:1,t:q},{t:ask(q)});render();const c=$("#chat");if(c)c.scrollTop=c.scrollHeight}

/* ROUTER */
const V={dashboard:dash,produtos:prods,movimentacao:moves,relatorios:reps,assistente:ai,config:sets};
function lab(){document.querySelectorAll("#main table").forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent.trim());[...t.rows].slice(1).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||""))})}
function render(){if(!auth)return;$("#nav").innerHTML=NAV.map(n=>`<a href="#${n[0]}" class="${n[0]==route?"on":""}" ${n[0]==route?'aria-current="page"':""}><i>${n[1]}</i>${n[2]}</a>`).join("");const k=document.activeElement&&document.activeElement.dataset.f;$("#main").innerHTML=V[route]();lab();$(".foot").innerHTML=`<b>${e(S.cfg.company)}</b>SmartStock · Eniac<br>${apiOnline?'Conectado à API & SQLite':'Armazenamento local'}`;if(k){const x=document.querySelector(`[data-f="${k}"]`);if(x){x.focus();if(x.type=="text"||x.tagName=="INPUT"&&!x.type)try{x.setSelectionRange(x.value.length,x.value.length)}catch(_){}}}}
function go(r){route=V[r]?r:"dashboard";render();scrollTo(0,0)}
addEventListener("hashchange",()=>auth&&go(location.hash.slice(1)));
addEventListener("keydown",x=>{if(x.key=="Escape")close();if(x.key=="Enter"){if(x.target.id=="aq")send(x.target.value);if(x.target.tagName=="INPUT"&&x.target.closest("#modal")){const pb=$("#modal .btn:not(.g)");if(pb)pb.click()}if(!auth&&(x.target.id=="pw"||x.target.id=="em"))doLogin()}});
document.addEventListener("input",x=>{const k=x.target.dataset&&x.target.dataset.f;if(k&&x.target.tagName=="INPUT"&&x.target.type=="text"||k=="q"){F[k]=x.target.value;render()}});
document.addEventListener("change",x=>{const k=x.target.dataset&&x.target.dataset.f;if(k){F[k]=x.target.value;render()}});
document.addEventListener("click",async x=>{if(x.target.id=="modal")return close();const b=x.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,id=b.dataset.id;
({login:doLogin,logout(){auth=false;showLogin()},close,pnew:()=>pform(),pedit:()=>pform(id),psave:()=>psave(id),
pdel(){const p=prod(id);modal(`<h2>Excluir produto?</h2><p class="sub">${e(p.nome)} será removido. O histórico de movimentações permanece, sem o nome do produto.</p><div class="row" style="justify-content:flex-end"><button class="btn g" data-a="close">Cancelar</button><button class="btn r" data-a="pdel2" data-id="${id}">Excluir</button></div>`)},
async pdel2(){
  if(apiOnline)await fetch(`${API}/produtos/${id}`,{method:"DELETE"}).catch(()=>{});
  S.products=S.products.filter(p=>p.id!=id);save();close();toast("Produto excluído.");render();
},
mnew:mform,msave,ssave,
async reset(){
  if(apiOnline){await fetch(`${API}/reset`,{method:"POST"}).catch(()=>{});await syncFromApi();}
  else{S=seed();save();}
  toast("Dados demonstrativos restaurados.");render();
},
csv(){try{const u=URL.createObjectURL(new Blob(["\ufeff"+csv()],{type:"text/csv"})),l=document.createElement("a");l.href=u;l.download="smartstock-"+F.rt+".csv";document.body.append(l);l.click();l.remove();toast("Se o download não iniciar, use “Copiar CSV”.")}catch(_){toast("Não foi possível baixar. Use “Copiar CSV”.",1)}},
ccopy(){navigator.clipboard.writeText(csv()).then(()=>toast("CSV copiado.")).catch(()=>toast("Não foi possível copiar neste navegador.",1))},
ask:()=>send(b.dataset.q),send:()=>send($("#aq").value)})[a]()});

load();syncFromApi();showLogin();
