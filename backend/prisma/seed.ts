import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const IMG = 'https://cdn.dummyjson.com/product-images';

type Item = {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string; // path under IMG, e.g. "smartphones/iphone-13-pro"
};

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Sports & Outdoors'];

const ITEMS: Item[] = [
  // ---------- Electronics ----------
  { name: 'iPhone 13 Pro', description: 'Pro camera system, A15 Bionic chip and a bright Super Retina XDR display with ProMotion.', price: 1099.99, stock: 25, category: 'Electronics', image: 'smartphones/iphone-13-pro' },
  { name: 'Samsung Galaxy S10', description: 'Dynamic AMOLED display, triple rear camera and all-day battery life.', price: 699.99, stock: 30, category: 'Electronics', image: 'smartphones/samsung-galaxy-s10' },
  { name: 'Oppo F19 Pro Plus', description: 'Camera-focused 5G smartphone with fast charging and a vivid AMOLED screen.', price: 399.99, stock: 40, category: 'Electronics', image: 'smartphones/oppo-f19-pro-plus' },
  { name: 'Realme C35', description: 'Budget smartphone with a large display and a long-lasting battery for everyday use.', price: 149.99, stock: 80, category: 'Electronics', image: 'smartphones/realme-c35' },
  { name: 'MacBook Pro 14-inch Space Grey', description: 'Apple M1 Pro chip, Liquid Retina XDR display and up to 17 hours of battery life.', price: 1999.99, stock: 12, category: 'Electronics', image: 'laptops/apple-macbook-pro-14-inch-space-grey' },
  { name: 'Dell XPS 13 9300 Laptop', description: 'Compact 13.4" laptop with a nearly borderless InfinityEdge display.', price: 1499.99, stock: 15, category: 'Electronics', image: 'laptops/new-dell-xps-13-9300-laptop' },
  { name: 'Lenovo Yoga 920', description: 'Premium 2-in-1 convertible with a 360-degree hinge and touchscreen.', price: 1099.99, stock: 18, category: 'Electronics', image: 'laptops/lenovo-yoga-920' },
  { name: 'Apple AirPods', description: 'Wireless earbuds with one-tap setup, great sound and Siri support.', price: 129.99, stock: 100, category: 'Electronics', image: 'mobile-accessories/apple-airpods' },
  { name: 'Apple AirPods Max (Silver)', description: 'High-fidelity over-ear headphones with active noise cancellation and spatial audio.', price: 549.99, stock: 20, category: 'Electronics', image: 'mobile-accessories/apple-airpods-max-silver' },
  { name: 'Beats Flex Wireless Earphones', description: 'Magnetic earbuds with up to 12 hours of battery life and fast pairing.', price: 49.99, stock: 120, category: 'Electronics', image: 'mobile-accessories/beats-flex-wireless-earphones' },
  { name: 'Amazon Echo Plus', description: 'Smart speaker with Alexa and a built-in smart home hub.', price: 99.99, stock: 60, category: 'Electronics', image: 'mobile-accessories/amazon-echo-plus' },
  { name: 'Apple HomePod mini (Cosmic Grey)', description: 'Compact smart speaker with room-filling 360-degree audio.', price: 99.99, stock: 55, category: 'Electronics', image: 'mobile-accessories/apple-homepod-mini-cosmic-grey' },
  { name: 'Apple Watch Series 4 (Gold)', description: 'Smartwatch with heart-rate monitoring, fitness tracking and a Retina display.', price: 349.99, stock: 35, category: 'Electronics', image: 'mobile-accessories/apple-watch-series-4-gold' },
  { name: 'Apple MagSafe Battery Pack', description: 'Snaps magnetically onto compatible iPhones for extra battery on the go.', price: 99.99, stock: 70, category: 'Electronics', image: 'mobile-accessories/apple-magsafe-battery-pack' },
  { name: 'Apple iPhone Fast Charger', description: 'Fast, efficient charging built for your iPhone.', price: 19.99, stock: 200, category: 'Electronics', image: 'mobile-accessories/apple-iphone-charger' },

  // ---------- Fashion ----------
  { name: 'Nike Air Jordan 1 Red and Black', description: 'Iconic high-top basketball sneaker with premium leather and classic colourway.', price: 149.99, stock: 40, category: 'Fashion', image: 'mens-shoes/nike-air-jordan-1-red-and-black' },
  { name: 'Puma Future Rider Trainers', description: 'Retro-inspired trainers with modern cushioning for all-day comfort.', price: 89.99, stock: 60, category: 'Fashion', image: 'mens-shoes/puma-future-rider-trainers' },
  { name: "Men's Plaid Shirt", description: 'Comfortable plaid shirt with a relaxed fit for everyday casual wear.', price: 34.99, stock: 150, category: 'Fashion', image: 'mens-shirts/man-plaid-shirt' },
  { name: "Men's Check Shirt", description: 'Classic check shirt that works for casual or smart-casual occasions.', price: 27.99, stock: 140, category: 'Fashion', image: 'mens-shirts/men-check-shirt' },
  { name: "Men's Short Sleeve Shirt", description: 'Lightweight short-sleeve shirt, perfect for warm weather.', price: 19.99, stock: 180, category: 'Fashion', image: 'mens-shirts/man-short-sleeve-shirt' },
  { name: 'Black Sunglasses', description: 'Sleek black-framed sunglasses with UV protection.', price: 29.99, stock: 90, category: 'Fashion', image: 'sunglasses/black-sun-glasses' },
  { name: 'Classic Sunglasses', description: 'Timeless frame with UV-protective lenses that suits every face.', price: 24.99, stock: 110, category: 'Fashion', image: 'sunglasses/classic-sun-glasses' },
  { name: 'Green and Black Sunglasses', description: 'Bold two-tone frames that stand out from the crowd.', price: 34.99, stock: 70, category: 'Fashion', image: 'sunglasses/green-and-black-glasses' },

  // ---------- Home & Kitchen ----------
  { name: 'Boxed Blender', description: 'Powerful compact blender for smoothies, shakes and sauces.', price: 39.99, stock: 50, category: 'Home & Kitchen', image: 'kitchen-accessories/boxed-blender' },
  { name: 'Microwave Oven', description: 'Compact microwave for quick cooking, reheating and defrosting.', price: 89.99, stock: 25, category: 'Home & Kitchen', image: 'kitchen-accessories/microwave-oven' },
  { name: 'Carbon Steel Wok', description: 'Durable wok that heats evenly for stir-frying, sautéing and deep frying.', price: 29.99, stock: 60, category: 'Home & Kitchen', image: 'kitchen-accessories/carbon-steel-wok' },
  { name: 'Silver Pot with Glass Lid', description: 'Stainless pot for boiling and simmering, with a glass lid to watch your food.', price: 39.99, stock: 45, category: 'Home & Kitchen', image: 'kitchen-accessories/silver-pot-with-glass-cap' },
  { name: 'Non-stick Frying Pan', description: 'Everyday non-stick pan with easy cleanup.', price: 24.99, stock: 85, category: 'Home & Kitchen', image: 'kitchen-accessories/pan' },
  { name: 'Spice Rack Organizer', description: 'Keeps spices and seasonings neat and within reach.', price: 19.99, stock: 75, category: 'Home & Kitchen', image: 'kitchen-accessories/spice-rack' },
  { name: 'Lunch Box with Compartments', description: 'Portable container with compartments for packing meals on the go.', price: 12.99, stock: 130, category: 'Home & Kitchen', image: 'kitchen-accessories/lunch-box' },
  { name: 'Modern Table Lamp', description: 'Stylish lamp for general and task lighting in any room.', price: 49.99, stock: 50, category: 'Home & Kitchen', image: 'home-decoration/table-lamp' },
  { name: 'Artificial Showpiece Plant', description: 'Lifelike greenery that adds freshness to your home with zero care.', price: 39.99, stock: 40, category: 'Home & Kitchen', image: 'home-decoration/house-showpiece-plant' },
  { name: 'Ceramic Plant Pot', description: 'Sleek modern pot for indoor or outdoor plants.', price: 14.99, stock: 95, category: 'Home & Kitchen', image: 'home-decoration/plant-pot' },

  // ---------- Beauty ----------
  { name: 'Essence Lash Princess Mascara', description: 'Volumizing, lengthening mascara with a long-lasting, cruelty-free formula.', price: 9.99, stock: 200, category: 'Beauty', image: 'beauty/essence-mascara-lash-princess' },
  { name: 'Eyeshadow Palette with Mirror', description: 'Versatile palette with a built-in mirror for easy application anywhere.', price: 19.99, stock: 110, category: 'Beauty', image: 'beauty/eyeshadow-palette-with-mirror' },
  { name: 'Classic Red Lipstick', description: 'Creamy, highly pigmented red with vibrant long-lasting colour.', price: 12.99, stock: 160, category: 'Beauty', image: 'beauty/red-lipstick' },
  { name: 'Translucent Powder Canister', description: 'Lightweight setting powder that controls shine for a smooth matte finish.', price: 14.99, stock: 120, category: 'Beauty', image: 'beauty/powder-canister' },
  { name: 'Glossy Red Nail Polish', description: 'Quick-drying formula for a salon-quality finish at home.', price: 8.99, stock: 180, category: 'Beauty', image: 'beauty/red-nail-polish' },

  // ---------- Sports & Outdoors ----------
  { name: 'Cricket Bat', description: 'Wooden cricket bat with a balanced pickup, ideal for practice and matches.', price: 29.99, stock: 50, category: 'Sports & Outdoors', image: 'sports-accessories/cricket-bat' },
  { name: 'Cricket Helmet', description: 'Protective helmet with a sturdy grille for batsmen and wicketkeepers.', price: 44.99, stock: 30, category: 'Sports & Outdoors', image: 'sports-accessories/cricket-helmet' },
  { name: 'Basketball', description: 'Standard-size basketball for indoor and outdoor courts.', price: 14.99, stock: 100, category: 'Sports & Outdoors', image: 'sports-accessories/basketball' },
  { name: 'Football (Soccer Ball)', description: 'Durable match-style football for training and games.', price: 17.99, stock: 120, category: 'Sports & Outdoors', image: 'sports-accessories/football' },
  { name: 'Tennis Racket', description: 'Lightweight strung racket with a comfortable grip.', price: 49.99, stock: 40, category: 'Sports & Outdoors', image: 'sports-accessories/tennis-racket' },
  { name: 'Volleyball', description: 'Soft-touch volleyball for passing, setting and spiking.', price: 11.99, stock: 90, category: 'Sports & Outdoors', image: 'sports-accessories/volleyball' },
];

// Products/categories from the original demo seed (random placeholder photos).
const LEGACY_PRODUCTS = [
  'Wireless Headphones', 'Mechanical Keyboard', 'USB-C Hub', 'Clean Code', 'The Pragmatic Programmer',
  'Designing Data-Intensive Applications', 'Cotton T-Shirt', 'Denim Jacket', 'Running Shoes',
  'Ceramic Mug', 'Desk Lamp', 'Throw Blanket',
];
const LEGACY_CATEGORIES = ['Books', 'Clothing', 'Home'];

async function main() {
  const adminPw = await bcrypt.hash('Admin@123', 10);
  const userPw = await bcrypt.hash('User@1234', 10);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@example.com', password: adminPw, role: 'ADMIN' },
  });
  await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: { name: 'Demo User', email: 'user@example.com', password: userPw },
  });

  // Remove the old demo catalog (only the exact legacy items; admin-added products are untouched).
  await prisma.product.deleteMany({ where: { name: { in: LEGACY_PRODUCTS } } });

  const cats: Record<string, string> = {};
  for (const name of CATEGORIES) {
    const c = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
    cats[name] = c.id;
  }

  // Idempotent: update existing items by name, create the missing ones.
  for (const it of ITEMS) {
    const data = {
      description: it.description,
      price: it.price,
      image: `${IMG}/${it.image}/thumbnail.webp`,
      categoryId: cats[it.category],
    };
    const existing = await prisma.product.findFirst({ where: { name: it.name } });
    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data });
    } else {
      await prisma.product.create({ data: { name: it.name, stock: it.stock, ...data } });
    }
  }

  // Drop legacy categories once they are empty.
  for (const name of LEGACY_CATEGORIES) {
    const c = await prisma.category.findUnique({ where: { name }, include: { _count: { select: { products: true } } } });
    if (c && c._count.products === 0) await prisma.category.delete({ where: { id: c.id } });
  }

  console.log(`Seed complete: ${ITEMS.length} products in ${CATEGORIES.length} departments.`);
  console.log('admin@example.com / Admin@123, user@example.com / User@1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
