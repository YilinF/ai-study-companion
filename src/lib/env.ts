// Every setting is read here, so a hosted deployment only has to supply environment variables.
// Next.js loads .env itself; the worker and scripts need it loaded by hand.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file: rely on the real environment.
}

export const env = {
  get databaseUrl() {
    return process.env.DATABASE_URL || "postgres://study:study@127.0.0.1:5433/study";
  },
  get hasApiKey() {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  },
  get spendingCapUsd() {
    const value = Number(process.env.SPENDING_CAP_USD || 2);
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error("SPENDING_CAP_USD must be a positive number");
    }
    return value;
  },
};
