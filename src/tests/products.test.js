const productValidation = require("../services/validation/product");
const productService = require("../services/products");

describe("PRODUCTS FEATURE", () => {
  describe("validation", () => {
    it("should validate a correct create payload", () => {
      const payload = {
        name: "Gaming Laptop",
        description: "16GB RAM, 1TB SSD",
        price: 1500,
        category: "Electronics",
        stock_quantity: 5,
      };

      const { error } = productValidation.create(payload);
      expect(error).toBeUndefined();
    });

    it("should fail create validation when required fields are missing", () => {
      const payload = {
        description: "Missing required fields",
      };

      const { error } = productValidation.create(payload);
      expect(error).toBeDefined();
    });

    it("should validate a correct update payload", () => {
      const payload = {
        name: "Updated Product Name",
        price: 199.99,
        stock_quantity: 10,
      };

      const { error } = productValidation.update(payload);
      expect(error).toBeUndefined();
    });

    it("should fail update validation for invalid stock_quantity", () => {
      const payload = {
        stock_quantity: -1,
      };

      const { error } = productValidation.update(payload);
      expect(error).toBeDefined();
    });
  });

  describe("service hooks", () => {
    it("should return default query filters", () => {
      const query = productService._getDefaultQuery();
      expect(query).toEqual({ is_deleted: false, is_archived: false });
    });

    it("should build search stage for product fields", () => {
      const stage = productService._buildSearchStage("phone");

      expect(stage).toHaveProperty("$match");
      expect(stage.$match).toHaveProperty("$or");
      expect(stage.$match.$or).toHaveLength(3);
      expect(Object.keys(stage.$match.$or[0])[0]).toBe("name");
      expect(Object.keys(stage.$match.$or[1])[0]).toBe("description");
      expect(Object.keys(stage.$match.$or[2])[0]).toBe("category");
    });

    it("should return projection fields for non-download reads", () => {
      const projection = productService._getProjectionFields(false);

      expect(projection).toHaveProperty("date", "$createdAt");
      expect(projection).toHaveProperty("name", 1);
      expect(projection).toHaveProperty("description", 1);
      expect(projection).toHaveProperty("price", 1);
      expect(projection).toHaveProperty("category", 1);
      expect(projection).toHaveProperty("stock_quantity", 1);
    });
  });
});
