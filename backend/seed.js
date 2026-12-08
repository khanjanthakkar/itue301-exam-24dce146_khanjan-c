// Seeds hubs and one delivery agent account.  Run: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const hubs = [
  { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Vadodara East Hub', city: 'Vadodara', pincode: '390019', isOperational: true },
  { name: 'Ahmedabad West Hub', city: 'Ahmedabad', pincode: '380015', isOperational: false },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  console.log(`Seeded ${hubs.length} hubs`);

  const agentEmail = 'agent@swiftparcel.in';
  if (!(await Customer.findOne({ email: agentEmail }))) {
    await Customer.create({
      name: 'Delivery Agent',
      email: agentEmail,
      password: await bcrypt.hash('agent123', 10),
      phone: '9000000000',
      role: 'agent',
    });
    console.log('Seeded agent account: agent@swiftparcel.in / agent123');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
