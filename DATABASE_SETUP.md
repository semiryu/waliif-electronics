# Database Setup Guide

Your application is running but needs a database connection. Follow ONE of these options:

## ⚡ Option 1: Neon (Fastest - 2 minutes)

**Best for: Quick setup, free tier, serverless**

1. **Go to** https://neon.tech
2. **Sign up** (use GitHub for instant signup)
3. **Create a new project:**
   - Name: `waliif-electronics`
   - Region: Choose closest to you
4. **Copy the connection string:**
   - It looks like: `postgresql://username:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`
5. **Update your `.env` file:**
   - Replace the DATABASE_URL line with your connection string
6. **Run setup commands:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## 🚀 Option 2: Supabase (Great free tier)

**Best for: Free tier with good limits, includes auth features**

1. **Go to** https://supabase.com
2. **Sign up** and create a new project
3. **Wait 2 minutes** for database to provision
4. **Get connection string:**
   - Go to: Settings → Database
   - Scroll to "Connection string"
   - Select "URI" mode
   - Copy the connection string
   - Replace `[YOUR-PASSWORD]` with your actual password
5. **Update `.env`** with the connection string
6. **Run setup:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## 🛤️ Option 3: Railway (Includes deployment)

**Best for: All-in-one solution with deployment**

1. **Go to** https://railway.app
2. **Sign up** with GitHub
3. **Create new project** → Add PostgreSQL
4. **Copy connection string:**
   - Click on PostgreSQL service
   - Go to "Connect" tab
   - Copy "Postgres Connection URL"
5. **Update `.env`** with the connection string
6. **Run setup:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## 🐘 Option 4: ElephantSQL (Simple)

**Best for: Simple setup, free tier**

1. **Go to** https://www.elephantsql.com
2. **Sign up** and create a new instance
3. **Choose "Tiny Turtle" (free plan)**
4. **Copy the URL** from the instance details
5. **Update `.env`** with the URL
6. **Run setup:**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## After Database Setup

Once you've updated your `.env` file with the database URL, run:

```bash
# Generate Prisma Client
npm run db:generate

# Create database tables
npm run db:push

# Add sample data (admin user + products)
npm run db:seed
```

## Verify It's Working

After seeding, you should see:
```
✅ Admin created: admin@waliif.com
✅ Customer created: customer@example.com
✅ 8 products created
🎉 Seeding completed!
```

Then visit http://localhost:3000 and login with:
- **Admin:** admin@waliif.com / admin123
- **Customer:** customer@example.com / customer123

## Troubleshooting

### Connection Error
- Check if DATABASE_URL is correct in `.env`
- Ensure the database allows connections from your IP
- For Neon/Supabase, make sure `?sslmode=require` is at the end

### SSL Error
Add `?sslmode=require` to the end of your DATABASE_URL:
```
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
```

### "Database does not exist"
Most cloud providers create the database automatically. If not:
- Neon: Creates automatically
- Supabase: Creates automatically
- Railway: Creates automatically

## Need Help?

1. Make sure your `.env` file has the correct DATABASE_URL
2. Restart the dev server after changing `.env`
3. Check the database provider's dashboard for connection details

---

**Current Status:**
- ✅ Application is running on http://localhost:3000
- ✅ Dependencies installed
- ⏳ Waiting for database connection
