const STORAGE_KEY='parcelas_app_modern';
let parcelas=[], editingId=null, importPending=[];

// LOGIN
function login(){
  const u=document.getElementById('username').value.trim();
  const p=document.getElementById('password').value;
  if(u==='SOLUÇÃO' && p==='SOL2025'){
    document.getElementById('loginScreen').style.display='none';
    document.getElementById('appScreen').style.display='block';
    load();
  } else alert('Usuário ou senha incorretos!');
}

// CRUD
function load(){ 
  try{ parcelas=JSON.parse(localStorage.getItem(STORAGE_KEY))||[]; }catch(e){ parcelas=[]; } 
  renderTable(); 
}
function saveToStorage(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(parcelas)); }
function uid(){ return Date.now()+Math.floor(Math.random()*999); }

function saveParcela(){
  const p={
    n_parcela:document.getElementById('n_parcela').value.trim(),
    vencimento:document.getElementById('vencimento').value,
    valor:parseFloat(document.getElementById('valor').value)||0,
    nome_socio:document.getElementById('nome_socio').value.trim(),
    cpf_socio:document.getElementById('cpf_socio').value.trim(),
    titulo_socio:document.getElementById('titulo_socio').value.trim(),
    forma_pagamento:document.getElementById('forma_pagamento').value,
    pago_por_titular:document.getElementById('pago_por_titular').value==='1'?1:0,
    nome_pagante:document.getElementById('nome_pagante').value.trim(),
    observacoes:document.getElementById('observacoes').value.trim(),
    quitada:document.getElementById('quitada').checked?1:0,
    data_pagamento:document.getElementById('data_pagamento').value || (document.getElementById('quitada').checked?new Date().toISOString().slice(0,10):'')
  };
  if(!p.n_parcela||!p.nome_socio){alert('Preencha Nº Parcela e Nome do Sócio');return;}
  if(editingId){ p.id=editingId; parcelas=parcelas.map(x=>x.id===editingId?p:x); editingId=null; }
  else { p.id=uid(); parcelas.push(p); }
  saveToStorage(); resetForm(); renderTable(); alert('Parcela salva!');
}

function editParcela(id){ 
  const p=parcelas.find(x=>x.id===id); if(!p) return; editingId=id;
  ['n_parcela','vencimento','valor','nome_socio','cpf_socio','titulo_socio','forma_pagamento','pago_por_titular','nome_pagante','observacoes','data_pagamento'].forEach(f=>document.getElementById(f).value=p[f]||'');
  document.getElementById('quitada').checked=p.quitada?true:false;
  window.scrollTo({top:0,behavior:'smooth'});
}

function removeParcela(id){ if(!confirm('Remover parcela?'))return; parcelas=parcelas.filter(x=>x.id!==id); saveToStorage(); renderTable(); }
function resetForm(){ editingId=null; ['n_parcela','vencimento','valor','nome_socio','cpf_socio','titulo_socio','forma_pagamento','pago_por_titular','nome_pagante','observacoes','data_pagamento'].forEach(f=>document.getElementById(f).value=''); document.getElementById('quitada').checked=false; }

// Render Table
function renderTable(){
  const search=document.getElementById('searchInput').value.toLowerCase();
  const q=document.getElementById('filterQuitada').value;
  let rows=parcelas.slice();
  if(search) rows=rows.filter(r=>(r.nome_socio||'').toLowerCase().includes(search)||(r.cpf_socio||'').toLowerCase().includes(search)||(r.n_parcela||'').toLowerCase().includes(search));
  if(q==='1') rows=rows.filter(r=>r.quitada===1); if(q==='0') rows=rows.filter(r=>r.quitada!==1);
  rows.sort((a,b)=>(a.vencimento||'').localeCompare(b.vencimento||''));
  const wrap=document.getElementById('tableWrap'); wrap.innerHTML='';
  if(rows.length===0){ wrap.innerHTML='<p>Nenhuma parcela</p>'; return; }
  rows.forEach(r=>{
    const div=document.createElement('div'); div.className='parcel-card';
    div.innerHTML=`
      <div class="parcel-header">${r.n_parcela} - <span style="font-weight:500;color:#2a7a32;">${r.nome_socio}</span> (${r.quitada?'Quitada':'Aberta'})</div>
      <div class="parcel-row"><span>Vencimento:</span><span>${r.vencimento||'-'}</span></div>
      <div class="parcel-row"><span>Valor:</span><span>${r.valor.toFixed(2)}</span></div>
      <div class="parcel-row"><span>CPF:</span><span>${r.cpf_socio||'-'}</span></div>
      <div class="parcel-row"><span>Título:</span><span>${r.titulo_socio||'-'}</span></div>
      <div class="parcel-row"><span>Pagamento:</span><span>${r.forma_pagamento||'-'}</span></div>
      <div class="parcel-row"><span>Pago por titular:</span><span>${r.pago_por_titular?'Sim':'Não'}</span></div>
      <div class="parcel-row"><span>Nome Pagante:</span><span>${r.nome_pagante||'-'}</span></div>
      <div class="parcel-row"><span>Data Pagamento:</span><span>${r.data_pagamento||'-'}</span></div>
      <div class="parcel-row"><span>Observações:</span><span>${r.observacoes||'-'}</span></div>
      <div class="parcel-actions">
        <button onclick="editParcela(${r.id})">Editar</button>
        <button class="secondary" onclick="removeParcela(${r.id})">Excluir</button>
      </div>`;
    wrap.appendChild(div);
  });
}

// Filters
function applyFilters(){ renderTable(); }

// Export CSV/XLSX
function exportCSV(){
  if(parcelas.length===0){ alert('Sem dados'); return; }
  const header=["Nº Parcela","Vencimento","Quitada (S/N)","Data do Pagamento","Nome do Sócio","CPF","Título","Valor","Forma","Pago por Titular?","Nome Pagante","Observações"];
  const rows=parcelas.map(p=>[p.n_parcela||'',p.vencimento||'',p.quitada?'Sim':'Não',p.data_pagamento||'',p.nome_socio||'',p.cpf_socio||'',p.titulo_socio||'',p.valor.toFixed(2),p.forma_pagamento||'',p.pago_por_titular?'Sim':'Não',p.nome_pagante||'',p.observacoes||'']);
  const csv=[header.join(',')].concat(rows.map(r=>r.map(c=>`"${c.replace(/"/g,'""')}"`).join(','))).join('\n');
  saveAs(new Blob([csv],{type:'text/csv;charset=utf-8'}),'parcelas.csv');
}
function exportXLSX(){
  if(parcelas.length===0){ alert('Sem dados'); return; }
  const ws_data=parcelas.map(p=>({"Nº Parcela":p.n_parcela||'',"Vencimento":p.vencimento||'',"Quitada":p.quitada?'Sim':'Não',"Data Pagamento":p.data_pagamento||'',"Nome do Sócio":p.nome_socio||'',"CPF":p.cpf_socio||'',"Título":p.titulo_socio||'',"Valor":p.valor||0,"Forma":p.forma_pagamento||'',"Pago por titular":p.pago_por_titular?'Sim':'Não',"Nome Pagante":p.nome_pagante||'',"Observações":p.observacoes||''}));
  const ws=XLSX.utils.json_to_sheet(ws_data);
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Parcelas');
  const wbout=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  saveAs(new Blob([wbout],{type:'application/octet-stream'}),'parcelas.xlsx');
}

// Clear All
function clearAll(){ if(confirm('Remover todos os dados?')){ parcelas=[]; saveToStorage(); renderTable(); } }

// Importação com modal
document.getElementById('fileInput').addEventListener('change', e=>{
  const file=e.target.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=function(evt){
    let data=evt.target.result, imported=[];
    if(file.name.endsWith('.csv')){
      const lines=data.split(/\r?\n/).slice(1).filter(l=>l.trim());
      imported=lines.map(l=>{
        const vals=l.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v=>v.replace(/^"|"$/g,'').replace(/""/g,'"'));
        return {id:uid(), n_parcela:vals[0], vencimento:vals[1], quitada:vals[2]==='Sim'?1:0, data_pagamento:vals[3], nome_socio:vals[4], cpf_socio:vals[5], titulo_socio:vals[6], valor:parseFloat(vals[7]||0), forma_pagamento:vals[8], pago_por_titular:vals[9]==='Sim'?1:0, nome_pagante:vals[10], observacoes:vals[11]};
      });
    } else if(file.name.endsWith('.xlsx')){
      const wb=XLSX.read(data,{type:'binary'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      imported=XLSX.utils.sheet_to_json(ws).map(p=>({...p,id:uid(),valor:Number(p.Valor)||0,quitada:p.Quitada==='Sim'?1:0,pago_por_titular:p['Pago por titular']==='Sim'?1:0,nome_socio:p['Nome do Sócio'],cpf_socio:p['CPF'],titulo_socio:p['Título'],forma_pagamento:p['Forma'],nome_pagante:p['Nome Pagante'],observacoes:p['Observações'],n_parcela:p['Nº Parcela'],data_pagamento:p['Data Pagamento']}));
    }
    importPending=imported; showImportModal();
  };
  if(file.name.endsWith('.xlsx')) reader.readAsBinaryString(file); else reader.readAsText(file);
  e.target.value='';
});

function showImportModal(){
  const list=document.getElementById('importList'); list.innerHTML='';
  importPending.forEach(p=>{
    const div=document.createElement('div'); div.className='modal-row';
    div.textContent=`${p.n_parcela} - ${p.nome_socio} - ${p.valor.toFixed(2)} - ${p.quitada?'Quitada':'Aberta'}`;
    list.appendChild(div);
  });
  document.getElementById('importModal').style.display='flex';
}

function confirmImport(){ parcelas=parcelas.concat(importPending); saveToStorage(); renderTable(); importPending=[]; document.getElementById('importModal').style.display='none'; alert('Importação concluída!'); }
function cancelImport(){ importPending=[]; document.getElementById('importModal').style.display='none'; }

// Eventos
document.getElementById('searchInput').addEventListener('input',()=>renderTable());
document.getElementById('filterQuitada').addEventListener('change',()=>renderTable());