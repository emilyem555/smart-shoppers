const User = require("../models/Users");

// make diff functions for specific user info??? 
module.exports = function (router) {
    var userRoute = router.route('/users');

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
        const user = new User({username,email, password});
        // check for an existing user?
        try{
            const result = await user.save();
            return res.status(201).json({message:"ok", data:user});
        } catch (err) {
            return res.status(400).json({message:err.message, data: err });
        }
    });

    userRoute.put(async function (req, res) {
        const {username,email, password} = req.body;
        const user = new User({username,email, password});

        try{
            const result = await user.save();
            return res.status(201).json({message:"ok", data:user});
        } catch (err) {
            return res.status(400).json({message:err.message, data: err });
        }
    });

    return router;
}
