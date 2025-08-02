// Load environment variables first
import dotenv from 'dotenv';
dotenv.config();

import { database } from '../src/utils/database';
import { User } from '../src/models/User';

async function createDemoUser() {
  try {
    // Connect to database
    await database.connect();
    console.log('🔌 Connected to MongoDB');

    // Check if demo user already exists
    const existingUser = await User.findOne({ email: 'demo@ellorium.com' });
    if (existingUser) {
      console.log('✅ Demo user already exists');
      console.log('📧 Email: demo@ellorium.com');
      console.log('🔑 Password: demo123');
      await database.disconnect();
      return;
    }

    // Create demo user
    const demoUser = new User({
      email: 'demo@ellorium.com',
      password: 'demo123',
      firstName: 'Demo',
      lastName: 'User',
      companyName: 'Ellorium Demo Company',
      isVerified: true,
      role: 'user'
    });

    await demoUser.save();

    console.log('🎉 Demo user created successfully!');
    console.log('📧 Email: demo@ellorium.com');
    console.log('🔑 Password: demo123');
    console.log('👤 Name: Demo User');
    console.log('🏢 Company: Ellorium Demo Company');

    await database.disconnect();
    console.log('📦 Disconnected from MongoDB');

  } catch (error) {
    console.error('❌ Error creating demo user:', error);
    process.exit(1);
  }
}

// Run the script
createDemoUser(); 