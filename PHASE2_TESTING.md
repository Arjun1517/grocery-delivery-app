# Phase 2 Part 1 - Product Listing Testing Guide

## What Was Built

### Backend (with Service Layer)
✅ **ProductService** - Business logic for product operations  
✅ **CategoryService** - Business logic for category operations  
✅ **ProductController** - REST endpoints:
- `GET /api/products` - Get all products
- `GET /api/products/search?q={query}` - Search products
- `GET /api/products/category/{categoryId}` - Filter by category
- `GET /api/products/{id}` - Get single product

✅ **CategoryController** - REST endpoints:
- `GET /api/categories` - Get all categories
- `GET /api/categories/{id}` - Get single category

✅ **Enhanced ProductRepository** - Added search/filter methods  
✅ **DTOs** - ProductResponse and CategoryResponse for clean API responses  
✅ **Security** - Product/category endpoints require authentication

### Frontend
✅ **Products page** - Main product listing with search and filters  
✅ **ProductCard component** - Reusable product display  
✅ **API functions** - productsAPI and categoriesAPI  
✅ **Routing** - Customer dashboard now shows Products page by default

## How to Test

### Step 1: Start Backend
```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-backend.sh
```

Wait for: `✅ Database seeded successfully!`

### Step 2: Start Frontend
```bash
# In a new terminal
cd "/Users/macbook/Desktop/grocery delivery app"
./start-frontend.sh
```

### Step 3: Login
1. Open http://localhost:5173
2. Login as customer: `customer@test.com` / `customer123`
3. You should immediately see the Products page with 10 products

### Step 4: Test Features

#### ✅ All Products Display
- Should see a grid of 10 products
- Each product shows: image, name, category, description, price, stock
- "Add to Cart" button visible (disabled if out of stock)

#### ✅ Search Functionality
1. Type "apple" in search bar → Should show only "Fresh Apples"
2. Type "milk" → Should show "Whole Milk"
3. Type "bread" → Should show "Sourdough Bread"
4. Type "xyz" → Should show "No products found"
5. Clear search → All products return

#### ✅ Category Filter
1. Click "Fruits & Vegetables" → Should show 3 products (Apples, Bananas, Carrots)
2. Click "Dairy & Eggs" → Should show 3 products (Milk, Cheese, Yogurt)
3. Click "Snacks & Beverages" → Should show 2 products (Chips, Orange Juice)
4. Click "Bakery & Bread" → Should show 2 products (Sourdough, Croissants)
5. Click "All Products" → Should show all 10
6. Click same category again → Deselects and shows all

#### ✅ Search + Category Interaction
1. Select a category → Search bar clears
2. Type in search → Category deselects
3. This ensures no confusion with competing filters

#### ✅ Product Count Display
- Should show "10 products found" initially
- Changes to match filters: "3 products found in Dairy & Eggs"
- Shows search query: "2 products found for 'bread'"

#### ✅ Responsive Design
- Desktop: 4-column grid
- Tablet: 2-column grid
- Mobile: 1-column grid
- Try resizing browser window

### Step 5: Test API Directly (Optional)

You can test the backend endpoints directly:

```bash
# Login first to get a token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@test.com","password":"customer123"}' \
  | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

# Get all products
curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/products

# Search products
curl -H "Authorization: Bearer $TOKEN" "http://localhost:8080/api/products/search?q=milk"

# Get categories
curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/categories

# Get products by category (use ID from categories response)
curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/products/category/1
```

## What's NOT Included (Coming in Phase 2 Part 2)

❌ Shopping cart functionality  
❌ Add to cart button doesn't work yet (it's just a placeholder)  
❌ Cart state management  
❌ Checkout  

## Troubleshooting

### Frontend shows "Loading products..." forever
- Check backend is running on port 8080
- Check browser console for errors (F12 → Console)
- Verify you're logged in (token in localStorage)

### "Failed to load products" error
- Backend probably isn't running
- Check backend console for errors
- Try logging out and back in (to refresh token)

### Products show but images don't load
- This is normal - we're using Unsplash URLs which may have rate limits
- Placeholder image will show instead
- Product functionality is unaffected

### PostCSS/Tailwind errors
- We fixed this by renaming to `postcss.config.cjs`
- If you still see it, run: `cd frontend && rm -rf node_modules && npm install`

## Code Architecture Notes

### Why Service Layer?
Instead of controllers directly calling repositories, we have:
```
Controller → Service → Repository
```

**Benefits:**
- Business logic separated from HTTP handling
- Easier to test (can mock services)
- Reusable logic (multiple controllers can call same service method)
- Cleaner controllers (just handle request/response)

**Example:**
- `ProductController` doesn't know about `ProductRepository`
- `ProductService` handles the "how" (filtering, mapping to DTOs)
- Controller just handles the "what" (HTTP verbs, paths)

### DTOs vs Entities
- **Entity** (Product.java) - Database structure, has JPA annotations
- **DTO** (ProductResponse.java) - API structure, optimized for frontend
- Service layer converts Entity → DTO before sending to controller
- This hides database details and lets us change DB without breaking API

## Next Steps

Once you've verified this works:
1. Test all search combinations
2. Test all category filters
3. Verify images load (or fallback to placeholder)
4. Check responsive design on different screen sizes

Then come back and ask for **Phase 2 Part 2: Shopping Cart**!

---

**Everything working?** The foundation for cart and checkout is now solid. Products are browsable, searchable, and filterable - exactly what a customer needs before they can start shopping.
