'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, Eye, EyeOff, Loader2, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

export default function Page() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        // Esperar un momento para que el usuario aprecie el estado de éxito
        setTimeout(() => {
          router.push('/');
          router.refresh(); // Refrescar para actualizar navbar
        }, 1200);
      } else {
        setError(data.error || 'Ocurrió un error inesperado');
      }
    } catch (err) {
      setError('Error de conexión con el servidor. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Círculos de luz flotantes decorativos (No-Genérico) */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-[100px] pointer-events-none -z-10 animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-accent/10 blur-[100px] pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '-10s' }} />

      <div 
        className="max-w-md w-full space-y-8 glass-panel p-8 rounded-3xl relative z-10 opacity-0 animate-fade-in-up"
        style={{ animationDelay: '0.15s' }}
      >
        
        {/* Cabecera del Formulario */}
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-2xl bg-primary/10 text-primary mb-4 border border-primary/20">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
            ¡Hola de nuevo!
          </h2>
          <p className="mt-2 text-sm text-muted">
            Inicia sesión para ver tu panel de rankings personalizados.
          </p>
        </div>

        {/* Alertas de Estado */}
        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-2xl flex items-start gap-3 animate-in slide-in-from-top-2 duration-150">
            <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            <span className="text-xs font-semibold text-foreground leading-relaxed">{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 bg-success/10 border border-success/20 rounded-2xl flex items-start gap-3 animate-in slide-in-from-top-2 duration-150">
            <CheckCircle className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <span className="text-xs font-bold text-foreground leading-relaxed">
              Autenticado correctamente. Redirigiendo...
            </span>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            
            {/* Campo Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email-address" className="text-xs font-bold uppercase tracking-wider text-muted px-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@autorank.com"
                  className="w-full pl-11 pr-4 py-3 bg-muted-background/40 text-foreground border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium text-sm placeholder-muted/50"
                  disabled={isLoading || success}
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted" />
              </div>
            </div>

            {/* Campo Contraseña */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted px-1">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-muted-background/40 text-foreground border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium text-sm placeholder-muted/50"
                  disabled={isLoading || success}
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
                  disabled={isLoading || success}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

          </div>

          {/* Información de credenciales de demo (Estilo Llamativo) */}
          <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-foreground">Credenciales de prueba:</p>
              <p className="text-muted">admin@autorank.com / admin123</p>
            </div>
            <span className="px-2 py-1 bg-primary/15 border border-primary/20 rounded-md font-extrabold text-[10px] text-primary uppercase tracking-wide">
              Demo MVP
            </span>
          </div>

          {/* Botón Submit */}
          <div>
            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-primary-foreground bg-gradient-to-r from-primary to-accent hover:opacity-90 active:scale-98 transition-all focus:outline-none focus:ring-4 focus:ring-primary/25 cursor-pointer shadow-lg shadow-primary/25 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Iniciando sesión...
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </div>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs font-semibold text-muted hover:text-primary transition-colors">
            Volver a la página principal
          </Link>
        </div>

      </div>
    </div>
  );
}
