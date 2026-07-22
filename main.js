/* ==========================================================================
   UNIQUE WATER - MAIN JAVASCRIPT
   Shared utility methods, USD calculations, and page logic
   ========================================================================== */

// Updated Products Catalog (Prices in USD)
const PRODUCTS = {
  'sachet': { name: 'Sachet Water (20/Bag)', price: 3 },
  'bottle': { name: 'Bottle Water (12/Carton)', price: 5 },
  'premium': { name: 'Premium Bottle Water', price: 8 },
  'experience': { name: 'Unique Experience Water', price: 15 }
};

document.addEventListener('DOMContentLoaded', () => {
  setupMobileNav();
  highlightActiveNav();

  if (document.getElementById('orderForm')) {
    initOrderPage();
  } else if (document.getElementById('paymentForm')) {
    initPaymentPage();
  } else if (document.getElementById('dashboardChart')) {
    initDashboardPage();
  }
});

/* Toggle Mobile Navigation */
function setupMobileNav() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
}

/* Set Active Page Styling in Header */
function highlightActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const links = document.querySelectorAll('.nav-link');
  
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* Order Page Logic */
function initOrderPage() {
  let selectedProductKey = 'bottle';

  const productCards = document.querySelectorAll('.product-card');
  const qtyInput = document.getElementById('qtyInput');
  const orderForm = document.getElementById('orderForm');

  productCards.forEach(card => {
    card.addEventListener('click', () => {
      productCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedProductKey = card.dataset.product;
      updateOrderSummary(selectedProductKey, parseInt(qtyInput.value) || 1);
    });
  });

  if (qtyInput) {
    qtyInput.addEventListener('input', (e) => {
      const qty = Math.max(1, parseInt(e.target.value) || 1);
      updateOrderSummary(selectedProductKey, qty);
    });
  }

  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const qty = parseInt(qtyInput.value) || 1;
      const product = PRODUCTS[selectedProductKey];
      const deliveryFee = 2; // $2 fixed USD delivery
      const subtotal = product.price * qty;
      const total = subtotal + deliveryFee;

      const orderData = {
        productKey: selectedProductKey,
        productName: product.name,
        unitPrice: product.price,
        quantity: qty,
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        total: total,
        customerName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value
      };

      sessionStorage.setItem('currentOrder', JSON.stringify(orderData));
      window.location.href = 'payment.html';
    });
  }

  updateOrderSummary(selectedProductKey, 1);
}

function updateOrderSummary(productKey, qty) {
  const product = PRODUCTS[productKey];
  const subtotal = product.price * qty;
  const deliveryFee = 2; // USD Delivery
  const total = subtotal + deliveryFee;

  document.getElementById('sumProduct').textContent = product.name;
  document.getElementById('sumQty').textContent = qty;
  document.getElementById('sumSubtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('sumTotal').textContent = `$${total.toFixed(2)}`;
}

/* Payment Page Logic */
function initPaymentPage() {
  const rawData = sessionStorage.getItem('currentOrder');
  
  if (!rawData) {
    alert('No active order found. Redirecting to order page.');
    window.location.href = 'order.html';
    return;
  }

  const orderData = JSON.parse(rawData);

  document.getElementById('payProductName').textContent = `${orderData.productName} (x${orderData.quantity})`;
  document.getElementById('paySubtotal').textContent = `$${orderData.subtotal.toFixed(2)}`;
  document.getElementById('payDeliveryFee').textContent = `$${orderData.deliveryFee.toFixed(2)}`;
  document.getElementById('payTotal').textContent = `$${orderData.total.toFixed(2)}`;

  const cardNumberInput = document.getElementById('cardNumber');
  const cardExpiryInput = document.getElementById('cardExpiry');

  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      value = value.replace(/(.{4})/g, '$1 ').trim();
      e.target.value = value.substring(0, 19);
    });
  }

  if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      e.target.value = value.substring(0, 5);
    });
  }

  const paymentForm = document.getElementById('paymentForm');
  if (paymentForm) {
    paymentForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const payBtn = paymentForm.querySelector('button[type="submit"]');
      payBtn.disabled = true;
      payBtn.textContent = 'Processing Payment...';

      setTimeout(() => {
        document.getElementById('paymentSection').style.display = 'none';
        document.getElementById('successSection').style.display = 'block';
        sessionStorage.removeItem('currentOrder');
      }, 1500);
    });
  }
}

/* Dashboard Page Logic */
function initDashboardPage() {
  const ctx = document.getElementById('dashboardChart').getContext('2d');

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [{
        label: 'Orders Delivered',
        data: [320, 450, 510, 680],
        backgroundColor: '#0077FF',
        borderRadius: 8,
        hoverBackgroundColor: '#004AAD'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0, 0, 0, 0.05)' }
        },
        x: {
          grid: { display: false }
        }
      }
    }
  });
}
