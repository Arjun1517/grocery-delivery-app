# ⚡ Razorpay Webhook Quick Start Guide

## 🎯 What You Need to Do

1. **Install ngrok** (5 minutes)
2. **Start ngrok tunnel** (1 minute)
3. **Configure Razorpay webhook** (3 minutes)
4. **Update backend config** (1 minute)
5. **Test it!** (2 minutes)

**Total Time:** ~12 minutes

---

## 📦 1. Install ngrok

### Mac (Homebrew - Easiest):
```bash
brew install ngrok/ngrok/ngrok
```

### Or Download Manually:
1. Go to: https://ngrok.com/download
2. Download for macOS
3. Unzip and run:
   ```bash
   unzip ~/Downloads/ngrok-*.zip
   sudo mv ngrok /usr/local/bin/
   ```

### Verify:
```bash
ngrok version
```

---

## 🔐 2. Sign Up for ngrok (Free)

1. Visit: https://dashboard.ngrok.com/signup
2. Sign up (free)
3. Get your authtoken: https://dashboard.ngrok.com/get-started/your-authtoken
4. Run:
   ```bash
   ngrok config add-authtoken YOUR_TOKEN_HERE
   ```

---

## 🚀 3. Start ngrok Tunnel

**Option A: Use the script**
```bash
cd "/Users/macbook/Desktop/grocery delivery app"
./start-ngrok.sh
```

**Option B: Manual**
```bash
ngrok http 8080
```

### Copy Your ngrok URL
You'll see something like:
```
Forwarding    https://abc123.ngrok-free.app -> http://localhost:8080
```

**Copy this URL:** `https://abc123.ngrok-free.app`

---

## 🎯 4. Configure Razorpay Webhook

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

6. **COPY THE WEBHOOK SECRET** (looks like: `whsec_ABC123...`)

---

## 🔧 5. Update Backend Config

1. Open: `backend/src/main/resources/application.properties`

2. Find this line:
   ```properties
   razorpay.webhook.secret=YOUR_WEBHOOK_SECRET_HERE
   ```

3. Replace with your actual webhook secret:
   ```properties
   razorpay.webhook.secret=whsec_ABC123YOUR_ACTUAL_SECRET
   ```

4. **Save file**

5. **Restart backend:**
   - Stop current backend (Ctrl+C in terminal)
   - Restart:
     ```bash
     cd "/Users/macbook/Desktop/grocery delivery app/backend"
     JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home mvn spring-boot:run
     ```

---

## ✅ 6. Test Webhook

### Test from Razorpay Dashboard:
1. Go to: https://dashboard.razorpay.com/app/webhooks
2. Click your webhook
3. Click "Send Test Webhook"
4. Select: `payment.captured`
5. Click "Send"

### Check Backend Logs:
You should see:
```
INFO  WebhookController : === Razorpay Webhook Received ===
INFO  WebhookController : ✓ Webhook signature verified successfully
INFO  WebhookController : Event: payment.captured
```

✅ **Success!** Your webhook is working!

---

## 🧪 7. Test Real Payment

1. Open: http://localhost:5173
2. Login: `customer@test.com` / `customer123`
3. Add products to cart
4. Checkout → Fill address → Pay with Razorpay
5. Use test payment: UPI `success@razorpay` or Card `4111 1111 1111 1111`
6. Complete payment

### What Happens:
1. ✅ Payment completes in Razorpay popup
2. ✅ Frontend verifies signature
3. ✅ **Webhook sent to your backend**
4. ✅ Backend marks order as PAID
5. ✅ Order tracking page shows success

---

## 🔍 Debug Tools

### Check Webhook Health:
```bash
curl http://localhost:8080/api/webhooks/razorpay/health
```

Should return:
```json
{
  "status": "UP",
  "endpoint": "/api/webhooks/razorpay",
  "webhook_secret_configured": true
}
```

### View ngrok Requests:
Open: http://127.0.0.1:4040

Shows all webhook requests in real-time!

---

## 🐛 Troubleshooting

### Webhook signature verification fails?
- Check webhook secret is correct in `application.properties`
- Restart backend after updating secret

### Webhook shows 404?
- Verify ngrok URL is correct
- Check endpoint: `/api/webhooks/razorpay`
- Make sure backend is running

### ngrok URL changed?
- Free ngrok URLs change on restart
- Update webhook URL in Razorpay dashboard
- No code changes needed

---

## 📝 What's Been Implemented

✅ **WebhookController.java** - Handles Razorpay webhook events
✅ **Signature Verification** - HMAC SHA256 security
✅ **Payment Captured Handler** - Marks order as PAID
✅ **Payment Failed Handler** - Marks order as FAILED  
✅ **Idempotency Checks** - Prevents duplicate processing
✅ **Comprehensive Logging** - Debug webhook events
✅ **Security Config** - Webhook endpoint accessible without auth

---

## 🎯 Architecture

```
Razorpay Payment Gateway
        ↓
   [Webhook Event]
        ↓
    ngrok Tunnel
        ↓
Your Backend (localhost:8080)
        ↓
WebhookController
        ↓
PaymentService
        ↓
Database Update
```

---

## 🚀 You're All Set!

Once configured, webhooks automatically:
- ✅ Confirm payment capture
- ✅ Handle payment failures
- ✅ Update order status in real-time
- ✅ Provide audit trail via logs

---

## 📖 Full Documentation

See `WEBHOOK_SETUP.md` for complete details including:
- Detailed explanations
- Security best practices
- Production deployment guide
- Advanced troubleshooting

---

## ⚡ Quick Commands

```bash
# Install ngrok (Mac)
brew install ngrok/ngrok/ngrok

# Start ngrok
ngrok http 8080

# Or use the script
./start-ngrok.sh

# Check backend
curl http://localhost:8080/api/health

# Check webhook endpoint
curl http://localhost:8080/api/webhooks/razorpay/health

# View ngrok inspector
open http://127.0.0.1:4040
```

---

**Ready to go! Follow the steps above and your webhooks will be live in ~12 minutes!** 🎉
