'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

interface SunCellLogoProps {
  className?: string;
}

const DEFAULT_LAYOUT = {
  sunCx: 34.4,
  cordStartX: 60.2,
  panelX: 109.5,
  viewWidth: 144,
};

export default function SunCellLogo({ className = '' }: SunCellLogoProps) {
  const uid = useId().replace(/:/g, '');
  const textRef = useRef<SVGTextElement>(null);
  const [layout, setLayout] = useState(DEFAULT_LAYOUT);

  const measureGlyphs = () => {
    const textEl = textRef.current;
    if (!textEl) return;
    try {
      const charCount = textEl.getNumberOfChars();
      if (charCount < 5) return;
      const uBox = textEl.getExtentOfChar(1); // 'u'
      const nBox = textEl.getExtentOfChar(2); // 'n'
      const eBox = textEl.getExtentOfChar(4); // 'e'

      if (uBox.width > 0 && nBox.width > 0 && eBox.width > 0) {
        const sunCx = uBox.x + uBox.width / 2;
        const cordStartX = nBox.x + nBox.width - 2.3;
        const panelX = eBox.x + eBox.width + 4.2;
        const viewWidth = Math.ceil(panelX + 34);
        setLayout((prev) =>
          Math.abs(prev.sunCx - sunCx) < 0.2 &&
          Math.abs(prev.cordStartX - cordStartX) < 0.2 &&
          Math.abs(prev.panelX - panelX) < 0.2
            ? prev
            : { sunCx, cordStartX, panelX, viewWidth }
        );
      }
    } catch {
      // Safe fallback to DEFAULT_LAYOUT if SVG text metrics are unavailable
    }
  };

  useLayoutEffect(() => {
    measureGlyphs();
  }, []);

  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measureGlyphs();
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const navyGradId = `sc-navy-${uid}`;
  const amberGradId = `sc-amber-${uid}`;
  const sunGradId = `sc-sun-${uid}`;
  const frameGradId = `sc-frame-${uid}`;
  const cellGradId = `sc-cell-${uid}`;
  const sheenGradId = `sc-sheen-${uid}`;

  // Sun rays around (sunCx, 14.5)
  const sunCy = 14.8;
  const rayAnglesDeg = [-166, -150, -134, -118, -103, -90, -77, -62, -46, -30, -14];
  const rays = rayAnglesDeg.map((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    const isMajor = idx % 2 === 1;
    const innerR = 9.6;
    const outerR = isMajor ? 14.4 : 12.8;
    const spreadRad = isMajor ? 0.068 : 0.052;

    const tipX = layout.sunCx + Math.cos(rad) * outerR;
    const tipY = sunCy + Math.sin(rad) * outerR;
    const leftX = layout.sunCx + Math.cos(rad - spreadRad) * innerR;
    const leftY = sunCy + Math.sin(rad - spreadRad) * innerR;
    const rightX = layout.sunCx + Math.cos(rad + spreadRad) * innerR;
    const rightY = sunCy + Math.sin(rad + spreadRad) * innerR;

    return `M ${leftX.toFixed(2)} ${leftY.toFixed(2)} L ${tipX.toFixed(2)} ${tipY.toFixed(2)} L ${rightX.toFixed(2)} ${rightY.toFixed(2)} Z`;
  });

  const cordMidX = layout.cordStartX + (layout.panelX + 12 - layout.cordStartX) * 0.56;
  const plugEndX = layout.panelX + 4.5;
  const panelCenterX = layout.panelX + 12;
  const panelCenterY = 22.5;

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center select-none bg-transparent [--sc-ink-top:#061124] [--sc-ink-mid:#0A192F] [--sc-ink-bot:#183661] [--sc-frame-a:#26588E] [--sc-frame-b:#102D52] [--sc-grid:rgba(226,240,255,0.78)] dark:[--sc-ink-top:#FFFFFF] dark:[--sc-ink-mid:#E9F0FA] dark:[--sc-ink-bot:#B6C7E0] dark:[--sc-frame-a:#60A5FA] dark:[--sc-frame-b:#1E4E86] dark:[--sc-grid:rgba(224,242,254,0.88)] ${className}`}
    >
      <svg
        role="img"
        aria-label="SunCell"
        viewBox={`0 0 ${layout.viewWidth} 48`}
        className="h-9 sm:h-10 w-auto block overflow-visible [filter:drop-shadow(0_0.9px_0_rgba(255,255,255,0.95))_drop-shadow(0_-0.4px_0_rgba(10,25,47,0.18))] dark:[filter:drop-shadow(0_1px_1.2px_rgba(2,6,18,0.9))_drop-shadow(0_-0.5px_0_rgba(255,255,255,0.2))]"
      >
        <defs>
          {/* Engraved Metallic/Ink Wordmark Gradient */}
          <linearGradient id={navyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--sc-ink-top)" />
            <stop offset="52%" stopColor="var(--sc-ink-mid)" />
            <stop offset="100%" stopColor="var(--sc-ink-bot)" />
          </linearGradient>

          {/* Radiant Solar-Amber 'u' Gradient */}
          <linearGradient id={amberGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFC933" />
            <stop offset="55%" stopColor="#FFA200" />
            <stop offset="100%" stopColor="#F06A00" />
          </linearGradient>

          {/* Rising Sun & Rays Gradient */}
          <linearGradient id={sunGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE15A" />
            <stop offset="65%" stopColor="#FFB000" />
            <stop offset="100%" stopColor="#FF8800" />
          </linearGradient>

          {/* Solar Panel Anodized Bezel Gradient */}
          <linearGradient id={frameGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--sc-frame-a)" />
            <stop offset="100%" stopColor="var(--sc-frame-b)" />
          </linearGradient>

          {/* Photovoltaic Silicon Cell Gradient */}
          <linearGradient id={cellGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2B6CB0" />
            <stop offset="55%" stopColor="#1B497D" />
            <stop offset="100%" stopColor="#0E2C52" />
          </linearGradient>

          {/* Glass Sheen Overlay */}
          <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Radiant Rising Sun & Pointed Rays above 'u' */}
        <g aria-hidden="true">
          {rays.map((d, idx) => (
            <path key={idx} d={d} fill={`url(#${sunGradId})`} />
          ))}
          <path
            d={`M ${(layout.sunCx - 8.4).toFixed(2)} ${sunCy.toFixed(2)} A 8.4 7.7 0 0 1 ${(layout.sunCx + 8.4).toFixed(2)} ${sunCy.toFixed(2)} Z`}
            fill={`url(#${sunGradId})`}
          />
          {/* Subtle Sun Horizon Highlight */}
          <line
            x1={(layout.sunCx - 8.6).toFixed(2)}
            y1={(sunCy + 0.3).toFixed(2)}
            x2={(layout.sunCx + 8.6).toFixed(2)}
            y2={(sunCy + 0.3).toFixed(2)}
            stroke="#FFF4CC"
            strokeOpacity="0.6"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>

        {/* Precision Engraved 'SunCe' Wordmark */}
        <text
          ref={textRef}
          x="3"
          y="35"
          fontSize="31.5"
          fontWeight="700"
          fill={`url(#${navyGradId})`}
          style={{
            fontFamily: "var(--font-en), 'Plus Jakarta Sans', system-ui, sans-serif",
            fontWeight: 700,
            letterSpacing: '-0.025em',
          }}
        >
          S
          <tspan fill={`url(#${amberGradId})`}>u</tspan>
          nCe
        </text>

        {/* Subtle Power Cord & Mini Plug Linking 'n' to the Solar Panel ('ll') */}
        <g aria-hidden="true">
          <path
            d={`M ${layout.cordStartX.toFixed(2)} 34.8 L ${layout.cordStartX.toFixed(2)} 39.2 Q ${layout.cordStartX.toFixed(2)} 42.4 ${(layout.cordStartX + 3.4).toFixed(2)} 42.4 L ${(plugEndX - 9).toFixed(2)} 42.4`}
            fill="none"
            stroke={`url(#${navyGradId})`}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          {/* Subtle electric cyan spark accent along wire */}
          <line
            x1={(cordMidX - 5.5).toFixed(2)}
            y1="42.4"
            x2={(cordMidX + 5.5).toFixed(2)}
            y2="42.4"
            stroke="#38BDF8"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Mini 2-prong plug body */}
          <rect
            x={(plugEndX - 9).toFixed(2)}
            y="40.3"
            width="4.8"
            height="4.2"
            rx="1"
            fill={`url(#${navyGradId})`}
          />
          <line
            x1={(plugEndX - 4.2).toFixed(2)}
            y1="41.4"
            x2={(plugEndX - 2.1).toFixed(2)}
            y2="41.4"
            stroke={`url(#${navyGradId})`}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <line
            x1={(plugEndX - 4.2).toFixed(2)}
            y1="43.4"
            x2={(plugEndX - 2.1).toFixed(2)}
            y2="43.4"
            stroke={`url(#${navyGradId})`}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          {/* Receiving wire into solar panel base */}
          <path
            d={`M ${plugEndX.toFixed(2)} 42.4 L ${(panelCenterX - 3).toFixed(2)} 42.4 Q ${panelCenterX.toFixed(2)} 42.4 ${panelCenterX.toFixed(2)} 39.5 L ${panelCenterX.toFixed(2)} 36.2`}
            fill="none"
            stroke={`url(#${navyGradId})`}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </g>

        {/* Detailed Tilted Solar PV Panel Forming the 'll' */}
        <g
          aria-hidden="true"
          transform={`translate(${panelCenterX.toFixed(2)} ${panelCenterY}) skewX(-10) translate(${(-panelCenterX).toFixed(2)} ${(-panelCenterY).toFixed(2)})`}
        >
          {/* Outer Aluminum Frame */}
          <rect
            x={layout.panelX}
            y="7.5"
            width="24"
            height="29.5"
            rx="2.1"
            fill={`url(#${frameGradId})`}
          />
          {/* Inner Recessed Cell Bed */}
          <rect
            x={layout.panelX + 1.8}
            y="9.3"
            width="20.4"
            height="25.9"
            rx="1.1"
            fill="#0A213F"
          />
          {/* 3x4 Photovoltaic Cell Grid */}
          {[0, 1, 2].map((col) =>
            [0, 1, 2, 3].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={layout.panelX + 2.5 + col * 6.5}
                y={10.1 + row * 6.2}
                width="5.7"
                height="5.3"
                rx="0.7"
                fill={`url(#${cellGradId})`}
                stroke="var(--sc-grid)"
                strokeWidth="0.35"
              />
            ))
          )}
          {/* Crisp Glass Diagonal Sheen */}
          <polygon
            points={`${layout.panelX + 1.8},9.3 ${layout.panelX + 16.5},9.3 ${layout.panelX + 1.8},26.5`}
            fill={`url(#${sheenGradId})`}
          />
          {/* Subtle Top Rim Specular Edge */}
          <rect
            x={layout.panelX + 0.5}
            y="8"
            width="23"
            height="28.5"
            rx="1.8"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="0.6"
          />
        </g>
      </svg>
    </span>
  );
}
