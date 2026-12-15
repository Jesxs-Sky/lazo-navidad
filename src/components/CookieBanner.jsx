import { useState } from 'react';
import { getStorageConsent, setStorageConsent } from '../utils/storage.js';

export default function CookieBanner({ onOpenPolicy }) {
  const [visible, setVisible] = useState(() => !getStorageConsent());

  if (!visible) return null;

  const handleChoice = (choice) => {
    setStorageConsent(choice);
    setVisible(false);
  };

  return (
    <aside
      aria-label="Aviso de almacenamiento local"
      className="fixed bottom-4 inset-x-4 z-40 max-w-2xl mx-auto rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/15 p-4 shadow-lg"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs leading-relaxed text-[#5C5349]">
          Usamos únicamente almacenamiento local técnico para guardar tu saco navideño en este navegador, sin rastreadores publicitarios.{' '}
          <button
            type="button"
            onClick={onOpenPolicy}
            className="underline text-[#1F1A17] hover:text-[#C83E34] transition-colors"
          >
            Ver detalle
          </button>
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="px-3.5 py-2 rounded-xl text-xs border border-[#1F1A17]/15 bg-[#FAF6EF] text-[#1F1A17] hover:bg-[#F2ECE1] transition-colors"
          >
            Solo esenciales
          </button>
          <button
            type="button"
            onClick={() => handleChoice('accepted')}
            className="px-3.5 py-2 rounded-xl text-xs border border-[#1F1A17]/15 bg-[#F2ECE1] text-[#1F1A17] hover:bg-[#E7DEC9] font-medium transition-colors"
          >
            Aceptar
          </button>
        </div>
      </div>
    </aside>
  );
}