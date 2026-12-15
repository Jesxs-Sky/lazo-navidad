import { BEAR_COLORS, GIFT_BOXES } from '../data/catalog.js';

export default function SantaDiorama({
  ownerName = 'tu amigo',
  bearColorId = 'miel',
  bearAccessory = 'bufanda',
  gifts = [],
  dropTrigger = 0,
}) {
  const bearTheme = BEAR_COLORS.find((b) => b.id === bearColorId) || BEAR_COLORS[0];
  const peekingGifts = gifts.slice(-4);

  const ariaDescription = `Escena navideña ilustrada: Santa Claus sostiene un saco de yute con ${gifts.length} regalos guardados para ${ownerName}, acompañado de un oso de peluche color ${bearTheme.name.toLowerCase()}.`;

  return (
    <div className="relative w-full max-w-md mx-auto select-none">
      <svg
        viewBox="0 0 460 390"
        role="img"
        aria-label={ariaDescription}
        className="w-full h-auto overflow-visible"
      >
        <defs>
          <radialGradient id="hearthLight" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor="#C8A464" stopOpacity="0.16" />
            <stop offset="70%" stopColor="#182C24" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#11211B" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="santaCoat" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DF574D" />
            <stop offset="65%" stopColor="#B8362D" />
            <stop offset="100%" stopColor="#8A231C" />
          </linearGradient>

          <linearGradient id="burlapSack" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#D6B485" />
            <stop offset="55%" stopColor="#B08956" />
            <stop offset="100%" stopColor="#7D5D34" />
          </linearGradient>

          <linearGradient id="bearFur" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={bearTheme.body} />
            <stop offset="100%" stopColor={bearTheme.shade} />
          </linearGradient>

          <linearGradient id="snowBase" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F5EFE4" />
            <stop offset="100%" stopColor="#CFC6B6" />
          </linearGradient>

          <filter id="softElevation" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#08120E" floodOpacity="0.48" />
          </filter>
        </defs>

        {/* Luz ambiental cálida detrás del grupo */}
        <circle cx="230" cy="195" r="185" fill="url(#hearthLight)" />

        {/* Peana de madera de pino y nieve */}
        <ellipse cx="230" cy="348" rx="176" ry="26" fill="#0C1813" opacity="0.7" />
        <path
          d="M66 334 C66 318, 394 318, 394 334 L394 344 C394 360, 66 360, 66 344 Z"
          fill="#243D32"
        />
        <ellipse cx="230" cy="332" rx="164" ry="21" fill="url(#snowBase)" />

        {/* ================= SANTA CLAUS (Izquierda) ================= */}
        <g filter="url(#softElevation)">
          <rect x="132" y="302" width="26" height="32" rx="10" fill="#1C1917" />
          <rect x="166" y="302" width="26" height="32" rx="10" fill="#1C1917" />

          <path
            d="M114 298 C114 212, 134 176, 164 176 C194 176, 214 212, 214 298 Z"
            fill="url(#santaCoat)"
          />
          <rect x="112" y="288" width="104" height="16" rx="8" fill="#F5EFE4" />

          <path d="M118 248 Q164 256 210 248 L212 262 Q164 270 116 262 Z" fill="#1E1B18" />
          <rect
            x="153"
            y="246"
            width="22"
            height="20"
            rx="5"
            fill="none"
            stroke="#C8A464"
            strokeWidth="3.5"
          />

          <circle cx="164" cy="144" r="30" fill="#F3C6A5" />
          <circle cx="149" cy="148" r="5" fill="#DF7A6B" opacity="0.55" />
          <circle cx="179" cy="148" r="5" fill="#DF7A6B" opacity="0.55" />

          <circle cx="154" cy="138" r="2.6" fill="#231F1E" />
          <circle cx="174" cy="138" r="2.6" fill="#231F1E" />

          <path
            d="M133 146 C130 184, 146 214, 164 218 C182 214, 198 184, 195 146 C185 156, 173 158, 164 154 C155 158, 143 156, 133 146 Z"
            fill="#F5EFE4"
          />
          <path
            d="M144 151 C152 145, 161 148, 164 152 C167 148, 176 145, 184 151 C180 158, 169 158, 164 154 C159 158, 148 158, 144 151 Z"
            fill="#FFFFFF"
          />
          <circle cx="164" cy="145" r="4.5" fill="#E39784" />

          <path
            d="M135 128 C138 94, 174 82, 198 106 C206 114, 208 124, 206 132 C192 120, 178 118, 164 120 Z"
            fill="url(#santaCoat)"
          />
          <rect x="132" y="120" width="64" height="13" rx="6.5" fill="#F5EFE4" />
          <circle cx="207" cy="133" r="8.5" fill="#F5EFE4" />

          <path
            d="M196 196 C214 204, 224 216, 228 228"
            stroke="#B8362D"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle cx="230" cy="230" r="10" fill="#234235" />
        </g>

        {/* ================= SACO MÁGICO (Centro) ================= */}
        <g filter="url(#softElevation)">
          <ellipse cx="256" cy="224" rx="44" ry="16" fill="#3D2B16" />

          <g key={dropTrigger} className={dropTrigger > 0 ? 'animate-gift-drop' : ''}>
            {peekingGifts.map((gift, idx) => {
              const boxTheme = GIFT_BOXES.find((b) => b.id === gift.boxId) || GIFT_BOXES[0];
              const offsets = [
                { x: 224, y: 196, rot: -12 },
                { x: 254, y: 192, rot: 8 },
                { x: 238, y: 184, rot: -3 },
                { x: 268, y: 200, rot: 14 },
              ];
              const pos = offsets[idx % offsets.length];
              return (
                <g
                  key={gift.id}
                  transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.rot})`}
                >
                  <rect width="26" height="24" rx="4" fill={boxTheme.box} />
                  <rect x="11" width="4" height="24" fill={boxTheme.ribbon} />
                  <rect y="10" width="26" height="4" fill={boxTheme.ribbon} />
                </g>
              );
            })}
          </g>

          <path
            d="M214 226 C200 258, 198 314, 222 330 C244 342, 274 342, 294 330 C316 314, 312 258, 296 226 Z"
            fill="url(#burlapSack)"
          />

          <path
            d="M210 223 Q255 236 300 223"
            fill="none"
            stroke="#8C683A"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M213 231 Q255 242 297 231"
            fill="none"
            stroke="#C8A464"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <path
            d="M224 252 C218 278, 220 304, 230 322"
            fill="none"
            stroke="#F5EFE4"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </g>

        {/* ================= OSO DE PELUCHE PERSONALIZABLE (Derecha) ================= */}
        <g filter="url(#softElevation)">
          <circle cx="322" cy="188" r="13" fill="url(#bearFur)" />
          <circle cx="322" cy="188" r="6.5" fill={bearTheme.muzzle} />
          <circle cx="368" cy="188" r="13" fill="url(#bearFur)" />
          <circle cx="368" cy="188" r="6.5" fill={bearTheme.muzzle} />

          <ellipse cx="345" cy="284" rx="34" ry="38" fill="url(#bearFur)" />
          <ellipse cx="345" cy="286" rx="20" ry="24" fill={bearTheme.muzzle} opacity="0.85" />

          <ellipse cx="322" cy="322" rx="15" ry="12" fill="url(#bearFur)" />
          <ellipse cx="322" cy="322" rx="8" ry="6" fill={bearTheme.muzzle} />
          <ellipse cx="368" cy="322" rx="15" ry="12" fill="url(#bearFur)" />
          <ellipse cx="368" cy="322" rx="8" ry="6" fill={bearTheme.muzzle} />

          <ellipse
            cx="309"
            cy="274"
            rx="11"
            ry="20"
            transform="rotate(24 309 274)"
            fill="url(#bearFur)"
          />
          <ellipse
            cx="381"
            cy="274"
            rx="11"
            ry="20"
            transform="rotate(-24 381 274)"
            fill="url(#bearFur)"
          />

          <circle cx="345" cy="216" r="31" fill="url(#bearFur)" />
          <ellipse cx="345" cy="224" rx="14" ry="11" fill={bearTheme.muzzle} />
          <ellipse cx="345" cy="220" rx="5" ry="3.5" fill="#2A211C" />
          <path
            d="M340 227 Q345 231 350 227"
            fill="none"
            stroke="#2A211C"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          <circle cx="334" cy="211" r="3" fill="#1F1A17" />
          <circle cx="356" cy="211" r="3" fill="#1F1A17" />

          {bearAccessory === 'bufanda' && (
            <g>
              <rect x="319" y="242" width="52" height="12" rx="6" fill="#D1493F" />
              <rect x="354" y="248" width="12" height="28" rx="4" fill="#B8362D" />
              <line x1="354" y1="256" x2="366" y2="256" stroke="#F5EFE4" strokeWidth="1.5" />
              <line x1="354" y1="266" x2="366" y2="266" stroke="#F5EFE4" strokeWidth="1.5" />
            </g>
          )}

          {bearAccessory === 'gorro' && (
            <g>
              <path d="M326 192 C332 166, 358 164, 366 192 Z" fill="#D1493F" />
              <rect x="323" y="187" width="44" height="9" rx="4.5" fill="#F5EFE4" />
              <circle cx="346" cy="166" r="6.5" fill="#F5EFE4" />
            </g>
          )}

          {bearAccessory === 'mono' && (
            <g transform="translate(345, 247)">
              <polygon points="-14,-7 0,0 -14,7" fill="#C8A464" />
              <polygon points="14,-7 0,0 14,7" fill="#C8A464" />
              <circle r="4" fill="#E8CFA0" />
            </g>
          )}

          {bearAccessory === 'corazon' && (
            <path
              d="M345 296 C345 296, 331 286, 331 278 C331 273, 336 270, 340 273 C343 275, 345 278, 345 278 C345 278, 347 275, 350 273 C354 270, 359 273, 359 278 C359 286, 345 296, 345 296 Z"
              fill="#D1493F"
            />
          )}
        </g>
      </svg>
    </div>
  );
}