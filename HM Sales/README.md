# Hospital Management - Sales CRM & Survey Builder

A comprehensive CRM system designed specifically for sales teams selling hospital management software to doctors, clinics, and hospitals.

## Features

### Core CRM Features
- 👥 **User Management** - Admin portal to create and manage sales person accounts
- 📊 **Lead Management** - Complete lead tracking with classification and scoring
- 🎯 **Pipeline Management** - Visual Kanban board with drag-and-drop
- 📞 **Activity Logging** - Track calls, emails, meetings, and notes
- ⏰ **Follow-Up Reminders** - Automated task reminders on dashboard
- 📝 **Survey Builder** - Create and distribute surveys to prospects
- 💬 **Response Library** - Pre-filled responses for common scenarios
- 📈 **Analytics Dashboard** - Performance metrics and insights

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool
- **TailwindCSS** - Utility-first styling
- **React Router** - Client-side routing
- **Zustand** - State management
- **React Query** - Server state management
- **React Hook Form** - Form handling
- **Chart.js** - Data visualization

### Backend
- **Node.js** with Express
- **TypeScript** - Type safety
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Zod** - Schema validation

## Project Structure

```
HM Sales/
├── backend/                    # Node.js Express API
│   ├── src/
│   │   ├── config/            # Database & app configuration
│   │   ├── migrations/        # SQL database migrations
│   │   ├── models/            # TypeScript interfaces
│   │   ├── routes/            # API route definitions
│   │   ├── controllers/       # Business logic
│   │   ├── services/          # Database services
│   │   ├── middleware/        # Auth, validation, errors
│   │   └── server.ts          # Express app entry
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # React TypeScript App
│   ├── src/
│   │   ├── api/               # API client functions
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── store/             # Zustand stores
│   │   ├── hooks/             # Custom React hooks
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Helper functions
│   │   ├── App.tsx            # Main app component
│   │   └── main.tsx           # App entry point
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
└── README.md
```

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** or **yarn** package manager

## Installation & Setup

### 1. Clone or Navigate to Project

```bash
cd "d:/HospitalManagementSystem/HM Sales"
```

### 2. Database Setup

**Install PostgreSQL** (if not already installed):
- Windows: Download installer from postgresql.org
- Verify installation: `psql --version`

**Create Database**:
```bash
# Login to PostgreSQL (default user: postgres)
psql -U postgres

# Create database
CREATE DATABASE hm_sales_crm;

# Create user (optional, recommended for production)
CREATE USER crm_admin WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE hm_sales_crm TO crm_admin;

# Exit psql
\q
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL=postgresql://postgres:your_password@localhost:5432/hm_sales_crm
# JWT_SECRET=your_secret_key_here
# PORT=5000

# Run database migrations
npm run migrate

# Seed initial data (admin user, pipeline stages, response library)
npm run seed

# Start development server
npm run dev
```

Backend will run on **http://localhost:5000**

### 4. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env
# VITE_API_URL=http://localhost:5000/api

# Start development server
npm run dev
```

Frontend will run on **http://localhost:5173**

## Default Login Credentials

After seeding the database:

**Admin Account:**
- Email: `admin@hmsales.com`
- Password: `Admin@123`

**Demo Sales Person:**
- Email: `john.doe@hmsales.com`
- Password: `Sales@123`

> ⚠️ **Change these passwords immediately in production!**

## Development

### Running Both Servers Concurrently

```bash
# From root directory
npm run dev
```

This will start both backend and frontend servers.

### Available Scripts

#### Backend
```bash
npm run dev          # Start dev server with hot reload
npm run build        # Compile TypeScript
npm run start        # Start production server
npm run migrate      # Run database migrations
npm run seed         # Seed initial data
npm run test         # Run tests
```

#### Frontend
```bash
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run test         # Run tests
```

## API Documentation

### Authentication
```
POST   /api/auth/login          # Login
POST   /api/auth/register       # Register (admin only)
POST   /api/auth/logout         # Logout
GET    /api/auth/me             # Get current user
```

### Users
```
GET    /api/users               # Get all users (admin)
POST   /api/users               # Create user (admin)
PUT    /api/users/:id           # Update user (admin)
DELETE /api/users/:id           # Delete user (admin)
```

### Leads
```
GET    /api/leads               # Get all leads
GET    /api/leads/:id           # Get lead by ID
POST   /api/leads               # Create new lead
PUT    /api/leads/:id           # Update lead
DELETE /api/leads/:id           # Delete lead
GET    /api/leads/search        # Search leads
```

### Activities
```
GET    /api/activities                    # Get all activities
GET    /api/activities/lead/:leadId       # Get activities for lead
POST   /api/activities                    # Create activity
PUT    /api/activities/:id                # Update activity
DELETE /api/activities/:id                # Delete activity
```

### Surveys
```
GET    /api/surveys             # Get all surveys
GET    /api/surveys/:id         # Get survey by ID
POST   /api/surveys             # Create survey
PUT    /api/surveys/:id         # Update survey
DELETE /api/surveys/:id         # Delete survey
GET    /api/surveys/templates   # Get survey templates
```

### Response Library
```
GET    /api/response-library           # Get all responses
GET    /api/response-library/:id       # Get response by ID
POST   /api/response-library           # Create response
PUT    /api/response-library/:id       # Update response
DELETE /api/response-library/:id       # Delete response
GET    /api/response-library/search    # Search responses
```

### Dashboard
```
GET    /api/dashboard/stats             # Get dashboard statistics
GET    /api/dashboard/follow-ups        # Get upcoming follow-ups
GET    /api/dashboard/pipeline          # Get pipeline summary
GET    /api/dashboard/recent-activity   # Get recent activities
```

## Database Schema

### Key Tables
- **users** - Admin and sales person accounts
- **leads** - Prospect and customer information
- **activities** - Calls, emails, meetings, notes
- **follow_ups** - Reminder tasks
- **surveys** - Survey templates and questions
- **survey_responses** - Survey submissions
- **response_library** - Pre-filled response templates
- **pipeline_stages** - Sales funnel stages

See `backend/src/migrations/` for complete schema.

## User Roles

1. **Admin** - Full system access, user management
2. **Sales Manager** - Team oversight, all leads, analytics
3. **Sales Person** - Own leads, activities, surveys

## Production Deployment

### Backend Deployment

1. Build TypeScript:
```bash
npm run build
```

2. Set production environment variables

3. Run migrations on production database

4. Start with PM2 or similar process manager:
```bash
pm2 start dist/server.js --name hm-sales-api
```

### Frontend Deployment

1. Build production bundle:
```bash
npm run build
```

2. Deploy `dist/` folder to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Your own server with Nginx

3. Update `VITE_API_URL` to production API URL

## Security Considerations

- ✅ JWT authentication with secure tokens
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ SQL injection prevention with parameterized queries
- ✅ CORS configuration
- ✅ Rate limiting (in production)
- ✅ Environment variables for secrets
- ✅ Input validation with Zod
- ✅ Role-based access control

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
# Windows: Services → PostgreSQL
# Test connection
psql -U postgres -d hm_sales_crm
```

### Port Already in Use
```bash
# Change PORT in backend/.env
# Change in frontend vite.config.ts if needed
```

### Module Not Found Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

Proprietary - Hospital Management System

## Support

For issues and questions, contact the development team.

---

**Built with ❤️ for Hospital Management Sales Teams**
