import { Award, Compass, Heart, Shield, Globe, Database, Eye, FileText, Code2, Users } from 'lucide-react';

export const metadata = {
  title: 'Sobre Nosotros - AutoRank',
  description: 'Conoce la misión de AutoRank de proporcionar rankings mundiales objetivos e históricos estructurados a partir de datos estadísticos fiables.',
};

export default function Page() {
  const values = [
    {
      icon: <Shield className="w-6 h-6 text-primary" />,
      title: 'Transparencia y Rigor',
      description: 'Todos nuestros datos provienen de fuentes oficiales y públicas contrastadas, como la OCDE, el Banco Mundial y clasificaciones mundiales reconocidas.',
    },
    {
      icon: <Compass className="w-6 h-6 text-accent" />,
      title: 'Objetividad Plena',
      description: 'Eliminamos el sesgo de opinión. Los rankings se calculan y ordenan algorítmicamente en base a las puntuaciones brutas de cada entidad.',
    },
    {
      icon: <Heart className="w-6 h-6 text-accent-cyan" />,
      title: 'Enfoque en el Usuario',
      description: 'Diseñamos interfaces fluidas y rápidas para que puedas comparar cualquier país, ciudad o universidad de manera comprensible.',
    },
  ];

  const stats = [
    { icon: <Globe className="w-6 h-6 text-primary" />, value: '190+', label: 'Países Monitorizados' },
    { icon: <Database className="w-6 h-6 text-accent" />, value: '100+', label: 'Entidades Indexadas' },
    { icon: <Eye className="w-6 h-6 text-accent-cyan" />, value: '50,000+', label: 'Consultas Mensuales' },
    { icon: <FileText className="w-6 h-6 text-emerald-400" />, value: '20+', label: 'Rankings Oficiales' },
  ];

  const team = [
    {
      name: 'Dario Senior',
      role: 'Lead Full-Stack Developer',
      bio: 'Arquitecto de software especializado en el ecosistema Next.js, React y base de datos de alto rendimiento.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
    },
    {
      name: 'Elena Rostova',
      role: 'Head of Data Science',
      bio: 'Especialista en extracción y procesamiento de datos macroeconómicos, encargada de la fiabilidad de nuestros índices.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    },
    {
      name: 'Marcus Vance',
      role: 'Product Designer',
      bio: 'Creador de la identidad visual de AutoRank, obsesionado con el minimalismo, micro-interacciones y la experiencia de usuario.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
    },
  ];

  return (
    <div className="flex flex-col gap-20 md:gap-28 py-6 relative">
      {/* Luces de fondo decorativas */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-accent/10 blur-[120px] pointer-events-none -z-10" />

      {/* 1. Hero / Introducción */}
      <section className="text-center max-w-4xl mx-auto flex flex-col gap-6 items-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-xs font-bold text-accent">
          <Award className="w-3.5 h-3.5" />
          <span>Nuestra Misión</span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-none text-foreground">
          Democratizando el Acceso a{' '}
          <span className="bg-gradient-to-r from-primary via-accent to-accent-cyan bg-clip-text text-transparent">
            Datos Mundiales Reales
          </span>
        </h1>
        
        <p className="text-lg text-muted leading-relaxed max-w-2xl mt-2">
          AutoRank nació con la idea de unificar estadísticas dispersas en una sola plataforma intuitiva y automatizada, libre de sesgos de opinión.
        </p>
      </section>

      {/* 2. Estadísticas de Impacto (Estilo Llamativo) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto w-full">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-3 relative overflow-hidden group hover:-translate-y-1 transition-transform"
          >
            <div className="p-3 bg-muted-background/40 border border-border rounded-xl group-hover:scale-110 transition-transform">
              {stat.icon}
            </div>
            <div>
              <div className="text-3xl font-extrabold tracking-tight text-foreground bg-gradient-to-r from-primary to-accent-cyan bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-xs font-bold text-muted mt-1 uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* 3. Nuestros Valores */}
      <section className="flex flex-col gap-12">
        <div className="text-center flex flex-col gap-3">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Los pilares de AutoRank
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Garantizamos la máxima integridad en cada indicador de nuestra plataforma.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((val, idx) => (
            <div
              key={idx}
              className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden group hover:border-primary/40 transition-colors"
            >
              <div className="p-3 bg-muted-background/50 border border-border rounded-xl w-fit">
                {val.icon}
              </div>
              <h3 className="text-lg font-bold text-foreground">
                {val.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {val.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Equipo del Proyecto */}
      <section className="flex flex-col gap-12">
        <div className="text-center flex flex-col gap-3">
          <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center justify-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            El Equipo detrás del Proyecto
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Especialistas dedicados a la ingeniería de software y el análisis estadístico de datos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {team.map((member, i) => (
            <div
              key={i}
              className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center gap-4 hover:border-accent/40 transition-colors"
            >
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-accent p-1 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-full h-full object-cover rounded-full border-2 border-background"
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">{member.name}</h3>
                <span className="text-xs font-semibold text-primary px-2.5 py-0.5 bg-primary/10 border border-primary/20 rounded-full inline-block mt-1">
                  {member.role}
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Tecnología */}
      <section className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col gap-3 max-w-xl text-left">
          <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Code2 className="w-5.5 h-5.5 text-accent-cyan animate-pulse" />
            Stack de Desarrollo Moderno
          </h3>
          <p className="text-sm text-muted leading-relaxed">
            AutoRank está construido bajo tecnologías líderes en la web que garantizan velocidad extrema y una estructura sólida para escalar: Next.js 15, React, TypeScript, TailwindCSS, Prisma ORM y PostgreSQL.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {['Next.js 15', 'React', 'TypeScript', 'Tailwind', 'Prisma', 'PostgreSQL'].map((tech) => (
            <span
              key={tech}
              className="px-3.5 py-1.5 bg-muted-background border border-border text-xs font-bold text-foreground rounded-xl"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
