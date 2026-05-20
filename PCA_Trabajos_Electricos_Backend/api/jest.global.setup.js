const mysql2 = require('mysql2/promise');
const fs     = require('fs');
const path   = require('path');
require('dotenv').config();

const TEST_DB = process.env.DB_NAME_TEST || 'db_pca_electrico_test';

module.exports = async function () {
  const conn = await mysql2.createConnection({
    host:               process.env.DB_HOST     || 'localhost',
    port:               parseInt(process.env.DB_PORT) || 3306,
    user:               process.env.DB_USER     || 'root',
    password:           process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    // Recrear la BD de tests en blanco
    await conn.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``);
    await conn.query(`CREATE DATABASE \`${TEST_DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.query(`USE \`${TEST_DB}\``);

    // Ejecutar el schema completo (tablas + seed data)
    const schemaPath = path.join(__dirname, '..', 'mysql_schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await conn.query(schema);

    console.log(`\n[jest.global.setup] BD "${TEST_DB}" creada con schema y datos de prueba.\n`);
  } finally {
    await conn.end();
  }
};
