// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config')

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname)

// Transformer options for better performance
config.transformer = {
  ...config.transformer,
  // Enable inline requires for better caching and faster startup
  inlineRequires: true,
  // Optimize asset transforms
  assetPlugins: config.transformer?.assetPlugins || [],
}

// Resolver options
config.resolver = {
  ...config.resolver,
  // Ensure all standard extensions are included
  sourceExts: [...(config.resolver?.sourceExts || []), 'jsx', 'js', 'ts', 'tsx', 'json'],
}

// Cache configuration for faster rebuilds
config.cacheStores = [
  // Use file system cache
  ...(config.cacheStores || []),
]

// Server options for better performance
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return middleware
  },
}

module.exports = config

