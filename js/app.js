// PetJoy - Lógica Principal (State & Rendering)

const DEFAULT_STATE = {
    products: [
        { id: 1, name: "Alimento Perro Premium", brand: "Royal Canin", category: "Perros", description: "Nutrición completa para perros adultos de raza mediana.", price: 25000, img: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?q=80&w=600" },
        { id: 2, name: "Rascador Multinivel", brand: "CatLife", category: "Gatos", description: "Rascador de 1.2m con plataformas y cuevas para gatos.", price: 18000, img: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?q=80&w=600" },
        { id: 3, name: "Jaula para Canarios", brand: "BirdJoy", category: "Aves", description: "Jaula amplia con accesorios y comederos incluidos.", price: 8500, img: "https://images.unsplash.com/photo-1606567595384-a094e340e697?q=80&w=600" },
        { id: 4, name: "Decoración Barco Hundido", brand: "AquaDecor", category: "Peces", description: "Adorno de resina no tóxica para acuarios de agua dulce.", price: 4200, img: "https://images.unsplash.com/photo-1544255140-6204097405e3?q=80&w=600" },
        { id: 5, name: "Correa Extensible 5m", brand: "Flexi", category: "Accesorios", description: "Correa retráctil resistente para paseos seguros.", price: 9500, img: "https://images.unsplash.com/photo-1534361960057-19889db9621e?q=80&w=600" }
    ],
    categories: ["Perros", "Gatos", "Aves", "Peces", "Accesorios"],
    brands: ["Royal Canin", "CatLife", "BirdJoy", "AquaDecor", "Flexi", "Purina", "Pedigree"],
    ads: [
        { id: 1, title: "¡Oferta de Inauguración!", url: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExM3h0YnpnbmticW1oZmtidWJ6ZmtidWJ6ZmtidWJ6ZmtidWJ6ZmtpZCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o6Zt481isdm13p7Y4/giphy.gif" }
    ],
    cart: []
};

let state = JSON.parse(localStorage.getItem('petjoy_state')) || DEFAULT_STATE;
let activeCategory = 'Todos';
let logoClicks = 0;
let logoTimer = null;
let isAuthenticated = sessionStorage.getItem('petjoy_auth') === 'true';

// --- THEME LOGIC ---
function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('petjoy_theme', isDark ? 'dark' : 'light');
    updateThemeIcon(isDark);
}

function updateThemeIcon(isDark) {
    const icon = document.getElementById('theme-icon');
    if (icon) {
        icon.className = isDark ? 'fa fa-sun' : 'fa fa-moon';
    }
}

function applyTheme() {
    const savedTheme = localStorage.getItem('petjoy_theme') || 'light';
    const isDark = savedTheme === 'dark';
    if (isDark) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
    updateThemeIcon(isDark);
}

// --- UTILS ---
function saveState() {
    localStorage.setItem('petjoy_state', JSON.stringify(state));
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast-animate flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-white font-medium ${type === 'success' ? 'bg-[#00c1b3]' : 'bg-red-500'}`;
    toast.innerHTML = `<i class="fa ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// --- LOGO SECRET LOGIC ---
function handleLogoClick() {
    logoClicks++;
    if (logoTimer) clearTimeout(logoTimer);
    
    logoTimer = setTimeout(() => {
        logoClicks = 0;
    }, 2000);

    if (logoClicks === 3) {
        if (isAuthenticated) {
            document.getElementById('admin-btn').classList.remove('hidden');
            showToast("🔓 Panel ya desbloqueado");
        } else {
            openLogin();
        }
        logoClicks = 0;
    }
}

// --- LOGIN LOGIC ---
function openLogin() {
    document.getElementById('login-modal').classList.remove('hidden');
    document.getElementById('login-modal').classList.add('flex');
}

function closeLogin() {
    document.getElementById('login-modal').classList.add('hidden');
    document.getElementById('login-modal').classList.remove('flex');
}

function attemptLogin() {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;

    if (user === 'admin' && pass === '123') {
        isAuthenticated = true;
        sessionStorage.setItem('petjoy_auth', 'true');
        document.getElementById('admin-btn').classList.remove('hidden');
        closeLogin();
        showToast("✅ ¡Bienvenido, Administrador!");
    } else {
        showToast("❌ Usuario o contraseña incorrectos", "error");
    }
}

// --- RENDERING ---
function renderCategories() {
    const container = document.getElementById('category-list');
    container.innerHTML = `
        <button onclick="filterByCategory('Todos')" class="category-pill ${activeCategory === 'Todos' ? 'active' : ''}">Todos</button>
    `;
    state.categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.onclick = () => filterByCategory(cat);
        btn.className = `category-pill ${activeCategory === cat ? 'active' : ''}`;
        btn.innerText = cat;
        container.appendChild(btn);
    });
}

function renderAds() {
    const container = document.getElementById('ads-section');
    const grid = document.getElementById('ads-grid');
    grid.innerHTML = '';
    
    if (state.ads.length === 0) {
        container.classList.add('hidden');
        return;
    }
    
    container.classList.remove('hidden');
    state.ads.forEach(ad => {
        const div = document.createElement('div');
        div.className = "bg-[#fafafa] p-4 rounded-3xl shadow-sm border border-gray-100 dark:bg-[#fafafa]/5 animate-fade";
        div.innerHTML = `
            <img src="${ad.url}" class="w-full h-40 object-cover rounded-2xl mb-3" alt="${ad.title}">
            <p class="text-center font-semibold text-gray-700">${ad.title}</p>
        `;
        grid.appendChild(div);
    });
}

function renderProducts(productsToRender = state.products) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    
    const filtered = activeCategory === 'Todos' 
        ? productsToRender 
        : productsToRender.filter(p => p.category === activeCategory);

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-20 text-center text-gray-400">
            <i class="fa fa-box-open text-6xl mb-4 block"></i>
            <p class="text-xl">No encontramos productos en esta categoría.</p>
        </div>`;
        return;
    }

    filtered.forEach(p => {
        const card = document.createElement('div');
        card.className = "product-card animate-fade dark:bg-[#fafafa]/5 dark:border-white/10 shadow-sm";
        card.innerHTML = `
            <div class="product-image-container mb-4">
                <img src="${p.img}" class="product-image" alt="${p.name}">
                <div class="absolute top-3 left-3 bg-[#fafafa] dark:bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-primary">
                    ${p.brand}
                </div>
            </div>
            <div class="px-1">
                <p class="text-[10px] uppercase font-bold text-gray-400 tracking-widest">${p.category}</p>
                <h3 class="font-bold text-gray-800 dark:text-white text-lg mb-1 leading-tight">${p.name}</h3>
                <p class="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-4 h-8">${p.description}</p>
                <div class="flex items-center justify-between">
                    <span class="text-xl font-bold text-black dark:text-white">$${p.price.toLocaleString('es-AR')}</span>
                    <button onclick="addToCart(${p.id})" class="bg-black dark:bg-primary text-white p-3 rounded-2xl hover:bg-primary dark:hover:bg-primary-dark transition-colors">
                        <i class="fa fa-cart-plus"></i>
                    </button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- ACTIONS ---
function filterByCategory(cat) {
    activeCategory = cat;
    renderCategories();
    renderProducts();
}

function searchProducts() {
    const q = document.getElementById('search-input').value.toLowerCase();
    const filtered = state.products.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
    renderProducts(filtered);
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    if (isAuthenticated) {
        document.getElementById('admin-btn').classList.remove('hidden');
    }
    renderAds();
    renderCategories();
    renderProducts();
    updateCartCounter();
});
