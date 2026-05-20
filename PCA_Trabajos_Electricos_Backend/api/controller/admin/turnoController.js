const turnoService = require('../../services/admin/turnoService');

exports.ListadoTurnoTodos = async (req, res) => {
  try {
    const resp = await turnoService.ListadoTurnoTodos();
    return res.json({ success: true, datos: resp?.data ?? [] });
  } catch {
    return res.json({ success: false, datos: [] });
  }
};

exports.CrearTurno = async (req, res) => {
  const { objTurno } = req.body;
  if (!objTurno?.strturno)
    return res.json({ success: false, mensaje: 'El nombre del turno es requerido' });
  try {
    const resp = await turnoService.CrearTurno(objTurno);
    return res.json({ success: true, dato: resp?.data?.[0] ?? null });
  } catch {
    return res.json({ success: false, mensaje: 'Error al crear turno' });
  }
};

exports.ActualizarTurno = async (req, res) => {
  const { objTurno } = req.body;
  if (!objTurno?.idturno)
    return res.json({ success: false, mensaje: 'ID de turno requerido' });
  try {
    const resp = await turnoService.ActualizarTurno(objTurno);
    return res.json({ success: true, dato: resp?.data?.[0] ?? null });
  } catch {
    return res.json({ success: false, mensaje: 'Error al actualizar turno' });
  }
};

exports.ActualizarTurnoEstado = async (req, res) => {
  const { idTurno, blEstado } = req.params;
  try {
    await turnoService.ActualizarTurnoEstado(idTurno, blEstado === 'true');
    return res.json({ success: true });
  } catch {
    return res.json({ success: false });
  }
};
