# 🚨 STARTUP INSTRUCTIONS - READ THIS FIRST

## Current Status

❌ **Backend is NOT running** (port 8080 is empty)  
❌ **PostgreSQL is NOT running**  
✅ Frontend is running on port 5174

This is why you're seeing "Network Error" - the frontend can't reach the backend because it's not started.

---

## Step-by-Step Startup

### 1. Start PostgreSQL (REQUIRED FIRST)

```bash
brew services start postgresql
```

Wait a few seconds, then verify:
```bash
pg_isready
```

Should say: `/tmp:5432 - accepting connections`

If PostgreSQL won't start, try:
```bash
brew services restart postgresql
```

---

### 2. Start Backend (in a NEW terminal window)

**Option A: Use the fixed script**
```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-backend-fixed.sh
```

**Option B: Manual (if script doesn't work)**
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

**⚠️ IMPORTANT:** Keep this terminal window open! If you close it, the backend stops.

**Verify backend is running:**
```bash
# In another terminal:
curl http://localhost:8080/actuator/health
```

Should return JSON with status UP.

---

### 3. Frontend (Already Running)

Your frontend is already running on http://localhost:5174

If you need to restart it:
```bash
cd "/Users/macbook/Desktop/grocery delivery app/frontend"
npm run dev
```

---

## Testing After Startup

Once **both** PostgreSQL and backend are running:

1. Open http://localhost:5174/login
2. You should see the styled login page (not raw HTML)
3. Try logging in with: `customer@test.com` / `customer123`
4. Should redirect to Products page
5. Go back to /register
6. Try registering with a new email
7. Should work without "Network Error"

---

## Troubleshooting

### "Network Error" persists
- Backend is not running → Check terminal for backend
- Wrong port → Backend must be on 8080, frontend on 5174
- CORS issue → Already configured for both ports

### Backend won't start: "JAVA_HOME not defined"
```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
```

Then try starting again.

### Backend won't start: "Database error"
PostgreSQL is not running:
```bash
brew services start postgresql
```

### Backend starts but crashes immediately
Database doesn't exist:
```bash
psql -U postgres -c "CREATE DATABASE grocery_delivery;"
```

---

## Quick Reference

| Service | Status | Port | How to Start |
|---------|--------|------|--------------|
| PostgreSQL | ❌ Not Running | 5432 | `brew services start postgresql` |
| Backend | ❌ Not Running | 8080 | `./start-backend-fixed.sh` |
| Frontend | ✅ Running | 5174 | Already started |

---

## What You Need Running

For the app to work, you need **3 processes**:

1. **PostgreSQL** (database) - Port 5432
2. **Spring Boot Backend** (API) - Port 8080
3. **Vite Frontend** (React) - Port 5174

Right now, only #3 is running. Start #1 and #2!

---

## Next Steps

1. ✅ Start PostgreSQL
2. ✅ Start Backend (wait for "Database seeded" message)
3. ✅ Test login at http://localhost:5174/login
4. ✅ Confirm no "Network Error"
5. ✅ Test registration
6. ✅ Then we can proceed with the UI redesign

**Start with PostgreSQL, then backend. Frontend is already running!**
