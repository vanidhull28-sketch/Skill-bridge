import crypto from "node:crypto";
import fs from "node:fs";

const path = ".env.local";
if (fs.existsSync(path)) {
  console.log(".env.local already exists — left untouched");
  process.exit(0);
}

const secret = crypto.randomBytes(32).toString("hex");
const password = crypto.randomBytes(12).toString("base64url") + "Aa1!";
const contents = `# Local only. Git-ignored. Never commit or share this file.
SESSION_SECRET=${secret}
ADMIN_EMAIL=admin@skillbridge.studio
ADMIN_PASSWORD=${password}
`;
fs.writeFileSync(path, contents, { mode: 0o600 });
console.log("wrote .env.local (values not printed)");
