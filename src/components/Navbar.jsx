import { Gift } from 'lucide-react';

export default function Navbar({ onGoHome, hasSack, onOpenSack }) {
  return (
    <header className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
      <button
        type="button"
        onClick={onGoHome}
        className="inline-flex items-center gap-2.5 text-left text-[#F5EFE4] hover:opacity-90 transition-opacity rounded-lg"
      >
        <span className="w-8 h-8 rounded-lg bg-[#182C24] border border-[#F5EFE4]/10 flex items-center justify-center text-[#C8A464]">
          <Gift size={16} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <span className="font-display text-lg tracking-tight text-[#F5EFE4]">
          Saco Mágico
        </span>
      </button>

      {hasSack && (
        <button
          type="button"
          onClick={onOpenSack}
          className="text-sm text-[#B8C7BF] hover:text-[#F5EFE4] transition-colors px-3 py-1.5 rounded-lg border border-[#F5EFE4]/10 bg-[#182C24]"
        >
          Ver mi saco
        </button>
      )}
    </header>
  );
}