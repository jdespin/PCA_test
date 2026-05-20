const equipoExternoService = require('../../services/admin/equipoExternoService');

exports.VerificarIdentificadorEquipoExterno = async (req, res) => {
  try {
    const stridentificador = req.body.stridentificador;
    const idequipoext = req.body.idequipoext ?? null;

    const resultado = await equipoExternoService.VerificarIdentificadorEquipoExterno(null, stridentificador, idequipoext);

    if (resultado.success) {
      return res.status(200).json(resultado);
    }
    return res.status(400).json(resultado);
  } catch (err) {
    return res.status(500).json({
      success: false,
      mensaje: err?.message || 'Error interno del servidor'
    });
  }
};

exports.IngresarEquipoExterno = async (req, res) => {
  try {
    const objEquipo = req.body.objEquipo;

    const resultado = await equipoExternoService.IngresarEquipoExterno(null, objEquipo);

    if (resultado.success) {
      return res.status(201).json({
        success: true,
        mensaje: resultado.mensaje,
        datos: resultado.datos
      });
    }
    return res.status(resultado.code === 'ER_DUP_ENTRY' ? 409 : 400).json({
      success: false,
      mensaje: resultado.mensaje
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      mensaje: err?.message || 'Error interno del servidor'
    });
  }
};

exports.ListadoEquiposExternos = async (req, res) => {
  try {
    const listado = await equipoExternoService.ListadoEquiposExternos();
    if (listado?.data?.length > 0) {
      return res.json({
        success: true,
        datos: listado.data
      });
    } else {
      return res.json({
        success: true,
        datos: []
      });
    }
  } catch (err) {
    return res.json({
      success: false,
      datos: []
    });
  }
};

exports.ToggleEstadoEquipoExterno = async (req, res) => {
  try {
    const idequipoext = Number(req.params.id);
    const blestado = req.body.blestado;
    if (!idequipoext || typeof blestado !== 'boolean') {
      return res.status(400).json({ success: false, mensaje: 'Datos inválidos' });
    }
    const resultado = await equipoExternoService.ToggleEstadoEquipoExterno(idequipoext, blestado);
    return res.status(resultado.success ? 200 : 400).json(resultado);
  } catch (err) {
    return res.status(500).json({ success: false, mensaje: err?.message || 'Error interno del servidor' });
  }
};

exports.EquipoExternoIdentificador = async (req, res) => {
  try {
    const { identificador } = req.params;
    const listado = await equipoExternoService.EquipoExternoIdentificador(identificador);
    if (listado?.data?.length > 0) {
      return res.json({
        success: true,
        datos: listado.data
      });
    } else {
      return res.json({
        success: true,
        datos: []
      });
    }
  } catch (err) {
    return res.json({
      success: false,
      datos: []
    });
  }
};
