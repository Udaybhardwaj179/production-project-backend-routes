import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import indexRouter from './routes/index.js';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { renderFile } from 'ejs';
import cors from 'cors';
import { execSync } from 'child_process';

var app = express();
app.use(logger('dev'));
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser());
app.use(cors());
app.engine('html', renderFile);
app.set('view engine', 'html');
// Run the reminder cron job when the app starts
// reminderUpcomingJobs(); // This ensures that the cron job is executed when the app is initialized


if (process.env.NODE_ENV === 'development') {
    try {
      execSync('npx sequelize-cli db:migrate', { stdio: 'inherit' });
      console.log('Migrations applied successfully');
    } catch (error) {
      console.error('Error applying migrations:', error);
      process.exit(1);
    }
  }
const __dirname = dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/', indexRouter);


export default app;
