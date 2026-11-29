# ✅ ngrok Installed Successfully!

## 🎯 What You Need to Do Now

ngrok is installed on your system. Now you need to:
1. **Get a free ngrok account** (2 minutes)
2. **Configure your authtoken** (1 minute)
3. **Start ngrok tunnel** (30 seconds)
4. **Configure Razorpay webhook** (3 minutes)

---

## 📝 Step-by-Step Guide

### Step 1: Sign Up for ngrok (2 minutes)

1. Go to: **https://dashboard.ngrok.com/signup**
2. Sign up with your email (it's FREE)
3. Verify your email
4. You're in!

### Step 2: Get Your Authtoken (30 seconds)

1. Go to: **https://dashboard.ngrok.com/get-started/your-authtoken**
2. Copy your authtoken (looks like: `2abc123def456...`)

### Step 3: Configure ngrok (30 seconds)

**Option A: Use the setup script** (Recommended)
```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./setup-ngrok-auth.sh
```
Enter your authtoken when prompted.

**Option B: Manual**
```bash
ngrok config add-authtoken YOUR_TOKEN_HERE
```

### Step 4: Start ngrok Tunnel (30 seconds)

```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-ngrok.sh
```

You'll see output like:
```
Forwarding    https://abc123.ngrok-free.app -> http://localhost:8080
```

**COPY THIS URL!** You'll need it for Razorpay.

### Step 5: Configure Razorpay Webhook (3 minutes)

1. **Go to:** https://dashboard.razorpay.com/app/webhooks

2. **Click:** "Add New Webhook"

3. **Webhook URL:**
   ```
   https://YOUR-NGROK-URL.ngrok-free.app/api/webhooks/razorpay
   ```
   Example:
   ```
   https://abc123.ngrok-free.app/api/webhooks/razorpay
   ```

4. **Select Events:**
   - ✅ payment.captured
   - ✅ payment.failed
   - ✅ payment.authorized (optional)

5. **Click:** "Create Webhook"

6. **COPY THE WEBHOOK SECRET** (shown after creation)
   Looks like: `whsec_ABC123...`

### Step 6: Update Backend Config (1 minute)

1. Open: `backend/src/main/resources/application.properties`

2. Find:
   ```properties
   razorpay.webhook.secret=YOUR_WEBHOOK_SECRET_HERE
   ```

3. Replace with your actual secret:
   ```properties
   razorpay.webhook.secret=whsec_YOUR_ACTUAL_SECRET
   ```

4. **Save the file**

5. **Restart backend:**
   - Stop current backend (Ctrl+C)
   - Start again:
     ```bash
     cd "/Users/macbook/Desktop/grocery delivery app/backend"
     JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home mvn spring-boot:run
     ```

---

## ✅ Test Everything

### 1. Test Webhook Health
```bash
curl http://localhost:8080/api/webhooks/razorpay/health
```

Should show:
```json
{
  "status": "UP",
  "webhook_secret_configured": true
}
```

### 2. Test from Razorpay Dashboard
1. Go to: https://dashboard.razorpay.com/app/webhooks
2. Click your webhook
3. Click "Send Test Webhook"
4. Select: `payment.captured`
5. Click "Send"

### 3. Check Backend Logs
You should see:
```
INFO  WebhookController : === Razorpay Webhook Received ===
INFO  WebhookController : ✓ Webhook signature verified successfully
```

### 4. Make a Real Payment
1. Open: http://localhost:5173
2. Login: customer@test.com / customer123
3. Add products
4. Checkout → Pay with Razorpay
5. Use test UPI: `success@razorpay`
6. Watch webhook fire in backend logs!

---

## 🔍 Helpful Commands

```bash
# Check ngrok version
ngrok version

# Start ngrok tunnel
./start-ngrok.sh

# View ngrok web interface (shows all requests)
open http://127.0.0.1:4040

# Check backend health
curl http://localhost:8080/api/health

# Check webhook endpoint
curl http://localhost:8080/api/webhooks/razorpay/health
```

---

## 📖 Documentation

- **Quick Start:** `WEBHOOK_QUICK_START.md`
- **Full Guide:** `WEBHOOK_SETUP.md`
- **Payment Testing:** `TEST_RAZORPAY.md`

---

## 🐛 Troubleshooting

### ngrok says "command not found"?
```bash
brew install ngrok/ngrok/ngrok
```

### ngrok shows "authentication failed"?
Run the setup script:
```bash
./setup-ngrok-auth.sh
```

### Webhook signature verification fails?
- Check webhook secret in `application.properties`
- Make sure it matches Razorpay dashboard
- Restart backend after changing

### ngrok URL changed?
- Free ngrok URLs change when you restart ngrok
- Update webhook URL in Razorpay dashboard
- No code changes needed

---

## ✅ Installation Complete!

ngrok is installed at: `/usr/local/bin/ngrok`

**Next:** Get your ngrok authtoken and start the tunnel!

Run:
```bash
./setup-ngrok-auth.sh
```

---

## 🎯 Current Status

✅ **ngrok installed** (version 3.39.11)
✅ **Backend running** (port 8080)
✅ **Frontend running** (port 5173)
✅ **Webhook endpoint ready** (`/api/webhooks/razorpay`)
⏳ **ngrok authtoken** - Need to configure
⏳ **Razorpay webhook** - Need to create

---

**You're 5 minutes away from having webhooks live!** 🚀

Follow the steps above and your payment capture verification will be fully automated!
