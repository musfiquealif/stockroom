/* Stockroom — inventory for small businesses (BDT). No build step: plain JS. */
(() => {
'use strict';
const CFG = window.STOCKROOM_CONFIG || {};
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BN = '০১২৩৪৫৬৭৮৯';
const num = v => { if (typeof v === 'number') return isFinite(v) ? v : 0;
  const n = parseFloat(String(v ?? '').replace(/[০-৯]/g, d => BN.indexOf(d)).replace(/[,\s৳]/g, '')); return isFinite(n) ? n : 0; };
const ms = v => typeof v === 'number' ? v : (Date.parse(v) || 0);
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('sr.' + k); localStorage.setItem('sr.' + k, v); } catch (e) { return null; } };

/* ---------------- Language ---------------- */
const T = {
en: {tagline:'Stock, sales and alerts for your shops',google:'Continue with Google',useEmail:'Use email instead',privacy:'Your data is stored in your own private database.',email:'Email',password:'Password',signIn:'Sign in',signUp:'Create account',magic:'Email me a login link',
 noAccount:'New here?',haveAccount:'Have an account?',createAcc:'Create an account',signInLink:'Sign in',checkEmail:'Check your email and tap the link to confirm, then sign in.',
 magicSent:'Login link sent. Open it on this phone.',needEmail:'Enter your email.',needPw:'Password needs at least 6 characters.',
 stock:'Stock',activity:'Activity',settings:'Settings',searchPh:'Search name, code or category',
 allBiz:'All businesses',newBiz:'New business',bizName:'Business name',bizNamePh:'e.g. Rahman Store',create:'Create',save:'Save',cancel:'Cancel',
 delete:'Delete',edit:'Edit',rename:'Rename',chooseBiz:'Your businesses',
 kValue:'Stock value',kLow:'Low stock',kToday:'Sales today',kItems:'Items',
 fAll:'All',fLow:'Low',fOut:'Out',sortName:'A–Z',sortLow:'Lowest first',sortValue:'Highest value',sortRecent:'Recent',
 emptyNoBiz:'Set up your first business',emptyNoBizSub:'A shop, warehouse or online page — each keeps its own stock.',
 emptyNoItems:'No items yet',emptyNoItemsSub:'Add what you sell and how many you have. You can change counts with one tap.',
 addItem:'Add item',noMatch:'Nothing matches your search.',
 low:'Low',out:'Out of stock',reorderAt:'Reorder at',
 sell:'Sell',stockIn:'Stock in',stockOut:'Stock out',unitPrice:'Price per unit (৳)',total:'Total',reason:'Reason',confirmSell:'Record sale',confirmIn:'Add to stock',confirmOut:'Remove from stock',
 r_sold:'Sold',r_received:'Received',r_used:'Used',r_damaged:'Damaged / expired',r_returned:'Returned to supplier',r_correction:'Count correction',r_opening:'Opening stock',r_undo:'Undo',
 cost:'Cost price',price:'Sell price',margin:'Profit / unit',value:'Stock value',location:'Location',reorderLvl:'Reorder level',history:'Recent history',noHistory:'No changes yet.',
 itemName:'Item name',itemNamePh:'e.g. Miniket rice 5kg',sku:'Code / SKU',category:'Category',categoryPh:'e.g. Grocery',unit:'Unit',startQty:'Starting quantity',onHand:'Quantity on hand',notes:'Notes',business:'Business',
 sold1:'Sold',added1:'Added',undo:'Undo',saved:'Saved',deleted:'Deleted',failed:'Could not save. Check your connection.',notAllowed:'Only the owner can do that.',
 todaySales:'Sales today',todayIn:'Units received',todayMoves:'Changes',today:'Today',yesterday:'Yesterday',noActivity:'Sales, deliveries and corrections will show here.',
 by:'by',account:'Account',signOut:'Sign out',language:'Language',team:'Team',invite:'Invite someone',inviteSub:'They sign in with this email and see this business.',
 role:'Role',staff:'Staff',manager:'Manager',owner:'Owner',remove:'Remove',youOwner:'You (owner)',data:'Data',exportCsv:'Download stock as CSV',copyCsv:'Copy stock as CSV',copied:'Copied. Paste into any spreadsheet.',
 install:'Add to iPhone home screen',installHint:'In Safari tap Share, then “Add to Home Screen”. It opens full screen like an app.',
 deleteBiz:'Delete this business',deleteBizMsg:'This deletes the business, all its items and history. This cannot be undone.',deleteItemMsg:'Delete this item? Its history stays in Activity.',
 demoMode:'Demo — this phone only',demoBanner:'Demo mode: data stays on this phone. Connect Supabase (see README) to turn on Google login and sharing.',
 claudeMode:'Your Claude account',cloudMode:'Cloud sync',syncing:'Syncing…',synced:'Synced',offline:'Offline',items:'items',units:'units',
 teamOff:'Sharing with staff works when the app is connected to Supabase.',bizSettings:'Business',ownerOnly:'Only the owner can change this.',
 sharedWithYou:'Shared with you',lang:'বাংলা',per:'per'},
bn: {tagline:'আপনার দোকানের স্টক, বিক্রি ও সতর্কতা',google:'Google দিয়ে চালিয়ে যান',useEmail:'ইমেইল দিয়ে লগইন',privacy:'আপনার ডেটা আপনার নিজের প্রাইভেট ডেটাবেসে থাকে।',email:'ইমেইল',password:'পাসওয়ার্ড',signIn:'লগইন',signUp:'অ্যাকাউন্ট খুলুন',magic:'ইমেইলে লগইন লিংক পাঠান',
 noAccount:'নতুন?',haveAccount:'অ্যাকাউন্ট আছে?',createAcc:'অ্যাকাউন্ট খুলুন',signInLink:'লগইন',checkEmail:'ইমেইল দেখুন, লিংকে ট্যাপ করে নিশ্চিত করুন, তারপর লগইন করুন।',
 magicSent:'লগইন লিংক পাঠানো হয়েছে। এই ফোনেই খুলুন।',needEmail:'ইমেইল লিখুন।',needPw:'পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।',
 stock:'স্টক',activity:'হিসাব',settings:'সেটিংস',searchPh:'নাম, কোড বা ক্যাটাগরি খুঁজুন',
 allBiz:'সব ব্যবসা',newBiz:'নতুন ব্যবসা',bizName:'ব্যবসার নাম',bizNamePh:'যেমন: রহমান স্টোর',create:'তৈরি করুন',save:'সেভ',cancel:'বাতিল',
 delete:'মুছুন',edit:'এডিট',rename:'নাম বদলান',chooseBiz:'আপনার ব্যবসা',
 kValue:'স্টকের মূল্য',kLow:'কম স্টক',kToday:'আজকের বিক্রি',kItems:'পণ্য',
 fAll:'সব',fLow:'কম',fOut:'শেষ',sortName:'ক–ঝ',sortLow:'কম আগে',sortValue:'বেশি মূল্য',sortRecent:'সাম্প্রতিক',
 emptyNoBiz:'প্রথম ব্যবসা যোগ করুন',emptyNoBizSub:'দোকান, গুদাম বা অনলাইন পেজ — প্রতিটির আলাদা স্টক থাকবে।',
 emptyNoItems:'এখনো কোনো পণ্য নেই',emptyNoItemsSub:'যা বিক্রি করেন আর কতগুলো আছে তা যোগ করুন। এক ট্যাপেই সংখ্যা বদলানো যায়।',
 addItem:'পণ্য যোগ করুন',noMatch:'কিছু পাওয়া যায়নি।',
 low:'কম',out:'স্টক শেষ',reorderAt:'অর্ডার করুন',
 sell:'বিক্রি',stockIn:'মাল এসেছে',stockOut:'বাদ দিন',unitPrice:'প্রতি এককের দাম (৳)',total:'মোট',reason:'কারণ',confirmSell:'বিক্রি লিখুন',confirmIn:'স্টকে যোগ করুন',confirmOut:'স্টক থেকে বাদ দিন',
 r_sold:'বিক্রি',r_received:'মাল এসেছে',r_used:'ব্যবহার',r_damaged:'নষ্ট / মেয়াদোত্তীর্ণ',r_returned:'সাপ্লায়ারকে ফেরত',r_correction:'গণনা ঠিক করা',r_opening:'শুরুর স্টক',r_undo:'বাতিল',
 cost:'কেনা দাম',price:'বিক্রি দাম',margin:'লাভ / একক',value:'স্টকের মূল্য',location:'অবস্থান',reorderLvl:'সর্বনিম্ন স্টক',history:'সাম্প্রতিক হিসাব',noHistory:'এখনো কোনো পরিবর্তন নেই।',
 itemName:'পণ্যের নাম',itemNamePh:'যেমন: মিনিকেট চাল ৫ কেজি',sku:'কোড',category:'ক্যাটাগরি',categoryPh:'যেমন: মুদি',unit:'একক',startQty:'শুরুর পরিমাণ',onHand:'হাতে আছে',notes:'নোট',business:'ব্যবসা',
 sold1:'বিক্রি',added1:'যোগ',undo:'ফেরত',saved:'সেভ হয়েছে',deleted:'মুছে ফেলা হয়েছে',failed:'সেভ হয়নি। ইন্টারনেট দেখুন।',notAllowed:'শুধু মালিক এটা করতে পারেন।',
 todaySales:'আজকের বিক্রি',todayIn:'আজ মাল এসেছে',todayMoves:'পরিবর্তন',today:'আজ',yesterday:'গতকাল',noActivity:'বিক্রি, মাল আসা ও সংশোধন এখানে দেখাবে।',
 by:'',account:'অ্যাকাউন্ট',signOut:'লগআউট',language:'ভাষা',team:'টিম',invite:'কাউকে যোগ করুন',inviteSub:'তিনি এই ইমেইলে লগইন করলে ব্যবসাটি দেখতে পাবেন।',
 role:'ভূমিকা',staff:'স্টাফ',manager:'ম্যানেজার',owner:'মালিক',remove:'সরান',youOwner:'আপনি (মালিক)',data:'ডেটা',exportCsv:'স্টক CSV ডাউনলোড',copyCsv:'স্টক CSV কপি',copied:'কপি হয়েছে। যেকোনো স্প্রেডশিটে পেস্ট করুন।',
 install:'আইফোনের হোম স্ক্রিনে রাখুন',installHint:'Safari-তে Share চাপুন, তারপর “Add to Home Screen”। অ্যাপের মতো পুরো স্ক্রিনে খুলবে।',
 deleteBiz:'এই ব্যবসা মুছুন',deleteBizMsg:'ব্যবসা, সব পণ্য ও হিসাব মুছে যাবে। আর ফেরত আনা যাবে না।',deleteItemMsg:'পণ্যটি মুছবেন? এর হিসাব থেকে যাবে।',
 demoMode:'ডেমো — শুধু এই ফোনে',demoBanner:'ডেমো মোড: ডেটা শুধু এই ফোনে থাকবে। Google লগইন ও শেয়ার চালু করতে Supabase যুক্ত করুন (README দেখুন)।',
 claudeMode:'আপনার Claude অ্যাকাউন্ট',cloudMode:'ক্লাউড সিঙ্ক',syncing:'সিঙ্ক হচ্ছে…',synced:'সিঙ্ক হয়েছে',offline:'অফলাইন',items:'টি পণ্য',units:'একক',
 teamOff:'Supabase যুক্ত থাকলে স্টাফের সাথে শেয়ার করা যাবে।',bizSettings:'ব্যবসা',ownerOnly:'শুধু মালিক এটা বদলাতে পারেন।',
 sharedWithYou:'আপনার সাথে শেয়ার করা',lang:'English',per:'প্রতি'}
};
let lang = pref('lang') === 'bn' ? 'bn' : 'en';
const t = k => T[lang][k] ?? T.en[k] ?? k;
const dig = s => lang === 'bn' ? String(s).replace(/\d/g, d => BN[d]) : String(s);
const fmt = n => dig(Number(num(n)).toLocaleString('en-IN', {maximumFractionDigits: 2}));
const tk = n => (num(n) < 0 ? '−' : '') + '৳' + fmt(Math.abs(num(n)));
const tkShort = n => { const a = Math.abs(num(n)), s = num(n) < 0 ? '−' : '';
  if (a >= 1e7) return s + '৳' + dig((a / 1e7).toFixed(a >= 1e8 ? 0 : 2).replace(/\.?0+$/, '')) + (lang === 'bn' ? ' কো.' : ' Cr');
  if (a >= 1e5) return s + '৳' + dig((a / 1e5).toFixed(a >= 1e6 ? 1 : 2).replace(/\.?0+$/, '')) + (lang === 'bn' ? ' লা.' : ' L');
  return tk(n); };
const loc = () => lang === 'bn' ? 'bn-BD' : 'en-GB';
const reasonLabel = r => T[lang]['r_' + r] || T.en['r_' + r] || r || '';

function applyLang() {
  document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll('[data-ip]').forEach(e => e.placeholder = t(e.dataset.ip));
  document.querySelectorAll('[data-lang-toggle]').forEach(e => e.textContent = t('lang'));
  $('#fab').setAttribute('aria-label', t('addItem'));
}

/* ---------------- Data shapes ---------------- */
const normBiz = o => ({id: o.id, name: o.name || '', owner_id: o.owner_id || null, created_at: ms(o.created_at ?? o.at)});
const normItem = o => ({id: o.id, business_id: o.business_id ?? o.biz, name: o.name || '', sku: o.sku || '', category: o.category ?? o.cat ?? '',
  unit: o.unit || 'pcs', qty: num(o.qty), min_qty: num(o.min_qty ?? o.min), cost: num(o.cost), price: num(o.price), location: o.location ?? o.loc ?? '',
  note: o.note || '', updated_at: ms(o.updated_at ?? o.upd)});
const normMove = o => ({id: o.id, business_id: o.business_id ?? o.biz, item_id: o.item_id ?? o.item, item_name: o.item_name ?? o.itemName ?? '',
  delta: num(o.delta), reason: o.reason || '', unit_price: o.unit_price == null ? null : num(o.unit_price), by_email: o.by_email || '', created_at: ms(o.created_at ?? o.at)});
const upsert = (arr, o) => { const i = arr.findIndex(x => x.id === o.id); i < 0 ? arr.push(o) : (arr[i] = o); };

/* ---------------- Backends ---------------- */
// 1) This phone only (demo)
function LocalBackend() {
  const K = 'stockroom.v2'; let d = null;
  try { d = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  d = d || {biz: [], items: [], moves: []};
  const save = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} };
  return {kind: 'local', auth: false, sharing: false,
    async load() { return {biz: d.biz.map(normBiz), items: d.items.map(normItem), moves: d.moves.map(normMove), members: []}; },
    async putBiz(b) { upsert(d.biz, {...b}); save(); },
    async delBiz(id) { d.biz = d.biz.filter(x => x.id !== id); d.items = d.items.filter(x => x.business_id !== id); d.moves = d.moves.filter(x => x.business_id !== id); save(); },
    async putItem(it) { const ex = d.items.find(x => x.id === it.id); upsert(d.items, {...it, qty: ex ? ex.qty : 0}); save(); },
    async delItem(id) { d.items = d.items.filter(x => x.id !== id); save(); },
    async adjust(id, delta, reason, price) { const it = d.items.find(x => x.id === id); if (!it) throw new Error('missing');
      it.qty = num(it.qty) + delta; it.updated_at = Date.now();
      d.moves.unshift({id: uuid(), business_id: it.business_id, item_id: id, item_name: it.name, delta, reason, unit_price: price ?? null, created_at: Date.now()});
      d.moves = d.moves.slice(0, 3000); save(); },
    subscribe() {}};
}

// 2) Supabase: real login, many phones, shared businesses
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function SupaBackend() {
  await loadScript(SUPABASE_JS);
  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
  const chk = r => { if (r.error) throw r.error; return r.data; };
  const back = location.origin + location.pathname;
  return {kind: 'supabase', auth: true, sharing: true,
    async session() { return chk(await sb.auth.getSession()).session; },
    onAuth: f => sb.auth.onAuthStateChange((ev, s) => f(ev, s)),
    signIn: (email, password) => sb.auth.signInWithPassword({email, password}),
    signUp: (email, password) => sb.auth.signUp({email, password, options: {emailRedirectTo: back}}),
    google: () => sb.auth.signInWithOAuth({provider: 'google', options: {redirectTo: back, queryParams: {prompt: 'select_account'}}}),
    magic: email => sb.auth.signInWithOtp({email, options: {emailRedirectTo: back}}),
    signOut: () => sb.auth.signOut(),
    async load() {
      const [b, i, m, mem] = await Promise.all([sb.from('businesses').select('*').order('created_at'), sb.from('items').select('*'),
        sb.from('movements').select('*').order('created_at', {ascending: false}).limit(500), sb.from('business_members').select('*')]);
      return {biz: chk(b).map(normBiz), items: chk(i).map(normItem), moves: chk(m).map(normMove), members: chk(mem)};
    },
    async putBiz(b) { const ex = S.biz.some(x => x.id === b.id && x.owner_id);
      chk(ex ? await sb.from('businesses').update({name: b.name}).eq('id', b.id) : await sb.from('businesses').insert({id: b.id, name: b.name})); },
    async delBiz(id) { chk(await sb.from('businesses').delete().eq('id', id)); },
    async putItem(it) { const row = {business_id: it.business_id, name: it.name, sku: it.sku, category: it.category, unit: it.unit, min_qty: it.min_qty,
        cost: it.cost, price: it.price, location: it.location, note: it.note, updated_at: new Date().toISOString()};
      const ex = S.items.some(x => x.id === it.id);
      chk(ex ? await sb.from('items').update(row).eq('id', it.id) : await sb.from('items').insert({id: it.id, qty: 0, ...row})); },
    async delItem(id) { const r = chk(await sb.from('items').delete().eq('id', id).select('id')); if (!r.length) throw new Error('notAllowed'); },
    async adjust(id, delta, reason, price) { chk(await sb.rpc('adjust_stock', {p_item: id, p_delta: delta, p_reason: reason, p_price: price ?? null})); },
    async invite(biz, email, role) { chk(await sb.from('business_members').upsert({business_id: biz, email: email.toLowerCase().trim(), role})); },
    async uninvite(biz, email) { chk(await sb.from('business_members').delete().eq('business_id', biz).eq('email', email)); },
    subscribe(f) { sb.channel('stock').on('postgres_changes', {event: '*', schema: 'public', table: 'items'}, f)
      .on('postgres_changes', {event: '*', schema: 'public', table: 'movements'}, f)
      .on('postgres_changes', {event: '*', schema: 'public', table: 'businesses'}, f).subscribe(); }};
}

/* ---------------- State ---------------- */
const S = {be: null, user: null, biz: [], items: [], moves: [], members: [], cur: pref('biz') || 'all', filter: 'all', sort: pref('sort') || 'name', q: '', loaded: false};
const isOwner = id => !S.be.auth || (S.biz.find(b => b.id === id) || {}).owner_id === (S.user && S.user.id);
const bizName = id => (S.biz.find(b => b.id === id) || {}).name || '—';
const scoped = () => S.cur === 'all' ? S.items : S.items.filter(i => i.business_id === S.cur);
const scopedMoves = () => S.cur === 'all' ? S.moves : S.moves.filter(m => m.business_id === S.cur);
const state = i => i.qty <= 0 ? 'out' : (i.min_qty > 0 && i.qty <= i.min_qty ? 'low' : 'ok');
const dayStart = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
const saleTotal = mv => mv.filter(m => m.reason === 'sold' || (m.reason === 'undo' && m.unit_price != null))
  .reduce((s, m) => s + (-m.delta) * num(m.unit_price), 0);

function setSync(k) { const e = $('#sync'); e.textContent = k ? t(k) : ''; }
let reloadT = null, busy = 0;
async function reload() {
  try { setSync('syncing'); const d = await S.be.load(); Object.assign(S, d); S.loaded = true;
    if (S.cur !== 'all' && !S.biz.some(b => b.id === S.cur)) S.cur = S.biz.length === 1 ? S.biz[0].id : 'all';
    if (S.cur === 'all' && S.biz.length === 1) S.cur = S.biz[0].id;
    setSync(S.be.kind === 'local' ? '' : 'synced'); render();
  } catch (e) { console.error(e); setSync(navigator.onLine ? '' : 'offline'); if (!S.loaded) toast(t('failed')); }
}
const soon = () => { clearTimeout(reloadT); reloadT = setTimeout(() => { if (!busy) reload(); else soon(); }, 350); };

/* ---------------- Render ---------------- */
function render() { renderHeader(); renderList(); renderActivity(); renderSettings(); }

function renderHeader() {
  $('#bizName').textContent = S.cur === 'all' ? (S.biz.length ? t('allBiz') : 'Stockroom') : bizName(S.cur);
  const its = scoped(), val = its.reduce((s, i) => s + i.qty * i.cost, 0), low = its.filter(i => state(i) !== 'ok').length;
  const sales = saleTotal(scopedMoves().filter(m => m.created_at >= dayStart()));
  $('#kpis').innerHTML = `<div class="hero"><span class="lbl">${esc(t('kValue'))}</span><b class="val">${esc(tk(val))}</b>
    <div class="hero-row"><a href="#activity"><span>${esc(t('kToday'))}</span><b>${esc(tkShort(sales))}</b></a>
    <button class="${low ? 'alert' : ''}" data-go="low"><span>${esc(t('kLow'))}</span><b>${esc(dig(low))}</b></button>
    <div><span>${esc(t('kItems'))}</span><b>${esc(fmt(its.length))}</b></div></div></div>`;
  const banner = $('#banner');
  banner.hidden = S.be.kind !== 'local' || pref('hideDemo') === '1';
  banner.textContent = t('demoBanner') + '  ·  ✕';
}

const ICON_BOX = '<svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
function renderList() {
  const its = scoped(), cnt = {all: its.length, low: its.filter(i => state(i) === 'low').length, out: its.filter(i => state(i) === 'out').length};
  const sorts = ['name', 'low', 'value', 'recent'], sk = {name: 'sortName', low: 'sortLow', value: 'sortValue', recent: 'sortRecent'};
  $('#chips').innerHTML = ['all', 'low', 'out'].map(f => `<button class="chip ${S.filter === f ? 'on' : ''}" data-f="${f}">${esc(t({all: 'fAll', low: 'fLow', out: 'fOut'}[f]))} <span class="n">${esc(dig(cnt[f]))}</span></button>`).join('')
    + `<button class="chip sort" data-sort="${sorts[(sorts.indexOf(S.sort) + 1) % 4]}"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${esc(t(sk[S.sort]))}</button>`;
  const L = $('#list');
  if (!S.loaded) { L.innerHTML = '<div class="empty">…</div>'; return; }
  if (!S.biz.length) { L.innerHTML = `<div class="empty">${ICON_BOX}<h3>${esc(t('emptyNoBiz'))}</h3><p>${esc(t('emptyNoBizSub'))}</p><button class="btn pri" data-go="newbiz">${esc(t('newBiz'))}</button></div>`; return; }
  if (!its.length) { L.innerHTML = `<div class="empty">${ICON_BOX}<h3>${esc(t('emptyNoItems'))}</h3><p>${esc(t('emptyNoItemsSub'))}</p><button class="btn pri" data-go="additem">${esc(t('addItem'))}</button></div>`; return; }
  const q = S.q.trim().toLowerCase();
  const v = its.filter(i => (S.filter === 'all' || state(i) === S.filter) && (!q || [i.name, i.sku, i.category].join(' ').toLowerCase().includes(q)));
  const ratio = i => i.min_qty > 0 ? i.qty / i.min_qty : 1e6 + i.qty;
  v.sort({name: (a, b) => a.name.localeCompare(b.name), low: (a, b) => ratio(a) - ratio(b), value: (a, b) => b.qty * b.cost - a.qty * a.cost, recent: (a, b) => b.updated_at - a.updated_at}[S.sort]);
  if (!v.length) { L.innerHTML = `<div class="empty"><p>${esc(t('noMatch'))}</p></div>`; return; }
  L.innerHTML = v.map(i => {
    const st = state(i), scale = Math.max(i.qty, i.min_qty * 2, 1);
    const meta = [S.cur === 'all' ? bizName(i.business_id) : '', i.category, i.sku].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
    const pill = st === 'out' ? `<span class="pill out">${esc(t('out'))}</span>` : st === 'low' ? `<span class="pill low">${esc(t('low'))} · ${esc(t('reorderAt'))} ${esc(fmt(i.min_qty))}</span>` : (i.price ? `<span>${esc(tk(i.price))}</span>` : '');
    return `<div class="item" data-id="${esc(i.id)}">
      <button class="item-main" data-a="open"><span class="item-name">${esc(i.name)}</span><span class="item-meta">${pill}${meta}</span>
        ${i.min_qty > 0 ? `<span class="meter ${st !== 'ok' ? 'low' : ''}"><i style="width:${Math.max(3, Math.min(100, i.qty / scale * 100))}%"></i></span>` : ''}</button>
      <div class="step"><button data-a="minus" aria-label="${esc(t('sell'))} 1">−</button>
        <div class="qty ${st !== 'ok' ? st : ''}"><b>${esc(fmt(i.qty))}</b><small>${esc(i.unit)}</small></div>
        <button data-a="plus" aria-label="${esc(t('stockIn'))} 1">+</button></div></div>`;
  }).join('');
}

function moveRow(m, showBiz) {
  const up = m.delta > 0, when = new Date(m.created_at).toLocaleTimeString(loc(), {hour: 'numeric', minute: '2-digit'});
  const money = m.reason === 'sold' && m.unit_price != null ? `<b>${esc(tk(-m.delta * m.unit_price))}</b>` : '';
  const sub = [reasonLabel(m.reason), showBiz ? bizName(m.business_id) : '', m.by_email ? m.by_email.split('@')[0] : ''].filter(Boolean).join(' · ');
  return `<div class="mv"><span class="ic ${up ? '' : 'dn'}">${esc((up ? '+' : '−') + fmt(Math.abs(m.delta)))}</span>
    <div><div class="t">${esc(m.item_name)}</div><div class="s">${esc(sub)}</div></div><div class="r">${money}${esc(dig(when))}</div></div>`;
}
function renderActivity() {
  const mv = scopedMoves(), d0 = dayStart(), td = mv.filter(m => m.created_at >= d0);
  $('#today').innerHTML = `<div><b>${esc(tkShort(saleTotal(td)))}</b><span>${esc(t('todaySales'))}</span></div>
    <div><b>${esc(fmt(td.filter(m => m.delta > 0 && m.reason === 'received').reduce((s, m) => s + m.delta, 0)))}</b><span>${esc(t('todayIn'))}</span></div>
    <div><b>${esc(fmt(td.length))}</b><span>${esc(t('todayMoves'))}</span></div>`;
  if (!mv.length) { $('#feed').innerHTML = `<div class="empty"><p>${esc(t('noActivity'))}</p></div>`; return; }
  const groups = []; let last = null;
  for (const m of mv.slice(0, 200)) { const d = dayStart(new Date(m.created_at)); if (d !== last) { groups.push({d, list: []}); last = d; } groups[groups.length - 1].list.push(m); }
  const label = d => d === d0 ? t('today') : d === dayStart(new Date(d0 - 864e5)) ? t('yesterday') : new Date(d).toLocaleDateString(loc(), {weekday: 'short', day: 'numeric', month: 'short'});
  $('#feed').innerHTML = groups.map(g => { const s = saleTotal(g.list);
    return `<div class="day">${esc(label(g.d))}${s ? ' · ' + esc(tk(s)) : ''}</div><div class="moves">${g.list.map(m => moveRow(m, S.cur === 'all')).join('')}</div>`; }).join('');
}

function renderSettings() {
  const be = S.be, cur = S.cur !== 'all' ? S.biz.find(b => b.id === S.cur) : null;
  const mode = be.kind === 'supabase' ? (S.user && S.user.email) : t('demoMode');
  let h = `<div class="group"><h3>${esc(t('account'))}</h3><div class="srow"><span>${esc(be.kind === 'supabase' ? t('email') : t('cloudMode'))}</span><span class="v">${esc(mode)}</span></div>
    ${be.auth ? `<button class="srow danger" data-s="signout">${esc(t('signOut'))}</button>` : ''}</div>
    <div class="group"><h3>${esc(t('language'))}</h3><div class="srow"><span>${esc(t('language'))}</span><span class="seg"><button data-s="en" class="${lang === 'en' ? 'on' : ''}">English</button><button data-s="bn" class="${lang === 'bn' ? 'on' : ''}">বাংলা</button></span></div></div>`;
  if (cur) {
    const own = isOwner(cur.id);
    h += `<div class="group"><h3>${esc(t('bizSettings'))}</h3><button class="srow" data-s="rename" ${own ? '' : 'disabled'}><span>${esc(t('bizName'))}</span><span class="v">${esc(cur.name)}</span></button>`;
    if (be.sharing) {
      const mem = S.members.filter(m => m.business_id === cur.id);
      h += `<h3>${esc(t('team'))}</h3>${own ? `<div class="srow"><span>${esc(t('youOwner'))}</span><span class="v">${esc(S.user.email)}</span></div>` : ''}`
        + mem.map(m => `<div class="srow"><span>${esc(m.email)}<br><small class="v">${esc(t(m.role))}</small></span>${own ? `<button class="link" data-s="uninvite" data-e="${esc(m.email)}">${esc(t('remove'))}</button>` : ''}</div>`).join('')
        + (own ? `<button class="srow add" data-s="invite">+ ${esc(t('invite'))}</button>` : `<p class="hint">${esc(t('sharedWithYou'))} · ${esc(t('ownerOnly'))}</p>`);
    } else h += `<p class="hint" style="padding-top:10px">${esc(t('teamOff'))}</p>`;
    if (own) h += `<button class="srow danger" data-s="delbiz">${esc(t('deleteBiz'))}</button>`;
    h += `</div>`;
  }
  h += `<div class="group"><h3>${esc(t('data'))}</h3><button class="srow" data-s="csv">${esc(t('exportCsv'))}</button><button class="srow" data-s="copy">${esc(t('copyCsv'))}</button></div>
    <div class="group"><h3>${esc(t('install'))}</h3><p class="hint" style="padding-top:6px">${esc(t('installHint'))}</p></div>`;
  $('#settings').innerHTML = h;
}

/* ---------------- Sheets & toast ---------------- */
let sheetClose = null;
function openSheet(html, onMount) {
  $('#sheetBody').innerHTML = html; $('#scrim').hidden = false; $('#sheet').hidden = false; $('#sheet').scrollTop = 0; $('#toast').hidden = true;
  document.body.style.overflow = 'hidden'; sheetClose = null; onMount && onMount($('#sheetBody'));
  const f = $('#sheetBody').querySelector('[autofocus]'); if (f && matchMedia('(hover:hover)').matches) f.focus();
}
function closeSheet() { $('#scrim').hidden = true; $('#sheet').hidden = true; document.body.style.overflow = ''; $('#sheetBody').innerHTML = ''; }
$('#scrim').onclick = closeSheet;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
{ // swipe down to close
  let y0 = null; const sh = $('#sheet');
  sh.addEventListener('touchstart', e => { y0 = sh.scrollTop <= 0 ? e.touches[0].clientY : null; }, {passive: true});
  sh.addEventListener('touchmove', e => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = `translateY(${dy}px)`; }, {passive: true});
  sh.addEventListener('touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; sh.style.transform = ''; y0 = null; if (dy > 110) closeSheet(); });
}
let toastT;
function toast(msg, action, fn) {
  const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action)}</button>` : ''}`; el.hidden = false;
  if (action) el.querySelector('button').onclick = () => { el.hidden = true; fn(); };
  clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, action ? 5000 : 2600);
}
const field = (n, label, v = '', x = '') => `<label class="f"><span>${esc(label)}</span><input name="${n}" value="${esc(v)}" ${x}></label>`;
const numField = (n, label, v = '') => field(n, label, v === 0 || v ? v : '', 'inputmode="decimal" autocomplete="off"');

/* ---------------- Actions ---------------- */
async function act(fn, okMsg) {
  busy++; setSync('syncing');
  try { await fn(); if (okMsg) toast(okMsg); }
  catch (e) { console.error(e); toast(String(e && e.message).includes('notAllowed') || String(e && e.message).includes('Not allowed') ? t('notAllowed') : t('failed')); }
  finally { busy--; await reload(); }
}
function adjust(item, delta, reason, price, undoable) {
  const i = S.items.find(x => x.id === item.id); if (i) { i.qty += delta; i.updated_at = Date.now(); }
  const now = Date.now();
  S.moves.unshift({id: 'tmp' + now, business_id: item.business_id, item_id: item.id, item_name: item.name, delta, reason, unit_price: price ?? null, by_email: S.user && S.user.email || '', created_at: now});
  render();
  act(() => S.be.adjust(item.id, delta, reason, price));
  if (undoable) toast(`${delta < 0 ? t('sold1') : t('added1')} ${fmt(Math.abs(delta))} · ${item.name}`, t('undo'), () => adjust(item, -delta, 'undo', price, false));
}

function openBizPicker() {
  const count = id => S.items.filter(i => i.business_id === id).length;
  const opt = (id, name, sub) => `<button class="bopt ${S.cur === id ? 'on' : ''}" data-b="${esc(id)}"><span>${esc(name)}</span><small>${esc(sub)}</small></button>`;
  openSheet(`<h3>${esc(t('chooseBiz'))}</h3><p class="sub"></p><div class="blist">
    ${S.biz.length > 1 ? opt('all', t('allBiz'), dig(S.items.length) + ' ' + t('items')) : ''}
    ${S.biz.map(b => opt(b.id, b.name, dig(count(b.id)) + ' ' + t('items') + (S.be.auth && !isOwner(b.id) ? ' · ' + t('sharedWithYou') : ''))).join('')}
    <button class="bopt" data-b="+"><span>+ ${esc(t('newBiz'))}</span></button></div>`, el => {
    el.querySelector('.blist').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return;
      if (b.dataset.b === '+') return openBizForm(); S.cur = b.dataset.b; pref('biz', S.cur); closeSheet(); render(); };
  });
}
function openBizForm(b) {
  openSheet(`<h3>${esc(b ? t('rename') : t('newBiz'))}</h3><p class="sub"></p><form>${field('name', t('bizName'), b ? b.name : '', `required maxlength="80" autofocus placeholder="${esc(t('bizNamePh'))}" autocomplete="organization"`)}
    <div class="acts"><button type="button" class="btn" data-x>${esc(t('cancel'))}</button><button class="btn pri">${esc(b ? t('save') : t('create'))}</button></div></form>`, el => {
    el.querySelector('[data-x]').onclick = closeSheet;
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const name = new FormData(e.target).get('name').trim(); if (!name) return;
      const o = b ? {...b, name} : {id: uuid(), name, created_at: Date.now()};
      if (!b) { S.cur = o.id; pref('biz', o.id); } closeSheet(); act(() => S.be.putBiz(o), t('saved')); };
  });
}

function openItem(id) {
  const it = S.items.find(x => x.id === id); if (!it) return;
  let mode = 'sell';
  const reasons = ['used', 'damaged', 'returned', 'correction'];
  const hist = S.moves.filter(m => m.item_id === id).slice(0, 8);
  const st = state(it), own = isOwner(it.business_id);
  const facts = [[t('cost'), it.cost ? tk(it.cost) : '—'], [t('price'), it.price ? tk(it.price) : '—'],
    [t('margin'), it.price && it.cost ? tk(it.price - it.cost) : '—'], [t('value'), tk(it.qty * it.cost)],
    [t('reorderLvl'), it.min_qty ? fmt(it.min_qty) + ' ' + it.unit : '—'], [t('location'), it.location || '—']];
  openSheet(`<h3>${esc(it.name)}</h3><p class="sub">${esc([bizName(it.business_id), it.category, it.sku].filter(Boolean).join(' · '))}</p>
    <div class="big"><b class="${st !== 'ok' ? st : ''}">${esc(fmt(it.qty))}</b><span>${esc(it.unit)}</span>${st === 'out' ? `<span class="pill out">${esc(t('out'))}</span>` : st === 'low' ? `<span class="pill low">${esc(t('low'))}</span>` : ''}</div>
    <div class="mode" role="tablist">${['sell', 'in', 'out'].map(m => `<button type="button" data-m="${m}" class="${m === mode ? 'on' : ''}">${esc(t({sell: 'sell', in: 'stockIn', out: 'stockOut'}[m]))}</button>`).join('')}</div>
    <form id="adj" style="margin-top:12px"><div class="amt"><button type="button" data-d="-1" aria-label="−">−</button><input name="n" value="1" inputmode="decimal" aria-label="Amount" autocomplete="off"><button type="button" data-d="1" aria-label="+">+</button></div>
      <div id="extra" style="display:grid;gap:12px"></div><button class="btn pri wide" id="go"></button></form>
    <div class="facts">${facts.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    ${it.note ? `<p class="sub">${esc(it.note)}</p>` : ''}
    <h4>${esc(t('history'))}</h4>${hist.length ? `<div class="moves">${hist.map(m => moveRow(m, false)).join('')}</div>` : `<p class="sub">${esc(t('noHistory'))}</p>`}
    <div class="acts" style="margin-top:18px"><button class="btn" data-e>${esc(t('edit'))}</button>${own ? `<button class="btn" data-del style="color:var(--bad)">${esc(t('delete'))}</button>` : ''}</div>`, el => {
    const f = el.querySelector('#adj'), n = f.elements.n, ex = el.querySelector('#extra'), go = el.querySelector('#go');
    const draw = () => {
      el.querySelectorAll('.mode button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
      ex.innerHTML = mode === 'sell' ? numField('p', t('unitPrice'), it.price || '') + `<div class="total"><span>${esc(t('total'))}</span><b id="tot"></b></div>`
        : mode === 'out' ? `<label class="f"><span>${esc(t('reason'))}</span><select name="r">${reasons.map(r => `<option value="${r}">${esc(reasonLabel(r))}</option>`).join('')}</select></label>` : '';
      go.textContent = t({sell: 'confirmSell', in: 'confirmIn', out: 'confirmOut'}[mode]); go.className = 'btn wide pri'; tot();
    };
    const tot = () => { const o = el.querySelector('#tot'); if (o) o.textContent = tk(num(n.value) * num(f.elements.p && f.elements.p.value)); };
    el.querySelector('.mode').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; draw(); } };
    f.addEventListener('input', tot);
    f.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { n.value = Math.max(0, num(n.value) + num(b.dataset.d)); tot(); });
    n.addEventListener('focus', () => n.select());
    f.onsubmit = e => { e.preventDefault(); const q = num(n.value); if (q <= 0) { n.focus(); return; } closeSheet();
      if (mode === 'sell') adjust(it, -q, 'sold', num(f.elements.p.value), false);
      else if (mode === 'in') adjust(it, q, 'received', null, false);
      else adjust(it, -q, f.elements.r.value, null, false);
      toast(t('saved')); };
    el.querySelector('[data-e]').onclick = () => openItemForm(it);
    const del = el.querySelector('[data-del]');
    if (del) del.onclick = () => openConfirm(it.name, t('deleteItemMsg'), t('delete'), () => act(() => S.be.delItem(it.id), t('deleted')));
    draw();
  });
}

function openItemForm(it) {
  if (!S.biz.length) return openBizForm();
  const def = it ? it.business_id : (S.cur !== 'all' ? S.cur : S.biz[0].id);
  const units = ['pcs', 'kg', 'g', 'litre', 'ml', 'box', 'packet', 'dozen', 'bag', 'carton', 'gauge', 'set'];
  openSheet(`<h3>${esc(it ? t('edit') : t('addItem'))}</h3><p class="sub"></p><form>
    ${S.biz.length > 1 ? `<label class="f"><span>${esc(t('business'))}</span><select name="biz">${S.biz.map(b => `<option value="${esc(b.id)}" ${b.id === def ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>` : ''}
    ${field('name', t('itemName'), it ? it.name : '', `required maxlength="120" autofocus placeholder="${esc(t('itemNamePh'))}" autocomplete="off"`)}
    <div class="two">${numField('qty', it ? t('onHand') : t('startQty'), it ? it.qty : '')}${field('unit', t('unit'), it ? it.unit : 'pcs', 'list="units" autocomplete="off"')}</div>
    <datalist id="units">${units.map(u => `<option value="${u}">`).join('')}</datalist>
    <div class="two">${numField('cost', t('cost') + ' (৳)', it ? it.cost : '')}${numField('price', t('price') + ' (৳)', it ? it.price : '')}</div>
    <div class="two">${numField('min', t('reorderLvl'), it ? it.min_qty : '')}${field('cat', t('category'), it ? it.category : '', `placeholder="${esc(t('categoryPh'))}" list="cats" autocomplete="off"`)}</div>
    <datalist id="cats">${[...new Set(S.items.map(i => i.category).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <div class="two">${field('sku', t('sku'), it ? it.sku : '', 'autocomplete="off"')}${field('loc', t('location'), it ? it.location : '', 'autocomplete="off"')}</div>
    <label class="f"><span>${esc(t('notes'))}</span><textarea name="note" rows="2">${esc(it ? it.note : '')}</textarea></label>
    <div class="acts"><button type="button" class="btn" data-x>${esc(t('cancel'))}</button><button class="btn pri">${esc(t('save'))}</button></div></form>`, el => {
    el.querySelector('[data-x]').onclick = () => it ? openItem(it.id) : closeSheet();
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const F = Object.fromEntries(new FormData(e.target)); const name = (F.name || '').trim(); if (!name) return;
      const o = {id: it ? it.id : uuid(), business_id: F.biz || def, name, sku: F.sku.trim(), category: F.cat.trim(), unit: F.unit.trim() || 'pcs',
        min_qty: num(F.min), cost: num(F.cost), price: num(F.price), location: F.loc.trim(), note: F.note.trim(), qty: it ? it.qty : 0, updated_at: Date.now()};
      const diff = num(F.qty) - (it ? it.qty : 0);
      if (it) Object.assign(S.items.find(x => x.id === it.id), o); else S.items.push(o);
      closeSheet(); render();
      act(async () => { await S.be.putItem(o); if (diff) await S.be.adjust(o.id, diff, it ? 'correction' : 'opening', null); }, t('saved'));
    };
  });
}
function openConfirm(title, msg, btn, fn) {
  openSheet(`<h3>${esc(title)}</h3><p class="sub" style="font-size:16px;color:var(--ink)">${esc(msg)}</p>
    <div class="acts"><button class="btn" data-x>${esc(t('cancel'))}</button><button class="btn red" data-ok>${esc(btn)}</button></div>`, el => {
    el.querySelector('[data-x]').onclick = closeSheet; el.querySelector('[data-ok]').onclick = () => { closeSheet(); fn(); };
  });
}
function openInvite() {
  openSheet(`<h3>${esc(t('invite'))}</h3><p class="sub">${esc(t('inviteSub'))}</p><form>${field('email', t('email'), '', 'type="email" required inputmode="email" autocomplete="off" autofocus')}
    <label class="f"><span>${esc(t('role'))}</span><select name="role"><option value="staff">${esc(t('staff'))}</option><option value="manager">${esc(t('manager'))}</option></select></label>
    <div class="acts"><button type="button" class="btn" data-x>${esc(t('cancel'))}</button><button class="btn pri">${esc(t('invite'))}</button></div></form>`, el => {
    el.querySelector('[data-x]').onclick = closeSheet;
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const F = Object.fromEntries(new FormData(e.target)); if (!/^\S+@\S+\.\S+$/.test(F.email)) return;
      closeSheet(); act(() => S.be.invite(S.cur, F.email, F.role), t('saved')); };
  });
}
function csv() {
  const c = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  return [['Business', 'Item', 'Code', 'Category', 'Qty', 'Unit', 'Reorder level', 'Cost (BDT)', 'Price (BDT)', 'Stock value (BDT)', 'Location', 'Notes'].join(','),
    ...scoped().map(i => [bizName(i.business_id), i.name, i.sku, i.category, i.qty, i.unit, i.min_qty, i.cost, i.price, i.qty * i.cost, i.location, i.note].map(c).join(','))].join('\n');
}

/* ---------------- Events ---------------- */
$('#bizBtn').onclick = openBizPicker;
$('#fab').onclick = () => S.biz.length ? openItemForm() : openBizForm();
$('#q').addEventListener('input', e => { S.q = e.target.value; renderList(); });
$('#chips').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.f) S.filter = b.dataset.f; if (b.dataset.sort) { S.sort = b.dataset.sort; pref('sort', S.sort); } renderList(); };
$('#kpis').onclick = e => { const b = e.target.closest('[data-go=low]'); if (b) { S.filter = 'low'; location.hash = '#stock'; showView(); renderList(); } };
$('#list').onclick = e => {
  const g = e.target.closest('[data-go]'); if (g) return g.dataset.go === 'newbiz' ? openBizForm() : openItemForm();
  const b = e.target.closest('[data-a]'); if (!b) return; const it = S.items.find(x => x.id === b.closest('.item').dataset.id); if (!it) return;
  if (b.dataset.a === 'open') openItem(it.id);
  else if (b.dataset.a === 'minus') { if (it.qty <= 0) return openItem(it.id); adjust(it, -1, 'sold', it.price || null, true); }
  else adjust(it, 1, 'received', null, true);
};
$('#banner').onclick = () => { pref('hideDemo', '1'); $('#banner').hidden = true; };
$('#settings').onclick = async e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s, cur = S.biz.find(x => x.id === S.cur);
  if (s === 'en' || s === 'bn') { lang = s; pref('lang', s); applyLang(); render(); }
  else if (s === 'signout') { await S.be.signOut(); }
  else if (s === 'rename' && cur) openBizForm(cur);
  else if (s === 'invite') openInvite();
  else if (s === 'uninvite') act(() => S.be.uninvite(S.cur, b.dataset.e), t('saved'));
  else if (s === 'delbiz' && cur) openConfirm(cur.name, t('deleteBizMsg'), t('delete'), () => { S.cur = 'all'; act(() => S.be.delBiz(cur.id), t('deleted')); });
  else if (s === 'csv') { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv()], {type: 'text/csv'}));
      a.download = 'stockroom-' + new Date().toLocaleDateString('en-CA') + '.csv'; document.body.appendChild(a); a.click(); a.remove(); } catch (err) { toast(t('failed')); } }
  else if (s === 'copy') { try { await navigator.clipboard.writeText(csv()); toast(t('copied')); } catch (err) { toast(t('failed')); } }
};
document.querySelectorAll('[data-lang-toggle]').forEach(b => b.onclick = () => { lang = lang === 'en' ? 'bn' : 'en'; pref('lang', lang); applyLang(); if (S.loaded) render(); });

function showView() {
  const v = (location.hash || '#stock').slice(1), ok = ['stock', 'activity', 'settings'].includes(v) ? v : 'stock';
  document.querySelectorAll('.view').forEach(x => x.hidden = x.id !== 'v-' + ok);
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.v === ok));
  $('#fab').hidden = ok === 'settings'; window.scrollTo(0, 0);
}
addEventListener('hashchange', showView);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.loaded) soon(); });
addEventListener('online', () => S.loaded && soon());
addEventListener('offline', () => setSync('offline'));

/* ---------------- Login ---------------- */
let signUpMode = false, entered = false;
function showLogin() { entered = false; $('#app').hidden = true; $('#boot').hidden = true; $('#login').hidden = false; }
function setLoginMode() {
  $('#loginBtn').textContent = t(signUpMode ? 'signUp' : 'signIn'); $('#swText').textContent = t(signUpMode ? 'haveAccount' : 'noAccount');
  $('#swBtn').textContent = t(signUpMode ? 'signInLink' : 'createAcc'); $('#loginForm').password.autocomplete = signUpMode ? 'new-password' : 'current-password';
}
$('#swBtn').onclick = () => { signUpMode = !signUpMode; setLoginMode(); $('#loginErr').textContent = ''; };
$('#loginForm').onsubmit = async e => {
  e.preventDefault(); const f = e.target, email = f.email.value.trim(), pw = f.password.value, err = $('#loginErr'); err.textContent = '';
  if (!email) return err.textContent = t('needEmail'); if (pw.length < 6) return err.textContent = t('needPw');
  $('#loginBtn').disabled = true;
  const r = signUpMode ? await S.be.signUp(email, pw) : await S.be.signIn(email, pw);
  $('#loginBtn').disabled = false;
  if (r.error) err.textContent = r.error.message;
  else if (signUpMode && !r.data.session) { err.textContent = ''; f.insertAdjacentHTML('afterbegin', `<p class="note-ok">${esc(t('checkEmail'))}</p>`); signUpMode = false; setLoginMode(); }
};
$('#googleBtn').onclick = async () => {
  const err = $('#loginErr'); err.textContent = ''; $('#googleBtn').disabled = true;
  const r = await S.be.google(); if (r.error) { err.textContent = r.error.message; $('#googleBtn').disabled = false; }
};
$('#emailToggle').onclick = () => { $('#loginForm').hidden = false; $('#emailToggle').hidden = true; $('#loginForm').email.focus(); };
$('#magicBtn').onclick = async () => {
  const email = $('#loginForm').email.value.trim(), err = $('#loginErr'); if (!email) return err.textContent = t('needEmail');
  const r = await S.be.magic(email); err.textContent = r.error ? r.error.message : ''; if (!r.error) toast(t('magicSent'));
};

async function enterApp(user) {
  if (entered) return; entered = true; S.user = user;
  $('#login').hidden = true; $('#boot').hidden = true; $('#app').hidden = false; showView(); render();
  await reload(); if (!S.subbed) { S.subbed = true; S.be.subscribe(soon); }
}

/* ---------------- Boot ---------------- */
(async function boot() {
  applyLang(); setLoginMode();
  let be = null;
  try {
    if (CFG.supabaseUrl && CFG.supabaseAnonKey) be = await SupaBackend();
    else be = LocalBackend();
  } catch (e) { console.error(e); be = LocalBackend(); }
  S.be = be;
  if (be.auth) {
    be.onAuth((ev, s) => { if (s && s.user) enterApp(s.user); else if (ev === 'SIGNED_OUT') { S.biz = []; S.items = []; S.moves = []; S.loaded = false; showLogin(); } });
    let s = null; try { s = await be.session(); } catch (e) {}
    s ? enterApp(s.user) : showLogin();
  } else enterApp(null);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
