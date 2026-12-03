
const mongoose = require("mongoose");
const User = require("../models/Users.js");

const categories = [
    "Clothing",
    "Electronics",
    "Books",
    "Health",
    "Home",
    "Beauty",
    "Sports",
    "Food & Drink",
    "Accessories",
    "Shoes"
];

module.exports = function (router) {

    router.options(
        ["/me", "/me/preferences"],
        function (req, res) {
            return res.sendStatus(204);
        }
    );

    router.use(function (req, res, next) {
        if (!mongoose.isObjectIdOrHexString(req.user?._id)) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        next();
    });

    router.get("/me", async function (req, res) {
        try {
            const user = await User.findById(req.user._id)
                .select("username email budget limits interests");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            return res.status(200).json(user);

        } catch (error) {
            return res.status(500).json({
                message: "Could not retrieve user preferences"
            });
        }
    });

    router.put("/me/preferences", async function (req, res) {
        try {
            const { budget, limits, interests } = req.body || {};

            // Validate monthly budget
            if (!Number.isFinite(budget) || budget < 0) {
                return res.status(400).json({
                    message: "Invalid budget"
                });
            }

            if (!limits || typeof limits !== "object" ||
                Array.isArray(limits)) {
                return res.status(400).json({
                    message: "Invalid purchase limits"
                });
            }

            for (const [category, value] of Object.entries(limits)) {
                if (
                    !categories.includes(category) ||
                    !Number.isInteger(value) ||
                    value < 0
                ) {
                    return res.status(400).json({
                        message: "Invalid purchase limit"
                    });
                }
            }

            if (
                !Array.isArray(interests) ||
                !interests.every(item => categories.includes(item))
            ) {
                return res.status(400).json({
                    message: "Invalid shopping interests"
                });
            }

            const user = await User.findByIdAndUpdate(
                req.user._id,
                {
                    $set: {
                        budget,
                        limits,
                        interests: [...new Set(interests)]
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            ).select("username email budget limits interests");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }
            return res.status(200).json(user);
        } catch (error) {
            return res.status(500).json({
                message: "Could not update user preferences"
            });
        }
    });

    return router;
};