import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error('Usage: npm run admin:hash -- "YourStrongPassword" (min 8 chars)');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
console.log("\nAdd this to your .env.local or production environment variables:\n");
console.log(`ADMIN_PASSWORD_HASH="${hash}"\n`);
