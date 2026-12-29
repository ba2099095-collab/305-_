/* إذا تعذر تحميل صورة خارجية تظهر رسمة محلية بدلها */
(()=>{
const LOCAL = {
 "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80": "assets/img/dish-01.svg",
 "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=500&q=80": "assets/img/dish-02.svg",
 "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=500&q=80": "assets/img/dish-03.svg",
 "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80": "assets/img/dish-04.svg",
 "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80": "assets/img/dish-05.svg",
 "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=500&q=80": "assets/img/dish-06.svg",
 "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80": "assets/img/dish-07.svg",
 "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80": "assets/img/dish-08.svg",
 "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80": "assets/img/dish-09.svg",
 "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80": "assets/img/dish-10.svg",
 "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=500&q=80": "assets/img/dish-11.svg",
 "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80": "assets/img/dish-12.svg"
};
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img.tagName !== 'IMG' || img.dataset.fallback) return;
  img.dataset.fallback = '1';
  img.onerror = null;
  img.src = LOCAL[img.getAttribute('src')] || 'assets/img/placeholder.svg';
}, true);
})();
