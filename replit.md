# Overview

This is a Mahjong learning platform built as a full-stack web application. The system provides interactive lessons, quizzes, gameplay simulation, and progress tracking to help users learn the traditional Chinese tile game of Mahjong. The application features a modern React frontend with a Node.js/Express backend, using PostgreSQL for data persistence and offering a comprehensive educational experience through structured lessons, practice quizzes, and hands-on gameplay simulation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React 18 using Vite as the build tool and bundler. The application uses a component-based architecture with React Router (wouter) for client-side routing. State management is handled through React Query (TanStack Query) for server state and React hooks for local component state. The UI is built with shadcn/ui components, providing a consistent design system based on Radix UI primitives and styled with Tailwind CSS.

The routing structure includes dedicated pages for home, lessons, quizzes, gameplay simulation, and progress tracking. Components are organized into reusable modules including mahjong tile components, quiz interfaces, tutorial sections, and gameplay simulators. The application supports both desktop and mobile layouts with responsive design patterns.

## Backend Architecture
The backend follows a REST API architecture built with Express.js and Node.js. The server implements a layered architecture with route handlers, storage abstraction, and middleware for request processing. API endpoints are organized by resource types (users, lessons, quizzes, progress) following RESTful conventions.

The storage layer uses an interface-based design pattern, allowing for different database implementations while maintaining consistent business logic. The current implementation is designed for PostgreSQL integration through the storage abstraction layer.

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations and migrations. The database schema includes tables for users, lessons, quizzes, user progress tracking, quiz attempts, achievements, and user achievements.

Key data models include:
- User profiles with XP, streaks, and completion statistics
- Structured lesson content with JSON-based content storage
- Quiz questions with multiple choice and tile recognition formats
- Progress tracking linking users to lessons and completion status
- Achievement system for gamification features

The schema supports complex mahjong tile data including tile types (characters, circles, bamboos, honors), suits, values, and symbolic representations.

## Authentication and Authorization
The application includes session-based authentication infrastructure with PostgreSQL session storage using connect-pg-simple. User authentication state is managed through the session system, though the current implementation appears to use mock user data for development purposes.

## Third-party Service Integration
The frontend integrates Google Fonts for typography (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono). The application uses Neon Database as the PostgreSQL provider, configured through environment variables for database connectivity.

Development tooling includes Replit-specific plugins for runtime error handling, cartographer integration, and development banners when running in the Replit environment.

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL hosting service configured via DATABASE_URL environment variable
- **PostgreSQL**: Primary database engine using the postgresql dialect through Drizzle ORM

## UI and Design Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for accessible components
- **Tailwind CSS**: Utility-first CSS framework for styling and responsive design
- **Lucide React**: Icon library providing consistent iconography throughout the application
- **shadcn/ui**: Pre-built component library built on top of Radix UI with Tailwind styling

## Development and Build Tools
- **Vite**: Frontend build tool and development server with React plugin
- **TypeScript**: Type safety across the entire application stack
- **Drizzle Kit**: Database migration and schema management tool
- **ESBuild**: JavaScript bundler for production server builds

## Runtime Libraries
- **Express.js**: Web server framework for the REST API
- **React Query (TanStack Query)**: Server state management and data fetching
- **React Hook Form**: Form handling and validation
- **Wouter**: Lightweight client-side routing library
- **Zod**: Schema validation for API requests and database operations

## Google Services
- **Google Fonts**: Web font loading for Inter, Architects Daughter, DM Sans, Fira Code, and Geist Mono font families