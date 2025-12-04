/**
 * Script to downgrade react-native-reanimated to v3.x for Expo Go compatibility
 * 
 * Usage: node scripts/downgrade-reanimated-for-expogo.js
 * 
 * This will install react-native-reanimated@~3.15.0 which is more compatible
 * with Expo Go's pre-built native modules.
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🔄 Downgrading react-native-reanimated for Expo Go compatibility...\n')

try {
  // Read package.json
  const packageJsonPath = path.join(__dirname, '..', 'package.json')
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'))

  // Check current version
  const currentVersion = packageJson.dependencies['react-native-reanimated']
  console.log(`📦 Current version: ${currentVersion}`)

  if (currentVersion?.startsWith('3.')) {
    console.log('✅ Already on v3.x, no need to downgrade!')
    process.exit(0)
  }

  // Install v3.15.0
  console.log('📥 Installing react-native-reanimated@~3.15.0...')
  execSync('npm install react-native-reanimated@~3.15.0', {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..'),
  })

  console.log('\n✅ Downgrade complete!')
  console.log('⚠️  Note: Some newer animation features may not be available.')
  console.log('💡 To restore v4.x, run: npm install react-native-reanimated@^4.2.0')
  console.log('\n🔄 Restart your Expo server: npm start -- --clear')
} catch (error) {
  console.error('❌ Error during downgrade:', error.message)
  process.exit(1)
}

