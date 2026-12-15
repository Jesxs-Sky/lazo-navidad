import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function Navbar({
  view,
  hasSack,
  sackOwnerName,
  onNavigate,
  onNavigateSection,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (path) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  const handleSection = (sectionId) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-[#FAF6EF]/90 backdrop-blur-xs border-b border-[#1F1A17]/8">
      <div className="w-full max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="inline-flex items-center gap-2.5 text-left text-[#1F1A17] hover:opacity-85 transition-opacity rounded-lg"
        >
          <span className="w-8 h-8 rounded-lg bg-[#FFFDF9] border border-[#1F1A17]/12 flex items-center justify-center">
            <BrandLogo size={20} variant="color" />
          </span>
          <span className="font-display text-xl tracking-tight text-[#1F1A17]">
            Lazo
          </span>
        </button>

        {/* Navegación escritorio */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6 text-sm">
          <button
            type="button"
            onClick={() => handleNav('/')}
            aria-current={view === 'landing' ? 'page' : undefined}
            className={`transition-colors ${
              view === 'landing'
                ? 'text-[#1F1A17] font-medium'
                : 'text-[#5C5349] hover:text-[#1F1A17]'
            }`}
          >
            Inicio
          </button>

          <button
            type="button"
            onClick={() => handleSection('como-funciona')}
            className="text-[#5C5349] hover:text-[#1F1A17] transition-colors"
          >
            Cómo funciona
          </button>

          <button
            type="button"
            onClick={() => handleSection('apertura-navidad')}
            className="text-[#5C5349] hover:text-[#1F1A17] transition-colors"
          >
            Apertura del 25
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {hasSack && (
            <button
              type="button"
              onClick={() => handleNav('/saco')}
              aria-current={view === 'sack' ? 'page' : undefined}
              className={`text-sm transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] px-3.5 py-2 rounded-xl border ${
                view === 'sack'
                  ? 'bg-[#F2ECE1] border-[#C83E34] text-[#1F1A17] font-medium'
                  : 'bg-[#FFFDF9] hover:bg-[#F2ECE1] border-[#1F1A17]/12 text-[#1F1A17]'
              }`}
            >
              Saco de {sackOwnerName}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('/crear')}
            aria-current={view === 'create' ? 'page' : undefined}
            className={`text-sm font-medium transition-[transform,background-color] duration-150 active:scale-[0.98] px-4 py-2 rounded-xl ${
              view === 'create'
                ? 'bg-[#B2332A] text-[#FFFDF9]'
                : 'bg-[#C83E34] hover:bg-[#B2332A] text-[#FFFDF9]'
            }`}
          >
            {hasSack ? 'Nuevo saco' : 'Crear saco'}
          </button>
        </div>

        {/* Botón menú móvil */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="md:hidden p-2 rounded-xl bg-[#FFFDF9] border border-[#1F1A17]/12 text-[#1F1A17]"
        >
          {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Menú desplegable móvil */}
      {mobileOpen && (
        <div className="md:hidden px-6 pb-5 pt-2 bg-[#FAF6EF] border-b border-[#1F1A17]/10 space-y-2 animate-card-reveal">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="block w-full text-left py-2 text-sm text-[#1F1A17]"
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => handleSection('como-funciona')}
            className="block w-full text-left py-2 text-sm text-[#5C5349]"
          >
            Cómo funciona
          </button>
          <button
            type="button"
            onClick={() => handleSection('apertura-navidad')}
            className="block w-full text-left py-2 text-sm text-[#5C5349]"
          >
            Apertura del 25
          </button>

          <div className="pt-2 flex flex-col gap-2">
            {hasSack && (
              <button
                type="button"
                onClick={() => handleNav('/saco')}
                className="w-full py-2.5 rounded-xl bg-[#FFFDF9] border border-[#1F1A17]/12 text-sm text-[#1F1A17]"
              >
                Ver saco de {sackOwnerName}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNav('/crear')}
              className="w-full py-2.5 rounded-xl bg-[#C83E34] text-sm font-medium text-[#FFFDF9]"
            >
              {hasSack ? 'Crear nuevo saco' : 'Crear saco navideño'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}