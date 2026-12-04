# Deployment Guide

This document explains how to deploy the Library Management System using Neon, Render, and Vercel.

## 1. Deployment Architecture

The application uses three services:

| Component | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Hosts the NestJS REST API |
| Database | Neon | Hosts the PostgreSQL database |

### Live Application Links

- **Frontend:** https://library-management-system-sable-three.vercel.app/
- **Backend API:** https://library-management-api-zzbb.onrender.com/
- **Database:** Neon PostgreSQL

## 2. Database Deployment – Neon

The application uses PostgreSQL hosted on Neon.

### Setup

1. Create a Neon account at https://neon.tech/.
2. Create a PostgreSQL project.
3. Obtain the database connection string.
4. Configure the connection string in the backend environment variables as `DATABASE_URL`.

### Environment Variable

```env
DATABASE_URL=your_neon_database_connection_string
```

Keep the connection string private. Never commit it to GitHub.

### Database Migrations

The project uses Prisma migrations to manage database changes.

To apply existing migrations to a deployment database, run:

```bash
npx prisma migrate deploy
```

Run this from the API directory. It applies pending migrations without creating new development migrations.

## 3. Backend Deployment – Render

The NestJS backend is deployed on Render.

### Setup

1. Visit https://render.com/ and sign in.
2. Create a new Web Service.
3. Connect the GitHub repository:

   `https://github.com/haron2000/library-management-system`

4. Set the Root Directory to:

   `api`

5. Configure the build and start commands.

**Build command:**

```bash
npm install && npm run build
```

**Start command:**

```bash
npm run start:prod
```

The project's build script generates the Prisma Client before compiling the NestJS application.

### Environment Variables

Add the following variables in the Render service's Environment settings:

```env
DATABASE_URL=your_neon_database_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use the actual Neon connection string and a strong, private JWT secret. Do not publish these values.

### Backend URL

The deployed backend is available at:

https://library-management-api-zzbb.onrender.com/

The API provides endpoints for authentication, books, borrowing requests, and study-space bookings.

## 4. Frontend Deployment – Vercel

The React frontend is deployed on Vercel.

### Setup

1. Visit https://vercel.com/ and sign in.
2. Import the GitHub repository.
3. Select the project root directory:

   `client`

4. Configure the project:

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Root Directory | client |
| Build Command | npm run build |
| Output Directory | dist |

### Environment Variable

Add the following environment variable in Vercel:

```env
VITE_API_URL=https://library-management-api-zzbb.onrender.com
```

This tells the frontend which backend API to communicate with.

5. Deploy the application.

### Frontend URL

The deployed frontend is available at:

https://library-management-system-sable-three.vercel.app/

## 5. Cross-Origin Resource Sharing (CORS)

The backend must allow requests from the deployed frontend.

In `api/src/main.ts`, configure CORS to allow both local development and the deployed Vercel application:

```typescript
app.enableCors({
  origin: [
    'http://localhost:5173',
    'https://library-management-system-sable-three.vercel.app',
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});
```

If the frontend URL changes, update the allowed origins and redeploy the backend.

## 6. Deployment Verification

After deployment, verify that the main application features work correctly.

- [ ] Frontend loads successfully.
- [ ] Backend API responds.
- [ ] Books are retrieved from the database.
- [ ] User registration works.
- [ ] User login works.
- [ ] Protected routes require authentication.
- [ ] Patrons can manage their reading lists.
- [ ] Patrons can submit borrowing requests.
- [ ] Librarians can manage borrowing requests.
- [ ] Patrons can book study spaces.
- [ ] Booking conflicts are prevented.
- [ ] Librarians can view the weekly booking calendar.
- [ ] Librarians can manage study-space bookings.

## 7. Redeployment

When changes are pushed to the connected GitHub repository, Render and Vercel can automatically deploy the updated application.

If environment variables or deployment settings change, review the relevant service configuration and redeploy where necessary.

For database schema changes, create and test a Prisma migration in development, commit it to the repository, and apply pending migrations to the deployment database using:

```bash
npx prisma migrate deploy
```

## 8. Security Considerations

- Keep database credentials private.
- Never commit `.env` files containing secrets.
- Use a strong JWT secret.
- Protect sensitive API endpoints with authentication and role-based authorization.
- Validate incoming data using DTOs.
- Use HTTPS for deployed services.

---

**Project Repository:** https://github.com/haron2000/library-management-system

**Deployment Platforms:** Vercel, Render, and Neon