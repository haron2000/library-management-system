# Library Management System

A full-stack library management system designed to streamline library operations, book borrowing, and study-space reservations.

## Features

### Patrons
- Register and log in securely.
- Browse the book catalogue.
- Search and filter books.
- View individual book details.
- Manage a personal reading list.
- Submit borrowing requests.
- Book available study spaces.

### Librarians
- Access a protected administration dashboard.
- View and manage borrowing requests.
- Approve or cancel borrowing requests.
- Record borrowed and returned books.
- Automatically calculate overdue fines.
- View and manage study-space bookings.
- Confirm or cancel bookings.

### System capabilities
- JWT-based authentication.
- Role-based access control.
- Database-backed book and user management.
- Server-side study-space booking conflict detection.
- Automated fine calculation.
- REST API architecture.

## Technology Stack

**Frontend**
- React
- Vite
- React Router
- Axios

**Backend**
- NestJS
- Prisma ORM
- PostgreSQL (Neon)
- JWT Authentication

**Testing**
- Vitest

## Project Structure

```text
library-management-system/
├── api/       # NestJS backend
└── client/    # React frontend
```

## Getting Started

### Prerequisites
- Node.js and npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/haron2000/library-management-system.git
cd library-management-system
```

### 2. Configure the backend

```bash
cd api
npm install
```

Create an `.env` file in the `api` directory:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secret_key"
```

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend:

```bash
npm run start:dev
```

The API runs at `http://localhost:3000`.

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

The application runs at `http://localhost:5173`.

## Testing

From the `api` directory:

```bash
npx vitest run
```

Build the backend:

```bash
npm run build
```

Build the frontend from the `client` directory:

```bash
npm run build
```

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| POST | `/borrow-requests` | Submit borrowing requests |
| GET | `/borrow-requests/admin/borrow-requests` | View borrowing requests (librarian) |
| PATCH | `/borrow-requests/admin/borrow-requests/:id` | Update request status (librarian) |
| POST | `/bookings` | Create a study-space booking |
| GET | `/bookings/admin/bookings` | View bookings (librarian) |
| PATCH | `/bookings/admin/bookings/:id` | Update booking status (librarian) |

## Security

- Protected endpoints require JWT authentication.
- Librarian operations are protected by role-based authorization.
- Environment secrets should never be committed to GitHub.

## Author

**Haron Mwilu Mwania**

GitHub: [haron2000](https://github.com/haron2000)
