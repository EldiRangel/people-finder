const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Evita que Metro vigile toda la carpeta del usuario cuando existe otro
// package.json en un directorio superior.
config.watchFolders = [__dirname];

module.exports = config;
