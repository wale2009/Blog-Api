# Product Requirements Document (PRD)
# Blog API Platform

**Version:** 1.0.0  
**Last Updated:** January 18, 2025  
**Document Status:** Generated from Codebase Analysis

---

## Table of Contents
1. [Product Overview](#product-overview)
2. [Technical Architecture](#technical-architecture)
3. [Features & Functionality](#features--functionality)
4. [API Specifications](#api-specifications)
5. [Data Models](#data-models)
6. [Security & Authentication](#security--authentication)
7. [Dependencies & Integrations](#dependencies--integrations)
8. [Deployment Requirements](#deployment-requirements)
9. [Development Workflow](#development-workflow)

---

## 1. Product Overview

### 1.1 Purpose
A RESTful API backend service that enables users to create, read, update, and delete blog posts with user authentication and image upload capabilities. The platform provides a complete blogging solution with secure user management and content ownership.

### 1.2 Target Users
- Content creators and bloggers
- Frontend developers integrating blog functionality
- Mobile app developers requiring a blog backend
- Organizations needing a simple blog management system

### 1.3 Core Value Proposition
- **Simple & Secure**: JWT-based authentication with bcrypt password hashing
- **Feature-Complete**: Full CRUD operations for blog management
- **Media Support**: Built-in image upload handling with file validation
- **Developer-Friendly**: Comprehensive Swagger API documentation
- **Production-Ready**: TypeScript-based with proper error handling and logging

### 1.4 Key Capabilities
- User registration and authentication
- Personal blog post management
- Image attachment to blog posts
- Author-specific content control
- Public blog listing and viewing
- Auto-generated API documentation

---

## 2. Technical Architecture

### 2.1 Technology Stack

**Backend Framework:**
- Node.js (Runtime)
- Express.js v4.21.2 (Web Framework)
- TypeScript v5.9.3 (Type Safety)

**Database:**
- MongoDB (NoSQL Database)
- Mongoose v8.19.1 (ODM)

**Authentication:**
- JSON Web Tokens (JWT) v9.0.2
- Bcrypt v6.0.0 (Password Hashing)

**File Handling:**
- Multer v2.0.2 (Multipart/form-data)

**Documentation:**
- Swagger UI Express v5.0.1
- Swagger JSDoc v6.2.8

**Development Tools:**
- tsx v4.20.6 (TypeScript execution)
- Morgan v1.10.1 (HTTP logging)

### 2.2 Architecture Pattern

**MVC Pattern (Model-View-Controller):**
```
src/
├── config/          # Configuration files (database, swagger)
├── controllers/     # Business logic handlers
├── middleware/      # Custom middleware (authentication)
├── models/          # Data models (Mongoose schemas)
├── routes/          # API route definitions
└── utils/           # Utility functions (file upload)
```

### 2.3 System Components

**Core Modules:**
1. **Authentication Module** - User registration and login
2. **Blog Management Module** - CRUD operations for blog posts
3. **File Upload Module** - Image handling and storage
4. **Database Module** - MongoDB connection management
5. **API Documentation Module** - Swagger integration

### 2.4 Data Flow

```
Client Request → CORS Middleware → Request Logger (Morgan) → JSON Parser
    ↓
Route Handler → Authentication Middleware (if protected) → Controller
    ↓
Business Logic → Model/Database Operation → Response
```

### 2.5 Server Configuration

- **Port:** 8080
- **Base URL:** http://localhost:8080
- **API Prefix:** `/api`
- **Documentation:** `/docs` (Swagger UI)
- **File Storage:** `/uploads` directory

---

## 3. Features & Functionality

### 3.1 User Authentication

#### 3.1.1 User Registration
- **Capability:** New users can create an account
- **Validation:** 
  - Name, email, and password are required
  - Email must be unique
  - Automatic email lowercase conversion
- **Security:** Password hashing with bcrypt (10 salt rounds)
- **Response:** JWT token + user profile (id, name, email)
- **Token Expiration:** 7 days

#### 3.1.2 User Login
- **Capability:** Existing users can authenticate
- **Validation:**
  - Email and password required
  - Case-insensitive email matching
- **Security:** Password comparison with stored hash
- **Response:** JWT token + user profile
- **Token Expiration:** 7 days

### 3.2 Blog Management

#### 3.2.1 Create Blog Post
- **Authentication:** Required (JWT)
- **Capability:** Authenticated users can create blog posts
- **Input Fields:**
  - Title (required, trimmed)
  - Content (required)
  - Image (optional, max 5MB)
- **Image Support:** 
  - Accepted formats: All image/* MIME types
  - Automatic filename generation with unique suffix
  - Storage in `/uploads` directory
- **Author Assignment:** Automatic from JWT token

#### 3.2.2 List All Blog Posts
- **Authentication:** None (Public)
- **Capability:** Anyone can view all published blogs
- **Sorting:** Descending by creation date (newest first)
- **Populated Data:** Author name and email included
- **Response:** Array of blog objects

#### 3.2.3 Get Single Blog Post
- **Authentication:** None (Public)
- **Capability:** View specific blog by ID
- **Populated Data:** Author information included
- **Error Handling:** 404 if blog not found

#### 3.2.4 Update Blog Post
- **Authentication:** Required (JWT)
- **Authorization:** Only the author can update their own blog
- **Updatable Fields:**
  - Title (optional)
  - Content (optional)
  - Image (optional, replaces existing)
- **Validation:** 
  - Blog must exist
  - User must be the original author
- **Response:** Updated blog object

#### 3.2.5 Delete Blog Post
- **Authentication:** Required (JWT)
- **Authorization:** Only the author can delete their own blog
- **Validation:**
  - Blog must exist
  - User must be the original author
- **Response:** Success message

### 3.3 File Upload Management

#### 3.3.1 Image Upload Handler
- **Storage:** Local disk storage in `/uploads` directory
- **Auto-Creation:** Uploads directory created if not exists
- **File Naming:** `{fieldname}-{timestamp}-{random}.{ext}`
- **Validation:**
  - MIME type check (must be image/*)
  - File size limit: 5MB
- **Error Handling:** Rejects non-image files

---

## 4. API Specifications

### 4.1 Authentication Endpoints

#### POST /api/auth/register
**Description:** Register a new user account

**Request Body:**
```json
{
  "name": "string (required)",
  "email": "string (required)",
  "password": "string (required)"
}
```

**Success Response (201):**
```json
{
  "token": "jwt_token_string",
  "user": {
    "id": "user_id",
    "name": "user_name",
    "email": "user_email"
  }
}
```

**Error Responses:**
- `400` - Missing fields or user already exists
- `500` - Server error

---

#### POST /api/auth/login
**Description:** Authenticate existing user

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Success Response (200):**
```json
{
  "token": "jwt_token_string",
  "user": {
    "id": "user_id",
    "name": "user_name",
    "email": "user_email"
  }
}
```

**Error Responses:**
- `400` - Missing fields
- `401` - Invalid credentials
- `500` - Server error

---

### 4.2 Blog Endpoints

#### GET /api/blogs
**Description:** Retrieve all blog posts (public)

**Authentication:** None

**Success Response (200):**
```json
[
  {
    "_id": "blog_id",
    "title": "Blog Title",
    "content": "Blog content...",
    "imageUrl": "/uploads/image-123456.jpg",
    "author": {
      "_id": "user_id",
      "name": "Author Name",
      "email": "author@email.com"
    },
    "createdAt": "2025-01-18T00:00:00.000Z",
    "updatedAt": "2025-01-18T00:00:00.000Z"
  }
]
```

**Error Responses:**
- `500` - Server error

---

#### GET /api/blogs/:id
**Description:** Retrieve a specific blog post by ID

**Authentication:** None

**URL Parameters:**
- `id` - Blog post ObjectId

**Success Response (200):**
```json
{
  "_id": "blog_id",
  "title": "Blog Title",
  "content": "Blog content...",
  "imageUrl": "/uploads/image-123456.jpg",
  "author": {
    "_id": "user_id",
    "name": "Author Name",
    "email": "author@email.com"
  },
  "createdAt": "2025-01-18T00:00:00.000Z",
  "updatedAt": "2025-01-18T00:00:00.000Z"
}
```

**Error Responses:**
- `404` - Blog not found
- `500` - Server error

---

#### POST /api/blogs
**Description:** Create a new blog post

**Authentication:** Required (Bearer Token)

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**Request Body (multipart/form-data):**
```
title: string (required)
content: string (required)
image: file (optional, max 5MB)
```

**Success Response (201):**
```json
{
  "_id": "blog_id",
  "title": "Blog Title",
  "content": "Blog content...",
  "imageUrl": "/uploads/image-123456.jpg",
  "author": "user_id",
  "createdAt": "2025-01-18T00:00:00.000Z",
  "updatedAt": "2025-01-18T00:00:00.000Z"
}
```

**Error Responses:**
- `400` - Missing required fields
- `401` - Unauthorized (invalid/missing token)
- `500` - Server error

---

#### PATCH /api/blogs/:id
**Description:** Update an existing blog post

**Authentication:** Required (Bearer Token)

**Authorization:** Must be the blog author

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**URL Parameters:**
- `id` - Blog post ObjectId

**Request Body (multipart/form-data):**
```
title: string (optional)
content: string (optional)
image: file (optional, max 5MB)
```

**Success Response (200):**
```json
{
  "_id": "blog_id",
  "title": "Updated Title",
  "content": "Updated content...",
  "imageUrl": "/uploads/new-image-123456.jpg",
  "author": "user_id",
  "createdAt": "2025-01-18T00:00:00.000Z",
  "updatedAt": "2025-01-18T00:30:00.000Z"
}
```

**Error Responses:**
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (not the author)
- `404` - Blog not found
- `500` - Server error

---

#### DELETE /api/blogs/:id
**Description:** Delete a blog post

**Authentication:** Required (Bearer Token)

**Authorization:** Must be the blog author

**Headers:**
```
Authorization: Bearer {jwt_token}
```

**URL Parameters:**
- `id` - Blog post ObjectId

**Success Response (200):**
```json
{
  "message": "Deleted"
}
```

**Error Responses:**
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (not the author)
- `404` - Blog not found
- `500` - Server error

---

### 4.3 Documentation Endpoint

#### GET /docs
**Description:** Interactive Swagger API documentation

**Features:**
- OpenAPI 3.0.0 specification
- Try-it-out functionality
- Authentication support (Bearer token)
- Request/response examples
- Schema definitions

---

## 5. Data Models

### 5.1 User Model

**Collection Name:** `users`

**Schema Definition:**
```typescript
interface IUser {
  _id: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}
```

**Field Specifications:**

| Field | Type | Required | Unique | Indexed | Additional |
|-------|------|----------|--------|---------|------------|
| name | String | Yes | No | No | - |
| email | String | Yes | Yes | Yes | Lowercase, trimmed |
| passwordHash | String | Yes | No | No | Bcrypt hashed |
| createdAt | Date | Auto | No | No | Timestamp |
| updatedAt | Date | Auto | No | No | Timestamp |

**Indexes:**
- `email` (unique, ascending)

**Timestamps:** Enabled (automatic createdAt/updatedAt)

---

### 5.2 Blog Model

**Collection Name:** `blogs`

**Schema Definition:**
```typescript
interface IBlog {
  _id: ObjectId;
  title: string;
  content: string;
  imageUrl?: string;
  author: ObjectId; // Reference to User
  createdAt: Date;
  updatedAt: Date;
}
```

**Field Specifications:**

| Field | Type | Required | Reference | Additional |
|-------|------|----------|-----------|------------|
| title | String | Yes | - | Trimmed |
| content | String | Yes | - | - |
| imageUrl | String | No | - | File path |
| author | ObjectId | Yes | User._id | Populated in queries |
| createdAt | Date | Auto | - | Timestamp |
| updatedAt | Date | Auto | - | Timestamp |

**Relationships:**
- `author` → One-to-Many relationship with User model
- Each blog has one author
- One user can have many blogs

**Timestamps:** Enabled (automatic createdAt/updatedAt)

---

### 5.3 Database Schema Diagram

```
┌─────────────────┐
│     User        │
├─────────────────┤
│ _id: ObjectId   │◄───┐
│ name: String    │    │
│ email: String   │    │
│ passwordHash    │    │
│ createdAt: Date │    │
│ updatedAt: Date │    │
└─────────────────┘    │
                       │
                       │ author
                       │ (Reference)
                       │
┌─────────────────┐    │
│     Blog        │    │
├─────────────────┤    │
│ _id: ObjectId   │    │
│ title: String   │    │
│ content: String │    │
│ imageUrl: String│    │
│ author: ObjectId├────┘
│ createdAt: Date │
│ updatedAt: Date │
└─────────────────┘
```

---

## 6. Security & Authentication

### 6.1 Authentication Strategy

**Mechanism:** JSON Web Tokens (JWT)

**Token Structure:**
```json
{
  "userId": "user_object_id",
  "iat": 1234567890,
  "exp": 1234567890
}
```

**Token Properties:**
- **Lifetime:** 7 days
- **Algorithm:** Default (HS256)
- **Secret:** Environment variable `JWT_SECRET`
- **Format:** Bearer token in Authorization header

### 6.2 Password Security

**Hashing Algorithm:** Bcrypt

**Configuration:**
- **Salt Rounds:** 10
- **Implementation:** Automatic salting during hash generation
- **Storage:** Only password hash stored, never plain text

**Password Flow:**
1. User submits password during registration/login
2. Password hashed using bcrypt with 10 salt rounds
3. Hash stored in database
4. Login compares submitted password with stored hash

### 6.3 Authorization Middleware

**File:** `src/middleware/auth.ts`

**Function:** `requireAuth`

**Process:**
1. Extract Authorization header from request
2. Validate header format: `Bearer {token}`
3. Extract token from header
4. Verify token using JWT_SECRET
5. Decode userId from token payload
6. Attach userId to request object
7. Pass control to next middleware/controller

**Error Cases:**
- Missing Authorization header → 401 Unauthorized
- Missing token → 401 Unauthorized
- Invalid token signature → 401 Unauthorized
- Expired token → 401 Unauthorized
- Missing JWT_SECRET → 500 Internal Server Error

### 6.4 Route Protection

**Protected Endpoints:**
- `POST /api/blogs` - Create blog
- `PATCH /api/blogs/:id` - Update blog
- `DELETE /api/blogs/:id` - Delete blog

**Public Endpoints:**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/blogs` - List all blogs
- `GET /api/blogs/:id` - Get single blog
- `GET /docs` - API documentation

### 6.5 Resource Authorization

**Blog Operations:**
- **Creation:** Authenticated users can create blogs
- **Reading:** Public access to all blogs
- **Updating:** Only the author can update their blog
- **Deletion:** Only the author can delete their blog

**Authorization Check:**
```typescript
if (blog.author.toString() !== req.userId) {
  return res.status(403).json({ message: "Forbidden" });
}
```

### 6.6 Input Validation

**Registration/Login:**
- Required field validation
- Email format (lowercase enforcement)
- Trimming whitespace
- Duplicate email check

**Blog Operations:**
- Title and content required for creation
- Field type validation
- Optional field handling for updates

**File Uploads:**
- MIME type validation (images only)
- File size limit: 5MB
- Extension-based validation

### 6.7 CORS Configuration

**Status:** Enabled

**Configuration:**
```typescript
app.use(cors());
```

**Behavior:** Default CORS settings (all origins allowed)

**Recommendation for Production:**
```typescript
app.use(cors({
  origin: ['https://yourdomain.com'],
  credentials: true
}));
```

### 6.8 Security Best Practices Implemented

✅ **Implemented:**
- Password hashing with bcrypt
- JWT-based authentication
- Authorization checks for protected resources
- Input validation and sanitization
- Error handling without information leakage
- Environment variable for secrets
- CORS enabled for cross-origin requests
- File upload restrictions (type and size)

⚠️ **Recommendations for Production:**
- Implement rate limiting (e.g., express-rate-limit)
- Add helmet.js for security headers
- Configure CORS with specific origins
- Implement refresh token mechanism
- Add input validation library (e.g., Joi, express-validator)
- Implement HTTPS in production
- Add logging for security events
- Implement request ID tracking
- Add API versioning
- Consider implementing RBAC (Role-Based Access Control)

---

## 7. Dependencies & Integrations

### 7.1 Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^4.21.2 | Web application framework |
| mongoose | ^8.19.1 | MongoDB ODM |
| bcrypt | ^6.0.0 | Password hashing |
| jsonwebtoken | ^9.0.2 | JWT authentication |
| multer | ^2.0.2 | File upload handling |
| dotenv | ^17.2.3 | Environment variable management |
| cors | ^2.8.5 | CORS middleware |
| morgan | ^1.10.1 | HTTP request logger |
| swagger-jsdoc | ^6.2.8 | OpenAPI spec generation |
| swagger-ui-express | ^5.0.1 | API documentation UI |

### 7.2 Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| typescript | ^5.9.3 | Type safety and compilation |
| tsx | ^4.20.6 | TypeScript execution |
| ts-node | ^10.9.2 | TypeScript Node.js runtime |
| @types/express | ^5.0.3 | Express type definitions |
| @types/bcrypt | ^6.0.0 | Bcrypt type definitions |
| @types/jsonwebtoken | ^9.0.10 | JWT type definitions |
| @types/morgan | ^1.9.10 | Morgan type definitions |
| @types/multer | ^2.0.0 | Multer type definitions |
| @types/swagger-jsdoc | ^6.0.4 | Swagger JSDoc types |
| @types/swagger-ui-express | ^4.1.8 | Swagger UI types |
| @types/cors | ^2.8.19 | CORS type definitions |
| @types/node | ^24.6.2 | Node.js type definitions |

### 7.3 External Services

**MongoDB Atlas:**
- **Service:** Cloud-hosted MongoDB database
- **Connection:** Via connection string in environment variable
- **Features Used:**
  - Managed database service
  - Automatic backups
  - Connection pooling
  - Replica sets

### 7.4 File System Integration

**Local Storage:**
- **Directory:** `/uploads`
- **Purpose:** Store uploaded blog images
- **Auto-creation:** Directory created if not exists
- **Access:** Static file serving (needs configuration)

**Note:** For production, consider integrating cloud storage:
- AWS S3
- Google Cloud Storage
- Cloudinary
- Azure Blob Storage

---

## 8. Deployment Requirements

### 8.1 Environment Variables

**Required Configuration:**

```env
# Database
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/dbname

# Authentication
JWT_SECRET=your_secure_random_string_here

# Server (Optional)
PORT=8080
NODE_ENV=production
```

**Environment Setup:**
1. Create `.env` file in project root
2. Copy the template above
3. Replace placeholder values with actual credentials
4. Never commit `.env` to version control
5. Add `.env` to `.gitignore`

**Security Notes:**
- Use strong, random JWT_SECRET (minimum 32 characters)
- Keep MongoDB credentials secure
- Use different secrets for dev/staging/production
- Rotate secrets periodically

---

### 8.2 System Requirements

**Minimum Requirements:**
- Node.js: v18.x or higher
- npm: v8.x or higher
- MongoDB: v5.0 or higher
- RAM: 512MB minimum
- Storage: 1GB minimum (for uploads)

**Recommended:**
- Node.js: v20.x LTS
- RAM: 2GB
- Storage: 10GB+ (depends on usage)
- CPU: 2 cores

---

### 8.3 Build Process

**Development Mode:**
```bash
npm run dev
```
- Uses tsx for hot-reload
- Watches for file changes
- No build step required

**Production Build:**
```bash
npm run build
npm start
```
- TypeScript compilation to JavaScript
- Output directory: `dist/`
- Entry point: `dist/index.js`

**Build Output:**
```
dist/
├── index.js
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
└── utils/
```

---

### 8.4 Deployment Platforms

**Recommended Platforms:**

**1. Vercel/Netlify (Serverless):**
- May require adapter for Express
- Consider Next.js API routes as alternative
- Free tier available

**2. Railway/Render:**
- Native Node.js support
- Easy MongoDB integration
- Automatic deployments from Git
- Free tier available

**3. AWS (EC2/ECS):**
- Full control over environment
- Requires manual configuration
- Scalable infrastructure
- Pay-as-you-go pricing

**4. DigitalOcean App Platform:**
- Managed Node.js hosting
- Built-in database support
- Easy scaling
- Affordable pricing

**5. Heroku:**
- Simple deployment process
- Add-ons for MongoDB
- Automatic SSL
- Free tier available

---

### 8.5 Deployment Checklist

**Pre-Deployment:**
- [ ] Set all environment variables
- [ ] Update CORS configuration for production domains
- [ ] Configure MongoDB Atlas IP whitelist
- [ ] Test build process locally
- [ ] Review security settings
- [ ] Set up error monitoring (e.g., Sentry)
- [ ] Configure logging service
- [ ] Set NODE_ENV=production

**Static File Serving:**
Add this to `src/index.ts` for serving uploaded images:
```typescript
import path from 'path';
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
```

**Database Indexes:**
Ensure indexes are created on:
- `users.email` (unique)

**SSL/HTTPS:**
- Enable HTTPS in production
- Use platform-provided SSL or Let's Encrypt
- Redirect HTTP to HTTPS

**Monitoring:**
- Set up uptime monitoring
- Configure error tracking
- Implement logging aggregation
- Monitor database performance

---

### 8.6 CI/CD Pipeline (Optional)

**GitHub Actions Example:**
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - run: npm test
      # Add deployment step based on platform
```

---

### 8.7 Scaling Considerations

**Horizontal Scaling:**
- Use load balancer (nginx, AWS ALB)
- Multiple server instances
- Shared MongoDB connection
- Centralized file storage (S3, etc.)
- Session management with Redis

**Vertical Scaling:**
- Increase server resources
- Optimize database queries
- Add database indexes
- Implement caching

**Performance Optimization:**
- Enable gzip compression
- Implement API rate limiting
- Add response caching
- Optimize database queries
- Use CDN for static assets

---

## 9. Development Workflow

### 9.1 Getting Started

**Initial Setup:**
```bash
# Clone repository
git clone <repository-url>
cd practise

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev
```

**Project Structure:**
```
practise/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── index.ts         # Application entry point
├── uploads/             # Uploaded files (gitignored)
├── dist/                # Compiled JavaScript (gitignored)
├── .env                 # Environment variables (gitignored)
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
└── README.md            # Project documentation
```

---

### 9.2 Available Scripts

**Development:**
```bash
npm run dev
```
- Starts development server with hot-reload
- Watches for file changes
- Runs on port 8080 by default

**Production Build:**
```bash
npm run build
```
- Compiles TypeScript to JavaScript
- Output to `dist/` directory

**Start Production:**
```bash
npm start
```
- Runs compiled JavaScript from `dist/`
- Requires `npm run build` first

**Testing:**
```bash
npm test
```
- Currently not configured (placeholder)
- TODO: Add Jest or Mocha test suite

---

### 9.3 API Testing

**Using Swagger UI:**
1. Start the server: `npm run dev`
2. Navigate to: http://localhost:8080/docs
3. Test endpoints directly in browser

**Using cURL:**
```bash
# Register a user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"securepass123"}'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"securepass123"}'

# Create a blog (replace TOKEN with actual JWT)
curl -X POST http://localhost:8080/api/blogs \
  -H "Authorization: Bearer TOKEN" \
  -F "title=My First Blog" \
  -F "content=This is the content" \
  -F "image=@/path/to/image.jpg"

# Get all blogs
curl http://localhost:8080/api/blogs
```

**Using Postman:**
1. Import OpenAPI spec from `/docs`
2. Set up environment variables for base URL and token
3. Test all endpoints with GUI

---

### 9.4 Database Management

**MongoDB Connection:**
- Uses Mongoose ODM
- Auto-connects on server start
- Graceful shutdown on SIGINT

**Viewing Data:**
- MongoDB Compass (GUI)
- MongoDB Atlas web interface
- mongosh (CLI)

**Database Operations:**
```bash
# Connect to database
mongosh "mongodb+srv://cluster.mongodb.net/dbname" --username <user>

# View collections
show collections

# Query users
db.users.find()

# Query blogs
db.blogs.find().populate('author')
```

---

### 9.5 Code Style & Standards

**TypeScript:**
- Strict mode enabled
- ES Module syntax
- Interface-based type definitions
- Async/await for asynchronous operations

**Naming Conventions:**
- PascalCase: Interfaces, Models, Classes
- camelCase: Functions, variables, methods
- UPPER_SNAKE_CASE: Environment variables, constants

**File Organization:**
- One model per file
- One controller per resource
- Grouped routes by feature
- Shared utilities in utils/

---

### 9.6 Error Handling

**Error Response Format:**
```json
{
  "message": "Error description"
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (auth required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

**Logging:**
- Morgan for HTTP request logging
- Console logging for errors
- Recommendation: Add structured logging (Winston, Pino)

---

### 9.7 Future Enhancements

**Suggested Features:**
- [ ] Blog categories and tags
- [ ] Blog search functionality
- [ ] Pagination for blog lists
- [ ] User profiles with bio and avatar
- [ ] Comments system
- [ ] Like/favorite functionality
- [ ] Draft blog posts
- [ ] Rich text editor support
- [ ] Social media sharing
- [ ] Email notifications
- [ ] Analytics dashboard
- [ ] Admin panel
- [ ] Multi-language support
- [ ] SEO optimization
- [ ] RSS feed generation

**Technical Improvements:**
- [ ] Add comprehensive test suite
- [ ] Implement request validation library
- [ ] Add rate limiting
- [ ] Implement refresh tokens
- [ ] Set up monitoring and alerting
- [ ] Add database migration system
- [ ] Implement caching layer (Redis)
- [ ] Add API versioning
- [ ] Implement WebSocket for real-time updates
- [ ] Create Docker containerization
- [ ] Set up CI/CD pipeline
- [ ] Add code coverage reporting
- [ ] Implement feature flags

---

## Appendices

### A. Quick Reference

**Base URL:** `http://localhost:8080`

**Auth Endpoints:**
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user

**Blog Endpoints:**
- GET `/api/blogs` - List all blogs (public)
- GET `/api/blogs/:id` - Get single blog (public)
- POST `/api/blogs` - Create blog (auth)
- PATCH `/api/blogs/:id` - Update blog (auth, owner only)
- DELETE `/api/blogs/:id` - Delete blog (auth, owner only)

**Documentation:**
- GET `/docs` - Swagger UI

---

### B. Troubleshooting

**Common Issues:**

**1. Database Connection Failed:**
```
Solution:
- Verify MONGODB_URL in .env
- Check network connectivity
- Verify MongoDB Atlas IP whitelist
- Ensure credentials are correct
```

**2. JWT_SECRET Not Configured:**
```
Solution:
- Add JWT_SECRET to .env file
- Use a strong random string
- Restart the server
```

**3. File Upload Failed:**
```
Solution:
- Check uploads directory exists
- Verify file size < 5MB
- Ensure file is an image type
- Check disk space
```

**4. Authorization Errors:**
```
Solution:
- Verify token format: "Bearer {token}"
- Check token expiration (7 days)
- Ensure JWT_SECRET matches
- Re-login to get new token
```

---

### C. Contact & Support

**Documentation:**
- API Docs: http://localhost:8080/docs
- This PRD: PRD.md

**Generated By:** Cline AI Assistant  
**Date:** January 18, 2025  
**Version:** 1.0.0

---

**END OF DOCUMENT**
