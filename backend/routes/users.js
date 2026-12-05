
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../models/User");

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

const sessions = new Map();
const SESSION_DURATION = 8 * 60 * 60 * 1000;

function createSession(userId) {
    const now = Date.now();

    for (const [token, session] of sessions) {
        if (session.expiresAt <= now) {
            sessions.delete(token);
        }
    }

    const accessToken = crypto.randomBytes(32).toString("hex");

    sessions.set(accessToken, {
        userId: String(userId),
        expiresAt: now + SESSION_DURATION
    });

    return accessToken;
}

function authenticate(req, res, next) {
    const header = req.headers.authorization || "";
    const match = header.match(/^Bearer\s+(\S+)$/i);
    const token = match?.[1];

    const session = sessions.get(token);

    if (!session || session.expiresAt <= Date.now()) {
        sessions.delete(token);

        return res.status(401).json({
            message: "Please sign in again"
        });
    }

    req.user = { _id: session.userId };
    req.accessToken = token;

    next();
}

function validateUser(req, res, next) {
    const userId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(userId)) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }

    if (String(req.user._id) !== userId.toLowerCase()) {
        return res.status(403).json({
            message: "Access denied"
        });
    }

    next();
}

function publicUser(user) {
    const data = user.toObject({
        flattenMaps: true
    });

    return {
        _id: data._id,
        username: data.username,
        email: data.email,
        budget: data.budget,
        limits: data.limits,
        interests: data.interests
    };
}

module.exports = function (router) {

    router.post("/", async function (req, res) {
        try {
            const {
                username,
                email,
                password
            } = req.body || {};

            if (
                typeof username !== "string" ||
                !username.trim() ||
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
                typeof password !== "string" ||
                password.length < 8 ||
                Buffer.byteLength(password, "utf8") > 72
            ) {
                return res.status(400).json({
                    message: "Invalid signup information"
                });
            }

            const hashedPassword = await bcrypt.hash(
                password,
                12
            );

            const user = new User({
                username: username.trim(),
                email: email.trim(),
                password: hashedPassword
            });

            const result = await user.save();

            return res.status(201).json({
                message: "Ok",
                data: publicUser(result),
                accessToken: createSession(result._id)
            });

        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    message: "duplicate username or email"
                });
            }

            console.error(error);

            return res.status(400).json({
                message: "Signup failed"
            });
        }
    });

    router.post("/signin", async function (req, res) {
        try {
            const {
                username,
                password
            } = req.body || {};

            if (
                typeof username !== "string" ||
                typeof password !== "string"
            ) {
                return res.status(400).json({
                    message: "Invalid signin information"
                });
            }

            const user = await User.findOne({
                username: username.trim()
            }).select("+password");

            if (
                !user ||
                !(await user.comparePassword(password))
            ) {
                return res.status(401).json({
                    message: "Invalid username or password"
                });
            }

            return res.status(200).json({
                message: "Login successful",
                data: publicUser(user),
                accessToken: createSession(user._id)
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Signin failed"
            });
        }
    });

    router.post("/logout", authenticate, function (req, res) {
        sessions.delete(req.accessToken);

        return res.status(204).send();
    });

    async function getUser(req, res) {
        try {
            const user = await User.findById(req.params.id)
                .select("username email budget limits interests");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            return res.status(200).json({
                message: "Ok",
                data: publicUser(user)
            });

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Could not retrieve user"
            });
        }
    }

    router.get(
        "/:id",
        authenticate,
        validateUser,
        getUser
    );

    router.get(
        "/:id/preferences",
        authenticate,
        validateUser,
        getUser
    );

    router.put(
        "/:id/preferences",
        authenticate,
        validateUser,
        async function (req, res) {
            try {
                const {
                    budget,
                    limits,
                    interests
                } = req.body || {};


                if (!Number.isFinite(budget) || budget < 0) {
                    return res.status(400).json({
                        message: "Invalid budget"
                    });
                }

                if (
                    !limits ||
                    typeof limits !== "object" ||
                    Array.isArray(limits)
                ) {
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
                    req.params.id,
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

                return res.status(200).json({
                    message: "Ok",
                    data: publicUser(user)
                });

            } catch (error) {
                console.error(error);

                return res.status(500).json({
                    message: "Could not update user preferences"
                });
            }
        }
    );

    router.delete(
        "/:id",
        authenticate,
        validateUser,
        async function (req, res) {
            try {
                const user = await User.findByIdAndDelete(
                    req.params.id
                );

                if (!user) {
                    return res.status(404).json({
                        message: "User not found"
                    });
                }

                for (const [token, session] of sessions) {
                    if (session.userId === String(user._id)) {
                        sessions.delete(token);
                    }
                }

                return res.status(204).send();

            } catch (error) {
                console.error(error);

                return res.status(500).json({
                    message: "Could not delete user"
                });
            }
        }
    );

    return router;
};

module.exports.authenticate = authenticate;
module.exports.validateUser = validateUser;
