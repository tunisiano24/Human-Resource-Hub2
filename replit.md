# NexHR - Human Resources Management System

## Overview

NexHR is a modern HR management platform built with a full-stack TypeScript architecture. The application provides employee management, department organization, and leave request tracking with a clean Arabic RTL interface. It uses Replit Auth for authentication and PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration supporting RTL layout
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for dashboard analytics

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **API Design**: REST API with typed route definitions in `shared/routes.ts`
- **Build Tool**: Vite for frontend, esbuild for production server bundling

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Schema Location**: `shared/schema.ts` for shared types, `shared/models/auth.ts` for auth tables
- **Migrations**: Drizzle Kit with `db:push` command

### Authentication
- **Provider**: Replit Auth via OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Implementation**: Located in `server/replit_integrations/auth/`

### Project Structure
```
├── client/               # Frontend React application
│   └── src/
│       ├── components/   # UI components (shadcn/ui + custom)
│       ├── hooks/        # React Query hooks for data fetching
│       ├── pages/        # Route page components
│       └── lib/          # Utilities and query client
├── server/               # Express backend
│   ├── replit_integrations/auth/  # Replit Auth implementation
│   ├── routes.ts         # API route handlers
│   └── storage.ts        # Database operations
├── shared/               # Shared types and schemas
│   ├── schema.ts         # Drizzle table definitions
│   ├── routes.ts         # API route contracts with Zod
│   └── models/           # Domain-specific schemas
└── migrations/           # Database migrations
```

### Key Design Patterns
- **Shared Schema**: Database schemas and API contracts are defined in `shared/` for type safety across client and server
- **Custom Hooks**: Data fetching abstracted into dedicated hooks (`use-employees.ts`, `use-departments.ts`, etc.)
- **Protected Routes**: Authentication check wrapper component for route protection
- **RTL Support**: Full Arabic language support with right-to-left layout

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Database queries and schema management

### Authentication
- **Replit Auth**: OpenID Connect integration for user authentication
- **Required Tables**: `sessions` and `users` tables (managed by auth integration)

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required)
- `SESSION_SECRET`: Secret for session encryption (required)
- `ISSUER_URL`: Replit OIDC issuer (defaults to https://replit.com/oidc)
- `REPL_ID`: Automatically set by Replit environment

### Key npm Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `express` / `express-session`: HTTP server and sessions
- `passport` / `openid-client`: Authentication
- `@tanstack/react-query`: Client-side data fetching
- `zod`: Schema validation
- `recharts`: Dashboard charts