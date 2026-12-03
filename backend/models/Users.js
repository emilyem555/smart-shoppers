const mongoose = require("mongoose");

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
        required: true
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

module.exports = mongoose.models.User ||
    mongoose.model("User", UserSchema);