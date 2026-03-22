const productService = require("../../services/products");
const { sendResponse } = require("../../utils/helpers");
const { asyncControllerWrapper } = require("../../utils/wrappers");

const productController = {
  create: asyncControllerWrapper(async (req, res) => {
    const data = await productService.create(req.body);
    sendResponse(201, "Product created successfully", data)(req, res);
  }),

  read: asyncControllerWrapper(async (req, res) => {
    const params = req.sanitizedQuery || req.query;
    const data = await productService.read(params);

    if (params.download) {
      return res
        .status(200)
        .attachment("products.csv")
        .type("text/csv")
        .send(data);
    }

    sendResponse(200, "Products retrieved successfully", data[0])(req, res);
  }),

  readSingle: asyncControllerWrapper(async (req, res) => {
    const data = await productService.readSingle(req.params);
    sendResponse(200, "Product retrieved successfully", data)(req, res);
  }),

  update: asyncControllerWrapper(async (req, res) => {
    const data = await productService.update({ ...req.body, id: req.params.id });
    sendResponse(200, "Product updated successfully", data)(req, res);
  }),

  delete: asyncControllerWrapper(async (req, res) => {
    await productService.delete(req.params);
    sendResponse(200, "Product deleted successfully")(req, res);
  }),
};

module.exports = productController;
