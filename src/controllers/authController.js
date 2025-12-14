const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');



const SALT_ROUNDS = 10; //পাসওয়ার্ড হ্যাশ করার সময় কতবার encryption হবে |সংখ্যা যত বেশি → সিকিউরিটি বেশি (কিন্তু ধীর)

//Token তৈরির ফাংশন
const signToken = (user) => {
  return jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

//Register (নতুন ইউজার তৈরি)
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body; //রিকোয়েস্ট থেকে ডাটা নেওয়া
    //নাম / ইমেইল / পাসওয়ার্ড না থাকলে → 400 Bad Request
    if (!name || !email || !password) 
      return res.status(400).json({ message: 'Name, email and password are required' });

    const existing = await User.findOne({ email }); //ইমেইল আগেই আছে কিনা চেক

    if (existing) return res.status(409).json({ message: 'Email already in use' }); //একই ইমেইল থাকলে → 409 Conflict

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);//পাসওয়ার্ড হ্যাশ করা

    const user = await User.create({ name, email, password: hashed });//নতুন ইউজার তৈরি
    const token = signToken(user);//Token তৈরি করা

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

//Login (ইউজার লগইন)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email });//ইউজার খোঁজা
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);//পাসওয়ার্ড মিলানো
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);//Token তৈরি করা

    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });//সফল লগইন রেসপন্স
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
