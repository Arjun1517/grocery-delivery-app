#!/bin/bash

# Start ngrok tunnel for Razorpay webhooks
# This exposes your local backend (port 8080) to the internet

echo "🚀 Starting ngrok tunnel for Razorpay webhooks..."
echo ""
echo "Backend should be running on http://localhost:8080"
echo "This will create a public HTTPS URL for webhooks"
echo ""
echo "⚠️  IMPORTANT: Copy the HTTPS URL shown below!"
echo "You'll need it to configure Razorpay webhooks"
echo ""
echo "Webhook endpoint: /api/webhooks/razorpay"
echo ""
echo "Press Ctrl+C to stop ngrok"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Start ngrok
./ngrok http 8080
