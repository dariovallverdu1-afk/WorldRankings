import { Award } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-card border-t border-border mt-auto transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Marca */}
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
            <Award className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-foreground tracking-tight">
            AutoRank
          </span>
        </div>

        {/* Copy y Créditos */}
        <p className="text-sm text-muted text-center md:text-left">
          &copy; {new Date().getFullYear()} AutoRank MVP. Todos los derechos reservados.
        </p>

        {/* Enlaces de pie de página */}
        <div className="flex items-center gap-6 text-sm font-semibold text-muted">
          <Link href="/" className="hover:text-foreground transition-colors">
            Inicio
          </Link>
          <Link href="/sobre-nosotros" className="hover:text-foreground transition-colors">
            Sobre Nosotros
          </Link>
          <Link href="/api-docs" className="hover:text-foreground transition-colors">
            API
          </Link>
        </div>

      </div>
    </footer>
  );
}
