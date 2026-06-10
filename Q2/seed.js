require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const salt = await bcrypt.genSalt(10);

    const accounts = [
      {
        name: 'Admin',
        email: 'admin@library.com',
        password: await bcrypt.hash('Admin@1234', salt),
        role: 'admin',
        status: 'active',
      },
      {
        name: 'Librarian',
        email: 'librarian@library.com',
        password: await bcrypt.hash('Library@1234', salt),
        role: 'librarian',
        status: 'active',
      },
    ];

    for (const account of accounts) {
      await User.findOneAndUpdate(
        { email: account.email },
        account,
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );
      console.log(`Upserted: ${account.email} (${account.role})`);
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
