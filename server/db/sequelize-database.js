import config from '../config/database.js';

const dbconfig = {
  ...config
};


// eslint-disable-next-line no-process-env
if (process.env.NODE_ENV === 'test') {
  dbconfig.dialectOptions.sotrage = ':memory:';
}
export default dbconfig;