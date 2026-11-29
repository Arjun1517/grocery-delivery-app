# Quick Start Guide

## Issue Fixed ✅
The PostCSS/Tailwind configuration issue has been resolved. The config is now in ESM format to match Vite's expectations.

## Start the Application

### Terminal 1 - Backend
```bash
cd "/Users/macbook/Desktop/grocery delivery app/backend"
mvn spring-boot:run
```

Wait for the message:
```
✅ Database seeded successfully!
```

### Terminal 2 - Frontend
```bash
cd "/Users/macbook/Desktop/grocery delivery app/frontend"
npm run dev
```

You should see:
```
VITE v5.4.x ready in xxx ms
➜  Local:   http://localhost:5173/
```

## Test the App

1. Open http://localhost:5173
2. Login with: `customer@test.com` / `customer123`
3. You should see the Products page with 10 products
4. Try searching and filtering!

## If Frontend Still Shows Error

Run this to completely reset:

```bash
cd "/Users/macbook/Desktop/grocery delivery app/frontend"
rm -rf node_modules package-lock.json .vite dist
npm install
npm run dev
```

## What's Working Now

✅ Product listing (10 products in a grid)  
✅ Real-time search  
✅ Category filters  
✅ Responsive design  
✅ Authentication  

## What's Next

Once this is working, we'll build the Shopping Cart (Phase 2 Part 2).
