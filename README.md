# Book Management Application - Full Stack Implementation

A comprehensive full-stack book management application with **role-based access control (RBAC)** built with Node.js/Express backend, React frontend, and MongoDB database.

## Features

- ✅ User authentication with JWT tokens
- ✅ Role-based access control (Admin & Regular User)
- ✅ Admin users: Full CRUD operations on books
- ✅ Regular users: Read-only access to books
- ✅ Responsive React frontend with role-based UI
- ✅ Comprehensive API documentation
- ✅ Input validation and error handling
- ✅ Secure password hashing with bcrypt
- ✅ Protected routes and middleware

## Project Structure

```
.
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── bookController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── rbac.js
│   ├── models/
│   │   ├── User.js
│   │   └── Book.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── bookRoutes.js
│   ├── package.json
│   ├── .env
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── apiClient.js
│   │   ├── components/
│   │   │   ├── AdminRoute.js
│   │   │   ├── CreateBook.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Login.js
│   │   │   ├── ProtectedRoute.js
│   │   │   └── Register.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── styles/
│   │   │   ├── Auth.css
│   │   │   ├── BookForm.css
│   │   │   └── Dashboard.css
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   ├── package.json
│   ├── .env
│   └── .gitignore
├── README.md
└── API_DOCUMENTATION.md
```

## Technology Stack

### Backend
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing
- **Environment**: Node.js

### Frontend
- **Library**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: CSS3

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas)

## Installation & Setup

### 1. Backend Setup

```bash
cd backend
npm install
```

**Configure `.env` file:**

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/book_management
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

**Start the backend server:**

```bash
npm run dev
```

The server will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

**Configure `.env` file:**

```
REACT_APP_API_URL=http://localhost:5000/api
```

**Start the React development server:**

```bash
npm start
```

The frontend will open at `http://localhost:3000`

## User Roles and Permissions

### Admin Role
- Full CRUD operations on books
- Can assign admin role to other users
- Can view all users
- Access to all endpoints

### Regular User Role (Default)
- Read-only access to books
- Can view their own profile
- Can register and log in
- Limited endpoint access

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user (default role: user) |
| POST | `/api/auth/login` | Public | Login user and receive JWT token |
| GET | `/api/auth/profile` | Protected | Get current user profile |
| PUT | `/api/auth/assign-admin` | Admin Only | Assign admin role to user |
| GET | `/api/auth/users` | Admin Only | Get all users |

### Book Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/books` | Protected | Get all books |
| GET | `/api/books/:id` | Protected | Get book by ID |
| GET | `/api/books/category/:category` | Protected | Search books by category |
| POST | `/api/books` | Admin Only | Create new book |
| PUT | `/api/books/:id` | Admin Only | Update book |
| DELETE | `/api/books/:id` | Admin Only | Delete book |

## Authentication Flow

1. **User Registration**
   - User provides name, email, and password
   - Account is created with `role: 'user'` by default
   - JWT token is returned for immediate login

2. **User Login**
   - User provides email and password
   - Credentials are validated
   - JWT token is issued with user data including role

3. **Token Usage**
   - Token is stored in localStorage
   - Token is sent in `Authorization: Bearer <token>` header
   - Middleware validates token on protected routes

4. **Admin Role Assignment**
   - Only existing admins can assign admin role
   - Admin assignment is done via `/api/auth/assign-admin` endpoint
   - User role is updated in database

## Authorization & RBAC Implementation

### Middleware Stack

1. **Authentication Middleware** (`middleware/auth.js`)
   - Verifies JWT token
   - Extracts user information
   - Rejects requests without valid token

2. **RBAC Middleware** (`middleware/rbac.js`)
   - Checks user role
   - Compares against required roles
   - Returns 403 Forbidden if unauthorized

### Protected Routes Example

```javascript
// Only authenticated users can access
router.get('/books', auth, bookController.getAllBooks);

// Only admins can access
router.post('/books', auth, authorize('admin'), bookController.createBook);
```

## Frontend Role-Based UI

### Components

1. **Login & Register** - Public authentication pages
2. **Dashboard** - Shows all books
   - Regular users: See books, view details
   - Admins: See books + Add/Edit/Delete buttons
3. **CreateBook** - Admin-only form (protected by AdminRoute)
4. **ProtectedRoute** - Wrapper for authenticated pages
5. **AdminRoute** - Wrapper for admin-only pages

### Context-Based Access Control

The app uses React Context (`AuthContext`) to:
- Store authenticated user information
- Manage JWT token
- Provide `isAdmin()` and `isAuthenticated()` helpers
- Conditionally render UI based on role

## Testing

### Test Scenarios

1. **User Registration**
   - Create new user account
   - Verify default role is 'user'
   - Confirm JWT token is returned

2. **User Login**
   - Login with correct credentials
   - Login with incorrect credentials (should fail)
   - Verify role is included in token

3. **Book Reading** (All users)
   - Fetch all books
   - Fetch single book by ID
   - Search by category

4. **Book Creation** (Admin only)
   - Admin creates book (should succeed)
   - Regular user creates book (should fail with 403)

5. **Book Update** (Admin only)
   - Admin updates book (should succeed)
   - Regular user updates book (should fail with 403)

6. **Book Deletion** (Admin only)
   - Admin deletes book (should succeed)
   - Regular user deletes book (should fail with 403)

7. **Role Assignment** (Admin only)
   - Admin assigns admin role to user (should succeed)
   - Regular user assigns admin role (should fail with 403)

### Using curl or Postman

**Example - Register User:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Example - Create Book (Admin):**
```bash
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "Fiction",
    "pages": 180,
    "price": 12.99
  }'
```

## Deployment Plan

### Phase 1: Pre-Deployment (Development)
- ✅ Implement core features
- ✅ Create comprehensive tests
- ✅ Review code and security
- ✅ Document API thoroughly
- ✅ Test all user roles

### Phase 2: Staging
- Deploy backend to staging server
- Deploy frontend to staging CDN
- Run integration tests
- Verify database migrations
- Test with production-like data

### Phase 3: Production Deployment
- Update `.env` with production values
- Deploy MongoDB to production (Atlas/Self-hosted)
- Deploy backend to production server (Heroku/AWS)
- Deploy frontend to CDN (Vercel/Netlify)
- Set up monitoring and logging

### Backward Compatibility
- Existing users retain current roles
- API versioning not needed (single version)
- Database schema supports future extensions
- Migration scripts provided for role updates

## Monitoring & Post-Deployment

### Monitoring Checklist
- [ ] Verify API health endpoint responds
- [ ] Test user registration flow
- [ ] Verify role assignment works
- [ ] Check book CRUD operations
- [ ] Monitor error logs for 401/403
- [ ] Verify JWT token expiration
- [ ] Test database connections

### Key Metrics
- Average response time < 200ms
- Success rate > 99%
- Error rate < 0.1%
- Token validation latency < 50ms

### Rollback Plan
1. Keep previous version deployed
2. DNS can be changed to rollback
3. Database changes are backward compatible
4. No breaking changes in API

## Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information"
}
```

### Common Error Codes
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

## Security Features

1. **Password Security**
   - Passwords hashed with bcrypt (10 salt rounds)
   - Never stored in plain text
   - Not returned in API responses

2. **JWT Security**
   - Token includes user ID, email, and role
   - Expires after 7 days
   - Signed with secret key

3. **Request Validation**
   - Input sanitization
   - Email format validation
   - Password strength requirements

4. **CORS Protection**
   - Frontend origin allowed
   - Credentials supported

## Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running
- Check connection string in `.env`
- Ensure network access for MongoDB Atlas

### JWT Token Errors
- Token expired: User needs to login again
- Invalid token: Clear localStorage and re-authenticate
- Missing token: Ensure Authorization header is set

### CORS Errors
- Verify frontend URL in CORS configuration
- Check that both apps are running
- Clear browser cache

## Future Enhancements

1. Email verification for new accounts
2. Password reset functionality
3. Book ratings and reviews
4. User profiles with avatars
5. Book recommendations
6. Advanced search filters
7. OAuth/Google login integration
8. API rate limiting
9. Redis caching for performance
10. Admin dashboard with analytics

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Create pull request

## License

ISC

## Support

For issues or questions, please contact the development team.

---

**Last Updated**: March 8, 2026
**Version**: 1.0.0
