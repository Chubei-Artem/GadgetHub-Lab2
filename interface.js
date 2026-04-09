let currentProducts = [...products]; // Поточний список продуктів для фільтрації та сортування
let cart = JSON.parse(localStorage.getItem('cart')) || []; // Кошик з LocalStorage

function applyFilters() {
    const activeType = document.querySelector('.filter-btn.active').dataset.type;
    let filtered = activeType === 'all' 
        ? [...products] 
        : products.filter(p => p.type === activeType);
    const query = document.getElementById('main-search').value.toLowerCase();
    if (query) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(query));
    }

    const min = parseFloat(document.getElementById('min-price').value) || 0;
    const max = parseFloat(document.getElementById('max-price').value) || Infinity;
    filtered = filtered.filter(p => p.price >= min && p.price <= max);

    const sortVal = document.getElementById('sort-select').value;
    if (sortVal === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sortVal === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sortVal === 'name-asc') filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortVal === 'name-desc') filtered.sort((a, b) => b.name.localeCompare(a.name));

    renderProducts(filtered);
}

document.querySelector('.search-box button').onclick = applyFilters;

document.querySelectorAll('.filter-btn').forEach(button => {
    button.onclick = () => {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        applyFilters();
    };
});

document.getElementById('sort-select').onchange = applyFilters;

document.getElementById('apply-price-filter').onclick = applyFilters;

// Rendering products
function renderProducts(productsList) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    grid.innerHTML = '';
    productsList.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="img-container">
                ${product.discount > 0 ? `<div class="discount-badge">-${product.discount}%</div>` : ''}
                <img src="${product.image}" alt="${product.name}">
            </div>
            <h3>${product.name}</h3>
            <p>Ціна: <strong>${product.price} грн</strong></p>
            <button class="toggle-desc-btn">Показати опис</button>
            <div class="product-desc modal-hidden">${product.desc}</div>
            <button class="add-to-cart-btn" data-id="${product.id}">Додати до кошика</button>
        `;
        
        card.querySelector('.toggle-desc-btn').onclick = (event) => {
            const desc = card.querySelector('.product-desc');
            const isHidden = desc.classList.toggle('modal-hidden');
            event.target.textContent = isHidden ? 'Показати опис' : 'Сховати опис';
        };
        grid.appendChild(card);
    });
}

// cart
function updateCartUI() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    const countEl = document.getElementById('cart-count');
    
    if (!container) return;
    container.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.style.cssText = "display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #eee; padding:10px;";
        
        itemDiv.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px;">
                <img src="${item.image}" width="40" height="40" style="object-fit:contain;">
                <span>${item.name}</span>
            </div>
            <span>${item.price} грн 
                <button onclick="removeFromCart(${index})" style="background:none; border:none; color:red; cursor:pointer; font-size:1.2rem;">&times;</button>
            </span>
        `;
        container.appendChild(itemDiv);
    });

    if (totalEl) totalEl.textContent = total;
    if (countEl) countEl.textContent = cart.length;
    
    localStorage.setItem('cart', JSON.stringify(cart));
}

window.removeFromCart = (index) => {
    cart.splice(index, 1);
    updateCartUI();
};

document.addEventListener('click', (event) => {
    const addBtn = event.target.closest('.add-to-cart-btn');
    if (addBtn) {
        const id = parseInt(addBtn.dataset.id);
        const product = products.find(p => p.id === id);
        if (product) {
            cart.push(product);
            updateCartUI();
        }
    }
});

// modals
const authModal = document.getElementById('auth-modal');
const cartModal = document.getElementById('cart-modal');

document.getElementById('auth-btn').onclick = () => authModal.classList.remove('modal-hidden');
document.getElementById('cart-btn').onclick = () => { 
    const cartModal = document.getElementById('cart-modal');
    cartModal.classList.remove('modal-hidden');
    cartModal.style.display = 'flex';
    updateCartUI();
};
document.getElementById('close-auth').onclick = () => authModal.classList.add('modal-hidden');
document.getElementById('close-cart').onclick = () => {
    const cartModal = document.getElementById('cart-modal');
    cartModal.classList.add('modal-hidden');
    cartModal.style.display = 'none';
};
// switch between login and register
document.getElementById('show-register').onclick = () => {
    document.getElementById('login-form').classList.add('modal-hidden');
    document.getElementById('register-form').classList.remove('modal-hidden');
};
document.getElementById('show-login').onclick = () => {
    document.getElementById('register-form').classList.add('modal-hidden');
    document.getElementById('login-form').classList.remove('modal-hidden');
};

window.onclick = (event) => {
    if (event.target.classList.contains('modal-overlay')) {
        authModal.classList.add('modal-hidden');
        cartModal.classList.add('modal-hidden');
    }
};

// carouseel + news
function renderCarousel() {
    const inner = document.getElementById('carousel-inner');
    if (!inner) return;
    inner.innerHTML = hotDeals.map(deal => `
        <div class="carousel-item">
            <img src="${deal.image}" alt="${deal.title}">
            <div class="carousel-caption">${deal.title}</div>
        </div>`).join('');
}

let currentSlide = 0;
document.getElementById('carousel-next').onclick = () => {
    currentSlide = (currentSlide + 1) % hotDeals.length;
    document.getElementById('carousel-inner').style.transform = `translateX(-${currentSlide * 100}%)`;
};
document.getElementById('carousel-prev').onclick = () => {
    currentSlide = (currentSlide - 1 + hotDeals.length) % hotDeals.length;
    document.getElementById('carousel-inner').style.transform = `translateX(-${currentSlide * 100}%)`;
};

// loading + news + subscribe + ad
window.onload = () => {
    renderProducts(products);
    renderCarousel();
    updateCartUI();
    
    // render news
    const newsContainer = document.getElementById('news-container');
    newsContainer.innerHTML = newsData.map((news, index) => `
        <div class="news-item status-${news.status}">
            <small>${news.date}</small>
            <h4>${news.title}</h4>
            <div class="news-content modal-hidden" id="news-text-${index}">
                <p>${news.text}</p>
            </div>
            <button class="toggle-news-btn" onclick="document.getElementById('news-text-${index}').classList.toggle('modal-hidden')">
            Читати далі
            </button>
        </div>`).join('');

    // subscribe modal
    if (!localStorage.getItem('subscribed')) {
        setTimeout(() => {
            document.getElementById('subscribe-window').classList.remove('modal-hidden');
        }, 5000);
    }
    
    // ad modal
    setTimeout(showAd, 10000);
};

function showAd() {
    const ad = document.createElement('div');
    ad.className = 'modal-overlay';
    ad.innerHTML = `
        <div class="modal-content">
            <h3>АКЦІЯ!</h3>
            <p>Тільки сьогодні знижки 20%!</p>
            <p>Закрити через: <strong id="ad-timer">5</strong> сек</p>
            <button id="close-ad" disabled>Закрити</button>
        </div>`;
    document.body.appendChild(ad);
    let timeLeft = 5;
    const interval = setInterval(() => {
        timeLeft--;
        document.getElementById('ad-timer').textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(interval);
            const closeBtn = document.getElementById('close-ad');
            closeBtn.disabled = false;
            closeBtn.onclick = () => ad.remove();
        }
    }, 1000);
}

// scroll to top btn
const scrollTopBtn = document.getElementById('scroll-top');
window.onscroll = () => {
    const btn = document.getElementById('scroll-top');
    if (window.scrollY > (document.documentElement.scrollHeight * 2/3)) { // need more content...
        btn.style.display = 'block';
    } else {
        btn.style.display = 'none'; 
    }
};
scrollTopBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

// subscription modal
document.getElementById('sub-accept').onclick = () => {
    localStorage.setItem('subscribed', 'true');
    document.getElementById('subscribe-window').classList.add('modal-hidden');
};
document.getElementById('sub-decline').onclick = () => {
    document.getElementById('subscribe-window').classList.add('modal-hidden');
};