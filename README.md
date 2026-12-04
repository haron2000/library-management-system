# Library Management System

A full-stack Library Management System designed to simplify library operations, manage book borrowing, and streamline study-space reservations. The application provides separate experiences for patrons and librarians, with secure authentication and role-based access control.

## Live Application

- **Frontend:** https://library-management-system-sable-three.vercel.app/
- **Backend API:** https://library-management-api-zzbb.onrender.com/
- **GitHub Repository:** https://github.com/haron2000/library-management-system

## Features

### 1. Patron Features

- Register and log in securely.
- Browse the library book catalogue.
- Search and filter books by genre.
- Sort books by title and author.
- View individual book details and availability.
- Add and remove books from a personal reading list.
- Submit book borrowing requests.
- View and book available study spaces.

### 2. Librarian Features

- Access a protected administration dashboard.
- View and manage borrowing requests.
- Approve or cancel borrowing requests.
- Record book issuance and returns.
- Automatically calculate overdue fines.
- Manage book availability and borrowing records.
- View, confirm and cancel study-space bookings.
- Access a weekly study-space booking calendar.

### 3. Advanced Feature: Weekly Study-Space Booking Calendar

The system includes a weekly calendar that allows librarians to:

- View study-space bookings organised by day.
- Navigate between previous and upcoming weeks.
- View booking times, spaces, patrons and statuses.
- Monitor pending, confirmed and cancelled bookings.
- Manage booking confirmations and cancellations.

The booking system also checks for overlapping reservations to prevent conflicting bookings for the same study space.

### 4. System Capabilities

- JWT-based authentication.
- Role-based access control.
- Database-backed book, user and booking management.
- Server-side validation.
- Study-space booking conflict detection.
- Automated overdue fine calculation.
- RESTful API architecture.
- Responsive frontend interface.

## Screenshots

### 1. Book Catalogue
Browse available books, search by title or author, and filter by genre.

![Book Catalogue](docs/screenshots/book-catalogue.png)

### 2. Librarian Dashboard
View the library overview and key management statistics.

![Librarian Dashboard](docs/screenshots/librarian-dashboard.png)

### 3. Borrowing Management
Manage patron borrowing requests and track their statuses.

![Borrowing Management](docs/screenshots/borrowing-management.png)

### 4. Study-Space Calendar
View weekly study-space bookings and manage room availability.

![Study-Space Calendar](docs/screenshots/study-space-calendar.png)
## Technology Stack

### Frontend
- React
- Vite
- React Router
- Axios
- CSS

### Backend
- Node.js
- NestJS
- Prisma ORM
- PostgreSQL
- Neon Database
- JWT Authentication
- Passport.js

### Testing
- Vitest
- Supertest
- NestJS Testing Utilities

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- Neon – PostgreSQL database hosting
- GitHub – Source code management

## Project Structure

```text
library-management-system/
│
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   │
│   ├── src/
│   │   ├── auth/
│   │   ├── books/
│   │   ├── genres/
│   │   ├── borrow-requests/
│   │   ├── bookings/
│   │   ├── prisma/
│   │   └── app.module.ts
│   │
│   ├── test/
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL database or a Neon PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/haron2000/library-management-system.git

cd library-management-system
```

### 2. Set Up the Backend

Navigate to the API directory:

```bash
cd api
npm install
```

Create a `.env` file inside the `api` directory:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secret_key"
```

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate dev
```

Start the backend development server:

```bash
npm run start:dev
```

The backend API will run at:

`http://localhost:3000`

### 3. Set Up the Frontend

Open another terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

## Testing

The project includes unit tests and end-to-end tests.

### Unit Tests

From the `api` directory:

```bash
npx vitest run
```

### End-to-End Tests

```bash
npm run test:e2e
```

### Backend Production Build

```bash
npm run build
```

### Frontend Production Build

From the `client` directory:

```bash
npm run build
```

### Test Results

The following tests passed during project verification:

| Test Category | Passed |
|---|---:|
| Unit tests | 18 |
| End-to-end tests | 23 |
| Total | 41 |

Both frontend and backend production builds completed successfully.

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/books` | Retrieve books |
| GET | `/books/:id` | Retrieve book details |
| GET | `/genres` | Retrieve book genres |
| POST | `/borrow-requests` | Submit borrowing requests |
| GET | `/borrow-requests/my-requests` | View personal borrowing requests |
| GET | `/borrow-requests/admin/borrow-requests` | View all borrowing requests (librarian) |
| PATCH | `/borrow-requests/admin/borrow-requests/:id` | Update borrowing request status (librarian) |
| GET | `/bookings/spaces` | Retrieve available study spaces |
| POST | `/bookings` | Create a study-space booking |
| GET | `/bookings/admin/bookings` | View all bookings (librarian) |
| PATCH | `/bookings/admin/bookings/:id` | Update booking status (librarian) |

Protected endpoints require authentication, and librarian endpoints require the appropriate role.

## Security

- JWT authentication protects restricted API endpoints.
- Role-based authorization separates patron and librarian privileges.
- Passwords are securely hashed.
- Environment variables are used for sensitive configuration.
- Database access is managed through Prisma ORM.
- Booking conflicts are validated on the server.

Never commit `.env` files, database credentials or JWT secrets to GitHub.

## Deployment

The application is deployed using:

- **Vercel:** React frontend.
- **Render:** NestJS backend.
- **Neon:** PostgreSQL database.

For detailed deployment instructions and production configuration, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Author

**Haron Mwilu Mwania**

GitHub: [haron2000](https://github.com/haron2000)

## Project Purpose

This project demonstrates the application of full-stack software engineering concepts, including frontend development, backend API development, relational database management, authentication, authorization, automated testing and cloud deployment.

