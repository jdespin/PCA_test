const mysql2 = require('mysql2/promise');
require('dotenv').config();

const TEST_DB = process.env.DB_NAME_TEST || 'db_pca_electrico_test';

module.exports = async function () {
  const conn = await mysql2.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  try {
    await conn.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``);
    console.log(`\n[jest.global.teardown] BD "${TEST_DB}" eliminada.\n`);
  } finally {
    await conn.end();
  }
};
