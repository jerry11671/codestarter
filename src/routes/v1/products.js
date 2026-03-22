const router = require("express").Router();
const { isLoggedIn } = require("../../middleware/auth");
const productController = require("../../controllers/products");

router.post("/", isLoggedIn, productController.create);
router.get("/", isLoggedIn, productController.read);
router.get("/:id", isLoggedIn, productController.readSingle);
router.patch("/:id", isLoggedIn, productController.update);
router.delete("/:id", isLoggedIn, productController.delete);

module.exports = router;
