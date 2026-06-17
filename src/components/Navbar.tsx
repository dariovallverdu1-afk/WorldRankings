'use client';

import Link from 'next/link';
import { Award, Layers, LogIn, LogOut, User, Sparkles, Scale, Sliders } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useState, useEffect } from 'react';

interface UserSession {
  name: string;
  email: string;
  avatarUrl: string;
  role: string;
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [session, setSession] = useState<{ authenticated: boolean; user: UserSession | null }>({
    authenticated: false,
    user: null,
  });

  // Verificar la sesión al montar el componente
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session');
        if (res.ok) {
          const data = await res.json();
          setSession(data);
        }
      } catch (err) {
        console.error('Error verificando sesión en Navbar:', err);
      }
    };
    
    checkSession();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setSession({ authenticated: false, user: null });
        window.location.reload(); // Recargar la página para re-renderizar datos
      }
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  const categories = [
    { name: 'Educación', href: '/?category=educacion' },
    { name: 'Calidad de Vida', href: '/?category=calidad-de-vida' },
    { name: 'Economía', href: '/?category=economia' },
    { name: 'Salud', href: '/?category=salud' },
    { name: 'Seguridad', href: '/?category=seguridad-y-turismo' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-lg border-b border-border transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logotipo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-primary/10 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-sm group-hover:shadow-primary/25">
            <Award className="w-5.5 h-5.5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-foreground bg-gradient-to-r from-primary via-accent to-accent-cyan bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
            AutoRank
          </span>
        </Link>

        {/* Navegación Desktop */}
        <nav className="hidden md:flex items-center gap-6">
          <div className="relative group">
            <button className="flex items-center gap-1.5 text-sm font-bold text-muted hover:text-foreground transition-colors py-2 cursor-pointer">
              <Layers className="w-4 h-4 text-primary" />
              Categorías
            </button>
            <div className="absolute top-full right-0 mt-1 w-48 bg-card border border-border rounded-xl shadow-xl py-1.5 hidden group-hover:block animate-in fade-in slide-in-from-top-1 duration-150">
              {categories.map((cat) => (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className="block px-4 py-2 text-sm text-foreground hover:bg-muted-background hover:text-primary transition-colors font-semibold"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
          
          <Link
            href="/comparar"
            className="text-sm font-bold text-muted hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Scale className="w-4 h-4 text-accent" />
            Comparador
          </Link>

          <Link
            href="/calculadora"
            className="text-sm font-bold text-muted hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <Sliders className="w-4 h-4 text-primary" />
            Calculadora
          </Link>

          <Link
            href="/sobre-nosotros"
            className="text-sm font-bold text-muted hover:text-foreground transition-colors"
          >
            Sobre Nosotros
          </Link>
          <Link
            href="/api-docs"
            className="text-sm font-bold text-muted hover:text-foreground transition-colors"
          >
            API
          </Link>
        </nav>

        {/* Acciones del Navbar */}
        <div className="flex items-center gap-4">
          <ThemeToggle />
          
          {/* Si está autenticado, muestra el perfil y botón de Logout */}
          {session.authenticated && session.user ? (
            <div className="hidden md:flex items-center gap-3 pl-2 border-l border-border">
              <div className="flex items-center gap-2">
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent p-0.5 shadow">
                  <div className="w-full h-full rounded-full bg-card overflow-hidden flex items-center justify-center">
                    {session.user.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={session.user.avatarUrl} alt={session.user.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-4 h-4 text-primary" />
                    )}
                  </div>
                </div>
                {/* Nombre de Usuario y Rol */}
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-foreground leading-tight">
                    {session.user.name}
                  </span>
                  <span className="text-[9px] font-semibold text-muted uppercase tracking-wider leading-none flex items-center gap-0.5 mt-0.5">
                    <Sparkles className="w-2 h-2 text-accent" />
                    {session.user.role}
                  </span>
                </div>
              </div>

              {/* Botón Logout */}
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-danger/10 hover:bg-danger hover:text-white transition-all text-danger duration-200 cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-foreground bg-muted-background hover:bg-border border border-border hover:border-muted transition-all active:scale-97 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-primary" />
              Iniciar Sesión
            </Link>
          )}

          {/* Botón menú móvil */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 md:hidden rounded-lg bg-muted-background hover:bg-border text-foreground transition-colors cursor-pointer"
            aria-label="Abrir menú"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menú Móvil */}
      {isMenuOpen && (
        <div className="md:hidden border-b border-border bg-card animate-in slide-in-from-top duration-200">
          <div className="px-3 pt-2 pb-4 space-y-2">
            <div>
              <div className="px-3 py-1.5 text-xs font-bold text-muted uppercase tracking-wider">
                Categorías
              </div>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={cat.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-bold text-foreground hover:bg-muted-background hover:text-primary transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="border-t border-border pt-2 flex flex-col gap-1">
              <Link
                href="/comparar"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-bold text-foreground hover:bg-muted-background hover:text-primary transition-colors"
              >
                Comparador
              </Link>
              <Link
                href="/calculadora"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-bold text-foreground hover:bg-muted-background hover:text-primary transition-colors"
              >
                Calculadora
              </Link>
              <Link
                href="/sobre-nosotros"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-bold text-foreground hover:bg-muted-background hover:text-primary transition-colors"
              >
                Sobre Nosotros
              </Link>
            </div>

            {/* Sesión en Móvil */}
            <div className="border-t border-border pt-3">
              {session.authenticated && session.user ? (
                <div className="flex items-center justify-between px-3 py-2 bg-muted-background/30 rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent p-0.5">
                      <div className="w-full h-full rounded-full bg-card overflow-hidden flex items-center justify-center">
                        {session.user.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={session.user.avatarUrl} alt={session.user.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-4 h-4 text-primary" />
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-bold text-foreground leading-tight">{session.user.name}</span>
                      <span className="text-[9px] font-semibold text-muted uppercase tracking-wider leading-none mt-0.5">{session.user.role}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="p-2 rounded-lg text-danger hover:bg-danger/10 transition-colors"
                  >
                    <LogOut className="w-4.5 h-4.5" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-sm font-bold text-foreground bg-muted-background hover:bg-border border border-border transition-all"
                >
                  <LogIn className="w-4.5 h-4.5 text-primary" />
                  Iniciar Sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
