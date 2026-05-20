const { QueryTypes } = require('sequelize');
const sequelize = require('./database');

const iniciarBancoAlimentosPool = async (_db) => sequelize;

const buildResponse = (res, OK, msgVacio, msgError) => {
  const count = res.rowCount == null ? 0 : res.rowCount;
  const message = res.rowCount > 0 ? OK : msgVacio;
  const data = res.rows ?? [];
  return { count, message, data };
};

function handleDatabaseError(error, msgError = null) {
  console.error('handleDatabaseError:', error);
  const errno = error?.errno || error?.original?.errno;
  const code  = error?.code  || error?.original?.code  || 'ERROR_BD';
  const sqlMessage = error?.sqlMessage || error?.original?.sqlMessage || '';

  const response = {
    success: false,
    code,
    constraint: null,
    mensaje: msgError || 'Error en base de datos.',
    detalle: sqlMessage || null,
    columna: null,
    rutina: null
  };

  if (errno === 1062 || code === 'ER_DUP_ENTRY') {
    const match = sqlMessage.match(/Duplicate entry '(.+?)' for key '(.+?)'/);
    const keyName = match?.[2] || '';
    const constraintMessages = {
      'tb_equipo_externo.tb_equipo_externo_stridentificador_key': 'El equipo ya está registrado. El identificador ya existe.',
      'tb_equipo_interno.tb_equipo_interno_strserie_key': 'Ya existe un equipo con la misma serie.',
      'tb_persona.tb_persona_numdocumento_key': 'Ya existe un registro con ese número de documento.'
    };
    response.mensaje = constraintMessages[keyName] ||
      (match ? `Ya existe un registro con el valor '${match[1]}' en el campo '${keyName}'.` : 'Ya existe un registro duplicado.');
    return response;
  }

  if (errno === 1452 || code === 'ER_NO_REFERENCED_ROW_2') {
    response.mensaje = 'No se puede guardar o actualizar porque existe una referencia inválida o relacionada.';
    return response;
  }

  if (errno === 1048 || code === 'ER_BAD_NULL_ERROR') {
    const colMatch = sqlMessage.match(/Column '(.+?)' cannot be null/);
    const col = colMatch?.[1];
    response.mensaje = col ? `El campo '${col}' es obligatorio.` : 'Faltan campos obligatorios para guardar el registro.';
    response.columna = col || null;
    return response;
  }

  if (errno === 1406 || code === 'ER_DATA_TOO_LONG') {
    response.mensaje = 'Uno de los valores ingresados excede la longitud permitida.';
    return response;
  }

  if (errno === 1146 || code === 'ER_NO_SUCH_TABLE') {
    response.mensaje = 'La tabla consultada no existe en la base de datos.';
    return response;
  }

  if (errno === 1054 || code === 'ER_BAD_FIELD_ERROR') {
    const colMatch = sqlMessage.match(/Unknown column '(.+?)'/);
    const col = colMatch?.[1];
    response.mensaje = col ? `La columna '${col}' no existe en la consulta.` : 'Una de las columnas consultadas no existe.';
    return response;
  }

  if (errno === 3819 || code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    response.mensaje = 'Uno de los valores no cumple las reglas permitidas del registro.';
    return response;
  }

  response.mensaje = msgError || error?.message || 'Ocurrió un error inesperado en la base de datos.';
  return response;
}

function stripReturning(sql) {
  return sql.replace(/\s+RETURNING\s+.*$/is, '').trim();
}

const execTransaccion = async (client, SQL, listaParametros = [], OK = '', msgVacio = '', msgError = null) => {
  try {
    const result = await client.query(SQL, listaParametros);
    const resp = buildResponse(result, OK, msgVacio, msgError);
    if (result.insertId) resp.insertId = result.insertId;
    return resp;
  } catch (error) {
    console.error('Error en transacción:', error);
    throw new Error(`${msgError ?? 'Error en transacción'}: ${error.message}`);
  }
};

const execCentralizada = async (SQL, OK = '', msgVacio = '', msgError = null) => {
  try {
    const trimmed = SQL.trim().toUpperCase();
    const isSelect = trimmed.startsWith('SELECT') || trimmed.startsWith('WITH');
    let rows, rowCount;

    if (isSelect) {
      rows = await sequelize.query(SQL, { type: QueryTypes.SELECT });
      rowCount = rows.length;
    } else {
      const [result] = await sequelize.query(SQL, { type: QueryTypes.RAW });
      rows = [];
      rowCount = result.affectedRows || 0;
    }
    return buildResponse({ rows, rowCount }, OK, msgVacio, msgError);
  } catch (err) {
    console.error('Error execCentralizada:', err);
    return handleDatabaseError(err, msgError);
  }
};

const execCentralizadaProcedimientos = async (SQL, listaParametros = [], OK = '', msgError = null, msgVacio = '') => {
  try {
    const trimmed = SQL.trim().toUpperCase();
    const isSelect = trimmed.startsWith('SELECT') || trimmed.startsWith('WITH');

    const returningMatch = SQL.match(/\s+RETURNING\s+(\w+|\*)/i);
    const returnField = returningMatch?.[1];
    const cleanSql = returningMatch ? stripReturning(SQL) : SQL;
    const bind = listaParametros && listaParametros.length > 0 ? listaParametros : undefined;

    let rows, rowCount;

    if (isSelect) {
      rows = await sequelize.query(cleanSql, { bind, type: QueryTypes.SELECT });
      rowCount = rows.length;
    } else {
      const [result] = await sequelize.query(cleanSql, { bind, type: QueryTypes.RAW });
      // Sequelize + MySQL + bind devuelve el insertId como número directamente, no como objeto
      const isInsert = cleanSql.trim().toUpperCase().startsWith('INSERT');
      const rawInsertId = typeof result === 'number' ? result : (result?.insertId ?? null);
      rowCount = typeof result === 'number' ? (isInsert ? 1 : result) : (result?.affectedRows || 0);
      rows = [];
      if (isInsert && returnField && returnField !== '*' && rawInsertId) {
        rows = [{ [returnField.toLowerCase()]: rawInsertId }];
        rowCount = 1;
      }
    }
    return buildResponse({ rows, rowCount }, OK, msgVacio, msgError);
  } catch (err) {
    console.error('Error execCentralizadaProcedimientos:', err);
    return handleDatabaseError(err, msgError);
  }
};

module.exports = { execCentralizada, execCentralizadaProcedimientos, execTransaccion, iniciarBancoAlimentosPool };
