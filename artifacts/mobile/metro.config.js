const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Exclude api-server from Metro file watching to prevent jimp temp-file crashes
const apiServerDir = path.resolve(__dirname, "../../artifacts/api-server");
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const blockRE = new RegExp(escapeRegex(apiServerDir));

if (!config.resolver) config.resolver = {};
const existing = config.resolver.blockList;
if (!existing) {
  config.resolver.blockList = blockRE;
} else if (Array.isArray(existing)) {
  config.resolver.blockList = [...existing, blockRE];
} else {
  config.resolver.blockList = [existing, blockRE];
}

module.exports = config;
