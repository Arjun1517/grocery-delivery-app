# 🔗 Razorpay Webhook Setup with ngrok

## Overview
Webhooks allow Razorpay to notify your backend when payment events occur (captured, failed, etc.). Since you're running locally, we'll use **ngrok** to expose your localhost to the internet.

---

## 📦 Step 1: Install ngrok

### Option A: Using Homebrew (Recommended for Mac)
```bash
brew install ngrok/ngrok/ngrok
```

### Option B: Download Manually
1. Go to https://ngrok.com/download
2. Download for macOS
3. Unzip and move to `/usr/local/bin`:
   ```bash
   unzip ~/Downloads/ngrok-*.zip
   sudo mv ngrok /usr/local/bin/
   ```

### Verify Installation
```bash
ngrok version
```

---

## 🔐 Step 2: Sign up for ngrok (Free)

1. Go to https://dashboard.ngrok.com/signup
2. Sign up (free account is enough)
3. Get your **Authtoken** from: https://dashboard.ngrok.com/get-started/your-authtoken
4. Configure ngrok:
   ```bash
   ngrok config add-authtoken YOUR_AUTH_TOKEN_HERE
   ```

---

## 🚀 Step 3: Start ngrok Tunnel

### Make sure your backend is running on port 8080

Open a **new terminal** window and run:

```bash
ngrok http 8080
```

### You'll see output like this:
```
ngrok

Session Status                online
Account                       Your Name (Plan: Free)
Version                       3.x.x
Region                        United States (us)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123def456.ngrok-free.app -> http://localhost:8080

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

**IMPORTANT**: Copy the `Forwarding` HTTPS URL (e.g., `https://abc123def456.ngrok-free.app`)

---

## 🎯 Step 4: Configure Razorpay Webhook

### 1. Go to Razorpay Dashboard
https://dashboard.razorpay.com/app/webhooks

### 2. Click "Add New Webhook"

### 3. Fill in Webhook Details:

**Webhook URL:**
```
https://YOUR-NGROK-URL.ngrok-free.app/api/webhooks/razorpay
```
Example:
```
https://abc123def456.ngrok-free.app/api/webhooks/razorpay
```

**Active Events** (Select these):
- ✅ `payment.captured` - Payment successfully captured
- ✅ `payment.failed` - Payment failed
- ✅ `payment.authorized` - Payment authorized (optional)

**Alert Email:** Your email address

### 4. Click "Create Webhook"

### 5. **COPY THE WEBHOOK SECRET**
After creating, Razorpay shows a **Webhook Secret** like:
```
whsec_ABC123XYZ456789...
```

**Save this secret!** You'll need it in the next step.

---

## 🔧 Step 5: Update application.properties

1. Open `/Users/macbook/Desktop/grocery delivery app/backend/src/main/resources/application.properties`

2. Update the webhook secret:
```properties
razorpay.webhook.secret=whsec_YOUR_ACTUAL_WEBHOOK_SECRET_HERE
```

3. **Restart your backend server** (Ctrl+C and restart with Maven)

---

## ✅ Step 6: Test Webhook

### Test from Razorpay Dashboard
1. Go to https://dashboard.razorpay.com/app/webhooks
2. Click on your webhook
3. Click "Send Test Webhook"
4. Select event: `payment.captured`
5. Click "Send"

### Check Backend Logs
You should see:
```
INFO  WebhookController : === Razorpay Webhook Received ===
INFO  WebhookController : ✓ Webhook signature verified successfully
INFO  WebhookController : Event: payment.captured
INFO  WebhookController : 🎉 Payment CAPTURED
```

---

## 🧪 Step 7: Test Real Payment Flow

### 1. Make a Test Purchase
1. Open http://localhost:5173
2. Login: customer@test.com / customer123
3. Add products to cart
4. Checkout → Fill address → Select "Pay Online with Razorpay"
5. Use test payment:
   - **UPI**: `success@razorpay`
   - **Card**: `4111 1111 1111 1111`, exp: `12/25`, CVV: `123`

### 2. Watch Webhook in Action

**ngrok Web Interface** (http://127.0.0.1:4040):
- Shows all HTTP requests
- See webhook payloads
- Inspect request/response

**Backend Logs:**
```
INFO  PaymentService : Creating payment intent for order: 123
INFO  PaymentService : Razorpay order created successfully
INFO  WebhookController : === Razorpay Webhook Received ===
INFO  WebhookController : Event: payment.captured
INFO  PaymentService : ✓ Webhook: Order 123 marked as PAID
```

---

## 📊 Webhook Events Handled

| Event | Description | Action |
|-------|-------------|--------|
| `payment.captured` | Payment successfully captured | Mark order as PAID |
| `payment.failed` | Payment attempt failed | Mark order as FAILED |
| `payment.authorized` | Payment authorized (not captured yet) | Log for tracking |

---

## 🔍 Debugging Webhooks

### Check Webhook Health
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

### View ngrok Request Inspector
Open: http://127.0.0.1:4040

Shows:
- All incoming webhook requests
- Request headers and body
- Response status codes
- Timing information

### Check Razorpay Webhook Logs
Dashboard → Webhooks → Your Webhook → Logs

Shows:
- Delivery status (success/failed)
- Response codes
- Retry attempts

---

## 🐛 Common Issues

### 1. **Webhook signature verification fails**
**Cause:** Wrong webhook secret in application.properties

**Fix:**
1. Go to Razorpay Dashboard → Webhooks
2. Copy the exact webhook secret
3. Update application.properties
4. Restart backend

### 2. **Webhook shows 404 Not Found**
**Cause:** Wrong ngrok URL or endpoint path

**Fix:**
- Verify URL: `https://YOUR-NGROK-URL.ngrok-free.app/api/webhooks/razorpay`
- Check backend is running
- Check ngrok tunnel is active

### 3. **Webhook shows 401 Unauthorized**
**Cause:** Security config not updated

**Fix:** Already handled - webhooks bypass authentication

### 4. **ngrok session expires**
**Cause:** Free ngrok URLs expire after restart

**Fix:**
1. Restart ngrok: `ngrok http 8080`
2. Get new URL
3. Update Razorpay webhook URL
4. No need to change code

### 5. **Payment succeeds but webhook not received**
**Cause:** ngrok tunnel down or backend not running

**Fix:**
- Check ngrok is running
- Check backend is running
- Verify webhook URL in Razorpay dashboard

---

## 🔐 Security Notes

1. **Signature Verification**: Always verify webhook signatures (already implemented)
2. **HTTPS Only**: ngrok provides HTTPS automatically
3. **Webhook Secret**: Keep secret safe, never commit to git
4. **Idempotency**: Webhook handler checks for duplicate events

---

## 📝 Production Deployment

When deploying to production:

1. **Remove ngrok**: Use your actual domain
2. **Update Webhook URL**: 
   ```
   https://yourdomain.com/api/webhooks/razorpay
   ```
3. **Use Production Keys**: Replace test keys with live keys
4. **SSL Certificate**: Ensure HTTPS is enabled
5. **Monitor Webhooks**: Set up logging and monitoring

---

## 🎯 Quick Reference Commands

```bash
# Start ngrok
ngrok http 8080

# Check backend health
curl http://localhost:8080/api/health

# Check webhook endpoint health
curl http://localhost:8080/api/webhooks/razorpay/health

# View ngrok inspector
open http://127.0.0.1:4040
```

---

## ✅ Success Checklist

- [ ] ngrok installed and configured
- [ ] ngrok tunnel running (https://xxx.ngrok-free.app)
- [ ] Backend running on port 8080
- [ ] Webhook created in Razorpay dashboard
- [ ] Webhook secret added to application.properties
- [ ] Backend restarted after adding secret
- [ ] Test webhook sent from Razorpay dashboard
- [ ] Webhook signature verified successfully
- [ ] Real payment test completed
- [ ] Order marked as PAID after webhook

---

## 🚀 You're Ready!

Your webhook setup is complete. Razorpay will now notify your backend when:
- ✅ Payment is captured successfully
- ❌ Payment fails
- ⏳ Payment is authorized

The backend will automatically update order statuses based on these events!

---

## 📞 Need Help?

**ngrok Issues:** https://ngrok.com/docs
**Razorpay Webhooks:** https://razorpay.com/docs/webhooks/
**Test Webhook:** Razorpay Dashboard → Webhooks → Send Test Webhook
