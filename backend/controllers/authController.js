const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// shape returned to the client: never includes the password hash
const publicCustomer = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });

// POST /api/v1/auth/register  (role is always 'customer')
async function register(req, res) {
  const { name, email, password, phone } = req.body || {};
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const hash = await bcrypt.hash(password, 10);
  const customer = await Customer.create({ name, email, phone, password: hash, role: 'customer' });

  res.status(201).json({ success: true, customer: publicCustomer(customer) });
}

// POST /api/v1/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: customer._id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

  res.status(200).json({ success: true, token, customer: publicCustomer(customer) });
}

module.exports = { register, login };
