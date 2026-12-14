import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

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

  const names = ['Electronics', 'Books', 'Clothing', 'Home'];
  const cats: Record<string, string> = {};
  for (const name of names) {
    const c = await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
    cats[name] = c.id;
  }

  if ((await prisma.product.count()) === 0) {
    const items: [string, string, number, number, string][] = [
      ['Wireless Headphones', 'Over-ear Bluetooth headphones with noise cancelling.', 99.99, 40, 'Electronics'],
      ['Mechanical Keyboard', 'Hot-swappable 75% mechanical keyboard.', 79.5, 25, 'Electronics'],
      ['USB-C Hub', '7-in-1 hub with HDMI and card reader.', 34.99, 60, 'Electronics'],
      ['Clean Code', 'A handbook of agile software craftsmanship.', 29.99, 100, 'Books'],
      ['The Pragmatic Programmer', 'Your journey to mastery.', 34.5, 80, 'Books'],
      ['Designing Data-Intensive Applications', 'The big ideas behind reliable systems.', 44.0, 50, 'Books'],
      ['Cotton T-Shirt', 'Soft everyday crew-neck tee.', 14.99, 200, 'Clothing'],
      ['Denim Jacket', 'Classic fit denim jacket.', 59.0, 30, 'Clothing'],
      ['Running Shoes', 'Lightweight breathable running shoes.', 69.99, 45, 'Clothing'],
      ['Ceramic Mug', '350ml matte ceramic mug.', 9.99, 150, 'Home'],
      ['Desk Lamp', 'LED lamp with adjustable brightness.', 24.99, 70, 'Home'],
      ['Throw Blanket', 'Warm knitted blanket.', 39.0, 35, 'Home'],
    ];
    for (const [i, [name, description, price, stock, cat]] of items.entries()) {
      await prisma.product.create({
        data: { name, description, price, stock, categoryId: cats[cat], image: `https://picsum.photos/seed/shop${i}/600/400` },
      });
    }
  }
  console.log('Seed complete. admin@example.com / Admin@123, user@example.com / User@1234');
}

main().finally(() => prisma.$disconnect());
