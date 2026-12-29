/* طبقة ربط غير مفعلة: غير مربوطة بالواجهة ولم تختبر على Supabase.
   تغطي دوال sufra_client العشر الموجودة في 14_1a_onboarding.sql فقط. */
(()=>{
const cfg = window.SUFRA_CONFIG;
if (!cfg) return;
const role = (k) => { try { return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role; } catch { return null; } };
if (cfg.anonKey.startsWith('sb_secret_') || role(cfg.anonKey) === 'service_role') throw new Error('مفتاح سري ممنوع في الواجهة');
let token = null; // في الذاكرة فقط
async function call(path, body, extra = {}) {
  const res = await fetch(cfg.url + path, { method: 'POST', body: JSON.stringify(body),
    headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json', ...extra } });
  const text = await res.text(), data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || data?.msg || res.status);
  return data;
}
const rpc = (fn, args = {}) => {
  if (!token) throw new Error('سجل الدخول أولاً');
  return call('/rest/v1/rpc/' + fn, args, { Authorization: 'Bearer ' + token, 'Content-Profile': 'sufra_client' });
};
window.SufraAPI = {
  signUp: (email, password) => call('/auth/v1/signup', { email, password }),
  signIn: async (email, password) => { token = (await call('/auth/v1/token?grant_type=password', { email, password })).access_token; },
  signOut: () => { token = null; },
  getMyProfile: () => rpc('get_my_profile'),
  completeProfile: (p_display_name) => rpc('complete_profile', { p_display_name }),
  updateMyProfile: (p_display_name) => rpc('update_my_profile', { p_display_name }),
  listMyAddresses: () => rpc('list_my_addresses'),
  addAddress: (a) => rpc('add_address', { p_label: a.label, p_city: a.city, p_district: a.district, p_address_line: a.line, p_lat: a.lat ?? null, p_lng: a.lng ?? null, p_make_default: !!a.isDefault }),
  updateAddress: (id, a) => rpc('update_address', { p_id: id, p_label: a.label, p_city: a.city, p_district: a.district, p_address_line: a.line, p_lat: a.lat ?? null, p_lng: a.lng ?? null }),
  setDefaultAddress: (p_id) => rpc('set_default_address', { p_id }),
  deleteAddress: (p_id) => rpc('delete_address', { p_id }),
  applyFamily: (p_name, p_city, p_description = null) => rpc('apply_family', { p_name, p_city, p_description }),
  applyCourier: () => rpc('apply_courier')
};
})();
