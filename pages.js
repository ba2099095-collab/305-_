/* شاشات مضافة: تتبع الطلب، الدخول التجريبي، طلبات الانضمام، إدارة العملاء/المندوبين/المنتجات، إعدادات المنصة والأسرة. كلها محلية. */
(()=>{
const $=i=>document.getElementById(i), h=escapeHtml, KEY='sufra_pages';
const blank=()=>({session:null,apps:[],suspended:[],pay:true,commission:10});
let P=blank(); try{P={...P,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{showToast('تعذر الحفظ في المتصفح')}};
const card='bg-white rounded-3xl p-6 shadow-card border border-gray-100 space-y-3';
const inp='w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm';
const btn='px-4 py-2 rounded-xl bg-keeta hover:bg-keeta-dark text-gray-900 text-xs font-black';
const sub='px-3 py-1.5 rounded-xl bg-gray-100 text-xs font-black';
const box=(t,b)=>`<div class="${card}"><h3 class="text-lg font-black">${t}</h3>${b}</div>`;
const none=t=>`<p class="text-sm text-gray-500">${t}</p>`;
const demo='<p class="text-xs font-bold text-amber-700">تجريبي: يحفظ في هذا المتصفح فقط</p>';
const phoneOk=v=>/^05\d{8}$/.test(v);
const cancelled=()=>{try{return JSON.parse(localStorage.getItem('sufra_extra')).cancelled||[]}catch{return[]}};
const act=(a,v,t,c=sub)=>`<button type="button" class="${c}" data-p="${a}" data-v="${h(v)}">${t}</button>`;

/* ===== الصفحات المستقلة (#track/ID و #login و #edit/store/product) ===== */
const STAGES=['تم استلام الطلب','تم تأكيد الطلب','جاري التجهيز','خرج للتوصيل','تم التوصيل'];
const STAGE_OF={'تم استلام الطلب':0,'تم تأكيد الأسرة':1,'قيد التجهيز':2,'جاهز للاستلام':2,'المندوب في الطريق':2,'المندوب استلم الطلب':2,'خرج للتوصيل':3,'تم التوصيل':4};
document.querySelector('main').insertAdjacentHTML('beforeend','<section id="view-page" class="role-view hidden max-w-2xl mx-auto space-y-4"></section>');
const page=$('view-page');
function showPage(html){
 document.querySelectorAll('.role-view').forEach(v=>v.classList.add('hidden'));
 page.classList.remove('hidden');$('customerHeaderTools').classList.add('hidden');$('floatingCartBar').classList.add('hidden');
 page.innerHTML=`<a href="#" class="inline-block ${sub}">→ رجوع</a>`+html;scrollTo(0,0);
}
function trackPage(id){
 const c=cancelled().find(o=>o.id===id),o=appState.orders.find(o=>o.id===id)||c;
 if(!o)return box('الطلب غير موجود',none('تأكد من رقم الطلب.'));
 const i=STAGE_OF[o.status]??0;
 const steps=c?'<p class="text-base font-black text-red-600">تم إلغاء الطلب</p>':`<ol class="space-y-3">${STAGES.map((s,n)=>`<li class="flex items-center gap-3"><span class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 ${n<=i?'bg-keeta border-keeta':'bg-white border-gray-200 text-gray-400'}">${n<=i?'✓':n+1}</span><span class="text-sm font-bold ${n<=i?'text-gray-900':'text-gray-400'}">${s}</span></li>`).join('')}</ol>`;
 return box(`تتبع الطلب #${h(o.id)}`,steps)+box(h(o.storeName),o.items.map(x=>`<p class="flex justify-between text-sm font-bold"><span>${h(x.name)} × ${x.qty}</span><span>${x.price*x.qty} ريال</span></p>`).join('')+`<p class="text-base font-black text-coral">الإجمالي ${o.total} ريال</p><p class="text-xs text-gray-500">${h(o.address)}<br>${h(o.payment)}</p><p class="text-xs text-gray-500">${(o.log||[]).map(h).join(' | ')}</p>`+act('support',o.id,'الدعم والمساعدة',btn));
}
function loginPage(){
 const s=P.session;
 if(s)return box('حسابي',`<p class="text-sm font-bold">${h(s.name)}، ${h(s.phone)}</p>${act('logout','','تسجيل الخروج')}`+demo);
 return box('تسجيل الدخول أو إنشاء حساب',`<input id="pName" class="${inp}" placeholder="الاسم"><input id="pPhone" class="${inp}" inputmode="tel" placeholder="05xxxxxxxx">${act('sendcode','','أرسل رمز التحقق',btn)}<div id="pCodeWrap" class="hidden space-y-2"><p class="text-xs font-bold">ما فيه رسائل SMS في النسخة التجريبية، الرمز: 1234</p><input id="pCode" class="${inp}" inputmode="numeric" placeholder="الرمز">${act('verify','','تحقق ودخول',btn)}</div>`+demo);
}
function editPage(sid,pid){
 const p=appState.stores.find(s=>s.id===sid)?.products.find(p=>p.id===pid);
 if(!p)return box('المنتج غير موجود','');
 return box('تعديل المنتج',`<label class="text-xs font-bold">الاسم<input id="eName" class="${inp}" value="${h(p.name)}"></label><label class="text-xs font-bold">السعر<input id="ePrice" type="number" min="1" class="${inp}" value="${p.price}"></label><label class="text-xs font-bold">الكمية المتاحة (فارغ = غير محدودة)<input id="eStock" type="number" min="0" class="${inp}" value="${p.stock??''}"></label><label class="text-xs font-bold">الوصف<textarea id="eDesc" class="${inp}">${h(p.desc||'')}</textarea></label>${act('saveprod',sid+'/'+pid,'حفظ',btn)}`);
}
function route(){
 const [r,a,b]=location.hash.slice(1).split('/').map(decodeURIComponent);
 if(r==='track')return showPage(trackPage(a));
 if(r==='login')return showPage(loginPage());
 if(r==='edit')return showPage(editPage(a,b));
 if(r==='store'&&appState.stores.some(s=>s.id===a)){if(!$('view-page').classList.contains('hidden')||$('view-customer').classList.contains('hidden'))switchRole('customer');if(selectedStoreId!==a){switchCustomerSub('stores');enterStoreBase(a)}return}
 if(!page.classList.contains('hidden'))switchRole(lastRole);
 else if(!r&&selectedStoreId){returnBase()}
}
let lastRole='customer';
document.querySelectorAll('.role-tab').forEach(b=>b.addEventListener('click',()=>{lastRole=b.dataset.role;history.replaceState(null,'',location.pathname+location.search)}));
const enterStoreBase=window.enterStore,returnBase=window.returnToStoresList;
window.enterStore=id=>{enterStoreBase(id);if(location.hash!=='#store/'+id)location.hash='store/'+id};
window.returnToStoresList=()=>{returnBase();history.replaceState(null,'',location.pathname+location.search)};
addEventListener('hashchange',route);

/* ===== الأسرة: انضمام، إعدادات، تعديل المنتجات ===== */
const appForm=(type,title,city)=>`<details class="${card}"><summary class="font-black cursor-pointer">${title}</summary><input id="j${type}Name" class="${inp}" placeholder="${type==='family'?'اسم الأسرة':'الاسم'}"><input id="j${type}Phone" class="${inp}" placeholder="05xxxxxxxx">${city?`<input id="j${type}City" class="${inp}" placeholder="المدينة - الحي">`:''}${act('apply',type,'إرسال الطلب',btn)}<div id="j${type}List"></div>${demo}</details>`;
$('view-merchant').insertAdjacentHTML('afterbegin',appForm('family','التقديم للانضمام كأسرة منتجة',true));
$('view-driver').insertAdjacentHTML('afterbegin',appForm('courier','التقديم للانضمام كمندوب',false));
$('view-merchant').insertAdjacentHTML('beforeend',`<div class="${card}"><h3 class="text-lg font-black">إعدادات الأسرة</h3><input id="sName" class="${inp}" aria-label="اسم المتجر"><textarea id="sDesc" class="${inp}" placeholder="وصف الأسرة"></textarea><input id="sFee" type="number" min="0" class="${inp}" aria-label="رسوم التوصيل"><label class="block text-xs font-bold">شعار الأسرة<input id="sLogo" type="file" accept="image/*" class="block w-full"></label>${act('savestore','','حفظ الإعدادات',btn)}<p id="sCommission" class="text-xs text-gray-500"></p></div>`);
const myStore=()=>appState.stores.find(s=>s.id===selectedMerchantId);
let shown='';
function merchantExtras(){
 const s=myStore();if(!s)return;
 if(shown!==s.id){shown=s.id;$('sName').value=s.name;$('sDesc').value=s.about||'';$('sFee').value=s.deliveryFee??0}
 $('sCommission').textContent='عمولة المنصة (تقديرية): '+P.commission+'%';
 [...$('merchantProductsContainer').children].forEach((el,i)=>{const p=s.products[i];if(p)el.lastElementChild.insertAdjacentHTML('beforebegin',`<span class="text-xs text-gray-500">${p.stock??'∞'}</span><a class="${sub}" href="#edit/${s.id}/${p.id}">تعديل</a>`)});
}
$('sLogo').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,200/img.width);c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);myStore().logo=c.toDataURL('image/jpeg',.8);saveState();renderAll();showToast('تم تحديث الشعار')};img.src=u});
function logos(){document.querySelectorAll('#storesListContainer article, #singleStoreContainer').forEach(el=>{const s=appState.stores.find(s=>s.id===(el.id?selectedStoreId:el.getAttribute('onclick')?.split("'")[1]));const a=el.querySelector('[class*="bg-gradient-to-br"]');if(s?.logo&&a&&!a.querySelector('img'))a.innerHTML=`<img alt="" class="w-full h-full object-cover rounded-xl" src="${h(s.logo)}">`});
 const s=appState.stores.find(s=>s.id===selectedStoreId);if(s){document.querySelectorAll('#singleStoreContainer img[class*="w-24"]').forEach((img,i)=>{img.style.cursor='pointer';img.onclick=()=>addToCart(s.id,s.products.filter(p=>!p.hidden&&(!$('storeSearchInput').value.trim()||(p.name+p.desc).toLowerCase().includes($('storeSearchInput').value.trim().toLowerCase())))[i]?.id)})}}
new MutationObserver(logos).observe($('csub-stores'),{childList:true,subtree:true});

/* ===== المندوب ===== */
$('view-driver').insertAdjacentHTML('beforeend','<div id="pHistory"></div>');
function driverExtras(){
 const add=(id,list)=>[...$(id).children].forEach((el,i)=>{if(list[i])el.insertAdjacentHTML('beforeend',`<a class="inline-block ${sub}" href="#track/${list[i].id}">تفاصيل الطلب</a>`)});
 add('driverAvailableContainer',appState.orders.filter(o=>o.status==='جاهز للاستلام'&&!o.driverAssigned));
 add('driverAssignedContainer',appState.orders.filter(o=>o.driverAssigned));
 const done=appState.orders.filter(o=>o.driverAssigned&&o.status==='تم التوصيل');
 $('pHistory').innerHTML=box('سجل الطلبات',done.map(o=>`<a class="block text-sm font-bold" href="#track/${o.id}">#${h(o.id)}، ${h(o.storeName)}، ${o.total} ريال</a>`).join('')||none('ما فيه طلبات مكتملة'));
}

/* ===== الإدارة ===== */
$('view-admin').insertAdjacentHTML('beforeend','<div id="pAdmin" class="grid grid-cols-1 lg:grid-cols-2 gap-6"></div>');
function adminExtras(){
 const people={};appState.orders.forEach(o=>{(people[o.customerPhone]||={name:o.customerName,n:0}).n++});
 if(P.session)people[P.session.phone]||={name:P.session.name,n:0};
 const row=(t,b)=>`<div class="flex items-center justify-between gap-2 text-sm font-bold"><span>${t}</span><span class="flex gap-2">${b}</span></div>`;
 const pend=P.apps.filter(a=>a.status==='معلق');
 $('pAdmin').innerHTML=
 box('طلبات الانضمام',pend.map(a=>row(`${a.type==='family'?'أسرة':'مندوب'}: ${h(a.name)}، ${h(a.phone)}`,act('approve',a.id,'قبول',btn)+act('reject',a.id,'رفض'))).join('')||none('ما فيه طلبات معلقة'))+
 box('العملاء',Object.entries(people).map(([ph,c])=>row(`${h(c.name)} (${h(ph)})، طلبات: ${c.n}`,act('suspend',ph,P.suspended.includes(ph)?'تفعيل':'إيقاف'))).join('')||none('ما فيه عملاء'))+
 box('المندوبين',P.apps.filter(a=>a.type==='courier'&&a.status!=='معلق').map(a=>row(`${h(a.name)}: ${a.status}`,a.status==='مرفوض'?'':act('courier',a.id,a.status==='موقوف'?'تفعيل':'إيقاف'))).join('')||none('يظهرون هنا بعد قبول طلباتهم'))+
 box('المنتجات',appState.stores.flatMap(s=>s.products.map(p=>row(`${h(p.name)} <span class="text-xs text-gray-400">${h(s.name)}</span>`,act('hide',s.id+'/'+p.id,p.hidden?'إظهار':'إخفاء')+`<a class="${sub}" href="#edit/${s.id}/${p.id}">تعديل</a>`))).join(''))+
 box('إعدادات المنصة',row('الدفع الإلكتروني (محاكاة): '+(P.pay?'مفتوح':'مقفل'),act('pay','',P.pay?'قفل':'فتح'))+`<label class="text-xs font-bold">عمولة المنصة %<input id="pComm" type="number" min="0" max="50" class="${inp}" value="${P.commission}"></label>`+act('comm','','حفظ العمولة',btn)+'<p class="text-xs font-bold text-amber-700">ما فيه دفع حقيقي، والمفتاح هنا لا يتحكم في الخادم.</p>');
}

/* ===== قيود الطلب: عميل موقوف، دفع مقفل، الكمية ===== */
document.addEventListener('submit',e=>{
 if(e.target.id!=='checkoutForm')return;
 const stop=m=>{e.preventDefault();e.stopPropagation();showToast(m)};
 if(P.suspended.includes($('checkoutPhoneInput').value.trim()))return stop('هذا الحساب موقوف');
 if(!P.pay&&$('checkoutPaymentInput').value!=='دفع عند الاستلام')return stop('الدفع الإلكتروني مقفل حالياً، اختر الدفع عند الاستلام');
 const s=appState.stores.find(s=>s.id===appState.cart[0]?.storeId);
 if(s&&!s.isOpen)return stop('المتجر مغلق حالياً');
 for(const p of s?.products||[]){const q=appState.cart.filter(i=>i.id.split('|')[0]===p.id).reduce((a,i)=>a+i.qty,0);if(q&&(p.hidden||(p.stock!=null&&q>p.stock)))return stop(p.name+': الكمية المتاحة '+(p.hidden?0:p.stock))}
},true);
appState.orders.forEach(o=>o.counted??=true);
function stockAndLinks(){
 let changed=false;
 appState.orders.filter(o=>!o.counted).forEach(o=>{o.counted=changed=true;const s=appState.stores.find(s=>s.id===o.storeId);o.items.forEach(i=>{const p=s?.products.find(p=>p.id===i.id.split('|')[0]);if(p?.stock!=null)p.stock=Math.max(0,p.stock-i.qty)})});
 if(changed)saveState();
 [...$('customerOrdersContainer').children].forEach((el,i)=>{const o=appState.orders[i];if(o&&!el.querySelector('[data-track]'))el.insertAdjacentHTML('beforeend',`<a data-track class="inline-block ${btn}" href="#track/${o.id}">تتبع الطلب</a>`)});
}
const wrap=(n,after)=>{const f=window[n];window[n]=(...a)=>{f(...a);after()}};
wrap('renderCustomerOrders',stockAndLinks);wrap('renderMerchant',merchantExtras);wrap('renderDriver',driverExtras);wrap('renderAdmin',adminExtras);
const banner=window.openActionBanner;window.openActionBanner=o=>{if(o.text.includes('إعادة ضبط')){const f=o.onConfirm;o.onConfirm=v=>{P=blank();save();shown='';f(v)}}banner(o)};
const add=window.addToCart;window.addToCart=(sid,pid)=>{const p=appState.stores.find(s=>s.id===sid)?.products.find(p=>p.id===pid);if(!p)return;if(p.hidden||p.stock===0)return showToast('المنتج غير متوفر');add(sid,pid)};

/* زر الدخول داخل «حسابي» */
new MutationObserver(()=>{const a=$('csub-account');if(a&&a.firstChild&&!a.querySelector('[data-login]'))a.insertAdjacentHTML('afterbegin',`<a data-login href="#login" class="md:col-span-2 text-center ${btn}">${P.session?'حساب '+h(P.session.name):'تسجيل الدخول / إنشاء حساب'}</a>`)}).observe($('csub-account'),{childList:true});

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-p]');if(!b||!b.closest('main')||b.closest('#xProd')||b.dataset.v===undefined)return;
 const {p:a,v}=b.dataset;
 if(a==='sendcode'){if(!$('pName').value.trim()||!phoneOk($('pPhone').value.trim()))return showToast('اكتب الاسم ورقم جوال صحيح');return $('pCodeWrap').classList.remove('hidden')}
 if(a==='verify'){if($('pCode').value.trim()!=='1234')return showToast('الرمز غير صحيح');P.session={name:$('pName').value.trim(),phone:$('pPhone').value.trim()};save();$('checkoutNameInput').value=P.session.name;$('checkoutPhoneInput').value=P.session.phone;showToast('أهلاً '+P.session.name);return route()}
 if(a==='logout'){P.session=null;save();return route()}
 if(a==='support'){location.hash='';switchRole('customer');switchCustomerSub('tickets');$('ticketOrderInput').value=v;return}
 if(a==='apply'){const n=$(`j${v}Name`).value.trim(),ph=$(`j${v}Phone`).value.trim(),c=$(`j${v}City`)?.value.trim();if(!n||!phoneOk(ph)||(v==='family'&&!c))return showToast('أكمل البيانات برقم جوال صحيح');if(P.apps.some(x=>x.type===v&&x.phone===ph&&x.status==='معلق'))return showToast('عندك طلب معلق');P.apps.push({id:'A'+Date.now(),type:v,name:n,phone:ph,city:c,status:'معلق'});showToast('وصل طلبك للإدارة')}
 if(a==='approve'||a==='reject'){const x=P.apps.find(x=>x.id===v);x.status=a==='approve'?'مقبول':'مرفوض';if(a==='approve'&&x.type==='family')appState.stores.push({id:'st_'+x.id,name:x.name,owner:x.name,category:'شعبي',city:x.city,rating:0,reviews:0,deliveryTime:'30-45 دقيقة',deliveryFee:10,isOpen:false,cover:'assets/img/placeholder.svg',avatarBg:'from-amber-400 to-orange-500',promo:'جديد',products:[]})}
 if(a==='courier'){const x=P.apps.find(x=>x.id===v);x.status=x.status==='موقوف'?'مقبول':'موقوف'}
 if(a==='suspend')P.suspended=P.suspended.includes(v)?P.suspended.filter(x=>x!==v):[...P.suspended,v];
 if(a==='hide'){const [s,i]=v.split('/');const p=appState.stores.find(x=>x.id===s).products.find(x=>x.id===i);p.hidden=!p.hidden}
 if(a==='pay')P.pay=!P.pay;
 if(a==='comm')P.commission=Math.max(0,Math.min(50,+$('pComm').value||0));
 if(a==='savestore'){const s=myStore();if(!$('sName').value.trim())return showToast('اكتب اسم المتجر');s.name=$('sName').value.trim();s.about=$('sDesc').value.trim();s.deliveryFee=Math.max(0,+$('sFee').value||0);showToast('تم الحفظ')}
 if(a==='saveprod'){const [s,i]=v.split('/');const p=appState.stores.find(x=>x.id===s).products.find(x=>x.id===i);const price=+$('ePrice').value;if(!$('eName').value.trim()||!(price>0))return showToast('الاسم والسعر مطلوبين');p.name=$('eName').value.trim();p.price=price;p.desc=$('eDesc').value.trim();p.stock=$('eStock').value===''?null:Math.max(0,Math.floor(+$('eStock').value));saveState();showToast('تم حفظ المنتج');return history.back()}
 save();saveState();renderAll();
 if(a==='apply')$(`j${v}List`).innerHTML=none('حالة طلبك: معلق');
});
if(P.session){$('checkoutNameInput').value=P.session.name;$('checkoutPhoneInput').value=P.session.phone}
renderAll();route();
})();
