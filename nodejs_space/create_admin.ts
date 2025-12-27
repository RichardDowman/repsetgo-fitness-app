import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createAdmin() {
  const email = 'r.dowman@eazi-apps.co.uk';
  const password = 'RepSetGo2025!'; // Change this after first login
  const name = 'Richard Dowman';

  // Check if admin already exists
  const existing = await prisma.pt_admins.findUnique({
    where: { email },
  });

  if (existing) {
    console.log('❌ Admin user already exists');
    return;
  }

  // Hash password
  const password_hash = await bcrypt.hash(password, 10);

  // Create admin
  const admin = await prisma.pt_admins.create({
    data: {
      email,
      password_hash,
      name,
    },
  });

  console.log('✅ Admin user created successfully!');
  console.log('📧 Email:', email);
  console.log('🔑 Temporary Password:', password);
  console.log('⚠️  Please change your password after first login');
  console.log('👤 Admin ID:', admin.id);
}

createAdmin()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
