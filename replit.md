# Overview

This is a referral management system called "Fruitbox" designed for offline retail businesses. The platform allows businesses to create reward programs where customers (who have accounts) earn points for referring new customers, which can then be redeemed for coupons and discounts. The system includes SMS campaign capabilities, comprehensive dashboards for both business owners and customers, and automated coupon distribution. All participants need to create accounts for tracking and rewards.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side application is built with React and TypeScript, using Vite as the build tool. The architecture follows a modern component-based structure:

- **UI Framework**: React with shadcn/ui components for consistent design
- **Routing**: wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with TypeScript support

The frontend is structured with separate dashboards for business owners and customers, with role-based routing that displays different interfaces based on user authentication status and role.

## Backend Architecture

The server is built as an Express.js application with the following key components:

- **Framework**: Express.js with TypeScript
- **Authentication**: Replit's OpenID Connect authentication system with Passport.js
- **Session Management**: Express sessions with PostgreSQL storage
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Structure**: RESTful endpoints organized by domain (auth, business, customer, offers, referrals, SMS)

The backend follows a service-oriented architecture with separate services for coupon generation, SMS messaging, and data storage operations.

## Data Storage Solutions

The application uses PostgreSQL as the primary database with Drizzle ORM for schema management:

- **Database**: Neon PostgreSQL (serverless PostgreSQL)
- **ORM**: Drizzle ORM with automatic migrations
- **Schema**: Centralized schema definition in shared directory
- **Connection**: Pooled connections using @neondatabase/serverless

Key database entities include users, businesses, customers, offers, coupons, referrals, point transactions, and SMS campaigns with proper foreign key relationships and indexing.

## Authentication and Authorization

Authentication is handled through Replit's OAuth system:

- **Provider**: Replit OpenID Connect
- **Strategy**: Passport.js with OpenID Client
- **Session Storage**: PostgreSQL-backed sessions with connect-pg-simple
- **Authorization**: Role-based access control (business vs customer roles)
- **Security**: HTTP-only secure cookies with session TTL

The system automatically creates user profiles and handles role assignment based on user actions (creating business profiles vs customer profiles).

## External Dependencies

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit Authentication**: OAuth provider for user authentication
- **SMS Service**: Mock SMS service (configured for production SMS providers like Twilio)

### Key NPM Packages
- **Frontend**: React, TanStack Query, Tailwind CSS, shadcn/ui components, wouter
- **Backend**: Express, Drizzle ORM, Passport.js, session management
- **Shared**: Zod for validation, date-fns for date handling
- **Development**: Vite, TypeScript, PostCSS

### External APIs
- **Replit Domains**: For referral URL generation
- **SMS Provider**: Configurable SMS gateway (currently mocked for development)

The architecture is designed to be easily deployable on Replit with automatic database provisioning and environment variable management.