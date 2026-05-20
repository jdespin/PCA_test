const { execCentralizada } = require('../../config/execSQLCentralizada.helper');

module.exports.ListadoTipoEquipoActivo = async function () {
  try {
    return await execCentralizada('SELECT * FROM tb_tipo_equipo WHERE blestado = TRUE', 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};
