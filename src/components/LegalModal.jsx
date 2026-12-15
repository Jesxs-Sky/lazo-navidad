import { useEffect, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { LEGAL_SECTIONS } from '../data/catalog.js';

const TABS = [
  { id: 'privacidad', label: 'Privacidad' },
  { id: 'terminos', label: 'Términos' },
  { id: 'cookies', label: 'Cookies y licencias' },
  { id: 'responsable', label: 'Responsable' },
];

export default function LegalModal({ activeTab, onSelectTab, onClose, onDeleteAllData }) {
  const [deletedFeedback, setDeletedFeedback] = useState(false);

  useEffect(() => {
    if (!activeTab) return;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  const section = LEGAL_SECTIONS[activeTab] || LEGAL_SECTIONS.privacidad;

  const handleDelete = () => {
    onDeleteAllData();
    setDeletedFeedback(true);
    setTimeout(() => {
      setDeletedFeedback(false);
      onClose();
    }, 1100);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1612]/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#182C24] border border-[#F5EFE4]/10 p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F5EFE4]/10">
          <h2 id="legal-modal-title" className="font-display text-xl text-[#F5EFE4]">
            Información legal y privacidad
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar información legal"
            className="p-2 rounded-lg text-[#B8C7BF] hover:text-[#F5EFE4] hover:bg-[#20382E] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <nav aria-label="Secciones legales" className="flex flex-wrap gap-2 my-4">
          {TABS.map((tab) => {
            const isCurrent = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors border ${
                  isCurrent
                    ? 'bg-[#20382E] text-[#F5EFE4] border-[#C8A464]'
                    : 'bg-[#11211B] text-[#B8C7BF] border-[#F5EFE4]/10 hover:text-[#F5EFE4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 text-sm leading-relaxed text-[#B8C7BF] min-h-[168px]">
          <h3 className="text-base font-medium text-[#F5EFE4]">{section.title}</h3>
          {section.paragraphs.map((text, index) => (
            <p key={index}>{text}</p>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#F5EFE4]/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs bg-[#11211B] border border-[#D1493F]/40 text-[#F5EFE4] hover:bg-[#D1493F]/20 transition-colors"
          >
            <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
            {deletedFeedback ? 'Datos eliminados correctamente' : 'Borrar todos mis datos'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs bg-[#20382E] text-[#F5EFE4] hover:bg-[#2A473B] transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}