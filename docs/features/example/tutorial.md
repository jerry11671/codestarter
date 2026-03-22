# Tutorial: Building the Example Feature

## What You'll Learn
- How to create a complete CRUD feature following SGS standards
- How to extend BaseService for consistent operations
- How to implement Joi validation schemas
- How to add authentication middleware to routes
- How to structure controllers with proper error handling

## Prerequisites
- Basic understanding of Node.js and Express
- Familiarity with MongoDB and Mongoose
- Understanding of JWT authentication

## Step 1: Create the Model

First, create the example model in `src/models/example.js`:

```javascript
const mongoose = require("mongoose");

const exampleSchema = new mongoose.Schema(
  {
    status: { type: Boolean, default: true, required: true },
    is_deleted: { type: Boolean, default: false, required: true },
    is_archived: { type: Boolean, default: false, required: true },
    name: { type: String, trim: true, required: true },
    description: { type: String, trim: true },
    category: { type: String, trim: true, required: true },
    priority: { 
      type: String, 
      enum: ["LOW", "MEDIUM", "HIGH"], 
      default: "MEDIUM" 
    },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Add text indexes for search functionality
exampleSchema.index({
  name: "text",
  description: "text",
  category: "text",
  priority: "text",
});

module.exports = mongoose.model("Example", exampleSchema);
```

**Key Points:**
- Always include `status`, `is_deleted`, `is_archived` for soft delete support
- Use `timestamps: true` for automatic `createdAt` and `updatedAt`
- Add text indexes for searchable fields
- Use proper data types and validation

## Step 2: Update Models Index

Add the new model to `src/models/index.js`:

```javascript
const exampleModel = require("./example");

module.exports = {
  exampleModel,
  // ... other models
};
```

## Step 3: Create Validation Schema

Create `src/services/validation/example.js`:

```javascript
const Joi = require("joi");

exports.create = (model) => {
  const schema = Joi.object({
    name: Joi.string().required().trim().min(3).max(100).messages({
      "string.empty": "Name is required",
      "string.min": "Name must be at least 3 characters",
      "string.max": "Name cannot exceed 100 characters",
      "any.required": "Name is required",
    }),
    description: Joi.string().optional().trim().max(500),
    category: Joi.string().required().trim().messages({
      "string.empty": "Category is required",
      "any.required": "Category is required",
    }),
    priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").optional(),
    user_id: Joi.string().optional(),
  }).unknown(true);

  return schema.validate(model);
};

exports.update = (model) => {
  const schema = Joi.object({
    id: Joi.string().required().messages({
      "string.empty": "ID is required",
      "any.required": "ID is required",
    }),
    name: Joi.string().optional().trim().min(3).max(100),
    description: Joi.string().optional().trim().max(500),
    category: Joi.string().optional().trim(),
    priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").optional(),
  }).unknown(true);

  return schema.validate(model);
};

exports.readSingle = (model) => {
  const schema = Joi.object({
    id: Joi.string().required().messages({
      "string.empty": "ID is required",
      "any.required": "ID is required",
    }),
  }).unknown(true);

  return schema.validate(model);
};
```

**Key Points:**
- Separate validation for `create`, `update`, and `readSingle`
- Use descriptive error messages
- Include length and format validations
- Use `unknown(true)` to allow additional fields

## Step 4: Create the Service

Create `src/services/examples.js`:

```javascript
const { exampleModel } = require("../models");
const validation = require("./validation/example");
const BaseService = require("./base");
const helpers = require("../utils/helpers");

class ExampleService extends BaseService {
  constructor() {
    super(exampleModel, validation);
  }

  // Override default query to add custom filters
  _getDefaultQuery() {
    return {
      is_deleted: false,
      is_archived: false,
    };
  }

  // Override search to customize searchable fields
  _buildSearchStage(searchTerm) {
    const searchRegex = new RegExp(helpers.escapeRegex(searchTerm), "i");
    return {
      $match: {
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { priority: searchRegex },
        ],
      },
    };
  }

  // Override projection for CSV downloads
  _getProjectionFields(download) {
    return {
      date: download
        ? { $dateToString: { date: "$createdAt", format: "%d-%m-%Y %H:%M" } }
        : "$createdAt",
      name: 1,
      description: 1,
      category: 1,
      priority: 1,
      status: 1,
      user_id: 1,
    };
  }

  // Add lookups for related data
  _getLookups() {
    return [
      {
        $lookup: {
          from: "users",
          localField: "user_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
    ];
  }
}

module.exports = new ExampleService();
```

**Key Points:**
- Extend `BaseService` for consistent CRUD operations
- Override methods to customize behavior
- Export as instance, not class
- Use proper aggregation for lookups

## Step 5: Create the Controller

Create `src/controllers/examples/index.js`:

```javascript
const ExampleService = require("../../services/examples");
const { sendResponse } = require("../../utils/helpers");
const { asyncControllerWrapper } = require("../../utils/wrappers");

const exampleController = {
  create: asyncControllerWrapper(async (req, res) => {
    const example = await ExampleService.create({
      ...req.body,
      user_id: req.user.currentUser._id,
    });
    sendResponse(201, "Example created successfully", example)(req, res);
  }),

  readAll: asyncControllerWrapper(async (req, res) => {
    const params = req.sanitizedQuery;
    const examples = await ExampleService.read(params);

    if (params.download) {
      res.attachment("examples.csv").type("text/csv");
      return res.status(200).send(examples);
    }

    sendResponse(200, "Examples retrieved successfully", examples)(req, res);
  }),

  readSingle: asyncControllerWrapper(async (req, res) => {
    const example = await ExampleService.readSingle({ id: req.params.id });
    sendResponse(200, "Example retrieved successfully", example)(req, res);
  }),

  update: asyncControllerWrapper(async (req, res) => {
    const example = await ExampleService.update({
      ...req.body,
      id: req.params.id,
    });
    sendResponse(200, "Example updated successfully", example)(req, res);
  }),

  delete: asyncControllerWrapper(async (req, res) => {
    await ExampleService.delete({ id: req.params.id });
    sendResponse(200, "Example deleted successfully")(req, res);
  }),
};

module.exports = exampleController;
```

**Key Points:**
- Use PascalCase for service imports
- Wrap all methods with `asyncControllerWrapper`
- Use `sendResponse` for consistent responses
- Handle CSV downloads in `readAll`

## Step 6: Create Routes

Create `src/routes/v1/examples.js`:

```javascript
const router = require("express").Router();
const { isLoggedIn, isLoggedInAdmin } = require("../../middleware/auth");
const exampleController = require("../../controllers/examples");

// Public routes
router.get("/", exampleController.readAll);
router.get("/:id", exampleController.readSingle);

// Protected routes
router.post("/", isLoggedIn, exampleController.create);
router.put("/:id", isLoggedIn, exampleController.update);
router.delete("/:id", isLoggedIn, exampleController.delete);

module.exports = router;
```

Update `src/routes/index.js`:
```javascript
const examplesRouter = require("./v1/examples");
router.use("/v1/examples", examplesRouter);
```

## Step 7: Create Tests

Create `src/tests/examples.test.js`:

```javascript
const request = require("supertest");
const app = require("../app");
const { setupTestDB, teardownTestDB, generateToken } = require("./helpers");

describe("Examples API", () => {
  let authToken;
  let exampleId;

  beforeAll(async () => {
    await setupTestDB();
    authToken = generateToken({ _id: "user_id", type: "User" });
  });

  afterAll(async () => await teardownTestDB());

  describe("POST /api/v1/examples", () => {
    it("should create a new example", async () => {
      const res = await request(app)
        .post("/api/v1/examples")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          name: "Test Example",
          description: "Test description",
          category: "Testing",
          priority: "HIGH",
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe("Example created successfully");
      expect(res.body.data).toHaveProperty("_id");
      exampleId = res.body.data._id;
    });
  });

  describe("GET /api/v1/examples", () => {
    it("should retrieve all examples with pagination", async () => {
      const res = await request(app).get("/api/v1/examples");

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("data");
      expect(res.body.data).toHaveProperty("metadata");
    });
  });
});
```

## Conclusion

You've successfully created a complete CRUD feature following SGS standards. The example feature includes:

- ✅ Model with soft delete support
- ✅ Joi validation schemas
- ✅ Service extending BaseService
- ✅ Controller with proper error handling
- ✅ Routes with authentication
- ✅ Comprehensive tests

This pattern can be replicated for any new feature in the system.