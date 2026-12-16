'use client';

import React from 'react';

/**
 * Shared SVG gradients, metallic finishes, optical diffusers, and soft 2.5D
 * shadows with unified top-left 45° architectural studio lighting.
 */
export function ApplianceDefs() {
  return (
    <>
      {/* Soft grounded 2.5D contact shadow */}
      <filter id="sc-app-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow
          dx="0.8"
          dy="2.2"
          stdDeviation="1.6"
          floodColor="#081326"
          floodOpacity="0.28"
        />
      </filter>

      {/* Subtle hover highlight elevation */}
      <filter id="sc-app-shadow-hover" x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow
          dx="1"
          dy="3"
          stdDeviation="2.4"
          floodColor="#081326"
          floodOpacity="0.38"
        />
      </filter>

      {/* Satin pearl-white ABS appliance chassis */}
      <linearGradient id="sc-app-abs-white" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#EFF3F8" />
        <stop offset="100%" stopColor="#CFD8E3" />
      </linearGradient>

      {/* Cylindrical vertical tank / body 3D shading (left-key light) */}
      <linearGradient id="sc-app-cylinder-white" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#D7E0EA" />
        <stop offset="28%" stopColor="#FFFFFF" />
        <stop offset="68%" stopColor="#E6ECF3" />
        <stop offset="100%" stopColor="#B8C4D4" />
      </linearGradient>

      {/* Brushed stainless steel front face */}
      <linearGradient id="sc-app-steel-front" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F4F7FA" />
        <stop offset="38%" stopColor="#DCE3EC" />
        <stop offset="78%" stopColor="#BAC5D4" />
        <stop offset="100%" stopColor="#9EABBD" />
      </linearGradient>

      {/* Brushed steel top perspective plane */}
      <linearGradient id="sc-app-steel-top" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCE3EC" />
      </linearGradient>

      {/* Brushed steel 2.5D side bevel */}
      <linearGradient id="sc-app-steel-side" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>

      {/* Brushed satin silver chrome ring/bezel */}
      <linearGradient id="sc-app-bezel-silver" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="45%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>

      {/* Dark anodized titanium bezel */}
      <linearGradient id="sc-app-bezel-dark" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="50%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0B1324" />
      </linearGradient>

      {/* Deep OLED / tinted smoked glass */}
      <linearGradient id="sc-app-oled-screen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#162947" />
        <stop offset="48%" stopColor="#0D1B32" />
        <stop offset="100%" stopColor="#060D1A" />
      </linearGradient>

      {/* Diagonal optical specular glass glare */}
      <linearGradient id="sc-app-glass-glare" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
        <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>

      {/* Chiller refrigerated interior glass */}
      <linearGradient id="sc-app-chiller-glass" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.72" />
      </linearGradient>

      {/* LED downlight soft warm-gold radial illumination aura */}
      <radialGradient id="sc-app-led-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.58" />
        <stop offset="55%" stopColor="#FBBF24" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>

      {/* LED frosted polycarbonate optical dome */}
      <radialGradient id="sc-app-led-dome" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#FEF3C7" />
        <stop offset="85%" stopColor="#FCD34D" />
        <stop offset="100%" stopColor="#D97706" />
      </radialGradient>

      {/* Unlit LED frosted optical dome when Master Power is OFF */}
      <radialGradient id="sc-app-led-dome-off" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#94A3B8" />
        <stop offset="55%" stopColor="#64748B" />
        <stop offset="100%" stopColor="#334155" />
      </radialGradient>

      {/* LED recessed inner dark baffle cone */}
      <radialGradient id="sc-app-baffle-dark" cx="45%" cy="42%" r="60%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="100%" stopColor="#0F172A" />
      </radialGradient>

      {/* Industrial cobalt-blue ribbed electric pump housing */}
      <linearGradient id="sc-app-pump-body" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="32%" stopColor="#1D4ED8" />
        <stop offset="75%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#0F1E4A" />
      </linearGradient>

      {/* Brushed brass / copper fitting */}
      <linearGradient id="sc-app-brass" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#B45309" />
        <stop offset="42%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </>
  );
}

interface ApplianceIllustration25DProps {
  catalogId: string;
  isSelected: boolean;
  powered?: boolean;
}

/**
 * Semi-realistic 2.5D miniature architectural product illustrations for every
 * SunCell floor-plan appliance. Keeps a strict compact bounding box above y = 13
 * so dark CAD wattage labels at y = 16 never overlap.
 */
export default function ApplianceIllustration25D({
  catalogId,
  isSelected,
  powered = true,
}: ApplianceIllustration25DProps) {
  const rimAccent = isSelected ? '#FF224C' : '#64748B';
  const rimHighlight = isSelected ? '#FF6B88' : '#E2E8F0';

  switch (catalogId) {
    /* 1. Smart TV (55" Ultra-Thin Bezel OLED + Brushed Stand) */
    case 'smart-tv':
      return (
        <g filter="url(#sc-app-shadow)">
          {/* Contact floor/console shadow */}
          <ellipse cx={0} cy={10.2} rx={16.5} ry={2.3} fill="rgba(8,19,38,0.22)" />
          {/* Brushed titanium Y-stand base & neck */}
          <path
            d="M -9 10 L -3.5 6.5 L 3.5 6.5 L 9 10 L 5.8 10 L 2.2 8.2 L -2.2 8.2 L -5.8 10 Z"
            fill="url(#sc-app-bezel-silver)"
            stroke="#334155"
            strokeWidth={0.5}
          />
          <rect
            x={-2.2}
            y={5}
            width={4.4}
            height={2.8}
            fill="url(#sc-app-steel-side)"
          />
          {/* Ultra-thin anodized bezel frame */}
          <rect
            x={-21}
            y={-17.5}
            width={42}
            height={23.5}
            rx={1.8}
            fill="url(#sc-app-bezel-dark)"
            stroke={isSelected ? '#FF224C' : '#334155'}
            strokeWidth={isSelected ? 1.1 : 0.7}
          />
          {/* Top-left 45° chamfer specular edge */}
          <path
            d="M -19.8 -17 L 19.5 -17"
            stroke={rimHighlight}
            strokeOpacity={0.45}
            strokeWidth={0.5}
          />
          {/* Recessed OLED display panel */}
          <rect
            x={-19.4}
            y={-16}
            width={38.8}
            height={20.2}
            rx={0.9}
            fill="url(#sc-app-oled-screen)"
          />
          {/* Subtle screen reflection & horizon light */}
          <ellipse
            cx={0}
            cy={-4.5}
            rx={15}
            ry={5.5}
            fill="#38BDF8"
            fillOpacity={powered ? 0.1 : 0}
          />
          <polygon
            points="-19.4,-16 4,-16 -7,4.2 -19.4,4.2"
            fill="url(#sc-app-glass-glare)"
            fillOpacity={powered ? 1 : 0.4}
          />
          {/* Bottom metallic chin & active power micro-LED */}
          <rect x={-5.5} y={4.7} width={11} height={0.9} rx={0.45} fill="#475569" />
          <circle
            cx={0}
            cy={5.15}
            r={0.65}
            fill={isSelected ? '#FF224C' : powered ? '#D4F128' : '#334155'}
          />
        </g>
      );

    /* 2. Refrigerator (2.5D Stainless Steel Top-Freezer + Digital Dispenser) */
    case 'fridge':
      return (
        <g filter="url(#sc-app-shadow)">
          {/* Grounded shadow */}
          <ellipse cx={1.5} cy={12} rx={13} ry={2.4} fill="rgba(8,19,38,0.24)" />
          {/* 2.5D top perspective surface */}
          <polygon
            points="-10.5,-18 8.5,-18 12.5,-20.8 -6.5,-20.8"
            fill="url(#sc-app-steel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          {/* 2.5D right side depth wall */}
          <polygon
            points="8.5,-18 12.5,-20.8 12.5,8.5 8.5,11.5"
            fill="url(#sc-app-steel-side)"
            stroke="#334155"
            strokeWidth={0.5}
          />
          {/* Front stainless steel cabinet */}
          <rect
            x={-10.5}
            y={-18}
            width={19}
            height={29.5}
            rx={1.2}
            fill="url(#sc-app-steel-front)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.1 : 0.65}
          />
          {/* Dark recessed toe-kick plinth */}
          <rect x={-10} y={9.8} width={18} height={1.6} rx={0.4} fill="#1E293B" />
          {/* Freezer / Fridge gasket separation seam */}
          <rect x={-10.5} y={-7.8} width={19} height={1.3} fill="#1E293B" />
          {/* Subtle vertical stainless door highlight */}
          <line
            x1={-8.8}
            y1={-17}
            x2={-8.8}
            y2={9}
            stroke="#FFFFFF"
            strokeOpacity={0.6}
            strokeWidth={0.7}
          />
          {/* Upper freezer tubular chrome handle */}
          <rect
            x={5.6}
            y={-15.6}
            width={1.5}
            height={6.2}
            rx={0.75}
            fill="url(#sc-app-bezel-silver)"
            stroke="#475569"
            strokeWidth={0.35}
          />
          {/* Lower main fridge tubular chrome handle */}
          <rect
            x={5.6}
            y={-4.6}
            width={1.5}
            height={11.8}
            rx={0.75}
            fill="url(#sc-app-bezel-silver)"
            stroke="#475569"
            strokeWidth={0.35}
          />
          {/* Smart inverter temperature / dispenser micro-panel */}
          <rect
            x={-7.5}
            y={-15.2}
            width={4.8}
            height={5.4}
            rx={0.7}
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth={0.4}
          />
          <rect
            x={-6.4}
            y={-14}
            width={2.6}
            height={1.1}
            rx={0.4}
            fill={powered ? '#38BDF8' : '#334155'}
          />
          <circle
            cx={-5.1}
            cy={-11.3}
            r={0.6}
            fill={powered ? '#D4F128' : '#334155'}
          />
        </g>
      );

    /* 3. Commercial Display Chiller (Glass Door + Illuminated Canopy + Shelves) */
    case 'display-chiller':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1.5} cy={12} rx={13} ry={2.3} fill="rgba(8,19,38,0.24)" />
          {/* Top & right 2.5D anodized cabinet */}
          <polygon
            points="-10.5,-18 8.5,-18 12.5,-20.8 -6.5,-20.8"
            fill="#475569"
            stroke="#1E293B"
            strokeWidth={0.5}
          />
          <polygon
            points="8.5,-18 12.5,-20.8 12.5,8.5 8.5,11.5"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth={0.5}
          />
          <rect
            x={-10.5}
            y={-18}
            width={19}
            height={29.5}
            rx={1.2}
            fill="url(#sc-app-bezel-dark)"
            stroke={isSelected ? '#FF224C' : '#334155'}
            strokeWidth={isSelected ? 1.1 : 0.65}
          />
          {/* Illuminated top header canopy */}
          <rect
            x={-9.2}
            y={-16.8}
            width={16.4}
            height={3.2}
            rx={0.6}
            fill={powered ? '#FFFBEB' : '#334155'}
            stroke={powered ? '#FBBF24' : '#475569'}
            strokeWidth={0.45}
          />
          {/* Double-pane refrigerated glass door */}
          <rect
            x={-9}
            y={-12.4}
            width={16}
            height={19.6}
            rx={0.7}
            fill="url(#sc-app-chiller-glass)"
            stroke="#94A3B8"
            strokeWidth={0.55}
          />
          {/* Chrome shelves & faint cold bottles */}
          <line x1={-8.4} y1={-6.5} x2={6.4} y2={-6.5} stroke="#475569" strokeWidth={0.7} />
          <line x1={-8.4} y1={-0.6} x2={6.4} y2={-0.6} stroke="#475569" strokeWidth={0.7} />
          <line x1={-8.4} y1={4.8} x2={6.4} y2={4.8} stroke="#475569" strokeWidth={0.7} />
          <rect x={-6.8} y={-10.2} width={2.2} height={3.5} rx={0.4} fill="#0284C7" fillOpacity={0.55} />
          <rect x={-3.6} y={-10.2} width={2.2} height={3.5} rx={0.4} fill="#0EA5E9" fillOpacity={0.55} />
          <rect x={-6.8} y={-4.3} width={2.2} height={3.5} rx={0.4} fill="#10B981" fillOpacity={0.5} />
          <rect x={-3.6} y={-4.3} width={2.2} height={3.5} rx={0.4} fill="#38BDF8" fillOpacity={0.55} />
          {/* Diagonal glass glare */}
          <polygon
            points="-9,-12.4 2.5,-12.4 -4.5,7.2 -9,7.2"
            fill="url(#sc-app-glass-glare)"
          />
          {/* Aluminum door handle */}
          <rect x={5.4} y={-8} width={1.3} height={9.5} rx={0.6} fill="url(#sc-app-bezel-silver)" />
          {/* Lower compressor louvers */}
          <line x1={-8} y1={8.8} x2={6} y2={8.8} stroke="#475569" strokeWidth={0.65} />
          <line x1={-8} y1={10.1} x2={6} y2={10.1} stroke="#475569" strokeWidth={0.65} />
        </g>
      );

    /* 4. LED Lighting Pack (2.5D Architectural Recessed Downlight + Warm Glow) */
    case 'led-pack':
      return (
        <g>
          {/* Subtle floor/ceiling light-emitting aura (turns completely OFF when unpowered) */}
          <circle
            cx={0}
            cy={-2.5}
            r={19}
            fill="url(#sc-app-led-halo)"
            className="cad-led-halo"
            style={{ opacity: powered ? 1 : 0 }}
          />
          <g filter="url(#sc-app-shadow)">
            {/* Brushed satin-aluminum outer trim ring */}
            <circle
              cx={0}
              cy={-2.5}
              r={12}
              fill="url(#sc-app-bezel-silver)"
              stroke={isSelected ? '#FF224C' : '#64748B'}
              strokeWidth={isSelected ? 1.15 : 0.7}
            />
            {/* Inner recessed depth baffle cone */}
            <circle
              cx={0}
              cy={-2.5}
              r={9.2}
              fill="url(#sc-app-baffle-dark)"
              stroke="#1E293B"
              strokeWidth={0.5}
            />
            {/* Frosted luminous polycarbonate optical dome (darkens cleanly when OFF) */}
            <circle
              cx={0}
              cy={-2.5}
              r={6.9}
              fill={powered ? 'url(#sc-app-led-dome)' : 'url(#sc-app-led-dome-off)'}
            />
            {/* Micro SMD emitter ring subtly visible beneath frosted diffuser */}
            <g style={{ opacity: powered ? 0.55 : 0, transition: 'opacity 360ms ease' }}>
              <circle cx={0} cy={-5.6} r={0.55} fill="#D97706" />
              <circle cx={2.7} cy={-4.1} r={0.55} fill="#D97706" />
              <circle cx={2.7} cy={-0.9} r={0.55} fill="#D97706" />
              <circle cx={0} cy={0.6} r={0.55} fill="#D97706" />
              <circle cx={-2.7} cy={-0.9} r={0.55} fill="#D97706" />
              <circle cx={-2.7} cy={-4.1} r={0.55} fill="#D97706" />
            </g>
            {/* Specular highlight */}
            <ellipse
              cx={-2.1}
              cy={-4.7}
              rx={2.3}
              ry={1.5}
              transform="rotate(-25 -2.1 -4.7)"
              fill="#FFFFFF"
              fillOpacity={powered ? 0.78 : 0.28}
            />
          </g>
        </g>
      );

    /* 5. Split Air Conditioner (1 Ton & 2 Ton Wall-Mounted Unit + Louvers) */
    case 'ac-1ton':
    case 'ac-2ton': {
      const isTwoTon = catalogId === 'ac-2ton';
      const halfW = isTwoTon ? 22.5 : 20;
      const w = halfW * 2;
      return (
        <g filter="url(#sc-app-shadow)">
          {/* Wall shadow below unit */}
          <ellipse cx={0} cy={7.8} rx={halfW - 2} ry={2.1} fill="rgba(8,19,38,0.2)" />
          {/* Top intake grille perspective plane */}
          <polygon
            points={`${-halfW + 1},-11.5 ${halfW - 1},-11.5 ${halfW + 1.5},-14.8 ${-halfW + 3.5},-14.8`}
            fill="#DCE3EC"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          {/* Top intake vent slats */}
          <line x1={-halfW + 5} y1={-13.2} x2={halfW - 1.5} y2={-13.2} stroke="#94A3B8" strokeWidth={0.55} />
          <line x1={-halfW + 4.2} y1={-12.3} x2={halfW - 1} y2={-12.3} stroke="#94A3B8" strokeWidth={0.55} />
          {/* Curved matte-pearl ABS chassis */}
          <rect
            x={-halfW}
            y={-11.5}
            width={w}
            height={17}
            rx={2.4}
            fill="url(#sc-app-abs-white)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={isSelected ? 1.15 : 0.65}
          />
          {/* Top specular crease & front service seam */}
          <line
            x1={-halfW + 2.5}
            y1={-10.3}
            x2={halfW - 2.5}
            y2={-10.3}
            stroke="#FFFFFF"
            strokeWidth={0.75}
          />
          <line
            x1={-halfW + 1}
            y1={-3.5}
            x2={halfW - 1}
            y2={-3.5}
            stroke="#CBD5E1"
            strokeWidth={0.55}
          />
          {/* Recessed dark air-discharge cavity */}
          <rect
            x={-halfW + 2.5}
            y={1.1}
            width={w - 5}
            height={3.6}
            rx={0.9}
            fill="#1E293B"
          />
          {/* Tilted horizontal deflector louver blade */}
          <rect
            x={-halfW + 3.2}
            y={2.3}
            width={w - 6.4}
            height={1.3}
            rx={0.5}
            fill="#F1F5F9"
          />
          {isTwoTon && (
            <line
              x1={-halfW + 4}
              y1={1.7}
              x2={halfW - 4}
              y2={1.7}
              stroke="#94A3B8"
              strokeWidth={0.5}
            />
          )}
          {/* Right-side digital LED temperature readout strip */}
          <rect
            x={halfW - 9.2}
            y={-8.8}
            width={6.8}
            height={3.2}
            rx={0.8}
            fill="#0F172A"
          />
          <rect
            x={halfW - 8.1}
            y={-7.7}
            width={3}
            height={1}
            rx={0.4}
            fill={powered ? '#38BDF8' : '#334155'}
          />
          <circle
            cx={halfW - 3.6}
            cy={-7.2}
            r={0.65}
            fill={isSelected ? '#FF224C' : powered ? '#D4F128' : '#334155'}
          />
          {/* Whisper-soft airflow streamline hints (hidden when OFF) */}
          <path
            d="M -9 6.6 Q -8 8.3 -9.5 9.8 M 0 6.8 Q 1 8.6 -0.5 10.2 M 9 6.6 Q 10 8.3 8.5 9.8"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity={powered ? 0.55 : 0}
            strokeWidth={0.85}
            strokeLinecap="round"
            style={{ transition: 'stroke-opacity 380ms ease' }}
          />
        </g>
      );
    }

    /* 6. Front-Loading Washing Machine (2.5D Cabinet + Circular Glass Door) */
    case 'washer':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1.5} cy={12} rx={13} ry={2.3} fill="rgba(8,19,38,0.22)" />
          {/* 2.5D top & side cabinet bevels */}
          <polygon
            points="-11.5,-16.5 9.5,-16.5 13,-19.3 -8,-19.3"
            fill="url(#sc-app-steel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="9.5,-16.5 13,-19.3 13,8.5 9.5,11.5"
            fill="#CBD5E1"
            stroke="#64748B"
            strokeWidth={0.5}
          />
          {/* Satin pearl-white front face */}
          <rect
            x={-11.5}
            y={-16.5}
            width={21}
            height={28}
            rx={1.5}
            fill="url(#sc-app-abs-white)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={isSelected ? 1.15 : 0.65}
          />
          {/* Top control fascia seam */}
          <line x1={-11.5} y1={-9.5} x2={9.5} y2={-9.5} stroke="#CBD5E1" strokeWidth={0.7} />
          {/* Left detergent dispenser drawer */}
          <rect
            x={-10}
            y={-14.8}
            width={5.6}
            height={3.6}
            rx={0.6}
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth={0.5}
          />
          <line x1={-8.8} y1={-12.2} x2={-5.6} y2={-12.2} stroke="#64748B" strokeWidth={0.6} />
          {/* Center metallic rotary cycle selector dial */}
          <circle
            cx={-1}
            cy={-13}
            r={2.2}
            fill="url(#sc-app-bezel-silver)"
            stroke="#475569"
            strokeWidth={0.45}
          />
          <line x1={-1} y1={-13} x2={0.4} y2={-14.3} stroke="#0F172A" strokeWidth={0.6} />
          {/* Right digital cycle timer window */}
          <rect x={2.6} y={-14.6} width={5.5} height={3.2} rx={0.6} fill="#0F172A" />
          <rect
            x={3.6}
            y={-13.5}
            width={2.4}
            height={0.9}
            rx={0.4}
            fill={powered ? '#38BDF8' : '#334155'}
          />
          <circle cx={7} cy={-13} r={0.55} fill={powered ? '#D4F128' : '#334155'} />
          {/* Circular chrome porthole bezel */}
          <circle
            cx={-1}
            cy={1.2}
            r={7.9}
            fill="url(#sc-app-bezel-silver)"
            stroke="#475569"
            strokeWidth={0.55}
          />
          {/* Rubber door seal gasket */}
          <circle cx={-1} cy={1.2} r={6.3} fill="#1E293B" />
          {/* Smoked glass drum window */}
          <circle cx={-1} cy={1.2} r={5.3} fill="url(#sc-app-oled-screen)" />
          {/* Inner stainless drum perforated ring hint */}
          <circle
            cx={-1}
            cy={1.2}
            r={3.5}
            fill="none"
            stroke="#64748B"
            strokeOpacity={0.55}
            strokeWidth={0.75}
            strokeDasharray="1.3 1.3"
          />
          {/* Curved glass specular reflection */}
          <path
            d="M -4.8 -1.2 A 4.8 4.8 0 0 1 2.2 -2.6"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.65}
            strokeWidth={1.1}
            strokeLinecap="round"
          />
          {/* Chrome door latch */}
          <rect x={5.4} y={-0.3} width={1.4} height={3} rx={0.4} fill="#64748B" />
        </g>
      );

    /* 7. Wi-Fi Router & Laptop (2.5D Open Ultrabook + Dual-Antenna Router) */
    case 'router-pc':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={-3} cy={9.6} rx={15} ry={2.2} fill="rgba(8,19,38,0.2)" />
          <ellipse cx={14.5} cy={9.2} rx={6.5} ry={1.7} fill="rgba(8,19,38,0.2)" />
          {/* Open Ultrabook tilted screen lid */}
          <rect
            x={-19}
            y={-15.5}
            width={24}
            height={15}
            rx={1.4}
            fill="url(#sc-app-bezel-dark)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.05 : 0.65}
          />
          <rect
            x={-17.5}
            y={-14}
            width={21}
            height={12}
            rx={0.7}
            fill="url(#sc-app-oled-screen)"
          />
          {/* Faint telemetry/UI lines on laptop display */}
          <rect
            x={-15.5}
            y={-12}
            width={8}
            height={1.4}
            rx={0.4}
            fill="#38BDF8"
            fillOpacity={powered ? 0.7 : 0}
          />
          <rect
            x={-15.5}
            y={-9.2}
            width={14}
            height={1.1}
            rx={0.4}
            fill="#94A3B8"
            fillOpacity={powered ? 0.4 : 0}
          />
          <rect
            x={-15.5}
            y={-6.8}
            width={11}
            height={1.1}
            rx={0.4}
            fill="#D4F128"
            fillOpacity={powered ? 0.55 : 0}
          />
          <polygon
            points="-17.5,-14 -4,-14 -11,-2 -17.5,-2"
            fill="url(#sc-app-glass-glare)"
          />
          {/* 2.5D trapezoidal aluminum keyboard deck */}
          <polygon
            points="-19,-0.5 5,-0.5 8.5,8.2 -22.5,8.2"
            fill="url(#sc-app-steel-front)"
            stroke="#475569"
            strokeWidth={0.65}
          />
          <polygon
            points="-17,1.2 3,1.2 4.4,4.5 -18.4,4.5"
            fill="#334155"
            fillOpacity={0.85}
          />
          {/* Glass trackpad */}
          <polygon
            points="-10,5.2 -4,5.2 -3.6,7.4 -10.4,7.4"
            fill="#94A3B8"
            fillOpacity={0.55}
            stroke="#64748B"
            strokeWidth={0.35}
          />
          {/* Companion Dual-Antenna Wi-Fi Router */}
          <line x1={11} y1={2} x2={10} y2={-9.5} stroke="#1E293B" strokeWidth={1.5} strokeLinecap="round" />
          <line x1={18} y1={2} x2={19} y2={-9.5} stroke="#1E293B" strokeWidth={1.5} strokeLinecap="round" />
          <path
            d="M 12 -11 Q 14.5 -13.2 17 -11"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity={powered ? 0.75 : 0}
            strokeWidth={0.9}
            strokeLinecap="round"
          />
          <rect
            x={8.8}
            y={1.8}
            width={11.8}
            height={6.2}
            rx={1.2}
            fill="url(#sc-app-bezel-dark)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={0.6}
          />
          <circle cx={11.5} cy={4.9} r={0.7} fill={powered ? '#D4F128' : '#334155'} />
          <circle cx={14.5} cy={4.9} r={0.7} fill={powered ? '#38BDF8' : '#334155'} />
          <circle cx={17.5} cy={4.9} r={0.7} fill={powered ? '#38BDF8' : '#334155'} />
        </g>
      );

    /* 8. Centrifugal Water Pump (0.5 HP Ribbed Motor + Brass Flanges) */
    case 'water-pump':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={10.8} rx={16.5} ry={2.2} fill="rgba(8,19,38,0.24)" />
          {/* Cast steel mounting baseplate */}
          <rect
            x={-15}
            y={6.6}
            width={30}
            height={3.2}
            rx={0.8}
            fill="#334155"
            stroke="#0F172A"
            strokeWidth={0.5}
          />
          {/* Top brass discharge pipe */}
          <rect
            x={5.2}
            y={-15}
            width={5.4}
            height={8.2}
            rx={0.8}
            fill="url(#sc-app-brass)"
            stroke="#78350F"
            strokeWidth={0.45}
          />
          <rect x={4.3} y={-15.6} width={7.2} height={1.8} rx={0.5} fill="url(#sc-app-brass)" />
          {/* Side brass suction inlet flange */}
          <rect
            x={12.5}
            y={-3.5}
            width={5}
            height={5.6}
            rx={0.6}
            fill="url(#sc-app-brass)"
            stroke="#78350F"
            strokeWidth={0.45}
          />
          {/* Rear fan shroud cap */}
          <rect
            x={-16}
            y={-6.5}
            width={4}
            height={12}
            rx={1.5}
            fill="#1E3A8A"
            stroke="#0F172A"
            strokeWidth={0.5}
          />
          {/* Ribbed cylindrical electric motor barrel */}
          <rect
            x={-13}
            y={-7.2}
            width={17.5}
            height={13.5}
            rx={2}
            fill="url(#sc-app-pump-body)"
            stroke={isSelected ? '#FF224C' : '#1E3A8A'}
            strokeWidth={isSelected ? 1.1 : 0.6}
          />
          {/* Motor cooling ribs */}
          <line x1={-10} y1={-4.4} x2={2.5} y2={-4.4} stroke="#93C5FD" strokeOpacity={0.5} strokeWidth={0.7} />
          <line x1={-10} y1={-1.6} x2={2.5} y2={-1.6} stroke="#93C5FD" strokeOpacity={0.5} strokeWidth={0.7} />
          <line x1={-10} y1={1.2} x2={2.5} y2={1.2} stroke="#93C5FD" strokeOpacity={0.5} strokeWidth={0.7} />
          <line x1={-10} y1={4} x2={2.5} y2={4} stroke="#172554" strokeOpacity={0.7} strokeWidth={0.7} />
          {/* Top electrical terminal junction box */}
          <rect
            x={-8.5}
            y={-11}
            width={7.5}
            height={4}
            rx={0.7}
            fill="#1E293B"
            stroke="#64748B"
            strokeWidth={0.5}
          />
          {/* Bolted cast-iron volute impeller chamber */}
          <circle
            cx={8}
            cy={-0.6}
            r={7.8}
            fill="url(#sc-app-bezel-dark)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.1 : 0.7}
          />
          <circle cx={8} cy={-0.6} r={3.2} fill="url(#sc-app-bezel-silver)" />
          <circle cx={8} cy={-5.8} r={0.7} fill="#CBD5E1" />
          <circle cx={13.2} cy={-0.6} r={0.7} fill="#CBD5E1" />
          <circle cx={8} cy={4.6} r={0.7} fill="#CBD5E1" />
          <circle cx={2.8} cy={-0.6} r={0.7} fill="#CBD5E1" />
        </g>
      );

    /* 9. Electric Water Heater (Vertical Cylindrical Storage Tank + Pipes) */
    case 'water-heater':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={12} rx={11} ry={2.1} fill="rgba(8,19,38,0.22)" />
          {/* Bottom hot & cold threaded plumbing stubs */}
          <rect x={-5.5} y={7.5} width={2.8} height={4.4} rx={0.6} fill="#EF4444" />
          <rect x={2.7} y={7.5} width={2.8} height={4.4} rx={0.6} fill="#38BDF8" />
          {/* Cylindrical insulated tank */}
          <rect
            x={-10.5}
            y={-19.5}
            width={21}
            height={28}
            rx={6.5}
            fill="url(#sc-app-cylinder-white)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={isSelected ? 1.15 : 0.65}
          />
          {/* Top cap structural seam */}
          <path
            d="M -10 -12.5 Q 0 -10.5 10 -12.5"
            fill="none"
            stroke="#94A3B8"
            strokeWidth={0.6}
          />
          {/* Temperature dial gauge & thermal indicator */}
          <circle
            cx={0}
            cy={0}
            r={3.8}
            fill="#0F172A"
            stroke="#94A3B8"
            strokeWidth={0.55}
          />
          <path
            d="M -2.2 1 A 2.4 2.4 0 1 1 2.2 1"
            fill="none"
            stroke={powered ? '#FF9A00' : '#475569'}
            strokeWidth={0.9}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={0.2}
            x2={1.5}
            y2={-1.5}
            stroke={powered ? '#FF224C' : '#64748B'}
            strokeWidth={0.75}
          />
          <circle cx={0} cy={-7.5} r={0.85} fill={powered ? '#FF9A00' : '#475569'} />
        </g>
      );

    /* 10. Microwave / Espresso Oven (2.5D Stainless Steel Countertop Unit) */
    case 'microwave':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1} cy={10.5} rx={17} ry={2.2} fill="rgba(8,19,38,0.22)" />
          {/* 2.5D top & side steel planes */}
          <polygon
            points="-17.5,-13 14.5,-13 18,-16 -14,-16"
            fill="url(#sc-app-steel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="14.5,-13 18,-16 18,6.5 14.5,9.5"
            fill="url(#sc-app-steel-side)"
            stroke="#334155"
            strokeWidth={0.5}
          />
          {/* Brushed stainless chassis */}
          <rect
            x={-17.5}
            y={-13}
            width={32}
            height={22.5}
            rx={1.5}
            fill="url(#sc-app-steel-front)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.1 : 0.65}
          />
          {/* Tinted glass viewing window */}
          <rect
            x={-15.4}
            y={-10.5}
            width={19.5}
            height={17.2}
            rx={1.1}
            fill="url(#sc-app-oled-screen)"
            stroke="#64748B"
            strokeWidth={0.55}
          />
          <ellipse
            cx={-5.6}
            cy={-1.5}
            rx={5.5}
            ry={3.2}
            fill="#FFB000"
            fillOpacity={powered ? 0.22 : 0}
          />
          <polygon
            points="-15.4,-10.5 -2,-10.5 -9,6.7 -15.4,6.7"
            fill="url(#sc-app-glass-glare)"
          />
          {/* Vertical brushed steel door handle */}
          <rect
            x={5}
            y={-8.8}
            width={1.5}
            height={13.6}
            rx={0.7}
            fill="url(#sc-app-bezel-silver)"
            stroke="#475569"
            strokeWidth={0.35}
          />
          {/* Right digital control & keypad strip */}
          <rect x={7.6} y={-10.5} width={5.4} height={17.2} rx={0.8} fill="#0F172A" />
          <rect
            x={8.4}
            y={-9.2}
            width={3.8}
            height={2}
            rx={0.4}
            fill={powered ? '#D4F128' : '#334155'}
            fillOpacity={powered ? 0.9 : 0.6}
          />
          <circle cx={9.3} cy={-4.5} r={0.55} fill="#94A3B8" />
          <circle cx={11.3} cy={-4.5} r={0.55} fill="#94A3B8" />
          <circle cx={9.3} cy={-1.8} r={0.55} fill="#94A3B8" />
          <circle cx={11.3} cy={-1.8} r={0.55} fill="#94A3B8" />
          <rect
            x={8.5}
            y={1.5}
            width={3.6}
            height={2.8}
            rx={0.5}
            fill={powered ? '#38BDF8' : '#334155'}
            fillOpacity={powered ? 0.85 : 0.6}
          />
        </g>
      );

    /* 11. Ceiling Fan (2.5D Downrod Hub & Swept Blades) */
    case 'ceiling-fan':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={10} rx={13} ry={2.4} fill="rgba(8,19,38,0.18)" />
          {/* Swept fan blades */}
          <ellipse
            cx={0}
            cy={-2}
            rx={17.5}
            ry={4.2}
            fill="url(#sc-app-steel-front)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={0.6}
          />
          <ellipse
            cx={0}
            cy={-2}
            rx={4.5}
            ry={11}
            fill="url(#sc-app-enamel-side)"
            fillOpacity={0.85}
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={0.55}
          />
          {/* Downrod + brass motor housing */}
          <line x1={0} y1={-15} x2={0} y2={-6} stroke="#475569" strokeWidth={2} />
          <ellipse
            cx={0}
            cy={-2}
            rx={5.5}
            ry={3.2}
            fill="url(#sc-app-enamel-front)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={0.7}
          />
          <circle cx={0} cy={-1} r={2} fill={powered ? '#D4F128' : '#475569'} />
        </g>
      );

    /* 12. Exhaust / Ventilation Fan (Wall/Ceiling Grille + Impeller) */
    case 'exhaust-fan':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1} cy={11} rx={12} ry={2} fill="rgba(8,19,38,0.2)" />
          <polygon
            points="-12,-13 10,-13 13,-15.5 -9,-15.5"
            fill="url(#sc-app-enamel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="10,-13 13,-15.5 13,6.5 10,9.5"
            fill="url(#sc-app-enamel-side)"
            stroke="#64748B"
            strokeWidth={0.5}
          />
          <rect
            x={-12}
            y={-13}
            width={22}
            height={22.5}
            rx={2.5}
            fill="url(#sc-app-enamel-front)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={isSelected ? 1.1 : 0.65}
          />
          <circle
            cx={-1}
            cy={-1.8}
            r={8}
            fill="#0F172A"
            stroke="#64748B"
            strokeWidth={0.65}
          />
          <path
            d="M -1 -8.5 C 2 -6 2 -3 -1 -1.8 C 4 -1.8 6 1 5.5 3.5 C 2 3 0 0.5 -1 -1.8 C -3.5 2 -6 2 -7 0 C -5 -3 -3 -3 -1 -1.8 C -4 -5 -4 -7.5 -1 -8.5 Z"
            fill={powered ? '#38BDF8' : '#475569'}
            fillOpacity={powered ? 0.88 : 0.65}
          />
          <circle cx={-1} cy={-1.8} r={2.1} fill="#E2E8F0" />
          <circle cx={7.2} cy={-9.5} r={0.9} fill={powered ? '#D4F128' : '#334155'} />
        </g>
      );

    /* 13. Charging Outlets / USB Wall Socket Strip */
    case 'charging-outlets':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1} cy={10.5} rx={13} ry={2} fill="rgba(8,19,38,0.2)" />
          <polygon
            points="-14,-11 11,-11 14,-13.5 -11,-13.5"
            fill="url(#sc-app-enamel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="11,-11 14,-13.5 14,5.5 11,8.5"
            fill="url(#sc-app-enamel-side)"
            stroke="#64748B"
            strokeWidth={0.5}
          />
          <rect
            x={-14}
            y={-11}
            width={25}
            height={19.5}
            rx={2.5}
            fill="url(#sc-app-enamel-front)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={isSelected ? 1.1 : 0.65}
          />
          <circle cx={-7} cy={-1.2} r={4.2} fill="#0F172A" stroke="#64748B" strokeWidth={0.55} />
          <circle cx={-8.4} cy={-1.2} r={0.85} fill="#E2E8F0" />
          <circle cx={-5.6} cy={-1.2} r={0.85} fill="#E2E8F0" />
          <circle cx={3.5} cy={-1.2} r={4.2} fill="#0F172A" stroke="#64748B" strokeWidth={0.55} />
          <circle cx={2.1} cy={-1.2} r={0.85} fill="#E2E8F0" />
          <circle cx={4.9} cy={-1.2} r={0.85} fill="#E2E8F0" />
          <rect x={-3} y={4.8} width={4.2} height={1.6} rx={0.4} fill={powered ? '#38BDF8' : '#334155'} />
          <circle cx={8} cy={-7.5} r={0.95} fill={powered ? '#D4F128' : '#475569'} />
        </g>
      );

    /* 14. Kitchen Extractor Hood (Stainless Canopy) */
    case 'extractor-hood':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={11.5} rx={16.5} ry={2.2} fill="rgba(8,19,38,0.22)" />
          {/* Chimney duct */}
          <rect
            x={-5.5}
            y={-17}
            width={11}
            height={11}
            rx={0.8}
            fill="url(#sc-app-steel-front)"
            stroke="#475569"
            strokeWidth={0.55}
          />
          {/* Angled canopy pyramid */}
          <polygon
            points="-18,3 18,3 10,-6 -10,-6"
            fill="url(#sc-app-steel-top)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={0.7}
          />
          {/* Front fascia lip */}
          <rect
            x={-18}
            y={3}
            width={36}
            height={5}
            rx={1}
            fill="url(#sc-app-steel-front)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.1 : 0.65}
          />
          {/* LED under-glow & control dots */}
          <rect
            x={-14}
            y={8.2}
            width={28}
            height={1.8}
            rx={0.8}
            fill={powered ? '#D4F128' : '#334155'}
            fillOpacity={powered ? 0.85 : 0.4}
          />
          <circle cx={9} cy={5.5} r={0.75} fill={powered ? '#38BDF8' : '#64748B'} />
          <circle cx={12} cy={5.5} r={0.75} fill={powered ? '#D4F128' : '#64748B'} />
        </g>
      );

    /* 15. Clothes Dryer (Front-Load Thermal Drum) */
    case 'dryer':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1.5} cy={11.8} rx={13.5} ry={2.2} fill="rgba(8,19,38,0.22)" />
          <polygon
            points="-13,-14 9,-14 13,-17.5 -9,-17.5"
            fill="url(#sc-app-enamel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="9,-14 13,-17.5 13,6.5 9,10.2"
            fill="url(#sc-app-enamel-side)"
            stroke="#94A3B8"
            strokeWidth={0.5}
          />
          <rect
            x={-13}
            y={-14}
            width={22}
            height={24.2}
            rx={1.5}
            fill="url(#sc-app-enamel-front)"
            stroke={isSelected ? '#FF224C' : '#64748B'}
            strokeWidth={isSelected ? 1.15 : 0.65}
          />
          <rect x={-13} y={-14} width={22} height={4.8} rx={1} fill="#1E293B" />
          <circle cx={3} cy={-11.6} r={1.4} fill={powered ? '#FFB000' : '#475569'} />
          <circle
            cx={-2}
            cy={-0.6}
            r={7.2}
            fill="#0F172A"
            stroke="url(#sc-app-bezel-silver)"
            strokeWidth={1.3}
          />
          <circle
            cx={-2}
            cy={-0.6}
            r={5}
            fill={powered ? '#FFB000' : '#1E293B'}
            fillOpacity={powered ? 0.28 : 0.9}
          />
          <path d="M -5 1 Q -2 -3 1 1" fill="none" stroke={powered ? '#D4F128' : '#64748B'} strokeWidth={1.1} />
        </g>
      );

    /* 16. Desktop Computer Tower (2.5D Workstation Chassis) */
    case 'desktop-pc':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1} cy={12} rx={10.5} ry={2.2} fill="rgba(8,19,38,0.24)" />
          <polygon
            points="-9,-15 6,-15 10,-18 -5,-18"
            fill="url(#sc-app-steel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="6,-15 10,-18 10,7 6,10.5"
            fill="url(#sc-app-steel-side)"
            stroke="#334155"
            strokeWidth={0.5}
          />
          <rect
            x={-9}
            y={-15}
            width={15}
            height={25.5}
            rx={1.5}
            fill="#0F172A"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.15 : 0.7}
          />
          <rect x={-7} y={-12} width={11} height={11} rx={1} fill="#1E293B" stroke="#334155" strokeWidth={0.5} />
          <line
            x1={-5.5}
            y1={-10}
            x2={2.5}
            y2={-10}
            stroke={powered ? '#38BDF8' : '#475569'}
            strokeWidth={1}
          />
          <line
            x1={-5.5}
            y1={-6.5}
            x2={2.5}
            y2={-6.5}
            stroke={powered ? '#D4F128' : '#334155'}
            strokeWidth={0.9}
          />
          <circle cx={-1.5} cy={3.5} r={1.6} fill={powered ? '#D4F128' : '#334155'} />
        </g>
      );

    /* 17. Workstation Monitor */
    case 'monitor':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={10.5} rx={13} ry={2} fill="rgba(8,19,38,0.22)" />
          <rect x={-2} y={4} width={4} height={5} fill="#475569" />
          <ellipse cx={0} cy={9.2} rx={7.5} ry={1.6} fill="#334155" />
          <rect
            x={-16.5}
            y={-14}
            width={33}
            height={19}
            rx={1.5}
            fill="#0F172A"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.15 : 0.7}
          />
          <rect
            x={-14.8}
            y={-12.3}
            width={29.6}
            height={15.6}
            rx={0.8}
            fill={powered ? '#0B2341' : '#020617'}
          />
          {powered && (
            <>
              <rect x={-12} y={-9.5} width={14} height={4} rx={0.6} fill="#38BDF8" fillOpacity={0.55} />
              <rect x={4} y={-9.5} width={8} height={9} rx={0.6} fill="#D4F128" fillOpacity={0.35} />
              <rect x={-12} y={-3.5} width={14} height={3.5} rx={0.6} fill="#FFB000" fillOpacity={0.4} />
            </>
          )}
          <polygon points="-14.8,-12.3 0,-12.3 -9,3.3 -14.8,3.3" fill="url(#sc-app-glass-glare)" />
        </g>
      );

    /* 18. Garage Door Motor Drive */
    case 'garage-motor':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={10.5} rx={15} ry={2.2} fill="rgba(8,19,38,0.22)" />
          <rect x={-18} y={-3} width={36} height={3.2} rx={1} fill="url(#sc-app-steel-front)" stroke="#475569" strokeWidth={0.5} />
          <polygon
            points="-10,-11 10,-11 13,-14 -7,-14"
            fill="url(#sc-app-navy-front)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <rect
            x={-10}
            y={-11}
            width={20}
            height={17}
            rx={2}
            fill="#0A192F"
            stroke={isSelected ? '#FF224C' : '#38BDF8'}
            strokeWidth={isSelected ? 1.15 : 0.7}
          />
          <circle cx={-3.5} cy={-2.5} r={3.6} fill="#1E293B" stroke="#FFB000" strokeWidth={0.8} />
          <circle cx={-3.5} cy={-2.5} r={1.2} fill={powered ? '#FFB000' : '#475569'} />
          <circle cx={5.5} cy={-6} r={1.2} fill={powered ? '#D4F128' : '#334155'} />
          <rect x={3.2} y={-1} width={4.6} height={3.5} rx={0.6} fill={powered ? '#38BDF8' : '#334155'} />
        </g>
      );

    /* 19. Internet Wi-Fi Router */
    case 'router':
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={0} cy={10} rx={13} ry={2} fill="rgba(8,19,38,0.2)" />
          <line x1={-9} y1={-4} x2={-11.5} y2={-15.5} stroke="#334155" strokeWidth={1.7} strokeLinecap="round" />
          <line x1={9} y1={-4} x2={11.5} y2={-15.5} stroke="#334155" strokeWidth={1.7} strokeLinecap="round" />
          <polygon
            points="-13,-4 13,-4 10,-7 -10,-7"
            fill="url(#sc-app-steel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <rect
            x={-13}
            y={-4}
            width={26}
            height={11}
            rx={2}
            fill="#0F172A"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.15 : 0.65}
          />
          <circle cx={-7} cy={1.5} r={1.1} fill={powered ? '#D4F128' : '#334155'} />
          <circle cx={-2.5} cy={1.5} r={1.1} fill={powered ? '#38BDF8' : '#334155'} />
          <circle cx={2} cy={1.5} r={1.1} fill={powered ? '#38BDF8' : '#334155'} />
          <circle cx={6.5} cy={1.5} r={1.1} fill={powered ? '#FFB000' : '#334155'} />
        </g>
      );

    /* 20. Default Smart Electrical Component Enclosure */
    default:
      return (
        <g filter="url(#sc-app-shadow)">
          <ellipse cx={1} cy={11} rx={12.5} ry={2.1} fill="rgba(8,19,38,0.22)" />
          <polygon
            points="-12,-13 10,-13 13,-15.8 -9,-15.8"
            fill="url(#sc-app-steel-top)"
            stroke={rimAccent}
            strokeWidth={0.5}
          />
          <polygon
            points="10,-13 13,-15.8 13,7 10,9.8"
            fill="url(#sc-app-steel-side)"
            stroke="#334155"
            strokeWidth={0.5}
          />
          <rect
            x={-12}
            y={-13}
            width={22}
            height={22.8}
            rx={1.8}
            fill="url(#sc-app-steel-front)"
            stroke={isSelected ? '#FF224C' : '#475569'}
            strokeWidth={isSelected ? 1.15 : 0.65}
          />
          <rect x={-8} y={-8.5} width={14} height={10} rx={1} fill="#0F172A" />
          <rect x={-5.5} y={-5.5} width={9} height={4} rx={0.6} fill="#1E293B" stroke="#475569" strokeWidth={0.45} />
          <circle cx={-3} cy={-3.5} r={0.9} fill={powered ? '#D4F128' : '#334155'} />
          <circle cx={1.5} cy={-3.5} r={0.9} fill={powered ? '#38BDF8' : '#334155'} />
          {/* Bottom copper terminal lugs */}
          <rect x={-6.5} y={4.5} width={3.5} height={2.5} rx={0.4} fill="url(#sc-app-brass)" />
          <rect x={1} y={4.5} width={3.5} height={2.5} rx={0.4} fill="url(#sc-app-brass)" />
        </g>
      );
  }
}
