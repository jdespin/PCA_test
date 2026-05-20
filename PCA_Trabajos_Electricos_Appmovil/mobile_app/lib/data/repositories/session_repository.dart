import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SessionRepository {
  SessionRepository._();
  static final SessionRepository instance = SessionRepository._();

  static const _secure = FlutterSecureStorage(
    aOptions: AndroidOptions(encryptedSharedPreferences: true),
  );

  // Non-sensitive — SharedPreferences
  static const _keyCedula      = 'session_cedula';
  static const _keyRoles       = 'session_roles';
  static const _keyPerfilCache = 'perfil_cache';

  // Sensitive — encrypted storage
  static const _keyRememberedPassword = 'remembered_password';
  static const _keyIdUsuario          = 'session_id_usuario';

  // ── Cédula (identifica sesión activa, no es secreta) ──────────────────────

  Future<void> saveSession(String cedula) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyCedula, cedula);
  }

  Future<String?> getSavedCedula() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_keyCedula);
  }

  Future<void> clearSession() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyCedula);
  }

  // ── Contraseña recordada (cifrada) ────────────────────────────────────────

  Future<void> saveRememberedPassword(String password) async {
    await _secure.write(key: _keyRememberedPassword, value: password);
  }

  Future<String?> getRememberedPassword() async {
    return _secure.read(key: _keyRememberedPassword);
  }

  Future<void> clearRememberedPassword() async {
    await _secure.delete(key: _keyRememberedPassword);
  }

  // ── ID de usuario (cifrado — se usa en cada llamada a la API) ─────────────

  Future<void> saveIdUsuario(int id) async {
    await _secure.write(key: _keyIdUsuario, value: id.toString());
  }

  Future<int?> getIdUsuario() async {
    final val = await _secure.read(key: _keyIdUsuario);
    if (val == null) return null;
    return int.tryParse(val);
  }

  Future<void> clearIdUsuario() async {
    await _secure.delete(key: _keyIdUsuario);
  }

  // ── Roles (no secretos) ───────────────────────────────────────────────────

  Future<void> saveRoles(List<String> roles) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_keyRoles, roles);
  }

  Future<List<String>> getRoles() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList(_keyRoles) ?? [];
  }

  Future<void> clearRoles() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyRoles);
  }

  // ── Caché de perfil ───────────────────────────────────────────────────────

  Future<void> savePerfilCache(Map<String, dynamic> perfil) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyPerfilCache, jsonEncode(perfil));
  }

  Future<Map<String, dynamic>?> getPerfilCache() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_keyPerfilCache);
    if (raw == null) return null;
    return jsonDecode(raw) as Map<String, dynamic>;
  }

  Future<void> clearPerfilCache() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyPerfilCache);
  }
}
