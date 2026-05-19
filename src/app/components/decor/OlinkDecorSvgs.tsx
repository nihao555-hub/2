type SvgProps = {
  className?: string;
  "aria-hidden"?: boolean;
};

/** Soft gold arc — home / hero accents */
export function DecorGrowthArc({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 320 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M24 200C80 120 140 40 296 32"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      <path
        d="M48 200C100 140 168 72 280 56"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="6 8"
        opacity="0.2"
      />
      <circle cx="296" cy="32" r="6" fill="currentColor" opacity="0.45" />
      <circle cx="168" cy="88" r="4" fill="currentColor" opacity="0.25" />
    </svg>
  );
}

/** Network nodes — services / ecosystem */
export function DecorNetworkMesh({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 280 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <circle cx="140" cy="140" r="90" stroke="currentColor" strokeWidth="1" opacity="0.12" />
      <circle cx="140" cy="140" r="56" stroke="currentColor" strokeWidth="1" opacity="0.18" />
      <line x1="140" y1="50" x2="140" y2="230" stroke="currentColor" strokeWidth="1" opacity="0.1" />
      <line x1="50" y1="140" x2="230" y2="140" stroke="currentColor" strokeWidth="1" opacity="0.1" />
      <line x1="76" y1="76" x2="204" y2="204" stroke="currentColor" strokeWidth="1" opacity="0.08" />
      <line x1="204" y1="76" x2="76" y2="204" stroke="currentColor" strokeWidth="1" opacity="0.08" />
      {[
        [140, 50],
        [204, 76],
        [230, 140],
        [204, 204],
        [140, 230],
        [76, 204],
        [50, 140],
        [76, 76],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 5 : 3.5} fill="currentColor" opacity={0.2 + (i % 3) * 0.1} />
      ))}
      <circle cx="140" cy="140" r="8" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

/** Bridge motif — China ↔ Thailand contact */
export function DecorBridge({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 360 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M20 160 Q180 40 340 160"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.3"
      />
      <path d="M60 160 L60 120 M120 160 L120 95 M180 160 L180 70 M240 160 L240 95 M300 160 L300 120" stroke="currentColor" strokeWidth="1" opacity="0.15" />
      <rect x="16" y="158" width="328" height="4" rx="2" fill="currentColor" opacity="0.12" />
    </svg>
  );
}

/** Three-step ladder — service stages */
export function DecorThreeStages({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 300 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <rect x="24" y="150" width="72" height="56" rx="8" stroke="currentColor" strokeWidth="1.2" opacity="0.22" />
      <rect x="114" y="100" width="72" height="106" rx="8" stroke="currentColor" strokeWidth="1.2" opacity="0.3" />
      <rect x="204" y="48" width="72" height="158" rx="8" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
      <path d="M60 150 L150 100 L240 48" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" opacity="0.25" />
    </svg>
  );
}

/** Dot grid corner */
export function DecorDotGrid({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      {Array.from({ length: 8 }, (_, row) =>
        Array.from({ length: 8 }, (_, col) => (
          <circle
            key={`${row}-${col}`}
            cx={16 + col * 24}
            cy={16 + row * 24}
            r={1.2}
            fill="currentColor"
            opacity={0.12 + ((row + col) % 3) * 0.06}
          />
        )),
      )}
    </svg>
  );
}

/** Compass / expansion — enterprises & growth */
export function DecorCompass({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <circle cx="120" cy="120" r="88" stroke="currentColor" strokeWidth="1" opacity="0.15" />
      <path d="M120 32 L120 208 M32 120 L208 120" stroke="currentColor" strokeWidth="1" opacity="0.12" />
      <path d="M120 48 L156 168 L120 140 L84 168 Z" fill="currentColor" opacity="0.2" />
      <circle cx="120" cy="120" r="6" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

/** Factory silhouette — manufacturing / enterprise */
export function DecorFactory({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 320 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M20 130 L20 70 L60 70 L60 50 L100 90 L100 60 L140 60 L140 130 Z M160 130 L160 40 L200 40 L200 130 Z M220 130 L220 80 L260 80 L260 130 Z M280 130 L280 55 L300 55 L300 130 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        opacity="0.28"
      />
      <rect x="16" y="130" width="288" height="4" rx="2" fill="currentColor" opacity="0.12" />
    </svg>
  );
}

/** Handshake abstract — contact / trust */
export function DecorHandshake({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M40 110 C70 80 110 70 140 85 C170 100 210 95 240 70"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.3"
      />
      <path
        d="M55 125 C85 105 125 100 140 108 C155 116 195 112 225 90"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.18"
      />
      <circle cx="140" cy="96" r="10" stroke="currentColor" strokeWidth="1" opacity="0.25" />
    </svg>
  );
}

/** Organic blob — background wash */
export function DecorBlob({ className = "" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M200 20C280 20 340 80 360 160C380 240 320 320 240 360C160 400 80 360 40 280C0 200 60 100 140 60C160 48 180 20 200 20Z"
        fill="currentColor"
        opacity="0.06"
      />
    </svg>
  );
}
