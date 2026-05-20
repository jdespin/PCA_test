const turnoRepository = require('../../repository/admin/turnoRepository');

exports.ListadoTurnoTodos = async () => {
  return await turnoRepository.ListadoTurnoTodos();
};

exports.CrearTurno = async (objTurno) => {
  return await turnoRepository.CrearTurno(objTurno);
};

exports.ActualizarTurno = async (objTurno) => {
  return await turnoRepository.ActualizarTurno(objTurno);
};

exports.ActualizarTurnoEstado = async (idTurno, blEstado) => {
  return await turnoRepository.ActualizarTurnoEstado(idTurno, blEstado);
};
