import fs from "fs";
import path from "path";
import nextEnv from "@next/env";

const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
const mode = process.argv[2] || "production";
nextEnv.loadEnvConfig(process.cwd(), mode === "development");

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
const targetProvider =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")
    ? "postgresql"
    : "sqlite";

const current = fs.readFileSync(schemaPath, "utf8");
const updated = current.replace(
  /provider\s*=\s*"(sqlite|postgresql)"/,
  `provider = "${targetProvider}"`
);

if (current !== updated) {
  fs.writeFileSync(schemaPath, updated, "utf8");
  console.log(`Prepared prisma/schema.prisma for provider "${targetProvider}"`);
}
