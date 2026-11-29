# 🚨 START THE BACKEND NOW

## Why You're Getting "Network Error"

The **backend is not running** on port 8080. The frontend can't reach it.

---

## Step 1: Start PostgreSQL (Postgres.app)

You have **Postgres.app** installed (not Homebrew version).

**Open it:**
1. Go to **Applications** folder
2. Find and open **Postgres.app** (elephant icon)
3. Click the **start/play button** if it's not already running
4. The elephant icon should turn **blue** when running

**Or use Spotlight:**
- Press `Cmd + Space`
- Type "Postgres"
- Open the app

---

## Step 2: Start the Backend

Open a **new terminal** and run:

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
cd "/Users/macbook/Desktop/grocery delivery app/backend"
mvn spring-boot:run
```

**IMPORTANT:** Keep this terminal open! Don't close it.

---

## Step 3: Wait for Success Message

Watch the terminal output. Wait until you see:

```
✅ Database seeded successfully!
Demo accounts created:
  Admin: admin@grocery.com / admin123
  Customer: customer@test.com / customer123
  Delivery: delivery@test.com / delivery123
```

This takes about 30-60 seconds.

---

## Step 4: Test Login

Once you see the success message:

1. Go to http://localhost:5174/login
2. Click the "Customer Account" demo button
3. Click "Sign In"
4. Should work! No more "Network Error"

---

## Quick Troubleshooting

**If backend won't start:**

1. **"Database does not exist" error:**
   ```bash
   psql -U postgres -c "CREATE DATABASE grocery_delivery;"
   ```

2. **"Port 8080 already in use":**
   ```bash
   lsof -ti:8080 | xargs kill -9
   ```
   Then try starting backend again.

3. **"JAVA_HOME not defined":**
   Make sure you ran the `export JAVA_HOME` line first.

---

## Visual Checklist

Before login works, you need:

- [ ] Postgres.app running (blue elephant icon)
- [ ] Backend terminal open showing "Database seeded successfully!"
- [ ] Frontend running on http://localhost:5174

Once all 3 are checked, login will work! ✅
