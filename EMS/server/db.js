import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

// A small shared connection pool. All queries use placeholders (?).
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'campus_events',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});

export default pool;
