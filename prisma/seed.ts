import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Check if any admin exists
  const adminCount = await prisma.user.count({
    where: { role: 'ADMIN' },
  });

  if (adminCount === 0) {
    console.log('ℹ️  No admin found. Please visit /admin-setup to create your admin account.');
  } else {
    console.log('✅ Admin account already exists');
  }

  // Create sample customer for testing (optional)
  const customerPassword = await bcrypt.hash('customer123', 10);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      name: 'Sample Customer',
      email: 'customer@example.com',
      phone: '+251922345678',
      hashedPassword: customerPassword,
      role: 'CUSTOMER',
    },
  });
  console.log('✅ Sample customer created:', customer.email);

  // Products section removed - Admin will add products via the dashboard
  console.log('✅ No sample products created (add via admin dashboard)');

  console.log('🎉 Seeding completed!');
  console.log('\n📝 Login credentials:');
  console.log('Admin: admin@waliif.com / admin123');
  console.log('Customer: customer@example.com / customer123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
