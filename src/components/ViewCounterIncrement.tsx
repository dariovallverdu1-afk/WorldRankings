'use client';

import { useEffect } from 'react';

export default function ViewCounterIncrement({ slug }: { slug: string }) {
  useEffect(() => {
    // Registrar la visita al montar el componente en el navegador
    const registerView = async () => {
      try {
        await fetch(`/api/rankings/${slug}/view`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('Error al registrar visualización única:', error);
      }
    };
    
    registerView();
  }, [slug]);

  return null; // Componente silencioso, no renderiza UI
}
