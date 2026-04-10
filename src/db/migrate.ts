import fs from "fs";
import path from "path";
import { getDb, migrate } from "./schema";

const dataDir = path.join(__dirname, "../../data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = getDb();
migrate(db);
console.log("Migration complete.");
db.close();
