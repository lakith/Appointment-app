# Project Structure

```
challange/
├── README.md                     # Main documentation
├── setup.sh                     # Quick setup script
└── app/
    ├── docker-compose.yml        # Docker services configuration
    ├── backend/                  # NestJS Backend API
    │   ├── src/
    │   │   ├── appointments/     # Appointment management
    │   │   │   ├── appointments.controller.ts
    │   │   │   ├── appointments.service.ts
    │   │   │   └── dto/
    │   │   ├── auth/            # Authentication & user management
    │   │   │   ├── auth.controller.ts
    │   │   │   ├── auth.service.ts
    │   │   │   ├── guards/
    │   │   │   └── dto/
    │   │   ├── departments/     # Government departments
    │   │   ├── services/        # Government services
    │   │   ├── app.module.ts    # Main application module
    │   │   └── main.ts          # Application entry point
    │   ├── prisma/
    │   │   ├── schema.prisma    # Database schema
    │   │   └── seed.ts          # Sample data
    │   ├── Dockerfile
    │   └── package.json
    └── frontend/                # Next.js Frontend
        ├── src/
        │   └── app/
        │       ├── layout.tsx   # Root layout
        │       ├── page.tsx     # Home page
        │       ├── login/       # Authentication pages
        │       ├── register/
        │       ├── dashboard/   # User dashboard
        │       ├── services/    # Service browsing & booking
        │       ├── appointments/ # View appointments
        │       └── profile/     # Profile management
        ├── Dockerfile
        └── package.json
```

## Key Components

### Backend (NestJS)
- **Controllers**: Handle HTTP requests and responses
- **Services**: Business logic and data processing
- **Guards**: Authentication and authorization
- **DTOs**: Data Transfer Objects for validation
- **Prisma**: Database ORM and migrations

### Frontend (Next.js)
- **App Router**: Modern Next.js routing system
- **Pages**: React components for each route
- **Components**: Reusable UI components
- **Layouts**: Shared page layouts
- **Styles**: Tailwind CSS for styling

### Database (PostgreSQL)
- **Users**: Account management
- **Departments**: Government departments
- **Services**: Available government services  
- **Appointments**: Booking records

### Features Implemented
✅ User authentication (JWT)
✅ Service browsing
✅ Appointment booking (public & authenticated)
✅ User dashboard
✅ Profile management
✅ Appointment viewing
✅ Admin features
✅ Responsive design
