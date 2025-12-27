# GearGuard: The Ultimate Maintenance Tracker

![GearGuard Banner](https://via.placeholder.com/1200x400?text=GearGuard+Maintenance+System)

## 🚀 Overview

**GearGuard** is a modern, enterprise-grade Maintenance Management System (CMMS) designed to streamline asset tracking, team coordination, and maintenance scheduling. Built with a focus on aesthetics and usability, it offers an "Odoo-like" smart interface with a premium glassmorphism design.

Key capabilities include:
- **Asset Management**: Track equipment details, location, and maintenance history.
- **Kanban Workflow**: Drag-and-drop interface for managing corrective maintenance requests.
- **Preventive Scheduling**: Interactive calendar for planning recurring maintenance.
- **Team Coordination**: Manage technicians and assign tasks efficiently.
- **Role-Based Access**: Secure Admin and User roles with specific privileges.

---

## 🛠️ Architecture & Tech Stack

GearGuard follows a modern client-server architecture:

### **Frontend (Client)**
*   **Framework**: [React](https://react.dev/) (v18+) with [Vite](https://vitejs.dev/) for lightning-fast build.
*   **Styling**: [TailwindCSS v4](https://tailwindcss.com/) + Custom CSS Variables for theming.
*   **State Management**: React Context API (`AuthContext`).
*   **Routing**: `react-router-dom` with protected route wrappers.
*   **UI Components**: Custom glassmorphism components, `lucide-react` icons, `@hello-pangea/dnd` for Kanban.

### **Backend (Server)**
*   **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python) for high-performance Async I/O.
*   **Database**: [SQLite](https://www.sqlite.org/) (embedded) with **SQLAlchemy** ORM.
*   **Authentication**: OAuth2 with JWT (JSON Web Tokens) and `passlib` for bcryp hashing.
*   **Validation**: Pydantic schemas for robust data validation.

---

## ✨ Features

### 1. 🔐 Secure Authentication
- **User Registration & Login**: Secure JWT-based auth flow.
- **Role-Based Access Control (RBAC)**:
    - **Admins**: Can manage users and delete data.
    - **Users**: Can create and manage requests.
- **Protected Routes**: Middleware to guard sensitive pages.

### 2. 📋 Equipment & Assets
- **Smart Buttons**: View maintenance history count directly on the card.
- **Status Tracking**: Visual indicators for active vs. scrapped equipment.
- **Department Tagging**: Organize assets by location and department.

### 3. 🏗️ Kanban Board (Corrective Maintenance)
- **Drag & Drop**: Move requests between `New`, `In Progress`, `Repaired`, and `Scrap`.
- **Quick Edit**: Assign technicians and update duration directly from the board.
- **Visual Priority**: Color-coded urgency levels.

### 4. 📅 Calendar (Preventive Maintenance)
- **Visual Scheduling**: View upcoming maintenance tasks on a monthly calendar.
- **Quick Add**: Click any date to schedule a new checkup.

### 5. 👥 Team Management
- **Technician Rosters**: Group technicians into specialized teams (e.g., Electrical, Mechanical).
- **Workload Distribution**: Assign specific technicians to requests.

---

## 📦 Installation & Setup

### Prerequisites
*   **Node.js** (v18 or higher)
*   **Python** (v3.10 or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/gearguard.git
cd gearguard
```

### 2. Backend Setup
Navigate to the backend folder and install dependencies:
```bash
# Create a virtual environment (optional but recommended)
python -m venv venv
# Windows
.\venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

# Install requirements
pip install -r backend/requirements.txt
```

Start the API server:
```bash
uvicorn backend.main:app --reload
```
*The backend will start at `http://localhost:8000`*

### 3. Frontend Setup
Open a new terminal and navigate to the frontend folder:
```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```
*The application will ensure at `http://localhost:5173`*

---

## 🖥️ Usage Guide

### Default Admin Credentials
To access administrative features (User Management, Deletion):
*   **Email**: `admin@gearguard.com`
*   **Password**: `1234567890`

### Typical Workflow
1.  **Sign Up** a new user or log in as Admin.
2.  Go to **Teams** and create a maintenance team (e.g., "Electrical").
3.  Add **Technicians** to the team.
4.  Go to **Equipment** and register a new asset.
5.  Go to **Dashboard** (Kanban) to create a "Corrective" request or **Calendar** for "Preventive".
6.  Drag the request across the board as work progresses.

---

## 📂 Project Structure

```
gearguard/
├── backend/
│   ├── main.py           # API Entry point & Routes
│   ├── models.py         # SQLAlchemy Database Models
│   ├── schemas.py        # Pydantic Data Schemas
│   ├── database.py       # DB Connection Logic
│   └── auth.py           # JWT Authentication Utils
│
├── frontend/
│   ├── src/
│   │   ├── components/   # React Components (Kanban, Layout, etc.)
│   │   ├── context/      # AuthContext
│   │   └── App.jsx       # Routing & Main Component
│   ├── vite.config.js    # Proxy & Build Config
│   └── tailwind.config.js # Styling Config
│
└── requirements.txt      # Python Dependencies
```

---

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a Pull Request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
