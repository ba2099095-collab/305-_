(()=>{
const $=i=>document.getElementById(i),h=escapeHtml;
const chip=on=>'shrink-0 px-3 py-2 rounded-full text-xs font-bold border '+(on?'bg-gray-900 text-keeta border-gray-900':'bg-white text-gray-700 border-gray-200');
$('categoryChipsBar').parentNode.insertAdjacentHTML('afterend','<div id="xFilters" class="flex gap-2 overflow-x-auto pb-2"></div><div id="xSections" class="space-y-5"></div>');
const F=[['free','توصيل مجاني'],['open','مفتوح الآن'],['near','في حيي'],['offer','عروض وخصومات'],['fav','المفضلة']],S=[['rate','الأعلى تقييماً'],['price','الأقل سعراً'],['fast','الأسرع توصيلاً']];
function filters(){
 $('xFilters').innerHTML=F.map(([k,t])=>`<button data-f="${k}" class="${chip(xF.has(k))}">${t}</button>`).join('')+S.map(([k,t])=>`<button data-s="${k}" class="${chip(xOrder===k)}">${t}</button>`).join('')+`<select id="xCity" aria-label="المدينة والحي" class="${chip(!!xCity)}"><option value="">كل المدن والأحياء</option>${[...new Set(appState.stores.map(s=>s.city))].map(c=>`<option ${c===xCity?'selected':''}>${h(c)}</option>`).join('')}</select>`;
}
const row=(t,list)=>list.length?`<div class="space-y-2"><h3 class="text-base font-black">${t}</h3><div class="flex gap-3 overflow-x-auto pb-2">${list.map(([s,title,sub,img])=>`<button data-store="${h(s.id)}" class="shrink-0 w-40 text-right bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden"><img loading="lazy" alt="" src="${h(img)}" class="w-full h-24 object-cover bg-keeta-light"><span class="block px-3 pt-2 text-xs font-black truncate">${h(title)}</span><span class="block px-3 pb-2 text-[11px] text-gray-500 truncate">${h(sub)}</span></button>`).join('')}</div></div>`:'';
const card=s=>[s,s.name,'★ '+s.rating+'، '+s.city,s.cover];
function sections(){
 const n={};appState.orders.forEach(o=>o.items.forEach(i=>{const k=i.id.split('|')[0];n[k]=(n[k]||0)+i.qty}));
 const all=appState.stores,dishes=all.flatMap(s=>s.products.filter(p=>n[p.id]).map(p=>[n[p.id],[s,p.name,p.price+' ريال، '+s.name,p.image]])).sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[1]);
 $('xSections').innerHTML=row('عروض اليوم',all.filter(s=>s.isOpen&&s.promo&&s.promo!=='جديد').map(s=>[s,s.name,s.promo,s.cover]))+row('الأكثر طلباً',dishes)+row('وصل حديثاً',[...all].reverse().slice(0,4).map(card))+row('الأسر القريبة',all.filter(xTests.near).map(card))+row('الأعلى تقييماً',[...all].sort((a,b)=>b.rating-a.rating).slice(0,4).map(card));
}
const refresh=()=>{filters();renderCustomerStores()};
$('xFilters').addEventListener('click',e=>{const {f,s}=e.target.dataset;if(f)xF.has(f)?xF.delete(f):xF.add(f);else if(s)xOrder=xOrder===s?'':s;else return;refresh()});
$('xFilters').addEventListener('change',e=>{xCity=e.target.value;refresh()});
$('xSections').addEventListener('click',e=>{const b=e.target.closest('[data-store]');if(b)enterStore(b.dataset.store)});
const all=window.renderAll;window.renderAll=()=>{all();filters();sections()};
['locationSelect','locationSelectMobile'].forEach(i=>$(i).addEventListener('change',()=>{sections();renderCustomerStores()}));
document.body.insertAdjacentHTML('beforeend','<nav id="xNav" class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 grid grid-cols-5 text-[11px] font-bold">'+[['home','🏠','الرئيسية'],['search','🔍','البحث'],['orders','🧾','طلباتي'],['fav','❤️','المفضلة'],['account','👤','حسابي']].map(([k,i,t])=>`<button data-n="${k}" class="py-2"><span class="block text-lg">${i}</span>${t}</button>`).join('')+'</nav>');
document.querySelector('main').classList.add('pb-24','md:pb-6');$('floatingCartBar').classList.replace('bottom-5','bottom-20');
$('xNav').addEventListener('click',e=>{const k=e.target.closest('[data-n]')?.dataset.n;if(!k)return;switchRole('customer');
 if(k==='orders')return switchCustomerSub('orders');
 if(k==='account')return document.querySelector('[data-csub="account"]').click();
 xF.delete('fav');if(k==='fav')xF.add('fav');switchCustomerSub('stores');filters();
 if(k==='search')$('storeSearchInput').focus();if(k==='fav')$('storesListContainer').scrollIntoView();else scrollTo(0,0)});
filters();sections();
})();
