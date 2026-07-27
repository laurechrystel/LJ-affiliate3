const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

const workspaceRoot = path.resolve(__dirname, "../..");
const projectRoot = __dirname;

config.watchFolders = [workspaceRoot];

config.resolver.blockList = [
  /node_modules\/.*\/node_modules\/react-native\/.*/,
  /\.pnpm\/vite@.*\/node_modules\/vite_tmp.*/,
  /\.pnpm\/.*_tmp.*/,
  /\/\.local\/.*/,
  /\/\.agents\/.*/,
];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

module.exports = config;
