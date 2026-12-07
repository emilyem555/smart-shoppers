// some sources for get/delete portions:
// GET + DELETE wishlist routes modeled off the POST route 
// GET/DELETE adapted from 14_restfulapis lecture slides
// find/findOne adapted from 13_mongodb slides
// deleteOne from Mongoose Model docs: https://mongoosejs.com/docs/api/model.html
// CastError from Mongoose Query Casting docs : https://mongoosejs.com/docs/tutorials/query_casting.html
// req.params from Express Routing guide: https://expressjs.com/en/guide/routing.html

const Wishlist = require("../models/Wishlist");
const { authenticate } = require("./users");
const mongoose = require("mongoose");

module.exports = function (router) {
  router.post("/", authenticate, async function (req, res) {
    try {
      // Get user ID
      const userId = req.user._id;

      // Get product information
      const productId = req.body.productId;
      const name = req.body.name;
      const price = req.body.price;
      const image = req.body.image;
      const category = req.body.category;

      // Validate info
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof image !== "string" ||
        !image.trim() ||
        typeof category !== "string" ||
        !category.trim() ||
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        return res.status(400).json({
          message: "Invalid product information",
        });
      }

      // Duplicate check
      const productExisting = await Wishlist.findOne({
        userId: userId,
        productId: productId,
      });

      if (productExisting) {
        return res.status(409).json({
          message: "Product is already in wishlist!",
        });
      }

      // Create wishlist item
      const wistlistItem = new Wishlist({
        userId: userId,
        productId: productId,
        name: name,
        price: price,
        image: image,
        category: category,
      });

      // Save to MongoDB
      const result = await wistlistItem.save();

      // Return response
      return res.status(201).json({
        message: "Item added to the wishlist!",
        data: result,
      });
    } catch (error) {
      // Handle duplicate key error
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Product already in wishlist",
        });
      }

      console.error(error);

      return res.status(500).json({
        message: "Failed to add product to wishlist",
      });
    }
  });
  // modeling off above and the aforementioned docs
  router.get("/", authenticate, async function (req, res) {
    try {
      // get user ID
      const userId = req.user._id;

      // find user's wishlist items
      const wishlistItems = await Wishlist.find({ userId: userId });

      // return response
      return res.status(200).json({
        message: "Wishlist found!",
        data: wishlistItems,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        message: "Failed to get wishlist",
      });
    }
  });

  router.delete("/:id", authenticate, async function (req, res) {
    try {
      // get user ID and wishlist item ID
      const userId = req.user._id;
      const itemId = req.params.id;

      // find item only if it belongs to this user
      const itemExisting = await Wishlist.findOne({
        _id: itemId,
        userId: userId,
      });

      if (!itemExisting) {
        return res.status(404).json({
          message: "Item not found in wishlist",
        });
      }

      // delete from MongoDB
      await Wishlist.deleteOne({ _id: itemId });

      return res.status(200).json({
        message: "Item removed from wishlist!",
        data: itemExisting,
      });
    } catch (error) {
      // invalid item ID
      if (error instanceof mongoose.CastError) {
        return res.status(404).json({
          message: "Item not found in wishlist",
        });
      }

      console.error(error);

      return res.status(500).json({
        message: "Failed to remove item from wishlist",
      });
    }
  });

  return router;
};
