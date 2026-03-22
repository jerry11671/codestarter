const { productModel } = require("../models");
const validation = require("./validation/product");
const BaseService = require("./base");
const helpers = require("../utils/helpers");

class ProductService extends BaseService {
  constructor() {
    super(productModel, validation);
  }

  _getProjectionFields(download) {
    return {
      date: download
        ? {
            $dateToString: {
              date: "$createdAt",
              format: "%d-%m-%Y %H:%M",
            },
          }
        : "$createdAt",
      name: 1,
      description: 1,
      price: 1,
      category: 1,
      stock_quantity: 1,
    };
  }

  _getDefaultQuery() {
    return {
      is_deleted: false,
      is_archived: false,
    };
  }

  _buildSearchStage(searchTerm) {
    const searchRegex = new RegExp(helpers.escapeRegex(searchTerm), "i");

    return {
      $match: {
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
        ],
      },
    };
  }
}

module.exports = new ProductService();
