// PetJoy - Carrito de Compras & WhatsApp

function openCart() {
    document.getElementById('cart-drawer').classList.remove('translate-x-full');
    renderCart();
}

function closeCart() {
    document.getElementById('cart-drawer').classList.add('translate-x-full');
}

function addToCart(id) {
    const product = state.products.find(p => p.id === id);
    const inCart = state.cart.find(item => item.id === id);

    if (inCart) {
        inCart.qty++;
    } else {
        state.cart.push({ ...product, qty: 1 });
    }

    saveState();
    updateCartCounter();
    showToast(`${product.name} añadido al carrito`);
}

function updateCartCounter() {
    const totalQty = state.cart.reduce((acc, item) => acc + item.qty, 0);
    document.getElementById('cart-count').innerText = totalQty;
}

function renderCart() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    container.innerHTML = '';
    
    if (state.cart.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center py-20 text-gray-400">
                <i class="fa fa-shopping-basket text-5xl mb-4"></i>
                <p>Tu carrito está vacío</p>
            </div>
        `;
        totalEl.innerText = '$0';
        return;
    }

    let total = 0;
    state.cart.forEach((item, index) => {
        total += item.price * item.qty;
        const div = document.createElement('div');
        div.className = "flex gap-4 bg-gray-50 dark:bg-[#fafafa]/5 p-4 rounded-3xl animate-fade mb-4 border dark:border-white/5";
        div.innerHTML = `
            <img src="${item.img}" class="w-16 h-16 object-cover rounded-2xl">
            <div class="flex-1">
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <p class="font-bold text-sm text-gray-800 dark:text-white">${item.name}</p>
                        <p class="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase">${item.brand}</p>
                    </div>
                    <button onclick="removeFromCart(${index})" class="text-red-400 hover:text-red-600"><i class="fa fa-trash-alt"></i></button>
                </div>
                <div class="flex justify-between items-center">
                    <div class="flex items-center gap-3">
                        <button onclick="changeQty(${index}, -1)" class="qty-btn dark:bg-white/10 dark:text-white text-xs font-bold">-</button>
                        <span class="font-bold text-sm dark:text-white">${item.qty}</span>
                        <button onclick="changeQty(${index}, 1)" class="qty-btn dark:bg-white/10 dark:text-white text-xs font-bold">+</button>
                    </div>
                    <p class="font-bold text-primary">$${(item.price * item.qty).toLocaleString('es-AR')}</p>
                </div>
            </div>
        `;
        container.appendChild(div);
    });

    totalEl.innerText = `$${total.toLocaleString('es-AR')}`;
}

function changeQty(index, delta) {
    state.cart[index].qty += delta;
    if (state.cart[index].qty <= 0) {
        state.cart.splice(index, 1);
    }
    saveState();
    renderCart();
    updateCartCounter();
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    saveState();
    renderCart();
    updateCartCounter();
}

function finishPurchase() {
    if (state.cart.length === 0) return showToast("El carrito está vacío", "error");

    const address = prompt("📍 Ingresa tu dirección completa para el envío:", "Av. Libertad 1234, Corrientes");
    if (!address) return;

    let message = "Hola buenas, estaba interesado en:\n\n";
    let total = 0;

    state.cart.forEach(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        message += `• ${item.name} (${item.brand}) x${item.qty} = $${subtotal.toLocaleString('es-AR')}\n`;
    });

    message += `\n*Total: $${total.toLocaleString('es-AR')}*\n\n`;
    message += `Mi dirección es: ${address}\n\n`;
    message += "¡Muchas gracias! 🙌";

    const phone = "5493794123456"; // Número ficticio del dueño
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${phone}?text=${encoded}`;
    
    window.open(url, '_blank');
    
    // Opcional: vaciar carrito tras compra
    state.cart = [];
    saveState();
    updateCartCounter();
    closeCart();
    showToast("Pedido enviado por WhatsApp");
}
