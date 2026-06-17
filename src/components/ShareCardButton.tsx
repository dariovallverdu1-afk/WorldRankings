'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import ShareCardModal from './ShareCardModal';

interface ShareCardButtonProps {
  entityName: string;
  entityType: string;
  rankingEntries: any[];
}

export default function ShareCardButton({
  entityName,
  entityType,
  rankingEntries,
}: ShareCardButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 hover:bg-accent/20 hover:text-accent border border-accent/20 rounded-xl text-xs font-black text-accent transition-all cursor-pointer shadow-sm hover:shadow-md active:scale-95 group"
      >
        <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
        Generar Ficha de Redes
      </button>

      <ShareCardModal
        entityName={entityName}
        entityType={entityType}
        rankingEntries={rankingEntries}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
