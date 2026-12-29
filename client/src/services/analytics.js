
function gtag(...args) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag(...args);
  }
}

export function trackViewItem(product) {
  gtag('event', 'view_item', {
    currency: 'INR',
    value: product.price,
    items: [
      {
        item_id:   product._id,
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        quantity: 1,
      },
    ],
  });
}

export function trackAddToCart(product, quantity = 1) {
  gtag('event', 'add_to_cart', {
    currency: 'INR',
    value: product.price * quantity,
    items: [
      {
        item_id:   product._id,
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        quantity,
      },
    ],
  });
}

export function trackRemoveFromCart(product, quantity = 1) {
  gtag('event', 'remove_from_cart', {
    currency: 'INR',
    value: product.price * quantity,
    items: [
      {
        item_id:   product._id,
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        quantity,
      },
    ],
  });
}

export function trackViewCart(items, totalValue) {
  gtag('event', 'view_cart', {
    currency: 'INR',
    value: totalValue,
    items: items.map((item) => ({
      item_id:   item._id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  });
}

export function trackBeginCheckout(items, totalValue) {
  gtag('event', 'begin_checkout', {
    currency: 'INR',
    value: totalValue,
    items: items.map((item) => ({
      item_id:   item._id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  });
}

export function trackAddPaymentInfo(paymentMethod) {
  gtag('event', 'add_payment_info', {
    payment_type: paymentMethod,
  });
}

export function trackPurchase(order) {
  gtag('event', 'purchase', {
    transaction_id: order._id,
    currency: 'INR',
    value: order.totalAmount,
    items: (order.orderItems || []).map((item) => ({
      item_id:   item.product || item._id,
      item_name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  });
}

export function trackProductShare(product, platform) {
  gtag('event', 'share', {
    method:       platform,
    content_type: 'product',
    item_id:      product._id,
  });
}

export function trackSearch(searchTerm) {
  gtag('event', 'search', { search_term: searchTerm });
}

export function trackSearchResultClick(searchTerm, productName) {
  gtag('event', 'search_result_click', {
    search_term: searchTerm,
    result_name: productName,
  });
}

export function trackNewsletterSignup() {
  gtag('event', 'newsletter_signup');
}

export function trackWhatsAppClick(source = 'floating_button') {
  gtag('event', 'whatsapp_click', { source });
}

export function trackContactSubmit() {
  gtag('event', 'contact_submit');
}

export function trackLogin(method = 'email') {
  gtag('event', 'login', { method });
}

export function trackRegister(method = 'email') {
  gtag('event', 'sign_up', { method });
}

export function trackBlogView(post) {
  gtag('event', 'blog_view', {
    blog_title: post.title,
    blog_slug:  post.slug,
  });
}

export function trackBlogShare(post, platform) {
  gtag('event', 'share', {
    method:       platform,
    content_type: 'article',
    item_id:      post.slug,
  });
}

export function trackEvent(name, params = {}) {
  gtag('event', name, params);
}
