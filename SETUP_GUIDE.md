# 🚀 Quick Setup Guide - Phase 1

Follow these steps to get your grocery delivery app running end-to-end.

## Prerequisites Check

Before starting, make sure you have:

- ✅ Java 17 or higher (`java -version`)
- ✅ Maven (`mvn -version`)
- ✅ Node.js 18+ (`node -version`)
- ✅ PostgreSQL 14+ (`psql --version`)

## Step 1: Setup PostgreSQL Database

### Start PostgreSQL (if not running)
```bash
# On macOS with Homebrew
brew services start postgresql@14

# Or if using postgres.app, just start it from Applications
```

### Create the database
```bash
# Connect to PostgreSQL
psql -U postgres

# In the psql prompt, run:
CREATE DATABASE grocery_delivery;

# Check it was created
\l

# Exit psql
\q
```

### Update database credentials (if needed)

If your PostgreSQL uses different credentials than `postgres/postgres`, update:

`backend/src/main/resources/application.properties`

```properties
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

## Step 2: Start the Backend

Open a terminal and run:

```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-backend.sh
```

Or manually:
```bash
cd backend
mvn spring-boot:run
```

**Wait for this message:**
```
✅ Database seeded successfully!
Demo accounts created:
  Admin: admin@grocery.com / admin123
  Customer: customer@test.com / customer123
  Delivery: delivery@test.com / delivery123
```

The backend is now running on **http://localhost:8080**

You can verify it's working:
- Swagger UI: http://localhost:8080/swagger-ui.html
- Health check: http://localhost:8080/api/auth/login (should show 405 Method Not Allowed, which is expected)

## Step 3: Start the Frontend

Open a **NEW** terminal (keep backend running) and run:

```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-frontend.sh
```

Or manually:
```bash
cd frontend
npm install  # if you haven't already
npm run dev
```

The frontend is now running on **http://localhost:5173**

## Step 4: Test the Application

### Test 1: Registration
1. Open http://localhost:5173
2. Click "Sign up"
3. Fill in the form:
   - Name: Your Name
   - Email: test@example.com
   - Password: password123
   - Phone: +1234567890
   - Role: Customer
4. Click "Create Account"
5. You should be redirected to the Customer Dashboard

### Test 2: Login with Demo Accounts
1. Logout (button in top right)
2. Login with: `customer@test.com` / `customer123`
3. You'll see the Customer Dashboard
4. Logout and try logging in as:
   - **Delivery Partner**: `delivery@test.com` / `delivery123`
   - **Admin**: `admin@grocery.com` / `admin123`
5. Notice each role gets redirected to their appropriate dashboard

### Test 3: Role-Based Access
1. Login as a customer
2. Try manually visiting http://localhost:5173/admin
3. You'll be redirected back to the customer dashboard ✅
4. This proves role-based route protection is working!

### Test 4: JWT Token Persistence
1. Login as any user
2. Refresh the page (F5 or Cmd+R)
3. You should still be logged in ✅
4. This proves JWT token is stored in localStorage and restored on page load

### Test 5: Check the Database
```bash
psql -U postgres -d grocery_delivery

# Check users
SELECT name, email, role FROM users;

# Check products
SELECT name, price, stock FROM products;

# Exit
\q
```

## Troubleshooting

### Backend won't start

**Error: "Could not connect to database"**
```bash
# Check if PostgreSQL is running
pg_isready

# If not running, start it:
brew services start postgresql@14
```

**Error: "Database grocery_delivery does not exist"**
```bash
psql -U postgres -c "CREATE DATABASE grocery_delivery;"
```

**Error: "Port 8080 already in use"**
```bash
# Find what's using port 8080
lsof -i :8080

# Kill it (replace PID with actual process ID)
kill -9 PID
```

### Frontend won't start

**Error: "Port 5173 already in use"**
```bash
# Kill the process on port 5173
lsof -ti:5173 | xargs kill -9
```

**Error: "Module not found"**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Login/Registration fails

**Check backend logs** - look for error messages in the terminal running the backend

**Check browser console** (F12 → Console tab)
- Look for red error messages
- Check the Network tab for failed API calls

**Verify backend is accessible:**
```bash
curl http://localhost:8080/api/auth/login
# Should return: {"timestamp":"...","status":405,"error":"Method Not Allowed"...}
# This is expected - proves backend is running
```

### CORS errors

Make sure:
1. Backend is running on port 8080
2. Frontend is running on port 5173
3. Both are running (don't close the terminal windows)

## What's Working in Phase 1

✅ Spring Boot backend with PostgreSQL  
✅ JWT authentication (register + login)  
✅ Role-based access control (3 roles)  
✅ React frontend with routing  
✅ Protected routes  
✅ Automatic JWT token handling  
✅ Data seeding (10 products, 3 users)  
✅ Beautiful Tailwind CSS UI  

## Next Steps - Phase 2

Once Phase 1 is fully working, come back and ask for Phase 2, which adds:
- Product listing with search
- Shopping cart functionality
- Category filters
- Checkout flow

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                      │
│  - Login/Register pages                                  │
│  - Role-based dashboards (Customer/Admin/Delivery)       │
│  - Axios with JWT interceptor                           │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP + JWT Token
                     ↓
┌─────────────────────────────────────────────────────────┐
│              Spring Boot Backend (Port 8080)             │
│  - JWT Authentication (SecurityConfig)                   │
│  - Role-based authorization                             │
│  - REST API endpoints                                   │
└────────────────────┬────────────────────────────────────┘
                     │ JDBC
                     ↓
┌─────────────────────────────────────────────────────────┐
│              PostgreSQL Database                         │
│  - Users (with roles)                                   │
│  - Products & Categories                                │
│  - Orders & OrderItems                                  │
└─────────────────────────────────────────────────────────┘
```

## Key Files to Understand

### Backend
- `GroceryDeliveryApplication.java` - Main entry point
- `SecurityConfig.java` - JWT + security setup
- `AuthController.java` - Register/login endpoints
- `DataSeeder.java` - Creates demo data on startup

### Frontend
- `main.jsx` - React entry point
- `App.jsx` - Route definitions
- `AuthContext.jsx` - Global auth state
- `axios.js` - API client with JWT interceptor
- `Login.jsx` & `Register.jsx` - Auth pages
- `ProtectedRoute.jsx` - Route guard component

## Tips

1. Keep both terminal windows open (backend + frontend)
2. Backend logs show all API requests - useful for debugging
3. Browser DevTools (F12) Network tab shows API calls
4. Use demo accounts for quick testing
5. PostgreSQL data persists between restarts

---

**Ready to test?** Follow Step 4 above and make sure everything works before moving to Phase 2!
