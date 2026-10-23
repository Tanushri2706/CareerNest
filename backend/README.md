# Job Portal Backend API

A production-ready Node.js, Express, and MongoDB REST API backend with JWT authentication, role-based authorization, server-side validation, error handling, and search/filtering features.

---

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs password hashing
- **Security**: Helmet, CORS
- **Validation**: express-validator

---

## 🚀 Getting Started

### 1. Installation

Navigate to the `backend` directory and install dependencies:

```bash
cd backend
npm install
```

### 2. Environment Variables Setup

Create a `.env` file in the `backend` directory (or copy from `.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job-portal-x
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Database Seeding (Optional)

To seed initial users, sample jobs, and application data:

```bash
npm run seed
```

Default accounts created by seed script:
- **Applicant User**: `john@example.com` / `password123`
- **Employer User**: `employer@example.com` / `password123`
- **Admin User**: `admin@example.com` / `password123`

### 4. Running the Backend Server

Start development mode with auto-reload:

```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

---

## 📖 API Documentation

### 🔑 Authentication APIs

#### 1. Register User
- **Method**: `POST`
- **URL**: `/api/auth/register`
- **Authentication**: Public
- **Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "user"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "673f...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbG..."
  }
}
```

#### 2. Login User
- **Method**: `POST`
- **URL**: `/api/auth/login`
- **Authentication**: Public
- **Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "User authenticated successfully",
  "data": {
    "_id": "673f...",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbG..."
  }
}
```

#### 3. Get Current User
- **Method**: `GET`
- **URL**: `/api/auth/me`
- **Authentication**: Protected (`Bearer <JWT_TOKEN>`)

---

### 👤 User / Profile APIs

#### 1. Get Profile
- **Method**: `GET`
- **URL**: `/api/users/profile`
- **Authentication**: Protected

#### 2. Update Profile
- **Method**: `PUT`
- **URL**: `/api/users/profile`
- **Authentication**: Protected
- **Request Body**:
```json
{
  "name": "John Doe Updated",
  "phone": "9998887770",
  "profile": {
    "skills": ["React.js", "Node.js", "MongoDB"],
    "resumeAttached": true
  }
}
```

---

### 💼 Job APIs

#### 1. Get All Jobs (With Search & Filters)
- **Method**: `GET`
- **URL**: `/api/jobs`
- **Authentication**: Public
- **Query Parameters**:
  - `search`: Keyword query (matches title, company, description, skills, category, location)
  - `location`: e.g. `Delhi` or `Mumbai`
  - `jobType`: `Full Time`, `Part Time`, `Internship`, `Remote`, `Contract`
  - `category`: e.g. `Frontend`, `Backend`, `HR`, `UI/UX`, `Data Science`
  - `experience`: e.g. `Fresher`, `2-4 Years`
- **Example**: `/api/jobs?search=react&location=Delhi&jobType=Full%20Time`

#### 2. Get Single Job
- **Method**: `GET`
- **URL**: `/api/jobs/:id`
- **Authentication**: Public

#### 3. Create Job
- **Method**: `POST`
- **URL**: `/api/jobs`
- **Authentication**: Protected (Role: `employer` or `admin`)
- **Request Body**:
```json
{
  "title": "Senior React Developer",
  "company": "Tech Corp",
  "description": "Build high-performance web applications using React and Tailwind.",
  "location": "New Delhi, India",
  "salary": "$120,000 - $150,000",
  "jobType": "Full Time",
  "experience": "3+ Years",
  "skills": ["React.js", "JavaScript", "CSS"],
  "category": "Frontend"
}
```

#### 4. Update Job
- **Method**: `PUT`
- **URL**: `/api/jobs/:id`
- **Authentication**: Protected (Job Creator / Admin)

#### 5. Delete Job
- **Method**: `DELETE`
- **URL**: `/api/jobs/:id`
- **Authentication**: Protected (Job Creator / Admin)

---

### 📑 Application APIs

#### 1. Apply for Job
- **Method**: `POST`
- **URL**: `/api/applications`
- **Authentication**: Protected (User)
- **Request Body**:
```json
{
  "jobId": "673f1234...",
  "coverLetter": "I am interested in this position.",
  "resume": "https://example.com/my-resume.pdf"
}
```

#### 2. Get My Applications
- **Method**: `GET`
- **URL**: `/api/applications/my`
- **Authentication**: Protected

#### 3. Get Applications for a Job
- **Method**: `GET`
- **URL**: `/api/applications/job/:jobId`
- **Authentication**: Protected (Employer / Admin)

#### 4. Update Application Status
- **Method**: `PUT`
- **URL**: `/api/applications/:id/status`
- **Authentication**: Protected (Employer / Admin)
- **Request Body**:
```json
{
  "status": "Shortlisted"
}
```
*(Valid statuses: `Applied`, `Under Review`, `Shortlisted`, `Rejected`, `Selected`)*

---

## 🔒 Security & Response Format

All responses follow a consistent JSON structure:

Success:
```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Error description"
}
```
