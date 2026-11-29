#!/bin/bash

echo "🔐 ngrok Authentication Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "To use ngrok, you need to:"
echo "1. Sign up at: https://dashboard.ngrok.com/signup (FREE)"
echo "2. Get your authtoken from: https://dashboard.ngrok.com/get-started/your-authtoken"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
read -p "Enter your ngrok authtoken: " authtoken
echo ""

if [ -z "$authtoken" ]; then
    echo "❌ No authtoken provided. Exiting."
    exit 1
fi

echo "Configuring ngrok with your authtoken..."
./ngrok config add-authtoken "$authtoken"

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ ngrok configured successfully!"
    echo ""
    echo "Next steps:"
    echo "1. Run: ./start-ngrok.sh"
    echo "2. Copy the HTTPS URL shown"
    echo "3. Configure Razorpay webhook with that URL"
    echo ""
else
    echo "❌ Failed to configure ngrok"
    exit 1
fi
