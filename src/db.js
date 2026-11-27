const fs = require("fs/promises");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");
const filePath = path.join(dataDir, "db.json");
const db = {
  data: { users: [], projects: [], comments: [] },
  async read() {
    await fs.mkdir(dataDir, { recursive: true });
    try {
      const raw = await fs.readFile(filePath, "utf8");
      this.data = JSON.parse(raw);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      this.data = { users: [], projects: [], comments: [] };
    }
  },
  async write() {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(this.data, null, 2), "utf8");
  }
};
async function initDb() {
  await db.read();
  await db.write();
}
module.exports = { db, initDb };