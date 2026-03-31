#!/bin/bash

# QuickSphere - Get Local IP for Mobile Testing
# Run this script to find your laptop's IP address for mobile app testing

echo "🔍 Finding your local IP address..."
echo ""

if [[ "$OSTYPE" == "darwin"* ]]; then
  # macOS
  IP=$(ipconfig getifaddr en0 2>/dev/null)
  if [ -z "$IP" ]; then
    IP=$(ipconfig getifaddr en1 2>/dev/null)
  fi
  
  if [ -z "$IP" ]; then
    echo "❌ No active network connection found"
    echo "Make sure you're connected to WiFi"
    exit 1
  fi
  
  echo "✅ Your Mac's IP address: $IP"
  echo ""
  echo "📱 Update your client/src/api/api.js:"
  echo "   const PHYSICAL_DEVICE_URL = 'http://$IP:5001';"
  echo ""
  echo "🌐 Test in mobile browser:"
  echo "   http://$IP:5001/api/test"
  echo ""
  echo "⚠️  Make sure:"
  echo "   • Phone and laptop on same WiFi"
  echo "   • Backend server is running (npm run dev)"
  echo "   • Port 5001 is not blocked by firewall"
  
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
  # Linux
  IP=$(hostname -I | awk '{print $1}')
  
  if [ -z "$IP" ]; then
    echo "❌ No active network connection found"
    exit 1
  fi
  
  echo "✅ Your Linux IP address: $IP"
  echo ""
  echo "📱 Update your client/src/api/api.js:"
  echo "   const PHYSICAL_DEVICE_URL = 'http://$IP:5001';"
  echo ""
  echo "🌐 Test in mobile browser:"
  echo "   http://$IP:5001/api/test"
  
else
  echo "❌ Unsupported OS. Please run 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux) manually"
  exit 1
fi
