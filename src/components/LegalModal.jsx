import { useEffect } from 'react';
import { X, ShieldCheck, FileText, Cookie, UserCheck, Trash2 } from 'lucide-react';
import { LEGAL_SECTIONS } from '../data/catalog.js';

const TAB_ICONS = {
  privacidad: ShieldCheck,
  terminos: FileText,
  cookies: Cookie,
  responsable: UserCheck,
};

const TAB_LABELS = {
  privacidad: 'Privacidad',
  terminos: 'Términos',
  cookies: 'Cookies y licencias',
  responsable: 'Responsable',
};

export default function LegalModal({
  activeTab,
  onSelectTab,
  onClose,
  onDeleteAllData,
}) {
  useEffect(() => {
    if (!activeTab) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  const sectionsList = Array.isArray(LEGAL_SECTIONS)
    ? LEGAL_SECTIONS
    : Object.entries(LEGAL_SECTIONS || {}).map(([id, value]) => ({
        id,
        ...value,
      }));

  const currentSection =
    sectionsList.find((sec) => sec.id === activeTab) || sectionsList[0];

  const paragraphs = Array.isArray(currentSection?.paragraphs)
    ? currentSection.paragraphs
    : Array.isArray(currentSection?.blocks)
      ? currentSection.blocks.map((b) => (typeof b === 'string' ? b : b.text || ''))
      : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A17]/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/12 p-6 shadow-xl animate-card-reveal max-h-[88vh] flex flex-col">
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1F1A17]/10">
          <div>
            <p className="text-xs text-[#5C5349]">Información legal · Lazo</p>
            <h2
              id="legal-modal-title"
              className="font-display text-2xl text-[#1F1A17] mt-0.5"
            >
              {currentSection?.title || 'Aviso legal'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana legal"
            className="p-2 rounded-lg text-[#5C5349] hover:text-[#1F1A17] hover:bg-[#F2ECE1] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Pestañas de navegación */}
        <div
          role="tablist"
          aria-label="Secciones legales"
          className="flex flex-wrap gap-1.5 py-3 border-b border-[#1F1A17]/10"
        >
          {sectionsList.map((section) => {
            const Icon = TAB_ICONS[section.id] || FileText;
            const isActive = section.id === currentSection?.id;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab?.(section.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                  isActive
                    ? 'bg-[#F2ECE1] text-[#1F1A17] font-medium border border-[#C83E34]/40'
                    : 'bg-[#FAF6EF] text-[#5C5349] hover:text-[#1F1A17] border border-transparent'
                }`}
              >
                <Icon size={13} strokeWidth={1.6} aria-hidden="true" />
                {TAB_LABELS[section.id] || section.title}
              </button>
            );
          })}
        </div>

        {/* Contenido scrollable */}
        <div className="py-4 space-y-3 overflow-y-auto text-sm text-[#5C5349] leading-relaxed">
          {paragraphs.map((text, index) => (
            <p key={index}>{text}</p>
          ))}

          {(currentSection?.id === 'privacidad' ||
            currentSection?.id === 'cookies') &&
            onDeleteAllData && (
              <div className="mt-4 p-4 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-[#5C5349]">
                  <p className="font-medium text-[#1F1A17]">
                    Control de tus datos locales
                  </p>
                  <p className="mt-0.5">
                    Elimina el saco guardado y las preferencias almacenadas en este navegador.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAllData();
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] text-[#FFFDF9] text-xs font-medium shrink-0 transition-[transform,background-color] duration-150 active:scale-[0.98]"
                >
                  <Trash2 size={13} strokeWidth={1.6} aria-hidden="true" />
                  Borrar mis datos
                </button>
              </div>
            )}
        </div>

        {/* Pie del modal */}
        <div className="pt-3 border-t border-[#1F1A17]/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] text-xs font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}