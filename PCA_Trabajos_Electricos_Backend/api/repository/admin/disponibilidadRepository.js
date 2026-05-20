const { execCentralizada } = require('../../config/execSQLCentralizada.helper');

exports.ListadoDisponibilidadActivos = async function () {
  try {
    return await execCentralizada('SELECT * FROM tb_disponibilidad WHERE blestado = TRUE', 'OK', 'OK');
  } catch (error) {
    return { data: 'Error: ' + error };
  }
};
