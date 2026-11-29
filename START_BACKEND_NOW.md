# ✅ JWT Issue Fixed - Start Backend Now

## What Was Fixed

The JWT library was using an outdated API. I've updated `JwtUtil.java` to use the newer JWT 0.12.x API.

---

## Start the Backend Now

Run this command:

```bash
cd "/Users/macbook/Desktop/grocery delivery app/backend"
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
mvn spring-boot:run
```

---

## What to Watch For

The compilation should succeed now. Watch for this message:

```
✅ Database seeded successfully!
Demo accounts created:
  Admin: admin@grocery.com / admin123
  Customer: customer@test.com / customer123
  Delivery: delivery@test.com / delivery123
```

This means the backend is running successfully!

---

## Then Test Login

Once you see "Database seeded successfully!":

1. Go to http://localhost:5174/login
2. Click "Customer Account" demo button
3. Click "Sign In"
4. ✅ Should work!

---

## Keep Terminal Open

**IMPORTANT:** Don't close the terminal where the backend is running. If you close it, the backend stops and you'll get "Network Error" again.

---

## Alternative - Use Script

Or use the automated script:

```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-everything.sh
```

This will compile and start everything automatically.
