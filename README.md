# MediBook — Clinic Appointment Booking System

A full-stack appointment booking web app for clinics, built with **Next.js 16**, **TypeScript**, **Tailwind CSS v4**, **Prisma 7**, and **PostgreSQL**.

## Features

| Role        | Capabilities |
|-------------|-------------|
| **Guest**   | Browse the home page, sign up as a Patient or Doctor |
| **Patient** | Find approved doctors, book / cancel appointments, view history |
| **Doctor**  | Manage profile & available slots, view booked appointments, mark complete |
| **Admin**   | Review doctor registrations, approve or reject with reason |

## Tech Stack

- **Frontend & Backend**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4
- **Database ORM**: Prisma 7 with PostgreSQL adapter
- **Auth**: JWT (via `jose`) stored in HTTP-only cookies
- **Validation**: Zod
- **Password hashing**: bcryptjs
- **Forms**: React 19 `useActionState` + Next.js Server Actions

---

## Project Structure

```
appointment-booking-system/
├── app/
│   ├── (auth)/                   # Public auth pages (login, register)
│   │   ├── login/page.tsx
│   │   └── register/
│   │       ├── page.tsx          # Role selection
│   │       ├── doctor/page.tsx   # Doctor registration form
│   │       └── patient/page.tsx  # Patient registration form
│   ├── (dashboard)/
│   │   ├── admin/                # Admin dashboard + doctor detail
│   │   ├── doctor/               # Doctor dashboard, profile, slots, appointments
│   │   └── patient/              # Patient dashboard, doctor browse, booking, history
│   ├── actions/                  # Server Actions (auth, admin, doctor, patient, appointments)
│   ├── components/               # Reusable components (UI primitives + domain components)
│   ├── page.tsx                  # Public home/landing page
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── prisma.ts                 # Prisma client singleton
│   ├── auth.ts                   # JWT helpers (sign, verify, cookie management)
│   ├── validations.ts            # Zod validation schemas
│   └── utils.ts                  # Helper functions, constants
├── middleware.ts                 # JWT-based route protection
└── prisma/
    ├── schema.prisma             # Database schema
    └── seed.ts                   # Sample seed data
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- A PostgreSQL database (local or hosted — e.g. Supabase, Neon, Railway)

### 1. Clone & install dependencies

```bash
git clone <repo-url>
cd appointment-booking-system
npm install
```

### 2. Configure environment variables

Copy `.env` and fill in your values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your-strong-random-secret-here"
```

Generate a secure `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Push the database schema

```bash
npm run db:push
```

### 4. Seed sample data

```bash
npm run db:seed
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Seed Data — Login Credentials

| Role              | Name (seed)           | Email                           | Password      |
|-------------------|----------------------|---------------------------------|---------------|
| Admin             | —                    | admin@medibook.com              | admin123      |
| Doctor (approved) | Елена Волкова        | elena.volkova@medibook.com      | password123   |
| Doctor (approved) | Дмитрий Соколов      | dmitry.sokolov@medibook.com     | password123   |
| Doctor (pending)  | Анна Кузнецова       | anna.kuznetsova@medibook.com    | password123   |
| Doctor (rejected) | Пётр Зайцев          | petr.zaytsev@medibook.com       | password123   |
| Patient           | Мария Смирнова       | maria.smirnova@medibook.com     | password123   |
| Patient           | Андрей Лебедев       | andrey.lebedev@medibook.com     | password123   |

---

## Key Design Decisions

### Authentication
- JWT tokens stored in HTTP-only, SameSite=Lax cookies (7-day expiry)
- Middleware runs at the Edge and enforces role-based route protection
- No third-party auth provider — pure JWT with `jose`

### Doctor Registration Flow
1. Doctor submits registration form
2. Account is created with `status: PENDING`
3. Doctor can sign in but sees a pending notice — no booking access
4. Admin reviews the request in the dashboard
5. On **Approve** → status becomes `APPROVED`, doctor can manage slots
6. On **Reject** → reason is recorded and displayed to the doctor

### Appointment / Slot Logic
- Doctors define **discrete time slots** (start + end time)
- Each slot can only be booked once (enforced via database transaction)
- On booking: `slot.isBooked = true` + `appointment` created atomically
- On cancel: `slot.isBooked = false` + `appointment.status = CANCELLED`
- Double-booking is prevented at the database level

### Form Handling
- All mutations use **Next.js Server Actions** (`'use server'`)
- Client forms use React 19's `useActionState` hook for progressive enhancement
- Validation is done with **Zod** on the server before any database calls

---

## Available Scripts

| Script              | Description                              |
|---------------------|------------------------------------------|
| `npm run dev`       | Start development server                 |
| `npm run build`     | Generate Prisma client + build for prod  |
| `npm run start`     | Start production server                  |
| `npm run db:push`   | Apply schema to database                 |
| `npm run db:seed`   | Run seed script                          |
| `npm run db:setup`  | Push schema + seed in one step           |
| `npm run lint`      | Run ESLint                               |
