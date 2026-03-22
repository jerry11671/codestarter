const Joi = require("joi");

exports.create = (model) => {
  const schema = Joi.object({
    name: Joi.string().trim().required().messages({
      "any.required": "Name is required.",
      "string.empty": "Name is required.",
    }),
    description: Joi.string().trim().allow("").optional(),
    price: Joi.number().min(0).required().messages({
      "any.required": "Price is required.",
      "number.base": "Price must be a number.",
      "number.min": "Price must be greater than or equal to 0.",
    }),
    category: Joi.string().trim().required().messages({
      "any.required": "Category is required.",
      "string.empty": "Category is required.",
    }),
    stock_quantity: Joi.number().integer().min(0).required().messages({
      "any.required": "Stock quantity is required.",
      "number.base": "Stock quantity must be a number.",
      "number.integer": "Stock quantity must be an integer.",
      "number.min": "Stock quantity must be greater than or equal to 0.",
    }),
  }).unknown(false);

  return schema.validate(model);
};

exports.update = (model) => {
  const schema = Joi.object({
    name: Joi.string().trim().messages({
      "string.empty": "Name cannot be empty.",
    }),
    description: Joi.string().trim().allow(""),
    price: Joi.number().min(0).messages({
      "number.base": "Price must be a number.",
      "number.min": "Price must be greater than or equal to 0.",
    }),
    category: Joi.string().trim().messages({
      "string.empty": "Category cannot be empty.",
    }),
    stock_quantity: Joi.number().integer().min(0).messages({
      "number.base": "Stock quantity must be a number.",
      "number.integer": "Stock quantity must be an integer.",
      "number.min": "Stock quantity must be greater than or equal to 0.",
    }),
  }).unknown(true);

  return schema.validate(model);
};
