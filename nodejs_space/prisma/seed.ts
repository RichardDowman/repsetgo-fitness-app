import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create PT Admin account
  const adminEmail = 'admin@repspt.com';
  const adminPassword = 'Admin123!';
  const adminName = 'REPSPT Admin';

  // Check if admin already exists
  const existingAdmin = await prisma.pt_admins.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log('Admin account already exists');
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.pt_admins.create({
    data: {
      email: adminEmail,
      password_hash: passwordHash,
      name: adminName,
    },
  });

  console.log('✅ PT Admin account created successfully');
  console.log('Email:', adminEmail);
  console.log('Password:', adminPassword);
  console.log('Admin ID:', admin.id);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error during seed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
