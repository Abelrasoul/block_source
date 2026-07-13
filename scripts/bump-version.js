const fs = require("fs");
const path = require("path");

const versionPath = path.join(__dirname, "../version.json");
const appConfigPath = path.join(__dirname, "../app.config.ts");

const versionData = JSON.parse(fs.readFileSync(versionPath, "utf8"));
versionData.androidVersionCode += 1;

// save version.json
fs.writeFileSync(versionPath, JSON.stringify(versionData, null, 2));

// inject into app.config.ts
let appConfig = fs.readFileSync(appConfigPath, "utf8");

appConfig = appConfig.replace(
  /android:\s*{([\s\S]*?)}/,
  (match) => {
    if (match.includes("versionCode")) {
      return match.replace(
        /versionCode:\s*\d+/,
        `versionCode: ${versionData.androidVersionCode}`
      );
    }
    return match.replace(
      /android:\s*{/,
      `android: {\n      versionCode: ${versionData.androidVersionCode},`
    );
  }
);

fs.writeFileSync(appConfigPath, appConfig);

console.log(`✅ Android versionCode bumped to ${versionData.androidVersionCode}`);
