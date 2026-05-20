const tecnicoTurnoService = require('../../services/admin/tecnicoTurnoService');

exports.ObtenerTurnosTecnicosHoy = async (req, res) => {
  try {
    const result = await tecnicoTurnoService.ObtenerTurnosTecnicosHoy();
    const datos = (result?.data ?? []).map(r => ({
      idusuario: r.idusuario,
      strtipo:   r.strtipo ?? 'TRABAJO',
    }));
    return res.json({ success: true, datos });
  } catch (err) {
    console.error('[GET ObtenerTurnosTecnicosHoy]', err);
    return res.json({ success: false, datos: [] });
  }
};

exports.ObtenerTurnosTecnico = async (req, res) => {
  try {
    const { idusuario } = req.params;
    const result = await tecnicoTurnoService.ObtenerTurnosTecnico(idusuario);
    const datos = (result?.data ?? []).map(r => ({ dtfecha: r.dtfecha, strtipo: r.strtipo ?? 'TRABAJO' }));
    return res.json({ success: true, datos });
  } catch (err) {
    console.error('[GET ObtenerTurnosTecnico]', err);
    return res.json({ success: false, datos: [] });
  }
};

exports.GuardarTurnosTecnico = async (req, res) => {
  try {
    const { idusuario, dias } = req.body;
    if (!idusuario) return res.json({ success: false, error: 'idusuario requerido.' });
    const result = await tecnicoTurnoService.GuardarTurnosTecnico(idusuario, dias ?? []);
    return res.json(result);
  } catch (err) {
    console.error('[POST GuardarTurnosTecnico]', err);
    return res.json({ success: false, error: err.message });
  }
};
