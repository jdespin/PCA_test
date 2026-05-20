const express    = require('express');
const path       = require('path');
const bodyParser = require('body-parser');

const rutarol               = require('./rutas/autenticacion/rutarol');
const rutausuario           = require('./rutas/autenticacion/rutausuario');
const rutalogin             = require('./rutas/autenticacion/rutalogin');
const rutaperfil            = require('./rutas/autenticacion/rutaperfil');
const rutarecuperarpassword = require('./rutas/autenticacion/rutarecuperarpassword');
const rutaturno             = require('./rutas/admin/rutaturno');
const rutatecnicoturno      = require('./rutas/admin/rutatecnicoturno');
const rutadisponibilidad    = require('./rutas/admin/rutadisponibilidad');
const rutatipoprueba        = require('./rutas/admin/rutatipoprueba');
const rutaequipointerno     = require('./rutas/admin/rutaequipointerno');
const rutatipoequipo        = require('./rutas/admin/rutatipoequipo');
const rutaequipoexterno     = require('./rutas/admin/rutaequipoexterno');
const rutapersonas          = require('./rutas/persona/rutacentralpersona');
const rutaorden             = require('./rutas/orden/rutaorden');
const rutanotificacion      = require('./rutas/notificacion/rutanotificacion');
const rutareportetecnico    = require('./rutas/reporte/rutareporte');

const app = express();
const BASE = '/wselectricos';

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Authorization, X-API-KEY, Origin, X-Requested-With, Content-Type, Accept, Access-Control-Allow-Request-Method');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.header('Allow', 'GET, POST, OPTIONS, PUT, DELETE');
  next();
});

app.use(bodyParser.json({ limit: '100mb' }));
app.use(bodyParser.urlencoded({ limit: '100mb', extended: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false }));

const corsEstáticos = (req, res, next) => { res.header('Access-Control-Allow-Origin', '*'); next(); };
app.use(BASE + '/certificados',     corsEstáticos, express.static(path.join(__dirname, 'public/certificados')));
app.use(BASE + '/imagenes_equipos', corsEstáticos, express.static(path.join(__dirname, 'public/imagenes_equipos')));

app.use(BASE + '/rutarol',               rutarol);
app.use(BASE + '/rutausuario',           rutausuario);
app.use(BASE + '/rutalogin',             rutalogin);
app.use(BASE + '/rutaperfil',            rutaperfil);
app.use(BASE + '/rutarecuperarpassword', rutarecuperarpassword);
app.use(BASE + '/rutaturno',             rutaturno);
app.use(BASE + '/rutatecnicoturno',      rutatecnicoturno);
app.use(BASE + '/rutadisponibilidad',    rutadisponibilidad);
app.use(BASE + '/rutatipoprueba',        rutatipoprueba);
app.use(BASE + '/rutaequipointerno',     rutaequipointerno);
app.use(BASE + '/rutatipoequipo',        rutatipoequipo);
app.use(BASE + '/rutaequipoexterno',     rutaequipoexterno);
app.use(BASE + '/rutapersonas',          rutapersonas);
app.use(BASE + '/rutaorden',             rutaorden);
app.use(BASE + '/rutanotificacion',      rutanotificacion);
app.use(BASE + '/rutareportetecnico',    rutareportetecnico);

module.exports = app;
