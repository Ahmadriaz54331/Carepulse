# CarePulse — Hospital Appointment Management System

CarePulse is a full-stack Hospital Appointment Management System designed to streamline interactions between **Admins**, **Doctors**, and **Patients**. It features role-based dashboards, doctor availability scheduling, appointment booking, real-time messaging, and automated profile management.

**Features**

- **Role-Based Access Control (RBAC)** for Admin, Doctor, and Patient accounts
- **Authentication & Security** using JWT tokens and protected routes
- **Patient Portal:** Browse doctors, filter by department, book appointments, and view appointment history
- **Doctor Portal:** Manage weekly availability schedules, view assigned appointments, and chat with patients
- **Admin Portal:** Manage doctors, oversee departments, and monitor system activity
- **Real-Time Chat:** Live messaging between doctors and patients powered by Socket.IO
- **Automated Doctor Profile Handling:** Synchronized user and doctor records with phone support and availability validation

## Tech Stack

- **Frontend:** React (Vite), Axios, CSS
- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** PostgreSQL
- **Auth:** JSON Web Tokens (JWT)

---

## Project Structure

```text
hospital-appointment-system/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── api/             # Axios configuration
│       ├── components/      # Navbar, ChatBox, DoctorCard, ProtectedRoute
│       ├── context/         # AuthContext
│       └── pages/           # Admin, Doctor, and Patient dashboards
├── server/                  # Node.js / Express backend
│   ├── config/              # Database connection
│   ├── controllers/         # Business logic
│   ├── database/            # PostgreSQL schema (schema.sql)
│   ├── middleware/          # Auth & role middleware
│   ├── routes/              # API routes
│   ├── socket/              # Socket.IO chat handler
│   └── tests/               # Auth & appointment tests
├── docs/                    # SRS, diagrams, and test cases
├── .env.example             # Environment variables template
└── .gitignore
