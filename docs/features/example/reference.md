# Reference: Example API

## Base URL
```
/api/v1/examples
```

## Authentication
Most endpoints require JWT authentication via `Authorization: Bearer <token>` header.

---

## Endpoints

### POST /api/v1/examples
Create a new example.

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "name": "string (required, 3-100 chars)",
  "description": "string (optional, max 500 chars)",
  "category": "string (required)",
  "priority": "string (optional, enum: LOW|MEDIUM|HIGH, default: MEDIUM)"
}
```

**Response (201):**
```json
{
  "status": 201,
  "message": "Example created successfully",
  "data": {
    "_id": "507f191e810c19729de860ea",
    "name": "Sample Example",
    "description": "This is a sample",
    "category": "Technology",
    "priority": "HIGH",
    "status": true,
    "is_deleted": false,
    "is_archived": false,
    "user_id": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400` - Validation error
- `401` - Authentication required
- `500` - Server error

---

### GET /api/v1/examples
Retrieve all examples with pagination, filtering, and search.

**Authentication:** None

**Query Parameters:**
```
pageNo: number (default: 1) - Page number
limitNo: number (default: 10) - Items per page
filter: string (default: "createdAt") - Sort field
order: string (default: "-1") - Sort order (-1 desc, 1 asc)
search: string - Search term (searches name, description, category, priority)
category: string - Filter by category
priority: string - Filter by priority (LOW|MEDIUM|HIGH)
status: boolean - Filter by status
fromDate: string (ISO date) - Start date filter
toDate: string (ISO date) - End date filter
dateField: string (default: "createdAt") - Field for date filtering
download: boolean - Export as CSV
```

**Example Requests:**
```
GET /api/v1/examples
GET /api/v1/examples?pageNo=2&limitNo=20
GET /api/v1/examples?search=technology
GET /api/v1/examples?category=Technology&priority=HIGH
GET /api/v1/examples?fromDate=2024-01-01&toDate=2024-12-31
GET /api/v1/examples?download=true
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Examples retrieved successfully",
  "data": {
    "metadata": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "pages": 10
    },
    "data": [
      {
        "_id": "507f191e810c19729de860ea",
        "name": "Sample Example",
        "description": "This is a sample",
        "category": "Technology",
        "priority": "HIGH",
        "status": true,
        "user": {
          "_id": "507f1f77bcf86cd799439011",
          "first_name": "John",
          "last_name": "Doe",
          "email": "john@example.com"
        },
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

**CSV Export Response (200):**
```csv
date,name,description,category,priority,status
15-01-2024 10:30,Sample Example,This is a sample,Technology,HIGH,true
```

---

### GET /api/v1/examples/:id
Retrieve a single example by ID.

**Authentication:** None

**Parameters:**
- `id` (string, required) - Example ObjectId

**Response (200):**
```json
{
  "status": 200,
  "message": "Example retrieved successfully",
  "data": {
    "_id": "507f191e810c19729de860ea",
    "name": "Sample Example",
    "description": "This is a sample",
    "category": "Technology",
    "priority": "HIGH",
    "status": true,
    "is_deleted": false,
    "is_archived": false,
    "user_id": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `404` - Example not found
- `500` - Server error

---

### PUT /api/v1/examples/:id
Update an example.

**Authentication:** Required (JWT)

**Parameters:**
- `id` (string, required) - Example ObjectId

**Request Body:**
```json
{
  "name": "string (optional, 3-100 chars)",
  "description": "string (optional, max 500 chars)",
  "category": "string (optional)",
  "priority": "string (optional, enum: LOW|MEDIUM|HIGH)"
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Example updated successfully",
  "data": {
    "_id": "507f191e810c19729de860ea",
    "name": "Updated Example",
    "description": "Updated description",
    "category": "Technology",
    "priority": "MEDIUM",
    "status": true,
    "is_deleted": false,
    "is_archived": false,
    "user_id": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z"
  }
}
```

**Error Responses:**
- `400` - Validation error
- `401` - Authentication required
- `404` - Example not found
- `500` - Server error

---

### DELETE /api/v1/examples/:id
Soft delete an example (sets `is_deleted: true`).

**Authentication:** Required (JWT)

**Parameters:**
- `id` (string, required) - Example ObjectId

**Response (200):**
```json
{
  "status": 200,
  "message": "Example deleted successfully"
}
```

**Error Responses:**
- `401` - Authentication required
- `404` - Example not found
- `500` - Server error

---

## Model Schema

```javascript
{
  _id: ObjectId,
  status: Boolean (default: true, required),
  is_deleted: Boolean (default: false, required),
  is_archived: Boolean (default: false, required),
  name: String (trim: true, required),
  description: String (trim: true),
  category: String (trim: true, required),
  priority: String (enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM"),
  user_id: ObjectId (ref: "User"),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

**Indexes:**
- Text index on: `name`, `description`, `category`, `priority`
- Standard indexes on: `_id`, `user_id`, `createdAt`

---

## Validation Rules

### Create Validation
```javascript
{
  name: {
    type: "string",
    required: true,
    trim: true,
    minLength: 3,
    maxLength: 100
  },
  description: {
    type: "string",
    required: false,
    trim: true,
    maxLength: 500
  },
  category: {
    type: "string",
    required: true,
    trim: true
  },
  priority: {
    type: "string",
    required: false,
    enum: ["LOW", "MEDIUM", "HIGH"]
  },
  user_id: {
    type: "string",
    required: false,
    format: "ObjectId"
  }
}
```

### Update Validation
```javascript
{
  id: {
    type: "string",
    required: true,
    format: "ObjectId"
  },
  name: {
    type: "string",
    required: false,
    trim: true,
    minLength: 3,
    maxLength: 100
  },
  description: {
    type: "string",
    required: false,
    trim: true,
    maxLength: 500
  },
  category: {
    type: "string",
    required: false,
    trim: true
  },
  priority: {
    type: "string",
    required: false,
    enum: ["LOW", "MEDIUM", "HIGH"]
  }
}
```

---

## Service Methods

### Inherited from BaseService
- `create(params)` - Create new record
- `read(params)` - List with pagination, search, filters
- `readSingle({ id }, selectFields)` - Get single record
- `update(params, selectFields)` - Update record
- `delete({ id }, selectFields)` - Soft delete record

### Custom Methods
- `getByCategory(category)` - Filter by category
- `getHighPriorityExamples()` - Get HIGH priority examples
- `archive({ id })` - Archive example
- `recover({ id })` - Recover deleted example

### Override Methods
- `_getDefaultQuery()` - Returns `{ is_deleted: false, is_archived: false }`
- `_buildSearchStage(searchTerm)` - Searches name, description, category, priority
- `_getProjectionFields(download)` - Returns fields for response/CSV
- `_getLookups()` - Joins with users collection

---

## Error Codes

| Code | Message | Description |
|------|---------|-------------|
| 400 | Validation error | Invalid input data |
| 401 | Please login | Authentication required |
| 403 | You are not allowed to perform this action | Insufficient permissions |
| 404 | Record not found | Example doesn't exist or is deleted |
| 429 | Too many requests | Rate limit exceeded |
| 440 | Session Expired | JWT token expired |
| 500 | Internal server error | Server-side error |

---

## Rate Limiting

- **Default limit:** 60 requests per minute per IP
- **Applies to:** All POST, PUT, DELETE endpoints
- **Excluded paths:** GET endpoints for reading data

---

## File Structure

```
src/
├── models/example.js              # Mongoose model
├── services/
│   ├── examples.js                # Service class
│   └── validation/example.js      # Joi validation schemas
├── controllers/examples/index.js  # Controller methods
├── routes/v1/examples.js          # Route definitions
└── tests/examples.test.js         # Test suite
```

---

## Sample Test Data

### Valid Create Request
```json
{
  "name": "Sample Example",
  "description": "This is a sample example for testing",
  "category": "Technology",
  "priority": "HIGH"
}
```

### Valid Update Request
```json
{
  "name": "Updated Example Name",
  "priority": "MEDIUM"
}
```

### Invalid Requests
```json
// Missing required field
{
  "description": "Missing name field"
}

// Invalid priority
{
  "name": "Test",
  "category": "Tech",
  "priority": "INVALID"
}

// Name too short
{
  "name": "Hi",
  "category": "Tech"
}
```