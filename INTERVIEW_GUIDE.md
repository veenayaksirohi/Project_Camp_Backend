# Project Camp Backend - Interview Preparation Guide

## Table of Contents
1. [Elevator Pitch (30-60 seconds)](#elevator-pitch)
2. [Technical Architecture](#technical-architecture)
3. [Key Features & Functionalities](#key-features)
4. [Interview Questions & Answers](#interview-questions)
5. [Code Examples & Demonstrations](#code-examples)

---

## Elevator Pitch

"Project Camp Backend is a production-ready RESTful API for collaborative project management that I built using Node.js, Express, and MongoDB. The system implements a three-tier role-based access control system supporting Admins, Project Admins, and Members. It features secure JWT authentication with refresh tokens, comprehensive CRUD operations for projects, tasks with subtasks, and project notes, plus file attachment capabilities. I implemented input validation using Zod schemas, integrated Swagger documentation, and followed security best practices including bcrypt password hashing, rate limiting, and CORS configuration. The API is fully documented, tested with Postman, and follows RESTful principles with consistent response formatting across all 32 endpoints."

**Key Metrics:**
- 32 API endpoints across 4 major systems
- 3-tier role-based authorization
- 6 database models with proper relationships
- JWT authentication with token rotation
- Comprehensive input validation with Zod
- Interactive Swagger API documentation

---

## Technical Architecture

### High-Level Architecture

```
┌─────────────┐
│   Client    │
│ (Frontend)  │
└──────┬──────┘
       │ HTTP/HTTPS
       │
┌──────▼──────────────────────────────────────┐
│         Express.js Application              │
│  ┌────────────────────────────────────┐    │
│  │  Middleware Layer                  │    │
│  │  - CORS                            │    │
│  │  - Rate Limiting (Global + Auth)   │    │
│  │  - Body Parser                     │    │
│  │  - Cookie Parser                   │    │
│  │  - Authentication (JWT)            │    │
│  │  - Authorization (Role-based)      │    │
│  │  - Input Validation (Zod)          │    │
│  └────────────────────────────────────┘    │
│                                            │
│  ┌────────────────────────────────────┐    │
│  │  Route Layer                       │    │
│  │  - /api/v1/auth                    │    │
│  │  - /api/v1/projects                │    │
│  │  - /api/v1/tasks                   │    │
│  │  - /api/v1/notes                   │    │
│  │  - /api/v1/healthcheck             │    │
│  └────────────────────────────────────┘    │
│                                            │
│  ┌────────────────────────────────────┐    │
│  │  Controller Layer                  │    │
│  │  - Business Logic                  │    │
│  │  - Request Processing              │    │
│  │  - Response Formatting             │    │
│  └────────────────────────────────────┘    │
│                                            │
│  ┌────────────────────────────────────┐    │
│  │  Model Layer (Mongoose ODM)        │    │
│  │  - User, Project, Task             │    │
│  │  - Subtask, ProjectMember          │    │
│  │  - ProjectNote                     │    │
│  └────────────────────────────────────┘    │
└──────┬─────────────────────────────────────┘
       │
┌──────▼──────┐
│   MongoDB   │
│  Database   │
└─────────────┘
```

### Technology Stack

**Backend Framework:**
- Node.js v16+ (Runtime)
- Express.js v5.1.0 (Web Framework)

**Database:**
- MongoDB (NoSQL Database)
- Mongoose v8.18.1 (ODM - Object Data Modeling)

**Authentication & Security:**
- jsonwebtoken v9.0.2 (JWT tokens)
- bcrypt v6.0.0 (Password hashing)
- express-rate-limit v8.1.0 (Rate limiting)
- cors v2.8.5 (Cross-Origin Resource Sharing)

**Validation & Documentation:**
- Zod v4.1.7 (Schema validation)
- swagger-jsdoc v6.2.8 (API documentation)
- swagger-ui-express v4.6.3 (Interactive docs)

**File Handling:**
- Multer v2.0.2 (File uploads)

**Email Services:**
- Nodemailer v7.0.6 (Email sending)
- Mailgen v2.0.29 (Email templates)

**Development Tools:**
- ESLint v9.35.0 (Code linting)
- Prettier v3.6.2 (Code formatting)

### Project Structure

```
project-camp-backend/
├── src/
│   ├── app.js                    # Express app configuration & middleware setup
│   ├── configs/
│   │   └── db.js                 # MongoDB connection configuration
│   ├── controllers/              # Business logic for each feature
│   │   ├── Auth.Controller.js
│   │   ├── Project.Controller.js
│   │   ├── Task.Controller.js
│   │   └── Notes.Controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT authentication
│   │   ├── authorize.middleware.js # Role-based authorization
│   │   ├── validate.middleware.js  # Zod validation
│   │   └── file.middleware.js    # Multer file upload
│   ├── models/                   # Mongoose schemas
│   │   ├── User.Model.js
│   │   ├── Project.Model.js
│   │   ├── Task.Model.js
│   │   ├── Subtask.Model.js
│   │   ├── ProjectMember.Model.js
│   │   ├── ProjectNote.Model.js
│   │   └── index.js              # Centralized exports
│   ├── routes/                   # API route definitions
│   │   ├── Auth.Routes.js
│   │   ├── Project.Routes.js
│   │   ├── Task.Routes.js
│   │   └── Notes.Routes.js
│   ├── utils/                    # Helper functions
│   │   ├── ApiResponse.js        # Standardized response format
│   │   ├── ApiError.js           # Custom error class
│   │   ├── AsyncHandler.js       # Async error wrapper
│   │   └── constants.js          # Enums and constants
│   ├── Validator/                # Zod validation schemas
│   │   ├── task.Validate.js
│   │   ├── project.Validate.js
│   │   └── projectMembers.Validate.js
│   └── docs/
│       └── swagger.js            # Swagger configuration
├── public/
│   ├── images/                   # Task file attachments
│   └── avatar/                   # User avatars
├── server.js                     # Entry point
├── package.json                  # Dependencies
├── .env.example                  # Environment variables template
└── README.md                     # Documentation
```

---

## Key Features

### 1. Authentication System (10 Endpoints)

**Features:**
- User registration with email verification
- Secure login with JWT tokens (access + refresh)
- Password management (change, forgot, reset)
- Token refresh mechanism
- Email verification system
- Logout functionality

**Security Implementations:**
- Bcrypt password hashing (10 salt rounds)
- JWT with separate access (1 day) and refresh tokens (10 days)
- Token rotation on refresh
- Crypto-based temporary tokens for email verification and password reset
- Rate limiting: 10 requests per 10 minutes for auth endpoints

### 2. Project Management System (9 Endpoints)

**Features:**
- CRUD operations for projects
- Project member management (add, update role, remove)
- Role-based access control
- Project listing with member count
- Unique project names

**Authorization Rules:**
- Only project Admins can create, update, or delete projects
- Only project Admins can manage team members
- Members can view projects they're assigned to

### 3. Task Management System (8 Endpoints)

**Features:**
- CRUD operations for tasks and subtasks
- Task assignment to team members
- Status tracking (todo, in_progress, done)
- File attachments support
- Hierarchical task-subtask relationship

**Authorization Rules:**
- Project Admins can create, update, delete tasks
- Members can view tasks and update subtask completion status
- Task creators and assignees tracked

### 4. Notes Management System (5 Endpoints)

**Features:**
- CRUD operations for project notes
- Simple text-based notes
- Project-specific notes

**Authorization Rules:**
- Only project Admins can create, update, or delete notes
- All project members can view notes

### 5. Security Features

**Implemented Security Measures:**
- JWT-based authentication with HttpOnly cookies
- Bcrypt password hashing with salt rounds
- Input validation using Zod schemas
- Rate limiting (global: 100 req/15min, auth: 10 req/10min)
- CORS configuration with credentials support
- File upload security with Multer
- Environment variable protection
- MongoDB injection prevention through Mongoose
- Error handling without exposing sensitive data

---

## Interview Questions

### Architecture & Design Decisions

**Q1: Why did you choose MongoDB over a relational database like PostgreSQL?**

**Answer:**
"I chose MongoDB for several reasons specific to this project:

1. **Flexible Schema**: Project management systems often need to evolve quickly. MongoDB's document-based structure allows for easier schema modifications without complex migrations.

2. **Nested Data Structures**: Tasks with file attachments and user avatars fit naturally into MongoDB's document model. For example, task attachments are stored as an array of objects within the task document.

3. **Horizontal Scalability**: MongoDB's sharding capabilities make it easier to scale horizontally as the user base grows.

4. **Mongoose ODM**: Provides excellent schema validation, middleware hooks (like password hashing before save), and a clean API for relationships.

However, I'm aware of the trade-offs. For complex reporting or analytics features, a relational database might be better. If this project needed complex joins or ACID transactions across multiple collections, I'd reconsider PostgreSQL."

**Q2: Explain your authentication flow. Why did you implement both access and refresh tokens?**

**Answer:**
"The authentication system uses a dual-token approach for security and user experience:

**Access Token (Short-lived - 1 day):**
- Contains user identification (_id, email, username)
- Sent with every authenticated request
- Short expiry reduces risk if compromised
- Stored in HttpOnly cookies and can be sent via Authorization header

**Refresh Token (Long-lived - 10 days):**
- Used only to generate new access tokens
- Stored in database (User.refreshToken field)
- Implements token rotation: old refresh token invalidated when new one issued
- Allows users to stay logged in without frequent re-authentication

**Flow:**
1. User logs in → receives both tokens
2. Access token expires → client uses refresh token to get new access token
3. Refresh token rotates → old one invalidated, new one issued
4. Logout → refresh token removed from database

This approach balances security (short-lived access tokens) with UX (users don't need to log in constantly). The token rotation prevents refresh token reuse attacks."

**Q3: How did you implement role-based access control (RBAC)?**

**Answer:**
"I implemented a three-tier RBAC system using a separate ProjectMember model:

**Roles:**
- **Admin**: Full control - create/update/delete projects, manage members, all CRUD operations
- **Project Admin**: Manage tasks, subtasks, but cannot modify project settings or members
- **Member**: Read-only access, can update subtask completion status

**Implementation:**

1. **ProjectMember Model**: Links users to projects with roles
```javascript
{
  user: ObjectId -> User,
  project: ObjectId -> Project,
  role: 'admin' | 'project_admin' | 'member'
}
```

2. **Authorization Middleware**: Checks user's role for specific project
```javascript
const authorize = (...allowedRoles) => {
  return async (req, res, next) => {
    const membership = await ProjectMember.findOne({
      user: req.user._id,
      project: req.params.projectId
    });
    
    if (!membership || !allowedRoles.includes(membership.role)) {
      throw new ApiError(403, 'Access denied');
    }
    
    req.userRole = membership.role;
    next();
  };
};
```

3. **Route Protection**: Applied to routes based on required permissions
```javascript
router.delete('/:projectId', 
  authenticate, 
  authorize('admin'), 
  deleteProject
);
```

This design is scalable - adding new roles or permissions is straightforward, and it maintains separation of concerns between authentication (who you are) and authorization (what you can do)."

**Q4: Why did you use Zod for validation instead of other libraries like Joi or express-validator?**

**Answer:**
"I chose Zod for several technical advantages:

1. **TypeScript-First**: While this project is in JavaScript, Zod provides excellent type inference that would make migration to TypeScript seamless.

2. **Composability**: Zod schemas are highly composable. I can create base schemas and extend them:
```javascript
const baseTaskSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(1000).optional()
});

const createTaskSchema = baseTaskSchema.extend({
  project: z.string().length(24), // ObjectId validation
  assignedTo: z.string().length(24).optional()
});
```

3. **Runtime Type Safety**: Zod validates at runtime and provides detailed error messages.

4. **Schema Reusability**: I can use the same schema for both validation and documentation.

5. **Modern API**: Zod's API is more intuitive and chainable compared to Joi.

The main trade-off is bundle size, but for a backend API, this isn't a concern. Zod's developer experience and type safety benefits outweigh the slightly larger footprint."

---

### Database Schema & Data Modeling

**Q5: Explain the relationship between your models. Why did you create a separate ProjectMember model?**

**Answer:**
"The data model follows a normalized approach with clear relationships:

**Model Relationships:**

```
User (1) ──creates──> (M) Project
User (1) ──has──> (M) ProjectMember ──belongs to──> (1) Project
Project (1) ──has──> (M) Task
Task (1) ──has──> (M) Subtask
Project (1) ──has──> (M) ProjectNote
User (1) ──assigned to──> (M) Task
```

**Why Separate ProjectMember Model?**

I created ProjectMember as a junction/association table for several reasons:

1. **Many-to-Many Relationship**: Users can belong to multiple projects, and projects have multiple users. This requires a junction table.

2. **Role Storage**: The relationship itself has data (the role). Storing this in a separate model is cleaner than embedding arrays in User or Project.

3. **Query Efficiency**: 
   - Finding all projects for a user: `ProjectMember.find({ user: userId })`
   - Finding all members of a project: `ProjectMember.find({ project: projectId })`
   - Checking permissions: `ProjectMember.findOne({ user, project })`

4. **Scalability**: Easy to add more relationship attributes (joinedAt, invitedBy, permissions, etc.) without modifying User or Project models.

5. **Data Integrity**: Deleting a project can cascade delete all ProjectMember records without affecting User documents.

**Alternative Considered:**
I could have embedded member arrays in Project documents, but this would:
- Make it harder to query 'all projects for a user'
- Create large documents as teams grow
- Complicate role updates
- Make it difficult to track member-specific metadata

The separate model approach follows database normalization principles and provides better query flexibility."

**Q6: How do you handle file attachments in your Task model?**

**Answer:**
"File attachments are handled using an embedded array approach within the Task model:

```javascript
attachments: {
  type: [{
    url: String,        // File URL or path
    mimetype: String,   // File type (image/png, application/pdf)
    size: Number        // File size in bytes
  }],
  default: []
}
```

**Why Embedded Instead of Separate Collection?**

1. **Atomic Operations**: Files are tightly coupled to tasks. When you fetch a task, you almost always need its attachments.

2. **Simplicity**: No need for additional queries or joins to get file information.

3. **Document Size**: Task attachments are typically limited (5-10 files), so document size remains manageable.

**File Storage Strategy:**
- Files stored in `public/images/` directory
- Multer middleware handles upload with size limits (5MB default)
- Only metadata stored in database (URL, type, size)
- Actual files stored on filesystem (could be migrated to S3/CloudFront)

**Security Considerations:**
- File type validation (whitelist approach)
- Size limits to prevent abuse
- Unique filenames to prevent overwrites
- Path traversal prevention

**Future Improvements:**
- Cloud storage (AWS S3, Cloudinary)
- Image optimization/compression
- Virus scanning for uploaded files
- CDN integration for faster delivery"

**Q7: Explain your indexing strategy. What indexes did you create and why?**

**Answer:**
"I implemented strategic indexes to optimize query performance:

**User Model:**
```javascript
username: { type: String, index: true, unique: true }
email: { type: String, unique: true }
```
- **username index**: Frequent lookups during login and user searches
- **unique constraints**: Prevent duplicate accounts, automatically create indexes

**Project Model:**
```javascript
name: { type: String, unique: true }
```
- **unique name**: Business requirement + automatic index for fast lookups

**Compound Indexes (Implicit via Queries):**
While not explicitly defined in schemas, MongoDB creates indexes for:
- ProjectMember: `{ user, project }` - for permission checks
- Task: `{ project }` - for listing project tasks

**Why These Indexes?**

1. **Authentication Queries**: Username/email lookups happen on every login
2. **Authorization Queries**: ProjectMember lookups happen on every protected route
3. **List Operations**: Project and task listings filtered by user/project

**Trade-offs:**
- Indexes consume memory and slow down writes
- I only indexed fields used in frequent queries
- Avoided over-indexing to maintain write performance

**Monitoring Strategy:**
In production, I would:
- Use MongoDB's `explain()` to analyze query performance
- Monitor slow queries with MongoDB Atlas Performance Advisor
- Add indexes based on actual usage patterns
- Consider compound indexes for complex queries"

---

### API Design & RESTful Principles

**Q8: How did you structure your API to follow RESTful principles?**

**Answer:**
"I followed RESTful principles throughout the API design:

**1. Resource-Based URLs:**
```
/api/v1/projects              # Projects collection
/api/v1/projects/:projectId   # Specific project
/api/v1/tasks/:projectId      # Tasks within a project
/api/v1/notes/:projectId      # Notes within a project
```

**2. HTTP Methods Mapping:**
- `GET` - Retrieve resources (list or single)
- `POST` - Create new resources
- `PUT` - Update existing resources
- `DELETE` - Remove resources

**3. Proper Status Codes:**
- `200` - Success (GET, PUT)
- `201` - Created (POST)
- `204` - No Content (DELETE)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication failed)
- `403` - Forbidden (authorization failed)
- `404` - Not Found
- `429` - Too Many Requests (rate limiting)
- `500` - Internal Server Error

**4. Consistent Response Format:**
```javascript
{
  statusCode: 200,
  data: { /* resource data */ },
  message: "Success message",
  success: true
}
```

**5. Nested Resources:**
For related resources, I used nested routes:
```
POST /api/v1/tasks/:projectId/t/:taskId/subtasks
PUT  /api/v1/projects/:projectId/members/:userId
```

**6. API Versioning:**
- All routes prefixed with `/api/v1/`
- Allows future versions without breaking existing clients

**7. Stateless Design:**
- Each request contains all necessary information (JWT token)
- No server-side session storage
- Enables horizontal scaling

**8. HATEOAS Consideration:**
While not fully implemented, the API could be extended with hypermedia links:
```javascript
{
  data: {
    project: { /* project data */ },
    _links: {
      self: "/api/v1/projects/123",
      tasks: "/api/v1/tasks/123",
      members: "/api/v1/projects/123/members"
    }
  }
}
```

**Design Decisions:**
- Chose clarity over strict REST (e.g., `/login` instead of `/sessions`)
- Pragmatic approach: REST principles guide design, but UX takes priority
- Consistent patterns make API predictable and easy to use"

**Q9: How do you handle errors consistently across your API?**

**Answer:**
"I implemented a centralized error handling system:

**1. Custom ApiError Class:**
```javascript
class ApiError extends Error {
  constructor(statusCode, message, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.success = false;
    
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
```

**2. AsyncHandler Wrapper:**
Wraps async route handlers to catch errors automatically:
```javascript
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
```

**3. Global Error Middleware:**
```javascript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    statusCode,
    message,
    success: false,
    errors: err.errors || [],
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});
```

**4. Validation Errors:**
Zod validation errors are transformed into consistent format:
```javascript
const validate = (schema) => async (req, res, next) => {
  try {
    await schema.parseAsync(req.body);
    next();
  } catch (error) {
    const errors = error.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
    throw new ApiError(400, 'Validation failed', errors);
  }
};
```

**Benefits:**
- Consistent error format across all endpoints
- No try-catch blocks in controllers (cleaner code)
- Detailed validation errors for debugging
- Stack traces in development, hidden in production
- Proper HTTP status codes
- Centralized logging point (can add logging service here)"

---

### Performance Optimization

**Q10: What performance optimizations did you implement?**

**Answer:**
"I implemented several performance optimizations:

**1. Database Query Optimization:**
```javascript
// Selective field projection
User.findById(id).select('-password -refreshToken');

// Populate only needed fields
Task.find({ project: projectId })
    .populate('assignedTo', 'username email')
    .populate('assignedBy', 'username');
```

**2. Rate Limiting:**
- Global: 100 requests per 15 minutes
- Auth endpoints: 10 requests per 10 minutes (prevents brute force)
```javascript
const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: 'Too many auth attempts'
});
```

**3. Middleware Ordering:**
Placed lightweight middleware first:
```javascript
app.use(express.json({ limit: '16kb' }));  // Limit payload size
app.use(globalLimiter);                     // Rate limit early
app.use(cors());                            // CORS before routes
app.use(authenticate);                      // Auth only for protected routes
```

**4. Connection Pooling:**
Mongoose automatically manages connection pooling to MongoDB.

**5. Async/Await Pattern:**
All database operations use async/await for non-blocking I/O.

**Future Optimizations:**
- **Caching**: Redis for frequently accessed data (user sessions, project lists)
- **Pagination**: Implement cursor-based pagination for large datasets
- **Database Indexing**: Add compound indexes based on query patterns
- **Response Compression**: Gzip compression for API responses
- **CDN**: Serve static files (avatars, attachments) from CDN
- **Query Batching**: Use DataLoader pattern for N+1 query problems
- **Database Read Replicas**: Separate read/write operations

**Monitoring:**
- Would implement APM tools (New Relic, DataDog)
- Track slow queries with MongoDB Atlas
- Monitor memory usage and response times
- Set up alerts for performance degradation"

**Q11: How would you handle pagination for large datasets?**

**Answer:**
"I would implement cursor-based pagination for better performance:

**Offset-Based Pagination (Current - Simple but Slow):**
```javascript
// Problem: Skips become slow with large offsets
const tasks = await Task.find({ project: projectId })
  .skip((page - 1) * limit)
  .limit(limit);
```

**Cursor-Based Pagination (Recommended):**
```javascript
// More efficient for large datasets
const getTasks = async (projectId, cursor, limit = 20) => {
  const query = { project: projectId };
  
  if (cursor) {
    query._id = { $gt: cursor };  // Get records after cursor
  }
  
  const tasks = await Task.find(query)
    .sort({ _id: 1 })
    .limit(limit + 1);  // Fetch one extra to check if more exist
  
  const hasMore = tasks.length > limit;
  const results = hasMore ? tasks.slice(0, -1) : tasks;
  const nextCursor = hasMore ? results[results.length - 1]._id : null;
  
  return {
    data: results,
    pagination: {
      nextCursor,
      hasMore
    }
  };
};
```

**Response Format:**
```json
{
  "data": [ /* tasks */ ],
  "pagination": {
    "nextCursor": "507f1f77bcf86cd799439011",
    "hasMore": true
  }
}
```

**Benefits:**
- Consistent performance regardless of page depth
- No duplicate or missing records when data changes
- Works well with real-time updates
- Efficient database queries (uses index on _id)

**Trade-offs:**
- Can't jump to specific page numbers
- Slightly more complex client implementation
- Best for infinite scroll UIs"

---

### Testing Strategies

**Q12: How would you test this API? What testing strategy would you implement?**

**Answer:**
"I would implement a comprehensive testing pyramid:

**1. Unit Tests (Jest):**
Test individual functions and utilities:
```javascript
// utils/ApiResponse.test.js
describe('ApiResponse', () => {
  test('should create success response', () => {
    const response = new ApiResponse(200, 'Success', { id: 1 });
    expect(response.success).toBe(true);
    expect(response.statusCode).toBe(200);
    expect(response.data).toEqual({ id: 1 });
  });
  
  test('should mark error responses as unsuccessful', () => {
    const response = new ApiResponse(400, 'Error');
    expect(response.success).toBe(false);
  });
});

// models/User.Model.test.js
describe('User Model', () => {
  test('should hash password before saving', async () => {
    const user = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'plaintext'
    });
    await user.save();
    expect(user.password).not.toBe('plaintext');
    expect(await user.comparePassword('plaintext')).toBe(true);
  });
  
  test('should generate valid JWT tokens', () => {
    const user = new User({ _id: '123', email: 'test@example.com' });
    const token = user.generateAccessToken();
    expect(token).toBeDefined();
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    expect(decoded._id).toBe('123');
  });
});
```

**2. Integration Tests (Jest + Supertest):**
Test API endpoints with database:
```javascript
// tests/auth.integration.test.js
describe('Auth API', () => {
  beforeAll(async () => {
    await connectDB();
  });
  
  afterEach(async () => {
    await User.deleteMany({});
  });
  
  describe('POST /api/v1/auth/register', () => {
    test('should register new user', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          username: 'newuser',
          email: 'new@example.com',
          password: 'Password123!',
          fullName: 'New User'
        });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('new@example.com');
    });
    
    test('should reject duplicate username', async () => {
      await User.create({
        username: 'existing',
        email: 'existing@example.com',
        password: 'password'
      });
      
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          username: 'existing',
          email: 'new@example.com',
          password: 'Password123!'
        });
      
      expect(response.status).toBe(400);
    });
  });
  
  describe('POST /api/v1/auth/login', () => {
    test('should login with valid credentials', async () => {
      // Create user
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123!'
        });
      
      // Login
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'testuser',
          password: 'Password123!'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });
  });
});
```

**3. End-to-End Tests:**
Test complete user workflows:
```javascript
describe('Project Management Workflow', () => {
  let adminToken, memberToken, projectId;
  
  test('Complete workflow: create project, add member, create task', async () => {
    // 1. Register admin
    const adminRes = await request(app)
      .post('/api/v1/auth/register')
      .send({ username: 'admin', email: 'admin@test.com', password: 'Pass123!' });
    adminToken = adminRes.body.data.accessToken;
    
    // 2. Create project
    const projectRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Project', description: 'Test' });
    projectId = projectRes.body.data._id;
    expect(projectRes.status).toBe(201);
    
    // 3. Add member
    const memberRes = await request(app)
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'member@test.com', role: 'member' });
    expect(memberRes.status).toBe(201);
    
    // 4. Create task
    const taskRes = await request(app)
      .post(`/api/v1/tasks/${projectId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Test Task', status: 'todo' });
    expect(taskRes.status).toBe(201);
  });
});
```

**4. Test Database (MongoDB Memory Server):**
```javascript
// tests/setup.js
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});
```

**5. Test Coverage Goals:**
- Unit tests: 80%+ coverage
- Integration tests: All API endpoints
- E2E tests: Critical user flows
- Edge cases: Error handling, validation, authorization

**6. CI/CD Integration:**
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

**Testing Tools:**
- **Jest**: Test framework
- **Supertest**: HTTP assertions
- **MongoDB Memory Server**: In-memory database for tests
- **Faker**: Generate test data
- **Nock**: Mock external API calls (email service)"

---

### Deployment & DevOps

**Q13: How would you deploy this application to production?**

**Answer:**
"I would use a containerized deployment strategy with CI/CD:

**1. Dockerization:**
```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app .
EXPOSE 5000
USER node
CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=${MONGODB_URI}
    depends_on:
      - mongodb
    restart: unless-stopped
  
  mongodb:
    image: mongo:7
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

**2. Cloud Deployment Options:**

**Option A: AWS (Recommended for Scale)**
- **ECS/Fargate**: Container orchestration
- **Application Load Balancer**: Traffic distribution
- **MongoDB Atlas**: Managed database
- **S3**: File storage for attachments
- **CloudFront**: CDN for static assets
- **Route 53**: DNS management
- **CloudWatch**: Logging and monitoring
- **Secrets Manager**: Environment variables

**Option B: Heroku (Quick Deployment)**
```bash
# Procfile
web: node server.js

# Deploy
heroku create project-camp-api
heroku addons:create mongolab
git push heroku main
```

**Option C: DigitalOcean App Platform**
- Simple deployment from GitHub
- Managed MongoDB cluster
- Automatic SSL certificates
- Built-in monitoring

**3. CI/CD Pipeline (GitHub Actions):**
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: npm run lint

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1
      
      - name: Build and push Docker image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          ECR_REPOSITORY: project-camp-api
          IMAGE_TAG: ${{ github.sha }}
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
      
      - name: Deploy to ECS
        run: |
          aws ecs update-service --cluster project-camp --service api --force-new-deployment
```

**4. Environment Configuration:**
```bash
# Production environment variables
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/project-camp
ACCESS_TOKEN_SECRET=<strong-random-secret>
REFRESH_TOKEN_SECRET=<strong-random-secret>
CORS_ORIGIN=https://projectcamp.com
EMAIL_HOST=smtp.sendgrid.net
EMAIL_USER=apikey
EMAIL_PASS=<sendgrid-api-key>
```

**5. Monitoring & Logging:**
- **Application Monitoring**: New Relic or DataDog
- **Error Tracking**: Sentry
- **Log Aggregation**: CloudWatch Logs or ELK Stack
- **Uptime Monitoring**: Pingdom or UptimeRobot
- **Performance Metrics**: Response times, error rates, throughput

**6. Security Hardening:**
- Use HTTPS only (SSL/TLS certificates)
- Enable helmet.js for security headers
- Implement rate limiting (already done)
- Use environment variables for secrets
- Enable MongoDB authentication
- Regular security audits with npm audit
- Keep dependencies updated

**7. Scaling Strategy:**
- Horizontal scaling with load balancer
- Database read replicas for read-heavy operations
- Redis caching layer
- CDN for static assets
- Auto-scaling based on CPU/memory metrics"

---

### Code Quality & Best Practices

**Q14: What coding standards and best practices did you follow?**

**Answer:**
"I implemented several code quality measures:

**1. Code Formatting & Linting:**
```javascript
// eslint.config.js
export default [
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { process: 'readonly', console: 'readonly' }
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',
      'prefer-const': 'error'
    }
  }
];

// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100
}
```

**2. JSDoc Comments:**
```javascript
/**
 * Creates a new task in the specified project
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<void>}
 * @throws {ApiError} If project not found or user lacks permissions
 */
const createTask = asyncHandler(async (req, res) => {
  // Implementation
});
```

**3. Consistent Naming Conventions:**
- **camelCase**: Variables and functions (`createTask`, `userId`)
- **PascalCase**: Classes and models (`User`, `ApiError`)
- **UPPER_SNAKE_CASE**: Constants (`ACCESS_TOKEN_SECRET`)
- **kebab-case**: File names (`auth.middleware.js`)

**4. Error Handling Pattern:**
```javascript
// Consistent error throwing
if (!project) {
  throw new ApiError(404, 'Project not found');
}

// Async error handling
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

**5. DRY Principle:**
- Centralized response formatting (`ApiResponse`)
- Reusable middleware (`authenticate`, `authorize`)
- Shared validation schemas
- Utility functions for common operations

**6. Separation of Concerns:**
```
Routes → Controllers → Models
  ↓         ↓           ↓
Define    Business    Data
paths     logic       access
```

**7. Environment-Based Configuration:**
```javascript
const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI,
  isDevelopment: process.env.NODE_ENV === 'development'
};
```

**8. Security Best Practices:**
- Never commit `.env` files
- Hash passwords before storage
- Validate all inputs
- Use parameterized queries (Mongoose prevents injection)
- Implement rate limiting
- Set secure HTTP headers

**9. Git Workflow:**
- Meaningful commit messages
- Feature branches
- Pull request reviews
- Semantic versioning

**10. Documentation:**
- Comprehensive README
- API documentation with Swagger
- Inline code comments for complex logic
- Postman collection for testing"

---

### Challenges & Solutions

**Q15: What were the biggest challenges you faced and how did you solve them?**

**Answer:**
"I encountered several interesting challenges:

**Challenge 1: Complex Authorization Logic**

**Problem**: Different roles have different permissions across multiple resources. For example, a user might be an Admin in one project but a Member in another.

**Solution**: 
- Created a flexible `authorize` middleware that accepts role arrays
- Implemented project-level permission checks using ProjectMember model
- Cached user role in request object to avoid repeated database queries

```javascript
const authorize = (...allowedRoles) => {
  return asyncHandler(async (req, res, next) => {
    const membership = await ProjectMember.findOne({
      user: req.user._id,
      project: req.params.projectId
    });
    
    if (!membership) {
      throw new ApiError(403, 'You are not a member of this project');
    }
    
    if (!allowedRoles.includes(membership.role)) {
      throw new ApiError(403, 'Insufficient permissions');
    }
    
    req.userRole = membership.role;
    next();
  });
};
```

**Challenge 2: Token Refresh Security**

**Problem**: How to implement secure token refresh without allowing indefinite access if a refresh token is stolen?

**Solution**:
- Implemented token rotation: each refresh invalidates the old token
- Stored refresh tokens in database for validation
- Added token expiry (10 days)
- Logout clears refresh token from database

```javascript
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;
  
  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token required');
  }
  
  const decoded = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  const user = await User.findById(decoded._id);
  
  // Verify token matches stored token
  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, 'Invalid refresh token');
  }
  
  // Generate new tokens
  const accessToken = user.generateAccessToken();
  const newRefreshToken = user.generateRefreshToken();
  
  // Update stored refresh token (rotation)
  user.refreshToken = newRefreshToken;
  await user.save();
  
  return res.status(200).json(
    new ApiResponse(200, 'Token refreshed', { accessToken, refreshToken: newRefreshToken })
  );
});
```

**Challenge 3: File Upload Validation**

**Problem**: Need to validate file types, sizes, and handle upload errors gracefully.

**Solution**:
- Created custom Multer middleware with file filtering
- Implemented size limits and type validation
- Added error handling for upload failures

```javascript
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Invalid file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});
```

**Challenge 4: Validation Schema Reusability**

**Problem**: Need to validate ObjectIds, but Zod doesn't have built-in MongoDB ObjectId validation.

**Solution**:
- Created custom Zod validator for ObjectIds
- Made it reusable across all validation schemas

```javascript
const objectIdSchema = z.string().length(24, 'Invalid ObjectId format');

const createTaskSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  project: objectIdSchema,
  assignedTo: objectIdSchema.optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional()
});
```

**Challenge 5: Email Verification Flow**

**Problem**: Need secure, time-limited email verification without exposing sensitive data.

**Solution**:
- Generated cryptographically secure random tokens
- Hashed tokens before storing in database
- Set expiration time (20 minutes)
- Sent unhashed token via email

```javascript
userSchema.methods.generateTemporaryToken = function () {
  const unhashed = crypto.randomBytes(20).toString('hex');
  const hashed = crypto.createHash('sha256').update(unhashed).digest('hex');
  const tokenExpiry = Date.now() + 20 * 60 * 1000;
  
  return { unhashed, hashed, tokenExpiry };
};

// In controller
const { unhashed, hashed, tokenExpiry } = user.generateTemporaryToken();
user.emailVerificationToken = hashed;
user.emailVerificationExpiry = tokenExpiry;
await user.save();

// Send unhashed token in email
const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${unhashed}`;
```

**Lessons Learned:**
- Always plan authorization logic before implementation
- Security requires multiple layers (hashing, expiry, rotation)
- Validation should be centralized and reusable
- Error handling should be consistent and informative
- Documentation is crucial for complex flows"

---

### Future Improvements

**Q16: What features or improvements would you add if you had more time?**

**Answer:**
"I have a roadmap of improvements prioritized by impact:

**High Priority (Production Readiness):**

1. **Comprehensive Testing Suite**
   - Unit tests for all utilities and models
   - Integration tests for all API endpoints
   - E2E tests for critical user flows
   - Target: 80%+ code coverage

2. **Advanced Logging & Monitoring**
   - Structured logging with Winston
   - Request/response logging
   - Error tracking with Sentry
   - Performance monitoring with New Relic
   - Database query performance tracking

3. **Pagination & Filtering**
   - Cursor-based pagination for all list endpoints
   - Advanced filtering (by status, date range, assignee)
   - Sorting options
   - Search functionality

4. **Caching Layer**
   - Redis for session management
   - Cache frequently accessed data (user profiles, project lists)
   - Implement cache invalidation strategies
   - Reduce database load by 40-60%

**Medium Priority (Enhanced Features):**

5. **Real-Time Updates**
   - WebSocket integration (Socket.io)
   - Real-time task updates
   - Live notifications
   - Presence indicators (who's online)

6. **Email Notifications**
   - Task assignment notifications
   - Project invitation emails
   - Deadline reminders
   - Daily/weekly digest emails
   - Email templates with Mailgen

7. **Advanced File Management**
   - Cloud storage integration (AWS S3, Cloudinary)
   - Image optimization and compression
   - Multiple file format support
   - File preview generation
   - Virus scanning

8. **Audit Logging**
   - Track all CRUD operations
   - User activity logs
   - Change history for projects/tasks
   - Compliance and security auditing

**Low Priority (Nice to Have):**

9. **Analytics & Reporting**
   - Project progress dashboards
   - Task completion metrics
   - Team productivity reports
   - Export to PDF/Excel

10. **Advanced Search**
    - Full-text search with Elasticsearch
    - Search across projects, tasks, notes
    - Fuzzy matching
    - Search filters and facets

11. **OAuth Integration**
    - Google OAuth
    - GitHub OAuth
    - Microsoft OAuth
    - Social login options

12. **Two-Factor Authentication**
    - TOTP-based 2FA
    - SMS verification
    - Backup codes
    - Enhanced security for sensitive accounts

13. **API Rate Limiting Enhancements**
    - Per-user rate limits
    - Different limits for different endpoints
    - Rate limit headers in responses
    - Graceful degradation

14. **Internationalization (i18n)**
    - Multi-language support
    - Localized error messages
    - Date/time formatting per locale
    - Currency support

15. **GraphQL API**
    - Alternative to REST
    - Flexible data fetching
    - Reduced over-fetching
    - Better for mobile clients

**Technical Debt:**

16. **Database Optimization**
    - Add compound indexes based on query patterns
    - Implement database sharding for scale
    - Set up read replicas
    - Optimize slow queries

17. **Code Refactoring**
    - Extract common patterns into utilities
    - Improve error messages
    - Add more comprehensive JSDoc comments
    - Migrate to TypeScript for type safety

18. **Security Enhancements**
    - Implement CSRF protection
    - Add request signing
    - Enhanced input sanitization
    - Security headers with Helmet.js
    - Regular dependency audits

**Implementation Priority:**
1. Testing (critical for production)
2. Logging & Monitoring (operational visibility)
3. Caching (performance improvement)
4. Real-time updates (user experience)
5. Everything else based on user feedback"

---

## Code Examples

### Example 1: Authentication Middleware

```javascript
// src/middleware/auth.middleware.js
import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/AsyncHandler.js';
import { User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

/**
 * Middleware to authenticate users via JWT token
 * Checks both cookies and Authorization header
 */
const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  // Check cookies first, then Authorization header
  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decoded._id).select('-password -refreshToken');
    
    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired, please login again');
    }
    throw new ApiError(401, 'Invalid token');
  }
});

export default authenticate;
```

### Example 2: Role-Based Authorization

```javascript
// src/middleware/authorize.middleware.js
import { asyncHandler } from '../utils/AsyncHandler.js';
import { ProjectMember } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

/**
 * Middleware factory for role-based authorization
 * @param {...string} allowedRoles - Roles that can access the route
 */
const authorize = (...allowedRoles) => {
  return asyncHandler(async (req, res, next) => {
    const { projectId } = req.params;
    
    // Find user's membership in the project
    const membership = await ProjectMember.findOne({
      user: req.user._id,
      project: projectId
    });

    if (!membership) {
      throw new ApiError(403, 'You are not a member of this project');
    }

    if (!allowedRoles.includes(membership.role)) {
      throw new ApiError(
        403, 
        `Access denied. Required role: ${allowedRoles.join(' or ')}`
      );
    }

    // Attach role to request for use in controllers
    req.userRole = membership.role;
    req.membership = membership;
    next();
  });
};

export default authorize;
```

### Example 3: Validation Middleware with Zod

```javascript
// src/middleware/validate.middleware.js
import ApiError from '../utils/ApiError.js';

/**
 * Middleware to validate request data using Zod schemas
 * @param {Object} schema - Zod schema object
 */
const validate = (schema) => async (req, res, next) => {
  try {
    // Validate request body, params, and query
    const validated = await schema.parseAsync({
      body: req.body,
      params: req.params,
      query: req.query
    });

    // Replace request data with validated data
    req.body = validated.body || req.body;
    req.params = validated.params || req.params;
    req.query = validated.query || req.query;

    next();
  } catch (error) {
    // Transform Zod errors into API errors
    const errors = error.errors?.map(err => ({
      field: err.path.join('.'),
      message: err.message
    })) || [];

    throw new ApiError(400, 'Validation failed', errors);
  }
};

export default validate;
```

### Example 4: Task Controller with Business Logic

```javascript
// src/controllers/Task.Controller.js
import { asyncHandler } from '../utils/AsyncHandler.js';
import { Task, Project, ProjectMember } from '../models/index.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

/**
 * Create a new task in a project
 * @route POST /api/v1/tasks/:projectId
 * @access Private (Project Admin or Admin)
 */
export const createTask = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { title, description, assignedTo, status } = req.body;

  // Verify project exists
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  // If assignedTo is provided, verify they're a project member
  if (assignedTo) {
    const memberExists = await ProjectMember.findOne({
      user: assignedTo,
      project: projectId
    });

    if (!memberExists) {
      throw new ApiError(400, 'Assigned user is not a project member');
    }
  }

  // Create task
  const task = await Task.create({
    title,
    description,
    project: projectId,
    assignedTo,
    assignedBy: req.user._id,
    status: status || 'todo'
  });

  // Populate user references
  await task.populate([
    { path: 'assignedTo', select: 'username email fullName' },
    { path: 'assignedBy', select: 'username email fullName' }
  ]);

  return res.status(201).json(
    new ApiResponse(201, 'Task created successfully', task)
  );
});

/**
 * Get all tasks for a project
 * @route GET /api/v1/tasks/:projectId
 * @access Private (Project Members)
 */
export const getProjectTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { status, assignedTo } = req.query;

  // Build query
  const query = { project: projectId };
  if (status) query.status = status;
  if (assignedTo) query.assignedTo = assignedTo;

  const tasks = await Task.find(query)
    .populate('assignedTo', 'username email fullName')
    .populate('assignedBy', 'username email fullName')
    .sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(200, 'Tasks retrieved successfully', tasks)
  );
});
```

### Example 5: User Model with Mongoose Middleware

```javascript
// src/models/User.Model.js
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  fullName: String,
  isEmailVerified: { type: Boolean, default: false },
  refreshToken: String,
  emailVerificationToken: String,
  emailVerificationExpiry: Date
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate access token
userSchema.methods.generateAccessToken = function() {
  return jwt.sign(
    { _id: this._id, email: this.email, username: this.username },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};

// Generate refresh token
userSchema.methods.generateRefreshToken = function() {
  return jwt.sign(
    { _id: this._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
  );
};

// Generate temporary token for email verification
userSchema.methods.generateTemporaryToken = function() {
  const unhashed = crypto.randomBytes(20).toString('hex');
  const hashed = crypto.createHash('sha256').update(unhashed).digest('hex');
  const tokenExpiry = Date.now() + 20 * 60 * 1000; // 20 minutes
  
  return { unhashed, hashed, tokenExpiry };
};

export const User = mongoose.model('User', userSchema);
```

---

## Key Talking Points for Interview

### When Discussing Architecture:
- "I designed a modular, scalable architecture following MVC principles"
- "Implemented middleware-based request processing pipeline"
- "Used Mongoose ODM for clean data modeling and relationships"
- "Followed RESTful API design principles with consistent response formats"

### When Discussing Security:
- "Implemented multi-layered security: authentication, authorization, validation, rate limiting"
- "Used bcrypt for password hashing with 10 salt rounds"
- "JWT tokens with rotation strategy to prevent token reuse attacks"
- "Input validation with Zod prevents injection attacks and data corruption"

### When Discussing Scalability:
- "Stateless design enables horizontal scaling"
- "Database indexing on frequently queried fields"
- "Rate limiting prevents abuse and ensures fair resource usage"
- "Ready for caching layer (Redis) and CDN integration"

### When Discussing Code Quality:
- "Consistent code style enforced with ESLint and Prettier"
- "Comprehensive error handling with custom error classes"
- "DRY principle: reusable middleware, utilities, and validation schemas"
- "Well-documented with JSDoc comments and Swagger API docs"

### When Discussing Trade-offs:
- "Chose MongoDB for flexibility, aware of trade-offs for complex queries"
- "Embedded attachments in tasks for simplicity, could move to separate collection if needed"
- "Offset pagination currently, would implement cursor-based for scale"
- "File storage on filesystem, ready to migrate to S3 for production"

---

## Conclusion

This project demonstrates:
- ✅ Full-stack backend development skills
- ✅ RESTful API design expertise
- ✅ Security best practices implementation
- ✅ Database modeling and optimization
- ✅ Authentication and authorization systems
- ✅ Code quality and maintainability focus
- ✅ Production-ready architecture
- ✅ Clear documentation and testing strategy

**Remember**: Be ready to dive deep into any aspect, explain trade-offs, and discuss how you'd improve or scale the system. Show enthusiasm for the technical challenges you solved and lessons learned!
