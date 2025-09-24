# Project Camp Backend

A comprehensive RESTful API service for collaborative project management, enabling teams to organize projects, manage tasks with subtasks, maintain project notes, and handle user authentication with role-based access control.

## 🚀 Project Overview

**Project Camp Backend** is a Node.js/Express.js backend API that provides a complete project management solution. The system supports three user roles (Admin, Project Admin, Member) and offers full CRUD operations for projects, tasks, subtasks, and notes with secure authentication and file attachment capabilities.

### Key Features

- 🔐 **Secure Authentication** - JWT-based auth with refresh tokens and email verification
- 👥 **Role-Based Access Control** - Three-tier permission system (Admin, Project Admin, Member)
- 📋 **Project Management** - Complete project lifecycle with team member management
- ✅ **Task & Subtask System** - Hierarchical task organization with file attachments
- 📝 **Project Notes** - Collaborative note-taking system
- 📁 **File Uploads** - Secure file attachment support for tasks
- 📚 **API Documentation** - Interactive Swagger documentation
- 🛡️ **Security Features** - Input validation, CORS, password hashing, and more

## 🏗️ System Architecture

### Available Systems

- ✅ **Authentication System** - Complete user authentication and authorization
- ✅ **Project Management** - Full project lifecycle management
- ✅ **Task Management** - Comprehensive task and subtask operations
- ✅ **Notes Management** - Project-specific note management

## 🛠️ Technologies Used

### Core Technologies
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **Zod** - Schema validation
- **Multer** - File upload handling
- **Bcrypt** - Password hashing

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Swagger/OpenAPI** - API documentation
- **Postman** - API testing (collection included)

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v16 or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** or **yarn** package manager

## ⚡ Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd project-camp-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory (use `.env.example` as template):

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/project-camp

# JWT Secrets
ACCESS_TOKEN_SECRET=your-access-token-secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRY=10d

# Email Configuration (for verification/reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Client URL (for email links)
CLIENT_URL=http://localhost:3000
```

### 4. Start the Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📖 API Documentation

### Interactive Documentation
Visit `http://localhost:5000/api-docs` for interactive Swagger documentation.

### API Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints (`/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | User registration | ❌ |
| POST | `/login` | User authentication | ❌ |
| POST | `/logout` | User logout | ✅ |
| GET | `/current-user` | Get current user info | ✅ |
| POST | `/change-password` | Change password | ✅ |
| POST | `/refresh-token` | Refresh access token | ❌ |
| GET | `/verify-email/:token` | Email verification | ❌ |
| POST | `/forgot-password` | Request password reset | ❌ |
| POST | `/reset-password/:token` | Reset password | ❌ |
| POST | `/resend-email-verification` | Resend verification email | ✅ |

### Project Endpoints (`/projects`)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| GET | `/` | List user projects | Any |
| POST | `/` | Create project | Any |
| GET | `/:projectId` | Get project details | Member+ |
| PUT | `/:projectId` | Update project | Admin |
| DELETE | `/:projectId` | Delete project | Admin |
| GET | `/:projectId/members` | List project members | Member+ |
| POST | `/:projectId/members` | Add project member | Admin |
| PUT | `/:projectId/members/:userId` | Update member role | Admin |
| DELETE | `/:projectId/members/:userId` | Remove member | Admin |

### Task Endpoints (`/tasks`)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| GET | `/:projectId` | List project tasks | Member+ |
| POST | `/:projectId` | Create task | Project Admin+ |
| GET | `/:projectId/t/:taskId` | Get task details | Member+ |
| PUT | `/:projectId/t/:taskId` | Update task | Project Admin+ |
| DELETE | `/:projectId/t/:taskId` | Delete task | Project Admin+ |
| POST | `/:projectId/t/:taskId/subtasks` | Create subtask | Project Admin+ |
| PUT | `/:projectId/st/:subTaskId` | Update subtask | Member+ |
| DELETE | `/:projectId/st/:subTaskId` | Delete subtask | Project Admin+ |

### Note Endpoints (`/notes`)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| GET | `/:projectId` | List project notes | Member+ |
| POST | `/:projectId` | Create note | Admin |
| GET | `/:projectId/n/:noteId` | Get note details | Member+ |
| PUT | `/:projectId/n/:noteId` | Update note | Admin |
| DELETE | `/:projectId/n/:noteId` | Delete note | Admin |

## 🔐 Authentication & Authorization

### User Roles & Permissions

| Feature | Admin | Project Admin | Member |
|---------|-------|---------------|--------|
| Create Project | ✅ | ❌ | ❌ |
| Update/Delete Project | ✅ | ❌ | ❌ |
| Manage Project Members | ✅ | ❌ | ❌ |
| Create/Update/Delete Tasks | ✅ | ✅ | ❌ |
| View Tasks | ✅ | ✅ | ✅ |
| Update Subtask Status | ✅ | ✅ | ✅ |
| Create/Delete Subtasks | ✅ | ✅ | ❌ |
| Create/Update/Delete Notes | ✅ | ❌ | ❌ |
| View Notes | ✅ | ✅ | ✅ |

### JWT Token Usage

Include the access token in the Authorization header:
```
Authorization: Bearer <your-access-token>
```

### API Response Format

All API responses follow a consistent format:

**Success Response:**
```json
{
  "statusCode": 200,
  "data": {
    // Response data here
  },
  "message": "Success message",
  "success": true
}
```

**Error Response:**
```json
{
  "statusCode": 400,
  "data": null,
  "message": "Error message",
  "success": false,
  "errors": []
}
```

## 📁 Project Structure

```
project-camp-backend/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── configs/               # Database and other configs
│   ├── controllers/           # Route controllers
│   ├── middleware/            # Custom middleware
│   ├── models/                # Mongoose models
│   ├── routes/                # API routes
│   ├── utils/                 # Utility functions
│   └── Validator/             # Zod validation schemas
├── public/                    # Static files and uploads
├── server.js                  # Server entry point
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

## 🗄️ Data Models

### Core Models

**User Model:**
- Unique username and email
- Password hashing with bcrypt
- Email verification system
- JWT refresh token management
- Avatar support

**Project Model:**
- Unique project names
- Project descriptions
- Creator tracking
- Member management through ProjectMember model

**Task Model:**
- Title and description
- Project association
- User assignment (assignedTo/assignedBy)
- Status tracking (todo, in_progress, done)
- File attachments support

**Subtask Model:**
- Linked to parent tasks
- Completion status tracking
- Creator tracking

**ProjectNote Model:**
- Project-specific notes
- Admin-only creation and modification
- Content storage

**ProjectMember Model:**
- User-project relationships
- Role-based access (admin, project_admin, member)
- Permission management

## 🧪 Testing

### Using Postman
Import the included Postman collection:
```
Project_Camp_Backend.postman_collection.json
```

### Manual Testing
1. Start the server: `npm run dev`
2. Register a new user: `POST /api/v1/auth/register`
3. Login: `POST /api/v1/auth/login`
4. Use the returned token for authenticated requests

## 📝 Usage Examples

### Register a New User
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "fullName": "John Doe",
    "password": "securePassword123"
  }'
```

### Create a Project
```bash
curl -X POST http://localhost:5000/api/v1/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "name": "My Awesome Project",
    "description": "A project to change the world"
  }'
```

### Create a Task
```bash
curl -X POST http://localhost:5000/api/v1/tasks/<project-id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "title": "Implement user authentication",
    "description": "Add JWT-based authentication system",
    "assignedTo": "<user-id>",
    "status": "todo"
  }'
```

### Add a Project Member
```bash
curl -X POST http://localhost:5000/api/v1/projects/<project-id>/members \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "email": "member@example.com",
    "role": "project_admin"
  }'
```

### Create a Subtask
```bash
curl -X POST http://localhost:5000/api/v1/tasks/<project-id>/t/<task-id>/subtasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "title": "Write unit tests for authentication"
  }'
```

### Create a Project Note
```bash
curl -X POST http://localhost:5000/api/v1/notes/<project-id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "content": "This project aims to create a comprehensive project management system with role-based access control."
  }'
```

## 🔍 Input Validation

The API uses **Zod** schemas for comprehensive input validation:

### Validation Features
- **Type Safety**: Ensures correct data types for all inputs
- **Length Limits**: Title max 120 chars, description max 1000 chars
- **ObjectId Validation**: Validates MongoDB ObjectId format (24 characters)
- **Email Format**: Validates proper email format
- **Enum Validation**: Task status must be one of: `todo`, `in_progress`, `done`
- **File Validation**: Attachment URLs, MIME types, and file sizes

### Validation Files
- `task.Validate.js` - Task and subtask validation schemas
- `project.Validate.js` - Project validation schemas  
- `projectMembers.Validate.js` - Project member validation schemas
- Additional validation schemas in `src/Validator/` directory

## 🛡️ Security Implementation

### Authentication Security
- **JWT Tokens**: Secure access and refresh token system
- **Password Hashing**: Bcrypt with salt rounds
- **Token Rotation**: Refresh tokens are rotated on each use
- **Email Verification**: Required for account activation

### Authorization Security
- **Role-Based Access Control**: Three-tier permission system
- **Route Protection**: Middleware validates user permissions
- **Project-Level Security**: Users can only access their assigned projects
- **Admin Controls**: Sensitive operations restricted to admins

### Data Security
- **Input Sanitization**: All inputs validated and sanitized
- **CORS Configuration**: Controlled cross-origin access
- **File Upload Security**: Secure file handling with Multer
- **Environment Variables**: Sensitive data stored in .env files

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/project-camp
ACCESS_TOKEN_SECRET=your-production-access-secret
REFRESH_TOKEN_SECRET=your-production-refresh-secret
EMAIL_HOST=your-smtp-host
EMAIL_USER=your-email-user
EMAIL_PASS=your-email-password
CLIENT_URL=https://your-frontend-domain.com
```

### Build and Start
```bash
npm install --production
npm start
```

### Docker Deployment (Future Enhancement)
```dockerfile
# Dockerfile example for future implementation
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style (ESLint + Prettier configured)
- Add JSDoc comments for new functions
- Update validation schemas when adding new fields
- Test your changes thoroughly
- Update documentation as needed

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Error**
```
Error: MongoNetworkError: failed to connect to server
```
- Ensure MongoDB is running locally: `mongod` or check MongoDB service
- Verify MongoDB Atlas connection string in `MONGODB_URI`
- Check network connectivity and firewall settings
- Ensure database user has proper permissions

**JWT Token Errors**
```
Error: JsonWebTokenError: invalid signature
```
- Check that `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` are set in `.env`
- Ensure tokens haven't expired (default: 1 day for access, 10 days for refresh)
- Verify token format in Authorization header: `Bearer <token>`
- Clear browser cookies and re-authenticate

**Validation Errors**
```
Error: Invalid ObjectId format
```
- Ensure all ObjectId parameters are exactly 24 characters
- Check that referenced documents exist in the database
- Verify proper ObjectId format in request payloads

**File Upload Issues**
```
Error: ENOENT: no such file or directory
```
- Check that the `public/images` directory exists and has write permissions
- Verify file size limits in multer configuration (default: 5MB)
- Ensure proper file MIME type validation
- Check available disk space

**Permission Denied Errors**
```
Error: Access denied. Insufficient permissions
```
- Verify user role and project membership
- Check if user has required permissions for the operation
- Ensure user is authenticated with valid token
- Confirm project membership for project-specific operations

**Email Service Issues**
```
Error: Invalid login credentials
```
- Verify email service configuration in `.env`
- Check if app-specific password is required (Gmail)
- Ensure SMTP settings are correct for your email provider
- Test email connectivity separately

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
DEBUG=project-camp:*
```

### Health Check

Test API health:
```bash
curl http://localhost:5000/api/v1/healthcheck
```

Expected response:
```json
{
  "statusCode": 200,
  "data": {
    "service": "Project Camp Backend",
    "status": "OK",
    "timestamp": "2025-09-24T10:30:00.000Z"
  },
  "message": "Service is healthy",
  "success": true
}
```

## 📞 Support & Contact

- **Issues**: Please open an issue on GitHub for bug reports or feature requests
- **Documentation**: Visit `/api-docs` endpoint for interactive API documentation
- **Email**: For urgent matters, contact the development team

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with Express.js and MongoDB
- Authentication inspired by JWT best practices
- API documentation powered by Swagger/OpenAPI
- File upload handling with Multer
- Input validation with Zod

---

**Last Updated**: September 24, 2025  
**Version**: 1.0.0