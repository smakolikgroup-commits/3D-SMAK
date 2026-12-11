// Мобільне меню
const burgerBtn = document.getElementById('burger-btn');
const navMenu = document.getElementById('nav-menu');
burgerBtn.addEventListener('click', () => navMenu.classList.toggle('active'));

// Стан кошика
let cart = [];

const cartModal = document.getElementById('cart-modal');
const openCartBtn = document.getElementById('open-cart-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartCountEl = document.getElementById('cart-count');
const cartTotalSumEl = document.getElementById('cart-total-sum');

openCartBtn.addEventListener('click', () => cartModal.classList.add('active'));
closeCartBtn.addEventListener('click', () => cartModal.classList.remove('active'));
cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) cartModal.classList.remove('active');
});

// Оновлення відображення кошика
function renderCart() {
    cartCountEl.textContent = cart.length;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">Кошик порожній. Оберіть виріб з каталогу або розрахуйте друк моделі.</p>';
        cartTotalSumEl.textContent = '0 ₴';
        return;
    }

    let total = 0;
    cartItemsContainer.innerHTML = '';

    cart.forEach((item, index) => {
        total += item.price;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item__info">
                <h4>${item.name}</h4>
                <span>${item.details} • <strong>${item.price} ₴</strong></span>
            </div>
            <button class="remove-item" data-index="${index}" title="Видалити">&times;</button>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    cartTotalSumEl.textContent = `${total.toLocaleString('uk-UA')} ₴`;

    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-index'));
            cart.splice(idx, 1);
            renderCart();
        });
    });
}

// Додавання готових товарів з каталогу
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const name = btn.getAttribute('data-name');
        const price = Number(btn.getAttribute('data-price'));
        const color = card.querySelector('.color-select').value;

        cart.push({ name, price, details: color });
        renderCart();
        
        const originalText = btn.textContent;
        btn.textContent = '✓ Додано';
        setTimeout(() => btn.textContent = originalText, 1000);
    });
});

// Калькулятор індивідуального друку
const filamentSelect = document.getElementById('filament-type');
const weightRange = document.getElementById('weight-range');
const weightDisplay = document.getElementById('weight-display');
const infillSelect = document.getElementById('infill-select');
const customPriceEl = document.getElementById('custom-price');
const addCustomBtn = document.getElementById('add-custom-to-cart');

function calcCustomPrint() {
    const rate = Number(filamentSelect.value);
    const weight = Number(weightRange.value);
    const multiplier = Number(infillSelect.value);

    weightDisplay.textContent = `${weight} г`;
    let price = Math.round(rate * weight * multiplier);
    if (price < 150) price = 150; // Мінімальне замовлення

    customPriceEl.textContent = `${price} ₴`;
    return { weight, price };
}

[filamentSelect, weightRange, infillSelect].forEach(el => {
    el.addEventListener('input', calcCustomPrint);
    el.addEventListener('change', calcCustomPrint);
});

addCustomBtn.addEventListener('click', () => {
    const { weight, price } = calcCustomPrint();
    const materialName = filamentSelect.options[filamentSelect.selectedIndex].text.split('—')[0].trim();
    
    cart.push({
        name: '3D-друк моделі на замовлення',
        price: price,
        details: `${materialName}, вага ~${weight} г`
    });
    renderCart();
    cartModal.classList.add('active');
});

calcCustomPrint();

// Оформлення замовлення
document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (cart.length === 0) {
        alert('Спочатку додайте хоча б один товар у кошик!');
        return;
    }
    alert('Дякуємо! Замовлення в «3D SMAK» прийнято. Менеджер звʼяжеться з вами для підтвердження.');
    cart = [];
    renderCart();
    e.target.reset();
    cartModal.classList.remove('active');
});
