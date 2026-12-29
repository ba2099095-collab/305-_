/* المنطق الأساسي */
function cloneDefault() {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return cloneDefault();
        const parsed = JSON.parse(raw);
        return {
          location: parsed.location || 'الدمام - الشاطئ',
          stores: Array.isArray(parsed.stores) ? parsed.stores : cloneDefault().stores,
          orders: Array.isArray(parsed.orders) ? parsed.orders : cloneDefault().orders,
          tickets: Array.isArray(parsed.tickets) ? parsed.tickets : cloneDefault().tickets,
          cart: Array.isArray(parsed.cart) ? parsed.cart : []
        };
      } catch {
        return cloneDefault();
      }
    }

    let appState = loadState();
    let selectedCategory = 'all';
    let selectedStoreId = null;
    let selectedMerchantId = appState.stores[0]?.id || '';
    let pendingActionCallback = null;
    const xF = new Set(); let xOrder = '', xCity = '';
    const xFavs = () => { try { return JSON.parse(localStorage.getItem('sufra_extra')).fav || []; } catch { return []; } };
    const xTests = { free: s => !s.deliveryFee, open: s => s.isOpen, near: s => s.city === appState.location, offer: s => s.isOpen && /خصم/.test(s.promo || ''), fav: s => xFavs().includes(s.id) };
    const xPass = s => [...xF].every(k => xTests[k](s)) && (!xCity || s.city === xCity);
    const minP = s => Math.min(...s.products.map(p => p.price), 1e9);
    const xSort = (a, b) => xOrder === 'rate' ? b.rating - a.rating : xOrder === 'price' ? minP(a) - minP(b) : xOrder === 'fast' ? parseInt(a.deliveryTime) - parseInt(b.deliveryTime) : 0;

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      } catch {
        showToast('تعذر حفظ البيانات في المتصفح');
      }
    }

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function showToast(msg) {
      const el = document.getElementById('toastNotification');
      el.textContent = msg;
      el.classList.remove('opacity-0', 'pointer-events-none');
      el.classList.add('opacity-100');
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => {
        el.classList.remove('opacity-100');
        el.classList.add('opacity-0', 'pointer-events-none');
      }, 2400);
    }

    // Inline confirmation / prompt banner
    function openActionBanner({ text, withInput = false, defaultValue = '', onConfirm }) {
      const banner = document.getElementById('actionBanner');
      document.getElementById('actionBannerText').textContent = text;
      const inputWrap = document.getElementById('actionBannerInputWrap');
      const inputEl = document.getElementById('actionBannerInput');
      if (withInput) {
        inputWrap.classList.remove('hidden');
        inputEl.value = defaultValue;
      } else {
        inputWrap.classList.add('hidden');
        inputEl.value = '';
      }
      pendingActionCallback = onConfirm;
      banner.classList.remove('hidden');
      if (withInput) inputEl.focus();
    }

    function closeActionBanner() {
      document.getElementById('actionBanner').classList.add('hidden');
      pendingActionCallback = null;
    }

    document.getElementById('actionBannerCancel').addEventListener('click', closeActionBanner);
    document.getElementById('actionBannerConfirm').addEventListener('click', () => {
      const val = document.getElementById('actionBannerInput').value;
      const cb = pendingActionCallback;
      closeActionBanner();
      if (typeof cb === 'function') cb(val);
    });

    function statusBadge(status) {
      if (status === 'تم التوصيل' || status === 'تم الحل') {
        return `<span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">${escapeHtml(status)}</span>`;
      }
      if (status === 'خرج للتوصيل' || status === 'جاهز للاستلام') {
        return `<span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-sky-100 text-sky-800">${escapeHtml(status)}</span>`;
      }
      return `<span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">${escapeHtml(status)}</span>`;
    }

    // Location selector sync
    const locDesktop = document.getElementById('locationSelect');
    const locMobile = document.getElementById('locationSelectMobile');
    function syncLocation(val) {
      appState.location = val;
      locDesktop.value = val;
      locMobile.value = val;
      document.getElementById('currentLocationLabel').textContent = 'التوصيل إلى: ' + val;
      saveState();
      showToast('تم تحديث الموقع إلى: ' + val);
    }
    locDesktop.value = appState.location;
    locMobile.value = appState.location;
    document.getElementById('currentLocationLabel').textContent = 'التوصيل إلى: ' + appState.location;
    locDesktop.addEventListener('change', (e) => syncLocation(e.target.value));
    locMobile.addEventListener('change', (e) => syncLocation(e.target.value));

    // Brand click goes home
    document.getElementById('brandHomeBtn').addEventListener('click', () => {
      selectedStoreId = null;
      switchRole('customer');
      switchCustomerSub('stores');
    });

    function switchRole(role) {
      document.querySelectorAll('.role-tab').forEach((b) => {
        const active = b.dataset.role === role;
        b.className = active
          ? 'role-tab px-3.5 py-2 rounded-xl text-xs font-extrabold transition bg-keeta text-gray-900 shadow-sm whitespace-nowrap'
          : 'role-tab px-3.5 py-2 rounded-xl text-xs font-bold transition text-gray-600 hover:text-gray-900 whitespace-nowrap';
      });
      document.querySelectorAll('.role-view').forEach((v) => v.classList.add('hidden'));
      document.getElementById('view-' + role).classList.remove('hidden');
      document.getElementById('customerHeaderTools').classList.toggle('hidden', role !== 'customer');
      renderAll();
    }

    document.querySelectorAll('.role-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchRole(btn.dataset.role));
    });

    function switchCustomerSub(sub) {
      document.querySelectorAll('.csub-btn').forEach((b) => {
        const active = b.dataset.csub === sub;
        b.className = active
          ? 'csub-btn px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-gray-900 text-white shadow-sm transition whitespace-nowrap flex items-center gap-1.5'
          : 'csub-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition whitespace-nowrap flex items-center gap-1.5';
      });
      document.querySelectorAll('.csub-panel').forEach((p) => p.classList.add('hidden'));
      document.getElementById('csub-' + sub).classList.remove('hidden');
      if (sub === 'stores') {
        selectedStoreId = null;
        renderCustomerStores();
      }
    }

    document.querySelectorAll('.csub-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchCustomerSub(btn.dataset.csub));
    });

    // Category Chips
    function renderCategoryChips() {
      const bar = document.getElementById('categoryChipsBar');
      bar.innerHTML = CATEGORIES.map((c) => {
        const active = selectedCategory === c.id;
        return `
          <button
            type="button"
            onclick="selectCategory('${escapeHtml(c.id)}')"
            class="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 shrink-0 border ${
              active
                ? 'bg-keeta border-keeta text-gray-900 shadow-sm'
                : 'bg-white border-gray-200/80 text-gray-700 hover:border-keeta hover:bg-keeta-light/50'
            }"
          >
            <span class="text-base">${c.icon}</span>
            <span>${escapeHtml(c.label)}</span>
          </button>
        `;
      }).join('');
    }

    function selectCategory(catId) {
      selectedCategory = catId;
      selectedStoreId = null;
      renderCategoryChips();
      renderCustomerStores();
    }

    document.getElementById('storeSearchInput').addEventListener('input', renderCustomerStores);

    // Cart Drawer
    const cartDrawer = document.getElementById('cartDrawer');
    const cartBackdrop = document.getElementById('cartBackdrop');
    function openCart() {
      cartDrawer.classList.remove('closed');
      cartDrawer.classList.add('open');
      cartBackdrop.classList.remove('hidden');
    }
    function closeCart() {
      cartDrawer.classList.remove('open');
      cartDrawer.classList.add('closed');
      cartBackdrop.classList.add('hidden');
    }
    document.getElementById('openCartBtn').addEventListener('click', openCart);
    document.getElementById('floatingCartBar').addEventListener('click', openCart);
    document.getElementById('closeCartBtn').addEventListener('click', closeCart);
    cartBackdrop.addEventListener('click', closeCart);

    function enterStore(storeId) {
      if (!appState.stores.some((s) => s.id === storeId)) return;
      selectedStoreId = storeId;
      renderCustomerStores();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function returnToStoresList() {
      selectedStoreId = null;
      renderCustomerStores();
    }

    function getCartQtyForProduct(prodId) {
      const found = appState.cart.find((i) => i.id === prodId);
      return found ? found.qty : 0;
    }

    function performAddToCart(store, prod) {
      const existing = appState.cart.find((i) => i.id === prod.id);
      if (existing) {
        existing.qty += 1;
      } else {
        appState.cart.push({
          id: prod.id,
          name: prod.name,
          price: prod.price,
          image: prod.image || '',
          storeId: store.id,
          storeName: store.name,
          deliveryFee: store.deliveryFee ?? 0,
          qty: 1
        });
      }
      saveState();
      renderCart();
      renderCustomerStores();
      showToast('تمت إضافة "' + prod.name + '" للسلة');
    }

    function addToCart(storeId, prodId) {
      const store = appState.stores.find((s) => s.id === storeId);
      if (!store || !store.isOpen) {
        showToast('المتجر مغلق حالياً');
        return;
      }
      const prod = store.products.find((p) => p.id === prodId);
      if (!prod) return;

      if (appState.cart.length > 0 && appState.cart[0].storeId !== storeId) {
        openActionBanner({
          text: 'السلة تحتوي على أطباق من "' + appState.cart[0].storeName + '". هل تريد تفريغها وبدء طلب من "' + store.name + '"؟',
          onConfirm: () => {
            appState.cart = [];
            performAddToCart(store, prod);
          }
        });
        return;
      }
      performAddToCart(store, prod);
    }

    function updateCartQty(prodId, delta) {
      const item = appState.cart.find((i) => i.id === prodId);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        appState.cart = appState.cart.filter((i) => i.id !== prodId);
      }
      saveState();
      renderCart();
      renderCustomerStores();
    }

    function renderCart() {
      const count = appState.cart.reduce((sum, i) => sum + i.qty, 0);
      const subtotal = appState.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const deliveryFee = appState.cart.length > 0 ? (appState.cart[0].deliveryFee ?? 0) : 0;
      const total = subtotal + deliveryFee;

      document.getElementById('cartBadge').textContent = count;
      document.getElementById('cartSubtotalText').textContent = subtotal + ' ريال';
      document.getElementById('cartDeliveryText').textContent = deliveryFee === 0 ? 'مجاني' : deliveryFee + ' ريال';
      document.getElementById('cartTotalText').textContent = total + ' ريال';
      document.getElementById('cartStoreSubtitle').textContent =
        appState.cart.length > 0 ? 'الطلب من: ' + appState.cart[0].storeName : 'أضف أطباقك المفضلة';

      // Mobile floating cart bar
      const floatBar = document.getElementById('floatingCartBar');
      document.getElementById('floatCartCount').textContent = count;
      document.getElementById('floatCartTotal').textContent = total + ' ريال';
      if (count > 0 && !document.getElementById('view-customer').classList.contains('hidden')) {
        floatBar.classList.remove('hidden');
      } else {
        floatBar.classList.add('hidden');
      }

      const container = document.getElementById('cartItemsContainer');
      if (appState.cart.length === 0) {
        container.innerHTML = `
          <div class="text-center py-14 text-gray-400">
            <div class="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center text-2xl">🛒</div>
            <p class="text-sm font-extrabold text-gray-600">سلتك فارغة حالياً</p>
            <p class="text-xs mt-1">اختر أسرة منتجة وأضف أطباقك المفضلة.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = appState.cart.map((item) => `
        <div class="bg-white border border-gray-100 rounded-2xl p-3 flex items-center gap-3 shadow-sm">
          <img
            src="${escapeHtml(item.image || 'assets/img/placeholder.svg')}"
            onerror="this.src='assets/img/placeholder.svg'"
            alt="${escapeHtml(item.name)}"
            class="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-100"
          />
          <div class="flex-1 min-w-0">
            <p class="font-extrabold text-sm text-gray-900 truncate">${escapeHtml(item.name)}</p>
            <p class="text-xs font-black text-coral mt-0.5">${item.price * item.qty} ريال</p>
            <div class="flex items-center gap-2 mt-2">
              <button type="button" onclick="updateCartQty('${escapeHtml(item.id)}', -1)" class="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 font-black text-sm">-</button>
              <span class="text-xs font-black w-5 text-center">${item.qty}</span>
              <button type="button" onclick="updateCartQty('${escapeHtml(item.id)}', 1)" class="w-7 h-7 rounded-lg bg-keeta hover:bg-keeta-dark font-black text-sm">+</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    document.getElementById('checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (appState.cart.length === 0) {
        showToast('أضف أطباقاً للسلة أولاً');
        return;
      }
      const subtotal = appState.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const deliveryFee = appState.cart[0].deliveryFee ?? 0;
      const newOrder = {
        id: 'ORD-' + (1000 + appState.orders.length + 1),
        storeId: appState.cart[0].storeId,
        storeName: appState.cart[0].storeName,
        customerName: document.getElementById('checkoutNameInput').value.trim(),
        customerPhone: document.getElementById('checkoutPhoneInput').value.trim(),
        address: document.getElementById('checkoutAddressInput').value.trim(),
        payment: document.getElementById('checkoutPaymentInput').value,
        status: 'تم استلام الطلب',
        deliveryFee,
        driverAssigned: false,
        items: appState.cart.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        total: subtotal + deliveryFee,
        createdAt: new Date().toLocaleString('ar-SA')
      };
      appState.orders.unshift(newOrder);
      appState.cart = [];
      saveState();
      e.target.reset();
      closeCart();
      switchCustomerSub('orders');
      renderAll();
      showToast('تم تأكيد طلبك #' + newOrder.id + ' بنجاح');
    });

    // Store-First Rendering
    function renderCustomerStores() {
      const q = document.getElementById('storeSearchInput').value.trim().toLowerCase();
      const homeFeed = document.getElementById('homeFeedContainer');
      const detailEl = document.getElementById('singleStoreContainer');
      const listEl = document.getElementById('storesListContainer');

      const activeStore = selectedStoreId ? appState.stores.find((s) => s.id === selectedStoreId) : null;

      if (activeStore) {
        homeFeed.classList.add('hidden');
        detailEl.classList.remove('hidden');

        const matchingProducts = activeStore.products.filter((p) => !p.hidden && (
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.desc || '').toLowerCase().includes(q))
        );

        detailEl.innerHTML = `
          <!-- Store Cover Banner -->
          <div class="bg-white rounded-3xl overflow-hidden shadow-card border border-gray-100">
            <div class="relative h-52 sm:h-64 w-full bg-gray-200">
              <img
                src="${escapeHtml(activeStore.cover || 'assets/img/placeholder.svg')}"
                onerror="this.src='assets/img/placeholder.svg'"
                alt="${escapeHtml(activeStore.name)}"
                class="w-full h-full object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-gray-900/75 via-gray-900/20 to-transparent"></div>

              <button
                type="button"
                onclick="returnToStoresList()"
                class="absolute top-4 right-4 px-4 py-2 rounded-2xl bg-white/95 hover:bg-white text-gray-900 text-xs sm:text-sm font-black shadow-md transition flex items-center gap-1.5"
              >
                <span>← رجوع إلى الأسر المنتجة</span>
              </button>

              <span class="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-black shadow-md ${activeStore.isOpen ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}">
                ${activeStore.isOpen ? 'مفتوح الآن' : 'مغلق حالياً'}
              </span>

              <div class="absolute bottom-4 right-5 left-5 flex items-end gap-4">
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${escapeHtml(activeStore.avatarBg || 'from-amber-400 to-orange-500')} border-4 border-white shadow-lg flex items-center justify-center text-white text-xl font-black shrink-0">
                  ${escapeHtml(activeStore.name.slice(0, 2))}
                </div>
                <div class="text-white min-w-0">
                  <h2 class="text-2xl sm:text-3xl font-black truncate">${escapeHtml(activeStore.name)}</h2>
                  <p class="text-xs sm:text-sm text-gray-200 font-semibold mt-0.5">
                    ${escapeHtml(activeStore.category)} • ${escapeHtml(activeStore.city)} • بإشراف ${escapeHtml(activeStore.owner)}
                  </p>
                </div>
              </div>
            </div>

            <div class="px-5 py-4 flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm font-bold text-gray-700 bg-white">
              <div class="flex items-center gap-1.5">
                <span class="text-amber-500 text-base">★</span>
                <span class="font-black text-gray-900">${activeStore.rating || 4.8}</span>
                <span class="text-gray-400">(${activeStore.reviews || 120} تقييم)</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span>⏱️</span>
                <span>${escapeHtml(activeStore.deliveryTime || '25-35 دقيقة')}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span>🛵</span>
                <span class="${(activeStore.deliveryFee ?? 0) === 0 ? 'text-emerald-600 font-black' : ''}">
                  ${(activeStore.deliveryFee ?? 0) === 0 ? 'توصيل مجاني' : 'التوصيل ' + activeStore.deliveryFee + ' ريال'}
                </span>
              </div>
            </div>
          </div>

          <!-- Store Menu Items -->
          <div class="space-y-4">
            <h3 class="text-xl font-black text-gray-900">قائمة الطعام (${matchingProducts.length})</h3>
            ${matchingProducts.length === 0
              ? `<div class="bg-white rounded-3xl p-8 text-center text-sm font-bold text-gray-500 shadow-card">لا توجد أطباق مطابقة داخل هذا المتجر.</div>`
              : `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${matchingProducts.map((p) => {
                  const qty = getCartQtyForProduct(p.id);
                  return `
                    <div class="bg-white rounded-3xl p-4 shadow-card border border-gray-100 hover:border-keeta/70 transition flex items-center gap-4">
                      <img
                        src="${escapeHtml(p.image || 'assets/img/placeholder.svg')}"
                        onerror="this.src='assets/img/placeholder.svg'"
                        alt="${escapeHtml(p.name)}"
                        class="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0 bg-gray-100"
                      />
                      <div class="flex-1 min-w-0 flex flex-col justify-between h-full gap-2">
                        <div>
                          <h4 class="font-black text-base text-gray-900 truncate">${escapeHtml(p.name)}</h4>
                          <p class="text-xs text-gray-500 line-clamp-2 mt-1">${escapeHtml(p.desc || 'طبق بيتي طازج ومحضر يومياً.')}</p>
                        </div>
                        <div class="flex items-center justify-between gap-2 pt-1">
                          <span class="text-base font-black text-gray-900">${p.price} <span class="text-xs font-bold text-gray-500">ريال</span></span>
                          ${!activeStore.isOpen
                            ? `<span class="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-400 text-xs font-bold">مغلق</span>`
                            : qty > 0
                              ? `<div class="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
                                  <button type="button" onclick="updateCartQty('${escapeHtml(p.id)}', -1)" class="w-7 h-7 rounded-lg bg-white font-black text-sm shadow-sm">-</button>
                                  <span class="text-xs font-black w-4 text-center">${qty}</span>
                                  <button type="button" onclick="updateCartQty('${escapeHtml(p.id)}', 1)" class="w-7 h-7 rounded-lg bg-keeta font-black text-sm shadow-sm">+</button>
                                </div>`
                              : `<button type="button" onclick="addToCart('${escapeHtml(activeStore.id)}', '${escapeHtml(p.id)}')" class="w-9 h-9 rounded-xl bg-keeta hover:bg-keeta-dark text-gray-900 font-black text-lg shadow-sm flex items-center justify-center transition">
                                  +
                                </button>`
                          }
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>`
            }
          </div>
        `;
        return;
      }

      detailEl.classList.add('hidden');
      homeFeed.classList.remove('hidden');

      const filtered = appState.stores.filter((st) => {
        const matchCat = selectedCategory === 'all' || st.category === selectedCategory;
        const matchQ =
          !q ||
          st.name.toLowerCase().includes(q) ||
          st.city.toLowerCase().includes(q) ||
          st.owner.toLowerCase().includes(q) ||
          st.category.toLowerCase().includes(q) ||
          st.products.some((p) => p.name.toLowerCase().includes(q));
        return matchCat && matchQ && xPass(st);
      }).sort(xSort);

      document.getElementById('storesCountLabel').textContent = `${filtered.length} أسرة منتجة`;

      if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="md:col-span-2 xl:col-span-3 bg-white rounded-3xl p-10 text-center shadow-card border border-gray-100">
            <p class="text-base font-black text-gray-700">لا توجد أسر منتجة مطابقة لبحثك</p>
            <p class="text-xs text-gray-500 mt-1">جرب البحث بكلمة أخرى أو اختر تصنيف "الكل".</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = filtered.map((st) => `
        <article
          onclick="enterStore('${escapeHtml(st.id)}')"
          class="group bg-white rounded-3xl overflow-hidden shadow-card hover:shadow-hover border border-gray-100 transition-all duration-200 cursor-pointer flex flex-col"
        >
          <!-- Cover Image -->
          <div class="relative h-44 w-full bg-gray-200 overflow-hidden">
            <img
              src="${escapeHtml(st.cover || 'assets/img/placeholder.svg')}"
              onerror="this.src='assets/img/placeholder.svg'"
              alt="${escapeHtml(st.name)}"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"></div>

            <!-- Promo / Status Badges -->
            <div class="absolute top-3 right-3 flex items-center gap-1.5">
              <span class="px-2.5 py-1 rounded-full text-[11px] font-black shadow-sm ${st.isOpen ? 'bg-emerald-500 text-white' : 'bg-gray-900/85 text-white'}">
                ${st.isOpen ? 'مفتوح الآن' : 'مغلق'}
              </span>
              ${st.isOpen && st.promo ? `
                <span class="px-2.5 py-1 rounded-full text-[11px] font-black bg-keeta text-gray-900 shadow-sm">
                  ${escapeHtml(st.promo)}
                </span>
              ` : ''}
            </div>

            <!-- Delivery Time Pill -->
            <div class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-gray-900 text-[11px] font-black shadow-sm">
              ${escapeHtml(st.deliveryTime || '25-35 دقيقة')}
            </div>

            <!-- Store Avatar -->
            <div class="absolute -bottom-5 right-4 w-12 h-12 rounded-2xl bg-gradient-to-br ${escapeHtml(st.avatarBg || 'from-amber-400 to-orange-500')} border-2 border-white shadow-md flex items-center justify-center text-white text-sm font-black">
              ${escapeHtml(st.name.slice(0, 2))}
            </div>
          </div>

          <!-- Store Details -->
          <div class="p-4 pt-7 flex-1 flex flex-col justify-between gap-3">
            <div>
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-base font-black text-gray-900 group-hover:text-amber-600 transition truncate">${escapeHtml(st.name)}</h3>
                <div class="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg shrink-0">
                  <span class="text-amber-500 text-xs">★</span>
                  <span class="text-xs font-black text-gray-900">${st.rating || 4.8}</span>
                </div>
              </div>
              <p class="text-xs font-semibold text-gray-500 mt-1">${escapeHtml(st.category)} • ${escapeHtml(st.city)}</p>
            </div>

            <div class="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold">
              <span class="${(st.deliveryFee ?? 0) === 0 ? 'text-emerald-600 font-black' : 'text-gray-600'}">
                🛵 ${(st.deliveryFee ?? 0) === 0 ? 'توصيل مجاني' : st.deliveryFee + ' ريال'}
              </span>
              <span class="text-gray-500">${st.products.length} أطباق</span>
            </div>
          </div>
        </article>
      `).join('');
    }

    // Live Order Tracker View
    function renderCustomerOrders() {
      const wrap = document.getElementById('customerOrdersContainer');
      const hasActive = appState.orders.some((o) => o.status !== 'تم التوصيل');
      document.getElementById('activeOrdersDot').classList.toggle('hidden', !hasActive);

      if (appState.orders.length === 0) {
        wrap.innerHTML = `<div class="bg-white rounded-3xl p-10 text-center text-sm font-bold text-gray-500 shadow-card">لا توجد طلبات حتى الآن.</div>`;
        return;
      }

      wrap.innerHTML = appState.orders.map((o) => {
        const currentIdx = Math.max(0, ORDER_STEPS.indexOf(o.status));
        return `
          <div class="bg-white rounded-3xl p-5 sm:p-6 shadow-card border border-gray-100 space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 class="text-base sm:text-lg font-black text-gray-900">طلب #${escapeHtml(o.id)} — ${escapeHtml(o.storeName)}</h4>
                <p class="text-xs text-gray-500 font-semibold mt-0.5">${escapeHtml(o.createdAt)} • ${escapeHtml(o.payment)} • الإجمالي: <strong class="text-gray-900">${o.total} ريال</strong></p>
              </div>
              ${statusBadge(o.status)}
            </div>

            <!-- Visual Stepper Timeline -->
            <div class="relative pt-2 pb-1 overflow-x-auto no-scrollbar">
              <div class="min-w-[640px] flex items-center justify-between relative">
                <div class="absolute top-3.5 right-4 left-4 h-1 bg-gray-200 rounded-full z-0"></div>
                <div class="absolute top-3.5 right-4 h-1 bg-keeta rounded-full z-0 transition-all duration-500" style="width: ${Math.min(100, (currentIdx / (ORDER_STEPS.length - 1)) * 92)}%"></div>
                ${ORDER_STEPS.map((step, idx) => {
                  const done = idx <= currentIdx;
                  return `
                    <div class="relative z-10 flex flex-col items-center gap-1.5 w-20 text-center">
                      <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition ${
                        done ? 'bg-keeta border-keeta text-gray-900 shadow-sm' : 'bg-white border-gray-200 text-gray-400'
                      }">
                        ${done ? '✓' : idx + 1}
                      </div>
                      <span class="text-[11px] font-bold leading-tight ${done ? 'text-gray-900' : 'text-gray-400'}">${step}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
              <p class="text-xs text-gray-500">العنوان: ${escapeHtml(o.address)}</p>
              <button type="button" onclick="openInvoice('${escapeHtml(o.id)}')" class="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-black text-gray-800 transition">
                عرض الفاتورة
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    // Tickets
    document.getElementById('ticketForm').addEventListener('submit', (e) => {
      e.preventDefault();
      appState.tickets.unshift({
        id: 'TCK-' + (500 + appState.tickets.length + 1),
        orderId: document.getElementById('ticketOrderInput').value.trim() || 'عام',
        subject: document.getElementById('ticketSubjectInput').value.trim(),
        message: document.getElementById('ticketMessageInput').value.trim(),
        status: 'مفتوحة',
        reply: ''
      });
      saveState();
      e.target.reset();
      renderAll();
      showToast('تم إرسال تذكرة الدعم بنجاح');
    });

    function renderCustomerTickets() {
      const wrap = document.getElementById('customerTicketsContainer');
      wrap.innerHTML = appState.tickets.length === 0
        ? `<div class="bg-white rounded-3xl p-6 text-sm text-gray-500 shadow-card">لا توجد تذاكر حالياً.</div>`
        : appState.tickets.map((t) => `
          <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h4 class="font-black text-gray-900">#${escapeHtml(t.id)} — ${escapeHtml(t.subject)}</h4>
              ${statusBadge(t.status)}
            </div>
            <p class="text-xs text-gray-500">الطلب: ${escapeHtml(t.orderId)}</p>
            <p class="text-sm text-gray-700">${escapeHtml(t.message)}</p>
            ${t.reply ? `<div class="p-3 rounded-2xl bg-keeta-light text-xs font-bold text-gray-800">رد الإدارة: ${escapeHtml(t.reply)}</div>` : ''}
          </div>
        `).join('');
    }

    // Merchant
    const merchantSelect = document.getElementById('merchantStoreSelect');
    merchantSelect.addEventListener('change', () => {
      selectedMerchantId = merchantSelect.value;
      renderMerchant();
    });

    document.getElementById('merchantToggleOpenBtn').addEventListener('click', () => {
      const st = appState.stores.find((s) => s.id === selectedMerchantId);
      if (!st) return;
      st.isOpen = !st.isOpen;
      st.promo = st.isOpen ? 'توصيل مجاني' : 'مغلق الآن';
      saveState();
      renderAll();
      showToast(st.isOpen ? 'تم فتح المتجر للطلبات' : 'تم إغلاق المتجر مؤقتاً');
    });

    document.getElementById('merchantAddProductForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const st = appState.stores.find((s) => s.id === selectedMerchantId);
      if (!st) return;
      st.products.push({
        id: 'p_' + Date.now(),
        name: document.getElementById('prodNameInput').value.trim(),
        price: Number(document.getElementById('prodPriceInput').value),
        category: document.getElementById('prodCategoryInput').value,
        image: document.getElementById('prodImageInput').value.trim() || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80',
        desc: document.getElementById('prodDescInput').value.trim()
      });
      saveState();
      e.target.reset();
      renderAll();
      showToast('تمت إضافة الطبق بنجاح');
    });

    function deleteMerchantProduct(storeId, prodId) {
      const st = appState.stores.find((s) => s.id === storeId);
      if (!st) return;
      st.products = st.products.filter((p) => p.id !== prodId);
      saveState();
      renderAll();
      showToast('تم حذف الطبق');
    }

    function changeOrderStatus(orderId, newStatus, assignDriver = false) {
      const order = appState.orders.find((o) => o.id === orderId);
      if (!order) return;
      order.status = newStatus;
      (order.log ||= []).push(newStatus + '، ' + new Date().toLocaleTimeString('ar-SA'));
      if (assignDriver) order.driverAssigned = true;
      saveState();
      renderAll();
      showToast('تم تحديث الحالة إلى: ' + newStatus);
    }

    function renderMerchant() {
      if (!appState.stores.some((s) => s.id === selectedMerchantId)) {
        selectedMerchantId = appState.stores[0]?.id || '';
      }
      merchantSelect.innerHTML = appState.stores.map((s) =>
        `<option value="${escapeHtml(s.id)}" ${s.id === selectedMerchantId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`
      ).join('');
      const st = appState.stores.find((s) => s.id === selectedMerchantId);
      if (!st) return;
      const storeOrders = appState.orders.filter((o) => o.storeId === st.id);
      const revenue = storeOrders.reduce((s, o) => s + o.total, 0);

      document.getElementById('merchantStatsRow').innerHTML = `
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">حالة المتجر</p><p class="text-2xl font-black mt-1 ${st.isOpen ? 'text-emerald-600' : 'text-red-500'}">${st.isOpen ? 'مفتوح' : 'مغلق'}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">الأطباق</p><p class="text-2xl font-black mt-1">${st.products.length}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">الطلبات</p><p class="text-2xl font-black mt-1">${storeOrders.length}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">المبيعات</p><p class="text-2xl font-black mt-1 text-coral">${revenue} ريال</p></div>
      `;

      document.getElementById('merchantProductsContainer').innerHTML = st.products.map((p) => `
        <div class="p-3 rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img src="${escapeHtml(p.image || '')}" onerror="this.src='assets/img/placeholder.svg'" class="w-11 h-11 rounded-xl object-cover shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-black text-gray-900 truncate">${escapeHtml(p.name)}</p>
              <p class="text-xs font-bold text-coral">${p.price} ريال</p>
            </div>
          </div>
          <button type="button" onclick="deleteMerchantProduct('${escapeHtml(st.id)}', '${escapeHtml(p.id)}')" class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-black shrink-0">حذف</button>
        </div>
      `).join('') || `<p class="text-xs text-gray-500">لا توجد أطباق بعد.</p>`;

      document.getElementById('merchantOrdersContainer').innerHTML = storeOrders.map((o) => `
        <div class="p-4 rounded-2xl border border-gray-100 bg-gray-50 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <p class="text-sm font-black text-gray-900">#${escapeHtml(o.id)} — ${escapeHtml(o.customerName)}</p>
            ${statusBadge(o.status)}
          </div>
          <p class="text-xs text-gray-600 font-semibold">${o.items.map((i) => `${escapeHtml(i.name)} × ${i.qty}`).join('، ')}</p>
          ${ORDER_STEPS.indexOf(o.status) < 3 ? `<div class="flex flex-wrap gap-2">${['تم تأكيد الأسرة','قيد التجهيز','جاهز للاستلام'].slice(ORDER_STEPS.indexOf(o.status)).map(n => `<button type="button" onclick="changeOrderStatus('${escapeHtml(o.id)}', '${n}')" class="px-3 py-1.5 rounded-xl bg-keeta text-xs font-black">${n}</button>`).join('')}<button type="button" onclick="xReject('${escapeHtml(o.id)}')" class="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 text-xs font-black">رفض</button></div>` : ''}
        </div>
      `).join('') || `<p class="text-sm text-gray-500">لا توجد طلبات واردة حالياً.</p>`;
    }

    // Driver
    const NEXT = { 'المندوب في الطريق': 'المندوب استلم الطلب', 'المندوب استلم الطلب': 'خرج للتوصيل', 'خرج للتوصيل': 'تم التوصيل' };
    function renderDriver() {
      const available = appState.orders.filter((o) => o.status === 'جاهز للاستلام' && !o.driverAssigned);
      const myOrders = appState.orders.filter((o) => o.driverAssigned);
      const delivered = myOrders.filter((o) => o.status === 'تم التوصيل').length;

      document.getElementById('driverStatsRow').innerHTML = `
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">جاهزة للاستلام</p><p class="text-2xl font-black mt-1">${available.length}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">قيد التوصيل</p><p class="text-2xl font-black mt-1 text-sky-600">${myOrders.filter((o) => o.status === 'خرج للتوصيل').length}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">مكتملة</p><p class="text-2xl font-black mt-1 text-emerald-600">${delivered}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">الأرباح التقديرية</p><p class="text-2xl font-black mt-1 text-coral">${delivered * 15} ريال</p></div>
      `;

      document.getElementById('driverAvailableContainer').innerHTML = available.map((o) => `
        <div class="p-4 rounded-2xl border border-gray-100 bg-gray-50 space-y-2">
          <div class="flex items-center justify-between"><p class="text-sm font-black">#${escapeHtml(o.id)} — ${escapeHtml(o.storeName)}</p><span class="text-xs font-black text-coral">${o.total} ريال</span></div>
          <p class="text-xs text-gray-600">العميل: ${escapeHtml(o.customerName)} • ${escapeHtml(o.address)}</p>
          <button type="button" onclick="changeOrderStatus('${escapeHtml(o.id)}', 'المندوب في الطريق', true)" class="px-4 py-2 rounded-xl bg-keeta hover:bg-keeta-dark text-gray-900 text-xs font-black">استلام وبدء التوصيل</button>
        </div>
      `).join('') || `<p class="text-sm text-gray-500">لا توجد طلبات جاهزة حالياً.</p>`;

      document.getElementById('driverAssignedContainer').innerHTML = myOrders.map((o) => `
        <div class="p-4 rounded-2xl border border-gray-100 bg-gray-50 space-y-2">
          <div class="flex items-center justify-between"><p class="text-sm font-black">#${escapeHtml(o.id)} — ${escapeHtml(o.customerName)}</p>${statusBadge(o.status)}</div>
          <p class="text-xs text-gray-600">الجوال: ${escapeHtml(o.customerPhone)} • ${escapeHtml(o.address)}</p>
          ${NEXT[o.status] ? `<button type="button" onclick="changeOrderStatus('${escapeHtml(o.id)}', '${NEXT[o.status]}', true)" class="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black">${NEXT[o.status]}</button>` : ''}
        </div>
      `).join('') || `<p class="text-sm text-gray-500">لم تستلم أي طلبات بعد.</p>`;
    }

    // Admin
    document.getElementById('adminAddStoreForm').addEventListener('submit', (e) => {
      e.preventDefault();
      appState.stores.push({
        id: 'st_' + Date.now(),
        name: document.getElementById('storeNameInput').value.trim(),
        owner: document.getElementById('storeOwnerInput').value.trim(),
        category: document.getElementById('storeCategoryInput').value,
        city: document.getElementById('storeCityInput').value.trim(),
        rating: 4.9,
        reviews: 1,
        deliveryTime: '25-35 دقيقة',
        deliveryFee: 0,
        isOpen: true,
        cover: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
        avatarBg: 'from-amber-400 to-orange-500',
        promo: 'جديد',
        products: []
      });
      saveState();
      e.target.reset();
      document.getElementById('storeCityInput').value = 'الدمام - حي الشاطئ';
      renderAll();
      showToast('تمت إضافة الأسرة المنتجة');
    });

    function adminToggleStore(storeId) {
      const st = appState.stores.find((s) => s.id === storeId);
      if (!st) return;
      st.isOpen = !st.isOpen;
      saveState();
      renderAll();
    }

    function adminReplyTicket(ticketId) {
      const t = appState.tickets.find((x) => x.id === ticketId);
      if (!t) return;
      openActionBanner({
        text: 'رد الإدارة على التذكرة #' + t.id + ':',
        withInput: true,
        defaultValue: t.reply || 'تمت المراجعة والتواصل لخدمتك.',
        onConfirm: (val) => {
          t.reply = (val || '').trim();
          t.status = 'تم الحل';
          saveState();
          renderAll();
          showToast('تم الرد وإغلاق التذكرة');
        }
      });
    }

    document.getElementById('adminResetBtn').addEventListener('click', () => {
      openActionBanner({
        text: 'هل تريد إعادة ضبط جميع البيانات التجريبية؟',
        onConfirm: () => {
          appState = cloneDefault();
          selectedStoreId = null;
          selectedCategory = 'all';
          selectedMerchantId = appState.stores[0]?.id || '';
          saveState();
          renderAll();
          showToast('تمت إعادة ضبط البيانات');
        }
      });
    });

    function renderAdmin() {
      const sales = appState.orders.reduce((s, o) => s + o.total, 0);
      const openTickets = appState.tickets.filter((t) => t.status === 'مفتوحة').length;

      document.getElementById('adminStatsRow').innerHTML = `
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">إجمالي المبيعات</p><p class="text-2xl font-black mt-1 text-coral">${sales} ريال</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">الطلبات</p><p class="text-2xl font-black mt-1">${appState.orders.length}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">الأسر المنتجة</p><p class="text-2xl font-black mt-1">${appState.stores.length}</p></div>
        <div class="bg-white rounded-3xl p-5 shadow-card border border-gray-100"><p class="text-xs font-bold text-gray-500">تذاكر مفتوحة</p><p class="text-2xl font-black mt-1 text-amber-600">${openTickets}</p></div>
      `;

      document.getElementById('adminStoresContainer').innerHTML = appState.stores.map((s) => `
        <div class="p-3.5 rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
          <div>
            <p class="text-sm font-black text-gray-900">${escapeHtml(s.name)} <span class="text-xs text-gray-400">(${escapeHtml(s.owner)})</span></p>
            <p class="text-xs text-gray-500">${escapeHtml(s.category)} • ${escapeHtml(s.city)}</p>
          </div>
          <button type="button" onclick="adminToggleStore('${escapeHtml(s.id)}')" class="px-3.5 py-1.5 rounded-xl text-xs font-black ${s.isOpen ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}">
            ${s.isOpen ? 'إيقاف' : 'تفعيل'}
          </button>
        </div>
      `).join('');

      document.getElementById('adminTicketsContainer').innerHTML = appState.tickets.map((t) => `
        <div class="p-4 rounded-2xl border border-gray-100 bg-gray-50 space-y-2">
          <div class="flex items-center justify-between"><p class="text-sm font-black">#${escapeHtml(t.id)} — ${escapeHtml(t.subject)}</p>${statusBadge(t.status)}</div>
          <p class="text-xs text-gray-600">${escapeHtml(t.message)}</p>
          <button type="button" onclick="adminReplyTicket('${escapeHtml(t.id)}')" class="px-3.5 py-1.5 rounded-xl bg-gray-900 text-keeta text-xs font-black">رد وحل التذكرة</button>
        </div>
      `).join('') || `<p class="text-sm text-gray-500">لا توجد تذاكر.</p>`;

      document.getElementById('adminOrdersTbody').innerHTML = appState.orders.map((o) => `
        <tr class="hover:bg-gray-50 transition">
          <td class="py-3.5 px-4 font-black whitespace-nowrap">${escapeHtml(o.id)}</td>
          <td class="py-3.5 px-4 font-semibold whitespace-nowrap">${escapeHtml(o.storeName)}</td>
          <td class="py-3.5 px-4 whitespace-nowrap">${escapeHtml(o.customerName)}</td>
          <td class="py-3.5 px-4 font-black text-coral whitespace-nowrap">${o.total} ريال</td>
          <td class="py-3.5 px-4 whitespace-nowrap">${statusBadge(o.status)}</td>
          <td class="py-3.5 px-4 whitespace-nowrap"><button type="button" onclick="openInvoice('${escapeHtml(o.id)}')" class="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-black">عرض</button></td>
        </tr>
      `).join('');
    }

    // Invoice Modal
    const invoiceModal = document.getElementById('invoiceModal');
    function openInvoice(orderId) {
      const o = appState.orders.find((x) => x.id === orderId);
      if (!o) return;
      document.getElementById('invoiceModalBody').innerHTML = `
        <div class="grid grid-cols-2 gap-2.5 text-xs sm:text-sm bg-gray-50 p-4 rounded-2xl border border-gray-100">
          <p><strong>رقم الطلب:</strong> ${escapeHtml(o.id)}</p>
          <p><strong>الحالة:</strong> ${escapeHtml(o.status)}</p>
          <p><strong>الأسرة:</strong> ${escapeHtml(o.storeName)}</p>
          <p><strong>الدفع:</strong> ${escapeHtml(o.payment)}</p>
          <p class="col-span-2"><strong>العميل:</strong> ${escapeHtml(o.customerName)} (${escapeHtml(o.customerPhone)})</p>
          <p class="col-span-2"><strong>العنوان:</strong> ${escapeHtml(o.address)}</p>
        </div>
        <div class="space-y-2">
          ${o.items.map((i) => `<div class="flex justify-between text-sm font-semibold"><span>${escapeHtml(i.name)} × ${i.qty}</span><span class="font-black">${i.price * i.qty} ريال</span></div>`).join('')}
        </div>
        <div class="pt-3 border-t border-dashed border-gray-200 flex justify-between text-base font-black text-gray-900">
          <span>الإجمالي النهائي</span>
          <span class="text-coral">${o.total} ريال</span>
        </div>
      `;
      invoiceModal.classList.remove('hidden');
      invoiceModal.classList.add('flex');
    }
    document.getElementById('closeInvoiceBtn').addEventListener('click', () => {
      invoiceModal.classList.add('hidden');
      invoiceModal.classList.remove('flex');
    });
    invoiceModal.addEventListener('click', (e) => {
      if (e.target === invoiceModal) {
        invoiceModal.classList.add('hidden');
        invoiceModal.classList.remove('flex');
      }
    });

    function renderAll() {
      renderCategoryChips();
      renderCart();
      renderCustomerStores();
      renderCustomerOrders();
      renderCustomerTickets();
      renderMerchant();
      renderDriver();
      renderAdmin();
    }

    renderAll();
  
