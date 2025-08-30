import dotenv from "dotenv";
dotenv.config();
 
let {
  PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_DIALECT,
  JWT_SECRET_KEY,
  DB_SSL,
  NODE_ENV,
  SMTP_USER,
  SMTP_PASSWORD,
} = process.env;
 
export const privateKey = {
  PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_DIALECT,
  JWT_SECRET_KEY,
  DB_SSL,
  NODE_ENV,
  SMTP_USER,
  SMTP_PASSWORD,
};
 