#!/bin/bash

echo "🛡️  Setting up FULL PROJECT PROTECTION..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: package.json not found. Run this from the project root."
  exit 1
fi

# Make scripts executable
chmod +x scripts/setup-frontend-protection.sh
chmod +x scripts/setup-backend-protection.sh

# Run frontend protection
echo "📦 Setting up Frontend Protection..."
./scripts/setup-frontend-protection.sh

echo ""
echo "📦 Setting up Backend Protection..."
./scripts/setup-backend-protection.sh

echo ""
echo "===================================="
echo "📋 DATABASE PROTECTION SQL"
echo "===================================="
echo ""
echo "Run this SQL in your Supabase SQL Editor:"
echo ""
cat scripts/setup-db-protection.sql
echo ""
echo "===================================="
echo ""

echo "✅ Protection setup complete!"
echo ""
echo "📝 Next steps:"
echo "  1. Review and run the SQL in Supabase Dashboard"
echo "  2. Run: npm run lint (frontend)"
echo "  3. Run: cd backend && npm run lint (backend)"
echo "  4. Run: npm run format (to format code)"
echo "  5. Commit the new config files to git"
echo ""
echo "🛡️  Your project is now protected!"

