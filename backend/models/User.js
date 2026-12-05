const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
      type: String,
      required: true,
      select: false
     },

    budget: {
       type: Number,
       default: 1000,
       min: 0
    },

    limits: {
       type: Map,
       of: Number,
       default: () => ({ Clothing: 5 })
    },
    interests: {
       type: [String],
       default: () => ["Clothing", "Electronics"]
    }
});

UserSchema.methods.comparePassword = async function (inputPassword) {
    return await bcrypt.compare(inputPassword, this.password);
};

module.exports = mongoose.models.User ||
    mongoose.model("User", UserSchema);