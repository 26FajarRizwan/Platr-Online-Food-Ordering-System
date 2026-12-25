/* ==========================================================================
   Platr - shared behaviour
   1. Helpers         5. Accounts          9. Page: menu         13. Page: dashboard
   2. Storage         6. Orders           10. Page: cart         14. Page: support
   3. Toasts          7. Form validation  11. Page: tracking     15. Chatbot
   4. Cart            8. Page: home       12. Pages: login,      16. Start
                                              register
   There is no server. Everything is kept in this browser's localStorage.
   ========================================================================== */

(function ($) {
  'use strict';

  var DATA = window.PLATR;
  var SET = DATA.settings;

  var KEYS = {
    cart: 'platr.cart',
    promo: 'platr.promo',
    orders: 'platr.orders',
    users: 'platr.users',
    session: 'platr.session',
    remembered: 'platr.rememberedEmail',
    tickets: 'platr.tickets',
    chat: 'platr.chat',
    flash: 'platr.flash'
  };

  /* Same fork-and-spoon mark as in the page header */
  var LOGO_MARK = '<svg class="brand-mark" viewBox="3.5 2 21 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M4.5 2a1 1 0 0 1 1 1v6.5H7V3a1 1 0 0 1 2 0v6.5h1.5V3a1 1 0 0 1 2 0v8a4.5 4.5 0 0 1-3.1 4.28v9.32a1.4 1.4 0 0 1-2.8 0v-9.32A4.5 4.5 0 0 1 3.5 11V3a1 1 0 0 1 1-1z"/>' +
    '<path d="M20 2c2.6 0 4.5 2.8 4.5 6.2 0 3-1.3 5.2-3.1 6v10.4a1.4 1.4 0 0 1-2.8 0V14.2c-1.8-.8-3.1-3-3.1-6C15.5 4.8 17.4 2 20 2z"/></svg>';

  var DEMO = { name: 'Sana Malik', email: 'demo@platr.pk', phone: '03000000104', password: 'Platr123' };

  /* 1. Helpers ------------------------------------------------------------- */

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rupees(amount) {
    return 'Rs. ' + Math.round(amount).toLocaleString('en-US');
  }

  function clock(ms) {
    return new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function shortDate(ms) {
    return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function plural(count, word) {
    return count + ' ' + word + (count === 1 ? '' : 's');
  }

  function param(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
  }

  function findBy(list, id) {
    return list.find(function (entry) { return entry.id === id; }) || null;
  }

  function photoUrl(id, width, height) {
    return 'https://images.unsplash.com/photo-' + id +
      '?auto=format&fit=crop&w=' + width + '&h=' + height + '&q=60';
  }

  /* Photo with a built-in fallback: if it cannot load, the label is shown. */
  function photo(options) {
    var w = options.width || 640;
    var h = options.height || 427;
    return '<span class="photo" data-label="' + esc(options.label) + '">' +
      '<img src="' + photoUrl(options.id, w, h) + '" alt="' + esc(options.alt) + '"' +
      ' width="' + w + '" height="' + h + '" loading="lazy"' +
      ' onerror="this.parentNode.classList.add(\'is-missing\')"></span>';
  }

  function statusLabel(status) {
    return '<span class="status" data-status="' + esc(status) + '">' + esc(status) + '</span>';
  }

  /* 2. Storage ------------------------------------------------------------- */

  /* Falls back to memory when the browser blocks storage (private windows). */
  function makeStore(kind) {
    var memory = {};
    return {
      get: function (key, fallback) {
        try {
          var raw = window[kind].getItem(key);
          return raw === null ? (key in memory ? memory[key] : fallback) : JSON.parse(raw);
        } catch (error) {
          return key in memory ? memory[key] : fallback;
        }
      },
      set: function (key, value) {
        try {
          window[kind].setItem(key, JSON.stringify(value));
        } catch (error) {
          memory[key] = value;
        }
      },
      remove: function (key) {
        delete memory[key];
        try { window[kind].removeItem(key); } catch (error) { /* storage blocked */ }
      }
    };
  }

  var local = makeStore('localStorage');
  var session = makeStore('sessionStorage');

  /* 3. Toasts -------------------------------------------------------------- */

  /* options: { linkText, href } for a link, or { linkText, onAction } for a button */
  function toast(message, options) {
    var opts = options || {};
    var $area = $('.toast-area');
    if (!$area.length) {
      $area = $('<div class="toast-area" role="status" aria-live="polite"></div>').appendTo('body');
    }
    $area.empty();

    var action = '';
    if (opts.href) {
      action = '<a href="' + esc(opts.href) + '">' + esc(opts.linkText) + '</a>';
    } else if (opts.onAction) {
      action = '<a href="#" role="button" class="js-toast-action">' + esc(opts.linkText) + '</a>';
    }

    var $toast = $(
      '<div class="toast">' +
        '<div class="toast-row">' +
          '<span class="toast-text">' + esc(message) + '</span>' + action +
          '<button type="button" class="btn-icon" data-bs-dismiss="toast" aria-label="Dismiss message">' +
            '<i class="bi bi-x-lg" aria-hidden="true"></i></button>' +
        '</div>' +
      '</div>'
    ).appendTo($area);

    $toast.find('.js-toast-action').on('click', function (event) {
      event.preventDefault();
      window.bootstrap.Toast.getOrCreateInstance($toast[0]).hide();
      opts.onAction();
    });

    new window.bootstrap.Toast($toast[0], { delay: opts.onAction ? 7000 : 4500 }).show();
  }

  /* A message that should appear after the next page has loaded */
  function flash(message) { session.set(KEYS.flash, message); }

  function showFlash() {
    var message = session.get(KEYS.flash, null);
    if (message) {
      session.remove(KEYS.flash);
      toast(message);
    }
  }

  /* 4. Cart ---------------------------------------------------------------- */

  function getCart() {
    return (local.get(KEYS.cart, []) || []).filter(function (line) {
      return findBy(DATA.menu, line.id) && line.qty > 0;
    });
  }

  function saveCart(cart) {
    local.set(KEYS.cart, cart);
    if (!cart.length) { local.remove(KEYS.promo); }
    renderCartCount();
    $(document).trigger('platr:cart');
  }

  function qtyInCart(id) {
    var line = getCart().find(function (entry) { return entry.id === id; });
    return line ? line.qty : 0;
  }

  function setQty(id, qty) {
    var cart = getCart();
    var line = cart.find(function (entry) { return entry.id === id; });
    var next = Math.max(0, Math.min(SET.maxQty, qty));
    if (line) {
      line.qty = next;
    } else if (next > 0) {
      cart.push({ id: id, qty: next });
    }
    saveCart(cart.filter(function (entry) { return entry.qty > 0; }));
  }

  function cartCount() {
    return getCart().reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function calcTotals(cart, promoCode) {
    var subtotal = cart.reduce(function (sum, line) {
      return sum + findBy(DATA.menu, line.id).price * line.qty;
    }, 0);
    var promo = SET.promoCodes[promoCode];
    var discount = promo ? Math.round(subtotal * promo.rate) : 0;
    var delivery = subtotal ? SET.deliveryFee : 0;
    var tax = Math.round((subtotal - discount) * SET.taxRate);
    return {
      subtotal: subtotal,
      discount: discount,
      promo: promo ? promoCode : null,
      delivery: delivery,
      tax: tax,
      total: subtotal - discount + delivery + tax
    };
  }

  function totalsRows(totals) {
    var rows = '<div><dt>Subtotal</dt><dd>' + rupees(totals.subtotal) + '</dd></div>';
    if (totals.discount) {
      rows += '<div><dt>Promo ' + esc(totals.promo) + '</dt><dd>− ' + rupees(totals.discount) + '</dd></div>';
    }
    rows += '<div><dt>Delivery fee</dt><dd>' + rupees(totals.delivery) + '</dd></div>' +
      '<div><dt>Tax (' + Math.round(SET.taxRate * 100) + '%)</dt><dd>' + rupees(totals.tax) + '</dd></div>' +
      '<div class="grand"><dt>Total</dt><dd>' + rupees(totals.total) + '</dd></div>';
    return rows;
  }

  function renderCartCount() {
    var count = cartCount();
    $('.js-cart-count').text(count).prop('hidden', count === 0);
    $('.js-cart-link').attr('aria-label', count ? 'Cart, ' + plural(count, 'item') : 'Cart, empty');
  }

  /* 5. Accounts ------------------------------------------------------------ */

  /* Scrambles the password so it is not stored as plain text. This is NOT real
     security: a live site would send it to a server and hash it there. */
  function scramble(text) {
    var hash = 5381;
    for (var i = 0; i < text.length; i += 1) {
      hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
    }
    return hash.toString(36);
  }

  function getUsers() { return local.get(KEYS.users, []); }

  function findUser(email) {
    var wanted = String(email).trim().toLowerCase();
    return getUsers().find(function (user) { return user.email === wanted; }) || null;
  }

  function saveUser(user) {
    var users = getUsers().filter(function (entry) { return entry.email !== user.email; });
    users.push(user);
    local.set(KEYS.users, users);
  }

  function currentUser() {
    var email = local.get(KEYS.session, null) || session.get(KEYS.session, null);
    return email ? findUser(email) : null;
  }

  /* "Remember me" keeps the login after the browser closes. */
  function logIn(user, remember) {
    local.remove(KEYS.session);
    session.remove(KEYS.session);
    (remember ? local : session).set(KEYS.session, user.email);

    /* Orders placed as a guest in this browser move to the account. */
    saveOrders(getOrders().map(function (order) {
      if (!order.owner) { order.owner = user.email; }
      return order;
    }));
  }

  function logOut() {
    local.remove(KEYS.session);
    session.remove(KEYS.session);
    session.remove(KEYS.chat);
  }

  function renderAccountLinks() {
    var user = currentUser();
    $('.js-guest').prop('hidden', !!user);
    $('.js-user').prop('hidden', !user);
  }

  /* 6. Orders -------------------------------------------------------------- */

  function getOrders() { return local.get(KEYS.orders, []); }

  function saveOrders(orders) { local.set(KEYS.orders, orders); }

  function updateOrder(id, change) {
    saveOrders(getOrders().map(function (order) {
      if (order.id === id) { change(order); }
      return order;
    }));
    $(document).trigger('platr:orders');
  }

  function stageIndex(order) {
    var now = Date.now();
    var index = 0;
    order.stages.forEach(function (time, i) { if (time <= now) { index = i; } });
    return index;
  }

  function orderStatus(order) {
    return order.cancelledAt ? 'Cancelled' : DATA.stages[stageIndex(order)];
  }

  function isActive(order) {
    var status = orderStatus(order);
    return status !== 'Cancelled' && status !== 'Delivered';
  }

  function minutesLeft(order) {
    return Math.max(1, Math.ceil((order.stages[3] - Date.now()) / 60000));
  }

  function nextOrderId() {
    var year = new Date().getFullYear();
    var highest = getOrders().reduce(function (max, order) {
      var match = /^PLT-(\d{4})-(\d+)$/.exec(order.id);
      return match && Number(match[1]) === year ? Math.max(max, Number(match[2])) : max;
    }, 100);
    return 'PLT-' + year + '-' + (highest + 1);
  }

  /* Accepts "#PLT-2026-104", "plt 2026 104" or just "104". */
  function findOrder(input) {
    var text = String(input).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!text) { return null; }
    var orders = getOrders().slice().sort(newestFirst);
    return orders.find(function (order) {
      var id = order.id.replace(/-/g, '');
      return id === text || (/^\d{3,5}$/.test(text) && order.id.split('-')[2] === text);
    }) || null;
  }

  function newestFirst(a, b) { return b.placedAt - a.placedAt; }

  /* Orders that belong to whoever is using the site right now */
  function myOrders() {
    var user = currentUser();
    return getOrders().filter(function (order) {
      return user ? order.owner === user.email : !order.owner;
    }).sort(newestFirst);
  }

  function itemSummary(order) {
    return order.items.map(function (item) { return item.qty + ' × ' + item.name; }).join(', ');
  }

  function buildItems(cart) {
    return cart.map(function (line) {
      var dish = findBy(DATA.menu, line.id);
      return {
        id: dish.id,
        name: dish.name,
        price: dish.price,
        qty: line.qty,
        kitchen: findBy(DATA.restaurants, dish.restaurant).name
      };
    });
  }

  function placeOrder(details) {
    var cart = getCart();
    var now = Date.now();
    var user = currentUser();
    var orders = getOrders();
    var order = {
      id: nextOrderId(),
      placedAt: now,
      stages: SET.stageSeconds.map(function (seconds) { return now + seconds * 1000; }),
      cancelledAt: null,
      items: buildItems(cart),
      totals: calcTotals(cart, local.get(KEYS.promo, null)),
      customer: details.customer,
      payment: details.payment,
      rider: orders.length % DATA.riders.length,
      owner: user ? user.email : null
    };
    orders.push(order);
    saveOrders(orders);
    saveCart([]);
    $(document).trigger('platr:orders');
    return order;
  }

  function canCancel(order) { return orderStatus(order) === 'Order Placed'; }

  function cancelOrder(id) {
    updateOrder(id, function (order) {
      if (canCancel(order)) { order.cancelledAt = Date.now(); }
    });
  }

  /* Demo control: start the next stage now and pull later stages forward. */
  function skipStage(id) {
    updateOrder(id, function (order) {
      var next = stageIndex(order) + 1;
      if (order.cancelledAt || next > 3) { return; }
      var shift = order.stages[next] - Date.now();
      for (var i = next; i < order.stages.length; i += 1) { order.stages[i] -= shift; }
    });
  }

  function reorder(id) {
    var order = findOrder(id);
    if (!order) { return; }
    var cart = getCart();
    order.items.forEach(function (item) {
      var line = cart.find(function (entry) { return entry.id === item.id; });
      if (line) {
        line.qty = Math.min(SET.maxQty, line.qty + item.qty);
      } else {
        cart.push({ id: item.id, qty: item.qty });
      }
    });
    saveCart(cart);
    flash('Items from #' + order.id + ' are in your cart.');
    window.location.href = 'cart.html';
  }

  /* First visit: create the demo account with a short order history. */
  function seedDemoData() {
    if (local.get(KEYS.users, null)) { return; }

    saveUser({
      name: DEMO.name,
      email: DEMO.email,
      phone: DEMO.phone,
      password: scramble(DEMO.password),
      addresses: [
        { area: 'DHA Phase 6', address: 'House 41, Street 9, Block C' },
        { area: 'Johar Town', address: 'Flat 12, Al-Noor Apartments, G1 Market' }
      ]
    });

    var day = 24 * 60 * 60 * 1000;
    var minute = 60 * 1000;
    var year = new Date().getFullYear();
    var past = [
      { daysAgo: 12, cart: [{ id: 'chicken-biryani', qty: 2 }, { id: 'gulab-jamun', qty: 1 }], promo: null, cancelled: false },
      { daysAgo: 6, cart: [{ id: 'margherita-pizza', qty: 1 }, { id: 'loaded-fries', qty: 1 }], promo: null, cancelled: true },
      { daysAgo: 2, cart: [{ id: 'zinger-burger', qty: 2 }, { id: 'mint-margarita', qty: 2 }], promo: 'PLATR10', cancelled: false }
    ];

    saveOrders(past.map(function (entry, index) {
      var evening = new Date(Date.now() - entry.daysAgo * day);
      evening.setHours(20, 10 + index * 7, 0, 0);
      var placed = evening.getTime();
      return {
        id: 'PLT-' + year + '-' + (101 + index),
        placedAt: placed,
        stages: [placed, placed + 6 * minute, placed + 24 * minute, placed + 38 * minute],
        cancelledAt: entry.cancelled ? placed + 3 * minute : null,
        items: buildItems(entry.cart),
        totals: calcTotals(entry.cart, entry.promo),
        customer: { name: DEMO.name, phone: DEMO.phone, area: 'DHA Phase 6', address: 'House 41, Street 9, Block C', notes: '' },
        payment: 'Cash on delivery',
        rider: index,
        owner: DEMO.email
      };
    }));
  }

  /* 7. Form validation ----------------------------------------------------- */

  var test = {
    required: function (value) { return value.trim() !== ''; },
    email: function (value) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()); },
    phone: function (value) { return /^03\d{9}$/.test(cleanPhone(value)); },
    name: function (value) { return /^[\p{L}][\p{L}\p{M} .'-]{2,}$/u.test(value.trim()); }
  };

  function cleanPhone(value) { return value.replace(/[\s-]/g, ''); }

  function setFieldError($input, message) {
    var id = $input.attr('id');
    var $field = $input.closest('.field');
    var hintId = $field.find('.field-hint').attr('id');
    $field.toggleClass('has-error', !!message);
    $field.find('.field-error').text(message || '');
    $input.toggleClass('is-invalid', !!message);
    if (message) {
      $input.attr({ 'aria-invalid': 'true', 'aria-describedby': id + '-error' });
    } else {
      $input.removeAttr('aria-invalid');
      if (hintId) { $input.attr('aria-describedby', hintId); } else { $input.removeAttr('aria-describedby'); }
    }
  }

  /* A field loses focus when the mouse is pressed, before the click is complete.
     Showing an error at that moment moves the button away and the click is lost,
     so work that changes the layout waits until the mouse is released. */
  var mouseIsDown = false;
  var afterRelease = [];

  document.addEventListener('mousedown', function () { mouseIsDown = true; }, true);
  ['mouseup', 'dragend'].forEach(function (name) {
    document.addEventListener(name, function () {
      mouseIsDown = false;
      // The timeout lets the click event run first.
      setTimeout(function () {
        afterRelease.splice(0).forEach(function (task) { task(); });
      }, 0);
    }, true);
  });

  function whenMouseReleased(task) {
    if (mouseIsDown) { afterRelease.push(task); } else { task(); }
  }

  /* rules: { inputId: [[testFunction, message], ...] }
     Fields are checked on submit and when the user leaves a filled field.
     Once a field shows an error it re-checks on every keystroke. */
  function validateForm($form, rules, onValid) {
    function check(id) {
      var $input = $('#' + id);
      var failed = rules[id].find(function (rule) { return !rule[0]($input.val() || ''); });
      setFieldError($input, failed ? failed[1] : '');
      return !failed;
    }

    $form.attr('novalidate', 'novalidate');

    $.each(rules, function (id) {
      $('#' + id)
        .on('blur', function () {
          var $input = $(this);
          whenMouseReleased(function () { if ($input.val()) { check(id); } });
        })
        .on('input change', function () { if ($(this).hasClass('is-invalid')) { check(id); } });
    });

    $form.on('submit', function (event) {
      event.preventDefault();
      afterRelease.length = 0; // every field is checked here anyway
      var bad = Object.keys(rules).filter(function (id) { return !check(id); });
      if (bad.length) {
        $('#' + bad[0]).trigger('focus');
      } else {
        onValid();
      }
    });

    return check;
  }

  function showNotice($slot, kind, message) {
    var icon = kind === 'error' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill';
    $slot.html('<div class="notice" data-kind="' + kind + '"><i class="bi ' + icon +
      '" aria-hidden="true"></i><p>' + esc(message) + '</p></div>');
  }

  function bindPasswordToggles() {
    $('.js-toggle-password').on('click', function () {
      var $input = $('#' + $(this).attr('aria-controls'));
      var show = $input.attr('type') === 'password';
      $input.attr('type', show ? 'text' : 'password');
      $(this).attr('aria-label', show ? 'Hide password' : 'Show password')
        .find('i').toggleClass('bi-eye', !show).toggleClass('bi-eye-slash', show);
    });
  }

  function fillAreas($select) {
    $select.append(DATA.areas.map(function (area) {
      return '<option value="' + esc(area) + '">' + esc(area) + '</option>';
    }).join(''));
  }

  /* 8. Page: home ---------------------------------------------------------- */

  function initHome() {
    $('#categoryStrip').html(DATA.categories.map(function (category) {
      return '<li><a href="menu.html?category=' + category.id + '">' +
        photo({ id: category.photo, label: category.name, alt: '', width: 240, height: 240 }) +
        '<span>' + esc(category.name) + '</span></a></li>';
    }).join(''));

    $('#restaurantGrid').html(DATA.restaurants.map(function (place) {
      return '<a class="restaurant-card" href="menu.html?restaurant=' + place.id + '">' +
        photo({ id: place.photo, label: place.name, alt: place.alt, width: 640, height: 360 }) +
        '<div class="body">' +
          '<div class="top"><h3>' + esc(place.name) + '</h3>' +
            '<span class="rating"><i class="bi bi-star-fill" aria-hidden="true"></i> ' +
            '<span class="visually-hidden">Rated </span>' + place.rating.toFixed(1) + '</span></div>' +
          '<p>' + esc(place.cuisine) + '</p>' +
          '<p>' + esc(place.area) + ', ' + esc(place.time) + '</p>' +
        '</div></a>';
    }).join(''));

    function renderActiveOrder() {
      var order = myOrders().find(isActive);
      $('#activeOrder').html(!order ? '' :
        '<div class="active-order"><p>' + statusLabel(orderStatus(order)) +
        '<span>Order <strong>#' + esc(order.id) + '</strong> should arrive in about ' +
        minutesLeft(order) + ' min.</span></p>' +
        '<a class="btn btn-plain" href="tracking.html?order=' + esc(order.id) + '">Track order</a></div>');
    }

    renderActiveOrder();
    $(document).on('platr:orders', renderActiveOrder);
    window.setInterval(renderActiveOrder, 5000);
  }

  /* 9. Page: menu ---------------------------------------------------------- */

  function initMenu() {
    var state = {
      category: findBy(DATA.categories, param('category')) ? param('category') : 'all',
      restaurant: findBy(DATA.restaurants, param('restaurant')) ? param('restaurant') : 'all',
      query: param('q')
    };

    $('#categoryTabs').html(
      [{ id: 'all', name: 'All' }].concat(DATA.categories).map(function (category) {
        return '<button type="button" data-category="' + category.id + '">' + esc(category.name) + '</button>';
      }).join('')
    );

    $('#restaurantFilter').append(DATA.restaurants.map(function (place) {
      return '<option value="' + place.id + '">' + esc(place.name) + '</option>';
    }).join(''));

    $('#menuSections').html(DATA.categories.map(function (category) {
      var cards = DATA.menu.filter(function (dish) { return dish.category === category.id; }).map(dishCard).join('');
      return '<section class="menu-section" data-section="' + category.id + '" aria-labelledby="head-' + category.id + '">' +
        '<h2 id="head-' + category.id + '">' + esc(category.name) + '</h2>' +
        '<div class="menu-grid">' + cards + '</div></section>';
    }).join(''));

    function dishCard(dish) {
      var kitchen = findBy(DATA.restaurants, dish.restaurant);
      var words = [dish.name, dish.desc, kitchen.name, findBy(DATA.categories, dish.category).name].join(' ').toLowerCase();
      return '<article class="item-card" data-id="' + dish.id + '" data-restaurant="' + dish.restaurant +
        '" data-words="' + esc(words) + '">' +
        photo({ id: dish.photo, label: dish.name, alt: dish.alt }) +
        '<div class="body"><h3>' + esc(dish.name) + '</h3>' +
          '<p class="kitchen">' + esc(kitchen.name) + '</p>' +
          '<p class="desc">' + esc(dish.desc) + '</p>' +
          '<div class="buy"><span><span class="price">' + rupees(dish.price) + '</span>' +
            '<span class="in-cart" hidden></span></span>' +
            '<button type="button" class="btn btn-primary js-add" aria-label="Add ' + esc(dish.name) + ' to cart">Add to Cart</button>' +
          '</div></div></article>';
    }

    function applyFilters() {
      var terms = state.query.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;

      $('.menu-section').each(function () {
        var $section = $(this);
        var categoryMatches = state.category === 'all' || $section.data('section') === state.category;
        var visibleHere = 0;
        $section.find('.item-card').each(function () {
          var words = $(this).attr('data-words');
          var match = categoryMatches &&
            (state.restaurant === 'all' || $(this).attr('data-restaurant') === state.restaurant) &&
            terms.every(function (term) { return words.indexOf(term) !== -1; });
          $(this).prop('hidden', !match);
          if (match) { visibleHere += 1; }
        });
        $section.prop('hidden', visibleHere === 0);
        shown += visibleHere;
      });

      $('#categoryTabs button').each(function () {
        $(this).attr('aria-pressed', String($(this).data('category') === state.category));
      });

      var filtered = state.category !== 'all' || state.restaurant !== 'all' || terms.length > 0;
      var place = findBy(DATA.restaurants, state.restaurant);
      $('#resultCount').text(plural(shown, 'dish').replace('dishs', 'dishes') + (place ? ' from ' + place.name : ''));
      $('#clearFilters').prop('hidden', !filtered || shown === 0);
      $('#menuEmpty').prop('hidden', shown > 0);

      saveFiltersToUrl();
    }

    /* Keeps filters in the address so Back and Refresh return to them. */
    function saveFiltersToUrl() {
      var query = new URLSearchParams();
      if (state.category !== 'all') { query.set('category', state.category); }
      if (state.restaurant !== 'all') { query.set('restaurant', state.restaurant); }
      if (state.query) { query.set('q', state.query); }
      var text = query.toString();
      try {
        window.history.replaceState(null, '', window.location.pathname + (text ? '?' + text : ''));
      } catch (error) { /* some browsers block this for local files */ }
    }

    function showCartQuantities() {
      $('.item-card').each(function () {
        var qty = qtyInCart($(this).data('id'));
        $(this).find('.in-cart').text(qty + ' in cart').prop('hidden', qty === 0);
      });
    }

    function scrollToResults() {
      var top = $('.category-bar').offset().top - $('.site-header').outerHeight();
      if ($(window).scrollTop() > top) { window.scrollTo(0, $('#menuTop').offset().top - $('.site-header').outerHeight() - $('.category-bar').outerHeight()); }
    }

    function clearAll() {
      state.category = 'all';
      state.restaurant = 'all';
      state.query = '';
      $('#menuSearch').val('');
      $('#restaurantFilter').val('all');
      applyFilters();
      $('#menuSearch').trigger('focus');
    }

    $('#menuSearch').val(state.query).on('input', function () {
      state.query = $(this).val().trim();
      applyFilters();
    });
    $('#menuSearchForm').on('submit', function (event) { event.preventDefault(); });

    $('#restaurantFilter').val(state.restaurant).on('change', function () {
      state.restaurant = $(this).val();
      applyFilters();
    });

    $('#categoryTabs').on('click', 'button', function () {
      state.category = $(this).data('category');
      applyFilters();
      scrollToResults();
      this.scrollIntoView({ block: 'nearest', inline: 'center' });
    });

    $('#clearFilters, #emptyClear').on('click', clearAll);

    $('#menuSections').on('click', '.js-add', function () {
      var dish = findBy(DATA.menu, $(this).closest('.item-card').data('id'));
      var qty = qtyInCart(dish.id);
      if (qty >= SET.maxQty) {
        toast('You can order up to ' + SET.maxQty + ' of one dish.');
        return;
      }
      setQty(dish.id, qty + 1);
      toast(dish.name + ' added to cart.', { linkText: 'View cart', href: 'cart.html' });
    });

    $(document).on('platr:cart', showCartQuantities);
    applyFilters();
    showCartQuantities();

    var active = $('#categoryTabs button[aria-pressed="true"]')[0];
    if (active && state.category !== 'all') {
      $('#categoryTabs').scrollLeft(active.offsetLeft - 24);
    }
  }

  /* 10. Page: cart --------------------------------------------------------- */

  function initCart() {
    var user = currentUser();
    var confirmModal = new window.bootstrap.Modal('#confirmModal');

    function cartRow(line) {
      var dish = findBy(DATA.menu, line.id);
      return '<li class="cart-row" data-id="' + dish.id + '">' +
        photo({ id: dish.photo, label: dish.name, alt: '', width: 240, height: 160 }) +
        '<div class="info"><h3>' + esc(dish.name) + '</h3>' +
          '<p class="meta">' + esc(findBy(DATA.restaurants, dish.restaurant).name) + '</p>' +
          '<p class="meta">' + rupees(dish.price) + ' each</p></div>' +
        '<div class="qty" role="group" aria-label="Quantity of ' + esc(dish.name) + '">' +
          '<button type="button" class="js-minus" aria-label="One less ' + esc(dish.name) + '"><i class="bi bi-dash-lg" aria-hidden="true"></i></button>' +
          '<output></output>' +
          '<button type="button" class="js-plus" aria-label="One more ' + esc(dish.name) + '"><i class="bi bi-plus-lg" aria-hidden="true"></i></button></div>' +
        '<span class="line-total num"></span>' +
        '<button type="button" class="btn-icon remove js-remove" aria-label="Remove ' + esc(dish.name) + ' from cart"><i class="bi bi-trash3" aria-hidden="true"></i></button>' +
        '</li>';
    }

    function render() {
      var cart = getCart();
      var hasItems = cart.length > 0;
      $('#cartFilled').prop('hidden', !hasItems);
      $('#cartEmpty').prop('hidden', hasItems);
      $('#cartIntro').text(hasItems
        ? plural(cartCount(), 'item') + '. One flat delivery fee, even from different restaurants.'
        : 'Nothing added yet.');
      if (!hasItems) {
        $('#cartList').empty();
        return;
      }

      /* Update rows in place so keyboard focus stays on the +/- buttons */
      var ids = cart.map(function (line) { return line.id; });
      $('#cartList .cart-row').each(function () {
        if (ids.indexOf($(this).data('id')) === -1) { $(this).remove(); }
      });
      cart.forEach(function (line) {
        var $row = $('#cartList .cart-row').filter(function () { return $(this).data('id') === line.id; });
        if (!$row.length) { $row = $(cartRow(line)).appendTo('#cartList'); }
        $row.find('output').text(line.qty);
        $row.find('.line-total').text(rupees(findBy(DATA.menu, line.id).price * line.qty));
        $row.find('.js-minus').prop('disabled', line.qty <= 1);
        $row.find('.js-plus').prop('disabled', line.qty >= SET.maxQty);
      });

      renderSummary(cart);
    }

    function renderSummary(cart) {
      var code = local.get(KEYS.promo, null);
      var totals = calcTotals(cart, code);
      $('#summaryTotals').html(totalsRows(totals));
      $('#placeOrder').text('Place order for ' + rupees(totals.total));
      $('#promoEntry').prop('hidden', !!code);
      $('#promoApplied').prop('hidden', !code);
      if (code) { $('#promoAppliedText').text(code + ': ' + SET.promoCodes[code].label); }
    }

    $('#cartList').on('click', '.js-plus, .js-minus', function () {
      var id = $(this).closest('.cart-row').data('id');
      setQty(id, qtyInCart(id) + ($(this).hasClass('js-plus') ? 1 : -1));
    });

    $('#cartList').on('click', '.js-remove', function () {
      var id = $(this).closest('.cart-row').data('id');
      var before = getCart();
      var promoBefore = local.get(KEYS.promo, null);
      setQty(id, 0);
      $(getCart().length ? '#cartHeading' : '#emptyHeading').trigger('focus');
      toast(findBy(DATA.menu, id).name + ' removed.', {
        linkText: 'Undo',
        onAction: function () {
          if (promoBefore) { local.set(KEYS.promo, promoBefore); }
          $('#cartList').empty();
          saveCart(before);
          $('#cartHeading').trigger('focus');
        }
      });
    });

    $('#promoForm').on('submit', function (event) {
      event.preventDefault();
      var code = $('#promoCode').val().trim().toUpperCase();
      var $message = $('#promoMessage');
      if (!code) {
        $message.attr('data-kind', 'error').text('Type a promo code first.');
        $('#promoCode').trigger('focus');
      } else if (!Object.prototype.hasOwnProperty.call(SET.promoCodes, code)) {
        $message.attr('data-kind', 'error').text('“' + code + '” is not a valid code. Check the spelling and try again.');
        $('#promoCode').trigger('focus');
      } else {
        local.set(KEYS.promo, code);
        $('#promoCode').val('');
        renderSummary(getCart());
        $message.attr('data-kind', 'success').text('You saved ' + rupees(calcTotals(getCart(), code).discount) + '.');
        $('#promoRemove').trigger('focus');
      }
    });

    $('#promoRemove').on('click', function () {
      local.remove(KEYS.promo);
      $('#promoMessage').text('');
      renderSummary(getCart());
      $('#promoCode').trigger('focus');
    });

    /* Delivery details */
    fillAreas($('#area'));
    if (user) {
      $('#fullName').val(user.name);
      $('#phone').val(user.phone);
      $('#saveAddressField').prop('hidden', false);
      if (user.addresses.length) {
        $('#savedAddressField').prop('hidden', false);
        $('#savedAddress').append(user.addresses.map(function (entry, index) {
          return '<option value="' + index + '">' + esc(entry.address + ', ' + entry.area) + '</option>';
        }).join('')).on('change', function () {
          var entry = user.addresses[$(this).val()];
          $('#area').val(entry ? entry.area : '').trigger('change');
          $('#address').val(entry ? entry.address : '').trigger('input');
          $('#saveAddress').prop('checked', false);
          $('#saveAddressField').prop('hidden', !!entry);
        });
      }
    }

    validateForm($('#checkoutForm'), {
      fullName: [[test.required, 'Enter the name the rider should ask for.'], [test.name, 'Enter a name with at least 3 letters.']],
      phone: [[test.required, 'Enter a mobile number for the rider to call.'], [test.phone, 'Use 11 digits starting with 03, like 03001234567.']],
      area: [[test.required, 'Choose your delivery area.']],
      address: [[test.required, 'Enter your house and street.'], [function (value) { return value.trim().length >= 8; }, 'Add more detail, such as house and street number.']]
    }, function () {
      var $button = $('#placeOrder');
      if (!getCart().length || $button.prop('disabled')) { return; }
      $button.prop('disabled', true).text('Placing order…');

      window.setTimeout(function () {
        var customer = {
          name: $('#fullName').val().trim(),
          phone: cleanPhone($('#phone').val()),
          area: $('#area').val(),
          address: $('#address').val().trim(),
          notes: $('#notes').val().trim()
        };
        if (user && $('#saveAddress').prop('checked')) {
          user.addresses.push({ area: customer.area, address: customer.address });
          saveUser(user);
        }
        var order = placeOrder({ customer: customer, payment: $('input[name="payment"]:checked').val() });
        showConfirmation(order);
        $button.prop('disabled', false);
      }, 600);
    });

    function showConfirmation(order) {
      $('#confirmId').text('#' + order.id);
      $('#confirmFacts').html(
        '<div><dt>Arriving by</dt><dd>' + clock(order.stages[3]) + '</dd></div>' +
        '<div><dt>Deliver to</dt><dd>' + esc(order.customer.address + ', ' + order.customer.area) + '</dd></div>' +
        '<div><dt>Items</dt><dd>' + esc(itemSummary(order)) + '</dd></div>' +
        '<div><dt>Total</dt><dd><strong>' + rupees(order.totals.total) + '</strong>, ' + esc(order.payment.toLowerCase()) + '</dd></div>'
      );
      $('#confirmTrack').attr('href', 'tracking.html?order=' + order.id);
      confirmModal.show();
    }

    $(document).on('platr:cart', render);
    render();
  }

  /* 11. Page: tracking ----------------------------------------------------- */

  function initTracking() {
    var STEP_ICONS = ['bi-receipt', 'bi-fire', 'bi-bicycle', 'bi-house-check'];
    var currentId = null;
    var lastDrawn = '';
    var cancelModal = new window.bootstrap.Modal('#cancelModal');

    $('#lookupHint').text('It looks like #PLT-' + new Date().getFullYear() + '-104. The last three digits are enough.');

    function headline(order, status) {
      if (status === 'Cancelled') { return 'Cancelled at ' + clock(order.cancelledAt) + '. You have not been charged.'; }
      if (status === 'Delivered') { return 'Delivered on ' + shortDate(order.stages[3]) + ' at ' + clock(order.stages[3]) + '.'; }
      return 'Arriving by ' + clock(order.stages[3]) + ', about ' + minutesLeft(order) + ' min from now.';
    }

    function stepper(order, status) {
      if (status === 'Cancelled') { return ''; }
      var current = stageIndex(order);
      return '<ol class="stepper" aria-label="Order progress">' + DATA.stages.map(function (name, i) {
        var kind = i < current ? 'is-done' : (i === current ? 'is-current' : 'is-waiting');
        if (i === current && i === 3) { kind += ' is-final'; }
        var icon = i < current ? 'bi-check-lg' : STEP_ICONS[i];
        var time = i <= current ? clock(order.stages[i]) : 'Expected ' + clock(order.stages[i]);
        return '<li class="' + kind + '"' + (i === current ? ' aria-current="step"' : '') + '>' +
          '<span class="dot"><i class="bi ' + icon + '" aria-hidden="true"></i></span>' +
          '<span class="label">' + name + (i < current ? '<span class="visually-hidden"> (done)</span>' : '') + '</span>' +
          '<span class="time">' + time + '</span></li>';
      }).join('') + '</ol>';
    }

    function riderCard(order, status) {
      if (status === 'Cancelled') { return '<p class="mb-0">No rider was sent because the order was cancelled.</p>'; }
      if (status === 'Order Placed') { return '<p class="mb-0">We assign a rider as soon as the kitchen starts cooking.</p>'; }
      var rider = DATA.riders[order.rider];
      var initials = rider.name.split(' ').map(function (part) { return part[0]; }).join('');
      var note = { 'Preparing': 'Waiting at the kitchen', 'Out for Delivery': 'On the way to you', 'Delivered': 'Delivered your order' }[status];
      return '<div class="rider"><span class="initials" aria-hidden="true">' + initials + '</span>' +
        '<div><h3>' + esc(rider.name) + '</h3><p>' + note + '</p></div></div>' +
        '<dl class="facts"><div><dt>Bike</dt><dd>' + esc(rider.bike) + '</dd></div>' +
        '<div><dt>Number plate</dt><dd>' + esc(rider.plate) + '</dd></div>' +
        '<div><dt>Phone</dt><dd>' + esc(rider.phone) + '</dd></div>' +
        '<div><dt>Rating</dt><dd>' + rider.rating.toFixed(1) + ' out of 5</dd></div></dl>' +
        (status === 'Delivered' ? '' :
          '<div class="rider-actions"><a class="btn btn-primary" href="tel:' + rider.phone.replace(/\s/g, '') + '">' +
          '<i class="bi bi-telephone" aria-hidden="true"></i>Call rider</a>' +
          '<button type="button" class="btn btn-plain js-open-chat">Get help</button></div>');
    }

    function draw(force) {
      var order = currentId ? findOrder(currentId) : null;
      $('#trackResult').prop('hidden', !order);
      if (!order) { return; }

      var status = orderStatus(order);
      var signature = [order.id, status, minutesLeft(order)].join('|');
      if (!force && signature === lastDrawn) { return; }
      lastDrawn = signature;

      $('#trackTitle').text('Order #' + order.id);
      $('#trackHeadline').text(headline(order, status));
      $('#trackStatus').html(statusLabel(status));
      $('#trackStepper').html(stepper(order, status));
      $('#demoControl').prop('hidden', !isActive(order));
      $('#cancelOrder').prop('hidden', !canCancel(order));

      $('#trackItems').html(order.items.map(function (item) {
        return '<tr><td>' + esc(item.name) + '<br><span class="text-muted-2 small">' + esc(item.kitchen) + '</span></td>' +
          '<td class="end num">' + item.qty + '</td><td class="end num">' + rupees(item.price * item.qty) + '</td></tr>';
      }).join(''));
      $('#trackTotals').html(totalsRows(order.totals));

      $('#trackRider').html(riderCard(order, status));
      $('#trackDelivery').html(
        '<div><dt>Name</dt><dd>' + esc(order.customer.name) + '</dd></div>' +
        '<div><dt>Address</dt><dd>' + esc(order.customer.address + ', ' + order.customer.area) + '</dd></div>' +
        (order.customer.notes ? '<div><dt>Rider note</dt><dd>' + esc(order.customer.notes) + '</dd></div>' : '') +
        '<div><dt>Payment</dt><dd>' + esc(order.payment) + '</dd></div>' +
        '<div><dt>Ordered</dt><dd>' + shortDate(order.placedAt) + ', ' + clock(order.placedAt) + '</dd></div>'
      );
    }

    function show(order) {
      currentId = order.id;
      $('#trackEmpty').prop('hidden', true);
      draw(true);
    }

    validateForm($('#lookupForm'), {
      orderId: [
        [test.required, 'Enter your order ID.'],
        [function (value) { return !!findOrder(value); }, 'No order with that ID in this browser. Check the number in your confirmation.']
      ]
    }, function () {
      show(findOrder($('#orderId').val()));
      $('#trackTitle').trigger('focus');
    });

    $('#skipStage').on('click', function () { skipStage(currentId); });
    $('#cancelOrder').on('click', function () {
      $('#cancelText').text('Order #' + currentId + ' will be cancelled and the kitchen will not prepare it.');
      cancelModal.show();
    });
    $('#cancelYes').on('click', function () {
      var order = findOrder(currentId);
      var allowed = order && canCancel(order);
      cancelModal.hide();
      if (allowed) {
        cancelOrder(currentId);
        toast('Order #' + currentId + ' is cancelled.');
      } else {
        draw(true);
        toast('The kitchen has already started, so this order can’t be cancelled.');
      }
    });

    $(document).on('platr:orders', function () { draw(true); });
    window.setInterval(function () { draw(false); }, 1000);

    var asked = param('order');
    var first = asked ? findOrder(asked) : myOrders()[0];
    if (first) {
      $('#orderId').val('#' + first.id);
      show(first);
    } else {
      $('#trackEmpty').prop('hidden', false);
      if (asked) {
        $('#orderId').val(asked);
        setFieldError($('#orderId'), 'No order with that ID in this browser. Check the number in your confirmation.');
      }
    }
  }

  /* 12. Pages: login and register ------------------------------------------ */

  /* Only pages of this site may be used as the "go back to" target. */
  function nextPage() {
    var allowed = ['cart.html', 'tracking.html', 'dashboard.html', 'menu.html'];
    var wanted = param('next');
    return allowed.indexOf(wanted) !== -1 ? wanted : 'dashboard.html';
  }

  function finishLogin($slot, message) {
    showNotice($slot, 'success', message);
    window.scrollTo(0, 0);
    window.setTimeout(function () { window.location.href = nextPage(); }, 1000);
  }

  function initLogin() {
    var $slot = $('#formNotice');
    var user = currentUser();
    if (user) { showNotice($slot, 'success', 'You are already logged in as ' + user.name + '. Logging in below will switch accounts.'); }

    var remembered = local.get(KEYS.remembered, '');
    if (remembered) {
      $('#email').val(remembered);
      $('#remember').prop('checked', true);
    }

    $('#fillDemo').on('click', function () {
      $('#email').val(DEMO.email).trigger('input');
      $('#password').val(DEMO.password).trigger('input');
      $('#loginButton').trigger('focus');
    });

    validateForm($('#loginForm'), {
      email: [[test.required, 'Enter your email address.'], [test.email, 'Enter a full email address, like name@example.com.']],
      password: [[test.required, 'Enter your password.']]
    }, function () {
      var account = findUser($('#email').val());
      if (!account || account.password !== scramble($('#password').val())) {
        showNotice($slot, 'error', 'That email and password do not match an account. Check both, or sign up if you are new.');
        $('#password').val('').trigger('focus');
        return;
      }
      var remember = $('#remember').prop('checked');
      if (remember) { local.set(KEYS.remembered, account.email); } else { local.remove(KEYS.remembered); }
      logIn(account, remember);
      $('#loginButton').prop('disabled', true);
      finishLogin($slot, 'Welcome back, ' + account.name.split(' ')[0] + '. Opening your account…');
    });
  }

  function initRegister() {
    var $slot = $('#formNotice');

    var check = validateForm($('#registerForm'), {
      fullName: [[test.required, 'Enter your full name.'], [test.name, 'Enter a name with at least 3 letters.']],
      email: [
        [test.required, 'Enter your email address.'],
        [test.email, 'Enter a full email address, like name@example.com.'],
        [function (value) { return !findUser(value); }, 'This email already has an account. Log in instead.']
      ],
      phone: [[test.required, 'Enter your mobile number.'], [test.phone, 'Use 11 digits starting with 03, like 03001234567.']],
      password: [
        [test.required, 'Choose a password.'],
        [function (value) { return value.length >= 8; }, 'Use at least 8 characters.'],
        [function (value) { return /[A-Za-z]/.test(value) && /\d/.test(value); }, 'Include at least one letter and one number.']
      ],
      confirmPassword: [
        [test.required, 'Type the password again.'],
        [function (value) { return value === $('#password').val(); }, 'The two passwords do not match.']
      ]
    }, function () {
      var user = {
        name: $('#fullName').val().trim(),
        email: $('#email').val().trim().toLowerCase(),
        phone: cleanPhone($('#phone').val()),
        password: scramble($('#password').val()),
        addresses: []
      };
      saveUser(user);
      logIn(user, true);
      $('#registerButton').prop('disabled', true);
      finishLogin($slot, 'Account created. Welcome, ' + user.name.split(' ')[0] + '.');
    });

    $('#password').on('input', function () { if ($('#confirmPassword').val()) { check('confirmPassword'); } });
  }

  /* 13. Page: dashboard ---------------------------------------------------- */

  function initDashboard() {
    $('#useDemo').on('click', function () {
      logIn(findUser(DEMO.email), false);
      window.location.reload();
    });

    if (!currentUser()) {
      $('#signedOut').prop('hidden', false);
      return;
    }
    $('#signedIn').prop('hidden', false);

    function render() {
      var user = currentUser();
      if (!user) { return; }
      var orders = myOrders();
      var active = orders.filter(isActive);
      var paid = orders.filter(function (order) { return !order.cancelledAt; });
      var spent = paid.reduce(function (sum, order) { return sum + order.totals.total; }, 0);

      $('#welcome').text('Welcome, ' + user.name.split(' ')[0]);
      $('#accountLine').text(user.email + ', ' + user.phone);

      $('#metricActive').text(active.length);
      $('#metricActiveNote').text(active.length ? 'Latest arrives by ' + clock(active[0].stages[3]) : 'Nothing on the way');
      $('#metricSpent').text(rupees(spent));
      $('#metricSpentNote').text(plural(paid.length, 'order') + ', cancelled orders not counted');
      $('#metricAddresses').text(user.addresses.length);
      $('#metricAddressesNote').text(user.addresses.length ? 'Ready to use at checkout' : 'Save one at checkout');

      $('#ordersEmpty').prop('hidden', orders.length > 0);
      $('#ordersPanel').prop('hidden', orders.length === 0);
      $('#orderRows').html(orders.map(function (order) {
        return '<tr><td data-label="Order"><strong>#' + esc(order.id) + '</strong></td>' +
          '<td data-label="Date">' + shortDate(order.placedAt) + '</td>' +
          '<td data-label="Items">' + esc(itemSummary(order)) + '</td>' +
          '<td data-label="Total" class="end num">' + rupees(order.totals.total) + '</td>' +
          '<td data-label="Status">' + statusLabel(orderStatus(order)) + '</td>' +
          '<td class="actions-cell"><span class="actions">' +
            '<a class="btn btn-text" href="tracking.html?order=' + esc(order.id) + '" aria-label="View order ' + esc(order.id) + '">' +
            (isActive(order) ? 'Track' : 'View') + '</a>' +
            '<button type="button" class="btn btn-plain js-reorder" data-order="' + esc(order.id) + '" aria-label="Reorder ' + esc(order.id) + '">Reorder</button>' +
          '</span></td></tr>';
      }).join(''));

      $('#addressList').html(user.addresses.length ? user.addresses.map(function (entry, index) {
        return '<li><div><strong>' + esc(entry.area) + '</strong><span>' + esc(entry.address) + '</span></div>' +
          '<button type="button" class="btn-icon js-remove-address" data-index="' + index + '" aria-label="Remove address in ' + esc(entry.area) + '">' +
          '<i class="bi bi-trash3" aria-hidden="true"></i></button></li>';
      }).join('') : '<li><span>No saved addresses. Tick “Save this address” when you check out.</span></li>');
    }

    $('#orderRows').on('click', '.js-reorder', function () { reorder($(this).data('order')); });

    $('#addressList').on('click', '.js-remove-address', function () {
      var user = currentUser();
      var before = user.addresses.slice();
      user.addresses.splice($(this).data('index'), 1);
      saveUser(user);
      render();
      $('#addressHeading').trigger('focus');
      toast('Address removed.', {
        linkText: 'Undo',
        onAction: function () {
          user.addresses = before;
          saveUser(user);
          render();
        }
      });
    });

    render();

    /* Redraw only when a status changes, so focus is not lost every second */
    function statusKey() {
      return myOrders().map(function (order) { return order.id + orderStatus(order); }).join();
    }
    var known = statusKey();
    window.setInterval(function () {
      if (statusKey() !== known) {
        known = statusKey();
        render();
      }
    }, 2000);
    $(document).on('platr:orders', render);
  }

  /* 14. Page: support ------------------------------------------------------ */

  function initSupport() {
    $('#faqList').html(DATA.faqs.map(function (faq, i) {
      return '<div class="accordion-item"><h3 class="accordion-header">' +
        '<button class="accordion-button' + (i ? ' collapsed' : '') + '" type="button" data-bs-toggle="collapse"' +
        ' data-bs-target="#faq' + i + '" aria-expanded="' + (i ? 'false' : 'true') + '" aria-controls="faq' + i + '">' +
        esc(faq.q) + '</button></h3>' +
        '<div id="faq' + i + '" class="accordion-collapse collapse' + (i ? '' : ' show') + '" data-bs-parent="#faqList">' +
        '<div class="accordion-body"><p>' + esc(faq.a) + '</p></div></div></div>';
    }).join(''));

    var user = currentUser();
    if (user) {
      $('#contactName').val(user.name);
      $('#contactEmail').val(user.email);
    }

    validateForm($('#contactForm'), {
      contactName: [[test.required, 'Enter your name.'], [test.name, 'Enter a name with at least 3 letters.']],
      contactEmail: [[test.required, 'Enter your email so we can reply.'], [test.email, 'Enter a full email address, like name@example.com.']],
      contactTopic: [[test.required, 'Choose what this is about.']],
      contactOrder: [[function (value) { return !value.trim() || !!findOrder(value); }, 'We can’t find that order. Check the ID or leave this empty.']],
      contactMessage: [[test.required, 'Tell us what happened.'], [function (value) { return value.trim().length >= 15; }, 'Add a little more detail (at least 15 characters).']]
    }, function () {
      var tickets = local.get(KEYS.tickets, []);
      var ticket = {
        id: 'SUP-' + (1001 + tickets.length),
        name: $('#contactName').val().trim(),
        email: $('#contactEmail').val().trim(),
        topic: $('#contactTopic').val(),
        order: $('#contactOrder').val().trim(),
        message: $('#contactMessage').val().trim(),
        sentAt: Date.now()
      };
      tickets.push(ticket);
      local.set(KEYS.tickets, tickets);
      $('#contactTopic, #contactOrder, #contactMessage').val('');
      showNotice($('#contactNotice'), 'success', 'Message received. Your ticket number is ' + ticket.id + ' and we will reply to ' + ticket.email + '.');
      $('#contactNotice')[0].scrollIntoView({ block: 'center' });
    });
  }

  /* 15. Chatbot ------------------------------------------------------------ */

  /* One conversation, shown in every open chat view. It is kept for the tab
     (sessionStorage), so moving between pages does not lose it. */
  var chat = (function () {
    var MAIN_CHIPS = ['Track my order', 'Delivery time', 'Promo codes', 'Cancel order', 'Contact rider'];
    var CONFIRM_CHIPS = ['Yes, cancel it', 'Keep my order'];
    var views = [];
    var state = null;
    var $fab = null;
    var $widget = null;

    function load() {
      state = session.get(KEYS.chat, null);
      if (!state || !state.messages) {
        state = { messages: [], waitingFor: null, orderId: null };
        state.messages.push({
          from: 'bot',
          at: Date.now(),
          text: 'Salam! This is the Platr help bot. Pick a question below or type your order ID.'
        });
        save();
      }
    }

    function save() { session.set(KEYS.chat, state); }

    /* --- Answers --- */

    function say(text, link) { return { text: text, link: link || null }; }

    function trackLink(order) {
      return { text: 'Open tracking page', href: 'tracking.html?order=' + order.id };
    }

    function describe(order) {
      var status = orderStatus(order);
      var lines = {
        'Order Placed': 'The kitchen has your order and will start soon. About ' + minutesLeft(order) + ' min to go.',
        'Preparing': 'The kitchen is cooking it now. About ' + minutesLeft(order) + ' min to go.',
        'Out for Delivery': DATA.riders[order.rider].name + ' is bringing it to ' + order.customer.area + '. About ' + minutesLeft(order) + ' min to go.',
        'Delivered': 'It was delivered on ' + shortDate(order.stages[3]) + ' at ' + clock(order.stages[3]) + '.',
        'Cancelled': 'It was cancelled at ' + clock(order.cancelledAt || order.placedAt) + ' and you were not charged.'
      };
      return say('Order #' + order.id + ': ' + status + '\n' + lines[status] + '\n' +
        itemSummary(order) + '\nTotal ' + rupees(order.totals.total), trackLink(order));
    }

    function askForId(reason) {
      state.waitingFor = 'orderId';
      return say(reason + ' Type your order ID, for example #PLT-' + new Date().getFullYear() + '-104.');
    }

    function answerTrack() {
      var order = myOrders()[0];
      return order ? describe(order) : askForId('I can’t see an order placed from this browser.');
    }

    function answerCancel(given) {
      var order = given || myOrders().find(isActive);
      if (!order) { return say('You have no active order to cancel.'); }
      if (!isActive(order)) { return say('Order #' + order.id + ' is already ' + orderStatus(order).toLowerCase() + ', so there is nothing to cancel.'); }
      if (!canCancel(order)) {
        return say('Order #' + order.id + ' is already ' + orderStatus(order).toLowerCase() +
          ', so it can’t be cancelled here. If something is wrong, call us on ' + SET.supportPhone + '.');
      }
      state.waitingFor = 'cancel';
      state.orderId = order.id;
      return say('Cancel order #' + order.id + ' (' + itemSummary(order) + ', ' + rupees(order.totals.total) + ')?');
    }

    function answerRider() {
      var order = myOrders().find(isActive);
      if (!order) { return say('You have no order on the way, so there is no rider to contact.'); }
      if (stageIndex(order) === 0) {
        return say('No rider yet. One is assigned when the kitchen starts cooking order #' + order.id + '.', trackLink(order));
      }
      var rider = DATA.riders[order.rider];
      return say(rider.name + ' has your order #' + order.id + '.\nPhone: ' + rider.phone + '\nBike: ' + rider.bike + ', ' + rider.plate,
        { text: 'Call ' + rider.name.split(' ')[0], href: 'tel:' + rider.phone.replace(/\s/g, '') });
    }

    function answerTime() {
      var order = myOrders().find(isActive);
      if (order) { return say('Order #' + order.id + ' should arrive by ' + clock(order.stages[3]) + ', about ' + minutesLeft(order) + ' min from now.', trackLink(order)); }
      return say('Most restaurants take 25 to 50 minutes. Each one’s usual time is shown on the home page.', { text: 'See restaurants', href: 'index.html#restaurants' });
    }

    var topics = [
      { match: /cancel/, answer: function () { return answerCancel(); } },
      { match: /rider|driver|delivery (boy|guy|man)/, answer: answerRider },
      { match: /promo|coupon|voucher|discount|code|offer|deal/, answer: function () {
        return say('Use PLATR10 for 10% off your food. Enter it in the order summary on the cart page.', { text: 'Go to cart', href: 'cart.html' });
      } },
      { match: /refund|missing|wrong|cold|complain|bad/, answer: function () {
        return say('Sorry about that. Send us the order ID and which item was wrong, and we will arrange a replacement or refund.', { text: 'Open contact form', href: 'support.html#contact' });
      } },
      { match: /how long|delivery time|when|late|eta|minute|kitni der/, answer: answerTime },
      { match: /track|status|where|my order|kahan/, answer: answerTrack },
      { match: /pay|cash|card|easypaisa|jazzcash/, answer: function () {
        return say('You pay when the food arrives, in cash or by card. Riders carry a card machine.');
      } },
      { match: /fee|charge|delivery cost|tax/, answer: function () {
        return say('Delivery is ' + rupees(SET.deliveryFee) + ' per order and tax is ' + Math.round(SET.taxRate * 100) + '% of the food price.');
      } },
      { match: /area|deliver to|location|address/, answer: function () {
        return say('We deliver in Lahore: ' + DATA.areas.join(', ') + '.');
      } },
      { match: /menu|food|eat|hungry|biryani|burger|pizza|karahi|roll|order/, answer: function () {
        return say('You can browse all dishes on the menu page and filter by category or restaurant.', { text: 'Open menu', href: 'menu.html' });
      } },
      { match: /human|agent|person|call|phone|contact|help/, answer: function () {
        return say('You can call support on ' + SET.supportPhone + ' or leave a message with the contact form.', { text: 'Open contact form', href: 'support.html#contact' });
      } },
      { match: /^(hi|hello|hey|salam|assalam|aoa)\b/, answer: function () { return say('Walaikum salam! What do you need help with?'); } },
      { match: /thank|shukria|thanks|great|ok\b/, answer: function () { return say('You’re welcome. Enjoy your food!'); } }
    ];

    function reply(text) {
      var lower = text.toLowerCase().trim();
      var waitingFor = state.waitingFor;
      state.waitingFor = null;

      if (waitingFor === 'cancel') {
        if (/^(yes|haan|ji|confirm|cancel)/.test(lower)) {
          var target = findOrder(state.orderId);
          if (target && canCancel(target)) {
            cancelOrder(target.id);
            return say('Done. Order #' + target.id + ' is cancelled and you won’t be charged.');
          }
          return say('The kitchen has just started on that order, so it can’t be cancelled any more.');
        }
        if (/^(no|keep|nahi)/.test(lower)) { return say('No problem. Your order is still going ahead.'); }
      }

      var idMatch = /#?plt[\s-]*\d{4}[\s-]*\d{3,5}/i.exec(text) ||
        (waitingFor === 'orderId' ? /^#?\s*\d{3,5}$/.exec(lower) : null);
      if (idMatch) {
        var order = findOrder(idMatch[0]);
        if (!order) { return askForId('I can’t find ' + idMatch[0].toUpperCase() + ' in this browser.'); }
        return /cancel/.test(lower) ? answerCancel(order) : describe(order);
      }

      var topic = topics.find(function (entry) { return entry.match.test(lower); });
      if (topic) { return topic.answer(); }
      if (waitingFor === 'orderId') { return askForId('That doesn’t look like an order ID.'); }
      return say('I didn’t understand that. Try one of the buttons below, or call support on ' + SET.supportPhone + '.');
    }

    /* --- Views --- */

    function messageHtml(message) {
      var link = message.link ? '\n<a href="' + esc(message.link.href) + '">' + esc(message.link.text) + '</a>' : '';
      return '<div class="msg from-' + message.from + '"><div class="bubble">' +
        '<span class="visually-hidden">' + (message.from === 'bot' ? 'Platr: ' : 'You: ') + '</span>' +
        esc(message.text) + link + '</div><time datetime="' + new Date(message.at).toISOString() + '">' + clock(message.at) + '</time></div>';
    }

    function scrollDown($view) {
      var log = $view.find('.chat-log')[0];
      log.scrollTop = log.scrollHeight;
    }

    function renderChips() {
      var chips = state.waitingFor === 'cancel' ? CONFIRM_CHIPS : MAIN_CHIPS;
      views.forEach(function ($view) {
        $view.find('.chat-chips').html(chips.map(function (label) {
          return '<button type="button">' + esc(label) + '</button>';
        }).join(''));
      });
    }

    function add(message) {
      message.at = Date.now();
      state.messages.push(message);
      state.messages = state.messages.slice(-60);
      save();
      views.forEach(function ($view) {
        $view.find('.is-typing').remove();
        $view.find('.chat-log').append(messageHtml(message));
        scrollDown($view);
      });
    }

    function send(text) {
      var clean = text.trim().slice(0, 300);
      if (!clean) { return; }
      add({ from: 'user', text: clean });
      views.forEach(function ($view) {
        $view.find('.chat-log').append('<div class="msg from-bot is-typing" aria-hidden="true"><div class="bubble">Typing…</div></div>');
        scrollDown($view);
      });
      window.setTimeout(function () {
        var answer = reply(clean);
        add({ from: 'bot', text: answer.text, link: answer.link });
        renderChips();
      }, 500);
    }

    /* Keeps Tab inside the chat while it covers the whole screen */
    function trapTab($view, event) {
      if (event.key !== 'Tab') { return; }
      var $items = $view.find('button, a[href], input, .chat-log').filter(':visible');
      var first = $items[0];
      var last = $items[$items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function coversScreen($view) {
      return $view.hasClass('is-full') || ($view.is($widget) && window.matchMedia('(max-width: 575.98px)').matches);
    }

    function setFull($view, full) {
      $view.toggleClass('is-full', full);
      $('body').toggleClass('chat-locked', full);
      $view.find('.js-chat-full')
        .attr('aria-label', full ? 'Exit full screen' : 'Open chat in full screen')
        .find('i').attr('class', 'bi ' + (full ? 'bi-fullscreen-exit' : 'bi-arrows-fullscreen'));
      scrollDown($view);
    }

    function build(kind) {
      var id = 'chat-' + kind;
      var button = kind === 'widget'
        ? '<button type="button" class="btn-icon js-chat-close" aria-label="Minimise chat"><i class="bi bi-dash-lg" aria-hidden="true"></i></button>'
        : '<button type="button" class="btn-icon js-chat-full" aria-label="Open chat in full screen"><i class="bi bi-arrows-fullscreen" aria-hidden="true"></i></button>';
      var $view = $(
        '<section class="chat chat-' + kind + '" id="' + id + '" aria-labelledby="' + id + '-title">' +
          '<header class="chat-head on-crimson">' + LOGO_MARK + '<div><h2 id="' + id + '-title">Platr help</h2><p>Automated replies</p></div>' + button + '</header>' +
          '<div class="chat-log" role="log" aria-live="polite" aria-label="Chat messages" tabindex="0"></div>' +
          '<div class="chat-chips" role="group" aria-label="Quick questions"></div>' +
          '<form class="chat-form" autocomplete="off">' +
            '<label class="visually-hidden" for="' + id + '-input">Type your message</label>' +
            '<input class="form-control" id="' + id + '-input" type="text" maxlength="300" placeholder="Type your message">' +
            '<button type="submit" class="btn btn-primary" aria-label="Send message"><i class="bi bi-send-fill" aria-hidden="true"></i></button>' +
          '</form></section>'
      );

      $view.find('.chat-log').html(state.messages.map(messageHtml).join(''));
      $view.on('click', '.chat-chips button', function () {
        send($(this).text());
        $view.find('.chat-form input').trigger('focus');
      });
      $view.find('.chat-form').on('submit', function (event) {
        event.preventDefault();
        var $input = $(this).find('input');
        send($input.val());
        $input.val('').trigger('focus');
      });
      $view.on('keydown', function (event) {
        if (event.key === 'Escape') {
          if ($view.hasClass('is-full')) { setFull($view, false); } else if (kind === 'widget') { close(); }
        } else if (coversScreen($view)) {
          trapTab($view, event);
        }
      });
      $view.on('click', '.js-chat-close', close);
      $view.on('click', '.js-chat-full', function () { setFull($view, !$view.hasClass('is-full')); });

      views.push($view);
      return $view;
    }

    function open() {
      $widget.prop('hidden', false);
      $fab.prop('hidden', true).attr('aria-expanded', 'true');
      $('body').toggleClass('chat-locked', coversScreen($widget));
      scrollDown($widget);
      $widget.find('.chat-form input').trigger('focus');
    }

    function close() {
      $widget.prop('hidden', true);
      $('body').removeClass('chat-locked');
      $fab.prop('hidden', false).attr('aria-expanded', 'false').trigger('focus');
    }

    function init() {
      load();
      $fab = $('<button type="button" class="chat-fab" aria-label="Help chat" aria-expanded="false" aria-controls="chat-widget">' +
        '<i class="bi bi-chat-dots-fill" aria-hidden="true"></i><span>Help</span></button>').appendTo('body').on('click', open);
      $widget = build('widget').prop('hidden', true).appendTo('body');

      var $slot = $('#chatPanel');
      if ($slot.length) {
        var $panel = build('embedded').appendTo($slot);
        scrollDown($panel);
      }
      renderChips();
      $(document).on('click', '.js-open-chat', function (event) {
        event.preventDefault();
        open();
      });
    }

    return { init: init };
  }());

  /* 16. Start -------------------------------------------------------------- */

  $(function () {
    seedDemoData();
    renderCartCount();
    renderAccountLinks();
    bindPasswordToggles();
    chat.init();
    showFlash();

    $('.js-logout').on('click', function (event) {
      event.preventDefault();
      logOut();
      flash('You are logged out.');
      window.location.href = 'index.html';
    });

    /* Keep the badge right when the cart changes in another tab */
    $(window).on('storage', function (event) {
      var key = event.originalEvent.key;
      if (key === KEYS.cart) {
        renderCartCount();
        $(document).trigger('platr:cart');
      }
      if (key === KEYS.orders) { $(document).trigger('platr:orders'); }
    });

    var pages = {
      home: initHome,
      menu: initMenu,
      cart: initCart,
      tracking: initTracking,
      login: initLogin,
      register: initRegister,
      dashboard: initDashboard,
      support: initSupport
    };
    var start = pages[$('body').data('page')];
    if (start) { start(); }

    /* Lists above the target were just filled in, so jump to #section again */
    var target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) { target.scrollIntoView(); }
  });
}(jQuery));
