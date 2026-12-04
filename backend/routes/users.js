// adapted from mp3
const bcrypt = require("bcrypt");
const User = require("../models/User");

// make diff functions for specific user info??? 
module.exports = function (router) {
    var userRoute = router.route('/');
    var signInRoute = router.route('/signin');
    var userIdRoute = router.route('/:id');

    // for userid, its req.params.id
    userRoute.get(async function (req, res) {
        const filter = req.query.where
            ? JSON.parse(req.query.where)
            : {};
        let query = User.find(filter); 

        try {
            const result = await query.exec();
            res.status(200).json({ message:"Ok", data: result});
        } catch (err) {
            res.status(500).json({message:err.message, data: err });
        }
    });

    userRoute.post(async function (req, res) {
        const {username,email, password} = req.body;
        // check for an existing user?
        // hash the password? or pass a hashed password
        try{
            const hashedPassword = await bcrypt.hash(password, 12);

            const user = new User({
                username,
                email,
                password: hashedPassword
            });
            
            const result = await user.save();
            return res.status(201).json({message:"ok", data: {
                _id: result._id,
                username: result.username,
                email: result.email
            }});
        } catch (err) {
            return res.status(400).json({message:err.message, data: err });
        }
    });

    signInRoute.post(async function (req, res) {
        const { username, password } = req.body;

        try {
            const user = await User.findOne({ username }).select("+password");

            if (!user || !(await user.comparePassword(password))) {
                return res.status(401).json({
                    message: "Invalid username or password"
                });
            }

            return res.status(200).json({
                message: "Login successful",
                data: {
                    _id: user._id,
                    username: user.username,
                    email: user.email
                }
            });

        } catch (err) {
            return res.status(500).json({ message: err.message });
        }
    });

     userIdRoute.get(async function (req, res) {
        const userId = req.params.id;
        let query = User.findById(userId); 
        try {
            const result = await query.exec();
            if (!result) {
                res.status(404).json({ message: "User not found" });
            } else {
                res.status(200).json({ message:"Ok", data: result});
            }
            
        } catch (err) {
            res.status(500).json({message:err.message, data: err });
        }
    });

    
    userIdRoute.put(async function (req, res) {
        const userId = req.params.id;
        const query = User.findByIdAndUpdate(userId, req.body, { new: true, runValidators: true });
        try {
            const result = await query.exec();
            if (!result) {
                res.status(404).json({ message: "User not found" });
            } else {
                res.status(200).json({ message:"Ok", data: result});
            }
        } catch (err) {
            res.status(500).json({message:err.message, data: err });
        }
    });

     userIdRoute.delete(async function (req, res) {
        const userId = req.params.id;
        const query = User.findByIdAndDelete(userId);
        try {
            const result = await query.exec();
            if (!result) {
                res.status(404).json({ message: "User not found" });
            } else {
                res.status(204).send();
            }
        } catch (err) {
            res.status(404).json({message:err.message, data: err });
        }
    });

    return router;
}
