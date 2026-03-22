# How-to Guide: Example Feature

## How to Add a New Field

### 1. Update the Model
Add the field to `src/models/example.js`:
```javascript
const exampleSchema = new mongoose.Schema({
  // existing fields...
  newField: { type: String, trim: true, required: true },
});
```

### 2. Update Validation
Add validation in `src/services/validation/example.js`:
```javascript
exports.create = (model) => {
  const schema = Joi.object({
    // existing validations...
    newField: Joi.string().required().messages({
      "string.empty": "New field is required",
      "any.required": "New field is required",
    }),
  }).unknown(true);
};
```

### 3. Update Service Projection
Modify `_getProjectionFields()` in `src/services/examples.js`:
```javascript
_getProjectionFields(download) {
  return {
    // existing fields...
    newField: 1,
  };
}
```

## How to Filter Examples by Category

### Using Query Parameters
```javascript
// GET /api/v1/examples?category=Technology
const examples = await ExampleService.read({ category: "Technology" });
```

### Custom Filter Method
Add to `src/services/examples.js`:
```javascript
getByCategory = asyncLibWrapper(async (category) => {
  return await this.read({ category });
});
```

## How to Add Custom Search Fields

Override `_buildSearchStage()` in the service:
```javascript
_buildSearchStage(searchTerm) {
  const searchRegex = new RegExp(helpers.escapeRegex(searchTerm), "i");
  return {
    $match: {
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { priority: searchRegex },
        { newField: searchRegex }, // Add new searchable field
      ],
    },
  };
}
```

## How to Export Examples to CSV

### Using Built-in Export
```javascript
// GET /api/v1/examples?download=true
// Automatically handled by BaseService
```

### Custom CSV Fields
Override `_getProjectionFields()` for download:
```javascript
_getProjectionFields(download) {
  if (download) {
    return {
      date: { $dateToString: { date: "$createdAt", format: "%d-%m-%Y" } },
      name: 1,
      category: 1,
      priority: 1,
      status: { $cond: { if: "$status", then: "Active", else: "Inactive" } },
    };
  }
  // regular projection...
}
```

## How to Add Pagination

### Default Pagination
```javascript
// GET /api/v1/examples?pageNo=1&limitNo=10
// Automatically handled by BaseService
```

### Custom Page Size
```javascript
// GET /api/v1/examples?pageNo=2&limitNo=25
const examples = await ExampleService.read({
  pageNo: 2,
  limitNo: 25,
});
```

## How to Sort Examples

### By Creation Date (Default)
```javascript
// GET /api/v1/examples?filter=createdAt&order=-1
// -1 = descending, 1 = ascending
```

### By Custom Field
```javascript
// GET /api/v1/examples?filter=name&order=1
// Sort by name ascending
```

## How to Filter by Date Range

```javascript
// GET /api/v1/examples?fromDate=2024-01-01&toDate=2024-12-31
const examples = await ExampleService.read({
  fromDate: "2024-01-01",
  toDate: "2024-12-31",
  dateField: "createdAt", // optional, defaults to createdAt
});
```

## How to Add Authentication to Endpoints

### Require Login
```javascript
// In src/routes/v1/examples.js
router.post("/", isLoggedIn, exampleController.create);
```

### Require Admin Access
```javascript
router.delete("/:id", isLoggedInAdmin, exampleController.delete);
```

### Require Super Admin
```javascript
const { isLoggedInSuperAdmin } = require("../../middleware/auth");
router.post("/admin-only", isLoggedInSuperAdmin, exampleController.adminMethod);
```

## How to Add Rate Limiting

```javascript
const { isRateLimited } = require("../../middleware/auth");
router.post("/", isRateLimited, isLoggedIn, exampleController.create);
```

## How to Handle File Uploads

### 1. Add Upload Middleware
```javascript
const upload = require("../../middleware/upload");
router.post("/upload", isLoggedIn, upload.single("file"), exampleController.upload);
```

### 2. Add Upload Controller Method
```javascript
upload: asyncControllerWrapper(async (req, res) => {
  const fileUrl = req.file.location; // S3 URL
  const example = await ExampleService.create({
    ...req.body,
    file_url: fileUrl,
    user_id: req.user.currentUser._id,
  });
  sendResponse(201, "Example uploaded successfully", example)(req, res);
}),
```

## How to Add Custom Business Logic

### 1. Add Method to Service
```javascript
// In src/services/examples.js
getHighPriorityExamples = asyncLibWrapper(async () => {
  return await this.model.find({
    ...this._getDefaultQuery(),
    priority: "HIGH",
  }).lean();
});
```

### 2. Add Controller Method
```javascript
// In src/controllers/examples/index.js
getHighPriority: asyncControllerWrapper(async (req, res) => {
  const examples = await ExampleService.getHighPriorityExamples();
  sendResponse(200, "High priority examples retrieved", examples)(req, res);
}),
```

### 3. Add Route
```javascript
// In src/routes/v1/examples.js
router.get("/high-priority", exampleController.getHighPriority);
```

## How to Add Validation for Updates

### Partial Updates (PATCH)
```javascript
exports.partialUpdate = (model) => {
  const schema = Joi.object({
    id: Joi.string().required(),
    name: Joi.string().optional().trim().min(3).max(100),
    description: Joi.string().optional().trim().max(500),
    // Only include fields that can be updated
  }).unknown(true);

  return schema.validate(model);
};
```

## How to Add Soft Delete Recovery

### 1. Add Recovery Method to Service
```javascript
recover = asyncLibWrapper(async ({ id }) => {
  const example = await this.model.findByIdAndUpdate(
    id,
    { $set: { is_deleted: false } },
    { new: true }
  );
  if (!example) throw new AppError(404, "Example not found");
  return example;
});
```

### 2. Add Controller Method
```javascript
recover: asyncControllerWrapper(async (req, res) => {
  const example = await ExampleService.recover({ id: req.params.id });
  sendResponse(200, "Example recovered successfully", example)(req, res);
}),
```

## How to Add Archiving

### Archive Method
```javascript
archive = asyncLibWrapper(async ({ id }) => {
  const example = await this.model.findByIdAndUpdate(
    id,
    { $set: { is_archived: true } },
    { new: true }
  );
  if (!example) throw new AppError(404, "Example not found");
  return example;
});
```

## How to Debug Common Issues

### "Record not found" Error
- Check if record exists in database
- Verify `is_deleted: false` and `is_archived: false`
- Ensure correct ObjectId format

### Validation Errors
- Check Joi schema matches request body
- Verify required fields are present
- Check data types and constraints

### Authentication Errors
- Verify JWT token is valid
- Check token expiration
- Ensure proper middleware order