#!/bin/bash

echo "📦 Installing Backend Protection Tools..."

cd backend || {
  echo "❌ Error: backend/ directory not found"
  exit 1
}

# ======================
# 1. Install ESLint
# ======================
echo "Installing ESLint..."
npm install --save-dev \
  eslint \
  eslint-plugin-node \
  eslint-plugin-import \
  eslint-config-prettier \
  eslint-plugin-prettier || {
    echo "❌ Failed to install ESLint packages"
    exit 1
  }

# ======================
# 2. Prettier
# ======================
echo "Installing Prettier..."
npm install --save-dev prettier || {
  echo "❌ Failed to install Prettier"
  exit 1
}

# ======================
# 3. Jest + Supertest
# ======================
echo "Installing Jest..."
npm install --save-dev jest supertest || {
  echo "❌ Failed to install Jest"
  exit 1
}

# ======================
# 4. Create ESLint config (ESLint v9 flat config)
# ======================
echo "Creating eslint.config.js..."
cat > eslint.config.js << 'EOF'
{
  "env": {
    "node": true,
    "es2021": true,
    "jest": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:node/recommended",
    "prettier"
  ],
  "parserOptions": {
    "ecmaVersion": 2021,
    "sourceType": "module"
  },
  "plugins": ["node", "import", "prettier"],
  "rules": {
    "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "no-undef": "error",
    "node/no-missing-import": "off",
    "node/no-missing-require": "off",
    "node/no-unpublished-require": "off",
    "prettier/prettier": "warn",
    "import/order": [
      "warn",
      {
        "groups": ["builtin", "external", "internal", "parent", "sibling", "index"],
        "newlines-between": "always",
        "alphabetize": {
          "order": "asc",
          "caseInsensitive": true
        }
      }
    ]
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
  "printWidth": 90,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "avoid"
}
EOF

# ======================
# 6. Prettier ignore
# ======================
echo "Creating .prettierignore..."
cat > .prettierignore << 'EOF'
node_modules
*.log
.env
.env.local
coverage
EOF

# ======================
# 7. ESLint ignore
# ======================
echo "Creating .eslintignore..."
cat > .eslintignore << 'EOF'
node_modules
*.log
.env
coverage
EOF

# ======================
# 8. Jest config
# ======================
echo "Creating jest.config.js..."
cat > jest.config.js << 'EOF'
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.js', '**/?(*.)+(spec|test).js'],
  collectCoverageFrom: [
    '**/*.js',
    '!**/node_modules/**',
    '!**/coverage/**',
    '!jest.config.js',
    '!server.js'
  ],
  coverageThreshold: {
    global: {
      branches: 0,
      functions: 0,
      lines: 0,
      statements: 0
    }
  }
};
EOF

# ======================
# 9. Update package.json scripts
# ======================
echo "Updating package.json scripts..."
node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.scripts = pkg.scripts || {};
pkg.scripts.lint = 'eslint . --max-warnings 0';
pkg.scripts['lint:fix'] = 'eslint . --fix';
pkg.scripts.format = 'prettier --write \"**/*.{js,json}\"';
pkg.scripts['format:check'] = 'prettier --check \"**/*.{js,json}\"';
pkg.scripts['test:watch'] = 'jest --watch';
pkg.scripts['test:coverage'] = 'jest --coverage';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
"

cd ..

echo "⚡ Backend protection installed!"
echo ""
echo "📝 Next steps:"
echo "  1. Run: cd backend && npm run lint"
echo "  2. Run: cd backend && npm run format"

