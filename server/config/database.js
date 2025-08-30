/* eslint-disable no-process-env, no-console */
/**
* Database configuration.
*
* @since 1.0.0
*/
import dotenv from "dotenv";
dotenv.config();
const config= {
    database: process.env.DB_NAME,
    dialect: process.env.DB_DIALECT || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    logging: process.env.DB_LOG_SQL === 'true' ? console.log : false,
    migrationStorageTableName: 'migrations',
    modelName: 'Migration',
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT, 10),
    username: process.env.DB_USER,
};
export default config;
