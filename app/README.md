# Government Services Appointment Booking System

A full-stack application for booking government service appointments in Sri Lanka.

## Project Structure

```
app/
├── frontend/           # Next.js frontend application
├── backend/           # NestJS backend API
├── docker-compose.yml # Docker orchestration
├── .env.example       # Environment variables template
└── README.md         # This file
```

## Tech Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **React Hook Form** for form handling
- **Zod** for validation
- **NextAuth.js** for authentication

### Backend
- **NestJS** with TypeScript
- **Prisma ORM** for database management
- **PostgreSQL** database
- **JWT** authentication
- **Swagger** API documentation
- **Multer** for file uploads

### Infrastructure
- **Docker & Docker Compose** for containerization
- **PostgreSQL** database container
- **Redis** for session management
- **nginx** for reverse proxy (production)

## Quick Start

1. Clone and setup:
```bash
# Install dependencies for both frontend and backend
npm run install:all

# Setup environment variables
cp .env.example .env

# Start development environment
docker-compose up -d
```

2. Access the applications:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api
- Database: localhost:5432

## Development

### Frontend Development
```bash
cd frontend
npm run dev
```

### Backend Development
```bash
cd backend
npm run start:dev
```

### Database Operations
```bash
cd backend
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed
```

## Features

### For Citizens
- Browse government services
- Book appointments with calendar interface
- Upload required documents
- Receive QR codes and confirmations
- Get SMS/Email notifications
- Manage appointment history

### For Government Officers
- View and manage appointments
- Review pre-submitted documents
- Communicate with citizens
- Update service availability

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh token

### Services
- `GET /services` - List all services
- `GET /services/:id` - Get service details
- `GET /services/:id/slots` - Get available time slots

### Appointments
- `POST /appointments` - Book appointment
- `GET /appointments` - Get user appointments
- `PUT /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Cancel appointment

### Documents
- `POST /documents/upload` - Upload documents
- `GET /documents/:id` - Download document

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
