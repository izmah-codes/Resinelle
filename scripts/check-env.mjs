import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), false);

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is required and must be a PostgreSQL connection URL.");
  process.exit(1);
}

if (
  !databaseUrl.startsWith("postgres://") &&
  !databaseUrl.startsWith("postgresql://")
) {
  console.error("DATABASE_URL must start with postgres:// or postgresql://.");
  process.exit(1);
}
