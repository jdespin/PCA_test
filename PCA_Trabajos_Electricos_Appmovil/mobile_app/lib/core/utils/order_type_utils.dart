import 'package:flutter/material.dart';

// ── Tipo de orden ─────────────────────────────────────────────────────────────

Color orderTipoColor(String tipo) {
  switch (tipo) {
    case 'mantenimiento': return const Color(0xFF0EA5E9);
    case 'instalacion':   return const Color(0xFF8B5CF6);
    default:              return const Color(0xFFEF4444);
  }
}

IconData orderTipoIcon(String tipo) {
  switch (tipo) {
    case 'mantenimiento': return Icons.build_outlined;
    case 'instalacion':   return Icons.electrical_services_outlined;
    default:              return Icons.search_outlined;
  }
}

String orderTipoLabel(String tipo) {
  switch (tipo) {
    case 'mantenimiento': return 'Mantenimiento';
    case 'instalacion':   return 'Instalación';
    default:              return 'Inspección';
  }
}

// ── Estado de orden ───────────────────────────────────────────────────────────

Color orderStatusColor(String status) {
  switch (status) {
    case 'proceso':    return const Color(0xFFF59E0B);
    case 'finalizada': return const Color(0xFF10B981);
    case 'evaluada':   return const Color(0xFF6366F1);
    default:           return const Color(0xFF4A90D9);
  }
}

IconData orderStatusIcon(String status) {
  switch (status) {
    case 'proceso':    return Icons.autorenew_rounded;
    case 'finalizada': return Icons.check_circle_outline_rounded;
    case 'evaluada':   return Icons.assignment_turned_in_outlined;
    default:           return Icons.list_alt_rounded;
  }
}

String orderStatusLabel(String status) {
  switch (status) {
    case 'proceso':    return 'En Proceso';
    case 'finalizada': return 'Finalizada';
    case 'evaluada':   return 'Evaluada';
    default:           return 'Orden';
  }
}

// ── Parseo de descripción ─────────────────────────────────────────────────────

String parseCampo(String description, String campo) {
  for (final part in description.split('|')) {
    final t = part.trim();
    if (t.startsWith('$campo: ')) return t.substring(campo.length + 2).trim();
  }
  return '—';
}

String parseContratista(String title) {
  final idx = title.indexOf(' - ');
  return idx >= 0 ? title.substring(idx + 3).trim() : '—';
}

// ── Tipos de equipo ───────────────────────────────────────────────────────────

const List<String> kEquipTypes = ['SUT', 'SDT', 'VSD', 'CHOKE', 'JB'];
