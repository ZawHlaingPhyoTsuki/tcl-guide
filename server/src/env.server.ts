import "dotenv/config";

function required(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const ENV = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  BETTER_AUTH_SECRET: required("BETTER_AUTH_SECRET"),
  BETTER_AUTH_URL: required("BETTER_AUTH_URL"),
  CORS_ORIGIN: required("CORS_ORIGIN"),
  ADMIN_EMAIL: required("ADMIN_EMAIL"),
  DATABASE_URL: required("DATABASE_URL"),
  AWS_ENDPOINT_URL_S3: required("AWS_ENDPOINT_URL_S3"),
  AWS_REGION: required("AWS_REGION"),
  AWS_ACCESS_KEY_ID: required("AWS_ACCESS_KEY_ID"),
  AWS_SECRET_ACCESS_KEY: required("AWS_SECRET_ACCESS_KEY"),
  NEON_BUCKET_NAME: process.env.NEON_BUCKET_NAME ?? "tcl-guide-images",
};
