const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Food = require('../models/Food');
const Order = require('../models/Order');
const CheckIn = require('../models/CheckIn');

const DISH_IMAGE_BY_NAME = {
  'Crispy Chicken Wings': '/images/foods/chicken-wings.jpg',
  'Loaded Nachos Supreme': '/images/foods/nachos.jpg',
  'Royal Chicken Biryani': '/images/foods/chicken-biryani.jpg',
  'Charcoal Chicken Tikka Platter': '/images/foods/chicken-tikka.jpg',
  'Creamy Alfredo Fettuccine': '/images/foods/alfredo-pasta.jpg',
  'Smoked Brisket Smash Burger': '/images/foods/smash-burger.jpg',
  'Peri-Peri Grilled Chicken Wrap': '/images/foods/chicken-wrap.jpg',
  'Margherita Basil Pizza': '/images/foods/margherita-pizza.jpg',
  'Pepperoni & Hot Honey Pizza': '/images/foods/pepperoni-pizza.jpg',
  'Warm Molten Chocolate Cake': '/images/foods/chocolate-lava-cake.jpg',
  'Mango Mint Sparkler': '/images/foods/mango-cooler.jpg',
  'Cardamom Masala Chai': '/images/foods/masala-chai.jpg',
};

const seedData = async ({ reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Food.deleteMany({}),
      Order.deleteMany({}),
      CheckIn.deleteMany({}),
    ]);
  }

  const admin = await User.create({
    name: 'Restaurant Admin',
    email: 'admin@spicehaven.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '+1 (555) 100-0001',
    address: 'Spice Haven HQ, 420 Culinary Blvd',
  });

  const sara = await User.create({
    name: 'Sara Ahmed',
    email: 'sara@example.com',
    password: 'Customer@123',
    role: 'customer',
    phone: '+1 (555) 234-5678',
    address: '742 Maple Avenue, Apt 4B',
  });

  const ali = await User.create({
    name: 'Ali Raza',
    email: 'ali@example.com',
    password: 'Customer@123',
    role: 'customer',
    phone: '+1 (555) 876-5432',
    address: '198 Oakridge Street',
  });

  const categories = await Category.insertMany([
    { name: 'Starters', description: 'Crisp appetizers and warm starters', isActive: true },
    { name: 'Main Course', description: 'Signature curries, grills, and rice bowls', isActive: true },
    { name: 'Burgers & Wraps', description: 'Handcrafted artisan burgers and wraps', isActive: true },
    { name: 'Wood-Fired Pizza', description: 'Stone-baked pizzas with fresh toppings', isActive: true },
    { name: 'Desserts', description: 'House-made sweets and chilled treats', isActive: true },
    { name: 'Beverages', description: 'Fresh coolers, shakes, and spiced teas', isActive: true },
  ]);

  const catByName = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  const foods = await Food.insertMany([
    {
      name: 'Crispy Chicken Wings',
      description: 'Double-fried wings tossed in smoky honey-garlic glaze, served with cool ranch dip.',
      price: 9.99,
      category: catByName['Starters'],
      image: '/images/foods/chicken-wings.jpg',
      isAvailable: true,
      isFeatured: true,
      prepTimeMinutes: 15,
      tags: ['Crispy', 'Best Seller'],
    },
    {
      name: 'Loaded Nachos Supreme',
      description: 'Warm corn tortillas layered with melted cheddar, black beans, jalapenos, salsa, and sour cream.',
      price: 8.5,
      category: catByName['Starters'],
      image: '/images/foods/nachos.jpg',
      isAvailable: true,
      isFeatured: false,
      prepTimeMinutes: 12,
      tags: ['Vegetarian', 'Shareable'],
    },
    {
      name: 'Royal Chicken Biryani',
      description: 'Aromatic basmati rice slow-cooked with saffron, tender spiced chicken, caramelized onions, and mint raita.',
      price: 15.99,
      category: catByName['Main Course'],
      image: '/images/foods/chicken-biryani.jpg',
      isAvailable: true,
      isFeatured: true,
      prepTimeMinutes: 25,
      tags: ['Chef Special', 'Spicy'],
    },
    {
      name: 'Charcoal Chicken Tikka Platter',
      description: 'Flame-grilled marinated chicken skewers served over herb rice with garlic naan and tamarind chutney.',
      price: 17.5,
      category: catByName['Main Course'],
      image: '/images/foods/chicken-tikka.jpg',
      isAvailable: true,
      isFeatured: true,
      prepTimeMinutes: 25,
      tags: ['High Protein', 'Grilled'],
    },
    {
      name: 'Creamy Alfredo Fettuccine',
      description: 'Silky parmesan garlic cream sauce tossed with fresh fettuccine, roasted mushrooms, and herbs.',
      price: 14.25,
      category: catByName['Main Course'],
      image: '/images/foods/alfredo-pasta.jpg',
      isAvailable: true,
      isFeatured: false,
      prepTimeMinutes: 18,
      tags: ['Vegetarian', 'Creamy'],
    },
    {
      name: 'Smoked Brisket Smash Burger',
      description: 'Double smashed beef patties with aged cheddar, caramelized onions, pickles, and house burger sauce on brioche.',
      price: 13.75,
      category: catByName['Burgers & Wraps'],
      image: '/images/foods/smash-burger.jpg',
      isAvailable: true,
      isFeatured: true,
      prepTimeMinutes: 16,
      tags: ['Popular', 'Chef Choice'],
    },
    {
      name: 'Peri-Peri Grilled Chicken Wrap',
      description: 'Flame-grilled peri-peri chicken, crisp lettuce, pickled red onions, and garlic mayo in toasted flatbread.',
      price: 11.25,
      category: catByName['Burgers & Wraps'],
      image: '/images/foods/chicken-wrap.jpg',
      isAvailable: false,
      isFeatured: false,
      prepTimeMinutes: 14,
      tags: ['Spicy'],
    },
    {
      name: 'Margherita Basil Pizza',
      description: 'San Marzano tomato base, fresh buffalo mozzarella, fragrant sweet basil, and extra-virgin olive oil.',
      price: 14.99,
      category: catByName['Wood-Fired Pizza'],
      image: '/images/foods/margherita-pizza.jpg',
      isAvailable: true,
      isFeatured: true,
      prepTimeMinutes: 20,
      tags: ['Vegetarian', 'Wood-Fired'],
    },
    {
      name: 'Pepperoni & Hot Honey Pizza',
      description: 'Crispy cupped pepperoni, mozzarella blend, oregano, and a drizzle of chili-infused wildflower honey.',
      price: 16.99,
      category: catByName['Wood-Fired Pizza'],
      image: '/images/foods/pepperoni-pizza.jpg',
      isAvailable: true,
      isFeatured: false,
      prepTimeMinutes: 20,
      tags: ['Spicy', 'Best Seller'],
    },
    {
      name: 'Warm Molten Chocolate Cake',
      description: 'Rich dark chocolate lava cake served warm with vanilla bean ice cream and cocoa dust.',
      price: 7.99,
      category: catByName['Desserts'],
      image: '/images/foods/chocolate-lava-cake.jpg',
      isAvailable: true,
      isFeatured: false,
      prepTimeMinutes: 12,
      tags: ['Sweet', 'Vegetarian'],
    },
    {
      name: 'Mango Mint Sparkler',
      description: 'Chilled Alphonso mango puree shaken with fresh lime, crushed mint leaves, and sparkling soda.',
      price: 4.99,
      category: catByName['Beverages'],
      image: '/images/foods/mango-cooler.jpg',
      isAvailable: true,
      isFeatured: false,
      prepTimeMinutes: 5,
      tags: ['Refreshing', 'Vegan'],
    },
    {
      name: 'Cardamom Masala Chai',
      description: 'Slow-brewed black tea infused with green cardamom, cinnamon bark, ginger, and creamy milk.',
      price: 3.99,
      category: catByName['Beverages'],
      image: '/images/foods/masala-chai.jpg',
      isAvailable: true,
      isFeatured: false,
      prepTimeMinutes: 7,
      tags: ['Hot', 'Signature'],
    },
  ]);

  const foodByName = Object.fromEntries(foods.map((f) => [f.name, f]));

  const order1Subtotal = Number((foodByName['Royal Chicken Biryani'].price * 2 + foodByName['Mango Mint Sparkler'].price * 2).toFixed(2));
  const order1Tax = Number((order1Subtotal * 0.05).toFixed(2));
  const order1Total = Number((order1Subtotal + order1Tax).toFixed(2));

  const order2Subtotal = Number((foodByName['Smoked Brisket Smash Burger'].price + foodByName['Margherita Basil Pizza'].price).toFixed(2));
  const order2Delivery = 3.5;
  const order2Tax = Number((order2Subtotal * 0.05).toFixed(2));
  const order2Total = Number((order2Subtotal + order2Delivery + order2Tax).toFixed(2));

  const order3Subtotal = Number((foodByName['Charcoal Chicken Tikka Platter'].price + foodByName['Warm Molten Chocolate Cake'].price).toFixed(2));
  const order3Delivery = 3.5;
  const order3Tax = Number((order3Subtotal * 0.05).toFixed(2));
  const order3Total = Number((order3Subtotal + order3Delivery + order3Tax).toFixed(2));

  await Order.insertMany([
    {
      orderNumber: 'ORD-2026-101',
      customer: sara._id,
      items: [
        {
          food: foodByName['Royal Chicken Biryani']._id,
          name: foodByName['Royal Chicken Biryani'].name,
          price: foodByName['Royal Chicken Biryani'].price,
          quantity: 2,
          image: foodByName['Royal Chicken Biryani'].image,
        },
        {
          food: foodByName['Mango Mint Sparkler']._id,
          name: foodByName['Mango Mint Sparkler'].name,
          price: foodByName['Mango Mint Sparkler'].price,
          quantity: 2,
          image: foodByName['Mango Mint Sparkler'].image,
        },
      ],
      fulfillmentType: 'Delivery',
      deliveryAddress: sara.address,
      contactPhone: sara.phone,
      notes: 'Extra mint raita on the side please.',
      subtotal: order1Subtotal,
      deliveryFee: 0,
      tax: order1Tax,
      totalAmount: order1Total,
      paymentMethod: 'ONLINE_MOCK',
      paymentStatus: 'Paid',
      mockPaymentDetails: {
        brand: 'Demo Visa',
        last4: '4242',
        transactionId: 'TXN-MOCK-DEMO101',
        simulatedOutcome: 'APPROVED',
        paidAt: new Date(Date.now() - 86400000),
      },
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Pending', note: 'Order placed online', updatedBy: sara.name, timestamp: new Date(Date.now() - 86400000) },
        { status: 'Confirmed', note: 'Confirmed by kitchen', updatedBy: admin.name, timestamp: new Date(Date.now() - 85500000) },
        { status: 'Preparing', note: 'Kitchen started cooking', updatedBy: admin.name, timestamp: new Date(Date.now() - 84000000) },
        { status: 'Out for Delivery', note: 'Rider dispatched', updatedBy: admin.name, timestamp: new Date(Date.now() - 82500000) },
        { status: 'Delivered', note: 'Delivered to customer', updatedBy: admin.name, timestamp: new Date(Date.now() - 81000000) },
      ],
    },
    {
      orderNumber: 'ORD-2026-102',
      customer: sara._id,
      items: [
        {
          food: foodByName['Smoked Brisket Smash Burger']._id,
          name: foodByName['Smoked Brisket Smash Burger'].name,
          price: foodByName['Smoked Brisket Smash Burger'].price,
          quantity: 1,
          image: foodByName['Smoked Brisket Smash Burger'].image,
        },
        {
          food: foodByName['Margherita Basil Pizza']._id,
          name: foodByName['Margherita Basil Pizza'].name,
          price: foodByName['Margherita Basil Pizza'].price,
          quantity: 1,
          image: foodByName['Margherita Basil Pizza'].image,
        },
      ],
      fulfillmentType: 'Delivery',
      deliveryAddress: sara.address,
      contactPhone: sara.phone,
      notes: 'Ring doorbell on arrival.',
      subtotal: order2Subtotal,
      deliveryFee: order2Delivery,
      tax: order2Tax,
      totalAmount: order2Total,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      statusHistory: [
        { status: 'Pending', note: 'Order placed with Cash on Delivery', updatedBy: sara.name, timestamp: new Date(Date.now() - 1800000) },
      ],
    },
    {
      orderNumber: 'ORD-2026-103',
      customer: ali._id,
      items: [
        {
          food: foodByName['Charcoal Chicken Tikka Platter']._id,
          name: foodByName['Charcoal Chicken Tikka Platter'].name,
          price: foodByName['Charcoal Chicken Tikka Platter'].price,
          quantity: 1,
          image: foodByName['Charcoal Chicken Tikka Platter'].image,
        },
        {
          food: foodByName['Warm Molten Chocolate Cake']._id,
          name: foodByName['Warm Molten Chocolate Cake'].name,
          price: foodByName['Warm Molten Chocolate Cake'].price,
          quantity: 1,
          image: foodByName['Warm Molten Chocolate Cake'].image,
        },
      ],
      fulfillmentType: 'Delivery',
      deliveryAddress: ali.address,
      contactPhone: ali.phone,
      notes: '',
      subtotal: order3Subtotal,
      deliveryFee: order3Delivery,
      tax: order3Tax,
      totalAmount: order3Total,
      paymentMethod: 'ONLINE_MOCK',
      paymentStatus: 'Paid',
      mockPaymentDetails: {
        brand: 'Demo Mastercard',
        last4: '5555',
        transactionId: 'TXN-MOCK-DEMO103',
        simulatedOutcome: 'APPROVED',
        paidAt: new Date(Date.now() - 3600000),
      },
      orderStatus: 'Preparing',
      statusHistory: [
        { status: 'Pending', note: 'Order placed online', updatedBy: ali.name, timestamp: new Date(Date.now() - 3600000) },
        { status: 'Confirmed', note: 'Confirmed by admin', updatedBy: admin.name, timestamp: new Date(Date.now() - 3300000) },
        { status: 'Preparing', note: 'Grill firing up', updatedBy: admin.name, timestamp: new Date(Date.now() - 2700000) },
      ],
    },
  ]);

  await CheckIn.create({
    customer: ali._id,
    partySize: 3,
    note: 'Quiet booth if available',
    status: 'Active',
    checkedInAt: new Date(Date.now() - 1200000),
  });

  console.log('Seeded Spice Haven demo data (Admin, 2 Customers, 6 Categories, 12 Foods, 3 Orders, 1 Check-In).');
};

const ensureInitialSeed = async () => {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await seedData({ reset: false });
    return;
  }

  // Upgrade legacy SVG food image paths if database was seeded earlier
  const legacyFoods = await Food.find({ image: /\.svg$/i });
  for (const food of legacyFoods) {
    const replacement = DISH_IMAGE_BY_NAME[food.name];
    if (replacement) {
      food.image = replacement;
      await food.save();
    }
  }
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedData({ reset: true });
      process.exit(0);
    } catch (err) {
      console.error('Seed error:', err);
      process.exit(1);
    }
  })();
}

module.exports = { seedData, ensureInitialSeed };
