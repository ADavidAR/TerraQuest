const { withAppBuildGradle } = require("expo/config-plugins");

// Ninja from Android SDK CMake 3.22 cannot stat object paths past MAX_PATH.
const windowsCmakeConfig = `if (System.getProperty("os.name").startsWith("Windows")) {
    android.defaultConfig.externalNativeBuild.cmake.arguments("-DCMAKE_OBJECT_PATH_MAX=245")
}`;

module.exports = function withWindowsCmakePaths(config) {
  return withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes(windowsCmakeConfig)) {
      mod.modResults.contents += "\n" + windowsCmakeConfig + "\n";
    }
    return mod;
  });
};
