# TaskFlow – Personal To-Do App

A secure, multi-user task management application built to help users organize, track, and manage their daily tasks efficiently.

## 🚀 Features

### Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Logout functionality

### Task Management
- Create, view, update, and delete tasks
- Mark tasks as completed or reopen them
- Set task priority: Low, Medium, High
- Add task descriptions and due dates
- Search and filter tasks

### Dashboard
- View pending and completed tasks
- Track overdue and upcoming tasks
- Organized task overview

### Profile & Settings
- Update personal information
- Change account password
- Secure user-specific task access

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- REST API

**Database & Security**
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs

## 📁 Project Structure

```text
Personal-Todo-App/
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/jaypatil0326-cell/Personal-Todo-App.git
cd Personal-Todo-App
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 🔐 Security & Privacy

- Passwords are hashed before storage.
- Protected API routes require JWT authentication.
- Every task operation is restricted to the authenticated user.
- Environment variables are used for sensitive configuration.
- `.env` files are excluded from Git using `.gitignore`.

## 🔗 API Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get profile |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |
| GET | `/api/tasks` | Get user's tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## 👨‍💻 Developer

**Jay Patil**

GitHub: [jaypatil0326-cell](https://github.com/jaypatil0326-cell)

---

*Developed as a Full Stack Web Development Internship Project.*