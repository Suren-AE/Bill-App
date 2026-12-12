const $=id=>document.getElementById(id);
const fields=['dc','date','party','loading','unloading','transport','truck','item','emptyQty','fullQty','netQty','payment'];
const historyKey='challan-desk-history-v1';
const counterKey='challan-desk-next-ref-v1';
function localDateValue(d=new Date()){
 const pad=n=>String(n).padStart(2,'0');
 return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatDate(v){
 if(!v)return '';
 const d=new Date(v);
 if(Number.isNaN(d.getTime()))return v;
 const pad=n=>String(n).padStart(2,'0');
 let h=d.getHours(),ampm=h>=12?'pm':'am';h=h%12||12;
 return `Date: ${pad(d.getDate())}-${pad(d.getMonth()+1)}-${d.getFullYear()} ${h}:${pad(d.getMinutes())} ${ampm}`;
}
function val(id){return $(id).value.trim()}
function updateNet(){
 const empty=Number($('emptyQty').value||0),full=Number($('fullQty').value||0);
 const net=full-empty;
 $('netQty').value=Number.isFinite(net)?net.toFixed(3):'0.000';
}
function updatePreview(){
 updateNet();
 $('pDate').textContent=formatDate(val('date'));
 $('pRef').textContent='DC/Ref #: '+val('dc');
 const pairs={party:'pParty',loading:'pLoading',unloading:'pUnloading',transport:'pTransport',truck:'pTruck',item:'pItem'};
 Object.entries(pairs).forEach(([a,b])=>$(b).textContent=val(a));
 $('pEmpty').textContent=(Number(val('emptyQty')||0)).toFixed(3)+' MT';
 $('pFull').textContent=(Number(val('fullQty')||0)).toFixed(3)+' MT';
 $('pNet').textContent=(Number(val('netQty')||0)).toFixed(3)+' MT';
 $('pPayment').textContent=val('payment');
}
function nextRef(){
 const stored=Number(localStorage.getItem(counterKey)||13316)+1;
 localStorage.setItem(counterKey,String(stored));
 return String(stored);
}
function setNewDefaults(){
 $('dc').value=nextRef();
 $('date').value=localDateValue();
 $('party').value='CASH PARTY';$('loading').value='SA Quarry';$('unloading').value='Party Site';
 $('transport').value='CASH PARTY';$('truck').value='';$('item').value='MM';
 $('emptyQty').value='';$('fullQty').value='';$('payment').value='Cash';
 updatePreview();
}
function getBill(){const b={};fields.forEach(k=>b[k]=val(k));return b}
function loadBill(b){fields.forEach(k=>{if(b[k]!==undefined)$(k).value=b[k]});updatePreview()}
function getHistory(){try{return JSON.parse(localStorage.getItem(historyKey)||'[]')}catch{return []}}
function renderHistory(){
 const list=$('historyList'),items=getHistory();
 if(!items.length){list.innerHTML='<div class="empty">No saved challans yet.</div>';return}
 list.innerHTML='';
 items.slice().reverse().forEach(b=>{
  const row=document.createElement('div');row.className='history-item';
  const info=document.createElement('div');
  const strong=document.createElement('strong');strong.textContent=`DC #${b.dc} · ${b.truck||'No truck'}`;
  const small=document.createElement('small');small.textContent=formatDate(b.date).replace('Date: ','');
  info.append(strong,small);
  const btn=document.createElement('button');btn.className='secondary';btn.textContent='Load';
  btn.addEventListener('click',()=>{loadBill(b);window.scrollTo({top:0,behavior:'smooth'})});
  row.append(info,btn);list.append(row);
 });
}
fields.filter(k=>k!=='netQty').forEach(k=>$(k).addEventListener('input',updatePreview));
$('payment').addEventListener('change',updatePreview);
$('saveBtn').addEventListener('click',()=>{
 if(!$('dc').value.trim()||!$('date').value){alert('Please enter the DC number and date/time.');return}
 updatePreview();const b=getBill();const items=getHistory();
 const index=items.findIndex(x=>x.dc===b.dc);
 if(index>=0)items[index]=b;else items.push(b);
 localStorage.setItem(historyKey,JSON.stringify(items));renderHistory();
 $('saveBtn').textContent='Saved ✓';setTimeout(()=>$('saveBtn').textContent='Save challan',1400);
});
$('printBtn').addEventListener('click',()=>{updatePreview();window.print()});
$('newBtn').addEventListener('click',()=>{if(confirm('Start a new challan? Unsaved changes will be cleared.'))setNewDefaults()});
$('clearHistory').addEventListener('click',()=>{if(confirm('Delete all saved challans from this browser?')){localStorage.removeItem(historyKey);renderHistory()}});
$('dc').value=nextRef();$('date').value=localDateValue();updatePreview();renderHistory();
