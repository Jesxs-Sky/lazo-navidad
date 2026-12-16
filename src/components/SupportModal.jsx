import { useEffect } from 'react';
import { X, Coffee, Heart, ExternalLink } from 'lucide-react';

const SUPPORT_URL = 'https://ko-fi.com/jesxs';

export default function SupportModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A17]/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/12 p-6 shadow-xl animate-card-reveal">
        <div className="flex items-start justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2ECE1] border border-[#C49A45]/45 text-xs font-medium text-[#1F1A17]">
            <Coffee size={13} strokeWidth={1.7} className="text-[#C83E34]" aria-hidden="true" />
            <span>Proyecto independiente</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de apoyo"
            className="p-2 rounded-lg text-[#5C5349] hover:text-[#1F1A17] hover:bg-[#F2ECE1] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <h2
          id="support-modal-title"
          className="font-display text-2xl text-[#1F1A17] mt-4 leading-snug"
        >
          Detrás de Lazo hay un solo desarrollador
        </h2>

        <div className="mt-3 space-y-3 text-sm text-[#5C5349] leading-relaxed">
          <p>
            Construí esta web de forma independiente para que puedas guardar dedicatorias y regalos digitales con tus amigos esta Navidad. El uso es y seguirá siendo completamente gratuito.
          </p>
          <p>
            Si Lazo te sacó una sonrisa y quieres invitarme un café para apoyar el proyecto, cualquier aporte —grande o pequeño— se agradece muchísimo.
          </p>
        </div>

        <div className="mt-5 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/10 p-3.5 flex items-center gap-3 text-xs text-[#5C5349]">
          <Heart size={16} strokeWidth={1.6} className="text-[#C83E34] shrink-0" aria-hidden="true" />
          <span>
            Aporte 100 % voluntario: puedes elegir la cantidad que gustes en el enlace externo.
          </span>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            <Coffee size={16} strokeWidth={1.6} aria-hidden="true" />
            <span>Invitar un café</span>
            <ExternalLink size={14} strokeWidth={1.6} aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            Seguir en Lazo
          </button>
        </div>
      </div>
    </div>
  );
}