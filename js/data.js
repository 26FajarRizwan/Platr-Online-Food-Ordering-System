/* ==========================================================================
   Platr - sample data
   Everything the site displays comes from this file: categories, restaurants,
   dishes, riders, delivery areas and FAQs. Prices are in Pakistani rupees.
   Photos are hotlinked from Unsplash (free licence).
   ========================================================================== */

window.PLATR = (function () {
  'use strict';

  /* Fees and rules used by the cart and checkout */
  var settings = {
    deliveryFee: 150,
    taxRate: 0.05,
    maxQty: 20,
    promoCodes: {
      PLATR10: { rate: 0.10, label: '10% off your food' }
    },
    supportPhone: '042 0000 0104',
    supportEmail: 'support@platr.pk',
    /* Seconds after ordering at which each tracking stage starts.
       Shortened so a full delivery can be shown in class. */
    stageSeconds: [0, 90, 210, 360]
  };

  var stages = ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'];

  var categories = [
    { id: 'burgers',    name: 'Burgers',          photo: '1568901346375-23c9450c58cd' },
    { id: 'biryani',    name: 'Biryani & Rice',   photo: '1589302168068-964664d93dc0' },
    { id: 'bbq',        name: 'BBQ & Rolls',      photo: '1708782341231-426344114ace' },
    { id: 'karahi',     name: 'Karahi & Curry',   photo: '1603496987351-f84a3ba5ec85' },
    { id: 'pizza',      name: 'Pizza',            photo: '1574071318508-1cdbab80d002' },
    { id: 'sandwiches', name: 'Sandwiches',       photo: '1676300184084-de35d56a9a70' },
    { id: 'sides',      name: 'Sides',            photo: '1666304752980-678d5c35c911' },
    { id: 'drinks',     name: 'Drinks',           photo: '1659046842567-2787b5c9c2fe' },
    { id: 'desserts',   name: 'Desserts',         photo: '1695568180070-8b5acead5cf4' }
  ];

  var restaurants = [
    {
      id: 'crunch-lane',
      name: 'Crunch Lane',
      cuisine: 'Burgers, fried chicken, fries',
      area: 'DHA Phase 5',
      rating: 4.5,
      time: '25–35 min',
      photo: '1626645738196-c2a7c87a8f58',
      alt: 'Bucket of fried chicken pieces with a dip in the middle'
    },
    {
      id: 'ravi-road-biryani',
      name: 'Ravi Road Biryani',
      cuisine: 'Biryani by the plate or the pot',
      area: 'Cantt',
      rating: 4.7,
      time: '30–40 min',
      photo: '1697155406055-2db32d47ca07',
      alt: 'Large pot of saffron rice biryani topped with herbs'
    },
    {
      id: 'seekh-street',
      name: 'Seekh Street',
      cuisine: 'Charcoal BBQ, kabab rolls',
      area: 'Gulberg III',
      rating: 4.6,
      time: '30–40 min',
      photo: '1555939594-58d7cb561ad1',
      alt: 'Grilled skewers and vegetables on a wooden board with sauces'
    },
    {
      id: 'sarhad-karahi',
      name: 'Sarhad Karahi House',
      cuisine: 'Karahi, nihari, tandoor',
      area: 'Johar Town',
      rating: 4.4,
      time: '40–50 min',
      photo: '1631292784640-2b24be784d5d',
      alt: 'Karahi of chicken in tomato gravy with fresh coriander'
    },
    {
      id: 'slice-yard',
      name: 'Slice Yard',
      cuisine: 'Pizza and sandwiches',
      area: 'DHA Phase 6',
      rating: 4.3,
      time: '30–40 min',
      photo: '1513104890138-7c749659a591',
      alt: 'Sliced cheese pizza on a wooden table with cherry tomatoes'
    },
    {
      id: 'meetha-corner',
      name: 'Meetha Corner',
      cuisine: 'Mithai, chai, cold drinks',
      area: 'Model Town',
      rating: 4.8,
      time: '20–30 min',
      photo: '1646578515903-67873a5398f9',
      alt: 'Trays of colourful mithai at a sweet shop counter'
    }
  ];

  var menu = [
    /* Burgers */
    {
      id: 'zinger-burger', name: 'Zinger Burger', category: 'burgers', restaurant: 'crunch-lane', price: 550,
      desc: 'Crispy chicken thigh, spicy mayo slaw and pickles in a soft bun.',
      photo: '1606755962773-d324e0a13086', alt: 'Crispy chicken burger topped with creamy slaw'
    },
    {
      id: 'beef-cheeseburger', name: 'Beef Cheeseburger', category: 'burgers', restaurant: 'crunch-lane', price: 750,
      desc: 'Two beef patties, melted cheddar, onion, tomato and burger sauce.',
      photo: '1568901346375-23c9450c58cd', alt: 'Double beef burger with melted cheese'
    },
    {
      id: 'chicken-tower', name: 'Chicken Tower Burger', category: 'burgers', restaurant: 'crunch-lane', price: 820,
      desc: 'Two fried chicken fillets stacked with cheese, lettuce and tomato.',
      photo: '1615297928064-24977384d0da', alt: 'Tall stacked fried chicken burger on a wooden board'
    },

    /* Biryani & Rice */
    {
      id: 'chicken-biryani', name: 'Chicken Biryani', category: 'biryani', restaurant: 'ravi-road-biryani', price: 420,
      desc: 'Single plate with one chicken piece, aloo, raita and salad.',
      photo: '1589302168068-964664d93dc0', alt: 'Plate of chicken biryani garnished with mint and lime'
    },
    {
      id: 'tikka-biryani', name: 'Tikka Biryani', category: 'biryani', restaurant: 'ravi-road-biryani', price: 540,
      desc: 'Spicy masala rice with a full chicken leg piece on top.',
      photo: '1631515243349-e0cb75fb8d3a', alt: 'Bowl of spiced rice with a chicken leg on top'
    },
    {
      id: 'family-biryani', name: 'Family Biryani Pot', category: 'biryani', restaurant: 'ravi-road-biryani', price: 1690,
      desc: 'Serves four. One kilo of rice, four chicken pieces and two raitas.',
      photo: '1697155406055-2db32d47ca07', alt: 'Large pot of biryani with yellow and white rice'
    },

    /* BBQ & Rolls */
    {
      id: 'seekh-kabab-roll', name: 'Seekh Kabab Roll', category: 'bbq', restaurant: 'seekh-street', price: 320,
      desc: 'Beef seekh kabab, onions and green chutney in a fried paratha.',
      photo: '1755090154723-668718b9cd83', alt: 'Two paratha rolls wrapped in printed paper'
    },
    {
      id: 'seekh-kabab-plate', name: 'Seekh Kabab Plate', category: 'bbq', restaurant: 'seekh-street', price: 780,
      desc: 'Four charcoal-grilled kababs with salad, lemon and mint raita.',
      photo: '1708782341231-426344114ace', alt: 'Seekh kababs on lettuce with onion rings and lemon'
    },
    {
      id: 'chicken-boti', name: 'Chicken Boti Skewers', category: 'bbq', restaurant: 'seekh-street', price: 690,
      desc: 'Boneless chicken marinated overnight, grilled over coal. Two skewers.',
      photo: '1599487488170-d11ec9c172f0', alt: 'Chicken skewers cooking over a smoking charcoal grill'
    },

    /* Karahi & Curry */
    {
      id: 'beef-karahi', name: 'Beef Karahi', category: 'karahi', restaurant: 'sarhad-karahi', price: 1650,
      desc: 'Half kilo, slow-cooked with tomato, ginger and black pepper.',
      photo: '1694579740719-0e601c5d2437', alt: 'Meat karahi in dark gravy with coriander and a wooden spoon'
    },
    {
      id: 'chicken-karahi', name: 'Chicken Karahi', category: 'karahi', restaurant: 'sarhad-karahi', price: 1250,
      desc: 'Half kilo on the bone, finished with green chillies and coriander.',
      photo: '1603496987351-f84a3ba5ec85', alt: 'Chicken karahi covered in fresh green coriander'
    },
    {
      id: 'beef-nihari', name: 'Beef Nihari', category: 'karahi', restaurant: 'sarhad-karahi', price: 620,
      desc: 'Overnight beef shank stew. Comes with ginger, lemon and chillies.',
      photo: '1708782344071-c5382e27ef3e', alt: 'Bowl of beef nihari with green chillies on top'
    },

    /* Pizza */
    {
      id: 'margherita-pizza', name: 'Margherita Pizza', category: 'pizza', restaurant: 'slice-yard', price: 1150,
      desc: '10 inch. Tomato sauce, mozzarella and basil on a thin crust.',
      photo: '1574071318508-1cdbab80d002', alt: 'Thin-crust margherita pizza with basil leaves'
    },
    {
      id: 'pepperoni-pizza', name: 'Beef Pepperoni Pizza', category: 'pizza', restaurant: 'slice-yard', price: 1450,
      desc: '12 inch. Halal beef pepperoni and a double layer of mozzarella.',
      photo: '1628840042765-356cda07504e', alt: 'Whole pepperoni pizza seen from above'
    },
    {
      id: 'fajita-pizza', name: 'Chicken Fajita Pizza', category: 'pizza', restaurant: 'slice-yard', price: 1390,
      desc: '12 inch. Chicken strips, onion, capsicum and a smoky sauce.',
      photo: '1565299624946-b28f40a0ae38', alt: 'Chicken and onion pizza cut into slices'
    },

    /* Sandwiches */
    {
      id: 'club-sandwich', name: 'Club Sandwich', category: 'sandwiches', restaurant: 'slice-yard', price: 620,
      desc: 'Chicken, egg, cheese and tomato on toast, with fries and coleslaw.',
      photo: '1676300184084-de35d56a9a70', alt: 'Club sandwich quarters served around a pile of fries'
    },
    {
      id: 'grilled-sandwich', name: 'Grilled Chicken Sandwich', category: 'sandwiches', restaurant: 'slice-yard', price: 520,
      desc: 'Shredded chicken and cheese pressed until crisp. Three dips.',
      photo: '1528735602780-2552fd46c7af', alt: 'Grilled sandwich triangles with small bowls of dip'
    },
    {
      id: 'smoked-turkey-sandwich', name: 'Smoked Turkey Sandwich', category: 'sandwiches', restaurant: 'slice-yard', price: 680,
      desc: 'Turkey slices, cheese, tomato and lettuce in brown bread.',
      photo: '1553909489-cd47e0907980', alt: 'Brown bread sandwich filled with turkey, cheese and lettuce'
    },

    /* Sides */
    {
      id: 'loaded-fries', name: 'Loaded Fries', category: 'sides', restaurant: 'crunch-lane', price: 480,
      desc: 'Fries under cheese sauce and spiced beef mince. Enough for two.',
      photo: '1666304752980-678d5c35c911', alt: 'Fries covered with cheese sauce and minced beef'
    },
    {
      id: 'samosa', name: 'Aloo Samosa (3 pcs)', category: 'sides', restaurant: 'meetha-corner', price: 150,
      desc: 'Potato and pea filling, fried to order, with green chutney.',
      photo: '1601050690597-df0568f70950', alt: 'Three samosas on a board with green chutney'
    },
    {
      id: 'tandoori-naan', name: 'Tandoori Naan', category: 'sides', restaurant: 'sarhad-karahi', price: 60,
      desc: 'One plain naan, straight from the tandoor. Order with a karahi.',
      photo: '1655979284091-eea0e93405ee', alt: 'Fresh tandoori naan with brown spots on a plate'
    },

    /* Drinks */
    {
      id: 'mint-margarita', name: 'Mint Margarita', category: 'drinks', restaurant: 'meetha-corner', price: 250,
      desc: 'Fresh mint, lemon, black salt and soda over crushed ice.',
      photo: '1659046842567-2787b5c9c2fe', alt: 'Tall glass of iced green mint drink'
    },
    {
      id: 'karak-chai', name: 'Karak Chai', category: 'drinks', restaurant: 'meetha-corner', price: 140,
      desc: 'Strong doodh patti with cardamom, sent in a sealed cup.',
      photo: '1634299406775-90f32b656536', alt: 'Cup of milky tea on a white saucer'
    },
    {
      id: 'cookie-shake', name: 'Chocolate Cookie Shake', category: 'drinks', restaurant: 'meetha-corner', price: 450,
      desc: 'Chocolate ice cream blended with milk and chocolate biscuits.',
      photo: '1572490122747-3968b75cc699', alt: 'Chocolate milkshake topped with a cookie'
    },

    /* Desserts */
    {
      id: 'gulab-jamun', name: 'Gulab Jamun (4 pcs)', category: 'desserts', restaurant: 'meetha-corner', price: 280,
      desc: 'Soft khoya dumplings in warm cardamom syrup.',
      photo: '1695568180070-8b5acead5cf4', alt: 'Gulab jamun stacked on a plate with pistachio on top'
    },
    {
      id: 'gajar-halwa', name: 'Gajar Ka Halwa', category: 'desserts', restaurant: 'meetha-corner', price: 320,
      desc: 'Winter carrots cooked down with milk, khoya and almonds. 250 g.',
      photo: '1517244683847-7456b63c5969', alt: 'Bowl of carrot halwa with sliced almonds'
    },
    {
      id: 'kheer', name: 'Chawal Ki Kheer', category: 'desserts', restaurant: 'meetha-corner', price: 220,
      desc: 'Chilled rice pudding with pistachio, set in a clay bowl.',
      photo: '1708782340713-02d0c39ea404', alt: 'Rice kheer in a clay bowl topped with nuts'
    }
  ];

  var riders = [
    { name: 'Bilal Ahmed',   phone: '0300 0000 121', bike: 'Honda CD 70, red',     plate: 'LEB 4821', rating: 4.8 },
    { name: 'Usman Ghani',   phone: '0300 0000 134', bike: 'Honda CG 125, black',  plate: 'LEN 1967', rating: 4.7 },
    { name: 'Kashif Mehmood', phone: '0300 0000 158', bike: 'Yamaha YBR 125, blue', plate: 'LER 7350', rating: 4.9 }
  ];

  var areas = [
    'Askari 10', 'Bahria Town', 'Cantt', 'DHA Phase 1–4', 'DHA Phase 5', 'DHA Phase 6',
    'Garden Town', 'Gulberg', 'Iqbal Town', 'Johar Town', 'Model Town', 'Wapda Town'
  ];

  var faqs = [
    {
      q: 'Which areas do you deliver to?',
      a: 'We deliver inside Lahore only: Askari 10, Bahria Town, Cantt, DHA Phases 1 to 6, Garden Town, Gulberg, Iqbal Town, Johar Town, Model Town and Wapda Town.'
    },
    {
      q: 'How much is delivery?',
      a: 'Rs. 150 per order. The fee stays the same if you order from more than one restaurant, because one rider collects everything.'
    },
    {
      q: 'How do I track my order?',
      a: 'Open Track order and enter the order ID from your confirmation, for example #PLT-2026-104. If you ordered in this browser, your latest order opens by itself.'
    },
    {
      q: 'Can I cancel after ordering?',
      a: 'Yes, while the status is still Order Placed. Use the Cancel order button on the tracking page or ask the chatbot. Once the kitchen starts preparing your food, it can no longer be cancelled.'
    },
    {
      q: 'How do I use a promo code?',
      a: 'Type the code in the order summary on the cart page and press Apply. PLATR10 takes 10% off the food subtotal. It does not reduce the delivery fee.'
    },
    {
      q: 'How can I pay?',
      a: 'Pay the rider when the food arrives, either in cash or by card. Riders carry a card machine. We do not ask for card details on this website.'
    },
    {
      q: 'Something is missing or wrong. What should I do?',
      a: 'Send us a message using the form on this page and include your order ID. Tell us which item was wrong and we will arrange a replacement or a refund for it.'
    }
  ];

  return {
    settings: settings,
    stages: stages,
    categories: categories,
    restaurants: restaurants,
    menu: menu,
    riders: riders,
    areas: areas,
    faqs: faqs
  };
}());
