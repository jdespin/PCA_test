/**
 * Datos de prueba reutilizables entre test suites.
 * Todos los campos string de tipo identificador llevan prefijo "jest_"
 * para distinguirlos de datos reales o del seed.
 */

function personaTest(sufijo = '01') {
  return {
    strnombres:          `Jest Nombres ${sufijo}`,
    strapellidos:        `Jest Apellidos ${sufijo}`,
    strcedula:           `jest${sufijo}000000`,
    strcorreo1:          `jest${sufijo}@test.com`,
    strcelular1:         `09${sufijo}000000`,
    strtiposangre:       'O+',
    dtfechamodificacion: new Date().toISOString(),
  };
}

function usuarioTest(sufijo = '01') {
  return {
    ...personaTest(sufijo),
    usuario_strnombre: `jest_usuario_${sufijo}`,
    usuario_strclave:  `JestPass${sufijo}!`,
    roles: [{ idrol: 1 }],
  };
}

function ordenTest(idusuariocreador) {
  return {
    strtipo:            'Preventivo',
    strcontratista:     'Empresa Jest S.A.',
    strsubcontratista:  'Sub Jest Ltda.',
    strterminado:       'No',
    strsitio:           'Planta Jest',
    strordencompra:     'OC-JEST-001',
    dtfecha:            '2026-06-01',
    idusuariocreador,
    objPersonal:        [],
  };
}

function equipoExternoTest(sufijo = '01') {
  return {
    idtipoequipo:      1,
    stridentificador:  `JEST-EXT-${sufijo}`,
    strserie:          `SER-JEST-${sufijo}`,
    strconexion:       'Delta',
    strtipoclase:      'A',
    strplanoreferencia: 'PL-001',
    strfabricante:     'FabricaTest',
    strvoltajemegger:  '5kV',
    strequipo:         `Transformador Jest ${sufijo}`,
    strat:             '13.8kV',
    strbt:             '0.48kV',
    strcapacidad:      '1000 kVA',
    strtipofluido:     'Aceite',
    strpesoaceite:     '100 kg',
    strpesototal:      '2000 kg',
    intanio:           2020,
    strubicacion:      'Subestación Jest',
  };
}

module.exports = { personaTest, usuarioTest, ordenTest, equipoExternoTest };
