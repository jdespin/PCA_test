const loginRepository = require('../../repository/autenticacion/loginRepository');
const usuarioRepository = require('../../repository/autenticacion/usuarioRepository');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
require('dotenv').config();

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'abcdefghijklmnopqrstuvwx01234567';
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16; 

const ROLES_WEB = ['administrador', 'supervisor'];
const ROLES_MOVIL = ['administrador', 'supervisor', 'tecnico'];

function normalizarRol(nombre) {
  return (nombre || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function tieneAcceso(roles, rolesPermitidos) {
  return roles.some(r => rolesPermitidos.includes(normalizarRol(r.rol_nombre || r.rol_strnombre)));
}

exports.ValidarCredenciales = async function (nombreUsuario, password) {
  try {
    const resp = await loginRepository.ObtenerUsuarioPorNombre(nombreUsuario);

    if (resp?.data?.length > 0) {
      const usuario = resp.data[0];
      if (!usuario.usuario_blestado) {
        return { success: false, mensaje: 'Usuario inactivo' };
      }
      
      const isMatch = await bcrypt.compare(password, usuario.ouusuario_strclave);
      if (isMatch) {
        return { success: true, idUsuario: usuario.ouidusuario, mensaje: 'Credenciales Válidas' };
      } else {
        return { success: false, mensaje: 'Contraseña incorrecta' };
      }
    } else {
      return { success: false, mensaje: 'Usuario no encontrado' };
    }
  } catch (error) {
    return { success: false, mensaje: "Error: " + error.message };
  }
};

exports.ValidarCredencialesApp = async function (nombreUsuario, password, appType) {
  try {
    const resp = await loginRepository.ObtenerUsuarioPorNombre(nombreUsuario);

    if (!resp?.data || resp.data.length === 0) {
      return { success: false, mensaje: 'Usuario no encontrado' };
    }

    const usuario = resp.data[0];
    if (!usuario.usuario_blestado) {
      return { success: false, mensaje: 'Usuario inactivo' };
    }
    
    const isMatch = await bcrypt.compare(password, usuario.ouusuario_strclave);
    if (!isMatch) {
      return { success: false, mensaje: 'Contraseña incorrecta' };
    }

    const [respRoles, perfil] = await Promise.all([
      loginRepository.ObtenerRolesUsuario(usuario.ouidusuario),
      usuarioRepository.ObtenerPerfilCompleto(usuario.ouidusuario)
    ]);

    const roles = respRoles?.data ?? [];
    const datosPerfil = perfil?.data?.[0] ?? {};
    const rolesPermitidos = appType === 'web' ? ROLES_WEB : ROLES_MOVIL;

    if (!tieneAcceso(roles, rolesPermitidos)) {
      return {
        success: true, sinPermiso: true, idUsuario: usuario.ouidusuario, roles: roles,
        nombre: '', apellido: '', correo: '', mensaje: 'No tiene permisos para acceder a esta aplicación'
      };
    }

    const tokenPayload = `${usuario.ouidusuario}:${Date.now()}`;
    const tokenResult = await exports.EncriptarToken(tokenPayload);
    const token = tokenResult.success ? tokenResult.encryptedToken : null;

    return {
      success: true, idUsuario: usuario.ouidusuario,
      nombre: datosPerfil.strnombres ?? nombreUsuario,
      apellido: datosPerfil.strapellidos ?? '',
      correo: datosPerfil.strcorreo1 ?? '',
      roles: roles, token, mensaje: 'Credenciales Válidas'
    };
  } catch (error) {
    return { success: false, mensaje: "Error: " + error.message };
  }
};

exports.EncriptarToken = async function (text) {
  try {
    const iv = crypto.randomBytes(IV_LENGTH); 
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const tag = cipher.getAuthTag().toString('hex'); 
    const encryptedToken = iv.toString('hex') + ':' + tag + ':' + encrypted; 

    return { success: true, encryptedToken: encryptedToken };
  } catch (error) {
    return { success: false, mensaje: "Error en encriptación: " + error.message };
  }
};

exports.DesencriptarToken = async function (text) {
  try {
    const [ivHex, tagHex, encryptedText] = text.split(':');
    if (!ivHex || !tagHex || !encryptedText) throw new Error("Formato de token inválido");

    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
    decipher.setAuthTag(tag); 

    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return { success: true, decryptedToken: decrypted };
  } catch (error) {
    return { success: false, mensaje: "Error en desencriptación: " + error.message };
  }
};
