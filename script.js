document.addEventListener('DOMContentLoaded', () => {
    let cart = JSON.parse(localStorage.getItem('pb_cart')) || [];
    const globalOverlay = document.getElementById('modal-overlay');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartItemsList = document.querySelector('.cart-items-list');

    const mapModal = document.getElementById('map-modal');
    const hoursModal = document.getElementById('hours-modal');
    const cookieModal = document.getElementById('cookie-modal');

    function updateCartUI() {
        if (!cartItemsList) return;
        
        cartItemsList.innerHTML = '';
        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItemsList.innerHTML = `
                <div class="text-center py-5">
                    <p class="text-muted">Your beauty bag is empty</p>
                    <a href="shop.html" class="text-decoration-underline" style="color: var(--primary-color);">Go shopping</a>
                </div>`;
        } else {
            cart.forEach((item, index) => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'cart-item';
                itemDiv.innerHTML = `
                    <div class="cart-item-info">
                        <h5>${item.name}</h5>
                        <p class="mb-0 text-muted">€${item.price.toFixed(2)}</p>
                        <div class="quantity-controls mt-2">
                            <button class="qty-btn minus" data-index="${index}">-</button>
                            <span class="fw-bold mx-2">${item.qty}</span>
                            <button class="qty-btn plus" data-index="${index}">+</button>
                        </div>
                    </div>
                    <button class="remove-item-link" data-index="${index}">
                        <i class="far fa-trash-alt"></i> Remove
                    </button>
                `;
                cartItemsList.appendChild(itemDiv);
                total += item.price * item.qty;
                count += item.qty;
            });
        }

        document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
        if (document.querySelector('.cart-total-items')) document.querySelector('.cart-total-items').textContent = `(${count})`;
        if (document.querySelector('.cart-total-price')) document.querySelector('.cart-total-price').textContent = `€${total.toFixed(2)}`;
        
        localStorage.setItem('pb_cart', JSON.stringify(cart));
    }

    document.addEventListener('click', (e) => {
        
        if (e.target.classList.contains('add-to-cart-btn')) {
            const card = e.target.closest('.product-card') || e.target.closest('.carousel-card-custom');
            if (card) {
                const name = card.querySelector('h4').textContent;
                const priceText = (card.querySelector('.sale-price') || card.querySelector('.price')).textContent;
                const price = parseFloat(priceText.replace('€', '').trim());

                const existingItem = cart.find(item => item.name === name);
                if (existingItem) {
                    existingItem.qty++;
                } else {
                    cart.push({ name, price, qty: 1 });
                }

                updateCartUI();
                cartSidebar.classList.add('active');
                globalOverlay.classList.add('active');
            }
        }

        if (e.target.classList.contains('qty-btn')) {
            const index = e.target.dataset.index;
            if (e.target.classList.contains('plus')) {
                cart[index].qty++;
            } else if (e.target.classList.contains('minus') && cart[index].qty > 1) {
                cart[index].qty--;
            }
            updateCartUI();
        }

        if (e.target.classList.contains('remove-item-link') || e.target.closest('.remove-item-link')) {
            const target = e.target.classList.contains('remove-item-link') ? e.target : e.target.closest('.remove-item-link');
            const index = target.dataset.index;
            cart.splice(index, 1);
            updateCartUI();
        }

        if (e.target === globalOverlay || e.target.closest('.close-modal-trigger') || e.target.classList.contains('close-sidebar')) {
            [cartSidebar, mapModal, hoursModal, cookieModal].forEach(el => el?.classList.remove('active'));
            globalOverlay.classList.remove('active');
            
            if (navMenu?.classList.contains('active')) {
                navMenu.classList.remove('active');
                menuToggle.querySelector('i').classList.replace('fa-times', 'fa-bars');
            }
        }

        const filterLink = e.target.closest('[data-filter]');
        if (filterLink && window.location.pathname.includes('shop.html')) {
            e.preventDefault();
            const filterValue = filterLink.getAttribute('data-filter');
            applyFilter(filterValue);
            history.pushState(null, '', `shop.html?category=${filterValue}`);
            navMenu.classList.remove('active');
        }
    });

    document.getElementById('open-map')?.addEventListener('click', (e) => {
        e.preventDefault();
        mapModal.classList.add('active');
        globalOverlay.classList.add('active');
    });

    document.getElementById('open-hours')?.addEventListener('click', (e) => {
        e.preventDefault();
        hoursModal.classList.add('active');
        globalOverlay.classList.add('active');
    });

    document.getElementById('open-cookies')?.addEventListener('click', (e) => {
        e.preventDefault();
        cookieModal.classList.add('active');
        globalOverlay.classList.add('active');
    });

    document.querySelector('.cart-icon')?.addEventListener('click', () => {
        cartSidebar.classList.add('active');
        globalOverlay.classList.add('active');
    });

    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.desktop-nav');
    if (menuToggle && navMenu) {
        menuToggle.onclick = () => {
            navMenu.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.classList.replace('fa-bars', 'fa-times');
            } else {
                icon.classList.replace('fa-times', 'fa-bars');
            }
        };
    }

    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.onsubmit = (e) => {
            e.preventDefault();
            newsletterForm.style.display = 'none';
            document.getElementById('subscription-message').style.display = 'block';
        };
    }

    document.getElementById('save-cookies')?.addEventListener('click', () => {
        cookieModal.classList.remove('active');
        globalOverlay.classList.remove('active');
    });

const cookieAccepted = localStorage.getItem('pb_cookies_accepted');
if (!cookieAccepted && cookieModal) {

    setTimeout(() => {
        cookieModal.classList.add('active');
        globalOverlay.classList.add('active');
    }, 2000);
}

document.getElementById('save-cookies')?.addEventListener('click', () => {
    localStorage.setItem('pb_cookies_accepted', 'true');
    
    cookieModal.classList.remove('active');
    globalOverlay.classList.remove('active');
    
    console.log("Cookie preferences saved successfully.");
});

    updateCartUI();

    if (window.location.pathname.includes('shop.html')) {
        const params = new URLSearchParams(window.location.search);
        const category = params.get('category') || 'all';
        applyFilter(category);
    }
});

function applyFilter(filter) {
    const productColumns = document.querySelectorAll('#product-list .row > div, .product-grid > div');
    if (productColumns.length === 0) return;

    productColumns.forEach(column => {
        const category = column.dataset.category;
        const isSale = column.dataset.sale === 'true';
        
        if (filter === 'all') {
            column.style.setProperty('display', 'block', 'important');
        } else if (filter === 'sales') {
            column.style.setProperty('display', isSale ? 'block' : 'none', 'important');
        } else {
            column.style.setProperty('display', (category === filter) ? 'block' : 'none', 'important');
        }
    });
}