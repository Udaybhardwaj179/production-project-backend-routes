import { Sequelize,Op } from 'sequelize';
import config from '../config/database.js';
const options = {
  dialect: config.dialect,
  host: config.host,
  logging: config.logging,
  pool: {
    idle: 10000,
    max: 5,
    min: 0,
  },
  port: config.port,
  ssl: config.ssl,
};

// eslint-disable-next-line no-process-env
if (process.env.NODE_ENV === 'test') {
  options.dialectOptions.sotrage = ':memory:';
}

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  options,
);
export default sequelize;
