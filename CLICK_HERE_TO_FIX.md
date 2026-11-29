# 🔧 FIX "Network Error" - DO THIS NOW

## The Problem

Your backend is **not running**. That's why you see "Network Error" when logging in.

---

## The Solution (3 Simple Steps)

### Step 1: Start Postgres.app

**Option A - Use Spotlight (Fastest):**
1. Press `Cmd + Space`
2. Type: `Postgres`
3. Press `Enter`
4. You'll see an app with a **blue elephant icon**
5. If it says "stopped", click the **Start** button

**Option B - Use Applications:**
1. Open **Finder**
2. Go to **Applications** folder  
3. Find **Postgres** app (blue elephant)
4. Double-click to open
5. Click **Start** if needed

**How to know it's running:**
- Look in your **menu bar** (top right of screen)
- You should see a **blue elephant icon**
- If it's there, PostgreSQL is running! ✅

---

### Step 2: Start the Backend

**Open a NEW terminal** and paste this:

```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-everything.sh
```

This script will:
1. ✅ Check PostgreSQL is running
2. ✅ Create the database if needed
3. ✅ Set up Java
4. ✅ Start the backend

**Wait for this message:**
```
✅ Database seeded successfully!
```

**⚠️ IMPORTANT:** Keep this terminal window open! Don't close it!

---

### Step 3: Test Login

Once you see "Database seeded successfully!":

1. Go to: **http://localhost:5174/login**
2. Click the **"Customer Account"** demo button
3. Click **"Sign In"**
4. ✅ **Should work!** No more "Network Error"

---

## Alternative Manual Method

If the script doesn't work, do this manually:

**Terminal commands:**
```bash
# 1. Set Java
export JAVA_HOME=$(/usr/libexec/java_home -v 21)

# 2. Go to backend folder
cd "/Users/macbook/Desktop/grocery delivery app/backend"

# 3. Start backend
mvn spring-boot:run
```

Wait for "Database seeded successfully!" then test login.

---

## How to Tell Everything is Working

✅ **Postgres.app:** Blue elephant in menu bar  
✅ **Backend terminal:** Shows "Database seeded successfully!"  
✅ **Frontend:** Already running on port 5174  
✅ **Login:** Works without "Network Error"

---

## Still Getting Network Error?

**Check these:**

1. **Is Postgres.app running?**
   - Look for blue elephant in menu bar
   - If not there, open the app and click Start

2. **Is backend terminal still open?**
   - Look for the terminal window
   - Should show Spring Boot logs
   - If closed, restart with `./start-everything.sh`

3. **Check backend is on port 8080:**
   ```bash
   lsof -i :8080
   ```
   Should show "java" process

4. **Test backend directly:**
   ```bash
   curl http://localhost:8080/api/categories
   ```
   Should return `{"timestamp":...}` or similar (401 error is OK)

---

## Quick Test

Run this to see what's running:
```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./check-status.sh
```

All 3 services should show ✅

---

## Next Time You Restart Your Computer

You'll need to start these again:
1. Open **Postgres.app**
2. Run **`./start-everything.sh`** in terminal

Consider adding Postgres.app to **Login Items** so it starts automatically:
- System Preferences → Users & Groups → Login Items → Add Postgres.app

---

**Just run `./start-everything.sh` and wait for the success message!** 🚀
