# 🚀 START HERE - Complete Setup Guide

## Current Status

✅ **Frontend is running** on http://localhost:5174  
⏳ **Backend is starting** (or needs to be started with JAVA_HOME set)

---

## Step 1: Start PostgreSQL (If Not Running)

Check if PostgreSQL is running:
```bash
pg_isready
```

If not running, start it:
```bash
brew services start postgresql
```

---

## Step 2: Start Backend (with JAVA_HOME Fix)

### Option A: Use the Fixed Script (Recommended)
```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-backend-fixed.sh
```

### Option B: Manual Start with JAVA_HOME
```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
cd "/Users/macbook/Desktop/grocery delivery app/backend"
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

Backend will be on: **http://localhost:8080**

---

## Step 3: Frontend is Already Running!

Your frontend is already running on **http://localhost:5174**

If you need to restart it:
```bash
cd "/Users/macbook/Desktop/grocery delivery app/frontend"
npm run dev
```

**Note:** It's on port 5174 instead of 5173 because 5173 was already in use. I've updated the CORS config to allow both ports.

---

## Step 4: Test the Application

1. Open your browser to: **http://localhost:5174**

2. You should see the login page

3. Login with the customer account:
   - Email: `customer@test.com`
   - Password: `customer123`

4. After login, you should see the **Products page** with:
   - 10 products in a grid
   - Search bar at the top
   - Category filter buttons
   - Product cards with images, prices, and "Add to Cart" buttons

5. **Test the features:**
   - ✅ Search: Type "apple" or "milk"
   - ✅ Category filter: Click "Fruits & Vegetables" or "Dairy & Eggs"
   - ✅ Clear filters: Click "All Products"

---

## Troubleshooting

### Backend won't start: "JAVA_HOME not defined"
Use the fixed script:
```bash
./start-backend-fixed.sh
```

Or set JAVA_HOME manually:
```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
```

### Backend starts but shows database errors
Make sure PostgreSQL is running:
```bash
brew services start postgresql
```

Create the database if it doesn't exist:
```bash
psql -U postgres -c "CREATE DATABASE grocery_delivery;"
```

### Frontend shows "Failed to load products"
- Make sure backend is running on port 8080
- Check backend console for errors
- Try logging out and back in

### CORS errors in browser console
Already fixed! The CORS config now allows both ports 5173 and 5174.

---

## What's Working Now

✅ **Authentication** - Login/Register with JWT tokens  
✅ **Product Listing** - Grid of 10 products  
✅ **Search** - Real-time search by product name  
✅ **Category Filters** - Filter by Fruits, Dairy, Snacks, Bakery  
✅ **Responsive Design** - Works on mobile, tablet, desktop  

## What's NOT Working Yet (Coming Next)

❌ **Add to Cart** - Button is there but doesn't work yet  
❌ **Shopping Cart** - No cart page or functionality  
❌ **Checkout** - Can't place orders yet  
❌ **Order History** - No past orders to view  
❌ **Admin Features** - Can't manage products/categories  
❌ **Delivery Features** - No delivery partner dashboard  

---

## For Future Sessions

### To Permanently Set JAVA_HOME

Add this to your `~/.zshrc` file:
```bash
echo 'export JAVA_HOME=$(/usr/libexec/java_home -v 21)' >> ~/.zshrc
source ~/.zshrc
```

Then you won't need to set it every time.

### Quick Start (After JAVA_HOME is Set)

**Terminal 1:**
```bash
cd "/Users/macbook/Desktop/grocery delivery app/backend"
mvn spring-boot:run
```

**Terminal 2:**
```bash
cd "/Users/macbook/Desktop/grocery delivery app/frontend"
npm run dev
```

---

## Next Steps

Once you verify the product listing works:

1. ✅ Search for products
2. ✅ Filter by categories
3. ✅ Verify all 10 products show up
4. ✅ Check responsive design (resize browser)

Then come back and say: **"Build Shopping Cart"** to add Phase 2 Part 2!

---

## Quick Reference

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:5174 | - |
| Backend | http://localhost:8080 | - |
| Swagger UI | http://localhost:8080/swagger-ui.html | - |
| Customer Login | - | customer@test.com / customer123 |
| Admin Login | - | admin@grocery.com / admin123 |
| Delivery Login | - | delivery@test.com / delivery123 |

---

**Ready to test?** Open http://localhost:5174 and login! 🎉
