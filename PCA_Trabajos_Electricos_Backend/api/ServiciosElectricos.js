const app      = require('./app');
const sequelize = require('./config/database');
const { programarAlertaDiaria } = require('./jobs/alertaCertificados');

const PORT = 3001;

sequelize.authenticate()
  .then(() => {
    console.log('Conexión MySQL establecida correctamente.');
    programarAlertaDiaria();
    app.listen(PORT, () => {
      console.log('Servicios Company PCA ejecutado con éxito en puerto:', PORT);
    });
  })
  .catch(err => {
    console.error('Error al conectar con MySQL:', err);
  });
