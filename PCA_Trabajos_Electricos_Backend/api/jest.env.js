// Carga .env primero; luego sobreescribe solo DB_NAME con la BD de tests.
// dotenv NO sobreescribe variables ya definidas en process.env, por eso
// asignamos ANTES de llamar a config().
process.env.DB_NAME = process.env.DB_NAME_TEST || 'db_pca_electrico_test';
process.env.JWT_SECRET = process.env.JWT_SECRET_TEST || 'jwt_secreto_para_tests_pca_2026';
process.env.ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'abcdefghijklmnopqrstuvwx01234567';

require('dotenv').config();

// Después de dotenv, restauramos el nombre correcto de la BD de test
// (dotenv no los pisa porque ya existían, pero lo forzamos por seguridad)
process.env.DB_NAME = process.env.DB_NAME_TEST || 'db_pca_electrico_test';
