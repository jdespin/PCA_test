const ordenService = require('../../services/orden/ordenService');

exports.CrearOrden = async (req, res) => {
  try {
    const objOrden = req.body.objOrden;
    if (!objOrden) {
      return res.status(400).json({ success: false, mensaje: 'Datos de orden requeridos' });
    }
    const resultado = await ordenService.CrearOrdenTrabajo(objOrden);
    if (resultado.success) {
      return res.status(201).json(resultado);
    }
    return res.status(400).json(resultado);
  } catch (err) {
    console.error('Error en /CrearOrden:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.ListarOrdenes = async (req, res) => {
  try {
    const estado = req.params.estado || null;
    const resultado = await ordenService.ObtenerOrdenes(estado);
    return res.status(200).json(resultado);
  } catch (err) {
    console.error('Error en ListarOrdenes:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.DetalleOrden = async (req, res) => {
  try {
    const resultado = await ordenService.DetalleOrden(Number(req.params.idorden));
    return res.status(200).json(resultado);
  } catch (err) {
    console.error('Error en /DetalleOrden:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.CambiarEstado = async (req, res) => {
  try {
    const { nuevoEstado, calificacion, observacion } = req.body;
    if (!nuevoEstado) return res.status(400).json({ success: false, mensaje: 'Estado requerido' });
    const resultado = await ordenService.CambiarEstadoOrden(Number(req.params.idorden), nuevoEstado, calificacion ?? null, observacion ?? null);
    return res.status(200).json(resultado);
  } catch (err) {
    console.error('Error en /CambiarEstado:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.EliminarOrden = async (req, res) => {
  try {
    const resultado = await ordenService.EliminarOrden(Number(req.params.idorden));
    return res.status(200).json(resultado);
  } catch (err) {
    console.error('Error en /EliminarOrden:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.ActualizarOrden = async (req, res) => {
  try {
    const { objOrden } = req.body;
    if (!objOrden) return res.status(400).json({ success: false, mensaje: 'Datos de orden requeridos' });
    const resultado = await ordenService.ActualizarOrden(Number(req.params.idorden), objOrden);
    return res.status(resultado.success ? 200 : 400).json(resultado);
  } catch (err) {
    console.error('Error en /ActualizarOrden:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.OrdenesUsuario = async (req, res) => {
  try {
    const resultado = await ordenService.ObtenerOrdenesUsuario(req.params.idusuario, req.params.estado);
    return res.status(200).json(resultado);
  } catch (err) {
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.ConteoOrdenes = async (req, res) => {
  try {
    const resultado = await ordenService.ConteoOrdenes();
    return res.status(200).json(resultado);
  } catch (err) {
    console.error('Error en /ConteoOrdenes:', err);
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};

exports.OrdenesEvaluadas = async (req, res) => {
  try {
    const resultado = await ordenService.ObtenerOrdenesEvaluadasUsuario(req.params.idusuario);
    return res.status(200).json(resultado);
  } catch (err) {
    return res.status(500).json({ success: false, mensaje: err.message });
  }
};
