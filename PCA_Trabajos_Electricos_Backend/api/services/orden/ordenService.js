const ordenRepository = require('../../repository/orden/ordenRepository');
const { iniciarTransaccion, commitTransaccion, rollbackTransaccion } = require('../../procesos/transacciones');

exports.CrearOrdenTrabajo = async function (objOrden) {
  const client = await iniciarTransaccion();
  try {
    const idorden = await ordenRepository.InsertarOrden(client, objOrden);

    for (const p of (objOrden.personal || [])) {
      if (!p.idusuario) continue;
      await ordenRepository.InsertarPersonalOrden(client, idorden, p.idusuario, p.boolider === true);
      const strtitulo = 'Nueva orden de trabajo asignada';
      const strmensaje = `Se te ha asignado una nueva orden de ${objOrden.strtipo} #${idorden}${p.boolider ? ' — eres el líder del grupo.' : '.'}`;
      await ordenRepository.InsertarNotificacion(client, p.idusuario, idorden, strtitulo, strmensaje);
    }

    await commitTransaccion(client);
    return { success: true, idorden, mensaje: 'Orden creada correctamente' };
  } catch (error) {
    await rollbackTransaccion(client);
    console.error('Error CrearOrdenTrabajo:', error);
    return { success: false, mensaje: error.message };
  }
};

exports.ObtenerNotificacionesUsuario = async (idUsuario) => {
    const resp = await ordenRepository.ObtenerNotificacionesUsuario(idUsuario);
    return { success: true, datos: resp.data ?? [] };
};

exports.MarcarNotificacionLeida = async (idnotificacion) => {
    await ordenRepository.MarcarNotificacionLeida(idnotificacion);
    return { success: true };
};

exports.MarcarTodasNotificacionesLeidas = async (idUsuario) => {
    await ordenRepository.MarcarTodasNotificacionesLeidas(idUsuario);
    return { success: true };
};

exports.ObtenerOrdenes = async (estado) => {
    const resp = await ordenRepository.ObtenerOrdenes(estado);
    return { success: true, datos: resp.data ?? [] };
};

exports.DetalleOrden = async function (idorden) {
  const respOrden = await ordenRepository.ObtenerOrdenPorId(idorden);
  const respPersonal = await ordenRepository.ObtenerPersonalOrden(idorden);
  const orden = (respOrden.data ?? [])[0] ?? null;
  if (!orden) return { success: false, mensaje: 'Orden no encontrada' };
  orden.personal = respPersonal.data ?? [];
  return { success: true, dato: orden };
};

exports.CambiarEstadoOrden = async function (idorden, nuevoEstado, calificacion = null, observacion = null) {
  const check = await ordenRepository.VerificarEstadoOrden(idorden);
  const estadoActual = (check.data ?? [])[0]?.strestado;
  if (estadoActual === 'evaluada' && nuevoEstado !== 'evaluada') {
    return { success: false, mensaje: 'Una orden evaluada no puede cambiar de estado.' };
  }

  const client = await iniciarTransaccion();
  try {
    await ordenRepository.ActualizarEstadoOrden(client, idorden, nuevoEstado, calificacion, observacion);

    if (nuevoEstado === 'evaluada') {
      const respPersonal = await ordenRepository.ObtenerPersonalOrden(idorden);
      const tecnicos = respPersonal.data ?? [];
      const cal = calificacion ? ` con calificación ${calificacion}` : '';
      const notifMsg = `Tu reporte de la orden #${idorden} ha sido evaluado${cal}. Sincroniza la app para ver los detalles.`;
      for (const tec of tecnicos) {
        await ordenRepository.InsertarNotificacion(client, tec.idusuario, idorden, 'Orden evaluada', notifMsg);
      }
    }

    await commitTransaccion(client);
    return { success: true };
  } catch (error) {
    await rollbackTransaccion(client);
    return { success: false, mensaje: error.message };
  }
};

exports.EliminarOrden = async function (idorden) {
  const check = await ordenRepository.VerificarEstadoOrden(idorden);
  if ((check.data ?? [])[0]?.strestado === 'evaluada') {
    return { success: false, mensaje: 'Una orden evaluada no puede ser eliminada.' };
  }

  const client = await iniciarTransaccion();
  try {
    await ordenRepository.EliminarOrdenTransaccion(client, idorden);
    await commitTransaccion(client);
    return { success: true };
  } catch (error) {
    await rollbackTransaccion(client);
    return { success: false, mensaje: error.message };
  }
};

exports.ObtenerOrdenesUsuario = async (idusuario, estado) => {
    const resp = await ordenRepository.ObtenerOrdenesUsuario(idusuario, estado);
    return { success: true, datos: resp.data ?? [] };
};

exports.ConteoOrdenes = async () => {
  const resp = await ordenRepository.ConteoOrdenes();
  return { success: true, datos: resp.data ?? [] };
};

exports.ObtenerOrdenesEvaluadasUsuario = async (idusuario) => {
    const resp = await ordenRepository.ObtenerOrdenesEvaluadasUsuario(idusuario);
    return { success: true, datos: resp.data ?? [] };
};

exports.ActualizarOrden = async function (idorden, objOrden) {
  const check = await ordenRepository.VerificarEstadoOrden(idorden);
  if ((check.data ?? [])[0]?.strestado === 'evaluada') {
    return { success: false, mensaje: 'Una orden evaluada no puede ser editada.' };
  }

  const client = await iniciarTransaccion();
  try {
    await ordenRepository.ActualizarDatosOrden(client, idorden, objOrden);
    await ordenRepository.EliminarPersonalOrden(client, idorden);
    for (const p of (objOrden.personal || [])) {
      if (!p.idusuario) continue;
      await ordenRepository.InsertarPersonalOrden(client, idorden, p.idusuario, p.boolider === true);
    }
    await commitTransaccion(client);
    return { success: true, mensaje: 'Orden actualizada correctamente' };
  } catch (error) {
    await rollbackTransaccion(client);
    return { success: false, mensaje: error.message };
  }
};
