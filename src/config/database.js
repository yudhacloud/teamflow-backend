// Membuat koneksi database

import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const databaseConfig = process.env.DATABASE_URL
   ? { connectionString: process.env.DATABASE_URL }
   : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
     };

if (!databaseConfig.connectionString) {
   const missingVariables = [
      "DB_HOST",
      "DB_PORT",
      "DB_NAME",
      "DB_USER",
      "DB_PASSWORD",
   ].filter((variable) => !process.env[variable]);

   if (missingVariables.length > 0) {
      throw new Error(
         `Missing database environment variables: ${missingVariables.join(", ")}`
      );
   }

   if (
      !Number.isInteger(databaseConfig.port) ||
      databaseConfig.port < 1 ||
      databaseConfig.port > 65535
   ) {
      throw new Error("DB_PORT must be a valid port number.");
   }
}

const pool = new Pool(databaseConfig);

export default pool;