module.exports = function (router) {
  router.get("/", async function (req, res) {
    try {
      // Fetch products from DummyJSON
      const response = await fetch("https://dummyjson.com/products?limit=0");

      if (!response.ok) {
        throw new Error(`HTTP error: Status: ${response.status}`);
      }

      const data = await response.json();
      return res.json(data);
    } catch (error) {
      console.error(error);
      return res.status(502).json({
        message: "Failed to fetch products",
      });
    }
  });
  return router;
};
