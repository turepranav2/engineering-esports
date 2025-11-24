import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as readline from 'readline';

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
}

async function main() {
  console.log('🔐 Create Admin User\n');

  try {
    const email = await question('Enter email: ');
    
    if (!email || !email.includes('@')) {
      console.error('❌ Invalid email address');
      process.exit(1);
    }

    // Check if admin already exists
    const existing = await prisma.adminUser.findUnique({
      where: { email },
    });

    if (existing) {
      console.log(`⚠️  Admin user with email ${email} already exists.`);
      const overwrite = await question('Do you want to update the password? (y/n): ');
      if (overwrite.toLowerCase() !== 'y') {
        console.log('Cancelled.');
        process.exit(0);
      }
    }

    const password = await question('Enter password: ');
    if (!password || password.length < 6) {
      console.error('❌ Password must be at least 6 characters long');
      process.exit(1);
    }

    const name = await question('Enter name (optional): ') || null;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create or update admin user
    const admin = await prisma.adminUser.upsert({
      where: { email },
      update: {
        passwordHash: hashedPassword,
        name: name || undefined,
      },
      create: {
        email,
        passwordHash: hashedPassword,
        name: name || undefined,
      },
    });

    console.log('\n✅ Admin user created/updated successfully!');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Name: ${admin.name || 'N/A'}`);
    console.log(`   ID: ${admin.id}`);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main();

