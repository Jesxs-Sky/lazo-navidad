import { useEffect, useState } from 'react';
import { Gift, Share2, Lock, Unlock, Check, ArrowLeft } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import SantaDiorama from './components/SantaDiorama.jsx';
import GiftModal from './components/GiftModal.jsx';
import LegalModal from './components/LegalModal.jsx';
import CookieBanner from './components/CookieBanner.jsx';
import {
  BEAR_COLORS,
  BEAR_ACCESSORIES,
  GIFT_BOXES,
  INITIAL_SAMPLE_GIFTS,
} from './data/catalog.js';
import {
  loadLocalSack,
  saveLocalSack,
  clearAllUserData,
  encodeSackToUrl,
  decodeSackFromUrl,
} from './utils/storage.js';

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'create' | 'sack'
  const [sack, setSack] = useState(null);

  // Estado del formulario de creación
  const [ownerInput, setOwnerInput] = useState('');
  const [bearColor, setBearColor] = useState('miel');
  const [bearAccessory, setBearAccessory] = useState('bufanda');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedAge, setAcceptedAge] = useState(false);

  // Estados de interacción en la vista del saco
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isDec25Preview, setIsDec25Preview] = useState(false);
  const [openedGift, setOpenedGift] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [dropCounter, setDropCounter] = useState(0);

  // Modal legal
  const [legalTab, setLegalTab] = useState(null);

  useEffect(() => {
    const sharedFromUrl = decodeSackFromUrl();
    const savedLocal = loadLocalSack();

    if (sharedFromUrl) {
      const merged = {
        ...sharedFromUrl,
        gifts:
          savedLocal && savedLocal.ownerName === sharedFromUrl.ownerName
            ? savedLocal.gifts
            : INITIAL_SAMPLE_GIFTS,
      };
      setSack(merged);
      setView('sack');
    } else if (savedLocal) {
      setSack(savedLocal);
    }
  }, []);

  const handleCreateSack = (event) => {
    event.preventDefault();
    if (!ownerInput.trim() || !acceptedTerms || !acceptedAge) return;

    const newSack = {
      ownerName: ownerInput.trim().slice(0, 32),
      bearColor,
      bearAccessory,
      gifts: INITIAL_SAMPLE_GIFTS,
    };

    setSack(newSack);
    saveLocalSack(newSack);
    const shareUrl = encodeSackToUrl(newSack);
    window.history.replaceState({}, '', shareUrl);
    setView('sack');
  };

  const handleAddGift = (newGift) => {
    if (!sack) return;
    const updated = {
      ...sack,
      gifts: [...sack.gifts, newGift],
    };
    setSack(updated);
    saveLocalSack(updated);
    setDropCounter((c) => c + 1);
  };

  const handleCopyShareLink = async () => {
    if (!sack) return;
    const url = encodeSackToUrl(sack);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      window.prompt('Copia tu enlace para compartir:', url);
    }
  };

  const handleDeleteAll = () => {
    clearAllUserData();
    setSack(null);
    setOwnerInput('');
    setAcceptedTerms(false);
    setAcceptedAge(false);
    setIsDec25Preview(false);
    setOpenedGift(null);
    setView('landing');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#11211B] text-[#F5EFE4]">
      <Navbar
        onGoHome={() => setView('landing')}
        hasSack={Boolean(sack) && view !== 'sack'}
        onOpenSack={() => setView('sack')}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-6 flex flex-col justify-center">
        {/* ================= VISTA 1: PORTADA ================= */}
        {view === 'landing' && (
          <section className="flex flex-col items-center text-center max-w-xl mx-auto py-4">
            <SantaDiorama
              bearColorId="miel"
              bearAccessory="bufanda"
              gifts={INITIAL_SAMPLE_GIFTS}
            />

            <h1 className="font-display text-3xl sm:text-5xl tracking-tight text-[#F5EFE4] mt-4">
              Un saco para tus regalos de Navidad
            </h1>

            <p className="text-base text-[#B8C7BF] leading-relaxed mt-3 max-w-md">
              Personaliza tu oso junto a Santa, comparte tu enlace y guarda las dedicatorias de tus amigos hasta el 25 de diciembre.
            </p>

            <div className="mt-7 flex flex-col items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setView('create')}
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#D1493F] hover:bg-[#BE3E35] text-[#FFFDF9] text-sm font-medium transition-colors"
              >
                Crear mi saco navideño
              </button>

              {sack && (
                <button
                  type="button"
                  onClick={() => setView('sack')}
                  className="text-sm text-[#B8C7BF] hover:text-[#F5EFE4] transition-colors py-1"
                >
                  Continuar al saco de {sack.ownerName}
                </button>
              )}
            </div>
          </section>
        )}

        {/* ================= VISTA 2: CREAR Y PERSONALIZAR ================= */}
        {view === 'create' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-4">
            <div className="lg:col-span-6">
              <SantaDiorama
                ownerName={ownerInput || 'ti'}
                bearColorId={bearColor}
                bearAccessory={bearAccessory}
                gifts={INITIAL_SAMPLE_GIFTS}
              />
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#182C24] border border-[#F5EFE4]/10 p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setView('landing')}
                className="inline-flex items-center gap-1.5 text-xs text-[#B8C7BF] hover:text-[#F5EFE4] transition-colors mb-4"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
                Volver al inicio
              </button>

              <h1 className="font-display text-2xl sm:text-3xl text-[#F5EFE4]">
                Prepara tu escena
              </h1>
              <p className="text-sm text-[#B8C7BF] mt-1.5">
                Elige cómo se verá tu oso acompañando a Santa.
              </p>

              <form onSubmit={handleCreateSack} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="owner-name" className="block text-sm text-[#F5EFE4] mb-1.5">
                    Tu nombre o apodo
                  </label>
                  <input
                    id="owner-name"
                    type="text"
                    required
                    maxLength={32}
                    value={ownerInput}
                    onChange={(e) => setOwnerInput(e.target.value)}
                    placeholder="Ej. Jesús"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#11211B] border border-[#F5EFE4]/12 text-[#F5EFE4] placeholder-[#B8C7BF]/45 text-sm"
                  />
                </div>

                <div>
                  <span className="block text-sm text-[#F5EFE4] mb-2">Color del oso</span>
                  <div className="flex flex-wrap gap-2.5">
                    {BEAR_COLORS.map((color) => {
                      const active = color.id === bearColor;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setBearColor(color.id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs border transition-colors ${
                            active
                              ? 'bg-[#20382E] border-[#C8A464] text-[#F5EFE4]'
                              : 'bg-[#11211B] border-[#F5EFE4]/10 text-[#B8C7BF] hover:text-[#F5EFE4]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-[#F5EFE4]/20"
                            style={{ backgroundColor: color.body }}
                            aria-hidden="true"
                          />
                          {color.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm text-[#F5EFE4] mb-2">Accesorio</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {BEAR_ACCESSORIES.map((acc) => {
                      const active = acc.id === bearAccessory;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setBearAccessory(acc.id)}
                          aria-pressed={active}
                          className={`px-3 py-2 rounded-xl text-xs text-left border transition-colors ${
                            active
                              ? 'bg-[#20382E] border-[#C8A464] text-[#F5EFE4]'
                              : 'bg-[#11211B] border-[#F5EFE4]/10 text-[#B8C7BF] hover:text-[#F5EFE4]'
                          }`}
                        >
                          {acc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Casillas explícitas de consentimiento y edad */}
                <div className="space-y-2.5 pt-2 border-t border-[#F5EFE4]/10">
                  <label className="flex items-start gap-2.5 text-xs text-[#B8C7BF] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 rounded accent-[#D1493F]"
                    />
                    <span>
                      He leído y acepto la{' '}
                      <button
                        type="button"
                        onClick={() => setLegalTab('privacidad')}
                        className="underline text-[#F5EFE4] hover:text-[#C8A464]"
                      >
                        Política de privacidad
                      </button>{' '}
                      y los{' '}
                      <button
                        type="button"
                        onClick={() => setLegalTab('terminos')}
                        className="underline text-[#F5EFE4] hover:text-[#C8A464]"
                      >
                        Términos del servicio
                      </button>
                      .
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-[#B8C7BF] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={acceptedAge}
                      onChange={(e) => setAcceptedAge(e.target.checked)}
                      className="mt-0.5 rounded accent-[#D1493F]"
                    />
                    <span>
                      Confirmo tener al menos 14 años o contar con el permiso de madre, padre o tutor.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#D1493F] hover:bg-[#BE3E35] text-[#FFFDF9] text-sm font-medium transition-colors"
                >
                  Generar enlace de mi saco
                </button>
              </form>
            </div>
          </section>
        )}

        {/* ================= VISTA 3: SACO COMPARTIDO ================= */}
        {view === 'sack' && sack && (
          <section className="flex flex-col items-center text-center max-w-2xl mx-auto py-2">
            <SantaDiorama
              ownerName={sack.ownerName}
              bearColorId={sack.bearColor}
              bearAccessory={sack.bearAccessory}
              gifts={sack.gifts}
              dropTrigger={dropCounter}
            />

            <h1 className="font-display text-3xl sm:text-4xl text-[#F5EFE4] mt-3">
              El saco de {sack.ownerName}
            </h1>
            <p className="text-sm text-[#B8C7BF] mt-1.5">
              {isDec25Preview
                ? 'Ya es 25 de diciembre. Toca cualquier regalo para leer su dedicatoria.'
                : 'Los mensajes permanecerán guardados hasta el 25 de diciembre.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsGiftModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D1493F] hover:bg-[#BE3E35] text-[#FFFDF9] text-sm font-medium transition-colors"
              >
                <Gift size={16} strokeWidth={1.5} aria-hidden="true" />
                Dejar un regalo
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#182C24] hover:bg-[#20382E] border border-[#F5EFE4]/12 text-[#F5EFE4] text-sm transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check size={16} strokeWidth={1.5} className="text-[#C8A464]" aria-hidden="true" />
                    Enlace copiado
                  </>
                ) : (
                  <>
                    <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
                    Compartir enlace
                  </>
                )}
              </button>
            </div>

            <div className="w-full mt-10 text-left">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-medium text-[#F5EFE4]">
                  Regalos guardados ({sack.gifts.length})
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setIsDec25Preview((prev) => !prev);
                    setOpenedGift(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#C8A464] hover:underline"
                >
                  {isDec25Preview ? (
                    <>
                      <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
                      Volver a vista previa cerrada
                    </>
                  ) : (
                    <>
                      <Unlock size={14} strokeWidth={1.5} aria-hidden="true" />
                      Simular apertura del 25 de diciembre
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sack.gifts.map((gift) => {
                  const boxStyle =
                    GIFT_BOXES.find((b) => b.id === gift.boxId) || GIFT_BOXES[0];

                  return (
                    <button
                      key={gift.id}
                      type="button"
                      disabled={!isDec25Preview}
                      onClick={() => isDec25Preview && setOpenedGift(gift)}
                      className={`flex items-center justify-between gap-3 p-4 rounded-xl border text-left transition-colors ${
                        isDec25Preview
                          ? 'bg-[#182C24] border-[#C8A464]/40 hover:bg-[#20382E] cursor-pointer'
                          : 'bg-[#182C24]/70 border-[#F5EFE4]/10 cursor-default'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-8 h-8 rounded-lg shrink-0 relative"
                          style={{ backgroundColor: boxStyle.box }}
                          aria-hidden="true"
                        >
                          <span
                            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5"
                            style={{ backgroundColor: boxStyle.ribbon }}
                          />
                        </span>
                        <div className="truncate">
                          <p className="text-sm font-medium text-[#F5EFE4] truncate">
                            De {gift.sender}
                          </p>
                          <p className="text-xs text-[#B8C7BF]">
                            {isDec25Preview ? 'Toca para leer mensaje' : 'Disponible el 25 de diciembre'}
                          </p>
                        </div>
                      </div>

                      <span className="text-[#B8C7BF] shrink-0">
                        {isDec25Preview ? (
                          <Unlock size={16} strokeWidth={1.5} aria-hidden="true" />
                        ) : (
                          <Lock size={16} strokeWidth={1.5} aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {openedGift && isDec25Preview && (
              <div
                role="region"
                aria-label={`Mensaje de ${openedGift.sender}`}
                className="w-full mt-6 p-6 rounded-2xl bg-[#F5EFE4] text-[#11211B] text-left border border-[#C8A464]"
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="font-display text-lg text-[#11211B]">
                    De {openedGift.sender}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenedGift(null)}
                    className="text-xs text-[#11211B]/70 hover:text-[#11211B]"
                  >
                    Cerrar tarjeta
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-[#11211B]/90">
                  {openedGift.message}
                </p>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="w-full max-w-5xl mx-auto px-6 py-6 mt-8 border-t border-[#F5EFE4]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8C7BF]">
        <span>Saco Mágico · Proyecto visual navideño</span>

        <nav aria-label="Enlaces legales" className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setLegalTab('privacidad')}
            className="hover:text-[#F5EFE4] transition-colors"
          >
            Privacidad
          </button>
          <button
            type="button"
            onClick={() => setLegalTab('terminos')}
            className="hover:text-[#F5EFE4] transition-colors"
          >
            Términos
          </button>
          <button
            type="button"
            onClick={() => setLegalTab('cookies')}
            className="hover:text-[#F5EFE4] transition-colors"
          >
            Cookies y licencias
          </button>
          <button
            type="button"
            onClick={() => setLegalTab('responsable')}
            className="hover:text-[#F5EFE4] transition-colors"
          >
            Responsable
          </button>
          <button
            type="button"
            onClick={handleDeleteAll}
            className="text-[#D1493F] hover:underline"
          >
            Borrar datos
          </button>
        </nav>
      </footer>

      <GiftModal
        isOpen={isGiftModalOpen}
        ownerName={sack?.ownerName || ''}
        onClose={() => setIsGiftModalOpen(false)}
        onSubmitGift={handleAddGift}
      />

      <LegalModal
        activeTab={legalTab}
        onSelectTab={setLegalTab}
        onClose={() => setLegalTab(null)}
        onDeleteAllData={handleDeleteAll}
      />

      <CookieBanner onOpenPolicy={() => setLegalTab('cookies')} />
    </div>
  );
}