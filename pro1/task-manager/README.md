# MVP Task Manager Web Application

A clean, functional, full-stack Minimum Viable Product (MVP) of a Task Manager application built for practice with frontend/backend development, REST APIs, database integration, and Git workflows.

## 🚀 Features

- **User Authentication**: Secure user registration and login powered by JWT authentication and hashed passwords.
- **Task Dashboard**: Responsive dashboard displaying task statistics (Total, Pending, Completed).
- **Task Management (CRUD)**:
  - **Create**: Add new tasks with title, description, priority (`LOW`, `MEDIUM`, `HIGH`), and due date.
  - **View**: Display task cards with priority badges and due dates.
  - **Edit**: Modify task title, description, priority, and due date.
  - **Complete**: Checkbox toggle between `TODO` and `COMPLETED` with title strikethrough.
  - **Delete**: Confirm deletion modal to permanently remove tasks.
- **Search & Filter**: Client-side title search and status filtering (`All`, `Pending`, `Completed`).
- **Data Isolation**: Strict ownership validation—users can only view and manage their own tasks.

---

## 🛠️ Technology Stack

### Frontend
- **React** (v18)
- **TypeScript**
- **Vite**
- **Tailwind CSS** (v4)
- **React Router DOM** (v6)
- **Axios**
- **Lucide React** (Icons)

### Backend
- **Python** (3.13)
- **Flask** (v3)
- **Flask-SQLAlchemy**
- **Flask-JWT-Extended**
- **Flask-CORS**
- **Werkzeug** (Password Hashing)
- **SQLite** (`database.db`)

---

## 📁 Folder Structure

```text
task-manager/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── TaskModal.tsx
│   │   │   ├── StatsCard.tsx
│   │   │   └── ConfirmDialog.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── Dashboard.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   └── taskService.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── models/
│   │   ├── user.py
│   │   └── task.py
│   ├── routes/
│   │   ├── auth.py
│   │   └── tasks.py
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── requirements.txt
│   └── database.db
│
├── README.md
├── .gitignore
└── .env.example
```

---

## ⚙️ Installation & Running

### 1. Backend Setup

Open a terminal and navigate to the `backend` folder:

```bash
cd backend
```

Create a virtual environment and activate it:

**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\activate
```

**Linux / macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
```

Install requirements:
```bash
pip install -r requirements.txt
```

Run the backend server:
```bash
python app.py
```

The Flask server will start at `http://localhost:5000`.

---

### 2. Frontend Setup

Open a second terminal window and navigate to the `frontend` folder:

```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```

The application will be accessible at `http://localhost:3000`.

---

## 🔑 Environment Variables

The project uses `.env` files for configuration. See `.env.example` in the root folder:

```env
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-key-change-in-production
DATABASE_URL=sqlite:///database.db
PORT=5000
```

---

## 🌐 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new user | No |
| `POST` | `/api/auth/login` | Authenticate user & get JWT | No |
| `GET` | `/api/auth/me` | Fetch logged-in user profile | Yes (JWT) |

### Tasks

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Get current user's tasks | Yes (JWT) |
| `POST` | `/api/tasks` | Create a new task | Yes (JWT) |
| `PUT` | `/api/tasks/:id` | Update task details | Yes (JWT) |
| `DELETE` | `/api/tasks/:id` | Delete a task | Yes (JWT) |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle status (`TODO` <-> `COMPLETED`) | Yes (JWT) |

---

## 🗄️ Database Schema

### `users`
- `id` (INTEGER, Primary Key)
- `name` (VARCHAR(100), Required)
- `email` (VARCHAR(120), Unique, Required)
- `password_hash` (VARCHAR(255), Required)
- `created_at` (DATETIME)

### `tasks`
- `id` (INTEGER, Primary Key)
- `user_id` (INTEGER, Foreign Key -> `users.id`)
- `title` (VARCHAR(200), Required)
- `description` (TEXT)
- `priority` (VARCHAR(20): `LOW`, `MEDIUM`, `HIGH`)
- `status` (VARCHAR(20): `TODO`, `COMPLETED`)
- `due_date` (VARCHAR(50))
- `created_at` (DATETIME)
- `updated_at` (DATETIME)
