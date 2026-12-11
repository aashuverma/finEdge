const fs = require("fs/promises");
const os = require("os");
const path = require("path");

function setupTestEnvironment() {
  let tempFolder;
  let previousDataDir;

  beforeEach(async () => {
    previousDataDir = process.env.DATA_DIR;

    tempFolder = await fs.mkdtemp(
      path.join(os.tmpdir(), "finedge-test-")
    );

    process.env.DATA_DIR = tempFolder;

    const { clearCache } = require("../../utils/cache");
    clearCache();
  });

  afterEach(async () => {
    const { clearCache } = require("../../utils/cache");
    clearCache();

    try {
      if (tempFolder) {
        await fs.rm(tempFolder, {
          recursive: true,
          force: true
        });
      }
    } finally {
      if (previousDataDir === undefined) {
        delete process.env.DATA_DIR;
      } else {
        process.env.DATA_DIR = previousDataDir;
      }
    }
  });
}

module.exports = { setupTestEnvironment };