import { useEffect, useRef, useState } from 'react';
import {
  Gift,
  Share2,
  Lock,
  Unlock,
  ArrowLeft,
  Palette,
  Calendar,
  SlidersHorizontal,
  RefreshCw,
  Tag,
  Coffee,
} from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import SantaScene3D from './components/SantaScene3D.jsx';
import GiftModal from './components/GiftModal.jsx';
import ShareModal from './components/ShareModal.jsx';
import LegalModal from './components/LegalModal.jsx';
import SupportModal from './components/SupportModal.jsx';
import CookieBanner from './components/CookieBanner.jsx';
import {
  BEAR_COLORS,
  BEAR_ACCESSORIES,
  GIFT_BOXES,
  GIFT_FONTS,
  GIFT_TAGS,
  INITIAL_SAMPLE_GIFTS,
  getDaysUntilChristmas,
} from './data/catalog.js';
import {
  loadLocalSack,
  saveLocalSack,
  clearAllUserData,
} from './utils/storage.js';
import {
  parseCurrentRoute,
  navigateTo,
  buildShareableSackUrl,
} from './utils/router.js';
import {
  ensureAnonymousAuth,
  createSackInCloud,
  fetchSackFromCloud,
  addGiftToCloudSack,
  updateBearInCloudSack,
} from './utils/firebaseSacks.js';

function decodeSharedPayload(raw) {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(atob(raw)));
    if (!parsed.o) return null;
    return {
      ownerName: String(parsed.o).slice(0, 32),
      bearColor: parsed.c || 'miel',
      bearAccessory: parsed.a || 'bufanda',
    };
  } catch {
    return null;
  }
}

function isUnlockedFromChristmas() {
  const now = new Date();
  const unlockDate = new Date(2026, 11, 25, 0, 0, 0, 0); // 25 de diciembre de 2026
  return now >= unlockDate;
}

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'create' | 'sack'
  const [sack, setSack] = useState(null);
  const [isOwnSack, setIsOwnSack] = useState(false);

  // Estados de carga y sincronización en la nube
  const [isLoadingSack, setIsLoadingSack] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingGift, setIsSendingGift] = useState(false);
  const [syncError, setSyncError] = useState('');

  // Estado del formulario de creación
  const [ownerInput, setOwnerInput] = useState('');
  const [bearColor, setBearColor] = useState('miel');
  const [bearAccessory, setBearAccessory] = useState('bufanda');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedAge, setAcceptedAge] = useState(false);

  // Estados de interacción en la vista del saco
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPreview25Url, setIsPreview25Url] = useState(false);
  const [isCustomizingBear, setIsCustomizingBear] = useState(false);
  const [openedGift, setOpenedGift] = useState(null);
  const [dropCounter, setDropCounter] = useState(0);
  const [lastDroppedBoxId, setLastDroppedBoxId] = useState('carmesi');

  // Demo interactiva en portada
  const [sampleCardOpen, setSampleCardOpen] = useState(false);

  // Modales legal y de apoyo
  const [legalTab, setLegalTab] = useState(null);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);

  // Referencia para fotografiar el canvas 3D
  const sceneCaptureRef = useRef(null);

  const daysLeft = getDaysUntilChristmas();
  const canOpenGifts = isUnlockedFromChristmas() || isPreview25Url;

  useEffect(() => {
    ensureAnonymousAuth().catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;

    const syncRoute = async () => {
      const route = parseCurrentRoute();
      const savedLocal = loadLocalSack();
      setIsPreview25Url(Boolean(route.preview25));
      setSyncError('');

      if (route.sackId) {
        setView('sack');
        const localMatchesId = Boolean(savedLocal && savedLocal.id === route.sackId);

        if (localMatchesId) {
          setSack(savedLocal);
          setIsOwnSack(true);
        } else {
          setIsOwnSack(false);
        }

        setIsLoadingSack(true);
        try {
          const [authUser, cloudSack] = await Promise.all([
            ensureAnonymousAuth().catch(() => null),
            fetchSackFromCloud(route.sackId),
          ]);
          if (!active) return;

          if (cloudSack) {
            const verifiedOwner = cloudSack.ownerUid
              ? Boolean(authUser?.uid && authUser.uid === cloudSack.ownerUid)
              : localMatchesId;

            setSack(cloudSack);
            setIsOwnSack(verifiedOwner);

            if (verifiedOwner) {
              saveLocalSack(cloudSack);
            }
          } else if (!localMatchesId) {
            setSyncError('No encontramos este saco. Verifica que el enlace esté completo.');
          }
        } catch (err) {
          if (active && !localMatchesId) {
            setSyncError(
              err?.message || 'No pudimos conectar con el servidor en este momento. Intenta recargar.'
            );
          }
        } finally {
          if (active) setIsLoadingSack(false);
        }
        return;
      }

      const sharedFromUrl = decodeSharedPayload(route.sharedParam);
      if (sharedFromUrl) {
        const ownsThis = Boolean(
          savedLocal && savedLocal.ownerName === sharedFromUrl.ownerName
        );
        setIsOwnSack(ownsThis);
        setSack({
          ...sharedFromUrl,
          gifts: ownsThis ? savedLocal.gifts : INITIAL_SAMPLE_GIFTS,
        });
        setView('sack');
        return;
      }

      if (route.view === 'sack') {
        if (!savedLocal) {
          navigateTo('/crear', { replace: true });
          return;
        }
        setSack(savedLocal);
        setIsOwnSack(true);
        setView('sack');

        if (savedLocal.id) {
          Promise.all([
            ensureAnonymousAuth().catch(() => null),
            fetchSackFromCloud(savedLocal.id),
          ])
            .then(([authUser, cloudSack]) => {
              if (!active || !cloudSack) return;
              const verifiedOwner = cloudSack.ownerUid
                ? Boolean(authUser?.uid && authUser.uid === cloudSack.ownerUid)
                : true;
              setSack(cloudSack);
              setIsOwnSack(verifiedOwner);
              if (verifiedOwner) {
                saveLocalSack(cloudSack);
              }
            })
            .catch(() => {});
        }
        return;
      }

      if (savedLocal) {
        setSack((prev) => prev || savedLocal);
        setIsOwnSack(true);
      }

      setView(route.view);

      if (route.sectionId) {
        requestAnimationFrame(() => {
          const el = document.getElementById(route.sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('app:navigate', syncRoute);
    return () => {
      active = false;
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('app:navigate', syncRoute);
    };
  }, []);

  const handleNavigateSection = (sectionId) => {
    if (view !== 'landing') {
      navigateTo(`/${sectionId}`);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCreateSack = async (event) => {
    event.preventDefault();
    if (!ownerInput.trim() || !acceptedTerms || !acceptedAge || isSubmitting) return;

    setIsSubmitting(true);
    setSyncError('');

    const draftSack = {
      ownerName: ownerInput.trim().slice(0, 32),
      bearColor,
      bearAccessory,
      gifts: [],
    };

    try {
      const createdSack = await createSackInCloud(draftSack);
      setSack(createdSack);
      setIsOwnSack(true);
      saveLocalSack(createdSack);

      const fullUrl = buildShareableSackUrl(createdSack);
      const hashPart = fullUrl.slice(fullUrl.indexOf('#'));
      navigateTo(hashPart);
    } catch (err) {
      setSyncError(
        err?.code
          ? `No se pudo guardar el saco (${err.code}). Revisa tu conexión e intenta de nuevo.`
          : err?.message || 'No se pudo guardar el saco en la nube. Revisa tu conexión e intenta de nuevo.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateBearInSack = async (nextColor, nextAccessory) => {
    if (!sack || !isOwnSack) return;
    const prevSack = sack;
    const updated = {
      ...sack,
      bearColor: nextColor,
      bearAccessory: nextAccessory,
    };
    setSack(updated);
    setSyncError('');

    if (sack.id) {
      try {
        await updateBearInCloudSack(sack.id, nextColor, nextAccessory);
        saveLocalSack(updated);
      } catch (err) {
        setSack(prevSack);
        setSyncError(
          err?.code
            ? `No se pudo guardar el cambio del oso (${err.code}).`
            : err?.message || 'No se pudo guardar el cambio del oso en la nube.'
        );
      }
    } else {
      saveLocalSack(updated);
    }
  };

  const handleAddGift = async (newGift) => {
    if (!sack || isSendingGift) return;

    setIsSendingGift(true);
    setSyncError('');

    const cleanGift = {
      id: String(newGift.id),
      sender: String(newGift.sender).trim().slice(0, 28),
      boxId: String(newGift.boxId || 'carmesi'),
      fontId: String(newGift.fontId || 'editorial'),
      tagId: String(newGift.tagId || 'carino'),
      message: String(newGift.message).trim().slice(0, 280),
      createdAt: String(newGift.createdAt || new Date().toISOString().slice(0, 10)).slice(0, 20),
    };

    try {
      if (sack.id) {
        await addGiftToCloudSack(sack.id, cleanGift);
      }

      const updated = {
        ...sack,
        gifts: [...sack.gifts, cleanGift],
      };
      setSack(updated);
      setLastDroppedBoxId(cleanGift.boxId || 'carmesi');
      setDropCounter((c) => c + 1);

      if (isOwnSack) {
        saveLocalSack(updated);
      }
    } catch (err) {
      console.error('Error al enviar regalo a Firestore:', err);
      setSyncError(
        err?.code
          ? `No se pudo guardar el regalo en la nube (${err.code}: ${err.message}).`
          : err?.message || 'Hubo un error al enviar el regalo a la nube.'
      );
    } finally {
      setIsSendingGift(false);
    }
  };

  const handleRefreshGifts = async () => {
    if (!sack?.id || isLoadingSack) return;
    setIsLoadingSack(true);
    setSyncError('');
    try {
      const cloudSack = await fetchSackFromCloud(sack.id);
      if (cloudSack) {
        setSack(cloudSack);
        if (isOwnSack) {
          saveLocalSack(cloudSack);
        }
      }
    } catch {
      setSyncError('No se pudieron actualizar los regalos.');
    } finally {
      setIsLoadingSack(false);
    }
  };

  const handleDeleteAll = () => {
    clearAllUserData();
    setSack(null);
    setIsOwnSack(false);
    setOwnerInput('');
    setAcceptedTerms(false);
    setAcceptedAge(false);
    setIsCustomizingBear(false);
    setOpenedGift(null);
    navigateTo('/', { replace: true });
  };

  const localSavedSack = loadLocalSack();
  const currentShareUrl = sack ? buildShareableSackUrl(sack) : '';

  const openedFontClass = openedGift
    ? GIFT_FONTS.find((f) => f.id === openedGift.fontId)?.className || 'font-sans'
    : 'font-sans';
  const openedTag = openedGift
    ? GIFT_TAGS.find((t) => t.id === openedGift.tagId)
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EF] text-[#1F1A17]">
      <Navbar
        view={view}
        hasSack={Boolean(localSavedSack)}
        sackOwnerName={localSavedSack?.ownerName || ''}
        onNavigate={(path) =>
          path === '/saco' && localSavedSack?.id
            ? navigateTo(`/saco?id=${encodeURIComponent(localSavedSack.id)}`)
            : navigateTo(path)
        }
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-6">
        {view === 'landing' && (
          <div className="py-8 sm:py-12 space-y-20">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 text-left">
                <div className="reveal-stagger-1 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F2ECE1] border border-[#1F1A17]/8 text-xs text-[#5C5349] mb-5">
                  <Calendar size={14} strokeWidth={1.5} className="text-[#2D5A44]" aria-hidden="true" />
                  <span className="tabular-nums">
                    {daysLeft === 0
                      ? 'Hoy es 25 de diciembre'
                      : `Faltan ${daysLeft} días para abrir los regalos el 25 de diciembre`}
                  </span>
                </div>

                <h1 className="reveal-stagger-2 font-display text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-[#1F1A17]">
                  Un saco navideño para guardar los mensajes de tus amigos
                </h1>

                <p className="reveal-stagger-3 text-base sm:text-lg text-[#5C5349] leading-relaxed mt-4 max-w-xl">
                  Personaliza tu oso de peluche junto a Santa en 3D, comparte tu enlace y recibe cajas con dedicatorias que permanecerán cerradas hasta Navidad.
                </p>

                <div className="reveal-stagger-4 mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigateTo('/crear')}
                    className="px-6 py-3.5 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
                  >
                    Crear mi saco navideño
                  </button>

                  {localSavedSack ? (
                    <button
                      type="button"
                      onClick={() =>
                        navigateTo(
                          localSavedSack.id
                            ? `/saco?id=${encodeURIComponent(localSavedSack.id)}`
                            : '/saco'
                        )
                      }
                      className="px-5 py-3.5 rounded-xl bg-[#FFFDF9] hover:bg-[#F2ECE1] border border-[#1F1A17]/12 text-[#1F1A17] text-sm transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      Ir al saco de {localSavedSack.ownerName}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleNavigateSection('como-funciona')}
                      className="px-5 py-3.5 rounded-xl bg-[#FFFDF9] hover:bg-[#F2ECE1] border border-[#1F1A17]/12 text-[#1F1A17] text-sm transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      Cómo funciona
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 reveal-stagger-2">
                <SantaScene3D
                  ownerName={localSavedSack?.ownerName || 'ti'}
                  bearColorId={localSavedSack?.bearColor || 'miel'}
                  bearAccessory={localSavedSack?.bearAccessory || 'bufanda'}
                  gifts={
                    localSavedSack?.gifts?.length
                      ? localSavedSack.gifts
                      : INITIAL_SAMPLE_GIFTS
                  }
                  onSackClick={() =>
                    navigateTo(
                      localSavedSack
                        ? localSavedSack.id
                          ? `/saco?id=${encodeURIComponent(localSavedSack.id)}`
                          : '/saco'
                        : '/crear'
                    )
                  }
                />
              </div>
            </section>

            <section id="como-funciona" className="pt-4 scroll-mt-24">
              <div className="max-w-xl mb-8">
                <h2 className="font-display text-2xl sm:text-3xl text-[#1F1A17]">
                  Tres pasos para llenar tu saco
                </h2>
                <p className="text-sm sm:text-base text-[#5C5349] mt-2">
                  Sin crear cuentas con correo ni contraseñas. Todo funciona desde tu navegador y un enlace compartible.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <article className="rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/10 p-6">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] flex items-center justify-center text-[#C83E34] mb-4">
                    <Palette size={18} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-medium text-[#1F1A17]">
                    1. Elige tu oso y tu nombre
                  </h3>
                  <p className="text-sm text-[#5C5349] leading-relaxed mt-2">
                    Selecciona el color de pelaje y el accesorio del oso que acompañará a Santa junto al saco.
                  </p>
                </article>

                <article className="rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/10 p-6">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] flex items-center justify-center text-[#2D5A44] mb-4">
                    <Share2 size={18} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-medium text-[#1F1A17]">
                    2. Comparte tu postal y enlace
                  </h3>
                  <p className="text-sm text-[#5C5349] leading-relaxed mt-2">
                    Descarga la imagen de tu escena 3D para tus historias y deja el enlace para que tus amigos guarden sus regalos.
                  </p>
                </article>

                <article className="rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/10 p-6">
                  <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] flex items-center justify-center text-[#C49A45] mb-4">
                    <Gift size={18} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-medium text-[#1F1A17]">
                    3. Ábrelos desde el 25 de diciembre
                  </h3>
                  <p className="text-sm text-[#5C5349] leading-relaxed mt-2">
                    Verás quién dejó cada regalo desde el primer momento, y las cartas se abren a partir del 25 de diciembre para siempre.
                  </p>
                </article>
              </div>
            </section>

            <section
              id="apertura-navidad"
              className="rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/10 p-6 sm:p-10 scroll-mt-24"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-2xl sm:text-3xl text-[#1F1A17]">
                    El misterio se guarda hasta Navidad
                  </h2>
                  <p className="text-sm sm:text-base text-[#5C5349] leading-relaxed mt-3">
                    Mientras llegan los regalos, cada paquete muestra únicamente el nombre de quien lo envió. A partir del 25 de diciembre, las cajas quedan abiertas para siempre y puedes seguir recibiendo regalos.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSampleCardOpen((prev) => !prev)}
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2ECE1] hover:bg-[#E7DEC9] text-[#1F1A17] text-xs font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
                  >
                    {sampleCardOpen ? (
                      <>
                        <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
                        Ver paquete sellado
                      </>
                    ) : (
                      <>
                        <Unlock size={14} strokeWidth={1.5} aria-hidden="true" />
                        Probar cómo se abre una tarjeta
                      </>
                    )}
                  </button>
                </div>

                <div className="lg:col-span-7">
                  {!sampleCardOpen ? (
                    <div
                      key="closed-preview"
                      className="rounded-2xl bg-[#FAF6EF] border border-[#1F1A17]/10 p-6 flex items-center justify-between gap-4 animate-card-reveal"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className="w-12 h-12 rounded-xl bg-[#C83E34] relative shrink-0"
                          aria-hidden="true"
                        >
                          <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-[#E7C88B]" />
                          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-[#E7C88B]" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-base font-medium text-[#1F1A17]">De Sofía</p>
                            <span className="px-2 py-0.5 rounded-md bg-[#F2ECE1] text-[11px] text-[#2D5A44] font-medium">
                              Con cariño
                            </span>
                          </div>
                          <p className="text-sm text-[#5C5349] mt-0.5">
                            Guardado en el saco · Disponible desde el 25 de diciembre
                          </p>
                        </div>
                      </div>
                      <Lock size={18} strokeWidth={1.5} className="text-[#5C5349] shrink-0" />
                    </div>
                  ) : (
                    <div
                      key="open-preview"
                      className="rounded-2xl bg-[#FAF6EF] border border-[#C49A45] p-6 animate-postcard-open"
                    >
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg text-[#1F1A17]">De Sofía</span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F2ECE1] text-[11px] text-[#2D5A44] font-medium">
                            Con cariño
                          </span>
                        </div>
                        <span className="text-xs text-[#2D5A44] font-medium">
                          Desde el 25 de diciembre
                        </span>
                      </div>
                      <p className="text-sm sm:text-base leading-relaxed text-[#5C5349]">
                        Gracias por todas las risas de este año. Que el próximo venga lleno de proyectos increíbles.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'create' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-8 sm:py-12">
            <div className="lg:col-span-6 reveal-stagger-1">
              <SantaScene3D
                ownerName={ownerInput || 'ti'}
                bearColorId={bearColor}
                bearAccessory={bearAccessory}
                gifts={INITIAL_SAMPLE_GIFTS}
                interactiveHint="Gira la escena 3D para revisar tu oso desde cualquier ángulo"
              />
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/10 p-6 sm:p-8 reveal-stagger-2">
              <button
                type="button"
                onClick={() => navigateTo('/')}
                className="inline-flex items-center gap-1.5 text-xs text-[#5C5349] hover:text-[#1F1A17] transition-colors mb-4"
              >
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
                Volver al inicio
              </button>

              <h1 className="font-display text-2xl sm:text-3xl text-[#1F1A17]">
                Prepara tu escena navideña
              </h1>
              <p className="text-sm text-[#5C5349] mt-1.5">
                Los cambios se reflejan al instante sobre el modelo 3D.
              </p>

              {syncError && (
                <p role="alert" className="mt-4 p-3 rounded-xl bg-[#C83E34]/10 text-xs text-[#C83E34]">
                  {syncError}
                </p>
              )}

              <form onSubmit={handleCreateSack} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="owner-name" className="block text-sm font-medium text-[#1F1A17] mb-1.5">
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
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6EF] border border-[#1F1A17]/15 text-[#1F1A17] placeholder-[#7A7065] text-sm"
                  />
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#1F1A17] mb-2">
                    Color del oso
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {BEAR_COLORS.map((color) => {
                      const active = color.id === bearColor;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setBearColor(color.id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs border transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                            active
                              ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17] font-medium'
                              : 'bg-[#FAF6EF] border-[#1F1A17]/10 text-[#5C5349] hover:text-[#1F1A17]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-[#1F1A17]/20"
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
                  <span className="block text-sm font-medium text-[#1F1A17] mb-2">
                    Accesorio
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {BEAR_ACCESSORIES.map((acc) => {
                      const active = acc.id === bearAccessory;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setBearAccessory(acc.id)}
                          aria-pressed={active}
                          className={`px-3.5 py-2.5 rounded-xl text-xs text-left border transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                            active
                              ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17] font-medium'
                              : 'bg-[#FAF6EF] border-[#1F1A17]/10 text-[#5C5349] hover:text-[#1F1A17]'
                          }`}
                        >
                          {acc.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-[#1F1A17]/10">
                  <label className="flex items-start gap-2.5 text-xs text-[#5C5349] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 rounded accent-[#C83E34]"
                    />
                    <span>
                      He leído y acepto la{' '}
                      <button
                        type="button"
                        onClick={() => setLegalTab('privacidad')}
                        className="underline text-[#1F1A17] hover:text-[#C83E34]"
                      >
                        Política de privacidad
                      </button>{' '}
                      y los{' '}
                      <button
                        type="button"
                        onClick={() => setLegalTab('terminos')}
                        className="underline text-[#1F1A17] hover:text-[#C83E34]"
                      >
                        Términos del servicio
                      </button>
                      .
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-[#5C5349] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={acceptedAge}
                      onChange={(e) => setAcceptedAge(e.target.checked)}
                      className="mt-0.5 rounded accent-[#C83E34]"
                    />
                    <span>
                      Confirmo tener al menos 14 años o contar con el permiso de madre, padre o tutor.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] disabled:opacity-60 text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
                >
                  {isSubmitting
                    ? 'Creando tu saco en la nube...'
                    : 'Generar enlace y postal de mi saco'}
                </button>
              </form>
            </div>
          </section>
        )}

        {view === 'sack' && (
          <section className="max-w-3xl mx-auto py-8 sm:py-10">
            {syncError && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-2xl bg-[#FFFDF9] border border-[#C83E34]/35 text-sm text-[#C83E34] flex items-center justify-between gap-4"
              >
                <span>{syncError}</span>
                <button
                  type="button"
                  onClick={() => setSyncError('')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#C83E34] text-[#FFFDF9] text-xs font-medium shrink-0"
                >
                  Cerrar
                </button>
              </div>
            )}

            {sack ? (
              <>
                <div className="reveal-stagger-1">
                  <SantaScene3D
                    ownerName={sack.ownerName}
                    bearColorId={sack.bearColor}
                    bearAccessory={sack.bearAccessory}
                    gifts={sack.gifts}
                    dropTrigger={dropCounter}
                    lastDroppedBoxId={lastDroppedBoxId}
                    isUnlockedSeason={canOpenGifts}
                    captureRef={sceneCaptureRef}
                    onSackClick={() => setIsGiftModalOpen(true)}
                    interactiveHint="Toca el saco 3D para dejar un regalo o arrastra para girar"
                  />
                </div>

                <div className="text-center mt-6 reveal-stagger-2">
                  {canOpenGifts && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2ECE1] border border-[#C49A45]/50 text-xs font-medium text-[#2D5A44] mb-2">
                      <Unlock size={13} strokeWidth={1.6} aria-hidden="true" />
                      <span>¡Navidad abierta! Regalos listos para leer</span>
                    </div>
                  )}

                  <h1 className="font-display text-3xl sm:text-4xl text-[#1F1A17]">
                    El saco de {sack.ownerName}
                  </h1>
                  <p className="text-sm sm:text-base text-[#5C5349] mt-1.5">
                    {canOpenGifts
                      ? 'Los regalos ya están abiertos para siempre. Selecciona cualquier caja para leer su postal.'
                      : 'Los mensajes permanecerán guardados dentro del saco hasta el 25 de diciembre.'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={isSendingGift}
                      onClick={() => setIsGiftModalOpen(true)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C83E34] hover:bg-[#B2332A] disabled:opacity-60 text-[#FFFDF9] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      <Gift size={16} strokeWidth={1.5} aria-hidden="true" />
                      {isSendingGift ? 'Guardando regalo...' : 'Dejar un regalo'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsShareModalOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFDF9] hover:bg-[#F2ECE1] border border-[#1F1A17]/12 text-[#1F1A17] text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
                    >
                      <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
                      Compartir postal y enlace
                    </button>

                    {isOwnSack && (
                      <button
                        type="button"
                        onClick={() => setIsCustomizingBear((prev) => !prev)}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FFFDF9] hover:bg-[#F2ECE1] border border-[#1F1A17]/12 text-[#5C5349] hover:text-[#1F1A17] text-sm transition-[transform,background-color] duration-150 active:scale-[0.98]"
                      >
                        <SlidersHorizontal size={16} strokeWidth={1.5} aria-hidden="true" />
                        Personalizar oso
                      </button>
                    )}
                  </div>
                </div>

                {isCustomizingBear && isOwnSack && (
                  <div className="mt-6 rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/12 p-5 animate-card-reveal">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-medium text-[#1F1A17] mb-2">
                          Color de pelaje
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {BEAR_COLORS.map((color) => {
                            const active = color.id === sack.bearColor;
                            return (
                              <button
                                key={color.id}
                                type="button"
                                onClick={() => handleUpdateBearInSack(color.id, sack.bearAccessory)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                                  active
                                    ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17] font-medium'
                                    : 'bg-[#FAF6EF] border-[#1F1A17]/10 text-[#5C5349]'
                                }`}
                              >
                                <span
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: color.body }}
                                />
                                {color.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-[#1F1A17] mb-2">
                          Accesorio
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {BEAR_ACCESSORIES.map((acc) => {
                            const active = acc.id === sack.bearAccessory;
                            return (
                              <button
                                key={acc.id}
                                type="button"
                                onClick={() => handleUpdateBearInSack(sack.bearColor, acc.id)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs border transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] ${
                                  active
                                    ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17] font-medium'
                                    : 'bg-[#FAF6EF] border-[#1F1A17]/10 text-[#5C5349]'
                                }`}
                              >
                                {acc.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-10 reveal-stagger-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h2 className="text-base font-medium text-[#1F1A17] tabular-nums">
                      Regalos guardados ({sack.gifts.length})
                    </h2>

                    {sack.id && (
                      <button
                        type="button"
                        onClick={handleRefreshGifts}
                        disabled={isLoadingSack}
                        className="inline-flex items-center gap-1.5 text-xs text-[#2D5A44] font-medium hover:underline disabled:opacity-50"
                      >
                        <RefreshCw
                          size={13}
                          strokeWidth={1.5}
                          className={isLoadingSack ? 'animate-spin' : ''}
                          aria-hidden="true"
                        />
                        {isLoadingSack ? 'Sincronizando...' : 'Actualizar regalos'}
                      </button>
                    )}
                  </div>

                  {sack.gifts.length === 0 ? (
                    <div className="rounded-2xl bg-[#FFFDF9] border border-[#1F1A17]/10 p-8 text-center">
                      <p className="text-sm text-[#5C5349]">
                        Todavía no hay regalos en este saco. Toca{' '}
                        <strong className="text-[#1F1A17] font-medium">Dejar un regalo</strong> o
                        comparte el enlace para recibir el primero.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {sack.gifts.map((gift) => {
                        const boxStyle =
                          GIFT_BOXES.find((b) => b.id === gift.boxId) || GIFT_BOXES[0];
                        const tagInfo = GIFT_TAGS.find((t) => t.id === gift.tagId);

                        return (
                          <button
                            key={gift.id}
                            type="button"
                            disabled={!canOpenGifts}
                            onClick={() => canOpenGifts && setOpenedGift(gift)}
                            className={`flex items-center justify-between gap-3 p-4 rounded-xl border text-left transition-[transform,background-color,border-color] duration-150 ${
                              canOpenGifts
                                ? 'bg-[#FFFDF9] border-[#C49A45] hover:bg-[#F2ECE1] cursor-pointer active:scale-[0.98]'
                                : 'bg-[#FFFDF9] border-[#1F1A17]/10 cursor-default'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="w-9 h-9 rounded-lg shrink-0 relative border border-[#1F1A17]/10"
                                style={{ backgroundColor: boxStyle.box }}
                                aria-hidden="true"
                              >
                                <span
                                  className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5"
                                  style={{ backgroundColor: boxStyle.ribbon }}
                                />
                                <span
                                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5"
                                  style={{ backgroundColor: boxStyle.ribbon }}
                                />
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <p className="text-sm font-medium text-[#1F1A17] truncate">
                                    De {gift.sender}
                                  </p>
                                  {tagInfo && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F2ECE1] text-[11px] text-[#2D5A44] font-medium">
                                      <Tag size={9} strokeWidth={1.7} aria-hidden="true" />
                                      {tagInfo.label}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#5C5349] mt-0.5">
                                  {canOpenGifts
                                    ? 'Toca para abrir postal'
                                    : 'Disponible desde el 25 de diciembre'}
                                </p>
                              </div>
                            </div>

                            <span className="text-[#5C5349] shrink-0">
                              {canOpenGifts ? (
                                <Unlock size={16} strokeWidth={1.5} className="text-[#2D5A44]" aria-hidden="true" />
                              ) : (
                                <Lock size={16} strokeWidth={1.5} aria-hidden="true" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {openedGift && canOpenGifts && (
                  <div
                    key={openedGift.id}
                    role="region"
                    aria-label={`Mensaje de ${openedGift.sender}`}
                    className="mt-6 p-6 rounded-2xl bg-[#FFFDF9] text-[#1F1A17] text-left border border-[#C49A45] shadow-sm animate-postcard-open"
                  >
                    <div className="flex items-center justify-between gap-4 mb-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-xl text-[#1F1A17]">
                          De {openedGift.sender}
                        </span>
                        {openedTag && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F2ECE1] text-xs text-[#2D5A44] font-medium">
                            <Tag size={11} strokeWidth={1.7} aria-hidden="true" />
                            {openedTag.label}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenedGift(null)}
                        className="text-xs text-[#5C5349] hover:text-[#1F1A17]"
                      >
                        Cerrar postal
                      </button>
                    </div>
                    <p
                      className={`leading-relaxed text-[#5C5349] ${
                        openedGift.fontId === 'handwriting'
                          ? 'font-handwriting text-2xl'
                          : `${openedFontClass} text-sm sm:text-base`
                      }`}
                    >
                      {openedGift.message}
                    </p>
                  </div>
                )}
              </>
            ) : (
              isLoadingSack && (
                <div className="py-20 text-center text-sm text-[#5C5349]">
                  Cargando saco navideño...
                </div>
              )
            )}
          </section>
        )}
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-8 mt-12 border-t border-[#1F1A17]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C5349]">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <span>Lazo · Regalos y dedicatorias navideñas</span>

          <button
            type="button"
            onClick={() => setIsSupportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFDF9] hover:bg-[#F2ECE1] border border-[#1F1A17]/12 text-[#1F1A17] font-medium transition-[transform,background-color] duration-150 active:scale-[0.98]"
          >
            <Coffee size={13} strokeWidth={1.7} className="text-[#C83E34]" aria-hidden="true" />
            <span>Invítame un café</span>
          </button>
        </div>

        <nav aria-label="Enlaces legales" className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setLegalTab('privacidad')}
            className="hover:text-[#1F1A17] transition-colors"
          >
            Privacidad
          </button>
          <button
            type="button"
            onClick={() => setLegalTab('terminos')}
            className="hover:text-[#1F1A17] transition-colors"
          >
            Términos
          </button>
          <button
            type="button"
            onClick={() => setLegalTab('cookies')}
            className="hover:text-[#1F1A17] transition-colors"
          >
            Cookies y licencias
          </button>
          <button
            type="button"
            onClick={() => setLegalTab('responsable')}
            className="hover:text-[#1F1A17] transition-colors"
          >
            Responsable
          </button>
          <button
            type="button"
            onClick={handleDeleteAll}
            className="text-[#C83E34] hover:underline"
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

      <ShareModal
        isOpen={isShareModalOpen}
        ownerName={sack?.ownerName || ''}
        giftCount={sack?.gifts.length || 0}
        shareUrl={currentShareUrl}
        onCaptureScene={() => sceneCaptureRef.current?.()}
        onClose={() => setIsShareModalOpen(false)}
      />

      <LegalModal
        activeTab={legalTab}
        onSelectTab={setLegalTab}
        onClose={() => setLegalTab(null)}
        onDeleteAllData={handleDeleteAll}
      />

      <SupportModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
      />

      <CookieBanner onOpenPolicy={() => setLegalTab('cookies')} />
    </div>
  );
}