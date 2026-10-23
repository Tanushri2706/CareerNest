# CareerNest - Full Stack Job Portal Application

A modern, responsive, full-stack Job Portal web application built with **React, Vite, Node.js, Express.js, MongoDB, Mongoose, and JWT authentication**.

---

## 🌟 Key Features

- 🔒 **Secure Authentication**: JWT-based user authentication & bcrypt password hashing.
- 👥 **Role-Based Authorization**: User, Employer, and Admin roles with permission controls.
- 💼 **Job Management**: Full CRUD operations for job posts (Employer/Admin).
- 🔍 **Real-time Search & Filtering**: Multi-criteria MongoDB query filtering by keywords, category, location, job type, and experience.
- 📑 **Job Application Tracking**: Single-click application submission with duplicate prevention and application status management.
- 👤 **Dynamic User Profile**: Manage skills, profile details, and resume synchronization status.
- 🎨 **Glassmorphism UI**: Premium dark mode theme with neon aesthetics and interactive feedback toasts.

---

## 🏗️ Technology Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Vanilla CSS + Bootstrap 5 + Bootstrap Icons
- **HTTP Client**: Built-in Fetch API service layer

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js (MVC Pattern)
- **Database**: MongoDB & Mongoose ODM
- **Authentication**: JWT (`jsonwebtoken`) + Password Hashing (`bcryptjs`)
- **Validation & Security**: `express-validator`, `cors`, `helmet`, `dotenv`

---

## 📁 Project Directory Structure

```text
job-portal-x/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic (register, login, me)
│   │   ├── userController.js     # User profile logic
│   │   ├── jobController.js      # Job CRUD & search/filter logic
│   │   └── applicationController.js # Application submission & review logic
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification & role authorization
│   │   ├── errorMiddleware.js    # Centralized JSON error handling
│   │   └── validationMiddleware.js # Input validation rules
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Job.js                # Job schema
│   │   └── Application.js        # Application schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── jobRoutes.js
│   │   └── applicationRoutes.js
│   ├── utils/
│   │   └── generateToken.js      # JWT token generator helper
│   ├── seed.js                   # MongoDB database seeder
│   ├── server.js                 # Express server entry point
│   ├── test-api.js               # Automated API test suite
│   ├── .env                      # Environment configuration
│   └── package.json
├── src/
│   ├── components/               # React UI components
│   ├── services/
│   │   └── api.js                # Frontend API client service
│   ├── App.jsx                   # Main application hub
│   └── index.css                 # Glassmorphic UI stylesheet
├── package.json
└── README.md
```

---

## ⚡ Quick Start & Setup Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) running locally on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI.

### 2. Installation

Install dependencies for both frontend and backend:

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Environment Variables Setup

Ensure `backend/.env` exists (configured automatically or copied from `backend/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job-portal-x
JWT_SECRET=supersecret_job_portal_jwt_key_9988776655
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 4. Database Seeding

To populate MongoDB with initial sample users, jobs, and applications:

```bash
npm run seed
```

**Default Test Credentials:**
- **Applicant Account**: `john@example.com` / `password123` *(Role: user)*
- **Employer Account**: `employer@example.com` / `password123` *(Role: employer)*
- **Admin Account**: `admin@example.com` / `password123` *(Role: admin)*

### 5. Running the Backend Server

```bash
npm run server
```

The Express API server starts at `http://localhost:5000`.

### 6. Running the Frontend Application

In a new terminal window:

```bash
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## 📖 Complete API Documentation

### 🔐 Auth Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT |
| `GET` | `/api/auth/me` | Protected | Fetch current logged-in user session |

#### Register Request Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "user"
}
```

---

### 👤 Profile Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/users/profile` | Protected | Fetch logged-in user profile |
| `PUT` | `/api/users/profile` | Protected | Update profile (skills, resume, bio) |

---

### 💼 Job Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/jobs` | Public | Get all jobs with optional search/filter params |
| `GET` | `/api/jobs/:id` | Public | Get complete job details by ID |
| `POST` | `/api/jobs` | Protected (Employer/Admin) | Create a new job post |
| `PUT` | `/api/jobs/:id` | Protected (Job Creator/Admin) | Update an existing job post |
| `DELETE` | `/api/jobs/:id` | Protected (Job Creator/Admin) | Delete a job post |

#### Search & Filter Query Example:
```http
GET /api/jobs?search=developer&location=Delhi&jobType=Full%20Time&category=Frontend
```

---

### 📑 Application Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/applications` | Protected (User) | Apply for a position |
| `GET` | `/api/applications/my` | Protected (User) | Get user's submitted applications |
| `GET` | `/api/applications/job/:jobId` | Protected (Employer/Admin) | View all applicants for a job |
| `PUT` | `/api/applications/:id/status` | Protected (Employer/Admin) | Update application status |

#### Application Status Values:
- `Applied`
- `Under Review`
- `Shortlisted`
- `Rejected`
- `Selected`

---

## 🧪 Automated Testing

To run the automated backend REST API test suite:

```bash
cd backend
node test-api.js
```

---

## 🛡️ Error Handling & Status Codes

- `200 OK`: Successful fetch / update operation
- `201 Created`: Resource successfully created
- `400 Bad Request`: Validation error or missing required fields
- `401 Unauthorized`: Missing or invalid JWT token
- `403 Forbidden`: User role unauthorized to perform action
- `404 Not Found`: Resource not found
- `409 Conflict`: Duplicate registration email or duplicate job application
- `500 Server Error`: Internal server exception
