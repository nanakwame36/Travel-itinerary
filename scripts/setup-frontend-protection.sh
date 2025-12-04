#!/bin/bash

echo "📦 Installing Frontend Protection Tools..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: package.json not found. Run this from the project root."
  exit 1
fi

# ======================
# 1. Install ESLint + RN + RN Web Rules
# ======================
echo "Installing ESLint and React Native plugins..."
npm install --save-dev \
  eslint \
  eslint-plugin-react \
  eslint-plugin-react-native \
  eslint-plugin-react-hooks \
  eslint-plugin-unused-imports \
  eslint-plugin-import \
  eslint-plugin-react-native-web \
  @typescript-eslint/parser \
  @typescript-eslint/eslint-plugin || {
    echo "❌ Failed to install ESLint packages"
    exit 1
  }

# ======================
# 2. Prettier (formatting + indentation protector)
# ======================
echo "Installing Prettier..."
npm install --save-dev prettier eslint-config-prettier eslint-plugin-prettier || {
  echo "❌ Failed to install Prettier"
  exit 1
}

# ======================
# 3. Jest (already installed, but ensure it's configured)
# ======================
echo "Jest is already configured in package.json"

# ======================
# 4. Create ESLint config (ESLint v9 flat config)
# ======================
echo "Creating eslint.config.js..."
cat > eslint.config.js << 'EOF'
{
  "env": {
    "browser": true,
    "es2021": true,
    "react-native/react-native": true,
    "node": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-native/all",
    "plugin:react-hooks/recommended",
    "prettier"
  ],
  "parserOptions": {
    "ecmaFeatures": {
      "jsx": true
    },
    "ecmaVersion": 2021,
    "sourceType": "module"
  },
  "plugins": [
    "react",
    "react-native",
    "react-hooks",
    "unused-imports",
    "import",
    "react-native-web"
  ],
  "rules": {
    "unused-imports/no-unused-imports": "error",
    "react-native/no-inline-styles": "warn",
    "react-native/no-unused-styles": "error",
    "react-native/no-raw-text": "off",
    "react-native/no-single-element-style-arrays": "warn",
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off",
    "no-unused-vars": "off",
    "unused-imports/no-unused-vars": [
      "warn",
      {
        "vars": "all",
        "varsIgnorePattern": "^_",
        "args": "after-used",
        "argsIgnorePattern": "^_"
      }
    ],
    "import/order": [
      "warn",
      {
        "groups": [
          "builtin",
          "external",
          "internal",
          "parent",
          "sibling",
          "index"
        ],
        "newlines-between": "always",
        "alphabetize": {
          "order": "asc",
          "caseInsensitive": true
        }
      }
    ]
  },
  "settings": {
    "react": {
      "version": "detect"
    }
  }
}
EOF

# ======================
# 5. Prettier config
# ======================
echo "Creating .prettierrc..."
cat > .prettierrc << 'EOF'
{
  "singleQuote": true,
  "semi": false,
  "trailingComma": "es5",
  "jsxSingleQuote": false,
  "printWidth": 90,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "avoid",
  "bracketSpacing": true,
  "endOfLine": "lf"
}
EOF

# ======================
# 6. Prettier ignore
# ======================
echo "Creating .prettierignore..."
cat > .prettierignore << 'EOF'
node_modules
.expo
.expo-shared
dist
build
coverage
*.log
.env
.env.local
EOF

# ======================
# 7. ESLint ignore
# ======================
echo "Creating .eslintignore..."
cat > .eslintignore << 'EOF'
node_modules
.expo
.expo-shared
dist
build
coverage
*.log
.env
babel.config.js
metro.config.js
EOF

# ======================
# 8. Update package.json scripts (preserve existing)
# ======================
echo "Updating package.json scripts..."
node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.scripts = pkg.scripts || {};
pkg.scripts.lint = 'eslint . --ext .js,.jsx,.ts,.tsx --max-warnings 0';
pkg.scripts['lint:fix'] = 'eslint . --ext .js,.jsx,.ts,.tsx --fix';
pkg.scripts.format = 'prettier --write \"**/*.{js,jsx,ts,tsx,json,css,md}\"';
pkg.scripts['format:check'] = 'prettier --check \"**/*.{js,jsx,ts,tsx,json,css,md}\"';
pkg.scripts['test:watch'] = 'jest --watch';
pkg.scripts['test:coverage'] = 'jest --coverage';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
"

echo "✅ Frontend protection installed!"
echo ""
echo "📝 Next steps:"
echo "  1. Run: npm run lint"
echo "  2. Run: npm run format"
echo "  3. Fix any issues found"

