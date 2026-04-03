#!/bin/bash

# 🚀 QuickSphere Provider App - APK Build Script
# This script automates the EAS build process

set -e

echo "🎯 QuickSphere Provider App - EAS Build"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if in correct directory
if [ ! -f "app.json" ]; then
    echo "❌ Error: Must run from provider-app directory"
    exit 1
fi

# Check EAS CLI
if ! command -v eas &> /dev/null; then
    echo "❌ EAS CLI not found. Installing..."
    npm install -g eas-cli
fi

# Check login status
echo -e "${BLUE}📋 Checking EAS login status...${NC}"
if ! eas whoami &> /dev/null; then
    echo -e "${YELLOW}⚠️  Not logged in. Please login:${NC}"
    eas login
fi

echo ""
echo -e "${GREEN}✅ Logged in as: $(eas whoami | head -1)${NC}"
echo ""

# Build menu
echo "Select build type:"
echo "1) Preview Build (APK for testing)"
echo "2) Production Build (APK for release)"
echo ""
read -p "Enter choice (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo -e "${BLUE}🔨 Starting PREVIEW build...${NC}"
        echo ""
        eas build --platform android --profile preview
        ;;
    2)
        echo ""
        echo -e "${BLUE}🔨 Starting PRODUCTION build...${NC}"
        echo ""
        eas build --platform android --profile production
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}✅ Build submitted successfully!${NC}"
echo ""
echo "📱 Next steps:"
echo "1. Wait 10-20 minutes for build to complete"
echo "2. Download APK from the link provided"
echo "3. Install on Android device"
echo ""
echo "💡 Check build status: eas build:list"
echo ""
