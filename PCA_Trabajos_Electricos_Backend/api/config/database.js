require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: (sql) => console.log('***********************************\n' + sql),
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    define: { timestamps: false },
    dialectOptions: { timezone: '-05:00' },
    timezone: '-05:00'
  }
);

module.exports = sequelize;
