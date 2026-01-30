import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const server =
  process.env.DB_INSTANCE?.trim()
    ? `${process.env.DB_SERVER}\\${process.env.DB_INSTANCE}`
    : process.env.DB_SERVER;

export const poolPromise = new sql.ConnectionPool({
  server,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  options: {
    encrypt: String(process.env.DB_ENCRYPT).toLowerCase() === "true",
    trustServerCertificate: String(process.env.DB_TRUST_CERT).toLowerCase() === "true",
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
})
  .connect()
  .then((pool) => pool);

export { sql };
