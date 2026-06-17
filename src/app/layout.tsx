import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'AutoRank - Rankings Automáticos en Tiempo Real',
  description: 'Descubre los rankings automáticos actualizados de las ciudades más seguras, países con mejores salarios, universidades mejor valoradas y más.',
  openGraph: {
    title: 'AutoRank - Rankings Automáticos en Tiempo Real',
    description: 'Rankings globales objetivos de países, ciudades y universidades basados en datos y actualizados continuamente.',
    type: 'website',
    locale: 'es_ES',
    url: 'https://autorank.local',
    siteName: 'AutoRank',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning className="h-full antialiased">
      <head>
        {/* Script inline para activar modo oscuro antes de la hidratación y evitar parpadeos */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const storedTheme = localStorage.getItem('theme');
                if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
