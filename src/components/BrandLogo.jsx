export default function BrandLogo({ size = 28, variant = 'color', className = '' }) {
  const bowColor =
    variant === 'white'
      ? '#FFFDF9'
      : variant === 'mono'
        ? '#1F1A17'
        : '#C49A45';

  const ribbonColor =
    variant === 'white'
      ? '#FFFDF9'
      : variant === 'mono'
        ? '#1F1A17'
        : '#C83E34';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Orejas superiores del moño */}
      <path
        d="M124 72 C92 26, 48 36, 62 68 C70 84, 102 78, 124 72 Z"
        fill={bowColor}
        fillOpacity={variant === 'white' ? 0.85 : 1}
      />
      <path
        d="M132 72 C164 26, 208 36, 194 68 C186 84, 154 78, 132 72 Z"
        fill={bowColor}
        fillOpacity={variant === 'white' ? 0.85 : 1}
      />
      {/* Cruz de cintas con estrella calada en el centro */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M108 68 H148 V124 H212 V164 H148 V224 H108 V164 H44 V124 H108 V68 Z M128 118 L136 136 L154 144 L136 152 L128 170 L120 152 L102 144 L120 136 Z"
        fill={ribbonColor}
      />
    </svg>
  );
}