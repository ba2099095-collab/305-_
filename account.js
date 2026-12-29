(()=>{
const K='sufra_extra', $=i=>document.getElementById(i), h=escapeHtml;
const blank=()=>({wallet:0,fav:[],addr:[],notes:[],cancelled:[],rates:{},name:'',phone:'',coupons:[{c:'SUFRA10',p:10,on:true}]});
let x=blank(); try{x={...x,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{}
let code='';
const save=()=>{try{localStorage.setItem(K,JSON.stringify(x))}catch{}};
const note=t=>{x.notes.unshift({t,d:new Date().toLocaleString('ar-SA')});x.notes.length=Math.min(x.notes.length,15);save()};
const card='bg-white rounded-3xl p-6 shadow-card border border-gray-100 space-y-3';
const inp='w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm';
const btn='px-4 py-2 rounded-xl bg-keeta hover:bg-keeta-dark text-gray-900 text-xs font-black';
const box=(t,b)=>`<div class="${card}"><h3 class="text-lg font-black">${t}</h3>${b}</div>`;
const empty=t=>`<p class="text-sm text-gray-500">${t}</p>`;
const money=n=>Math.round(n*100)/100;
const totals=()=>{const sub=appState.cart.reduce((s,i)=>s+i.price*i.qty,0),fee=appState.cart[0]?.deliveryFee??0,c=x.coupons.find(c=>c.c===code&&c.on),off=c?money(sub*c.p/100):0;return{fee,off,total:money(sub+fee-off)}};

/* حسابي */
const tab=document.createElement('button');
tab.type='button';tab.dataset.csub='account';tab.textContent='حسابي';
tab.className='csub-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-white text-gray-700 border border-gray-200 whitespace-nowrap';
document.querySelector('.csub-btn').parentNode.append(tab);
$('view-customer').insertAdjacentHTML('beforeend','<div id="csub-account" class="csub-panel hidden grid grid-cols-1 md:grid-cols-2 gap-5"></div>');
tab.onclick=()=>{switchCustomerSub('account');account()};
function account(){
 $('csub-account').innerHTML=
 box('بياناتي',`<input id="xName" class="${inp}" placeholder="الاسم" value="${h(x.name)}"><input id="xPhone" class="${inp}" placeholder="الجوال" value="${h(x.phone)}"><button class="${btn}" data-a="profile">حفظ</button>`)+
 box('المحفظة',`<p class="text-2xl font-black text-coral">${x.wallet} ريال</p><button class="${btn}" data-a="topup">شحن 50 ريال</button>`)+
 box('عناويني',(x.addr.map((a,i)=>`<div class="flex justify-between text-sm font-bold"><span>${h(a)}${i===0?' <b class="text-emerald-600">(الافتراضي)</b>':''}</span><span class="flex gap-2">${i?`<button data-a="defaddr" data-v="${i}">افتراضي</button>`:''}<button data-a="editaddr" data-v="${i}">تعديل</button><button class="text-red-600" data-a="deladdr" data-v="${i}">حذف</button></span></div>`).join('')||empty('ما فيه عناوين محفوظة'))+`<input id="xAddr" class="${inp}" placeholder="عنوان جديد"><button class="${btn}" data-a="addr">إضافة العنوان</button>`)+
 box('المفضلة',appState.stores.filter(s=>x.fav.includes(s.id)).map(s=>`<button class="block text-sm font-bold" data-a="store" data-v="${h(s.id)}">❤️ ${h(s.name)}</button>`).join('')||empty('اضغط القلب على أي متجر'))+
 box('العروض والكوبونات',x.coupons.filter(c=>c.on).map(c=>`<p class="text-sm font-bold">${h(c.c)}: خصم ${c.p}%</p>`).join('')||empty('ما فيه عروض حالياً'))+
 box('الإشعارات',x.notes.map(n=>`<p class="text-sm">${h(n.t)} <span class="text-xs text-gray-400">${h(n.d)}</span></p>`).join('')||empty('ما فيه إشعارات'));
}

/* الدفع */
const sel=$('checkoutPaymentInput');
sel.innerHTML=['مدى / بطاقة ائتمانية','Apple Pay','STC Pay','المحفظة','دفع عند الاستلام'].map(v=>`<option>${v}</option>`).join('');
sel.insertAdjacentHTML('beforebegin',`<div class="flex gap-2"><input id="xCode" class="${inp}" placeholder="كود الخصم"><button type="button" class="${btn}" data-a="coupon">تطبيق</button></div><p id="xOff" class="text-xs font-black text-emerald-600"></p>`);
$('cartDrawer').classList.add('overflow-y-auto');$('cartItemsContainer').classList.replace('flex-1','shrink-0');
document.body.insertAdjacentHTML('beforeend','<div id="xPay" class="fixed inset-0 z-[60] bg-gray-900/50 hidden items-center justify-center p-4"><div id="xPayBody" class="bg-white w-full max-w-sm rounded-3xl p-6 space-y-3"></div></div>');
const hide=()=>$('xPay').classList.replace('flex','hidden');
let done;
function pay(method,amount,ok){
 done=ok;
 const f=v=>`<input class="${inp}" dir="ltr" disabled value="${v}">`;
 const fields=method.startsWith('مدى')?f('4111 1111 1111 1111')+f('12/30')+f('123'):method==='STC Pay'?f('05XXXXXXXX')+f('OTP 1234'):'';
 $('xPayBody').innerHTML=`<h3 class="text-lg font-black">${method}</h3><p class="text-xs font-bold text-amber-700">وضع تجريبي: ما ينسحب أي مبلغ</p>${fields}<button class="w-full py-3 rounded-2xl ${method==='Apple Pay'?'bg-black text-white':'bg-keeta'} font-black" data-a="paid">ادفع ${amount} ريال</button><button class="w-full text-sm text-gray-500" data-a="close">إلغاء</button>`;
 $('xPay').classList.replace('hidden','flex');
}
function place(d,method){
 const t=totals(),id='ORD-'+Date.now().toString().slice(-6);
 appState.orders.unshift({id,storeId:appState.cart[0].storeId,storeName:appState.cart[0].storeName,...d,payment:method,paid:method!=='دفع عند الاستلام',status:'تم استلام الطلب',deliveryFee:t.fee,discount:t.off,driverAssigned:false,items:appState.cart.map(({id,name,price,qty})=>({id,name,price,qty})),total:t.total,createdAt:new Date().toLocaleString('ar-SA')});
 appState.cart=[];code='';$('xCode').value='';saveState();$('checkoutForm').reset();closeCart();note('تم استلام طلبك '+id);switchCustomerSub('orders');renderAll();showToast('تم تأكيد طلبك #'+id);
}
$('cartDrawer').addEventListener('submit',e=>{
 e.preventDefault();e.stopPropagation();
 if(!appState.cart.length)return showToast('أضف أطباقاً للسلة أولاً');
 const d={customerName:$('checkoutNameInput').value.trim(),customerPhone:$('checkoutPhoneInput').value.trim(),address:$('checkoutAddressInput').value.trim()};
 const m=sel.value,{total}=totals();
 if(m==='دفع عند الاستلام')return place(d,m);
 if(m==='المحفظة'){if(x.wallet<total)return showToast('رصيد المحفظة ما يكفي');x.wallet=money(x.wallet-total);save();return place(d,m)}
 pay(m,total,()=>place(d,m));
},true);

/* لوحة الإدارة: المدفوعات والكوبونات */
$('view-admin').insertAdjacentHTML('beforeend','<div id="xAdmin" class="grid grid-cols-1 lg:grid-cols-2 gap-6"></div>');
function admin(){
 $('xAdmin').innerHTML=
 box('المدفوعات',appState.orders.map(o=>`<p class="text-sm flex justify-between"><span>${h(o.id)}، ${h(o.payment)}</span><b>${o.total} ريال ${o.paid?'✅':'⏳'}</b></p>`).join('')+x.cancelled.map(o=>`<p class="text-sm text-red-600">${h(o.id)} ملغي${o.paid?'، مسترجع للمحفظة':''}</p>`).join(''))+
 box('الكوبونات',x.coupons.map((c,i)=>`<div class="flex justify-between text-sm font-bold"><span>${h(c.c)} (${c.p}%)</span><button data-a="toggle" data-v="${i}">${c.on?'إيقاف':'تفعيل'}</button></div>`).join('')+`<input id="xNewC" class="${inp}" placeholder="الكود"><input id="xNewP" type="number" min="1" max="90" class="${inp}" placeholder="نسبة الخصم"><button class="${btn}" data-a="newc">إضافة</button>`);
}

window.xReject=id=>openActionBanner({text:'سبب رفض الطلب '+id,withInput:true,onConfirm:r=>{const i=appState.orders.findIndex(o=>o.id===id);if(i<0)return;const [o]=appState.orders.splice(i,1);if(o.paid)x.wallet=money(x.wallet+o.total);x.cancelled.unshift(o);save();saveState();note('رفضت الأسرة الطلب '+id+(r?': '+r:''));renderAll()}});
/* إلغاء وتقييم */
function orderExtras(){
 [...$('customerOrdersContainer').children].forEach((el,i)=>{const o=appState.orders[i];if(!o)return;
  el.insertAdjacentHTML('beforeend',`<p class="text-xs text-gray-500">${(o.log||[]).map(h).join(' | ')}</p><button class="${btn}" data-a="again" data-v="${h(o.id)}">إعادة الطلب</button>`);
  if(o.status==='تم استلام الطلب')el.insertAdjacentHTML('beforeend',`<button class="text-xs font-black text-red-600" data-a="cancel" data-v="${h(o.id)}">إلغاء الطلب</button>`);
  if(o.status==='تم التوصيل')el.insertAdjacentHTML('beforeend',`<div class="text-xl">${[1,2,3,4,5].map(n=>`<button data-a="rate" data-v="${h(o.id)}" data-n="${n}" class="${n<=(x.rates[o.id]||0)?'text-amber-500':'text-gray-300'}">★</button>`).join('')}</div>`);
 });
}
const wrap=(name,after)=>{const f=window[name];window[name]=(...a)=>{f(...a);after()}};
wrap('renderCustomerOrders',orderExtras);
wrap('renderAdmin',admin);
wrap('renderCart',()=>{const t=totals();$('cartTotalText').textContent=$('floatCartTotal').textContent=t.total+' ريال';$('xOff').textContent=t.off?'الخصم: '+t.off+' ريال':''});
const change=window.changeOrderStatus;
window.changeOrderStatus=(id,s,d)=>{change(id,s,d);const o=appState.orders.find(o=>o.id===id);if(o&&s==='تم التوصيل'){o.paid=true;saveState()}note(`الطلب ${id}: ${s}`);renderAll()};

const hearts=()=>document.querySelectorAll('#storesListContainer article:not([data-h])').forEach(el=>{el.dataset.h=1;const id=el.getAttribute('onclick').split("'")[1];el.firstElementChild.insertAdjacentHTML('beforeend',`<button class="absolute top-3 left-3 w-9 h-9 rounded-full bg-white shadow" data-a="fav" data-v="${h(id)}">${x.fav.includes(id)?'❤️':'🤍'}</button>`)});
new MutationObserver(hearts).observe($('storesListContainer'),{childList:true});

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();e.preventDefault();
 const {a,v,n}=b.dataset;
 if(a==='fav'){x.fav=x.fav.includes(v)?x.fav.filter(i=>i!==v):[...x.fav,v];b.textContent=x.fav.includes(v)?'❤️':'🤍'}
 if(a==='profile'){x.name=$('xName').value.trim();x.phone=$('xPhone').value.trim();$('checkoutNameInput').value=x.name;$('checkoutPhoneInput').value=x.phone;showToast('تم الحفظ')}
 if(a==='addr'&&$('xAddr').value.trim()){x.addr.push($('xAddr').value.trim());$('checkoutAddressInput').value=x.addr.at(-1)}
 if(a==='deladdr')x.addr.splice(v,1);
 if(a==='defaddr'){x.addr.unshift(...x.addr.splice(v,1));$('checkoutAddressInput').value=x.addr[0]}
 if(a==='editaddr')openActionBanner({text:'تعديل العنوان',withInput:true,defaultValue:x.addr[v],onConfirm:t=>{if(t.trim()){x.addr[v]=t.trim();save();account()}}});
 if(a==='store'){switchCustomerSub('stores');enterStore(v)}
 if(a==='topup')pay('مدى / بطاقة ائتمانية',50,()=>{x.wallet=money(x.wallet+50);note('تم شحن المحفظة 50 ريال');account()});
 if(a==='paid'){hide();const f=done;done=null;f&&f()}
 if(a==='close')hide();
 if(a==='coupon'){code=$('xCode').value.trim().toUpperCase();showToast(x.coupons.some(c=>c.c===code&&c.on)?'تم تطبيق الخصم':'الكود غير صحيح');renderCart()}
 if(a==='toggle'){x.coupons[v].on=!x.coupons[v].on;renderAll()}
 if(a==='newc'){const c=$('xNewC').value.trim().toUpperCase(),p=+$('xNewP').value;if(c&&p>0&&p<=90){x.coupons.push({c,p,on:true});admin()}else showToast('اكتب كود ونسبة من 1 إلى 90')}
 if(a==='cancel'){const i=appState.orders.findIndex(o=>o.id===v);if(i>-1){const [o]=appState.orders.splice(i,1);if(o.paid)x.wallet=money(x.wallet+o.total);x.cancelled.unshift(o);saveState();note('تم إلغاء الطلب '+v);renderAll()}}
 if(a==='again'){const o=appState.orders.find(o=>o.id===v),s=appState.stores.find(s=>s.id===o.storeId);if(!s?.isOpen)showToast('المتجر مغلق حالياً');else{appState.cart=o.items.map(i=>({...i,storeId:s.id,storeName:s.name,deliveryFee:s.deliveryFee,image:s.products.find(p=>p.id===i.id.split('|')[0])?.image}));saveState();renderCart();openCart()}}
 if(a==='rate'){x.rates[v]=+n;renderCustomerOrders()}
 save();
 if(['addr','deladdr','defaddr','profile'].includes(a))account();
},true);
const banner=window.openActionBanner;window.openActionBanner=o=>{if(o.text.includes('إعادة ضبط')){const f=o.onConfirm;o.onConfirm=v=>{x=blank();save();f(v)}}banner(o)};
$('checkoutNameInput').value=x.name;$('checkoutPhoneInput').value=x.phone;$('checkoutAddressInput').value=x.addr[0]||'';
hearts();renderAll();
})();
