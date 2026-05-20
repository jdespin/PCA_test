import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import '../../data/models/work_order.dart';
import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/session_repository.dart';
import '../../data/repositories/work_order_repository.dart';
import '../../data/repositories/equipment_report_repository.dart';
import 'orden_equipos_form_page.dart';
import '../../core/utils/order_type_utils.dart';


class _NotificationItem {
  final int id;
  final int? idorden;
  final String title;
  final String message;
  final String time;
  final String tipo; 
  bool unread;

  _NotificationItem({
    required this.id,
    this.idorden,
    required this.title,
    required this.message,
    required this.time,
    this.tipo = 'inspeccion',
    required this.unread,
  });
}


class NotificationPage extends StatefulWidget {
  const NotificationPage({super.key});

  @override
  State<NotificationPage> createState() => _NotificationPageState();
}

class _NotificationPageState extends State<NotificationPage> {
  static const _baseUrl = AuthRepository.baseUrl;

  List<_NotificationItem> _items = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _fetchNotificaciones();
  }

  Future<void> _fetchNotificaciones() async {
    if (!mounted) return;
    setState(() { _loading = true; _error = null; });
    try {
      final idUsuario = await SessionRepository.instance.getIdUsuario();
      if (!mounted) return;
      if (idUsuario == null) {
        setState(() { _loading = false; _items = []; });
        return;
      }

      final uri = Uri.parse('$_baseUrl/rutanotificacion/NotificacionesUsuario/$idUsuario');
      final response = await http.get(uri).timeout(const Duration(seconds: 10));

      if (!mounted) return;
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body) as Map<String, dynamic>;
        final lista = (data['datos'] as List<dynamic>? ?? []);
        setState(() {
          _items = lista.map((n) => _NotificationItem(
            id: n['idnotificacion'] as int,
            idorden: n['idorden'] as int?,
            title: (n['strtitulo'] as String?) ?? 'Notificación',
            message: (n['strmensaje'] as String?) ?? '',
            time: (n['fechacreacion'] as String?) ?? '',
            tipo: (n['strtipo'] as String?) ?? 'inspeccion',
            unread: !(n['boolleida'] == true || n['boolleida'] == 1),
          )).toList();
          _loading = false;
        });
      } else {
        setState(() { _loading = false; _error = 'Error al cargar notificaciones'; });
      }
    } catch (_) {
      if (!mounted) return;
      setState(() { _loading = false; _error = 'Sin conexión al servidor'; });
    }
  }

  Future<void> _markRead(int id) async {
    try {
      final uri = Uri.parse('$_baseUrl/rutanotificacion/MarcarLeida/$id');
      await http.put(uri).timeout(const Duration(seconds: 5));
    } catch (_) {}
    if (!mounted) return;
    setState(() {
      for (final item in _items) {
        if (item.id == id) item.unread = false;
      }
    });
  }

  Future<void> _onTapNotificacion(_NotificationItem item) async {
    _markRead(item.id);
    if (item.idorden == null || !mounted) return;

    final uri = Uri.parse('$_baseUrl/rutaorden/DetalleOrden/${item.idorden}');
    try {
      final resp = await http.get(uri).timeout(const Duration(seconds: 10));
      if (!mounted) return;
      final data = jsonDecode(resp.body) as Map<String, dynamic>;
      if (data['success'] != true) return;
      final dato = data['dato'] as Map<String, dynamic>;

      if (item.title == 'Orden evaluada') {
        _mostrarResumenEvaluada(dato);
        return;
      }

      if (item.title == 'Nueva orden de trabajo asignada') {
        final localOrder = await WorkOrderRepository.instance.findByBackendId(item.idorden!);
        if (!mounted) return;

        if (localOrder != null && localOrder.status == 'evaluada') {
          _mostrarEvaluadaOrden(localOrder);
          return;
        }

        if (localOrder != null) {
          _mostrarDetalleOrden(localOrder);
          return;
        }

        // Orden nueva: crear registro local y mostrar modal de proceso
        final tipo          = (dato['strtipo']          as String?) ?? 'inspeccion';
        final contratista   = (dato['strcontratista']   as String?) ?? '';
        final subcontratista = (dato['strsubcontratista'] as String?) ?? '';
        final sitio         = (dato['strsitio']         as String?) ?? '';
        final ordenCompra   = (dato['strordencompra']   as String?) ?? '';
        final supervisor    = dato['nombresupervisor']  as String?;
        final idUsuario     = await SessionRepository.instance.getIdUsuario();
        final personal      = dato['personal'] as List<dynamic>? ?? [];
        final esLider       = personal.any(
          (p) => p['idusuario'] == idUsuario && (p['boolider'] == true || p['boolider'] == 1),
        );
        final title = 'Orden #${item.idorden}${contratista.isNotEmpty ? ' - $contratista' : ''}';
        final descParts = [
          if (subcontratista.isNotEmpty) 'Subcontratista: $subcontratista',
          if (sitio.isNotEmpty) 'Sitio: $sitio',
          if (ordenCompra.isNotEmpty) 'OC: $ordenCompra',
        ];
        final orden = await WorkOrderRepository.instance.findOrCreateByBackendId(
          idordenBackend: item.idorden!,
          title: title,
          description: descParts.isNotEmpty ? descParts.join(' | ') : 'Sin descripción',
          tipo: tipo,
          esLider: esLider,
          status: 'proceso',
          supervisorNombre: supervisor,
        );
        if (!mounted) return;
        _mostrarDetalleOrden(orden);
      }
    } catch (_) {}
  }

  void _mostrarResumenEvaluada(Map<String, dynamic> dato) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _EvaluacionNotifSheet(dato: dato),
    );
  }

  void _mostrarEvaluadaOrden(WorkOrder orden) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _OrdenEvaluadaNotifSheet(orden: orden),
    );
  }

  void _mostrarDetalleOrden(WorkOrder orden) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _OrdenDetalleNotifSheet(orden: orden, pageContext: context),
    );
  }

  void _markAllRead() {
    for (final item in _items.where((n) => n.unread).toList()) {
      _markRead(item.id);
    }
  }

  Future<void> _deleteFromServer(int id) async {
    try {
      final uri = Uri.parse('$_baseUrl/rutanotificacion/EliminarNotificacion/$id');
      await http.delete(uri).timeout(const Duration(seconds: 5));
    } catch (_) {}
  }

  void _delete(int id) {
    _deleteFromServer(id);
    setState(() => _items.removeWhere((n) => n.id == id));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text('Notificación eliminada'),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  void _clearAll() {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Limpiar notificaciones',
            style: TextStyle(fontWeight: FontWeight.w700)),
        content: const Text(
            '¿Eliminar todas las notificaciones de la vista?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Cancelar', style: TextStyle(color: Colors.grey)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF0A2E5C),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10)),
            ),
            onPressed: () {
              Navigator.of(ctx).pop();
              for (final item in _items) {
                _deleteFromServer(item.id);
              }
              setState(() => _items.clear());
            },
            child: const Text('Eliminar todo'),
          ),
        ],
      ),
    );
  }

  int get _unreadCount => _items.where((n) => n.unread).length;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF0F4F8),
      body: Column(
        children: [
          _NotifHeader(
            unreadCount: _unreadCount,
            hasItems: _items.isNotEmpty,
            onMarkAllRead: _unreadCount > 0 ? _markAllRead : null,
            onClearAll: _items.isNotEmpty ? _clearAll : null,
            onRefresh: _fetchNotificaciones,
          ),
          Expanded(
            child: _loading
                ? const Center(
                    child: CircularProgressIndicator(color: Color(0xFF0A2E5C)))
                : _error != null
                    ? _ErrorState(
                        message: _error!, onRetry: _fetchNotificaciones)
                    : _items.isEmpty
                        ? const _EmptyState()
                        : RefreshIndicator(
                            color: const Color(0xFF0A2E5C),
                            onRefresh: _fetchNotificaciones,
                            child: ListView.builder(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 16, vertical: 12),
                              itemCount: _items.length,
                              itemBuilder: (context, i) {
                                final n = _items[i];
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 12),
                                  child: Dismissible(
                                    key: ValueKey(n.id),
                                    direction: DismissDirection.endToStart,
                                    background: _DismissBackground(),
                                    onDismissed: (_) => _delete(n.id),
                                    child: _NotificationCard(
                                      item: n,
                                      onTap: () => _onTapNotificacion(n),
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
          ),
        ],
      ),
    );
  }
}


class _NotifHeader extends StatelessWidget {
  const _NotifHeader({
    required this.unreadCount,
    required this.hasItems,
    required this.onMarkAllRead,
    required this.onClearAll,
    required this.onRefresh,
  });

  final int unreadCount;
  final bool hasItems;
  final VoidCallback? onMarkAllRead;
  final VoidCallback? onClearAll;
  final VoidCallback onRefresh;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF0A2E5C), Color(0xFF1A5FA8)],
        ),
        borderRadius: BorderRadius.only(
          bottomLeft: Radius.circular(28),
          bottomRight: Radius.circular(28),
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(22, 20, 16, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.notifications_rounded,
                      color: Colors.white, size: 22),
                  const SizedBox(width: 10),
                  const Text(
                    'Notificaciones',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  if (unreadCount > 0) ...[
                    const SizedBox(width: 10),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFF5252),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        '$unreadCount',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ],
                  const Spacer(),
                  IconButton(
                    onPressed: onRefresh,
                    icon: Icon(Icons.refresh_rounded,
                        color: Colors.white.withValues(alpha: 0.8)),
                    tooltip: 'Actualizar',
                  ),
                  if (hasItems)
                    PopupMenuButton<String>(
                      icon: Icon(Icons.more_vert_rounded,
                          color: Colors.white.withValues(alpha: 0.8)),
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12)),
                      onSelected: (v) {
                        if (v == 'read') onMarkAllRead?.call();
                        if (v == 'clear') onClearAll?.call();
                      },
                      itemBuilder: (_) => [
                        if (unreadCount > 0)
                          const PopupMenuItem(
                            value: 'read',
                            child: Row(children: [
                              Icon(Icons.done_all_rounded,
                                  size: 18, color: Color(0xFF0A2E5C)),
                              SizedBox(width: 10),
                              Text('Marcar todo como leído'),
                            ]),
                          ),
                        const PopupMenuItem(
                          value: 'clear',
                          child: Row(children: [
                            Icon(Icons.delete_sweep_outlined,
                                size: 18, color: Colors.red),
                            SizedBox(width: 10),
                            Text('Limpiar notificaciones',
                                style: TextStyle(color: Colors.red)),
                          ]),
                        ),
                      ],
                    ),
                ],
              ),
              if (unreadCount > 0) ...[
                const SizedBox(height: 12),
                GestureDetector(
                  onTap: onMarkAllRead,
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.done_all_rounded,
                          size: 15,
                          color: Colors.white.withValues(alpha: 0.7)),
                      const SizedBox(width: 6),
                      Text(
                        'Marcar todo como leído',
                        style: TextStyle(
                          color: Colors.white.withValues(alpha: 0.7),
                          fontSize: 13,
                          decoration: TextDecoration.underline,
                          decorationColor:
                              Colors.white.withValues(alpha: 0.5),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}


class _NotificationCard extends StatelessWidget {
  const _NotificationCard({required this.item, required this.onTap});

  final _NotificationItem item;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final color = orderTipoColor(item.tipo);

    return Material(
      color: item.unread ? Colors.white : const Color(0xFFF9FAFB),
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Stack(
                children: [
                  Container(
                    width: 46,
                    height: 46,
                    decoration: BoxDecoration(
                      color: color.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(13),
                    ),
                    child: Icon(orderTipoIcon(item.tipo), color: color, size: 22),
                  ),
                  if (item.unread)
                    Positioned(
                      right: 2,
                      top: 2,
                      child: Container(
                        width: 9,
                        height: 9,
                        decoration: const BoxDecoration(
                          color: Color(0xFFFF5252),
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 7, vertical: 2),
                          decoration: BoxDecoration(
                            color: color.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            orderTipoLabel(item.tipo),
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: color,
                            ),
                          ),
                        ),
                        const Spacer(),
                        Text(
                          item.time,
                          style: const TextStyle(
                            fontSize: 11,
                            color: Color(0xFF9CA3AF),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      item.title,
                      style: TextStyle(
                        fontWeight:
                            item.unread ? FontWeight.w700 : FontWeight.w600,
                        fontSize: 14,
                        color: const Color(0xFF1A2F4E),
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      item.message,
                      style: const TextStyle(
                        color: Color(0xFF6B7280),
                        fontSize: 12,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}


class _DismissBackground extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      alignment: Alignment.centerRight,
      padding: const EdgeInsets.only(right: 20),
      decoration: BoxDecoration(
        color: const Color(0xFFFF5252),
        borderRadius: BorderRadius.circular(16),
      ),
      child: const Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.delete_outline_rounded, color: Colors.white, size: 24),
          SizedBox(height: 4),
          Text('Eliminar',
              style: TextStyle(
                  color: Colors.white,
                  fontSize: 11,
                  fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}


class _EmptyState extends StatelessWidget {
  const _EmptyState();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: const Color(0xFF0A2E5C).withValues(alpha: 0.07),
              shape: BoxShape.circle,
            ),
            child: const Icon(
              Icons.notifications_off_outlined,
              size: 36,
              color: Color(0xFF9EAFC2),
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Sin notificaciones',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: Color(0xFF1A2F4E),
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Aquí aparecerán tus alertas\ny actualizaciones',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 13, color: Color(0xFF9EAFC2)),
          ),
        ],
      ),
    );
  }
}


class _ErrorState extends StatelessWidget {
  const _ErrorState({required this.message, required this.onRetry});

  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 40),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: const Color(0xFFFF5252).withValues(alpha: 0.08),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.wifi_off_rounded,
                  size: 36, color: Color(0xFFFF5252)),
            ),
            const SizedBox(height: 16),
            Text(
              message,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: Color(0xFF1A2F4E),
              ),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh_rounded, size: 18),
              label: const Text('Reintentar'),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF0A2E5C),
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}



class _NotifSheetSection extends StatelessWidget {
  const _NotifSheetSection({required this.icon, required this.label, required this.child});
  final IconData icon;
  final String label;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFF9FAFB),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFE5E7EB)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Icon(icon, size: 14, color: const Color(0xFF9CA3AF)),
            const SizedBox(width: 6),
            Text(label,
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700,
                  color: Color(0xFF9CA3AF), letterSpacing: 0.4)),
          ]),
          const SizedBox(height: 8),
          child,
        ],
      ),
    );
  }
}

class _NotifDetalleRow extends StatelessWidget {
  const _NotifDetalleRow({required this.label, required this.value});
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SizedBox(width: 110,
        child: Text(label,
          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w500,
              color: Color(0xFF9CA3AF)))),
      Expanded(child: Text(value,
        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600,
            color: Color(0xFF1A2F4E)))),
    ]);
  }
}

class _NotifTipoBadge extends StatelessWidget {
  const _NotifTipoBadge({required this.tipo});
  final String tipo;

  @override
  Widget build(BuildContext context) {
    final color = orderTipoColor(tipo);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withValues(alpha: 0.35)),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        Icon(orderTipoIcon(tipo), size: 10, color: color),
        const SizedBox(width: 4),
        Text(orderTipoLabel(tipo),
          style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: color)),
      ]),
    );
  }
}

class _OrdenDetalleNotifSheet extends StatefulWidget {
  const _OrdenDetalleNotifSheet({required this.orden, required this.pageContext});
  final WorkOrder orden;
  final BuildContext pageContext;

  @override
  State<_OrdenDetalleNotifSheet> createState() => _OrdenDetalleNotifSheetState();
}

class _OrdenDetalleNotifSheetState extends State<_OrdenDetalleNotifSheet> {
  static const _baseUrl = AuthRepository.baseUrl;
  List<Map<String, dynamic>> _personal = [];
  bool _loadingPersonal = false;

  @override
  void initState() {
    super.initState();
    if (widget.orden.idordenBackend != null) _fetchPersonal();
  }

  Future<void> _fetchPersonal() async {
    setState(() => _loadingPersonal = true);
    try {
      final uri = Uri.parse('$_baseUrl/rutaorden/DetalleOrden/${widget.orden.idordenBackend}');
      final resp = await http.get(uri).timeout(const Duration(seconds: 8));
      if (resp.statusCode == 200) {
        final data = jsonDecode(resp.body) as Map<String, dynamic>;
        if (data['success'] == true) {
          final personal = (data['dato']?['personal'] as List<dynamic>?) ?? [];
          if (mounted) setState(() => _personal = personal.cast<Map<String, dynamic>>());
        }
      }
    } catch (_) {}
    if (mounted) setState(() => _loadingPersonal = false);
  }

  Future<void> _abrirReporte() async {
    final orden = widget.orden;
    final saved = await EquipmentReportRepository.instance.listByOrderId(orden.id!);
    final preselected = saved.map((r) => r.equipmentType).toList();
    if (!mounted) return;
    final pageCtx = widget.pageContext;
    if (!pageCtx.mounted) return;
    Navigator.pop(context);
    showModalBottomSheet(
      context: pageCtx,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => EquiposSelectionSheet(
        orden: orden,
        preselected: preselected,
        onConfirm: (equipos) {
          Navigator.pop(pageCtx);
          Navigator.push(pageCtx,
            MaterialPageRoute(builder: (_) => OrdenEquiposFormPage(orden: orden, equipos: equipos)));
        },
      ),
    );
  }

  Future<void> _verReporte() async {
    final orden = widget.orden;
    final saved = await EquipmentReportRepository.instance.listByOrderId(orden.id!);
    final equipos = saved.map((r) => r.equipmentType).toList();
    if (!mounted) return;
    final pageCtx = widget.pageContext;
    if (!pageCtx.mounted) return;
    if (equipos.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: const Row(children: [
          Icon(Icons.info_outline, color: Colors.white, size: 18),
          SizedBox(width: 8),
          Text('No hay formulario guardado para esta orden'),
        ]),
        backgroundColor: const Color(0xFF6B7280),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
        duration: const Duration(seconds: 3),
      ));
      return;
    }
    Navigator.pop(context);
    Navigator.push(pageCtx,
      MaterialPageRoute(
        builder: (_) => OrdenEquiposFormPage(orden: orden, equipos: equipos, readOnly: true)));
  }

  @override
  Widget build(BuildContext context) {
    final orden  = widget.orden;
    final status = orden.status;
    final sitio  = parseCampo(orden.description, 'Sitio');
    final contratista    = parseContratista(orden.title);
    final subcontratista = parseCampo(orden.description, 'Subcontratista');
    final ordenCompra    = parseCampo(orden.description, 'OC');
    final sIcon   = orderStatusIcon(status);
    final sTitulo = orderStatusLabel(status);

    final VoidCallback? onCargar = orden.esLider
        ? (status == 'proceso' ? _abrirReporte : _verReporte)
        : null;

    return DraggableScrollableSheet(
      initialChildSize: 0.75,
      minChildSize: 0.5,
      maxChildSize: 0.95,
      builder: (_, controller) => Container(
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        ),
        child: Column(children: [
          const SizedBox(height: 12),
          Center(child: Container(width: 40, height: 4,
              decoration: BoxDecoration(color: const Color(0xFFE5E7EB),
                  borderRadius: BorderRadius.circular(2)))),
          const SizedBox(height: 16),

          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF0A2E5C), Color(0xFF1A5FA8)],
                  begin: Alignment.topLeft, end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(18),
              ),
              child: Row(children: [
                Container(
                  width: 52, height: 52,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Icon(sIcon, color: Colors.white, size: 26),
                ),
                const SizedBox(width: 14),
                Expanded(child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(sTitulo,
                          style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700,
                              color: Colors.white)),
                      ),
                      const SizedBox(width: 8),
                      _NotifTipoBadge(tipo: orden.tipo),
                    ]),
                    const SizedBox(height: 6),
                    Text(
                      sitio != '—' ? sitio : orden.title,
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800,
                          color: Colors.white),
                      maxLines: 2, overflow: TextOverflow.ellipsis,
                    ),
                    if (orden.idordenBackend != null)
                      Text('Orden #${orden.idordenBackend}',
                        style: TextStyle(fontSize: 11,
                            color: Colors.white.withValues(alpha: 0.6))),
                  ],
                )),
              ]),
            ),
          ),

          const SizedBox(height: 16),

          Expanded(
            child: ListView(controller: controller,
              padding: const EdgeInsets.symmetric(horizontal: 20),
              children: [
                _NotifSheetSection(
                  icon: Icons.business_outlined,
                  label: 'Datos generales',
                  child: Column(children: [
                    _NotifDetalleRow(label: 'Contratista',    value: contratista),
                    const SizedBox(height: 6),
                    _NotifDetalleRow(label: 'Subcontratista', value: subcontratista),
                    const SizedBox(height: 6),
                    _NotifDetalleRow(label: 'Sitio',          value: sitio),
                    const SizedBox(height: 6),
                    _NotifDetalleRow(label: 'Orden de compra', value: ordenCompra),
                  ]),
                ),

                const SizedBox(height: 12),

                _NotifSheetSection(
                  icon: Icons.supervisor_account_outlined,
                  label: 'Supervisor creador',
                  child: Row(children: [
                    Container(
                      width: 40, height: 40,
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                            colors: [Color(0xFF0A2E5C), Color(0xFF1A5FA8)]),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        (orden.supervisorNombre?.isNotEmpty == true
                            ? orden.supervisorNombre![0] : '?').toUpperCase(),
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800,
                            color: Colors.white),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(child: Text(
                      orden.supervisorNombre?.isNotEmpty == true
                          ? orden.supervisorNombre! : '—',
                      style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600,
                          color: Color(0xFF1A2F4E)),
                    )),
                  ]),
                ),

                const SizedBox(height: 12),

                _NotifSheetSection(
                  icon: Icons.group_outlined,
                  label: 'Personal asignado',
                  child: _loadingPersonal
                      ? const Padding(
                          padding: EdgeInsets.symmetric(vertical: 8),
                          child: Center(child: SizedBox(width: 20, height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2,
                                color: Color(0xFF0A2E5C)))),
                        )
                      : _personal.isEmpty
                          ? const Text('Sin personal registrado.',
                              style: TextStyle(fontSize: 13, color: Color(0xFF9CA3AF)))
                          : Column(
                              children: _personal.map((p) {
                                final nombre  = p['nombre'] as String? ?? '—';
                                final esLider = p['boolider'] == true || p['boolider'] == 1;
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 8),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 12, vertical: 10),
                                    decoration: BoxDecoration(
                                      color: esLider
                                          ? const Color(0xFF0A2E5C).withValues(alpha: 0.06)
                                          : const Color(0xFFF9FAFB),
                                      borderRadius: BorderRadius.circular(12),
                                      border: Border.all(
                                        color: esLider
                                            ? const Color(0xFF0A2E5C).withValues(alpha: 0.2)
                                            : const Color(0xFFE5E7EB),
                                      ),
                                    ),
                                    child: Row(children: [
                                      Container(
                                        width: 36, height: 36,
                                        decoration: BoxDecoration(
                                          color: esLider
                                              ? const Color(0xFF0A2E5C)
                                              : const Color(0xFF9CA3AF).withValues(alpha: 0.2),
                                          borderRadius: BorderRadius.circular(10),
                                        ),
                                        alignment: Alignment.center,
                                        child: Text(
                                          nombre.isNotEmpty ? nombre[0].toUpperCase() : '?',
                                          style: TextStyle(
                                            fontSize: 14, fontWeight: FontWeight.w800,
                                            color: esLider ? Colors.white : const Color(0xFF6B7280),
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(child: Text(nombre,
                                        style: TextStyle(
                                          fontSize: 13, fontWeight: FontWeight.w600,
                                          color: esLider
                                              ? const Color(0xFF0A2E5C)
                                              : const Color(0xFF374151),
                                        ))),
                                      if (esLider)
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                              horizontal: 8, vertical: 3),
                                          decoration: BoxDecoration(
                                            color: const Color(0xFF0A2E5C),
                                            borderRadius: BorderRadius.circular(20),
                                          ),
                                          child: const Text('Líder',
                                            style: TextStyle(fontSize: 10,
                                                fontWeight: FontWeight.w700,
                                                color: Colors.white)),
                                        ),
                                    ]),
                                  ),
                                );
                              }).toList(),
                            ),
                ),

                const SizedBox(height: 24),

                if (onCargar != null)
                  SizedBox(
                    width: double.infinity, height: 54,
                    child: ElevatedButton.icon(
                      onPressed: onCargar,
                      icon: Icon(status == 'proceso'
                          ? Icons.assignment_outlined : Icons.visibility_outlined),
                      label: Text(
                        status == 'proceso' ? 'Abrir reporte' : 'Ver reporte',
                        style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF0A2E5C),
                        foregroundColor: Colors.white,
                        elevation: 0,
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16)),
                      ),
                    ),
                  )
                else
                  Container(
                    width: double.infinity, height: 54,
                    decoration: BoxDecoration(
                      color: const Color(0xFFF3F4F6),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFE5E7EB)),
                    ),
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.lock_outline_rounded, size: 18, color: Color(0xFF9CA3AF)),
                        SizedBox(width: 8),
                        Text('Solo el líder puede abrir esta orden',
                          style: TextStyle(fontSize: 13, color: Color(0xFF9CA3AF),
                              fontWeight: FontWeight.w500)),
                      ],
                    ),
                  ),

                SizedBox(height: MediaQuery.of(context).padding.bottom + 20),
              ],
            ),
          ),
        ]),
      ),
    );
  }
}

class _OrdenEvaluadaNotifSheet extends StatelessWidget {
  const _OrdenEvaluadaNotifSheet({required this.orden});
  final WorkOrder orden;

  Color _calColor(String? c) {
    switch (c) {
      case 'A': return const Color(0xFF10B981);
      case 'B': return const Color(0xFF3B82F6);
      case 'C': return const Color(0xFFF59E0B);
      default:  return const Color(0xFF9CA3AF);
    }
  }

  @override
  Widget build(BuildContext context) {
    final contratista    = parseContratista(orden.title);
    final subcontratista = parseCampo(orden.description, 'Subcontratista');
    final sitio          = parseCampo(orden.description, 'Sitio');
    final ordenCompra    = parseCampo(orden.description, 'OC');
    final calColor       = _calColor(orden.calificacion);

    return DraggableScrollableSheet(
      initialChildSize: 0.55,
      minChildSize: 0.35,
      maxChildSize: 0.75,
      builder: (_, controller) => Container(
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        ),
        child: ListView(
          controller: controller,
          padding: EdgeInsets.only(
            left: 20, right: 20,
            bottom: MediaQuery.of(context).padding.bottom + 24,
          ),
          children: [
            const SizedBox(height: 12),
            Center(child: Container(width: 40, height: 4,
                decoration: BoxDecoration(color: const Color(0xFFE5E7EB),
                    borderRadius: BorderRadius.circular(2)))),
            const SizedBox(height: 20),

            // Header: sitio + tipo badge + orden #
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(
                    sitio != '—' ? sitio : contratista,
                    style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800,
                        color: Color(0xFF1A2F4E)),
                  ),
                  if (orden.idordenBackend != null) ...[
                    const SizedBox(height: 3),
                    Text('Orden #${orden.idordenBackend}',
                      style: const TextStyle(fontSize: 12, color: Color(0xFF9CA3AF))),
                  ],
                ]),
              ),
              const SizedBox(width: 12),
              _NotifTipoBadge(tipo: orden.tipo),
            ]),

            const SizedBox(height: 20),

            // Calificación card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: calColor.withValues(alpha: 0.07),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: calColor.withValues(alpha: 0.3)),
              ),
              child: Row(children: [
                Container(
                  width: 56, height: 56,
                  decoration: BoxDecoration(
                    color: calColor.withValues(alpha: 0.15),
                    shape: BoxShape.circle,
                    border: Border.all(color: calColor.withValues(alpha: 0.4), width: 2),
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    orden.calificacion ?? '—',
                    style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: calColor),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('Calificación',
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600,
                          color: calColor.withValues(alpha: 0.7), letterSpacing: 0.4)),
                    const SizedBox(height: 2),
                    Text(
                      orden.calificacion == 'A' ? 'Excelente'
                          : orden.calificacion == 'B' ? 'Bueno'
                              : orden.calificacion == 'C' ? 'Regular' : 'Sin calificación',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: calColor),
                    ),
                    if (orden.observacion != null && orden.observacion!.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      Text(orden.observacion!,
                        style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280), height: 1.4)),
                    ],
                  ]),
                ),
              ]),
            ),

            const SizedBox(height: 16),

            // Datos de la orden
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFFF9FAFB),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: const Color(0xFFE5E7EB)),
              ),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Row(children: [
                  Icon(Icons.business_outlined, size: 13, color: Color(0xFF9CA3AF)),
                  SizedBox(width: 5),
                  Text('Datos de la orden',
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700,
                        color: Color(0xFF9CA3AF), letterSpacing: 0.4)),
                ]),
                const SizedBox(height: 10),
                _NotifDetalleRow(label: 'Contratista',    value: contratista),
                const SizedBox(height: 6),
                _NotifDetalleRow(label: 'Subcontratista', value: subcontratista),
                const SizedBox(height: 6),
                _NotifDetalleRow(label: 'Sitio',          value: sitio),
                const SizedBox(height: 6),
                _NotifDetalleRow(label: 'Orden de compra', value: ordenCompra),
              ]),
            ),

            if (orden.supervisorNombre != null && orden.supervisorNombre!.isNotEmpty) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF9FAFB),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: const Color(0xFFE5E7EB)),
                ),
                child: Row(children: [
                  Container(
                    width: 36, height: 36,
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                          colors: [Color(0xFF0A2E5C), Color(0xFF1A5FA8)]),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      orden.supervisorNombre![0].toUpperCase(),
                      style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800,
                          color: Colors.white),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      const Text('Supervisor',
                        style: TextStyle(fontSize: 11, color: Color(0xFF9CA3AF),
                            fontWeight: FontWeight.w600)),
                      Text(orden.supervisorNombre!,
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700,
                            color: Color(0xFF1A2F4E))),
                    ]),
                  ),
                ]),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _EvaluacionNotifSheet extends StatelessWidget {
  const _EvaluacionNotifSheet({required this.dato});

  final Map<String, dynamic> dato;

  Color _calificacionColor(String? cal) {
    switch (cal) {
      case 'A': return const Color(0xFF10B981);
      case 'B': return const Color(0xFF3B82F6);
      case 'C': return const Color(0xFFF59E0B);
      default:  return const Color(0xFF9CA3AF);
    }
  }

  @override
  Widget build(BuildContext context) {
    final tipo        = (dato['strtipo']                  as String?) ?? 'inspeccion';
    final tipoColor   = orderTipoColor(tipo);
    final calificacion = dato['strcalificacion']          as String?;
    final calColor    = _calificacionColor(calificacion);
    final observacion = dato['strobservacionevaluacion']  as String?;
    final supervisor  = dato['nombresupervisor']          as String?;
    final sitio       = dato['strsitio']                  as String?;
    final contratista = dato['strcontratista']            as String?;
    final ordenCompra = dato['strordencompra']            as String?;

    Widget fila(IconData icon, String label, String? value) {
      if (value == null || value.isEmpty) return const SizedBox.shrink();
      return Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(icon, size: 15, color: const Color(0xFF9EAFC2)),
          const SizedBox(width: 10),
          SizedBox(width: 100,
            child: Text(label,
              style: const TextStyle(fontSize: 12, color: Color(0xFF9EAFC2),
                  fontWeight: FontWeight.w500))),
          Expanded(child: Text(value,
            style: const TextStyle(fontSize: 12, color: Color(0xFF1A2F4E),
                fontWeight: FontWeight.w600))),
        ]),
      );
    }

    return DraggableScrollableSheet(
      initialChildSize: 0.55,
      minChildSize: 0.35,
      maxChildSize: 0.88,
      builder: (_, controller) => Container(
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(children: [
          const SizedBox(height: 12),
          Center(child: Container(width: 40, height: 4,
              decoration: BoxDecoration(color: const Color(0xFFE5E7EB),
                  borderRadius: BorderRadius.circular(2)))),
          const SizedBox(height: 16),

          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (sitio != null && sitio.isNotEmpty)
                    Text(sitio,
                      style: const TextStyle(fontSize: 17,
                          fontWeight: FontWeight.w800, color: Color(0xFF1A2F4E))),
                  const SizedBox(height: 6),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: tipoColor.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: tipoColor.withValues(alpha: 0.3)),
                    ),
                    child: Text(orderTipoLabel(tipo),
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700,
                          color: tipoColor)),
                  ),
                ],
              )),
              const SizedBox(width: 12),
              Container(
                width: 56, height: 56,
                decoration: BoxDecoration(
                  color: calColor.withValues(alpha: 0.12),
                  shape: BoxShape.circle,
                  border: Border.all(color: calColor.withValues(alpha: 0.4), width: 2),
                ),
                child: Center(
                  child: calificacion != null
                      ? Text(calificacion,
                          style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900,
                              color: calColor))
                      : Icon(Icons.star_outline_rounded, color: calColor, size: 24),
                ),
              ),
            ]),
          ),

          const SizedBox(height: 16),

          Expanded(
            child: ListView(controller: controller,
              padding: const EdgeInsets.symmetric(horizontal: 20),
              children: [
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF9FAFB),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: const Color(0xFFE5E7EB)),
                  ),
                  child: Column(children: [
                    fila(Icons.location_on_outlined,   'Sitio',           sitio),
                    fila(Icons.business_outlined,       'Contratista',     contratista),
                    fila(Icons.receipt_long_outlined,   'Orden de compra', ordenCompra),
                  ]),
                ),

                if (observacion != null && observacion.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  const Text('OBSERVACIÓN',
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700,
                        color: Color(0xFF9EAFC2), letterSpacing: 0.8)),
                  const SizedBox(height: 8),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF9FAFB),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFFE5E7EB)),
                    ),
                    child: Text(observacion,
                      style: const TextStyle(fontSize: 13, color: Color(0xFF374151),
                          height: 1.5)),
                  ),
                ],

                if (supervisor != null && supervisor.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  const Text('SUPERVISOR',
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700,
                        color: Color(0xFF9EAFC2), letterSpacing: 0.8)),
                  const SizedBox(height: 8),
                  Row(children: [
                    Container(
                      width: 36, height: 36,
                      decoration: BoxDecoration(
                        color: const Color(0xFF0A2E5C).withValues(alpha: 0.08),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.person_outline_rounded,
                          size: 18, color: Color(0xFF0A2E5C)),
                    ),
                    const SizedBox(width: 10),
                    Text(supervisor,
                      style: const TextStyle(fontSize: 13,
                          color: Color(0xFF1A2F4E), fontWeight: FontWeight.w600)),
                  ]),
                ],

                SizedBox(height: MediaQuery.of(context).padding.bottom + 24),
              ],
            ),
          ),
        ]),
      ),
    );
  }
}
