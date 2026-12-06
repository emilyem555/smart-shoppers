const Wishlist = require("../models/Wishlist");
const { authenticate } = require("./users");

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

  return router;
};
