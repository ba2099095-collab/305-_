(()=>{
const $=i=>document.getElementById(i),h=escapeHtml;
document.body.insertAdjacentHTML('beforeend','<div id="xProd" class="fixed inset-0 z-40 bg-gray-900/50 hidden overflow-y-auto p-3"><div id="xProdBody" class="bg-white max-w-md mx-auto rounded-3xl overflow-hidden"></div></div>');
const EXTRA={'شعبي':[['دقوس زيادة',3],['لبن',5]],'مشاوي':[['ثوم زيادة',3],['خبز إضافي',4]],'معجنات':[['صوص',3]],'حلويات':[['تغليف هدية',7]],'مشروبات':[['ثلج',0]]};
const close=()=>$('xProd').classList.add('hidden');
const add=window.addToCart;
function open(sid,pid){
 const s=appState.stores.find(s=>s.id===sid),p=s?.products.find(p=>p.id===pid);if(!p)return;
 let q=1;const ex=EXTRA[p.category]||[];
 $('xProdBody').innerHTML=`<img alt="" src="${h(p.image)}" class="w-full h-48 object-cover bg-keeta-light"><div class="p-5 space-y-3"><div class="flex justify-between"><h3 class="text-lg font-black">${h(p.name)}</h3><button id="xpX" aria-label="إغلاق" class="font-black">✕</button></div><p class="text-sm text-gray-500">${h(p.desc)}</p><p class="text-xs font-bold ${s.isOpen?'text-emerald-600':'text-red-600'}">${s.isOpen?'متوفر':'المتجر مغلق'}، للحساسية والمكونات تواصل مع الأسرة</p>${ex.map(([n,c])=>`<label class="flex justify-between text-sm font-bold"><span><input type="checkbox" value="${c}" data-n="${n}"> ${n}</span><span>+${c} ريال</span></label>`).join('')}<input id="xpNote" maxlength="80" placeholder="ملاحظاتك" class="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm"><div class="flex items-center gap-3"><button id="xpM" class="w-9 h-9 rounded-xl bg-gray-100">-</button><b id="xpQ">1</b><button id="xpP" class="w-9 h-9 rounded-xl bg-gray-100">+</button><button id="xpAdd" ${s.isOpen?'':'disabled'} class="flex-1 py-3 rounded-2xl bg-keeta font-black disabled:opacity-40">أضف للسلة</button></div><div class="flex gap-2 overflow-x-auto">${s.products.filter(o=>o.id!==pid).map(o=>`<button data-p="${h(o.id)}" class="shrink-0 px-3 py-2 rounded-xl bg-gray-100 text-xs font-bold">${h(o.name)}</button>`).join('')}</div></div>`;
 $('xProd').classList.remove('hidden');
 $('xpX').onclick=close;
 $('xpM').onclick=()=>$('xpQ').textContent=q=Math.max(1,q-1);
 $('xpP').onclick=()=>$('xpQ').textContent=++q;
 $('xProdBody').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>open(sid,b.dataset.p));
 $('xpAdd').onclick=()=>{
  const c=[...$('xProdBody').querySelectorAll('input:checked')],extra=[...c.map(i=>i.dataset.n),$('xpNote').value.trim()].filter(Boolean).join('، ');
  const item={id:pid+(extra?'|'+extra.replace(/['"\\<>&]/g,''):''),name:p.name+(extra?' ('+extra+')':''),price:p.price+c.reduce((a,i)=>a+ +i.value,0),image:p.image,storeId:sid,storeName:s.name,deliveryFee:s.deliveryFee??0,qty:q};
  const put=()=>{const f=appState.cart.find(i=>i.id===item.id);f?f.qty+=q:appState.cart.push(item);saveState();renderCart();renderCustomerStores();showToast('تمت الإضافة للسلة')};
  close();
  if(appState.cart.length&&appState.cart[0].storeId!==sid)openActionBanner({text:'السلة فيها طلب من أسرة ثانية، تبي تفرغها؟',onConfirm:()=>{appState.cart=[];put()}});else put();
 };
}
window.addToCart=open;
// رفع الصور من الجوال
function upload(label,done){
 const l=document.createElement('label');l.className='block text-xs font-bold space-y-1';l.innerHTML=label+'<input type="file" accept="image/*" class="block w-full">';
 l.lastChild.onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const m=new Image();m.onload=()=>{const k=Math.min(1,600/m.width),c=document.createElement('canvas');c.width=m.width*k;c.height=m.height*k;c.getContext('2d').drawImage(m,0,0,c.width,c.height);done(c.toDataURL('image/jpeg',.7));e.target.value=''};m.src=r.result};r.readAsDataURL(f)};
 return l;
}
$('prodImageInput').after(upload('صورة الطبق من جهازك',u=>{$('prodImageInput').value=u;showToast('الصورة جاهزة')}));
$('merchantAddProductForm').before(upload('صورة غلاف المتجر',u=>{const s=appState.stores.find(s=>s.id===selectedMerchantId);s.cover=u;saveState();renderAll();showToast('تم تحديث الغلاف')}));
// استرجاع صور البيانات الأصلية للنسخ المحفوظة
for(const d of DEFAULT_STATE.stores){const s=appState.stores.find(s=>s.id===d.id);if(!s)continue;const old=u=>u?.startsWith('data:image/svg');if(old(s.cover))s.cover=d.cover;for(const p of s.products){const q=d.products.find(q=>q.id===p.id);if(q&&old(p.image))p.image=q.image}}
saveState();renderAll();
})();
