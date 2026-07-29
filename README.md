# Automotive Transmission Shop Financing Platform

## 1. Project Overview

A specialized fintech web application designed for licensed credit grantors to provide short-term financing options to automotive transmission shop customers. The platform replaces credit cards with structured installment loans (12, 18, or 24 months), offering an online pre-approval application flow, integrated loan calculators, secure customer account portals, automated ACH draft management, alternative payment methods (Apple Pay, Venmo) with a 3% processing fee surcharge, and local shop appointment scheduling.

## 2. Tech Stack

- **Framework:** Next.js 15 (App Router, Server Actions, TypeScript)
- **Styling & UI:** Tailwind CSS, shadcn/ui components, Lucide React Icons
- **Database & ORM:** PostgreSQL, Prisma ORM
- **State Management & Validation:** Zod, React Hook Form
- **Security:** OWASP Top 10 compliance, bcrypt, NextAuth.js (Auth.js)

## 3. Directory Structure

/
├── app/                      # Next.js 15 App Router
│   ├── (auth)/               # Authentication routes (Login, Register)
│   ├── (dashboard)/          # Customer & Admin Portals
│   ├── apply/                # Multi-step pre-approval loan application flow
│   ├── api/                  # Backend API Routes (Payments, Webhooks, Loans)
│   ├── layout.tsx            # Root layout with Tailwind & Theme providers
│   └── page.tsx              # Landing page with integrated loan calculator
├── components/               # Shared components
│   ├── ui/                   # shadcn/ui primitives (Buttons, Dialogs, Inputs, etc.)
│   ├── forms/                # Multi-step application & payment forms
│   └── shared/               # Navbar, Footers, Calculators, Modals
├── lib/                      # Core utilities, database connection, and helpers
│   ├── prisma.ts             # Prisma client instance
│   ├── validations.ts        # Zod validation schemas
│   └── finance.ts            # Loan amortization & fee calculation logic
├── prisma/                   # Database Schema and Migrations
│   └── schema.prisma
├── public/                   # Static assets and images
├── .cursorrules              # AI coding guidelines and rules
└── package.json              # Dependencies and scripts

## 4. Core Setup Steps

1. Clone the repository and install dependencies: `npm install`
2. Configure environment variables in `.env` (Database URL, NextAuth secret, payment gateway keys).
3. Run database migrations: `npx prisma migrate dev`
4. Start the local development server: `npm run dev`
