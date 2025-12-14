const { Model } = require('mongoose');
const Item = require('../models/Item');

exports.createItem = async (req, res) => {
  try {
    const { title, description, price } = req.body;
    const item = await Item.create({ title, description, price, owner: req.user._id });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getItems = async (req, res) => {
  try {
    const filter = {};
    if (req.query.mine === 'true') filter.owner = req.user._id; //শুধু লগইন করা ইউজারের আইটেমগুলো আসবে
    const items = await Item.find(filter).populate('owner', 'name email'); //.populate('owner', 'name email'), owner ফিল্ডে থাকা user ID দিয়ে ইউজারের name ও email আনা হচ্ছে

    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name email');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });//আইটেম না পাওয়া গেলে
    if (!item.owner.equals(req.user._id)) return res.status(403).json({ message: 'Forbidden' }); //মালিকানা যাচাই (Authorization)

    const { title, description, price } = req.body; 
    
    //শুধু তখনই item অবজেক্টের মান আপডেট করা, যখন নতুন মানটি undefined না হয়।
    if (title !== undefined) item.title = title;
    if (description !== undefined) item.description = description;
    if (price !== undefined) item.price = price;

    await item.save();
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (!item.owner.equals(req.user._id)) return res.status(403).json({ message: 'Forbidden' });

    await item.remove();
    res.json({ message: 'Item deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
