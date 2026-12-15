import { useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import { GIFT_BOXES } from '../data/catalog.js';

export default function GiftModal({ isOpen, ownerName, onClose, onSubmitGift }) {
  const [sender, setSender] = useState('');
  const [boxId, setBoxId] = useState('carmesi');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!sender.trim() || !message.trim()) return;

    onSubmitGift({
      id: `gift-${Date.now()}`,
      sender: sender.trim().slice(0, 28),
      boxId,
      message: message.trim().slice(0, 280),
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1612]/80 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#182C24] border border-[#F5EFE4]/10 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 id="gift-modal-title" className="font-display text-2xl text-[#F5EFE4]">
              Dejar regalo para {ownerName}
            </h2>
            <p className="text-sm text-[#B8C7BF] mt-1">
              El mensaje permanecerá cerrado dentro del saco hasta el 25 de diciembre.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-2 rounded-lg text-[#B8C7BF] hover:text-[#F5EFE4] hover:bg-[#20382E] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="block text-sm text-[#F5EFE4] mb-2">Elige una caja</span>
            <div className="grid grid-cols-4 gap-2.5">
              {GIFT_BOXES.map((item) => {
                const selected = item.id === boxId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBoxId(item.id)}
                    aria-pressed={selected}
                    aria-label={item.name}
                    className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border transition-colors ${
                      selected
                        ? 'bg-[#20382E] border-[#C8A464]'
                        : 'bg-[#11211B] border-[#F5EFE4]/10 hover:border-[#F5EFE4]/25'
                    }`}
                  >
                    <span
                      className="w-8 h-7 rounded-md relative block"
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
                    <span className="text-xs text-[#B8C7BF]">{item.name.replace('Caja ', '')}</span>
                    {selected && <span className="sr-only">Seleccionada</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="sender-name" className="block text-sm text-[#F5EFE4] mb-1.5">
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#11211B] border border-[#F5EFE4]/12 text-[#F5EFE4] placeholder-[#B8C7BF]/45 text-sm"
            />
          </div>

          <div>
            <label htmlFor="gift-message" className="block text-sm text-[#F5EFE4] mb-1.5">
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#11211B] border border-[#F5EFE4]/12 text-[#F5EFE4] placeholder-[#B8C7BF]/45 text-sm resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm text-[#B8C7BF] hover:text-[#F5EFE4] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D1493F] hover:bg-[#BE3E35] text-[#FFFDF9] text-sm font-medium transition-colors"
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