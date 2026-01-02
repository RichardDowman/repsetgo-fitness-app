import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createPTAdmin() {
  const email = 'r.dowman@eazi-apps.co.uk';
  const password = '123456';
  const name = 'Ross Dowman';

  try {
    // Check if admin already exists
    const existing = await prisma.pt_admins.findUnique({
      where: { email }
    });

    if (existing) {
      console.log('✅ PT Admin already exists:', email);
      console.log('You can login with:');
      console.log('Email:', email);
      console.log('Password:', password);
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create PT admin
    const admin = await prisma.pt_admins.create({
      data: {
        email,
        password_hash: hashedPassword,
        name
      }
    });

    console.log('✅ PT Admin created successfully:');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('Name:', name);
    console.log('Admin ID:', admin.id);
    console.log('\nLogin URL: https://1738d1babb.na103.preview.abacusai.app/pt-admin');
  } catch (error) {
    console.error('❌ Error creating PT admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createPTAdmin();