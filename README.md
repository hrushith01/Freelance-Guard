# 🛡️ FreelanceGuard

**Secure Contracts & Protected Payments for Freelancers and Clients**

FreelanceGuard is a full-stack web application that provides escrow-based payment protection for freelance contracts. It ensures freelancers get paid for approved work and clients only release funds when milestones are completed.

## ✨ Features

- 📝 **Smart Contracts** - Create detailed freelance contracts with scope, deliverables, and milestones
- 🔐 **OTP Verification** - Both parties sign contracts with OTP verification
- 💰 **Escrow Payments** - Client locks payment upfront; funds released per milestone
- 📊 **Milestone Tracking** - Split payments into 5 milestones with progress tracking
- ✅ **Approval Workflow** - Freelancer submits work → Client reviews → Payment released
- 🧾 **Digital Receipts** - Generate receipts for completed payments

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL + Sequelize ORM |
| Styling | Pure CSS |

---

## 📦 Installation

### Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [PostgreSQL](https://www.postgresql.org/download/) (v13 or higher)
- [Git](https://git-scm.com/)

### Step 1: Download the Project

**Clone with Git**
```bash
git clone https://github.com/hrushith01/Freelance-Guard.git
cd Freelancer-Gaurd
```
### Step 2: Setup PostgreSQL Database

1. Open **pgAdmin** or **psql** terminal
2. Create a new database:
```sql
CREATE DATABASE freelanceguard_db;
```

### Step 3: Configure Environment Variables

1. Navigate to the `backend` folder
2. Create a `.env` file (or rename `.env.example` to `.env`)
3. Update with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=freelanceguard_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Email OTP (demo mode - shows OTP in popup)
EMAIL_PROVIDER=demo
```
### Step 4: Install Dependencies

Open **two terminals** in VS Code:

**Terminal 1 - Backend:**
```bash
cd backend
npm install
```

**Terminal 2 - Frontend:**
```bash
cd freelanceguard-frontend
npm install
```

### Step 5: Start the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
npm start
```
**Terminal 2 - Start Frontend:**
```bash
cd freelanceguard-frontend
npm run dev
```
You should see:
```
### Step 6: Open in Browser

Go to: **http://localhost:5173** (or the port shown in your terminal)
---
## 📁 Project Structure

```
Freelancer-Gaurd/
├── backend/                    # Express.js Backend
│   ├── config/
│   │   └── database.js         # Database configuration
│   ├── models/                 # Sequelize models
│   │   ├── Contract.js
│   │   ├── Milestone.js
│   │   ├── User.js
│   │   └── OtpVerification.js
│   ├── routes/                 # API routes
│   │   ├── contracts.js
│   │   ├── milestones.js
│   │   └── auth.js
│   ├── services/
│   │   └── emailService.js     # OTP email service
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── server.js               # Main server file
│   ├── package.json
│   └── .env                    # Environment variables
│
└── freelanceguard-frontend/    # React + Vite Frontend
    ├── src/
    │   ├── components/         # Reusable UI components
    │   ├── pages/              # Page components
    │   ├── lib/                # API and store utilities
    │   └── App.jsx             # Main app with routing
    ├── index.html
    └── package.json
```
---
## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contracts` | List all contracts |
| POST | `/api/contracts` | Create new contract |
| GET | `/api/contracts/:id` | Get contract by ID |
| PUT | `/api/contracts/:id/sign` | Sign contract |
| POST | `/api/contracts/:id/lock-payment` | Lock escrow payment |
| PUT | `/api/milestones/:id/submit` | Submit milestone work |
| PUT | `/api/milestones/:id/approve` | Approve milestone |
| POST | `/api/auth/send-otp` | Send OTP |
| POST | `/api/auth/verify-otp` | Verify OTP |
---
### CORS error

The backend allows localhost origins. If using a different port, update `server.js`.
---
## 📄 License

This project is for educational purposes.
---
## 👨‍💻 Author

**Hrushith Reddy** - [GitHub](https://github.com/hrushith01)
---
