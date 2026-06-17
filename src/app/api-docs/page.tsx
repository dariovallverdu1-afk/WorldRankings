'use client';

import { useState } from 'react';
import { Play, Code, Check, AlertCircle, Terminal, HelpCircle, ArrowRight } from 'lucide-react';

interface Endpoint {
  method: string;
  url: string;
  description: string;
  parameters: Array<{ name: string; type: string; required: boolean; description: string; default?: string }>;
  sampleResponse: any;
  testParams: { [key: string]: string };
}

export default function Page() {
  const [activeTab, setActiveTab] = useState<string>('rankings');
  const [testUrls, setTestUrls] = useState<{ [key: string]: string }>({
    rankings: '/api/rankings',
    rankingDetail: '/api/rankings/ciudades-mas-seguras-del-mundo',
    entityDetail: '/api/entities/espana',
    search: '/api/search?q=Universidad',
  });
  
  const [responseOutputs, setResponseOutputs] = useState<{ [key: string]: { loading: boolean; error: string | null; data: any } }>({
    rankings: { loading: false, error: null, data: null },
    rankingDetail: { loading: false, error: null, data: null },
    entityDetail: { loading: false, error: null, data: null },
    search: { loading: false, error: null, data: null },
  });

  const endpoints: { [key: string]: Endpoint } = {
    rankings: {
      method: 'GET',
      url: '/api/rankings',
      description: 'Obtiene el listado paginado de todos los rankings del sistema. Admite filtrado por categoría y búsqueda textual.',
      parameters: [
        { name: 'category', type: 'string', required: false, description: 'Slug de la categoría a filtrar (ej: "economia")' },
        { name: 'search', type: 'string', required: false, description: 'Término de búsqueda para filtrar rankings por título' },
        { name: 'page', type: 'integer', required: false, description: 'Número de página de resultados', default: '1' },
        { name: 'limit', type: 'integer', required: false, description: 'Registros por página', default: '10' },
      ],
      sampleResponse: {
        rankings: [
          { id: 1, title: "Países con mayor salario medio", slug: "paises-con-mayor-salario-medio", views: 24 }
        ],
        pagination: { total: 20, page: 1, limit: 10, totalPages: 2 }
      },
      testParams: { category: '', search: '', page: '1', limit: '10' }
    },
    rankingDetail: {
      method: 'GET',
      url: '/api/rankings/[slug]',
      description: 'Retorna el perfil y los metadatos completos de un ranking específico junto con la tabla de posiciones y datos de la entidad asociada.',
      parameters: [
        { name: 'slug', type: 'string', required: true, description: 'Slug identificador del ranking (ej: "ciudades-mas-seguras-del-mundo")' },
      ],
      sampleResponse: {
        id: 1,
        title: "Ciudades más seguras del mundo",
        slug: "ciudades-mas-seguras-del-mundo",
        entries: [
          { id: 5, position: 1, entityName: "Abu Dabi", score: 88.2, variation: 0 }
        ]
      },
      testParams: { slug: 'ciudades-mas-seguras-del-mundo' }
    },
    entityDetail: {
      method: 'GET',
      url: '/api/entities/[slug]',
      description: 'Devuelve la información general de una ciudad, país o universidad, junto con la lista de rankings en los que aparece clasificado e historial de posiciones.',
      parameters: [
        { name: 'slug', type: 'string', required: true, description: 'Slug identificador de la entidad (ej: "espana", "tokio", "mit")' },
      ],
      sampleResponse: {
        entity: { id: 10, name: "España", slug: "espana", type: "pais", description: "País del suroeste de Europa..." },
        rankings: [
          { title: "Países con mejor sanidad", slug: "paises-con-mejor-sanidad", position: 7, score: 77.9 }
        ]
      },
      testParams: { slug: 'espana' }
    },
    search: {
      method: 'GET',
      url: '/api/search',
      description: 'Realiza una búsqueda global insensible a mayúsculas sobre los rankings y entidades indexadas en la base de datos.',
      parameters: [
        { name: 'q', type: 'string', required: true, description: 'Término de consulta (mínimo 2 caracteres)' },
      ],
      sampleResponse: {
        rankings: [{ title: "Universidades mejor valoradas", slug: "universidades-mejor-valoradas" }],
        entities: [{ name: "Universidad de Harvard", slug: "universidad-de-harvard", type: "universidad" }]
      },
      testParams: { q: 'Universidad' }
    }
  };

  const handleTestApi = async (key: string) => {
    let url = testUrls[key];

    setResponseOutputs((prev) => ({
      ...prev,
      [key]: { loading: true, error: null, data: null },
    }));

    try {
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setResponseOutputs((prev) => ({
          ...prev,
          [key]: { loading: false, error: null, data },
        }));
      } else {
        setResponseOutputs((prev) => ({
          ...prev,
          [key]: { loading: false, error: data.error || 'Error en la petición', data: null },
        }));
      }
    } catch (err) {
      setResponseOutputs((prev) => ({
        ...prev,
        [key]: { loading: false, error: 'Error de red o CORS al contactar la API', data: null },
      }));
    }
  };

  return (
    <div className="flex flex-col gap-12 py-6 relative">
      {/* Glow blobs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-accent/10 blur-[100px] pointer-events-none -z-10" />

      {/* Header */}
      <section className="flex flex-col gap-4 max-w-4xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold text-primary w-fit">
          <Terminal className="w-3.5 h-3.5" />
          <span>API Portal v1.0</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-none gradient-title">
          Documentación de la API Pública
        </h1>
        <p className="text-base md:text-lg text-muted max-w-3xl leading-relaxed">
          Consulta y consume de forma directa los endpoints estructurados del MVP de AutoRank. Nuestra API es pública y devuelve datos reales en formato JSON.
        </p>
      </section>

      {/* API Body layout */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Links */}
        <div className="lg:col-span-1 flex flex-col gap-2 bg-card/40 border border-border/80 rounded-2xl p-4 h-fit">
          <span className="px-3 py-1 text-[10px] font-bold text-muted uppercase tracking-wider mb-2">Endpoints</span>
          {Object.keys(endpoints).map((key) => {
            const ep = endpoints[key];
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full text-left px-3 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-between cursor-pointer ${
                  isActive
                    ? 'bg-primary text-white shadow shadow-primary/25'
                    : 'text-muted hover:text-foreground hover:bg-muted-background/40'
                }`}
              >
                <span className="capitalize">{key === 'rankingDetail' ? 'Detalle Ranking' : key === 'entityDetail' ? 'Detalle Entidad' : key === 'rankings' ? 'Listar Rankings' : 'Buscador'}</span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase ${isActive ? 'bg-white/20' : 'bg-muted-background text-muted'}`}>
                  {ep.method}
                </span>
              </button>
            );
          })}
        </div>

        {/* Endpoint Documentation details panel */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {Object.keys(endpoints).map((key) => {
            if (activeTab !== key) return null;
            const ep = endpoints[key];
            const testResult = responseOutputs[key];

            return (
              <div key={key} className="flex flex-col gap-8 glass-panel p-6 md:p-8 rounded-3xl animate-in fade-in duration-200">
                {/* Endpoint Header Info */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black rounded-lg">
                      {ep.method}
                    </span>
                    <code className="text-sm font-bold text-foreground bg-muted-background px-2.5 py-1 rounded-lg border border-border">
                      {ep.url}
                    </code>
                  </div>
                  <h2 className="text-xl font-bold mt-2 text-foreground capitalize">
                    {key === 'rankingDetail' ? 'Detalle del Ranking por Slug' : key === 'entityDetail' ? 'Detalle de la Entidad por Slug' : key === 'rankings' ? 'Listado Completo' : 'Búsqueda Global'}
                  </h2>
                  <p className="text-sm text-muted leading-relaxed">
                    {ep.description}
                  </p>
                </div>

                {/* Parameters Table */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-primary" />
                    Parámetros de Consulta
                  </h3>
                  <div className="border border-border/80 rounded-2xl overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-muted-background/40 border-b border-border">
                          <th className="px-4 py-3 font-extrabold text-muted">Nombre</th>
                          <th className="px-4 py-3 font-extrabold text-muted text-center">Tipo</th>
                          <th className="px-4 py-3 font-extrabold text-muted text-center">Requerido</th>
                          <th className="px-4 py-3 font-extrabold text-muted">Descripción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {ep.parameters.map((param) => (
                          <tr key={param.name}>
                            <td className="px-4 py-3 font-bold text-foreground">
                              {param.name}
                            </td>
                            <td className="px-4 py-3 text-center text-muted font-semibold capitalize">
                              {param.type}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {param.required ? (
                                <span className="px-2 py-0.5 bg-danger/10 text-danger border border-danger/25 font-bold rounded-full text-[10px]">Sí</span>
                              ) : (
                                <span className="text-muted font-medium">No</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-muted">
                              {param.description} {param.default && <span className="font-bold text-foreground">(Por defecto: {param.default})</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Console / Live Test Panel */}
                <div className="flex flex-col gap-4 bg-black/60 rounded-2xl p-5 border border-border/80 shadow-inner">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-accent-cyan" />
                      Prueba en Vivo (Consola Interactiva)
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={testUrls[key]}
                      onChange={(e) => setTestUrls((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="flex-1 bg-black/40 border border-border/40 text-white rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:border-primary"
                    />
                    <button
                      onClick={() => handleTestApi(key)}
                      disabled={testResult.loading}
                      className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer hover:bg-primary-hover flex items-center gap-1.5 shadow"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Ejecutar</span>
                    </button>
                  </div>

                  {/* API response output box */}
                  <div className="mt-2">
                    {testResult.loading && (
                      <div className="text-xs text-muted font-mono animate-pulse flex items-center gap-2">
                        <span className="w-2 h-2 bg-primary rounded-full animate-ping" />
                        Obteniendo respuesta JSON de la base de datos...
                      </div>
                    )}

                    {testResult.error && (
                      <div className="p-3 bg-danger/10 border border-danger/20 rounded-xl text-xs text-danger font-mono flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{testResult.error}</span>
                      </div>
                    )}

                    {testResult.data && (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>Petición HTTP 200 OK</span>
                        </div>
                        <pre className="max-h-80 overflow-y-auto bg-black/80 p-4 border border-border/30 rounded-xl text-[11px] font-mono text-emerald-300 leading-normal text-left">
                          {JSON.stringify(testResult.data, null, 2)}
                        </pre>
                      </div>
                    )}

                    {!testResult.loading && !testResult.error && !testResult.data && (
                      <span className="text-xs text-muted/60 font-mono">Haz clic en Ejecutar para probar el endpoint en tiempo real.</span>
                    )}
                  </div>
                </div>

                {/* Sample JSON response block */}
                <div className="flex flex-col gap-2 text-left">
                  <span className="text-xs font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
                    <Code className="w-4 h-4" />
                    Ejemplo de Respuesta JSON
                  </span>
                  <pre className="bg-muted-background p-4 border border-border rounded-xl text-[11px] font-mono text-foreground leading-normal text-left max-h-48 overflow-y-auto">
                    {JSON.stringify(ep.sampleResponse, null, 2)}
                  </pre>
                </div>

              </div>
            );
          })}
        </div>

      </section>
    </div>
  );
}
