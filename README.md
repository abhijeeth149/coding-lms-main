# Coding LMS - MERN Stack Application

![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)
![Node Version](https://img.shields.io/badge/Node-v18%2B-green)
![React](https://img.shields.io/badge/React-v19-blue)
![Express](https://img.shields.io/badge/Express-v5-white)
![MongoDB](https://img.shields.io/badge/MongoDB-Latest-green)

## Introduction

**Coding LMS** is a full-stack Learning Management System designed to help students practice programming through coding challenges and quizzes. It provides an interactive coding environment where users can solve problems in multiple languages, run their code against test cases, and track their submission history. For administrators, it offers tools to manage questions, users, and view analytics.

The application solves the problem of needing a lightweight, focused platform for coding education that supports real-time code execution and immediate feedback.

---

## Tech Stack

### Frontend
- **Framework:** [React](https://reactjs.org/) (Vite)
- **State Management:** React Hooks
- **Styling:** CSS3, Modular CSS
- **HTTP Client:** [Axios](https://axios-http.com/)
- **Code Editor:** [Monaco Editor](https://microsoft.github.io/monaco-editor/) (`@monaco-editor/react`)
- **Routing:** [React Router DOM](https://reactrouter.com/)

### Backend
- **Runtime:** [Node.js](https://nodejs.org/)
- **Framework:** [Express.js](https://expressjs.com/)
- **Database:** [MongoDB](https://www.mongodb.com/) (with [Mongoose](https://mongoosejs.com/))
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** `bcryptjs` (Password Hashing), `cors` (Cross-Origin Resource Sharing)

### DevOps / Tools
- **Linter:** ESLint
- **Development Server:** Nodemon (Backend), Vite (Frontend)
- **Code Execution:** Piston API (External service for running code)

---

## Prerequisites

Before cloning the repository, ensure you have the following installed:

1.  **Node.js**: v18.0.0 or higher is recommended.
2.  **npm** (Node Package Manager) or **yarn**.
3.  **MongoDB**: A local instance running on default port `27017` OR a MongoDB Atlas connection string.

---

## Environment Variables (.env)

You must configure environment variables for both the Client and Server.

### Backend (`/backend/.env`)

Create a file named `.env` in the `backend` directory:

```env
# Server Configuration
PORT=5000

# Database Connection
# Use explicit connection string (e.g., mongodb://localhost:27017/coding-lms)
MONGO_URI=mongodb://localhost:27017/coding-lms

# Security
# Secret key for signing JWT tokens (use a long random string)
JWT_SECRET=your_super_secret_jwt_key
```

### Frontend (`/frontend/.env`)

Create a file named `.env` in the `frontend` directory:

```env
# API Configuration
# Points to your running backend server
VITE_API_BASE=http://localhost:5000
```

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository_url>
cd coding-lms-main
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

---

## Running the Application

To run the full stack application, you will need two terminal windows.

### Development Mode

**Terminal 1: Backend**
```bash
cd backend
npm run dev
```
*Runs on `http://localhost:5000`*

**Terminal 2: Frontend**
```bash
cd frontend
npm run dev
```
*Runs on `http://localhost:5173` (typically)*

### Production Mode

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

---

## Project Structure

A high-level overview of the project's file structure and the responsibilities of key directories.

```
coding-lms-main/
├── backend/                  # Server-side logic
│   ├── src/
│   │   ├── config/           # Database configuration (db.js)
│   │   ├── middleware/       # Custom middleware (auth.js)
│   │   ├── models/           # Mongoose schemas (User, Question, Submission)
│   │   ├── routes/           # API Endpoints (Auth, Questions, Submissions)
│   │   └── server.js         # Entry point for the backend
│   ├── .env                  # Backend environment variables
│   └── package.json          # Backend dependencies
│
├── frontend/                 # Client-side application
│   ├── src/
│   │   ├── assets/           # Static assets (images, icons)
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Main application pages/views
│   │   ├── services/         # API service calls (auth.js)
│   │   ├── App.jsx           # Main App component
│   │   └── main.jsx          # React entry point
│   ├── .env                  # Frontend environment variables
│   └── package.json          # Frontend dependencies
│
└── README.md                 # Project documentation
```

---

## API Documentation

Key endpoints available in the application.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **Auth** | | |
| `POST` | `/api/auth/register` | Register a new student account. |
| `POST` | `/api/auth/login` | Log in a user and retrieve a JWT token. |
| **Questions** | | |
| `GET` | `/api/questions/languages/:lang` | Get all questions for a specific programming language. |
| `GET` | `/api/questions/dsa/:topic` | Get questions for a specific DSA topic. |
| `GET` | `/api/questions/:id` | Fetch a single question by ID. |
| **Execution** | | |
| `POST` | `/api/questions/:id/dry-run` | Run code against test cases without submitting (Dry Run). |
| `POST` | `/api/questions/:id/submit` | Submit a solution (Coding or MCQ) for grading. |
| **History** | | |
| `GET` | `/api/questions/:id/submissions` | Get submission history for a specific question. |

---

## Git Workflow

To contribute to this project, please follow these guidelines:

1.  **Branching:** Always create a new branch for your feature or fix.
    ```bash
    git checkout -b feature/my-new-feature
    ```
2.  **Commits:** Use descriptive commit messages.
    *   `feat: added new login page`
    *   `fix: resolved database connection error`
3.  **Pull Requests:** Push your branch and open a Pull Request (PR) to the `main` or `develop` branch.

---

## Troubleshooting

### Common Issues

**1. MongoDB Connection Error**
*   **Error:** `MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017`
*   **Fix:** Ensure your local MongoDB service is running. If you are using Atlas, check that `MONGO_URI` in `backend/.env` is correct and your IP is whitelisted.

**2. CORS Error in Frontend**
*   **Error:** `Access to XMLHttpRequest at '...' from origin '...' has been blocked by CORS policy`
*   **Fix:** Verify that the backend is running and `cors` is enabled in `server.js`. Ensure `VITE_API_BASE` in `frontend/.env` matches the backend URL exactly.

**3. "JWT_SECRET not defined"**
*   **Error:** Server crashes on login/register.
*   **Fix:** You forgot to add `JWT_SECRET` to your `backend/.env` file. Add it as shown in the Environment Variables section.
