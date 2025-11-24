import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🔐 Creating Admin User...\n');

  // ⚠️ EDIT THESE VALUES WITH YOUR CREDENTIALS
  const email = 'turepranav2@gmail.com';  // Change this to your email
  const password = '2272004@Pat';  // Change this to your password
  const name = 'turepranav2';  // Change this to your name (optional)

  try {
    // Validate email
    if (!email || !email.includes('@')) {
      throw new Error('Invalid email address');
    }

    // Validate password
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }

    // Hash password
    console.log('Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 10);

    // Check if admin already exists
    const existing = await prisma.adminUser.findUnique({
      where: { email },
    });

    if (existing) {
      console.log(`⚠️  Admin user with email ${email} already exists. Updating password...`);
      
      // Update existing admin
      const admin = await prisma.adminUser.update({
        where: { email },
        data: {
          passwordHash: hashedPassword,
          name: name || undefined,
        },
      });

      console.log('\n✅ Admin user updated successfully!');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Name: ${admin.name || 'N/A'}`);
      console.log(`   ID: ${admin.id}`);
    } else {
      // Create new admin
      const admin = await prisma.adminUser.create({
        data: {
          email,
          passwordHash: hashedPassword,
          name: name || undefined,
        },
      });

      console.log('\n✅ Admin user created successfully!');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Name: ${admin.name || 'N/A'}`);
      console.log(`   ID: ${admin.id}`);
    }

    console.log('\n🎉 You can now login with these credentials!');
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    if (error.code === 'P2002') {
      console.error('   Email already exists in database');
    } else if (error.code === 'P1001') {
      console.error('   Cannot connect to database. Check your DATABASE_URL in .env file');
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

