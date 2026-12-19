const IMAGES = {
  classic: "images/classic.jpg",
  taro: "images/taro.jpg",
  mango: "images/mango.jpg",
  dragon: "images/dragon.jpg",
  cookies: "images/cookies.jpg",
  matcha: "images/matcha.jpg",
  strawberry: "images/strawberry.jpg",
};


const PRODUCTS = [
  { id:'classic',    name:'Classic Milk Tea',    cat:'MILK TEA',     price:120, desc:'Smooth, creamy, and perfectly balanced.', img:IMAGES.classic },
  { id:'taro',       name:'Taro Milk Tea',       cat:'MILK TEA',     price:130, desc:'Rich taro flavor with a creamy finish.', img:IMAGES.taro },
  { id:'mango',      name:'Mango Passion Fruit', cat:'FRUIT TEA',    price:135, desc:'Tangy passionfruit and mango over milk-capped tea.', img:IMAGES.mango },
  { id:'dragon',     name:'Dragon Fruit Lychee', cat:'FRUIT TEA',    price:140, desc:'Layered dragon fruit, lychee jelly, and fresh fruit tea.', img:IMAGES.dragon },
  { id:'cookies',    name:'Cookies & Cream',     cat:'CREAM SERIES', price:155, desc:'Chocolate cream capped with crushed oreo and a whole cookie.', img:IMAGES.cookies },
  { id:'matcha',     name:'Matcha Cream',        cat:'CREAM SERIES', price:150, desc:'Earthy matcha cream topped with matcha jelly cubes.', img:IMAGES.matcha },
  { id:'strawberry', name:'Strawberry Cream',    cat:'CREAM SERIES', price:150, desc:'Strawberry cream finished with fresh strawberry slices.', img:IMAGES.strawberry },
];

const state = {
  cart: {},        // id -> qty
  favorites: new Set(),
  view: 'home',
  catFilter: 'all',
  searchTerm: '',
  memberJoined: false,
  points: 0,
};

const heartIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-9.5-8.6C.8 8.2 2.3 5 5.6 5c1.9 0 3.3 1 4.4 2.6C11.1 6 12.5 5 14.4 5c3.3 0 4.8 3.2 3.1 6.4C19 15.6 12 20 12 20Z"/></svg>';
const plusIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>';
const checkIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12l5 5L19 7"/></svg>';

function formatPeso(n){ return '₱' + n.toLocaleString(); }

function cartCountTotal(){
  return Object.values(state.cart).reduce((a,b)=>a+b,0);
}
function cartSubtotal(){
  return Object.entries(state.cart).reduce((sum,[id,qty])=>{
    const p = PRODUCTS.find(x=>x.id===id);
    return sum + (p ? p.price*qty : 0);
  },0);
}

function renderCard(p){
  const isFav = state.favorites.has(p.id);
  const inCart = !!state.cart[p.id];
  return `
    <div class="card" data-id="${p.id}">
      <div class="card-media">
        <div class="fav ${isFav?'active':''}" data-fav="${p.id}">${heartIcon}</div>
        <img src="${p.img}" alt="${p.name}">
      </div>
      <div class="cat-tag">${p.cat}</div>
      <h3>${p.name}</h3>
      <p class="desc">${p.desc}</p>
      <div class="card-foot">
        <span class="price">${formatPeso(p.price)}</span>
        <button class="add-circle ${inCart?'in-cart':''}" data-add="${p.id}">${inCart?checkIcon:plusIcon}</button>
      </div>
    </div>`;
}

function matchesSearch(p){
  if(!state.searchTerm) return true;
  return p.name.toLowerCase().includes(state.searchTerm) || p.cat.toLowerCase().includes(state.searchTerm);
}

function renderHome(){
  const list = PRODUCTS.filter(matchesSearch);
  document.getElementById('homeGrid').innerHTML = list.map(renderCard).join('') || `<div class="empty-state"><h3>No drinks found</h3><p>Try a different search term.</p></div>`;
}

function renderMenu(){
  let list = PRODUCTS.filter(matchesSearch);
  if(state.catFilter !== 'all') list = list.filter(p=>p.cat===state.catFilter);
  document.getElementById('menuGrid').innerHTML = list.map(renderCard).join('') || `<div class="empty-state"><h3>No drinks found</h3><p>Try a different search or filter.</p></div>`;
}

function renderFavorites(){
  const list = PRODUCTS.filter(p=>state.favorites.has(p.id));
  const grid = document.getElementById('favGrid');
  const empty = document.getElementById('favEmpty');
  if(list.length===0){
    grid.style.display='none'; empty.style.display='block';
  } else {
    grid.style.display='grid'; empty.style.display='none';
    grid.innerHTML = list.map(renderCard).join('');
  }
  document.getElementById('favBadge').style.display = state.favorites.size>0 ? 'flex':'none';
  document.getElementById('favBadge').textContent = state.favorites.size;
}

function renderOrders(){
  const ids = Object.keys(state.cart);
  const listEl = document.getElementById('ordersList');
  const emptyEl = document.getElementById('ordersEmpty');
  const summaryEl = document.getElementById('orderSummary');
  if(ids.length===0){
    listEl.innerHTML=''; emptyEl.style.display='block'; summaryEl.style.display='none';
  } else {
    emptyEl.style.display='none'; summaryEl.style.display='block';
    listEl.innerHTML = ids.map(id=>{
      const p = PRODUCTS.find(x=>x.id===id);
      const qty = state.cart[id];
      return `
        <div class="order-line" data-id="${id}">
          <img src="${p.img}" alt="${p.name}">
          <div class="info"><h4>${p.name}</h4><span>${formatPeso(p.price)} each</span></div>
          <div class="qty-control">
            <button data-qty-minus="${id}">−</button>
            <span>${qty}</span>
            <button data-qty-plus="${id}">+</button>
          </div>
          <div class="line-price">${formatPeso(p.price*qty)}</div>
          <button class="remove-btn" data-remove="${id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>`;
    }).join('');
    const subtotal = cartSubtotal();
    const delivery = subtotal>0 ? 49 : 0;
    document.getElementById('sumSubtotal').textContent = formatPeso(subtotal);
    document.getElementById('sumDelivery').textContent = formatPeso(delivery);
    document.getElementById('sumTotal').textContent = formatPeso(subtotal+delivery);
  }
  const count = cartCountTotal();
  const cartBadge = document.getElementById('cartBadge');
  cartBadge.style.display = count>0 ? 'flex':'none';
  cartBadge.textContent = count;
  const cartCount = document.getElementById('cartCount');
  cartCount.style.display = count>0 ? 'flex':'none';
  cartCount.textContent = count;
}

function renderDrawer(){
  const ids = Object.keys(state.cart);
  const body = document.getElementById('drawerBody');
  if(ids.length===0){
    body.innerHTML = `<div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h14l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 4Z"/></svg><h3>Cart is empty</h3><p>Add drinks to see them here.</p></div>`;
  } else {
    body.innerHTML = ids.map(id=>{
      const p = PRODUCTS.find(x=>x.id===id);
      const qty = state.cart[id];
      return `
        <div class="order-line" data-id="${id}">
          <img src="${p.img}" alt="${p.name}">
          <div class="info"><h4>${p.name}</h4><span>${formatPeso(p.price)} each</span></div>
          <div class="qty-control">
            <button data-qty-minus="${id}">−</button>
            <span>${qty}</span>
            <button data-qty-plus="${id}">+</button>
          </div>
        </div>`;
    }).join('');
  }
}

function renderRewards(){
  document.getElementById('pointsValue').textContent = state.points + ' pts';
  const sub = document.getElementById('pointsSub');
  sub.textContent = state.points>0 ? `${100-Math.min(state.points,100)} pts to your next free drink.` : 'Order to start earning points.';
  const btn = document.getElementById('joinBtn');
  if(state.memberJoined){
    btn.textContent = 'Member ✓';
    btn.classList.add('joined');
  } else {
    btn.textContent = 'Join now';
    btn.classList.remove('joined');
  }
}

function renderAll(){
  renderHome();
  renderMenu();
  renderFavorites();
  renderOrders();
  renderDrawer();
  renderRewards();
  bindCardEvents();
}

function bindCardEvents(){
  document.querySelectorAll('[data-fav]').forEach(el=>{
    el.addEventListener('click', (e)=>{
      e.stopPropagation();
      const id = el.getAttribute('data-fav');
      if(state.favorites.has(id)) state.favorites.delete(id); else state.favorites.add(id);
      renderAll();
    });
  });
  document.querySelectorAll('[data-add]').forEach(el=>{
    el.addEventListener('click', (e)=>{
      e.stopPropagation();
      const id = el.getAttribute('data-add');
      state.cart[id] = (state.cart[id]||0)+1;
      showToast('Added ' + PRODUCTS.find(p=>p.id===id).name + ' to cart');
      renderAll();
    });
  });
}

function bindOrderEvents(container){
  container.addEventListener('click', (e)=>{
    const plus = e.target.closest('[data-qty-plus]');
    const minus = e.target.closest('[data-qty-minus]');
    const remove = e.target.closest('[data-remove]');
    if(plus){
      const id = plus.getAttribute('data-qty-plus');
      state.cart[id] = (state.cart[id]||0)+1;
      renderAll();
    } else if(minus){
      const id = minus.getAttribute('data-qty-minus');
      state.cart[id] = (state.cart[id]||0)-1;
      if(state.cart[id]<=0) delete state.cart[id];
      renderAll();
    } else if(remove){
      const id = remove.getAttribute('data-remove');
      delete state.cart[id];
      renderAll();
    }
  });
}
bindOrderEvents(document.getElementById('ordersList'));
bindOrderEvents(document.getElementById('drawerBody'));

// View switching
function setView(view){
  state.view = view;
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-'+view).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll(`.nav-item[data-view-link="${view}"]`).forEach(n=>n.classList.add('active'));

  const titles = {
    home:['Good day, Dave! 👋','What are you craving for today?'],
    menu:['Full Menu','Browse every Dave Tea flavor'],
    favorites:['Your Favorites',"Drinks you've saved for next time"],
    orders:['Your Order','Review your cup before checkout'],
    rewards:['Dave Rewards','Earn points on every order'],
    profile:['Profile','Your Dave Tea account details'],
  };
  document.getElementById('pageTitle').textContent = titles[view][0];
  document.getElementById('pageSubtitle').textContent = titles[view][1];
  document.getElementById('searchInput').value = '';
  state.searchTerm = '';
  renderAll();
  closeDrawer();
  window.scrollTo({top:0, behavior:'smooth'});
}

document.querySelectorAll('[data-view-link]').forEach(el=>{
  el.addEventListener('click', ()=> setView(el.getAttribute('data-view-link')));
});

// Category filters
document.getElementById('catFilters').addEventListener('click',(e)=>{
  const btn = e.target.closest('.cat-filter');
  if(!btn) return;
  document.querySelectorAll('.cat-filter').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  state.catFilter = btn.getAttribute('data-cat');
  renderMenu();
  bindCardEvents();
});

// Search
document.getElementById('searchInput').addEventListener('input', (e)=>{
  state.searchTerm = e.target.value.trim().toLowerCase();
  renderHome(); renderMenu();
  bindCardEvents();
});

// Cart drawer
const overlay = document.getElementById('drawerOverlay');
const drawer = document.getElementById('cartDrawer');
function openDrawer(){ overlay.classList.add('show'); drawer.classList.add('show'); }
function closeDrawer(){ overlay.classList.remove('show'); drawer.classList.remove('show'); }
document.getElementById('cartBtn').addEventListener('click', openDrawer);
document.getElementById('drawerClose').addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
document.getElementById('drawerCheckoutBtn').addEventListener('click', ()=>{ closeDrawer(); setView('orders'); });

// Checkout
document.getElementById('checkoutBtn').addEventListener('click', ()=>{
  const subtotal = cartSubtotal();
  if(subtotal<=0) return;
  const earned = Math.floor(subtotal/10);
  state.points += earned;
  state.cart = {};
  showToast(`Order placed! You earned ${earned} pts.`);
  renderAll();
  setTimeout(()=> setView('rewards'), 900);
});

// Rewards join
document.getElementById('joinBtn').addEventListener('click', ()=>{
  if(state.memberJoined) return;
  state.memberJoined = true;
  state.points += 20;
  showToast('Welcome to Dave Rewards! +20 pts bonus.');
  renderRewards();
});

// Profile save
document.getElementById('profileSaveBtn').addEventListener('click', ()=>{
  showToast('Profile updated.');
});

// Toast
let toastTimer;
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> t.classList.remove('show'), 2200);
}

// Theme toggle
const themeToggle = document.getElementById('themeToggle');
const knobIcon = document.getElementById('knobIcon');
const moonPath = '<path d="M17 3a7 7 0 1 0 4 12.6A9 9 0 1 1 17 3Z"/>';
function updateKnobIcon(isDark){
  knobIcon.innerHTML = isDark ? moonPath : '<circle cx="12" cy="12" r="5"/>';
}
themeToggle.addEventListener('click', function(){
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  updateKnobIcon(!isDark);
});

// Initial render
renderAll();
