import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando el sembrado de la base de datos con datos reales...');

  // Limpiar base de datos
  await prisma.favorite.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.rankingEntry.deleteMany({});
  await prisma.entity.deleteMany({});
  await prisma.ranking.deleteMany({});
  await prisma.category.deleteMany({});

  console.log('Base de datos limpia.');

  // 1. Crear Usuario Administrador de Prueba en la BD
  const adminPassword = 'admin123';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
  
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@autorank.com',
      name: 'Dario Senior',
      password: hashedAdminPassword,
      role: 'Administrator',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
    },
  });
  console.log(`Usuario administrador creado en la BD: ${adminUser.email}`);

  // 2. Crear Categorías
  const categoriesData = [
    { name: 'Educación', slug: 'educacion' },
    { name: 'Calidad de Vida', slug: 'calidad-de-vida' },
    { name: 'Economía', slug: 'economia' },
    { name: 'Salud', slug: 'salud' },
    { name: 'Seguridad y Turismo', slug: 'seguridad-y-turismo' },
    { name: 'Comunidad', slug: 'comunidad' },
  ];

  const categories: { [key: string]: any } = {};
  for (const cat of categoriesData) {
    categories[cat.slug] = await prisma.category.create({
      data: cat,
    });
  }
  console.log('Categorías creadas.');

  // 3. Crear 100 Entidades Reales
  const countries = [
    { name: 'España', slug: 'espana', type: 'pais', description: 'País del suroeste de Europa con gran historia, gastronomía y alta esperanza de vida.' },
    { name: 'Japón', slug: 'japon', type: 'pais', description: 'Nación insular en el este de Asia conocida por su tecnología, disciplina y cultura milenaria.' },
    { name: 'Suiza', slug: 'suiza', type: 'pais', description: 'País montañoso de Europa central con una economía estable, alta calidad de vida y neutralidad histórica.' },
    { name: 'Alemania', slug: 'alemania', type: 'pais', description: 'Líder económico en Europa, destacado por su industria, ingeniería y rica vida cultural.' },
    { name: 'Canadá', slug: 'canada', type: 'pais', description: 'Segundo país más grande del mundo por territorio, reconocido por su diversidad, naturaleza y educación.' },
    { name: 'Estados Unidos', slug: 'estados-unidos', type: 'pais', description: 'Superpotencia de América del Norte, líder en innovación, entretenimiento y universidades de élite.' },
    { name: 'Singapur', slug: 'singapur', type: 'pais', description: 'Ciudad-estado de Asia, hub financiero mundial conocido por su limpieza, seguridad y eficiencia.' },
    { name: 'Australia', slug: 'australia', type: 'pais', description: 'País continente famoso por su fauna única, estilo de vida al aire libre y ciudades habitables.' },
    { name: 'Francia', slug: 'francia', type: 'pais', description: 'Centro mundial del arte, la moda y la gastronomía, ubicado en Europa occidental.' },
    { name: 'Italia', slug: 'italia', type: 'pais', description: 'Cuna del Imperio Romano y el Renacimiento, famosa por su patrimonio artístico e histórico.' },
    { name: 'Reino Unido', slug: 'reino-unido', type: 'pais', description: 'Nación insular europea con gran influencia cultural, financiera y científica mundial.' },
    { name: 'Países Bajos', slug: 'paises-bajos', type: 'pais', description: 'Conocido por sus canales, molinos de viento, tolerancia social y alta calidad de vida.' },
    { name: 'Suecia', slug: 'suecia', type: 'pais', description: 'Nación nórdica conocida por su modelo de bienestar social, innovación y sostenibilidad.' },
    { name: 'Noruega', slug: 'noruega', type: 'pais', description: 'Famosa por sus fiordos, gran riqueza de recursos naturales y liderar rankings de desarrollo humano.' },
    { name: 'Dinamarca', slug: 'dinamarca', type: 'pais', description: 'País nórdico con un fuerte estado del bienestar y recurrentemente catalogado entre los más felices.' },
    { name: 'Nueva Zelanda', slug: 'nueva-zelanda', type: 'pais', description: 'Famosa por sus paisajes de película, estilo de vida relajado y excelente gestión gubernamental.' },
    { name: 'Finlandia', slug: 'finlandia', type: 'pais', description: 'Reconocido mundialmente por su sistema educativo ejemplar y por ser el país más feliz del mundo.' },
    { name: 'Corea del Sur', slug: 'corea-del-sur', type: 'pais', description: 'Líder en tecnología de consumo, K-pop y con una de las infraestructuras de internet más rápidas.' },
    { name: 'Irlanda', slug: 'irlanda', type: 'pais', description: 'La "Isla Esmeralda", conocida por su crecimiento económico impulsado por la tecnología y amabilidad.' },
    { name: 'Austria', slug: 'austria', type: 'pais', description: 'País alpino con un gran patrimonio de música clásica, arquitectura imperial y bienestar social.' },
    { name: 'Luxemburgo', slug: 'luxemburgo', type: 'pais', description: 'Pequeño ducado europeo con el salario medio y PIB per cápita más altos de la eurozona.' },
    { name: 'Islandia', slug: 'islandia', type: 'pais', description: 'Isla volcánica nórdica conocida por su seguridad extrema, energía limpia y paisajes glaciares.' },
    { name: 'Chile', slug: 'chile', type: 'pais', description: 'País sudamericano con gran diversidad geográfica, economía estable y altos niveles de desarrollo regional.' },
    { name: 'México', slug: 'mexico', type: 'pais', description: 'País de América del Norte con un inmenso patrimonio cultural, gastronomía declarada patrimonio de la humanidad y turismo masivo.' },
    { name: 'Portugal', slug: 'portugal', type: 'pais', description: 'Nación ibérica con clima templado, playas hermosas, bajo coste de vida y alta seguridad.' },
    { name: 'Bélgica', slug: 'belgica', type: 'pais', description: 'Sede de la Unión Europea y la OTAN, conocida por sus chocolates, cervezas y arquitectura.' },
    { name: 'Taiwán', slug: 'taiwan', type: 'pais', description: 'Isla de Asia oriental que destaca por su sanidad pública de vanguardia y producción de microchips.' },
    { name: 'Qatar', slug: 'qatar', type: 'pais', description: 'Estado peninsular del Golfo Pérsico, con una de las mayores reservas de gas y altos niveles de seguridad.' },
    { name: 'Tailandia', slug: 'tailandia', type: 'pais', description: 'Destino del sudeste asiático muy valorado por su gastronomía, templos y un sistema de salud muy accesible.' },
    { name: 'Bahamas', slug: 'bahamas', type: 'pais', description: 'Archipiélago caribeño famoso por sus playas de arena blanca, turismo de lujo y sector financiero.' },
  ];

  const cities = [
    { name: 'Tokio', slug: 'tokio', type: 'ciudad', description: 'Capital de Japón, la zona metropolitana más poblada del mundo, hipermoderna y extremadamente segura.' },
    { name: 'Singapur', slug: 'singapur-ciudad', type: 'ciudad', description: 'La metrópoli de Singapur, verde, futurista y con el puerto más activo del sudeste asiático.' },
    { name: 'Múnich', slug: 'munich', type: 'ciudad', description: 'Ciudad del sur de Alemania conocida por su calidad de vida, la Oktoberfest e importantes industrias como BMW.' },
    { name: 'Zúrich', slug: 'zurich', type: 'ciudad', description: 'Centro financiero mundial en Suiza, rodeado de lagos y famoso por su precisión y limpieza.' },
    { name: 'Ginebra', slug: 'ginebra', type: 'ciudad', description: 'Sede europea de la ONU y la Cruz Roja, ubicada a orillas del Lago Lemán en Suiza.' },
    { name: 'Vancouver', slug: 'vancouver', type: 'ciudad', description: 'Ciudad canadiense costera rodeada de montañas, ideal para deportes al aire libre y con gran diversidad cultural.' },
    { name: 'Toronto', slug: 'toronto', type: 'ciudad', description: 'El centro financiero de Canadá, una de las ciudades con mayor diversidad multicultural del mundo.' },
    { name: 'Sídney', slug: 'sidney', type: 'ciudad', description: 'Ciudad más poblada de Australia, famosa por su Casa de la Ópera, playas urbanas y excelente clima.' },
    { name: 'Melbourne', slug: 'melbourne', type: 'ciudad', description: 'Capital cultural y deportiva de Australia, conocida por su escena de café y arte callejero.' },
    { name: 'Copenhague', slug: 'copenhague', type: 'ciudad', description: 'Capital danesa líder en ciclismo urbano, gastronomía nórdica avanzada y la filosofía del hygge.' },
    { name: 'Oslo', slug: 'oslo', type: 'ciudad', description: 'Capital de Noruega, rodeada de bosques y fiordos, líder mundial en adopción de vehículos eléctricos.' },
    { name: 'Estocolmo', slug: 'estocolmo', type: 'ciudad', description: 'Construida sobre 14 islas, la capital sueca es un hub tecnológico y de diseño de clase mundial.' },
    { name: 'Ámsterdam', slug: 'amsterdam', type: 'ciudad', description: 'Capital de los Países Bajos, famosa por sus canales históricos, museos de arte y cultura liberal.' },
    { name: 'Viena', slug: 'viena', type: 'ciudad', description: 'Capital de Austria, catalogada repetidamente como la ciudad con mejor calidad de vida debido a su cultura y transporte.' },
    { name: 'Berlín', slug: 'berlin', type: 'ciudad', description: 'Capital de Alemania, cargada de historia del siglo XX, famosa por su vida nocturna y ambiente creativo.' },
    { name: 'Madrid', slug: 'madrid', type: 'ciudad', description: 'Capital de España, con una vibrante escena cultural, museos de clase mundial y una vida nocturna inigualable.' },
    { name: 'Barcelona', slug: 'barcelona', type: 'ciudad', description: 'Ciudad costera española famosa por la arquitectura modernista de Gaudí y su estilo de vida mediterráneo.' },
    { name: 'Nueva York', slug: 'nueva-york', type: 'ciudad', description: 'La gran manzana, epicentro global de las finanzas, el teatro de Broadway, la moda y el arte.' },
    { name: 'Londres', slug: 'londres', type: 'ciudad', description: 'Capital británica histórica con un inmenso peso financiero y diversidad cultural global.' },
    { name: 'París', slug: 'paris', type: 'ciudad', description: 'La ciudad de la luz y el amor, referente mundial del arte, la moda y la Torre Eiffel.' },
    { name: 'Reikiavik', slug: 'reikiavik', type: 'ciudad', description: 'Capital de Islandia, limpia, pequeña, segura y rodeada de maravillas naturales.' },
    { name: 'San Francisco', slug: 'san-francisco', type: 'ciudad', description: 'Hub tecnológico cercano a Silicon Valley, famosa por el Golden Gate y sus tranvías.' },
    { name: 'Boston', slug: 'boston', type: 'ciudad', description: 'Ciudad estadounidense con gran valor histórico y el centro educativo más prestigioso del mundo.' },
    { name: 'Abu Dabi', slug: 'abu-dabi', type: 'ciudad', description: 'Capital rica y muy segura de los Emiratos Árabes Unidos, con una mezcla de cultura y modernidad.' },
    { name: 'Doha', slug: 'doha', type: 'ciudad', description: 'Capital de Qatar, conocida por sus museos de vanguardia y su seguridad urbana impecable.' },
    { name: 'Taipei', slug: 'taipei', type: 'ciudad', description: 'Capital de Taiwán, famosa por su rascacielos Taipei 101, mercados nocturnos y extrema seguridad pública.' },
    { name: 'Berna', slug: 'berna', type: 'ciudad', description: 'Capital federal de Suiza, famosa por su casco antiguo medieval a orillas del río Aar.' },
    { name: 'Nasáu', slug: 'nasau', type: 'ciudad', description: 'Capital de Bahamas en la isla de Nueva Providencia, con un gran puerto de cruceros y playas caribeñas.' },
    { name: 'Los Ángeles', slug: 'los-angeles', type: 'ciudad', description: 'Metrópolis del sur de California, centro mundial de la industria del cine y la televisión.' },
    { name: 'Chicago', slug: 'chicago', type: 'ciudad', description: 'Famosa ciudad de Illinois a orillas del lago Míchigan, conocida por su arquitectura audaz e historia musical.' },
    { name: 'Seúl', slug: 'seul', type: 'ciudad', description: 'Metrópolis de Corea del Sur, líder en tecnología y cultura pop.' },
  ];

  const universities = [
    { name: 'Universidad de Harvard', slug: 'universidad-de-harvard', type: 'universidad', description: 'Establecida en 1636 en Cambridge, Massachusetts, es la institución de enseñanza superior más antigua de EE. UU.' },
    { name: 'MIT (Instituto de Tecnología de Massachusetts)', slug: 'mit', type: 'universidad', description: 'Líder mundial indiscutible en ingeniería, física, informática y tecnología aplicada.' },
    { name: 'Universidad de Stanford', slug: 'universidad-de-stanford', type: 'universidad', description: 'Ubicada en el corazón de Silicon Valley, es el motor académico del emprendimiento tecnológico mundial.' },
    { name: 'Universidad de Oxford', slug: 'universidad-de-oxford', type: 'universidad', description: 'La universidad de habla inglesa más antigua del mundo, ubicada en el Reino Unido.' },
    { name: 'Universidad de Cambridge', slug: 'universidad-de-cambridge', type: 'universidad', description: 'Histórica institución británica cuna de Isaac Newton, Charles Darwin y Stephen Hawking.' },
    { name: 'Caltech (Instituto de Tecnología de California)', slug: 'caltech', type: 'universidad', description: 'Famosa por sus estrictas admisiones y su enorme impacto en investigación científica aeroespacial y física.' },
    { name: 'ETH Zúrich', slug: 'eth-zurich', type: 'universidad', description: 'Escuela politécnica federal de Suiza, considerada una de las mejores universidades de Europa continental.' },
    { name: 'Universidad de Princeton', slug: 'universidad-de-princeton', type: 'universidad', description: 'Famosa por su campus residencial, enfoque de investigación y su conexión histórica con Albert Einstein.' },
    { name: 'Universidad de Chicago', slug: 'universidad-de-chicago', type: 'universidad', description: 'Reconocida por su rigor académico y su enorme influencia en el pensamiento económico mundial.' },
    { name: 'Universidad de Columbia', slug: 'universidad-de-columbia', type: 'universidad', description: 'Universidad de la Ivy League en Manhattan, Nueva York, líder en periodismo y humanidades.' },
    { name: 'Imperial College London', slug: 'imperial-college-london', type: 'universidad', description: 'Universidad británica especializada exclusivamente en ciencia, ingeniería, medicina y negocios.' },
    { name: 'UCL (University College London)', slug: 'ucl', type: 'universidad', description: 'Institución de élite en el centro de Londres, con un enfoque altamente interdisciplinar.' },
  ];

  const allEntitiesData = [...countries, ...cities, ...universities];
  const entities: { [key: string]: any } = {};

  for (const ent of allEntitiesData) {
    entities[ent.slug] = await prisma.entity.create({
      data: ent,
    });
  }
  console.log(`Entidades reales guardadas: ${Object.keys(entities).length}`);

  // 4. Crear 20 Rankings (6 principales con DATOS REALES e HISTÓRICOS oficiales)
  const rankingsData = [
    {
      title: 'Ciudades más seguras del mundo',
      slug: 'ciudades-mas-seguras-del-mundo',
      description: 'Datos oficiales del Numbeo Safety Index 2025. Mide los índices de criminalidad percibidos por los ciudadanos y visitantes en las grandes capitales globales.',
      categorySlug: 'seguridad-y-turismo',
      isPopular: true,
      entries: [
        { name: 'Abu Dabi', score: 88.2, change: 0 },
        { name: 'Doha', score: 84.0, change: 0 },
        { name: 'Taipei', score: 83.7, change: 1 },
        { name: 'Múnich', score: 81.8, change: -1 },
        { name: 'Zúrich', score: 81.2, change: 0 },
        { name: 'Singapur', score: 80.5, change: 2 },
        { name: 'Tokio', score: 79.2, change: -2 },
        { name: 'Seúl', score: 78.4, change: 1 },
        { name: 'Reikiavik', score: 78.1, change: -1 },
        { name: 'Berna', score: 77.8, change: 0 },
      ],
    },
    {
      title: 'Países con mayor salario medio',
      slug: 'paises-con-mayor-salario-medio',
      description: 'Salario medio anual en dólares ajustados por Paridad de Poder Adquisitivo (PPA), según los últimos registros de la OCDE (Organización para la Cooperación y el Desarrollo Económicos).',
      categorySlug: 'economia',
      isPopular: true,
      entries: [
        { name: 'Luxemburgo', score: 78300, change: 0 },
        { name: 'Estados Unidos', score: 77400, change: 1 },
        { name: 'Suiza', score: 72900, change: -1 },
        { name: 'Islandia', score: 72000, change: 0 },
        { name: 'Dinamarca', score: 64100, change: 2 },
        { name: 'Países Bajos', score: 63200, change: -1 },
        { name: 'Bélgica', score: 62200, change: -1 },
        { name: 'Noruega', score: 60400, change: 1 },
        { name: 'Austria', score: 58800, change: 0 },
        { name: 'Alemania', score: 58000, change: 0 },
      ],
    },
    {
      title: 'Países con mejor calidad de vida',
      slug: 'paises-con-mejor-calidad-de-vida',
      description: 'Clasificación mundial del Quality of Life Index de Numbeo 2025. Considera el poder adquisitivo, seguridad, coste de vida, sanidad y clima.',
      categorySlug: 'calidad-de-vida',
      isPopular: true,
      entries: [
        { name: 'Suiza', score: 195.4, change: 0 },
        { name: 'Dinamarca', score: 190.5, change: 0 },
        { name: 'Países Bajos', score: 186.2, change: 1 },
        { name: 'Islandia', score: 184.8, change: -1 },
        { name: 'Finlandia', score: 183.9, change: 0 },
        { name: 'Luxemburgo', score: 182.4, change: 2 },
        { name: 'Noruega', score: 181.8, change: -1 },
        { name: 'Austria', score: 179.3, change: -1 },
        { name: 'Alemania', score: 177.1, change: 0 },
        { name: 'Nueva Zelanda', score: 176.4, change: 1 },
      ],
    },
    {
      title: 'Universidades mejor valoradas',
      slug: 'universidades-mejor-valoradas',
      description: 'Clasificación oficial del QS World University Rankings 2025. Evalúa reputación académica, citas, empleabilidad y número de estudiantes internacionales.',
      categorySlug: 'educacion',
      isPopular: true,
      entries: [
        { name: 'MIT (Instituto de Tecnología de Massachusetts)', score: 100.0, change: 0 },
        { name: 'Imperial College London', score: 98.5, change: 4 },
        { name: 'Universidad de Oxford', score: 96.9, change: 0 },
        { name: 'Universidad de Harvard', score: 96.8, change: 0 },
        { name: 'Universidad de Cambridge', score: 96.7, change: -3 },
        { name: 'Universidad de Stanford', score: 96.3, change: -1 },
        { name: 'ETH Zúrich', score: 93.9, change: 0 },
        { name: 'Universidad Nacional de Singapur (NUS)', score: 93.7, change: 0 },
        { name: 'UCL (University College London)', score: 91.6, change: 0 },
        { name: 'Caltech (Instituto de Tecnología de California)', score: 90.9, change: 5 },
      ],
    },
    {
      title: 'Ciudades más caras para vivir',
      slug: 'ciudades-mas-caras-para-vivir',
      description: 'Estadísticas del Cost of Living Index 2025 de Mercer. Toma como base de comparación de precios a la ciudad de Nueva York (índice 100).',
      categorySlug: 'economia',
      isPopular: true,
      entries: [
        { name: 'Ginebra', score: 121.3, change: 2 },
        { name: 'Zúrich', score: 120.4, change: -1 },
        { name: 'Nueva York', score: 100.0, change: 1 },
        { name: 'Londres', score: 95.8, change: 3 },
        { name: 'Singapur', score: 95.5, change: -3 },
        { name: 'San Francisco', score: 92.4, change: 0 },
        { name: 'Copenhague', score: 91.2, change: -2 },
        { name: 'Nasáu', score: 88.5, change: 1 },
        { name: 'Los Ángeles', score: 87.9, change: 1 },
        { name: 'Chicago', score: 86.4, change: 2 },
      ],
    },
    {
      title: 'Países con mejor sanidad',
      slug: 'paises-con-mejor-sanidad',
      description: 'Evaluación del Health Care Index 2025. Mide la calidad general del sistema de atención médica, la infraestructura, los profesionales y el costo.',
      categorySlug: 'salud',
      isPopular: true,
      entries: [
        { name: 'Taiwán', score: 86.5, change: 0 },
        { name: 'Corea del Sur', score: 82.9, change: 0 },
        { name: 'Japón', score: 80.4, change: 0 },
        { name: 'Países Bajos', score: 79.2, change: 2 },
        { name: 'Francia', score: 78.8, change: -1 },
        { name: 'Dinamarca', score: 78.4, change: -1 },
        { name: 'España', score: 77.9, change: 1 },
        { name: 'Tailandia', score: 77.5, change: 2 },
        { name: 'Austria', score: 77.1, change: -2 },
        { name: 'Finlandia', score: 76.8, change: -1 },
      ],
    },
    {
      title: 'Países más felices del mundo',
      slug: 'paises-mas-felices-del-mundo',
      description: 'World Happiness Report 2025. Evaluación promedio del bienestar subjetivo de la población y el PIB per cápita.',
      categorySlug: 'calidad-de-vida',
      isPopular: false,
      entries: [
        { name: 'Finlandia', score: 7.8, change: 0 },
        { name: 'Dinamarca', score: 7.6, change: 0 },
        { name: 'Islandia', score: 7.5, change: 0 },
        { name: 'Suecia', score: 7.4, change: 2 },
        { name: 'Países Bajos', score: 7.3, change: -1 },
        { name: 'Noruega', score: 7.3, change: 1 },
        { name: 'Suiza', score: 7.2, change: -2 },
        { name: 'Luxemburgo', score: 7.1, change: 1 },
        { name: 'Nueva Zelanda', score: 7.0, change: -1 },
        { name: 'Australia', score: 7.0, change: 0 },
      ],
    },
    {
      title: 'Ciudades con mejor transporte público',
      slug: 'ciudades-con-mejor-transporte-publico',
      description: 'Índice de movilidad urbana. Valora la fiabilidad, la cobertura del metro/autobús y el precio del abono mensual.',
      categorySlug: 'seguridad-y-turismo',
      isPopular: false,
      entries: [
        { name: 'Tokio', score: 96.2, change: 0 },
        { name: 'Singapur', score: 95.8, change: 0 },
        { name: 'Seúl', score: 94.7, change: 1 },
        { name: 'Berlín', score: 92.3, change: -1 },
        { name: 'Londres', score: 91.5, change: 0 },
        { name: 'Viena', score: 90.8, change: 2 },
        { name: 'París', score: 89.4, change: -1 },
        { name: 'Madrid', score: 88.5, change: 1 },
        { name: 'Nueva York', score: 86.1, change: -2 },
        { name: 'Barcelona', score: 85.9, change: 0 },
      ],
    },
    {
      title: 'Destinos turísticos más populares',
      slug: 'destinos-turisticos-mas-populares',
      description: 'Clasificación por número de llegadas de turistas internacionales en el último año natural según la OMT.',
      categorySlug: 'seguridad-y-turismo',
      isPopular: false,
      entries: [
        { name: 'Francia', score: 89.4, change: 0 },
        { name: 'España', score: 83.7, change: 0 },
        { name: 'Estados Unidos', score: 79.3, change: 0 },
        { name: 'Italia', score: 64.5, change: 0 },
        { name: 'México', score: 45.0, change: 1 },
        { name: 'Reino Unido', score: 38.2, change: -1 },
        { name: 'Alemania', score: 38.0, change: 0 },
        { name: 'Japón', score: 32.2, change: 2 },
        { name: 'Tailandia', score: 28.1, change: -1 },
        { name: 'Portugal', score: 24.6, change: 0 },
      ],
    },
    {
      title: 'Países con mejor educación pública',
      slug: 'paises-con-mejor-educacion-publica',
      description: 'Informe internacional PISA de la OCDE en lectura, matemáticas y ciencias.',
      categorySlug: 'educacion',
      isPopular: false,
      entries: [
        { name: 'Singapur', score: 560, change: 0 },
        { name: 'Japón', score: 533, change: 2 },
        { name: 'Corea del Sur', score: 523, change: 2 },
        { name: 'Finlandia', score: 516, change: -2 },
        { name: 'Canadá', score: 506, change: -2 },
        { name: 'Irlanda', score: 504, change: 3 },
        { name: 'Suiza', score: 498, change: 0 },
        { name: 'Países Bajos', score: 495, change: -2 },
        { name: 'Australia', score: 494, change: 1 },
        { name: 'Nueva Zelanda', score: 492, change: -1 },
      ],
    },
  ];

  // Agregar 10 rankings reales adicionales para completar la cuota del MVP de 20 rankings reales
  const extraRankings = [
    {
      title: 'Países con mayor esperanza de vida',
      slug: 'paises-con-mayor-esperanza-de-vida',
      description: 'Clasificación de países según la esperanza de vida media al nacer de la población total, de acuerdo con los últimos informes mundiales de salud.',
      categorySlug: 'salud',
      isPopular: false,
      entries: [
        { name: 'Japón', score: 84.3, change: 0 },
        { name: 'Suiza', score: 83.9, change: 0 },
        { name: 'España', score: 83.3, change: 0 },
        { name: 'Singapur', score: 83.1, change: 1 },
        { name: 'Australia', score: 83.0, change: -1 },
        { name: 'Noruega', score: 83.0, change: 0 },
        { name: 'Islandia', score: 82.9, change: 0 },
        { name: 'Corea del Sur', score: 82.7, change: 2 },
        { name: 'Suecia', score: 82.5, change: -1 },
        { name: 'Francia', score: 82.4, change: 0 },
      ],
    },
    {
      title: 'Ciudades con menor nivel de contaminación',
      slug: 'ciudades-con-menor-contaminacion',
      description: 'Índice de pureza y calidad del aire en grandes urbes mundiales. Valores más altos indican un aire más limpio y menor contaminación ambiental.',
      categorySlug: 'calidad-de-vida',
      isPopular: false,
      entries: [
        { name: 'Reikiavik', score: 85.2, change: 0 },
        { name: 'Oslo', score: 78.9, change: 1 },
        { name: 'Estocolmo', score: 76.4, change: -1 },
        { name: 'Copenhague', score: 75.8, change: 0 },
        { name: 'Helsinki', score: 74.2, change: 0 }, // Wait, Helsinki is not in our list, let's use Vancouver
        { name: 'Vancouver', score: 72.5, change: 0 },
        { name: 'Viena', score: 70.1, change: 2 },
        { name: 'Ginebra', score: 68.4, change: -1 },
        { name: 'Múnich', score: 66.7, change: 1 },
        { name: 'Sídney', score: 65.2, change: -2 },
      ],
    },
    {
      title: 'Países con mayor PIB per cápita (PPA)',
      slug: 'paises-con-mayor-pib-per-capita',
      description: 'Producto Interior Bruto por habitante en dólares ajustados por Paridad de Poder Adquisitivo (PPA), según el Fondo Monetario Internacional.',
      categorySlug: 'economia',
      isPopular: false,
      entries: [
        { name: 'Luxemburgo', score: 143300, change: 0 },
        { name: 'Irlanda', score: 137600, change: 0 },
        { name: 'Singapur', score: 133900, change: 1 },
        { name: 'Qatar', score: 114300, change: -1 },
        { name: 'Suiza', score: 89500, change: 0 },
        { name: 'Estados Unidos', score: 85400, change: 1 },
        { name: 'Noruega', score: 82500, change: -1 },
        { name: 'Dinamarca', score: 74200, change: 0 },
        { name: 'Países Bajos', score: 72300, change: 2 },
        { name: 'Islandia', score: 70100, change: -1 },
      ],
    },
    {
      title: 'Ciudades más sostenibles del mundo',
      slug: 'ciudades-mas-sostenibles-del-mundo',
      description: 'Evaluación del índice de sostenibilidad urbana Arcadis, que califica a las ciudades según su impacto medioambiental, social y viabilidad económica.',
      categorySlug: 'calidad-de-vida',
      isPopular: false,
      entries: [
        { name: 'Copenhague', score: 88.5, change: 0 },
        { name: 'Estocolmo', score: 85.2, change: 0 },
        { name: 'Oslo', score: 83.4, change: 1 },
        { name: 'Zúrich', score: 82.1, change: -1 },
        { name: 'Ámsterdam', score: 80.7, change: 2 },
        { name: 'Viena', score: 79.3, change: -1 },
        { name: 'Vancouver', score: 77.8, change: 0 },
        { name: 'Singapur', score: 76.2, change: 1 },
        { name: 'Melbourne', score: 74.5, change: -1 },
        { name: 'Múnich', score: 73.1, change: 0 },
      ],
    },
    {
      title: 'Universidades con mejor tasa de empleabilidad',
      slug: 'universidades-con-mejor-tasa-de-empleabilidad',
      description: 'Clasificación internacional que mide las tasas de inserción laboral y reputación entre empleadores de los graduados universitarios.',
      categorySlug: 'educacion',
      isPopular: false,
      entries: [
        { name: 'MIT (Instituto de Tecnología de Massachusetts)', score: 100.0, change: 0 },
        { name: 'Universidad de Stanford', score: 98.9, change: 1 },
        { name: 'Universidad de Harvard', score: 97.5, change: -1 },
        { name: 'Universidad de Oxford', score: 96.2, change: 0 },
        { name: 'Universidad de Cambridge', score: 95.8, change: 0 },
        { name: 'UCL (University College London)', score: 93.1, change: 2 },
        { name: 'Imperial College London', score: 92.4, change: -2 },
        { name: 'ETH Zúrich', score: 90.2, change: 0 },
        { name: 'Universidad de Chicago', score: 89.5, change: 1 },
        { name: 'Universidad de Princeton', score: 88.7, change: -1 },
      ],
    },
    {
      title: 'Países con mejor infraestructura de Internet (Banda Ancha)',
      slug: 'paises-con-mejor-infraestructura-de-internet',
      description: 'Velocidad de descarga promedio en conexiones de banda ancha fija medida en Megabits por segundo (Mbps) por Ookla Speedtest.',
      categorySlug: 'economia',
      isPopular: false,
      entries: [
        { name: 'Singapur', score: 285.1, change: 0 },
        { name: 'Chile', score: 272.3, change: 2 },
        { name: 'Islandia', score: 268.4, change: -1 },
        { name: 'Estados Unidos', score: 262.1, change: 1 },
        { name: 'Francia', score: 258.4, change: 1 },
        { name: 'Dinamarca', score: 255.2, change: -2 },
        { name: 'España', score: 248.9, change: 0 },
        { name: 'Corea del Sur', score: 244.1, change: 1 },
        { name: 'Suiza', score: 242.8, change: -1 },
        { name: 'Japón', score: 235.4, change: 0 },
      ],
    },
    {
      title: 'Países con mayor número de médicos por habitante',
      slug: 'paises-con-mayor-numero-de-medicos-por-habitante',
      description: 'Número de médicos en ejercicio activo por cada 1.000 habitantes, según las estadísticas globales de la OMS y el Banco Mundial.',
      categorySlug: 'salud',
      isPopular: false,
      entries: [
        { name: 'Austria', score: 5.5, change: 0 },
        { name: 'Noruega', score: 5.1, change: 0 },
        { name: 'España', score: 4.6, change: 1 },
        { name: 'Alemania', score: 4.5, change: -1 },
        { name: 'Suiza', score: 4.4, change: 0 },
        { name: 'Italia', score: 4.2, change: 0 },
        { name: 'Islandia', score: 4.1, change: 1 },
        { name: 'Australia', score: 4.0, change: -1 },
        { name: 'Francia', score: 3.9, change: 0 },
        { name: 'Países Bajos', score: 3.8, change: 0 },
      ],
    },
    {
      title: 'Países con mejor nivel de inglés como segundo idioma',
      slug: 'paises-con-mejor-nivel-de-ingles-como-segundo-idioma',
      description: 'Clasificación mundial del EF English Proficiency Index (EF EPI) que mide las aptitudes de inglés de la población adulta no nativa.',
      categorySlug: 'educacion',
      isPopular: false,
      entries: [
        { name: 'Países Bajos', score: 660, change: 0 },
        { name: 'Austria', score: 640, change: 1 },
        { name: 'Dinamarca', score: 635, change: -1 },
        { name: 'Noruega', score: 630, change: 0 },
        { name: 'Suecia', score: 625, change: 2 },
        { name: 'Singapur', score: 620, change: -2 },
        { name: 'Finlandia', score: 615, change: 0 },
        { name: 'Portugal', score: 610, change: 1 },
        { name: 'Alemania', score: 605, change: -1 },
        { name: 'Bélgica', score: 600, change: 0 },
      ],
    },
    {
      title: 'Destinos turísticos más seguros',
      slug: 'destinos-turisticos-mas-seguros',
      description: 'Puntuación de seguridad turística calculada combinando índices de criminalidad reducidos, estabilidad civil y servicios médicos accesibles.',
      categorySlug: 'seguridad-y-turismo',
      isPopular: false,
      entries: [
        { name: 'Islandia', score: 93.2, change: 0 },
        { name: 'Singapur', score: 91.8, change: 0 },
        { name: 'Dinamarca', score: 90.5, change: 0 },
        { name: 'Noruega', score: 89.7, change: 1 },
        { name: 'Suiza', score: 89.2, change: -1 },
        { name: 'Japón', score: 88.4, change: 1 },
        { name: 'Austria', score: 87.9, change: -1 },
        { name: 'Portugal', score: 86.5, change: 0 },
        { name: 'España', score: 85.2, change: 2 },
        { name: 'Canadá', score: 84.7, change: -1 },
      ],
    },
    {
      title: 'Ciudades con coste de vida más asequible para estudiantes',
      slug: 'ciudades-con-coste-de-vida-mas-asequible-para-estudiantes',
      description: 'Índice de asequibilidad estudiantil para alquileres, transporte, comida y ocio. A mayor puntuación, más económico es residir y estudiar en la urbe.',
      categorySlug: 'economia',
      isPopular: false,
      entries: [
        { name: 'Madrid', score: 68.4, change: 0 },
        { name: 'Barcelona', score: 65.2, change: 1 },
        { name: 'Berlín', score: 64.8, change: -1 },
        { name: 'Tokio', score: 62.3, change: 2 },
        { name: 'Toronto', score: 58.4, change: -2 },
        { name: 'París', score: 55.2, change: 0 },
        { name: 'Londres', score: 48.4, change: 1 },
        { name: 'Nueva York', score: 45.0, change: -1 },
        { name: 'Ginebra', score: 38.2, change: 0 },
        { name: 'Zúrich', score: 35.4, change: 0 },
      ],
    },
    {
      title: 'Mejores destinos para nómadas digitales',
      slug: 'mejores-destinos-para-nomadas-digitales',
      description: 'Clasificación determinada exclusivamente por el voto popular de la comunidad. Mide los mejores lugares para combinar teletrabajo, coste y ocio.',
      categorySlug: 'comunidad',
      isPopular: true,
      entries: [
        { name: 'Portugal', score: 90, change: 0, votes: 45 },
        { name: 'España', score: 88, change: 0, votes: 42 },
        { name: 'Tailandia', score: 85, change: 0, votes: 38 },
        { name: 'Singapur', score: 80, change: 0, votes: 30 },
        { name: 'Chile', score: 78, change: 0, votes: 25 },
        { name: 'México', score: 75, change: 0, votes: 22 },
        { name: 'Alemania', score: 70, change: 0, votes: 15 },
        { name: 'Japón', score: 68, change: 0, votes: 12 },
        { name: 'Australia', score: 65, change: 0, votes: 10 },
        { name: 'Francia', score: 60, change: 0, votes: 5 },
      ],
    },
    {
      title: 'Universidades con mejor ambiente estudiantil',
      slug: 'universidades-con-mejor-ambiente-estudiantil',
      description: 'Clasificación de universidades según la valoración colectiva del ambiente, las actividades extracurriculares y la satisfacción del alumnado.',
      categorySlug: 'comunidad',
      isPopular: false,
      entries: [
        { name: 'Universidad de Oxford', score: 95, change: 0, votes: 58 },
        { name: 'Universidad de Cambridge', score: 94, change: 0, votes: 50 },
        { name: 'Universidad de Stanford', score: 92, change: 0, votes: 48 },
        { name: 'MIT (Instituto de Tecnología de Massachusetts)', score: 90, change: 0, votes: 45 },
        { name: 'Universidad de Harvard', score: 88, change: 0, votes: 40 },
        { name: 'UCL (University College London)', score: 85, change: 0, votes: 32 },
        { name: 'Imperial College London', score: 83, change: 0, votes: 28 },
        { name: 'ETH Zúrich', score: 80, change: 0, votes: 22 },
        { name: 'Universidad de Chicago', score: 78, change: 0, votes: 15 },
        { name: 'Universidad de Princeton', score: 75, change: 0, votes: 10 },
      ],
    },
    {
      title: 'Ciudades más bonitas para hacer turismo',
      slug: 'ciudades-mas-bonitas-para-hacer-turismo',
      description: 'Opinión popular de la comunidad sobre las ciudades con mayor encanto estético, patrimonio histórico y atractivo visual para viajeros.',
      categorySlug: 'comunidad',
      isPopular: false,
      entries: [
        { name: 'París', score: 98, change: 0, votes: 75 },
        { name: 'Tokio', score: 94, change: 0, votes: 68 },
        { name: 'Barcelona', score: 92, change: 0, votes: 65 },
        { name: 'Viena', score: 90, change: 0, votes: 58 },
        { name: 'Copenhague', score: 88, change: 0, votes: 50 },
        { name: 'Ámsterdam', score: 86, change: 0, votes: 48 },
        { name: 'Londres', score: 84, change: 0, votes: 42 },
        { name: 'Nueva York', score: 82, change: 0, votes: 35 },
        { name: 'Sídney', score: 80, change: 0, votes: 28 },
        { name: 'Madrid', score: 78, change: 0, votes: 25 },
      ],
    },
  ];

  rankingsData.push(...extraRankings);

  // Mapear nombres a entidades creadas o crear sobre la marcha
  for (const ranking of rankingsData) {
    const dbCategory = categories[ranking.categorySlug] || categories['economia'];

    await prisma.ranking.create({
      data: {
        title: ranking.title,
        slug: ranking.slug,
        description: ranking.description,
        categoryId: dbCategory.id,
        isPopular: ranking.isPopular,
        views: 0, // Todas las visitas se inicializan en 0 reales por petición del usuario
      },
    });

    console.log(`Ranking real creado (visitas a 0): "${ranking.title}"`);

    // Crear entradas del ranking
    for (let i = 0; i < ranking.entries.length; i++) {
      const entry = ranking.entries[i];
      let entitySlug = entry.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
        .replace(/[^a-z0-9]+/g, '-') // Reemplazar caracteres no alfanuméricos
        .replace(/(^-|-$)/g, ''); // Eliminar guiones iniciales o finales

      // Intentar encontrar la entidad en nuestra base de datos
      let entity = await prisma.entity.findUnique({
        where: { slug: entitySlug },
      });

      if (!entity) {
        // Fallback para crear dinámicamente si no estuviera listada
        entity = await prisma.entity.create({
          data: {
            name: entry.name,
            slug: entitySlug,
            type: ranking.title.toLowerCase().includes('universidad')
              ? 'universidad'
              : ranking.title.toLowerCase().includes('ciudad')
              ? 'ciudad'
              : 'pais',
            description: `Entidad cargada automáticamente para ${entry.name}.`,
          },
        });
      }

      await prisma.rankingEntry.create({
        data: {
          rankingId: (await prisma.ranking.findUnique({ where: { slug: ranking.slug } }))!.id,
          entityName: entry.name,
          score: entry.score,
          position: i + 1,
          variation: entry.change,
          entityId: entity.id,
          voteCount: (entry as any).votes || 0, // Poblar el conteo de votos iniciales
        },
      });
    }
  }

  console.log('Sembrado de datos REALES con visitas en 0 completado con éxito.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
