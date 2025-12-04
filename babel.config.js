module.exports = function (api) {
  api.cache(true)
  
  const plugins = [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
  ]
  
  // Only add Reanimated plugin if it exists and we're not in config-only mode
  // This prevents errors during EAS config reading
  try {
    const reanimatedPlugin = require.resolve('react-native-reanimated/plugin')
    plugins.push(reanimatedPlugin)
  } catch (error) {
    // Plugin not found or error loading - skip it
    // This is OK for config reading, but will need it for actual builds
    if (process.env.NODE_ENV !== 'test') {
      console.warn('⚠️ Reanimated plugin not loaded:', error.message)
    }
  }
  
  return {
    presets: ['babel-preset-expo'],
    plugins,
  }
}

