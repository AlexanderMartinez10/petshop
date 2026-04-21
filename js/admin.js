// PetJoy - Panel de Administración

let adminActiveTab = 'products';

// --- UI CONTROLS ---
function openAdmin() {
    document.getElementById('admin-modal').classList.remove('hidden');
    document.getElementById('admin-modal').classList.add('flex');
    renderAdminTab();
}

function closeAdmin() {
    document.getElementById('admin-modal').classList.add('hidden');
    document.getElementById('admin-modal').classList.remove('flex');
}

function switchAdminTab(tab) {
    adminActiveTab = tab;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');
    renderAdminTab();
}

// --- RENDER TAB CONTENT ---
function renderAdminTab() {
    const content = document.getElementById('admin-tab-content');
    content.innerHTML = '';

    switch(adminActiveTab) {
        case 'products':
            renderProductsManager(content);
            break;
        case 'categories':
            renderSimpleManager(content, 'categories', 'Nueva Categoría');
            break;
        case 'brands':
            renderSimpleManager(content, 'brands', 'Nueva Marca');
            break;
        case 'ads':
            renderAdsManager(content);
            break;
    }
}

// --- PRODUCTS MANAGER ---
function renderProductsManager(container) {
    container.innerHTML = `
        <div class="space-y-6">
            <div class="bg-gray-50 p-6 rounded-3xl border border-dashed border-gray-300">
                <h4 class="font-bold mb-4">Añadir Nuevo Producto</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input id="p-name" placeholder="Nombre del producto" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-white/5 dark:border-white/10 dark:text-white">
                    <input id="p-price" type="number" placeholder="Precio ($)" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-white/5 dark:border-white/10 dark:text-white">
                    <select id="p-cat" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-white/5 dark:border-white/10 dark:text-white">${state.categories.map(c => `<option>${c}</option>`).join('')}</select>
                    <select id="p-brand" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-white/5 dark:border-white/10 dark:text-white">${state.brands.map(b => `<option>${b}</option>`).join('')}</select>
                    <input id="p-img" placeholder="URL Imagen" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-[#fafafa]/5 dark:border-white/10 dark:text-white col-span-2">
                    <textarea id="p-desc" placeholder="Descripción corta" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-[#fafafa]/5 dark:border-white/10 dark:text-white col-span-2"></textarea>
                </div>
                <button onclick="adminAddProduct()" class="mt-4 w-full bg-primary text-white font-bold py-3 rounded-2xl hover:bg-primary-dark transition-all">Guardar Producto</button>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="text-xs uppercase text-gray-400 font-bold border-b">
                        <tr><th class="py-3">Img</th><th class="py-3">Nombre</th><th class="py-3 text-right">Acciones</th></tr>
                    </thead>
                    <tbody>
                        ${state.products.map((p, i) => `
                            <tr class="border-b dark:border-white/5">
                                <td class="py-3"><img src="${p.img}" class="w-10 h-10 rounded-full object-cover"></td>
                                <td class="py-3">
                                    <p class="font-bold text-sm dark:text-white">${p.name}</p>
                                    <p class="text-[10px] text-gray-500 uppercase">${p.category}</p>
                                </td>
                                <td class="py-3 text-right">
                                    <button onclick="adminDeleteProduct(${p.id})" class="text-red-400 hover:text-red-600"><i class="fa fa-trash"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function adminAddProduct() {
    const name = document.getElementById('p-name').value;
    const price = parseFloat(document.getElementById('p-price').value);
    const cat = document.getElementById('p-cat').value;
    const brand = document.getElementById('p-brand').value;
    const img = document.getElementById('p-img').value;
    const desc = document.getElementById('p-desc').value;

    if (!name || isNaN(price) || !img) return showToast("Por favor completa los campos obligatorios", "error");

    const newP = { id: Date.now(), name, price, category: cat, brand, img, description: desc };
    state.products.unshift(newP);
    saveState();
    renderAdminTab();
    renderProducts();
    showToast("Producto añadido correctamente");
}

function adminDeleteProduct(id) {
    if (!confirm("¿Seguro que quieres borrar este producto?")) return;
    state.products = state.products.filter(p => p.id !== id);
    saveState();
    renderAdminTab();
    renderProducts();
    showToast("Producto eliminado");
}

// --- CATEGORIES & BRANDS MANAGER ---
function renderSimpleManager(container, type, placeholder) {
    const list = state[type];
    container.innerHTML = `
        <div class="space-y-6">
            <div class="flex gap-2">
                <input id="new-item" placeholder="${placeholder}" class="flex-1 p-3 rounded-2xl border bg-gray-50 dark:bg-white/5 dark:border-white/10 dark:text-white">
                <button onclick="adminAddSimple('${type}')" class="bg-primary text-white font-bold px-8 rounded-2xl">Añadir</button>
            </div>
            <div class="flex flex-wrap gap-2">
                ${list.map((item, i) => `
                    <div class="bg-[#fafafa] dark:bg-white/5 border dark:border-white/10 rounded-full px-4 py-2 flex items-center gap-3 text-sm font-medium dark:text-white">
                        ${item}
                        <button onclick="adminDeleteSimple('${type}', ${i})" class="ml-2 text-red-400">✕</button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function adminAddSimple(type) {
    const val = document.getElementById('new-item').value.trim();
    if (!val) return;
    state[type].push(val);
    saveState();
    renderAdminTab();
    if (type === 'categories') renderCategories();
    showToast("Añadido correctamente");
}

function adminDeleteSimple(type, index) {
    state[type].splice(index, 1);
    saveState();
    renderAdminTab();
    if (type === 'categories') renderCategories();
    showToast("Eliminado");
}

// --- ADS MANAGER ---
function renderAdsManager(container) {
    container.innerHTML = `
        <div class="space-y-6">
            <div class="bg-gray-50 dark:bg-white/5 p-6 rounded-3xl border border-dashed border-gray-300 dark:border-white/10">
                <h4 class="font-bold mb-4 dark:text-white">Nuevo Anuncio (GIF)</h4>
                <div class="grid grid-cols-1 gap-4">
                    <input id="ad-title" placeholder="Título corto" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-white/5 dark:border-white/10 dark:text-white">
                    <input id="ad-url" placeholder="URL del GIF (Giphy, etc)" class="p-3 rounded-2xl border bg-[#fafafa] dark:bg-white/5 dark:border-white/10 dark:text-white">
                </div>
                <button onclick="adminAddAd()" class="mt-4 w-full bg-primary text-white font-bold py-3 rounded-2xl">Añadir Anuncio</button>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                ${state.ads.map((ad, i) => `
                    <div class="bg-[#fafafa] dark:bg-white/5 border dark:border-white/10 rounded-3xl p-3 relative group">
                        <img src="${ad.url}" class="w-full h-24 object-cover rounded-2xl mb-2">
                        <p class="text-xs font-bold truncate dark:text-white">${ad.title}</p>
                        <button onclick="adminDeleteAd(${i})" class="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            ✕
                        </button>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function adminAddAd() {
    const title = document.getElementById('ad-title').value;
    const url = document.getElementById('ad-url').value;
    if (!title || !url) return showToast("Faltan datos para el anuncio", "error");
    state.ads.push({ id: Date.now(), title, url });
    saveState();
    renderAdminTab();
    renderAds();
    showToast("Anuncio creado");
}

function adminDeleteAd(index) {
    state.ads.splice(index, 1);
    saveState();
    renderAdminTab();
    renderAds();
    showToast("Anuncio eliminado");
}
