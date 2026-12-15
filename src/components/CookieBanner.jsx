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
      className="fixed bottom-4 inset-x-4 z-40 max-w-2xl mx-auto rounded-2xl bg-[#182C24] border border-[#F5EFE4]/15 p-4 shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs leading-relaxed text-[#B8C7BF]">
          Usamos únicamente almacenamiento local técnico para guardar tu saco navideño en este navegador, sin rastreadores publicitarios.{' '}
          <button
            type="button"
            onClick={onOpenPolicy}
            className="underline text-[#F5EFE4] hover:text-[#C8A464] transition-colors"
          >
            Ver detalle
          </button>
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="px-3.5 py-2 rounded-xl text-xs border border-[#F5EFE4]/15 bg-[#11211B] text-[#F5EFE4] hover:border-[#F5EFE4]/30 transition-colors"
          >
            Solo esenciales
          </button>
          <button
            type="button"
            onClick={() => handleChoice('accepted')}
            className="px-3.5 py-2 rounded-xl text-xs border border-[#F5EFE4]/15 bg-[#20382E] text-[#F5EFE4] hover:bg-[#29463A] transition-colors"
          >
            Aceptar
          </button>
        </div>
      </div>
    </aside>
  );
}