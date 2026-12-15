import { useEffect, useState } from 'react';
import { X, Check, Tag } from 'lucide-react';
import { GIFT_BOXES, GIFT_FONTS, GIFT_TAGS } from '../data/catalog.js';

const COOLDOWN_KEY = 'lazo_last_gift_ts';
const COOLDOWN_MS = 15000; // 15 segundos entre envíos desde el mismo navegador

function generateGiftId() {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `gift-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function GiftModal({ isOpen, ownerName, onClose, onSubmitGift }) {
  const [sender, setSender] = useState('');
  const [boxId, setBoxId] = useState('carmesi');
  const [fontId, setFontId] = useState('editorial');
  const [tagId, setTagId] = useState('carino');
  const [message, setMessage] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState(''); // Campo trampa invisible (honeypot)
  const [rateError, setRateError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setRateError('');
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedBox = GIFT_BOXES.find((b) => b.id === boxId) || GIFT_BOXES[0];
  const selectedFont = GIFT_FONTS.find((f) => f.id === fontId) || GIFT_FONTS[0];
  const selectedTag = GIFT_TAGS.find((t) => t.id === tagId) || GIFT_TAGS[0];

  const handleSubmit = (event) => {
    event.preventDefault();
    setRateError('');

    // Si un bot rellena el campo oculto, cerramos sin escribir en Firestore
    if (websiteTrap.trim() !== '') {
      onClose();
      return;
    }

    const cleanSender = sender.trim().slice(0, 28);
    const cleanMessage = message.trim().slice(0, 280);
    if (!cleanSender || !cleanMessage) return;

    // Enfriamiento anti-spam entre envíos consecutivos
    try {
      const lastTs = Number(window.localStorage.getItem(COOLDOWN_KEY) || 0);
      const elapsed = Date.now() - lastTs;
      if (elapsed < COOLDOWN_MS) {
        const waitSec = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        setRateError(`Espera ${waitSec} s antes de enviar otro regalo.`);
        return;
      }
      window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch {
      // Si localStorage está restringido, continúa con las reglas de Firestore
    }

    onSubmitGift({
      id: generateGiftId(),
      sender: cleanSender,
      boxId,
      fontId,
      tagId,
      message: cleanMessage,
      createdAt: new Date().toISOString().slice(0, 10),
    });

    setSender('');
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1A17]/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/12 p-6 shadow-xl animate-card-reveal max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="gift-modal-title" className="font-display text-2xl text-[#1F1A17]">
              Dejar regalo para {ownerName}
            </h2>
            <p className="text-sm text-[#5C5349] mt-1">
              Elige el envoltorio, la etiqueta y el estilo de letra de tu postal.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-2 rounded-lg text-[#5C5349] hover:text-[#1F1A17] hover:bg-[#F2ECE1] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Vista previa en vivo del paquete y etiqueta */}
        <div className="mb-5 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/10 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-lg relative shrink-0 border border-[#1F1A17]/10 transition-colors"
              style={{ backgroundColor: selectedBox.box }}
              aria-hidden="true"
            >
              <span
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 transition-colors"
                style={{ backgroundColor: selectedBox.ribbon }}
              />
              <span
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 transition-colors"
                style={{ backgroundColor: selectedBox.ribbon }}
              />
            </span>
            <div className="truncate">
              <p className="text-xs font-medium text-[#1F1A17] truncate">
                De {sender.trim() || 'Tu nombre'}
              </p>
              <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md bg-[#F2ECE1] text-[11px] text-[#2D5A44] font-medium">
                <Tag size={10} strokeWidth={1.7} aria-hidden="true" />
                {selectedTag.label}
              </span>
            </div>
          </div>

          <span className="text-[11px] text-[#5C5349] shrink-0">
            Caja {selectedBox.name}
          </span>
        </div>

        {rateError && (
          <p role="alert" className="mb-4 p-3 rounded-xl bg-[#C83E34]/10 text-xs text-[#C83E34]">
            {rateError}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo trampa oculto para bots */}
          <div aria-hidden="true" className="hidden">
            <label htmlFor="gift-website-field">Sitio web</label>
            <input
              id="gift-website-field"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={websiteTrap}
              onChange={(e) => setWebsiteTrap(e.target.value)}
            />
          </div>

          {/* 1. Colores de caja */}
          <div>
            <span className="block text-xs font-medium text-[#1F1A17] mb-2">
              Color de envoltorio y listón
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {GIFT_BOXES.map((item) => {
                const selected = item.id === boxId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBoxId(item.id)}
                    aria-pressed={selected}
                    aria-label={item.name}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                      selected
                        ? 'bg-[#F2ECE1] border-[#C83E34]'
                        : 'bg-[#FAF6EF] border-[#1F1A17]/10 hover:border-[#1F1A17]/25'
                    }`}
                  >
                    <span
                      className="w-7 h-6 rounded-md relative block border border-[#1F1A17]/10"
                      style={{ backgroundColor: item.box }}
                    >
                      <span
                        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5"
                        style={{ backgroundColor: item.ribbon }}
                      />
                      <span
                        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5"
                        style={{ backgroundColor: item.ribbon }}
                      />
                    </span>
                    <span className="text-[11px] text-[#5C5349]">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Etiqueta de dedicatoria */}
          <div>
            <span className="block text-xs font-medium text-[#1F1A17] mb-2">
              Etiqueta del paquete
            </span>
            <div className="flex flex-wrap gap-2">
              {GIFT_TAGS.map((tag) => {
                const selected = tag.id === tagId;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setTagId(tag.id)}
                    aria-pressed={selected}
                    className={`px-3 py-1.5 rounded-xl text-xs border transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                      selected
                        ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17] font-medium'
                        : 'bg-[#FAF6EF] border-[#1F1A17]/10 text-[#5C5349] hover:text-[#1F1A17]'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Estilo de letra */}
          <div>
            <span className="block text-xs font-medium text-[#1F1A17] mb-2">
              Tipo de letra de la carta
            </span>
            <div className="grid grid-cols-3 gap-2">
              {GIFT_FONTS.map((font) => {
                const selected = font.id === fontId;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => setFontId(font.id)}
                    aria-pressed={selected}
                    className={`px-3 py-2 rounded-xl border text-center transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                      selected
                        ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17]'
                        : 'bg-[#FAF6EF] border-[#1F1A17]/10 text-[#5C5349] hover:text-[#1F1A17]'
                    }`}
                  >
                    <span className={`block text-sm text-[#1F1A17] ${font.className}`}>
                      Aa
                    </span>
                    <span className="block text-[11px] text-[#5C5349] mt-0.5">
                      {font.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Nombre y mensaje */}
          <div>
            <label htmlFor="sender-name" className="block text-xs font-medium text-[#1F1A17] mb-1.5">
              Tu nombre o apodo
            </label>
            <input
              id="sender-name"
              type="text"
              required
              maxLength={28}
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Ej. Valeria"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/15 text-[#1F1A17] placeholder-[#7A7065] text-sm"
            />
          </div>

          <div>
            <label htmlFor="gift-message" className="block text-xs font-medium text-[#1F1A17] mb-1.5">
              Dedicatoria navideña
            </label>
            <textarea
              id="gift-message"
              required
              rows={3}
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe unas palabras para abrir el 25 de diciembre"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/15 text-[#1F1A17] placeholder-[#7A7065] resize-none ${
                fontId === 'handwriting' ? 'font-handwriting text-xl' : selectedFont.className + ' text-sm'
              }`}
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm text-[#5C5349] hover:text-[#1F1A17] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
            >
              <Check size={16} strokeWidth={1.5} aria-hidden="true" />
              Guardar en el saco
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}