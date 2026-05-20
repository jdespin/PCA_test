const { execCentralizada } = require('../../config/execSQLCentralizada.helper');

module.exports.ListadoTipoPruebaActivos = async function () {
  try {
    return await execCentralizada('SELECT * FROM tb_tipo_prueba WHERE blestado = TRUE', 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};
