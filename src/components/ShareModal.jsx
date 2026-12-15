import { useEffect, useState } from 'react';
import { X, Download, Copy, Check, Share2 } from 'lucide-react';
import { generateShareCardDataUrl } from '../utils/shareCardGenerator.js';

export default function ShareModal({
  isOpen,
  ownerName,
  giftCount,
  shareUrl,
  onCaptureScene,
  onClose,
}) {
  const [cardDataUrl, setCardDataUrl] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    const snapshot = onCaptureScene ? onCaptureScene() : null;

    generateShareCardDataUrl({
      ownerName,
      giftCount,
      shareUrl,
      sceneSnapshotDataUrl: snapshot,
    }).then((url) => {
      if (active) setCardDataUrl(url);
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      active = false;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, ownerName, giftCount, shareUrl, onCaptureScene, onClose]);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copia tu enlace para compartir:', shareUrl);
    }
  };

  const handleDownloadImage = () => {
    if (!cardDataUrl) return;
    const link = document.createElement('a');
    const safeName = ownerName.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'navidad';
    link.download = `lazo-${safeName}.png`;
    link.href = cardDataUrl;
    link.click();
  };

  const handleNativeShare = async () => {
    if (!cardDataUrl || !navigator.share) return;
    try {
      const response = await fetch(cardDataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'lazo-navidad.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `El saco de ${ownerName} · Lazo`,
          text: `Déjame un regalo navideño en mi saco antes del 25 de diciembre: ${shareUrl}`,
          files: [file],
        });
      } else {
        await navigator.share({
          title: `El saco de ${ownerName} · Lazo`,
          text: 'Déjame un regalo navideño en mi saco antes del 25 de diciembre',
          url: shareUrl,
        });
      }
    } catch {
      // Usuario canceló el diálogo nativo
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A17]/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/12 p-6 shadow-xl animate-card-reveal max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="share-modal-title" className="font-display text-2xl text-[#1F1A17]">
              Compartir tu saco
            </h2>
            <p className="text-sm text-[#5C5349] mt-1">
              Descarga la postal para tus historias y pega tu enlace para que tus amigos entren.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de compartir"
            className="p-2 rounded-lg text-[#5C5349] hover:text-[#1F1A17] hover:bg-[#F2ECE1] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Vista previa de la imagen generada */}
        <div className="rounded-2xl bg-[#F2ECE1] border border-[#1F1A17]/10 p-4 flex justify-center">
          {cardDataUrl ? (
            <img
              src={cardDataUrl}
              alt={`Postal compartible del saco navideño de ${ownerName}`}
              className="w-56 sm:w-64 h-auto rounded-xl shadow-sm border border-[#1F1A17]/10"
            />
          ) : (
            <div className="w-56 h-80 flex items-center justify-center text-xs text-[#5C5349]">
              Generando imagen...
            </div>
          )}
        </div>

        {/* Botones de descarga y compartir */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={!cardDataUrl}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] disabled:opacity-50 text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            <Download size={16} strokeWidth={1.5} aria-hidden="true" />
            Descargar imagen
          </button>

          {typeof navigator !== 'undefined' && navigator.share ? (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
              Compartir en apps
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              {copied ? (
                <>
                  <Check size={16} strokeWidth={1.5} className="text-[#2D5A44]" aria-hidden="true" />
                  Enlace copiado
                </>
              ) : (
                <>
                  <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
                  Copiar enlace
                </>
              )}
            </button>
          )}
        </div>

        {/* Enlace directo copiable */}
        <div className="mt-4 pt-4 border-t border-[#1F1A17]/10">
          <label htmlFor="share-url-input" className="block text-xs font-medium text-[#5C5349] mb-1.5">
            Enlace directo de tu saco
          </label>
          <div className="flex items-center gap-2">
            <input
              id="share-url-input"
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.target.select()}
              className="flex-1 px-3 py-2 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/12 text-xs text-[#1F1A17]"
            />
            <button
              type="button"
              onClick={handleCopyUrl}
              aria-label="Copiar enlace"
              className="px-3.5 py-2 rounded-xl bg-[#FAF6EF] hover:bg-[#F2ECE1] border border-[#1F1A17]/12 text-xs text-[#1F1A17] shrink-0 transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}