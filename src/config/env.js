const REQUIRED_ENV_VARS = ['MONGODB_URI', 'JWT_SECRET'];

/**
 * Validates that all required environment variables are set.
 * Called once at startup — fails fast before the server binds a port.
 */
export const validateEnv = () => {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Copy .env.example to .env and fill in the values.'
    );
  }
};
