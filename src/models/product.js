const mongoose = require("mongoose");

const productModel = new mongoose.Schema(
  {
    is_deleted: {
      type: Boolean,
      default: false,
      required: true,
    },
    is_archived: {
      type: Boolean,
      default: false,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    stock_quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

productModel.index({
  name: "text",
  description: "text",
  category: "text",
});

module.exports = mongoose.model("Product", productModel);
