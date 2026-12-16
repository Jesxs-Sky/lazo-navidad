import { useEffect, useState } from 'react';
import { X, Download, Copy, Check, Share2, ExternalLink, Camera, Globe } from 'lucide-react';
import { generateShareCardDataUrl } from '../utils/shareCardGenerator.js';

function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(parts[1]);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function isInstagramInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /Instagram/i.test(navigator.userAgent || '');
}

export default function ShareModal({
  isOpen,
  ownerName,
  giftCount,
  shareUrl,
  onCaptureScene,
  onClose,
}) {
  const [cardDataUrl, setCardDataUrl] = useState(null);
  const [genError, setGenError] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const inInstagram = isInstagramInAppBrowser();

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    setCardDataUrl(null);
    setGenError(false);
    setStatusNote('');

    let snapshot = null;
    try {
      snapshot = onCaptureScene ? onCaptureScene() : null;
    } catch {
      snapshot = null;
    }

    Promise.resolve(
      generateShareCardDataUrl({
        ownerName,
        giftCount,
        shareUrl,
        sceneSnapshotDataUrl: snapshot,
      })
    )
      .then((url) => {
        if (!active) return;
        if (url && typeof url === 'string' && url.startsWith('data:image/')) {
          setCardDataUrl(url);
        } else {
          setGenError(true);
        }
      })
      .catch(() => {
        if (active) setGenError(true);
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
    setStatusNote('');
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copia tu enlace para compartir:', shareUrl);
    }
  };

  const handleOpenImageTab = () => {
    if (!cardDataUrl) return;
    setStatusNote('');
    try {
      const blob = dataUrlToBlob(cardDataUrl);
      const blobUrl = URL.createObjectURL(blob);
      const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        setStatusNote(
          'No se pudo abrir la pestaña automáticamente. Toma una captura de pantalla o abre este enlace en Chrome/Safari.'
        );
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
    } catch {
      setStatusNote(
        'Toma una captura de pantalla de la postal o abre el enlace en Chrome/Safari para descargarla.'
      );
    }
  };

  const shareImageFile = async () => {
    if (!cardDataUrl || !navigator.share) return false;
    const blob = dataUrlToBlob(cardDataUrl);
    const safeName = ownerName.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'navidad';
    const file = new File([blob], `lazo-${safeName}.png`, { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `El saco de ${ownerName} · Lazo`,
        text: `Déjame un regalo navideño en mi saco antes del 25 de diciembre: ${shareUrl}`,
        files: [file],
      });
      return true;
    }
    return false;
  };

  const handleDownloadImage = async () => {
    if (!cardDataUrl || sharing) return;
    setStatusNote('');

    if (inInstagram) {
      setSharing(true);
      try {
        const shared = await shareImageFile();
        if (shared) return;
      } catch (err) {
        if (err?.name === 'AbortError') {
          setSharing(false);
          return;
        }
      } finally {
        setSharing(false);
      }

      handleOpenImageTab();
      setStatusNote(
        'Si no se descargó o compartió desde Instagram, toma una captura de pantalla o toca los tres puntos (⋯) y elige "Abrir en el navegador".'
      );
      return;
    }

    const safeName = ownerName.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'navidad';
    const fileName = `lazo-${safeName}.png`;

    try {
      const blob = dataUrlToBlob(cardDataUrl);
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = fileName;
      link.href = blobUrl;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch {
      handleOpenImageTab();
    }
  };

  const handleNativeShare = async () => {
    if (!cardDataUrl || !navigator.share || sharing) return;
    setSharing(true);
    setStatusNote('');

    try {
      const sharedFile = await shareImageFile();
      if (sharedFile) return;

      await navigator.share({
        title: `El saco de ${ownerName} · Lazo`,
        text: 'Déjame un regalo navideño en mi saco antes del 25 de diciembre',
        url: shareUrl,
      });
      setStatusNote(
        'Este navegador no permite adjuntar la imagen aquí; toma una captura de pantalla o abre el enlace en Chrome/Safari.'
      );
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setStatusNote(
          'No se pudo abrir el menú aquí. Toma una captura de pantalla o continúa en tu navegador.'
        );
      }
    } finally {
      setSharing(false);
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

        {/* Instrucciones específicas para el navegador de Instagram */}
        {inInstagram && (
          <div className="mb-4 rounded-xl bg-[#FAF6EF] border border-[#C49A45]/45 p-3.5 text-xs text-[#1F1A17] space-y-2">
            <p className="font-medium text-[#1F1A17]">
              Estás en el navegador de Instagram
            </p>
            <div className="flex items-start gap-2 text-[#5C5349]">
              <Camera size={15} strokeWidth={1.6} className="text-[#C83E34] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-[#1F1A17]">Captura de pantalla:</strong> toma una captura de esta postal y recórtala si la descarga directa falla aquí.
              </span>
            </div>
            <div className="flex items-start gap-2 text-[#5C5349]">
              <Globe size={15} strokeWidth={1.6} className="text-[#2D5A44] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-[#1F1A17]">Descargar en tu navegador:</strong> copia el enlace de abajo o toca los tres puntos (<span className="font-medium text-[#1F1A17]">⋯</span>) y selecciona <strong className="text-[#1F1A17]">Abrir en el navegador</strong> (Chrome o Safari) para descargar el archivo PNG.
              </span>
            </div>
          </div>
        )}

        {/* Vista previa de la imagen generada */}
        <div className="rounded-2xl bg-[#F2ECE1] border border-[#1F1A17]/10 p-4 flex justify-center">
          {cardDataUrl ? (
            <img
              src={cardDataUrl}
              alt={`Postal compartible del saco navideño de ${ownerName}`}
              style={{ WebkitTouchCallout: 'default' }}
              className="w-56 sm:w-64 h-auto rounded-xl shadow-sm border border-[#1F1A17]/10 select-auto"
            />
          ) : genError ? (
            <div className="w-56 h-80 flex items-center justify-center text-center px-4 text-xs text-[#C83E34]">
              No se pudo generar la postal. Puedes copiar y compartir tu enlace directo abajo.
            </div>
          ) : (
            <div className="w-56 h-80 flex items-center justify-center text-xs text-[#5C5349]">
              Generando imagen...
            </div>
          )}
        </div>

        {statusNote && (
          <p className="mt-3 text-xs text-[#5C5349] bg-[#FAF6EF] border border-[#1F1A17]/10 rounded-xl px-3.5 py-2.5">
            {statusNote}
          </p>
        )}

        {/* Botones de descarga y compartir */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadImage}
            disabled={!cardDataUrl || sharing}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] disabled:opacity-50 text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            {inInstagram ? (
              <>
                <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
                {sharing ? 'Preparando...' : 'Guardar / Abrir imagen'}
              </>
            ) : (
              <>
                <Download size={16} strokeWidth={1.5} aria-hidden="true" />
                Descargar imagen
              </>
            )}
          </button>

          {typeof navigator !== 'undefined' && navigator.share ? (
            <button
              type="button"
              onClick={handleNativeShare}
              disabled={!cardDataUrl || sharing}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DEC9] disabled:opacity-50 text-[#1F1A17] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
              {sharing ? 'Compartiendo...' : 'Compartir en apps'}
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