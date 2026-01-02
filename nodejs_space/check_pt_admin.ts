import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkPTAdmin() {
  try {
    const admin = await prisma.pt_admins.findUnique({
      where: { email: 'r.dowman@eazi-apps.co.uk' }
    });

    if (admin) {
      console.log('✅ PT Admin found:');
      console.log('ID:', admin.id);
      console.log('Email:', admin.email);
      console.log('Name:', admin.name);
      console.log('Password hash exists:', !!admin.password_hash);
      console.log('Password hash length:', admin.password_hash.length);
    } else {
      console.log('❌ PT Admin not found');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPTAdmin();
