let products = [];
let wishlist = [];
let basket = [];


async function loadProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        products = await response.json();
        displayProducts();
        document.getElementById('loadingSpinner').style.display = 'none';
    } catch (error) {
        console.error('Məhsullar yüklənərkən xəta baş verdi:', error);
        document.getElementById('loadingSpinner').innerHTML = 
            '<div class="alert alert-danger">Məhsullar yüklənərkən xəta baş verdi</div>';
    }
}

function displayProducts(productsToDisplay = products) {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';

    if (productsToDisplay.length === 0) {
        container.innerHTML = '<div class="col-12 text-center py-5"><h4 class="text-muted">Heç bir məhsul tapılmadı</h4></div>';
        return;
    }

    productsToDisplay.forEach(product => {
        const isInWishlist = wishlist.some(item => item.id === product.id);
        const isInBasket = basket.some(item => item.id === product.id);

        const card = `
            <div class="col">
                <div class="card h-100">
                    <img src="${product.image}" class="card-img-top" alt="${product.title}">
                    <div class="card-body d-flex flex-column">
                        <h6 class="card-title">${product.title.substring(0, 50)}...</h6>
                        <p class="card-text text-muted small">${product.description.substring(0, 80)}...</p>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="badge bg-success">$${product.price}</span>
                                <div class="text-warning">
                                    ${'★'.repeat(Math.round(product.rating.rate))}${'☆'.repeat(5 - Math.round(product.rating.rate))}
                                </div>
                            </div>
                            <div class="d-flex gap-2">
                                <button class="btn btn-sm ${isInWishlist ? 'btn-danger' : 'btn-outline-danger'} flex-fill" 
                                        onclick="toggleWishlist(${product.id})">
                                    <i class="fas fa-heart"></i>
                                </button>
                                <button class="btn btn-sm ${isInBasket ? 'btn-success' : 'btn-outline-success'} flex-fill" 
                                        onclick="toggleBasket(${product.id})">
                                    <i class="fas fa-shopping-cart"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}

function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    const index = wishlist.findIndex(item => item.id === productId);

    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push(product);
    }

    updateCounts();
    displayProducts();
    displayWishlist();
}


function displayWishlist() {
    const container = document.getElementById('wishlistContainer');
    const emptyMessage = document.getElementById('wishlistEmpty');

    if (wishlist.length === 0) {
        emptyMessage.style.display = 'block';
        container.innerHTML = '';
        return;
    }

    emptyMessage.style.display = 'none';
    container.innerHTML = '';

    wishlist.forEach(product => {
        const isInBasket = basket.some(item => item.id === product.id);

        const card = `
            <div class="col">
                <div class="card h-100">
                    <img src="${product.image}" class="card-img-top" alt="${product.title}">
                    <div class="card-body d-flex flex-column">
                        <h6 class="card-title">${product.title.substring(0, 50)}...</h6>
                        <p class="card-text text-muted small">${product.description.substring(0, 80)}...</p>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="badge bg-success">$${product.price}</span>
                            </div>
                            <div class="d-flex gap-2">
                                <button class="btn btn-sm btn-danger flex-fill" 
                                        onclick="toggleWishlist(${product.id})">
                                    <i class="fas fa-trash"></i> Sil
                                </button>
                                <button class="btn btn-sm ${isInBasket ? 'btn-success' : 'btn-outline-success'} flex-fill" 
                                        onclick="toggleBasket(${product.id})">
                                    <i class="fas fa-shopping-cart"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += card;
    });
}


function toggleBasket(productId) {
    const product = products.find(p => p.id === productId);
    const index = basket.findIndex(item => item.id === productId);

    if (index > -1) {
        basket.splice(index, 1);
    } else {
        basket.push({ ...product, quantity: 1 });
    }

    updateCounts();
    displayProducts();
    displayWishlist();
    displayBasket();
}


function displayBasket() {
    const container = document.getElementById('basketItems');
    const emptyMessage = document.getElementById('basketEmpty');
    const summary = document.getElementById('basketSummary');

    if (basket.length === 0) {
        emptyMessage.style.display = 'block';
        container.innerHTML = '';
        summary.style.display = 'none';
        return;
    }

    emptyMessage.style.display = 'none';
    summary.style.display = 'block';
    container.innerHTML = '';

    basket.forEach(product => {
        const item = `
            <div class="card mb-3">
                <div class="row g-0">
                    <div class="col-md-3">
                        <img src="${product.image}" class="img-fluid rounded-start" style="height: 150px; object-fit: cover;" alt="${product.title}">
                    </div>
                    <div class="col-md-9">
                        <div class="card-body">
                            <h5 class="card-title">${product.title}</h5>
                            <p class="card-text text-muted small">${product.description.substring(0, 100)}...</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="btn-group">
                                    <button class="btn btn-sm btn-outline-secondary" onclick="decreaseQuantity(${product.id})">
                                        <i class="fas fa-minus"></i>
                                    </button>
                                    <button class="btn btn-sm btn-outline-secondary" disabled>${product.quantity}</button>
                                    <button class="btn btn-sm btn-outline-secondary" onclick="increaseQuantity(${product.id})">
                                        <i class="fas fa-plus"></i>
                                    </button>
                                </div>
                                <span class="badge bg-success fs-6">$${(product.price * product.quantity).toFixed(2)}</span>
                                <button class="btn btn-sm btn-danger" onclick="removeFromBasket(${product.id})">
                                    <i class="fas fa-trash"></i> Sil
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += item;
    });

    updateBasketSummary();
}


function increaseQuantity(productId) {
    const product = basket.find(item => item.id === productId);
    if (product) {
        product.quantity++;
        displayBasket();
    }
}


function decreaseQuantity(productId) {
    const product = basket.find(item => item.id === productId);
    if (product && product.quantity > 1) {
        product.quantity--;
        displayBasket();
    }
}


function removeFromBasket(productId) {
    basket = basket.filter(item => item.id !== productId);
    updateCounts();
    displayProducts();
    displayWishlist();
    displayBasket();
}


function updateBasketSummary() {
    const itemsCount = basket.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = basket.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    document.getElementById('itemsCount').textContent = itemsCount;
    document.getElementById('totalPrice').textContent = totalPrice.toFixed(2);
}


function updateCounts() {
    document.getElementById('wishlistCount').textContent = wishlist.length;
    document.getElementById('basketCount').textContent = basket.length;
    document.getElementById('wishlistTabCount').textContent = wishlist.length;
    document.getElementById('basketTabCount').textContent = basket.length;
}


function switchTab(tabName) {

    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });


    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });


    document.getElementById(`${tabName}Tab`).style.display = 'block';
    

    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');


    if (tabName === 'wishlist') {
        displayWishlist();
    } else if (tabName === 'basket') {
        displayBasket();
    }
}


function searchProducts(query) {
    const filteredProducts = products.filter(product => 
        product.title.toLowerCase().includes(query) || 
        product.description.toLowerCase().includes(query)
    );

    displayProducts(filteredProducts);
}


document.addEventListener('DOMContentLoaded', () => {
    loadProducts();

 
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = e.currentTarget.getAttribute('data-tab');
            switchTab(tabName);
        });
    });


    document.getElementById('searchForm').addEventListener('submit', function(event) {
        event.preventDefault();
        const query = document.getElementById('searchInput').value.toLowerCase().trim();
        searchProducts(query);
    });


    document.getElementById('searchInput').addEventListener('input', function(event) {
        const query = event.target.value.toLowerCase().trim();
        if (query === '') {
            displayProducts(); 
        } else {
            searchProducts(query);
        }
    });
});