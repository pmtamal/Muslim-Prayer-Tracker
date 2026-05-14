import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";

async function main() {
  const rl = createInterface({ input, output });
  const password = await rl.question("Password: ");
  rl.close();

  if (!password) {
    console.error("No password entered.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 12);
  const escaped = hash.replace(/\$/g, "\\$");
  console.log("\nAPP_PASSWORD_HASH=\"" + escaped + "\"");
  console.log("\nPaste the line above into .env.local (replace the existing APP_PASSWORD_HASH line).");
  console.log("Note: the $ chars are escaped (\\$) so Next.js's env loader doesn't treat them as variables.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
