const rolRepository = require('../../repository/autenticacion/rolRepository');

exports.ListadoRolTodos = async () => await rolRepository.ListadoRolTodos();
exports.ListadoRolActivos = async () => await rolRepository.ListadoRolActivos();
exports.CrearRol = async (obj) => await rolRepository.InsertarRol(obj);
exports.ActualizarRol = async (obj) => await rolRepository.ActualizarRol(obj);
exports.ActualizarRolEstado = async (id, estado) => await rolRepository.ActualizarEstado(id, estado);
exports.ObtenerRolDadoId = async (id) => await rolRepository.ObtenerPorId(id);
exports.EliminarRegistroRol = async (id) => await rolRepository.EliminarRol(id);
