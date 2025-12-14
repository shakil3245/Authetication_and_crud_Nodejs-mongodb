const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization; //Authorization Header চেক করা
  
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ message: 'Authorization header missing or malformed' });

  const token = authHeader.split(' ')[1]; // এখানে শুধু <token> অংশটি বের করা হচ্ছে

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);//টোকেনটি আসল কিনা

    const user = await User.findById(payload.id).select('-password');// -password(minus)পাসওয়ার্ড রেসপন্সে পাঠানো হচ্ছে না (সিকিউরিটির জন্য)

    if (!user) return res.status(401).json({ message: 'User not found' });
    
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = auth;


//এই auth middleware–এর মূল লক্ষ্য (goal) হলো API রুটগুলোকে সুরক্ষিত করা এবং নিশ্চিত করা যে শুধু বৈধ (authorized) ইউজারই প্রোটেক্টেড রুটে অ্যাক্সেস করতে পারে।