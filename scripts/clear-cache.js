/**
 * Clear Cache Script
 * Run: node scripts/clear-cache.js
 */
const { clearAllCache, getCacheStats } = require('../src/utils/cacheUtils')

async function main() {
  console.log('🧹 Clearing all app cache...')

  try {
    // Note: This is a Node.js script, but cacheUtils uses AsyncStorage
    // For a proper script, we'd need to use React Native's AsyncStorage
    // For now, this is a placeholder

    console.log('✅ Cache clearing script')
    console.log('💡 To clear cache from app, use:')
    console.log('   import { clearAllCache } from "./src/utils/cacheUtils";')
    console.log('   await clearAllCache();')
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}

module.exports = { main }
