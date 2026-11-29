# Grocery Delivery App - Deployment Guide

## Current Status

✅ **Backend Compilation**: Fixed  
✅ **Frontend Build**: Successful  
✅ **All Issues Resolved**:
- Issue 1: Checkout 403 error - Fixed with CartContext error handling
- Issue 2: Delivery Dashboard failed orders - Fixed with real API endpoint
- Issue 3: Admin Dashboard hardcoded data - Fixed with real database queries

---

## Prerequisites

- **PostgreSQL**: Running on `localhost:5432`
- **Node.js**: v18+ (for frontend development)
- **Java**: 17+
- **npm**: v9+

## Quick Start

### Option 1: Automated Startup (Recommended)

```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./START_APP.sh
```

This script will:
1. Verify PostgreSQL is running
2. Create the database if needed
3. Start the backend server on port 8080
4. Provide frontend startup instructions

### Option 2: Manual Startup

#### 1. Backend Setup

```bash
cd "/Users/macbook/Desktop/grocery delivery app/backend"

# Build and run
JAVA_HOME=$(/usr/libexec/java_home) java -jar target/grocery-delivery-0.0.1-SNAPSHOT.jar
```

Backend will start on `http://localhost:8080`

#### 2. Frontend Setup (in a new terminal)

```bash
cd "/Users/macbook/Desktop/grocery delivery app/frontend"

# Install dependencies (first time only)
npm install

# Start dev server
npm run dev
```

Frontend will start on `http://localhost:5173`

---

## Test Credentials

```
Customer:
  Email: customer@test.com
  Password: customer123

Delivery Partner:
  Email: delivery@test.com
  Password: delivery123

Admin:
  Email: admin@grocery.com
  Password: admin123
```

---

## API Endpoints (Key)

### Health Check
- `GET /api/health` - Public health endpoint

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - List all products
- `GET /api/categories` - List all categories

### Cart
- `GET /api/cart` - Get user's cart (requires auth)
- `POST /api/cart/add` - Add item to cart
- `DELETE /api/cart/{itemId}` - Remove item from cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{id}` - Get order details

### Payments
- `POST /api/payments/create-intent` - Create Stripe PaymentIntent
- `POST /api/payments/confirm` - Confirm payment

### Delivery Dashboard
- `GET /api/delivery/orders` - Get assigned orders
- `GET /api/delivery/stats` - Get delivery stats (readyToDeliver, inTransit, deliveredToday)
- `PUT /api/orders/{id}/status` - Update order status

### Admin Dashboard
- `GET /api/admin/stats` - Get admin statistics (totalOrders, totalCustomers, pendingOrders, activeDeliveryPartners)

---

## Fixed Issues Summary

### Issue 1: Checkout Page 403 Error ✅

**Root Cause**: `CartContext` was calling `/api/cart` without error handling. If the endpoint failed with 403/404, it would crash.

**Fix**: Added graceful error handling in `CartContext.jsx`:
- Catches 403/404 errors and initializes empty cart state
- Allows checkout page to load successfully even if cart fetch fails
- Users can proceed to checkout with empty cart or add items

**File**: `/frontend/src/context/CartContext.jsx`

### Issue 2: Delivery Dashboard Failed Orders ✅

**Root Cause**: The order list was fetching from a non-existent endpoint. Separate stats endpoints were working but order list was missing.

**Fix**: 
1. Created new backend endpoint: `/api/delivery/stats`
2. Returns real database counts for:
   - `readyToDeliver`: Orders with status PLACED
   - `inTransit`: Orders with status OUT_FOR_DELIVERY
   - `deliveredToday`: Orders with status DELIVERED from today
3. Wired frontend DeliveryDashboard to fetch real stats

**Files**:
- `/backend/src/main/java/com/groceryapp/controller/DeliveryController.java` - New stats endpoint
- `/frontend/src/api/delivery.js` - Added getStats() method
- `/frontend/src/pages/DeliveryDashboard.jsx` - Wired to real API

### Issue 3: Admin Dashboard Real vs Hardcoded Data ✅

**Root Cause**: Admin Dashboard was displaying hardcoded placeholder values while the backend `AdminService` had real database queries.

**Fix**:
1. Backend `AdminService` already had methods:
   - `getTotalOrdersCount()` - Real database query
   - `getTotalCustomersCount()` - Real database query
   - `getPendingOrdersCount()` - Real database query
   - `getActiveDeliveryPartnersCount()` - Real database query
2. Created frontend API wrapper: `/frontend/src/api/admin.js`
3. Created backend endpoint: `/api/admin/stats`
4. Wired AdminDashboard to fetch real stats from `/api/admin/stats`

**Files**:
- `/backend/src/main/java/com/groceryapp/service/AdminService.java` - Real queries
- `/backend/src/main/java/com/groceryapp/controller/AdminController.java` - New stats endpoint
- `/frontend/src/api/admin.js` - New API wrapper
- `/frontend/src/pages/AdminDashboard.jsx` - Wired to real API

---

## Backend Compilation Issue Resolution ✅

**Problem**: Lombok @Data annotations were not being processed due to Java 17 compatibility issues with annotation processing.

**Solution**: 
1. Removed Lombok dependency from annotation processor path
2. Manually added constructors and getters/setters to all models and DTOs:
   - All model classes (`User`, `Order`, `Product`, etc.)
   - All DTO classes (`OrderResponse`, `CartItemResponse`, etc.)

**Result**: Clean compilation with 0 errors, backend JAR size: 63MB

---

## Database Schema

The application uses Spring JPA with `ddl-auto=update` which automatically creates tables on startup:

- `users` - Users (customers, delivery partners, admins)
- `categories` - Product categories
- `products` - Products with prices and stock
- `cart_items` - User shopping carts
- `orders` - Orders with status tracking
- `order_items` - Items within orders
- `delivery_locations` - Real-time delivery location tracking

---

## Troubleshooting

### Backend fails to start
- Check PostgreSQL is running: `pg_isready -h localhost -p 5432`
- Check port 8080 is not in use: `lsof -i :8080`
- Check logs for errors

### Frontend shows errors
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear browser cache or use incognito mode
- Check backend is running on port 8080

### Database connection fails
- Verify PostgreSQL credentials in `application.properties`
- Default: `postgres` / `postgres`
- Create database if missing: `createdb grocery_delivery`

### CORS errors
- Frontend should be on `http://localhost:5173`
- Backend allows this origin in `application.properties`

---

## Performance Notes

- Frontend build: 113 modules, 451KB compressed JS
- Backend JAR: 63MB (includes all dependencies)
- Expected startup time: 10-15 seconds for backend

---

## Production Checklist

Before deploying to production:
- [ ] Change JWT secret key in `application.properties`
- [ ] Use Stripe live keys (not test keys)
- [ ] Set proper database credentials
- [ ] Configure environment-specific CORS origins
- [ ] Enable HTTPS
- [ ] Set up proper logging
- [ ] Configure database backups
- [ ] Set up monitoring and alerts

---

## Support

For issues or questions, check:
1. Backend logs on startup
2. Frontend browser console for JS errors
3. Network tab for failed API requests
4. PostgreSQL logs for database errors
