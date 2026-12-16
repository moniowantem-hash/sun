'use client';

import React from 'react';
import {
  ArchitecturalCatalogItem,
  BalconyNode,
  BalconySurface,
  RailingStyle,
  RoomNode,
  WallOpening,
} from '@/lib/types';
import {
  getBalconyWorldRect,
  getPointOnWallWorld,
  PX_PER_METER,
  WallSnapResult,
} from '@/lib/architecture-geometry';

const SURFACE_FILL: Record<BalconySurface, { light: string; dark: string; pattern: string }> = {
  ceramic: {
    light: '#F3EDE0',
    dark: '#0E2444',
    pattern: 'url(#cadBalCeramic)',
  },
  'wood-deck': {
    light: '#EAD9C0',
    dark: '#1C293B',
    pattern: 'url(#cadBalWood)',
  },
  stone: {
    light: '#E6E4DF',
    dark: '#16283E',
    pattern: 'url(#cadBalStone)',
  },
};

export function ArchitecturalDefs() {
  return (
    <defs>
      {/* Ceramic tile grid pattern */}
      <pattern id="cadBalCeramic" width="16" height="16" patternUnits="userSpaceOnUse">
        <path
          d="M 16 0 L 0 0 0 16"
          fill="none"
          stroke="var(--cad-wall-inner-stroke)"
          strokeOpacity={0.28}
          strokeWidth={0.75}
        />
      </pattern>

      {/* Wood deck plank pattern */}
      <pattern id="cadBalWood" width="24" height="8" patternUnits="userSpaceOnUse">
        <line
          x1="0"
          y1="8"
          x2="24"
          y2="8"
          stroke="#B45309"
          strokeOpacity={0.34}
          strokeWidth={0.85}
        />
        <line
          x1="12"
          y1="0"
          x2="12"
          y2="4"
          stroke="#B45309"
          strokeOpacity={0.2}
          strokeWidth={0.6}
        />
      </pattern>

      {/* Natural stone paver pattern */}
      <pattern id="cadBalStone" width="20" height="20" patternUnits="userSpaceOnUse">
        <path
          d="M 0 10 L 20 10 M 10 0 L 10 10 M 20 10 L 20 20"
          fill="none"
          stroke="var(--cad-dim-h)"
          strokeOpacity={0.26}
          strokeWidth={0.75}
        />
      </pattern>

      {/* Covered veranda diagonal roof hatch */}
      <pattern
        id="cadVerandaShade"
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="10"
          stroke="var(--cad-dim-v)"
          strokeOpacity={0.22}
          strokeWidth={1.1}
        />
      </pattern>
    </defs>
  );
}

interface OpeningVector2DProps {
  opening: Pick<
    WallOpening,
    | 'kind'
    | 'subtype'
    | 'widthM'
    | 'heightM'
    | 'swingDir'
    | 'hingeSide'
    | 'swingAngleDeg'
    | 'doorStyle'
    | 'doubleLeaf'
    | 'panelCount'
    | 'sillHeightM'
  >;
  isSelected?: boolean;
  isGhost?: boolean;
  isInvalid?: boolean;
}

/**
 * Renders a door or window in local coordinates:
 * - Origin (0, 0) is at the center of the opening along the wall.
 * - Local +X runs along the wall.
 * - Local +Y points OUTWARD from the room; local -Y points INWARD into the room.
 */
export function OpeningVector2D({
  opening,
  isSelected = false,
  isGhost = false,
  isInvalid = false,
}: OpeningVector2DProps) {
  const wPx = Math.max(24, opening.widthM * PX_PER_METER);
  const halfW = wPx / 2;
  const wallMaskHalf = 5.5;

  const primaryStroke = isInvalid
    ? '#FF224C'
    : isSelected
    ? '#FF224C'
    : isGhost
    ? '#10B981'
    : 'var(--cad-door-leaf)';

  const accentStroke = isInvalid
    ? '#FF224C'
    : isSelected
    ? '#FF224C'
    : isGhost
    ? '#34D399'
    : 'var(--cad-door-arc)';

  const glassStroke = isInvalid ? '#FF224C' : '#38BDF8';

  if (opening.kind === 'door') {
    if (opening.subtype === 'sliding') {
      const leafW = wPx * 0.54;
      return (
        <g>
          {/* Wall cut mask */}
          <rect
            x={-halfW}
            y={-wallMaskHalf}
            width={wPx}
            height={wallMaskHalf * 2}
            fill="var(--cad-room-fill)"
            stroke="none"
          />
          {/* Top & bottom aluminum track rails */}
          <line
            x1={-halfW}
            y1={-4.5}
            x2={halfW}
            y2={-4.5}
            stroke={primaryStroke}
            strokeWidth={1.3}
          />
          <line
            x1={-halfW}
            y1={4.5}
            x2={halfW}
            y2={4.5}
            stroke={primaryStroke}
            strokeWidth={1.3}
          />
          {/* Jamb end caps */}
          <rect x={-halfW - 2.5} y={-5} width={4} height={10} fill={primaryStroke} rx={0.8} />
          <rect x={halfW - 1.5} y={-5} width={4} height={10} fill={primaryStroke} rx={0.8} />

          {/* Two offset sliding glass panels */}
          <rect
            x={-halfW + 2}
            y={-3}
            width={leafW}
            height={2.8}
            fill={glassStroke}
            fillOpacity={0.35}
            stroke={primaryStroke}
            strokeWidth={1.2}
          />
          <rect
            x={halfW - leafW - 2}
            y={0.4}
            width={leafW}
            height={2.8}
            fill={glassStroke}
            fillOpacity={0.35}
            stroke={primaryStroke}
            strokeWidth={1.2}
          />
          {/* Bidirectional slide arrows */}
          <path
            d={`M -10 -9 L 10 -9 M 6 -11.5 L 10 -9 L 6 -6.5 M -6 -11.5 L -10 -9 L -6 -6.5`}
            fill="none"
            stroke={accentStroke}
            strokeWidth={1.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    const dirSign = opening.swingDir === 'outward' ? 1 : -1;
    const isDouble = Boolean(opening.doubleLeaf || opening.subtype === 'double');
    const angleDeg = Math.max(30, Math.min(120, opening.swingAngleDeg ?? 90));
    const angleRad = (angleDeg * Math.PI) / 180;

    if (isDouble) {
      const leafLen = halfW - 2;
      const dx = leafLen * Math.cos(angleRad);
      const dy = dirSign * leafLen * Math.sin(angleRad);
      const largeArc = 0;
      const sweepLeft = dirSign > 0 ? 1 : 0;
      const sweepRight = dirSign > 0 ? 0 : 1;

      return (
        <g>
          {/* Wall break */}
          <rect
            x={-halfW}
            y={-wallMaskHalf}
            width={wPx}
            height={wallMaskHalf * 2}
            fill="var(--cad-room-fill)"
          />
          {/* Architectural threshold */}
          <line
            x1={-halfW}
            y1={0}
            x2={halfW}
            y2={0}
            stroke={primaryStroke}
            strokeOpacity={0.35}
            strokeWidth={1}
            strokeDasharray="2 2"
          />
          {/* Left & Right Door Jambs */}
          <rect x={-halfW - 2.5} y={-5.5} width={4} height={11} fill={primaryStroke} rx={0.8} />
          <rect x={halfW - 1.5} y={-5.5} width={4} height={11} fill={primaryStroke} rx={0.8} />

          {/* Left leaf + swing arc */}
          <path
            d={`M 0 0 A ${leafLen} ${leafLen} 0 ${largeArc} ${sweepLeft} ${-halfW + 2 + dx} ${dy}`}
            fill={accentStroke}
            fillOpacity={0.07}
            stroke={accentStroke}
            strokeWidth={1.25}
            strokeDasharray="3.5 2.5"
          />
          <line
            x1={-halfW + 2}
            y1={0}
            x2={-halfW + 2 + dx}
            y2={dy}
            stroke={primaryStroke}
            strokeWidth={3}
            strokeLinecap="round"
          />

          {/* Right leaf + swing arc */}
          <path
            d={`M 0 0 A ${leafLen} ${leafLen} 0 ${largeArc} ${sweepRight} ${halfW - 2 - dx} ${dy}`}
            fill={accentStroke}
            fillOpacity={0.07}
            stroke={accentStroke}
            strokeWidth={1.25}
            strokeDasharray="3.5 2.5"
          />
          <line
            x1={halfW - 2}
            y1={0}
            x2={halfW - 2 - dx}
            y2={dy}
            stroke={primaryStroke}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      );
    }

    // Single-leaf hinged door (single, entrance, bathroom)
    const hingeLeft = opening.hingeSide !== 'right';
    const hingeX = hingeLeft ? -halfW + 2 : halfW - 2;
    const strikeX = hingeLeft ? halfW - 2 : -halfW + 2;
    const leafLen = Math.max(18, wPx - 4);
    const tipX = hingeX + (hingeLeft ? 1 : -1) * leafLen * Math.cos(angleRad);
    const tipY = dirSign * leafLen * Math.sin(angleRad);
    const sweepFlag = (hingeLeft && dirSign > 0) || (!hingeLeft && dirSign < 0) ? 1 : 0;
    const leafThickness = opening.subtype === 'entrance' ? 3.8 : 2.8;

    return (
      <g>
        {/* Wall break */}
        <rect
          x={-halfW}
          y={-wallMaskHalf}
          width={wPx}
          height={wallMaskHalf * 2}
          fill="var(--cad-room-fill)"
        />
        {/* Entrance stone sill / threshold */}
        {opening.subtype === 'entrance' && (
          <rect
            x={-halfW}
            y={-5}
            width={wPx}
            height={10}
            fill={accentStroke}
            fillOpacity={0.14}
            stroke={primaryStroke}
            strokeOpacity={0.45}
            strokeWidth={0.9}
          />
        )}
        {/* Jamb blocks */}
        <rect x={-halfW - 2.5} y={-5.5} width={4} height={11} fill={primaryStroke} rx={0.8} />
        <rect x={halfW - 1.5} y={-5.5} width={4} height={11} fill={primaryStroke} rx={0.8} />

        {/* Swing arc + swept clear floor zone */}
        <path
          d={`M ${hingeX} 0 L ${strikeX} 0 A ${leafLen} ${leafLen} 0 0 ${sweepFlag} ${tipX} ${tipY} Z`}
          fill={accentStroke}
          fillOpacity={0.07}
          stroke="none"
        />
        <path
          d={`M ${strikeX} 0 A ${leafLen} ${leafLen} 0 0 ${sweepFlag} ${tipX} ${tipY}`}
          fill="none"
          stroke={accentStroke}
          strokeWidth={1.3}
          strokeDasharray="3.5 2.5"
        />

        {/* Door Leaf */}
        <line
          x1={hingeX}
          y1={0}
          x2={tipX}
          y2={tipY}
          stroke={primaryStroke}
          strokeWidth={leafThickness}
          strokeLinecap="round"
        />

        {/* Glazed inner detail or paneled bevel */}
        {opening.doorStyle === 'glazed' && (
          <line
            x1={hingeX + (tipX - hingeX) * 0.18}
            y1={tipY * 0.18}
            x2={hingeX + (tipX - hingeX) * 0.82}
            y2={tipY * 0.82}
            stroke={glassStroke}
            strokeWidth={1.4}
          />
        )}

        {/* Brass/Nickel Hinge Pin */}
        <circle cx={hingeX} cy={0} r={2.2} fill={accentStroke} stroke="#081326" strokeWidth={0.6} />
      </g>
    );
  }

  // WINDOW SYMBOL
  const bays = opening.panelCount ?? (opening.subtype === 'panoramic' ? 3 : opening.subtype === 'bathroom' ? 1 : 2);
  const bayWidth = wPx / bays;
  const isFullHeight = opening.subtype === 'floor-to-ceiling';
  const isBathroom = opening.subtype === 'bathroom';

  return (
    <g>
      {/* Clear wall break */}
      <rect
        x={-halfW}
        y={-wallMaskHalf}
        width={wPx}
        height={wallMaskHalf * 2}
        fill="var(--cad-room-fill)"
      />
      {/* Exterior windowsill projection */}
      {!isFullHeight && (
        <rect
          x={-halfW - 2}
          y={2.5}
          width={wPx + 4}
          height={4}
          rx={1}
          fill={glassStroke}
          fillOpacity={0.18}
          stroke={primaryStroke}
          strokeOpacity={0.55}
          strokeWidth={0.9}
        />
      )}
      {/* Outer window frame */}
      <rect
        x={-halfW}
        y={-4.5}
        width={wPx}
        height={9}
        fill={glassStroke}
        fillOpacity={isBathroom ? 0.42 : 0.22}
        stroke={primaryStroke}
        strokeWidth={1.35}
      />
      {/* Double-glazing triple architectural parallel lines */}
      <line x1={-halfW + 2} y1={-1.3} x2={halfW - 2} y2={-1.3} stroke={glassStroke} strokeWidth={1.15} />
      <line x1={-halfW + 2} y1={1.3} x2={halfW - 2} y2={1.3} stroke={glassStroke} strokeWidth={1.15} />

      {/* Sliding sash overlap indicator */}
      {opening.subtype === 'sliding' && (
        <line
          x1={-bayWidth * 0.15}
          y1={0}
          x2={bayWidth * 0.15}
          y2={0}
          stroke={primaryStroke}
          strokeWidth={1.4}
        />
      )}

      {/* Bay Mullions */}
      {Array.from({ length: Math.max(0, bays - 1) }).map((_, i) => {
        const mx = -halfW + (i + 1) * bayWidth;
        return (
          <line
            key={i}
            x1={mx}
            y1={-4.5}
            x2={mx}
            y2={4.5}
            stroke={primaryStroke}
            strokeWidth={1.5}
          />
        );
      })}
      {/* Jamb end frames */}
      <rect x={-halfW - 1.5} y={-5} width={3} height={10} fill={primaryStroke} />
      <rect x={halfW - 1.5} y={-5} width={3} height={10} fill={primaryStroke} />
    </g>
  );
}

interface BalconyVector2DProps {
  balcony: BalconyNode;
  room: RoomNode;
  isSelected: boolean;
  locked?: boolean;
  showDimensions: boolean;
  onSelect: (e: React.PointerEvent<SVGGElement>) => void;
  onStartResize?: (e: React.PointerEvent<SVGRectElement>) => void;
}

export function BalconyNodeSvg({
  balcony,
  room,
  isSelected,
  locked = false,
  showDimensions,
  onSelect,
  onStartResize,
}: BalconyVector2DProps) {
  const rect = getBalconyWorldRect(room, balcony);
  const bx = rect.xM * PX_PER_METER;
  const by = rect.yM * PX_PER_METER;
  const bw = rect.widthM * PX_PER_METER;
  const bh = rect.heightM * PX_PER_METER;

  const surfaceMeta = SURFACE_FILL[balcony.surface] ?? SURFACE_FILL.ceramic;
  const strokeMain = isSelected ? '#FF224C' : 'var(--cad-wall-stroke)';
  const railColor =
    balcony.railingStyle === 'glass'
      ? '#38BDF8'
      : balcony.railingStyle === 'solid-parapet'
      ? 'var(--cad-wall-stroke)'
      : 'var(--cad-dim-v)';

  const renderBalustrade = (style: RailingStyle) => {
    if (!balcony.hasRailing) return null;
    const inset = 3;
    const wall = balcony.wall;
    // Draw railing on the 3 exposed exterior sides (never across the attached room wall)
    const edges: [number, number, number, number][] = [];
    if (wall !== 'bottom') edges.push([bx + inset, by + inset, bx + bw - inset, by + inset]); // top
    if (wall !== 'top') edges.push([bx + inset, by + bh - inset, bx + bw - inset, by + bh - inset]); // bottom
    if (wall !== 'right') edges.push([bx + inset, by + inset, bx + inset, by + bh - inset]); // left
    if (wall !== 'left') edges.push([bx + bw - inset, by + inset, bx + bw - inset, by + bh - inset]); // right

    return (
      <g pointerEvents="none">
        {edges.map(([x1, y1, x2, y2], idx) => (
          <g key={idx}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={railColor}
              strokeWidth={style === 'solid-parapet' ? 5 : style === 'glass' ? 2.8 : 2.2}
              strokeOpacity={style === 'glass' ? 0.72 : 0.9}
              strokeDasharray={style === 'bars' ? '4 4' : undefined}
            />
            {style === 'glass' && (
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FFFFFF"
                strokeWidth={0.9}
                strokeOpacity={0.55}
              />
            )}
          </g>
        ))}
      </g>
    );
  };

  // Structural corner columns for covered verandas
  const columns: [number, number][] = [];
  if (balcony.hasColumns) {
    if (balcony.wall === 'top') {
      columns.push([bx + 6, by + 6], [bx + bw - 6, by + 6]);
    } else if (balcony.wall === 'bottom') {
      columns.push([bx + 6, by + bh - 6], [bx + bw - 6, by + bh - 6]);
    } else if (balcony.wall === 'left') {
      columns.push([bx + 6, by + 6], [bx + 6, by + bh - 6]);
    } else {
      columns.push([bx + bw - 6, by + 6], [bx + bw - 6, by + bh - 6]);
    }
  }

  // Outer corner grip coordinate
  const gripX = balcony.wall === 'left' ? bx : bx + bw - 12;
  const gripY = balcony.wall === 'top' ? by : by + bh - 12;

  return (
    <g
      onPointerDown={onSelect}
      className={locked ? 'cursor-not-allowed' : 'cursor-move'}
    >
      {/* Slab Base Fill */}
      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        fill="var(--cad-room-fill)"
        fillOpacity={0.86}
        stroke={strokeMain}
        strokeWidth={isSelected ? 2.4 : 1.7}
      />
      {/* Floor Material Pattern Overlay */}
      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        fill={surfaceMeta.pattern}
        pointerEvents="none"
      />
      {/* Covered Roof Hatching */}
      {balcony.isCovered && (
        <rect
          x={bx + 2}
          y={by + 2}
          width={Math.max(4, bw - 4)}
          height={Math.max(4, bh - 4)}
          fill="url(#cadVerandaShade)"
          stroke="var(--cad-dim-v)"
          strokeOpacity={0.45}
          strokeWidth={1}
          strokeDasharray="5 3"
          pointerEvents="none"
        />
      )}

      {/* Balustrade / Glass / Parapet */}
      {renderBalustrade(balcony.railingStyle)}

      {/* Structural Columns */}
      {columns.map(([cx, cy], idx) => (
        <rect
          key={idx}
          x={cx - 4.5}
          y={cy - 4.5}
          width={9}
          height={9}
          rx={1.5}
          fill={isSelected ? '#FF224C' : 'var(--cad-wall-stroke)'}
          stroke="#D4F128"
          strokeWidth={1.1}
          pointerEvents="none"
        />
      ))}

      {/* Balcony Label & Area Readout */}
      <g pointerEvents="none">
        <rect
          x={bx + bw / 2 - Math.min(72, bw * 0.44)}
          y={by + bh / 2 - 11}
          width={Math.min(144, bw * 0.88)}
          height={22}
          rx={4}
          fill="var(--cad-badge-bg)"
          fillOpacity={0.9}
          stroke={isSelected ? '#FF224C' : 'var(--cad-badge-border)'}
          strokeWidth={1}
        />
        <text
          x={bx + bw / 2}
          y={by + bh / 2 + 3.5}
          textAnchor="middle"
          className="fill-[var(--cad-badge-text)] text-[10px] font-bold font-mono-num"
        >
          {balcony.widthM.toFixed(1)}×{balcony.depthM.toFixed(1)}m · {rect.areaM2}m²
        </text>
      </g>

      {/* Dimension callout when dimensions layer enabled */}
      {showDimensions && (
        <text
          x={bx + bw / 2}
          y={balcony.wall === 'top' ? by - 6 : by + bh + 12}
          textAnchor="middle"
          className="fill-[var(--cad-dim-h)] text-[9.5px] font-mono-num font-bold"
          pointerEvents="none"
        >
          {balcony.nameEn}
        </text>
      )}

      {/* Outer Corner Resize Grip */}
      {isSelected && !locked && onStartResize && (
        <rect
          x={gripX}
          y={gripY}
          width={12}
          height={12}
          rx={2}
          fill="#FF224C"
          stroke="#D4F128"
          strokeWidth={1.4}
          className="cursor-nwse-resize"
          onPointerDown={(e) => {
            e.stopPropagation();
            onStartResize(e);
          }}
        />
      )}
    </g>
  );
}

interface WallOpeningNodeSvgProps {
  opening: WallOpening;
  room: RoomNode;
  isSelected: boolean;
  locked?: boolean;
  showDimensions?: boolean;
  onSelect: (e: React.PointerEvent<SVGGElement>) => void;
}

export function WallOpeningNodeSvg({
  opening,
  room,
  isSelected,
  locked = false,
  showDimensions = true,
  onSelect,
}: WallOpeningNodeSvgProps) {
  const pt = getPointOnWallWorld(room, opening.wall, opening.offsetM);
  const px = pt.wxM * PX_PER_METER;
  const py = pt.wyM * PX_PER_METER;
  const wPx = Math.max(24, opening.widthM * PX_PER_METER);

  return (
    <g
      transform={`translate(${px}, ${py}) rotate(${pt.angleDeg})`}
      onPointerDown={onSelect}
      className={locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}
    >
      {/* Invisible expanded hit area for smooth clicking/dragging */}
      <rect
        x={-wPx / 2 - 4}
        y={-22}
        width={wPx + 8}
        height={44}
        fill="transparent"
      />
      <OpeningVector2D opening={opening} isSelected={isSelected} />
      {isSelected && showDimensions && (
        <g transform={`rotate(${-pt.angleDeg})`} pointerEvents="none">
          <rect
            x={-26}
            y={-28}
            width={52}
            height={14}
            rx={3}
            fill="#081326"
            stroke="#FF224C"
            strokeWidth={0.9}
          />
          <text
            x={0}
            y={-18}
            textAnchor="middle"
            className="fill-[#D4F128] text-[9px] font-mono-num font-bold"
          >
            {Math.round(opening.widthM * 100)} cm
          </text>
        </g>
      )}
    </g>
  );
}

interface ArchitecturalPlacementGhostProps {
  item: ArchitecturalCatalogItem;
  snap: WallSnapResult;
  lang: 'en' | 'ar';
}

export function ArchitecturalPlacementGhost({
  item,
  snap,
  lang,
}: ArchitecturalPlacementGhostProps) {
  const px = snap.wxM * PX_PER_METER;
  const py = snap.wyM * PX_PER_METER;
  const isInvalid = !snap.hasTargetWall || !snap.valid;
  const label = isInvalid
    ? lang === 'ar'
      ? snap.reasonAr ?? 'موضع غير صالح'
      : snap.reasonEn ?? 'Invalid position'
    : `${lang === 'ar' ? item.nameAr : item.nameEn} · ${snap.widthM.toFixed(2)}m`;

  if (item.category === 'balcony') {
    const wPx = snap.widthM * PX_PER_METER;
    const dPx = snap.depthM * PX_PER_METER;
    return (
      <g
        transform={`translate(${px}, ${py}) rotate(${snap.angleDeg})`}
        pointerEvents="none"
        opacity={0.9}
      >
        <rect
          x={-wPx / 2}
          y={0}
          width={wPx}
          height={dPx}
          rx={2}
          fill={isInvalid ? 'rgba(255,34,76,0.22)' : 'rgba(16,185,129,0.2)'}
          stroke={isInvalid ? '#FF224C' : '#10B981'}
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        <g transform={`rotate(${-snap.angleDeg})`}>
          <rect
            x={-96}
            y={-28}
            width={192}
            height={18}
            rx={4}
            fill="#081326"
            stroke={isInvalid ? '#FF224C' : '#D4F128'}
            strokeWidth={1}
          />
          <text
            x={0}
            y={-15.5}
            textAnchor="middle"
            className={`text-[10px] font-bold ${
              isInvalid ? 'fill-[#FF4D6D]' : 'fill-[#D4F128]'
            }`}
          >
            {label}
          </text>
        </g>
      </g>
    );
  }

  return (
    <g
      transform={`translate(${px}, ${py}) rotate(${snap.angleDeg})`}
      pointerEvents="none"
      opacity={0.92}
    >
      <circle
        cx={0}
        cy={0}
        r={snap.hasTargetWall ? 6 : 4}
        fill={isInvalid ? '#FF224C' : '#10B981'}
        fillOpacity={0.35}
        stroke={isInvalid ? '#FF224C' : '#D4F128'}
        strokeWidth={1.4}
      />
      <OpeningVector2D
        opening={{
          kind: item.category === 'door' ? 'door' : 'window',
          subtype: item.subtype as WallOpening['subtype'],
          widthM: snap.widthM,
          heightM: item.defaultHeightM,
          swingDir: item.defaultSwingDir,
          swingAngleDeg: item.defaultSwingAngleDeg,
          doubleLeaf: item.doubleLeaf,
          panelCount: item.defaultPanelCount,
          sillHeightM: item.defaultSillM,
        }}
        isGhost={!isInvalid}
        isInvalid={isInvalid}
      />
      <g transform={`rotate(${-snap.angleDeg})`}>
        <rect
          x={-96}
          y={-32}
          width={192}
          height={18}
          rx={4}
          fill="#081326"
          stroke={isInvalid ? '#FF224C' : '#D4F128'}
          strokeWidth={1}
        />
        <text
          x={0}
          y={-19.5}
          textAnchor="middle"
          className={`text-[10px] font-bold ${
            isInvalid ? 'fill-[#FF4D6D]' : 'fill-[#D4F128]'
          }`}
        >
          {label}
        </text>
      </g>
    </g>
  );
}
