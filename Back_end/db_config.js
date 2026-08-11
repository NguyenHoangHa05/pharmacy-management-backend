require('dotenv').config();

const dbType = process.env.DB_TYPE || (process.env.DATABASE_URL ? 'postgres' : 'mysql');

if (dbType === 'postgres') {
  const { Pool } = require('pg');
  const isProduction = process.env.NODE_ENV === 'production';
  const poolConfig = process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        client_encoding: 'UTF8',
        ssl: { rejectUnauthorized: false }
      }
    : {
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME || 'pharmacy_db',
        password: process.env.DB_PASS || '123456',
        port: parseInt(process.env.DB_PORT, 10) || 5432,
        client_encoding: 'UTF8',
        ssl: isProduction ? { rejectUnauthorized: false } : false
      };

  const pool = new Pool(poolConfig);

  pool.connect()
    .then(client => {
      console.log('✅ Connected to PostgreSQL database!');
      client.release();
    })
    .catch(err => {
      console.error('❌ PostgreSQL connection failed:', err.message);
    });

  module.exports = {
    query: (text, params) => pool.query(text, params),
    pool
  };
} else {
  // MySQL / XAMPP MariaDB Adapter Mode
  const mysql = require('mysql2/promise');

  const poolConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS !== undefined ? process.env.DB_PASS : '',
    database: process.env.DB_NAME || 'pharmacy_db',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    waitForConnections: true,
    connectionLimit: 15,
    queueLimit: 0,
    decimalNumbers: true
  };

  const pool = mysql.createPool(poolConfig);

  pool.getConnection()
    .then(conn => {
      console.log('✅ Connected to MySQL / XAMPP database (pharmacy_db)!');
      conn.release();
    })
    .catch(err => {
      console.error('❌ MySQL/XAMPP connection failed:', err.message);
      console.error('👉 Please make sure MySQL is started in XAMPP and "pharmacy_db" is created in phpMyAdmin.');
    });

  async function executeMysqlQuery(executor, sqlText, params = []) {
    let cleanSql = (sqlText || '').trim();

    // Remove RETURNING clause for MySQL compatibility
    cleanSql = cleanSql.replace(/\s+RETURNING\s+.+$/i, '').trim();

    // Remove public. schema prefix if present
    cleanSql = cleanSql.replace(/public\./gi, '');

    // Translate PostgreSQL EXTRACT / DATE / INTERVAL syntax to MySQL
    cleanSql = cleanSql.replace(/EXTRACT\s*\(\s*MONTH\s+FROM\s+CURRENT_DATE\s*\)/gi, 'MONTH(CURRENT_DATE())');
    cleanSql = cleanSql.replace(/EXTRACT\s*\(\s*YEAR\s+FROM\s+CURRENT_DATE\s*\)/gi, 'YEAR(CURRENT_DATE())');
    cleanSql = cleanSql.replace(/EXTRACT\s*\(\s*MONTH\s+FROM\s+([^)]+)\)/gi, 'MONTH($1)');
    cleanSql = cleanSql.replace(/EXTRACT\s*\(\s*YEAR\s+FROM\s+([^)]+)\)/gi, 'YEAR($1)');
    cleanSql = cleanSql.replace(/CURRENT_DATE\s*-\s*INTERVAL\s+'(\d+)\s+days?'/gi, 'NOW() - INTERVAL $1 DAY');
    cleanSql = cleanSql.replace(/CURRENT_DATE\s*-\s*INTERVAL\s+'(\d+)\s+months?'/gi, 'NOW() - INTERVAL $1 MONTH');

    // Remove quotes around numeric LIMIT / OFFSET in SQL text if present
    cleanSql = cleanSql.replace(/LIMIT\s+'(\d+)'/gi, 'LIMIT $1');
    cleanSql = cleanSql.replace(/OFFSET\s+'(\d+)'/gi, 'OFFSET $1');

    // Convert $1, $2, $3 -> ?
    cleanSql = cleanSql.replace(/\$(\d+)/g, '?');

    // Replace "ColumnOrTable" with `ColumnOrTable`
    cleanSql = cleanSql.replace(/"([a-zA-Z0-9_]+)"/g, '`$1`');

    // Convert params: cast numeric string parameters (like '20', '0') to actual numbers so mysql2 won't quote LIMIT/OFFSET
    const cleanParams = (params || []).map(p => {
      if (typeof p === 'string' && /^\d+$/.test(p) && (!p.startsWith('0') || p === '0')) {
        return parseInt(p, 10);
      }
      return p;
    });

    // Transaction handlers
    const upperSql = cleanSql.toUpperCase();
    if (upperSql === 'BEGIN' || upperSql === 'START TRANSACTION') {
      return { rows: [], rowCount: 0 };
    }
    if (upperSql === 'COMMIT' || upperSql === 'ROLLBACK') {
      return { rows: [], rowCount: 0 };
    }
    if (upperSql.startsWith('SAVEPOINT') || upperSql.startsWith('ROLLBACK TO SAVEPOINT') || upperSql.startsWith('RELEASE SAVEPOINT')) {
      return { rows: [], rowCount: 0 };
    }

    const [results] = await executor.query(cleanSql, cleanParams);

    let rows = [];
    let rowCount = 0;

    if (Array.isArray(results)) {
      rows = results;
      rowCount = results.length;
    } else if (results && typeof results === 'object') {
      rowCount = results.affectedRows || 0;
      if (results.insertId) {
        const tableMatch = cleanSql.match(/INSERT\s+INTO\s+[`"']?([a-zA-Z0-9_]+)[`"']?/i);
        if (tableMatch) {
          const tableName = tableMatch[1];
          try {
            const [insertedRows] = await executor.query(`SELECT * FROM \`${tableName}\` WHERE \`Id\` = ?`, [results.insertId]);
            if (insertedRows && insertedRows.length > 0) {
              rows = insertedRows;
            } else {
              rows = [{ Id: results.insertId }];
            }
          } catch (e) {
            rows = [{ Id: results.insertId }];
          }
        } else {
          rows = [{ Id: results.insertId }];
        }
      }
    }

    return { rows, rowCount };
  }

  const wrapper = {
    query: (text, params) => executeMysqlQuery(pool, text, params),
    pool: {
      connect: async () => {
        const conn = await pool.getConnection();
        return {
          query: (text, params) => executeMysqlQuery(conn, text, params),
          release: () => conn.release()
        };
      }
    }
  };

  module.exports = wrapper;
}