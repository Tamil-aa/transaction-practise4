const mongoose = require("mongoose");
const User = require("../models/User");

exports.transferMoney = async (req, res) => {
  const { from, to, amount } = req.body;

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const sender = await User.findOne({ name: from }).session(session);
    if (!sender || sender.balance < amount) {
      throw new Error("Insufficient Balance");
    }

    // deduct
    await User.updateOne(
      { name: from },
      { $inc: { balance: -amount } },
      { session }
    );

    // add
    await User.updateOne(
      { name: to },
      { $inc: { balance: amount } },
      { session }
    );

    await session.commitTransaction();

    res.json({ message: "Transaction Success" });

  } catch (err) {
    await session.abortTransaction();
    res.status(500).json({ message: "Transaction Failed"});
  } finally {
    session.endSession();
  }
};