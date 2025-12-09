# Waliif Electronics - Full-Stack Wholesale Ordering System

A modern, production-ready wholesale electronics ordering platform built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Features

### Admin Features
- Secure admin authentication
- Product management (Add/Edit/Delete)
- **Image upload from local computer** (Cloudinary integration)
- Customer registration with auto-generated passwords
- Order management and status updates
- Dashboard with real-time statistics
- View all customers and their order history

### Customer Features
- Secure customer authentication
- Browse products with search and filtering
- **Flexible quantity selection** for wholesale ordering
- **View product details** with comprehensive information
- Shopping cart functionality
- Place orders with real-time stock validation
- View order history and live status tracking
- Responsive mobile-first design

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **TailwindCSS** - Modern utility-first styling
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Elegant notifications

### Backend
- **Node.js** - Runtime environment
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Type-safe database access
- **PostgreSQL** - Robust relational database
- **JWT** - Secure authentication
- **bcrypt** - Password hashing

## Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- npm or yarn package manager

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd waliif-electronics
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` and configure:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/waliif_electronics"
JWT_SECRET="your-super-secret-jwt-key-change-this"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

**Note:** Get free Cloudinary credentials at https://cloudinary.com (see `CLOUDINARY_SETUP.md`)

4. Generate Prisma client and run migrations
```bash
npm run db:generate
npm run db:push
```

5. Seed the database
```bash
npm run db:seed
```

6. Start the development server
```bash
npm run dev
```

Visit http://localhost:3000

## Default Credentials

After seeding, use these credentials:

**Admin:**
- Email: admin@waliif.com
- Password: admin123

**Customer:**
- Email: customer@example.com
- Password: customer123

## Project Structure

```
waliif-electronics/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── products/     # Product CRUD
│   │   ├── orders/       # Order management
│   │   └── admin/        # Admin-only endpoints
│   ├── dashboard/        # Dashboard pages
│   │   ├── products/     # Product management (admin)
│   │   ├── customers/    # Customer management (admin)
│   │   ├── orders/       # Order management
│   │   └── shop/         # Shopping page (customer)
│   ├── login/            # Login page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/           # React components
│   ├── AdminDashboard.tsx
│   ├── CustomerDashboard.tsx
│   └── DashboardLayout.tsx
├── lib/                  # Utility libraries
│   ├── auth.ts          # Authentication utilities
│   ├── prisma.ts        # Prisma client
│   └── utils.ts         # Helper functions
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data
└── middleware.ts        # Route protection
```

## Database Schema

### User
- id, name, email, phone
- hashedPassword, role (ADMIN/CUSTOMER)
- timestamps

### Product
- id, name, description
- priceETB, stock, imageUrl
- timestamps

### Order
- id, userId, totalPriceETB
- status (PENDING/SHIPPED/DELIVERED/CANCELLED)
- timestamps

### OrderItem
- id, orderId, productId
- quantity, unitPriceETB

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms
1. Build the project: `npm run build`
2. Set environment variables
3. Run migrations: `npm run db:push`
4. Seed database: `npm run db:seed`
5. Start server: `npm start`

## Security Features

- JWT-based authentication
- HTTP-only cookies
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- SQL injection prevention (Prisma)
- XSS protection

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
