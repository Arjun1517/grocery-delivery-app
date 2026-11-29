# Delivery Partner Dashboard - Testing Guide

## What Was Built

### Backend (Complete ✅)
- **GET `/api/delivery/orders`** - List orders assigned to logged-in delivery partner
  - Optional `?status=PACKED` filter
- **GET `/api/delivery/orders/{id}`** - Get single order details
- **PUT `/api/delivery/orders/{id}/status`** - Update order status
  - Validates status transitions (PACKED → OUT_FOR_DELIVERY → DELIVERED)
- **POST `/api/delivery/orders/{id}/location`** - Update delivery location
- **GET `/api/delivery/orders/{id}/location`** - Get latest location for order

### Frontend (Complete ✅)
- List of assigned orders with status badges
- Filter by status (All, Ready to Deliver, In Transit)
- Order detail view showing:
  - Customer info (name, email, phone)
  - Delivery address
  - Full item list with quantities and prices
  - Total amount
- Status update buttons (Mark as Out for Delivery / Mark as Delivered)
- **Location sharing toggle:**
  - Uses browser's `navigator.geolocation.watchPosition`
  - Sends location every 10 seconds
  - Active indicator with pulsing dot
  - Error handling for geolocation failures

---

## Testing Prerequisites

### 1. Create Test Orders

We need orders assigned to a delivery partner. Let me create a helper endpoint for this:

**For now, manually create a test order in the database:**

```sql
-- Connect to database
psql -U postgres -d grocery_delivery

-- Create a test order
INSERT INTO orders (customer_id, total_amount, status, delivery_partner_id, delivery_address, created_at)
VALUES (
  (SELECT id FROM users WHERE email = 'customer@test.com'),
  25.99,
  'PACKED',
  (SELECT id FROM users WHERE email = 'delivery@test.com'),
  '123 Main St, Apt 4B, New York, NY 10001',
  NOW()
);

-- Get the order ID
SELECT id FROM orders ORDER BY created_at DESC LIMIT 1;

-- Add items to the order (replace ORDER_ID with actual ID)
INSERT INTO order_items (order_id, product_id, quantity, price_at_order)
VALUES 
  (ORDER_ID, 1, 2, 3.99),
  (ORDER_ID, 4, 1, 4.29);
```

---

## Testing Steps

### Step 1: Login as Delivery Partner

1. Go to http://localhost:5173/login
2. Click **"Delivery Partner"** demo button
3. Credentials auto-fill: delivery@test.com / delivery123
4. Click **"Sign In"**
5. Should redirect to `/delivery`

### Step 2: View Orders List

**You should see:**
- ✅ List of assigned orders (if test order created)
- ✅ Filter buttons: All Orders, Ready to Deliver, In Transit
- ✅ Each order shows:
  - Order ID
  - Customer name
  - Delivery address
  - Status badge (color-coded)
  - Total amount
  - Status action button

**Test Filters:**
1. Click "Ready to Deliver" → Shows only PACKED orders
2. Click "In Transit" → Shows only OUT_FOR_DELIVERY orders
3. Click "All Orders" → Shows all

### Step 3: View Order Details

1. Click on any order card
2. **Right side should show:**
   - ✅ Customer name, email, phone
   - ✅ Delivery address
   - ✅ Full item list with quantities
   - ✅ Total amount
   - ✅ Location sharing section (if order is PACKED or OUT_FOR_DELIVERY)

### Step 4: Update Order Status

**For PACKED order:**
1. Click **"Mark as Out for Delivery"**
2. Status should update to OUT_FOR_DELIVERY
3. Badge color changes to orange
4. Button changes to "Mark as Delivered"

**For OUT_FOR_DELIVERY order:**
1. Click **"Mark as Delivered"**
2. Status updates to DELIVERED
3. Badge color changes to green
4. No more action buttons (final state)

### Step 5: Test Location Sharing

**Prerequisites:**
- Select an order that's PACKED or OUT_FOR_DELIVERY
- Browser will ask for location permission → **Allow**

**Test Flow:**
1. Click **"Start Sharing Location"**
2. Browser prompts for location permission → Click **Allow**
3. Should see:
   - ✅ "Location sharing active" with pulsing green dot
   - ✅ Button changes to "Stop Sharing Location"
4. **Check browser console:** Should see "Location updated: [lat], [lng]" every 10 seconds
5. Click **"Stop Sharing Location"**
6. Pulsing indicator disappears

**Verify Location is Saved:**
```bash
# In another terminal, test the API
TOKEN="YOUR_JWT_TOKEN"
ORDER_ID="1"

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/delivery/orders/$ORDER_ID/location
```

Should return:
```json
{
  "orderId": 1,
  "latitude": 40.7128,
  "longitude": -74.0060,
  "updatedAt": "2026-09-08T..."
}
```

### Step 6: Test Error Handling

**Invalid Status Transition:**
1. Try updating DELIVERED order → Should show error

**Location Sharing Without Order:**
1. Don't select any order
2. Try starting location sharing
3. Should show error: "Select an active order to share location"

**Geolocation Denied:**
1. Block location permission in browser
2. Try sharing location
3. Should show error message

---

## API Testing (Optional)

### Get My Orders
```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/delivery/orders
```

### Filter by Status
```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8080/api/delivery/orders?status=PACKED"
```

### Update Order Status
```bash
curl -X PUT \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"OUT_FOR_DELIVERY"}' \
  http://localhost:8080/api/delivery/orders/1/status
```

### Update Location
```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"latitude":40.7128,"longitude":-74.0060}' \
  http://localhost:8080/api/delivery/orders/1/location
```

---

## Features Breakdown

### Status Workflow
```
PACKED 
  ↓ (Delivery partner clicks "Mark as Out for Delivery")
OUT_FOR_DELIVERY
  ↓ (Delivery partner clicks "Mark as Delivered")
DELIVERED (final state)
```

### Location Sharing
- **How it works:**
  1. Browser asks for location permission
  2. Gets initial position
  3. Watches position continuously
  4. Sends to backend every 10 seconds
  5. Backend saves to `delivery_locations` table
  
- **When it stops:**
  - User clicks "Stop Sharing Location"
  - User logs out
  - Component unmounts

### Visual Indicators
- **Status Colors:**
  - PLACED: Gray
  - PACKED: Blue
  - OUT_FOR_DELIVERY: Orange
  - DELIVERED: Green
  - CANCELLED: Red

- **Active Location Sharing:**
  - Pulsing green dot animation
  - "Location sharing active" text

---

## What's NOT Included (Coming Next)

❌ Map visualization (Phase 4 - Live Tracking)  
❌ WebSocket real-time updates  
❌ Customer-side tracking view  
❌ Route optimization  
❌ Distance/ETA calculations  

**Current implementation:**
- ✅ Location data generated and stored correctly
- ✅ GET endpoint to retrieve location
- ✅ Ready for WebSocket/map integration

---

## Troubleshooting

### No orders showing
- Need to create test orders first (see SQL above)
- Or implement checkout flow (Phase 2 Part 3)

### Geolocation not working
- Must use HTTPS or localhost (HTTP won't work on remote domains)
- Check browser permissions
- Check browser console for errors

### Location not updating
- Check network tab - should see POST requests every 10 seconds
- Check backend logs for errors
- Verify order is assigned to logged-in delivery partner

### Can't update status
- Order must be assigned to you
- Status transition must be valid
- Check backend logs for validation errors

---

## Database Schema

**delivery_locations table:**
```
id | order_id | latitude | longitude | updated_at
```

Each order can have one location record (upserted on each update).

---

## Next Steps

Once this works:
1. ✅ Test all status transitions
2. ✅ Verify location data is persisting
3. ✅ Test with multiple orders
4. Then proceed to **Phase 4: Live Tracking** (WebSocket + Leaflet map)

---

**Start testing!** Create a test order, login as delivery partner, and try out all the features! 🚗📦
