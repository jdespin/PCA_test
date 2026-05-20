import 'package:flutter/material.dart';
import '../auth_guard.dart';
import '../../features/splash/splash_screen.dart';
import '../../features/auth/login_screen.dart';
import '../../ui/pages/application.dart';
import '../../ui/pages/ordenes_list_page.dart';

class AppRoutes {
  static const splash      = '/splash';
  static const login       = '/login';
  static const home        = '/home';
  static const proceso     = '/ordenes/proceso';
  static const finalizadas = '/ordenes/finalizadas';
  static const evaluadas   = '/ordenes/evaluadas';

  static Map<String, WidgetBuilder> get routes => {
    splash:      (_) => const SplashScreen(),
    login:       (_) => const LoginScreen(),
    home:        (_) => const AuthGuard(child: Application()),
    proceso:     (_) => const AuthGuard(child: OrdenesListPage(status: 'proceso')),
    finalizadas: (_) => const AuthGuard(child: OrdenesListPage(status: 'finalizada')),
    evaluadas:   (_) => const AuthGuard(child: OrdenesListPage(status: 'evaluada')),
  };
}
