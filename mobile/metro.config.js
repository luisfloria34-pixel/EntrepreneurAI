const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('voice'); // spoken lessons, see video-src/build.py
module.exports = config;
