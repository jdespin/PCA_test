const { QueryTypes } = require('sequelize');
const sequelize = require('../config/database');

const iniciarTransaccion = async () => {
  const t = await sequelize.transaction();
  return {
    _t: t,
    async query(sql, params = []) {
      const trimmed = sql.trim().toUpperCase();
      const isSelect = trimmed.startsWith('SELECT') || trimmed.startsWith('WITH');

      const returningMatch = sql.match(/\s+RETURNING\s+(\w+|\*)/i);
      const returnField = returningMatch?.[1];
      const cleanSql = returningMatch ? sql.replace(/\s+RETURNING\s+.*$/is, '').trim() : sql;
      const bind = params && params.length > 0 ? params : undefined;

      if (isSelect) {
        const rows = await sequelize.query(sql, { bind, type: QueryTypes.SELECT, transaction: t });
        return { rows, rowCount: rows.length };
      } else {
        const [result] = await sequelize.query(cleanSql, { bind, type: QueryTypes.RAW, transaction: t });
        const isInsert = cleanSql.trim().toUpperCase().startsWith('INSERT');
        // Sequelize + MySQL + bind devuelve el insertId como número directamente, no como objeto
        const rawInsertId = typeof result === 'number' ? result : (result?.insertId ?? null);
        const affectedRows = typeof result === 'number' ? (isInsert ? 1 : result) : (result?.affectedRows || 0);
        if (isInsert && returnField && returnField !== '*' && rawInsertId) {
          return { rows: [{ [returnField.toLowerCase()]: rawInsertId }], rowCount: 1, insertId: rawInsertId };
        }
        return { rows: [], rowCount: affectedRows, insertId: isInsert ? rawInsertId : null };
      }
    }
  };
};

const commitTransaccion = async (client) => {
  if (!client) return;
  await client._t.commit();
};

const rollbackTransaccion = async (client) => {
  if (!client) return;
  try { await client._t.rollback(); } catch (_) {}
};

module.exports = { iniciarTransaccion, commitTransaccion, rollbackTransaccion };
