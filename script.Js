// --- 1. Line Progress Bar ---
window.onscroll = function() { updateProgressBar() };

function updateProgressBar() {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    document.getElementById("myBar").style.width = scrolled + "%";
}

// --- 2. Color Picker & Image Change ---
const productImages = {
    'natural': 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=512&fmt=p-jpg',
    'blue': 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-bluetitanium?wid=512&fmt=p-jpg',
    'black': 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-blacktitanium?wid=512&fmt=p-jpg',
    'white': 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-whitetitanium?wid=512&fmt=p-jpg'
};

function changeColor(colorKey, colorName, element) {
    const img = document.getElementById('main-product-img');
    
    // Плавная смена через прозрачность
    img.style.opacity = 0;
    setTimeout(() => {
        img.src = productImages[colorKey];
        img.style.opacity = 1;
    }, 250);

    // Управление классом active у точек
    document.querySelectorAll('.color-dot').forEach(dot => dot.classList.remove('active'));
    element.classList.add('active');
    
    console.log("Color changed to: " + colorName);
}

// --- 3. Comparison Table Logic ---
function updateRowPrice(selectElement, basePrice) {
    // Получаем добавленную стоимость из value опции
    const storage = selectElement.value;
    let addedPrice = 0;
    
    // Простая логика наценок
    if (storage === "256" && basePrice === 999) addedPrice = 100;
    if (storage === "512") addedPrice = 200;
    if (storage === "1024") addedPrice = 400;

    const finalPrice = basePrice + addedPrice;
    
    // Находим ячейку цены в той же строке
    const row = selectElement.closest('tr');
    const priceCell = row.querySelector('.row-price');
    priceCell.innerText = `$${finalPrice}`;
}

function addToCartFromTable(buttonElement) {
    const row = buttonElement.closest('tr');
    const name = row.cells[0].innerText;
    const storage = row.querySelector('select').value;
    const priceText = row.querySelector('.row-price').innerText;
    const price = parseInt(priceText.replace('$', ''));

    addToCart(`${name} (${storage}GB)`, price);
}

// --- 4. Cart Logic & UI ---
let cart = [];

function addToCart(name, price) {
    cart.push({id: Date.now(), name, price});
    updateCartUI();
    
    // Анимация кнопки
    const cartWidget = document.querySelector('.nav__cart');
    cartWidget.style.transform = 'scale(1.1)';
    setTimeout(() => cartWidget.style.transform = 'scale(1)', 200);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function updateCartUI() {
    // Обновление счетчика
    document.getElementById('cart-count').innerText = cart.length;
    
    const list = document.getElementById('cart-items');
    const totalSpan = document.getElementById('total-price');
    
    list.innerHTML = '';
    
    if (cart.length === 0) {
        list.innerHTML = '<p class="empty-cart-text">Корзина пока пуста...</p>';
        totalSpan.innerText = '0';
        return;
    }
    
    let total = 0;
    cart.forEach((item) => {
        total += item.price;
        list.innerHTML += `
            <div class="cart-item">
                <div>
                    <div>${item.name}</div>
                    <div class="highlight">$${item.price}</div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
    });
    
    totalSpan.innerText = total;
}

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    // Используем флекс для центрирования
    modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
}

function checkout() {
    if(cart.length === 0) return alert("Корзина пуста! Добавьте что-нибудь яркое.");
    alert("Круто! Заказ почти ваш. Перенаправляем на защищенную оплату...");
    cart = [];
    updateCartUI();
    toggleCart();
}

// --- 5. Utilities ---
function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({behavior: 'smooth'});
}

function handleSubscribe(event) {
    event.preventDefault();
    const email = event.target.querySelector('input').value;
    alert(`Спасибо! Промокод отправлен на ${email}. Проверь спам ;-)`);
    event.target.reset();
}

// --- 6. Scroll Animation (Intersection Observer) ---
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15 // Элемент виден на 15%
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            // Опционально: прекратить наблюдение после активации
            // observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
// --- БАЗА ДАННЫХ ДЛЯ ПОИСКА ---
const productsData = [
    { name: "iPhone 15 Pro Ultra", price: 999, id: "hero" },
    { name: "iPhone 15 Pro", price: 899, id: "compare" },
    { name: "FineWoven Case", price: 59, id: "access" },
    { name: "AirPods Pro 2", price: 249, id: "access" },
    { name: "MagSafe Charger", price: 39, id: "access" }
];

// --- ЛОГИКА ПОИСКА ---
function handleSearch() {
    const query = document.getElementById('site-search').value.toLowerCase();
    const resultsContainer = document.getElementById('search-results');
    
    if (query.length < 2) {
        resultsContainer.style.display = 'none';
        return;
    }

    const filtered = productsData.filter(item => item.name.toLowerCase().includes(query));
    
    if (filtered.length > 0) {
        resultsContainer.innerHTML = filtered.map(item => `
            <div class="search-item" onclick="goToProduct('${item.id}')">
                ${item.name} — <span class="highlight">$${item.price}</span>
            </div>
        `).join('');
        resultsContainer.style.display = 'block';
    } else {
        resultsContainer.innerHTML = '<div class="search-item">Ничего не найдено</div>';
        resultsContainer.style.display = 'block';
    }
}

function goToProduct(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    document.getElementById('search-results').style.display = 'none';
    document.getElementById('site-search').value = '';
}

// --- ЛОГИКА ВХОДА (LOGIN) ---
function toggleLogin() {
    const modal = document.getElementById('login-modal');
    modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
}

// Привязываем кнопку "Войти" из шапки
document.querySelector('.btn-login').onclick = toggleLogin;

function handleLogin(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;
    alert(`Добро пожаловать, ${email.split('@')[0]}! Вы успешно вошли.`);
    toggleLogin();
    document.querySelector('.btn-login').innerText = "Профиль";
}

// --- УЛУЧШЕННАЯ КОРЗИНА (Добавление уведомлений) ---
// Переопределим немного функцию addToCart, которую писали раньше
const originalAddToCart = addToCart;
addToCart = function(name, price) {
    originalAddToCart(name, price);
    
    // Создаем маленькое всплывающее уведомление (Toast)
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; bottom: 20px; right: 20px;
        background: var(--accent); color: #000;
        padding: 15px 25px; border-radius: 10px;
        font-weight: bold; z-index: 3000;
        box-shadow: 0 0 15px var(--accent-glow);
        animation: slideInRight 0.5s ease;
    `;
    toast.innerText = `✅ ${name} добавлен!`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 2500);
};

// Закрытие поиска при клике вне его
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
        document.getElementById('search-results').style.display = 'none';
    }
});