import {
  ArchitecturalCatalogItem,
  BalconyNode,
  PlacedAppliance,
  RoomNode,
  WallOpening,
  WallSide,
} from './types';

export const PX_PER_METER = 64;

export interface WallWorldGeometry {
  roomId: string;
  wall: WallSide;
  lengthM: number;
  /** World coordinates (meters) at wall start (u = 0) */
  startXM: number;
  startYM: number;
  /** World coordinates (meters) at wall end (u = lengthM) */
  endXM: number;
  endYM: number;
  /** SVG rotation in degrees where local +x runs along wall and local +y points OUTWARD */
  angleDeg: 0 | 90 | 180 | -90;
}

export interface WorldRectM {
  xM: number;
  yM: number;
  widthM: number;
  heightM: number;
  areaM2: number;
}

export interface WallSnapResult {
  hasTargetWall: boolean;
  valid: boolean;
  reasonEn?: string;
  reasonAr?: string;
  roomId?: string;
  wall?: WallSide;
  offsetM?: number;
  wxM: number;
  wyM: number;
  angleDeg: 0 | 90 | 180 | -90;
  widthM: number;
  depthM: number;
  distM: number;
}

export interface ArchitecturalSummary {
  roomsAreaM2: number;
  balconiesAreaM2: number;
  doorCount: number;
  windowCount: number;
  balconyCount: number;
  glazingAreaM2: number;
  naturalLightRatioPct: number;
}

const WALL_SIDES: WallSide[] = ['top', 'right', 'bottom', 'left'];

export function getWallLengthM(room: RoomNode, wall: WallSide): number {
  return wall === 'top' || wall === 'bottom' ? room.widthM : room.heightM;
}

export function getWallWorldGeometry(room: RoomNode, wall: WallSide): WallWorldGeometry {
  switch (wall) {
    case 'top':
      return {
        roomId: room.id,
        wall,
        lengthM: room.widthM,
        startXM: room.xM,
        startYM: room.yM,
        endXM: room.xM + room.widthM,
        endYM: room.yM,
        angleDeg: 180,
      };
    case 'bottom':
      return {
        roomId: room.id,
        wall,
        lengthM: room.widthM,
        startXM: room.xM,
        startYM: room.yM + room.heightM,
        endXM: room.xM + room.widthM,
        endYM: room.yM + room.heightM,
        angleDeg: 0,
      };
    case 'left':
      return {
        roomId: room.id,
        wall,
        lengthM: room.heightM,
        startXM: room.xM,
        startYM: room.yM,
        endXM: room.xM,
        endYM: room.yM + room.heightM,
        angleDeg: 90,
      };
    case 'right':
      return {
        roomId: room.id,
        wall,
        lengthM: room.heightM,
        startXM: room.xM + room.widthM,
        startYM: room.yM,
        endXM: room.xM + room.widthM,
        endYM: room.yM + room.heightM,
        angleDeg: -90,
      };
  }
}

export function getPointOnWallWorld(
  room: RoomNode,
  wall: WallSide,
  offsetM: number
): { wxM: number; wyM: number; angleDeg: 0 | 90 | 180 | -90 } {
  const geom = getWallWorldGeometry(room, wall);
  switch (wall) {
    case 'top':
    case 'bottom':
      return {
        wxM: room.xM + offsetM,
        wyM: geom.startYM,
        angleDeg: geom.angleDeg,
      };
    case 'left':
    case 'right':
      return {
        wxM: geom.startXM,
        wyM: room.yM + offsetM,
        angleDeg: geom.angleDeg,
      };
  }
}

export function getBalconyWorldRect(room: RoomNode, balcony: BalconyNode): WorldRectM {
  const halfW = balcony.widthM / 2;
  const depth = balcony.depthM;
  switch (balcony.wall) {
    case 'top':
      return {
        xM: room.xM + balcony.offsetM - halfW,
        yM: room.yM - depth,
        widthM: balcony.widthM,
        heightM: depth,
        areaM2: Number((balcony.widthM * depth).toFixed(2)),
      };
    case 'bottom':
      return {
        xM: room.xM + balcony.offsetM - halfW,
        yM: room.yM + room.heightM,
        widthM: balcony.widthM,
        heightM: depth,
        areaM2: Number((balcony.widthM * depth).toFixed(2)),
      };
    case 'left':
      return {
        xM: room.xM - depth,
        yM: room.yM + balcony.offsetM - halfW,
        widthM: depth,
        heightM: balcony.widthM,
        areaM2: Number((balcony.widthM * depth).toFixed(2)),
      };
    case 'right':
      return {
        xM: room.xM + room.widthM,
        yM: room.yM + balcony.offsetM - halfW,
        widthM: depth,
        heightM: balcony.widthM,
        areaM2: Number((balcony.widthM * depth).toFixed(2)),
      };
  }
}

export function rectsOverlap(
  a: Omit<WorldRectM, 'areaM2'>,
  b: Omit<WorldRectM, 'areaM2'>,
  tol = 0.03
): boolean {
  return (
    a.xM < b.xM + b.widthM - tol &&
    a.xM + a.widthM > b.xM + tol &&
    a.yM < b.yM + b.heightM - tol &&
    a.yM + a.heightM > b.yM + tol
  );
}

export function clampOffsetToWall(offsetM: number, elementWidthM: number, wallLenM: number): number {
  const margin = Math.min(0.08, Math.max(0.02, (wallLenM - elementWidthM) / 2));
  const minOffset = elementWidthM / 2 + margin;
  const maxOffset = wallLenM - elementWidthM / 2 - margin;
  if (minOffset >= maxOffset) {
    return Number((wallLenM / 2).toFixed(2));
  }
  return Number(Math.max(minOffset, Math.min(maxOffset, offsetM)).toFixed(2));
}

export function isWallSegmentExterior(
  room: RoomNode,
  wall: WallSide,
  offsetM: number,
  widthM: number,
  depthM: number,
  allRooms: RoomNode[]
): { valid: boolean; reasonEn?: string; reasonAr?: string } {
  const mockBalcony: BalconyNode = {
    id: '__probe__',
    subtype: 'standard',
    nameEn: '',
    nameAr: '',
    roomId: room.id,
    wall,
    offsetM,
    widthM,
    depthM,
    hasRailing: true,
    railingStyle: 'bars',
    surface: 'ceramic',
  };
  const rect = getBalconyWorldRect(room, mockBalcony);

  // Also test a thin 0.20m strip directly adjacent to the exterior wall
  const probeRect = getBalconyWorldRect(room, { ...mockBalcony, depthM: 0.2 });

  for (const other of allRooms) {
    if (other.id === room.id) continue;
    const otherRect = {
      xM: other.xM,
      yM: other.yM,
      widthM: other.widthM,
      heightM: other.heightM,
    };
    if (rectsOverlap(probeRect, otherRect, 0.02)) {
      return {
        valid: false,
        reasonEn: 'Balconies must attach to an exterior wall',
        reasonAr: 'يجب تثبيت الشرفة على جدار خارجي غير مشترك',
      };
    }
    if (rectsOverlap(rect, otherRect, 0.03)) {
      return {
        valid: false,
        reasonEn: 'Balcony footprint overlaps an adjacent room',
        reasonAr: 'مساحة الشرفة تتداخل مع غرفة مجاورة',
      };
    }
  }
  return { valid: true };
}

export function validateOpeningPlacement(params: {
  room: RoomNode;
  wall: WallSide;
  offsetM: number;
  widthM: number;
  openings: WallOpening[];
  excludeId?: string;
}): { valid: boolean; reasonEn?: string; reasonAr?: string } {
  const { room, wall, offsetM, widthM, openings, excludeId } = params;
  const wallLen = getWallLengthM(room, wall);
  if (widthM > wallLen - 0.04) {
    return {
      valid: false,
      reasonEn: `Wall too short (${wallLen.toFixed(2)}m < ${widthM.toFixed(2)}m)`,
      reasonAr: `الجدار أقصر من عرض العنصر (${wallLen.toFixed(2)}م)`,
    };
  }
  const half = widthM / 2;
  if (offsetM - half < 0.01 || offsetM + half > wallLen - 0.01) {
    return {
      valid: false,
      reasonEn: 'Exceeds wall span',
      reasonAr: 'يتجاوز حدود الجدار',
    };
  }

  for (const existing of openings) {
    if (existing.id === excludeId) continue;
    if (existing.roomId !== room.id || existing.wall !== wall) continue;
    const minDist = (existing.widthM + widthM) / 2 - 0.02;
    if (Math.abs(existing.offsetM - offsetM) < minDist) {
      return {
        valid: false,
        reasonEn: 'Overlaps another door or window',
        reasonAr: 'يتداخل مع باب أو نافذة أخرى على الجدار',
      };
    }
  }
  return { valid: true };
}

export function validateBalconyPlacement(params: {
  room: RoomNode;
  wall: WallSide;
  offsetM: number;
  widthM: number;
  depthM: number;
  allRooms: RoomNode[];
  balconies: BalconyNode[];
  excludeId?: string;
}): { valid: boolean; reasonEn?: string; reasonAr?: string } {
  const { room, wall, offsetM, widthM, depthM, allRooms, balconies, excludeId } = params;
  const wallLen = getWallLengthM(room, wall);
  if (widthM > wallLen - 0.04) {
    return {
      valid: false,
      reasonEn: `Exterior wall too short (${wallLen.toFixed(2)}m < ${widthM.toFixed(2)}m)`,
      reasonAr: `الجدار الخارجي أقصر من عرض الشرفة (${wallLen.toFixed(2)}م)`,
    };
  }
  const extCheck = isWallSegmentExterior(room, wall, offsetM, widthM, depthM, allRooms);
  if (!extCheck.valid) return extCheck;

  for (const existing of balconies) {
    if (existing.id === excludeId) continue;
    const existRoom = allRooms.find((r) => r.id === existing.roomId);
    if (!existRoom) continue;
    const rA = getBalconyWorldRect(room, {
      id: '__cand__',
      subtype: 'standard',
      nameEn: '',
      nameAr: '',
      roomId: room.id,
      wall,
      offsetM,
      widthM,
      depthM,
      hasRailing: true,
      railingStyle: 'bars',
      surface: 'ceramic',
    });
    const rB = getBalconyWorldRect(existRoom, existing);
    if (rectsOverlap(rA, rB, 0.02)) {
      return {
        valid: false,
        reasonEn: 'Overlaps an existing balcony or veranda',
        reasonAr: 'يتداخل مع شرفة أو فرندة موجودة',
      };
    }
  }
  return { valid: true };
}

export function snapCursorToNearestWall(params: {
  xM: number;
  yM: number;
  item: Pick<ArchitecturalCatalogItem, 'category' | 'defaultWidthM' | 'defaultDepthM'>;
  rooms: RoomNode[];
  openings: WallOpening[];
  balconies: BalconyNode[];
  snapEnabled: boolean;
  preferredWidthM?: number;
  preferredDepthM?: number;
  excludeId?: string;
  maxSnapDistM?: number;
}): WallSnapResult {
  const {
    xM,
    yM,
    item,
    rooms,
    openings,
    balconies,
    snapEnabled,
    preferredWidthM,
    preferredDepthM,
    excludeId,
    maxSnapDistM = 1.4,
  } = params;

  const widthM = preferredWidthM ?? item.defaultWidthM;
  const depthM = preferredDepthM ?? item.defaultDepthM ?? 1.5;

  let best:
    | {
        room: RoomNode;
        wall: WallSide;
        rawOffsetM: number;
        distM: number;
      }
    | null = null;

  for (const room of rooms) {
    for (const wall of WALL_SIDES) {
      const wallLen = getWallLengthM(room, wall);
      let projM = 0;
      let distM = Infinity;

      if (wall === 'top' || wall === 'bottom') {
        const wallY = wall === 'top' ? room.yM : room.yM + room.heightM;
        const clampedX = Math.max(room.xM, Math.min(room.xM + room.widthM, xM));
        projM = clampedX - room.xM;
        distM = Math.hypot(xM - clampedX, yM - wallY);
      } else {
        const wallX = wall === 'left' ? room.xM : room.xM + room.widthM;
        const clampedY = Math.max(room.yM, Math.min(room.yM + room.heightM, yM));
        projM = clampedY - room.yM;
        distM = Math.hypot(xM - wallX, yM - clampedY);
      }

      // Slight exterior bias for balconies so exterior side of shared corner wins naturally
      if (item.category === 'balcony') {
        const isExt = isWallSegmentExterior(
          room,
          wall,
          clampOffsetToWall(projM, Math.min(widthM, wallLen - 0.1), wallLen),
          Math.min(widthM, wallLen - 0.1),
          depthM,
          rooms
        ).valid;
        if (!isExt) distM += 0.35;
      }

      if (!best || distM < best.distM) {
        best = { room, wall, rawOffsetM: projM, distM };
      }
    }
  }

  if (!best || best.distM > maxSnapDistM) {
    return {
      hasTargetWall: false,
      valid: false,
      reasonEn:
        item.category === 'balcony'
          ? 'Hover near an exterior room wall to attach'
          : 'Hover near any room wall to snap & place',
      reasonAr:
        item.category === 'balcony'
          ? 'حرّك المؤشر قرب جدار خارجي للغرفة للتثبيت'
          : 'حرّك المؤشر قرب أي جدار غرفة للمحاذاة والتثبيت',
      wxM: xM,
      wyM: yM,
      angleDeg: 0,
      widthM,
      depthM,
      distM: best?.distM ?? Infinity,
    };
  }

  const wallLen = getWallLengthM(best.room, best.wall);
  let snappedOffset = best.rawOffsetM;

  // Center-of-wall magnetic detent
  const mid = wallLen / 2;
  if (Math.abs(snappedOffset - mid) < 0.18) {
    snappedOffset = mid;
  } else if (snapEnabled) {
    snappedOffset = Math.round(snappedOffset * 4) / 4; // 0.25m architectural snap
  } else {
    snappedOffset = Math.round(snappedOffset * 20) / 20; // 0.05m fine snap
  }

  const clampedOffset = clampOffsetToWall(snappedOffset, Math.min(widthM, wallLen - 0.06), wallLen);
  const pt = getPointOnWallWorld(best.room, best.wall, clampedOffset);

  const check =
    item.category === 'balcony'
      ? validateBalconyPlacement({
          room: best.room,
          wall: best.wall,
          offsetM: clampedOffset,
          widthM,
          depthM,
          allRooms: rooms,
          balconies,
          excludeId,
        })
      : validateOpeningPlacement({
          room: best.room,
          wall: best.wall,
          offsetM: clampedOffset,
          widthM,
          openings,
          excludeId,
        });

  return {
    hasTargetWall: true,
    valid: check.valid,
    reasonEn: check.reasonEn,
    reasonAr: check.reasonAr,
    roomId: best.room.id,
    wall: best.wall,
    offsetM: clampedOffset,
    wxM: pt.wxM,
    wyM: pt.wyM,
    angleDeg: pt.angleDeg,
    widthM,
    depthM,
    distM: best.distM,
  };
}

export function clampOpeningsAndBalconiesToRooms(
  rooms: RoomNode[],
  openings: WallOpening[],
  balconies: BalconyNode[]
): { openings: WallOpening[]; balconies: BalconyNode[] } {
  const roomMap = new Map(rooms.map((r) => [r.id, r]));

  const nextOpenings = openings
    .filter((o) => roomMap.has(o.roomId))
    .map((o) => {
      const room = roomMap.get(o.roomId)!;
      const wallLen = getWallLengthM(room, o.wall);
      const safeWidth = Number(Math.min(o.widthM, Math.max(0.5, wallLen - 0.1)).toFixed(2));
      return {
        ...o,
        widthM: safeWidth,
        offsetM: clampOffsetToWall(o.offsetM, safeWidth, wallLen),
      };
    });

  const nextBalconies = balconies
    .filter((b) => roomMap.has(b.roomId))
    .map((b) => {
      const room = roomMap.get(b.roomId)!;
      const wallLen = getWallLengthM(room, b.wall);
      const safeWidth = Number(Math.min(b.widthM, Math.max(1.0, wallLen - 0.1)).toFixed(2));
      return {
        ...b,
        widthM: safeWidth,
        offsetM: clampOffsetToWall(b.offsetM, safeWidth, wallLen),
      };
    });

  return { openings: nextOpenings, balconies: nextBalconies };
}

export function computeArchitecturalSummary(
  rooms: RoomNode[],
  openings: WallOpening[],
  balconies: BalconyNode[]
): ArchitecturalSummary {
  const roomsAreaM2 = rooms.reduce((sum, r) => sum + r.widthM * r.heightM, 0);
  const balconiesAreaM2 = balconies.reduce((sum, b) => sum + b.widthM * b.depthM, 0);
  const doors = openings.filter((o) => o.kind === 'door');
  const windows = openings.filter((o) => o.kind === 'window');
  const glazingAreaM2 = windows.reduce((sum, w) => sum + w.widthM * w.heightM, 0);
  const naturalLightRatioPct = roomsAreaM2 > 0 ? Math.round((glazingAreaM2 / roomsAreaM2) * 100) : 0;

  return {
    roomsAreaM2: Number(roomsAreaM2.toFixed(2)),
    balconiesAreaM2: Number(balconiesAreaM2.toFixed(2)),
    doorCount: doors.length,
    windowCount: windows.length,
    balconyCount: balconies.length,
    glazingAreaM2: Number(glazingAreaM2.toFixed(2)),
    naturalLightRatioPct,
  };
}

export function findNonOverlappingRoomOrigin(params: {
  targetXM: number;
  targetYM: number;
  widthM: number;
  heightM: number;
  existingRooms: RoomNode[];
  snapStepM?: number;
  allowOverlap?: boolean;
  clearanceM?: number;
}): { xM: number; yM: number; shifted: boolean } {
  const {
    targetXM,
    targetYM,
    widthM,
    heightM,
    existingRooms,
    snapStepM = 0.5,
    allowOverlap = false,
    clearanceM = 0.5,
  } = params;

  const snapCoord = (v: number) =>
    snapStepM > 0
      ? Number((Math.round(v / snapStepM) * snapStepM).toFixed(2))
      : Number(v.toFixed(2));

  const baseX = snapCoord(targetXM);
  const baseY = snapCoord(targetYM);

  if (allowOverlap || existingRooms.length === 0) {
    return { xM: baseX, yM: baseY, shifted: false };
  }

  const collides = (xM: number, yM: number, gap: number): boolean => {
    const candidate = { xM, yM, widthM, heightM };
    return existingRooms.some((r) =>
      rectsOverlap(
        candidate,
        {
          xM: r.xM - gap,
          yM: r.yM - gap,
          widthM: r.widthM + gap * 2,
          heightM: r.heightM + gap * 2,
        },
        0.03
      )
    );
  };

  if (!collides(baseX, baseY, clearanceM)) {
    return { xM: baseX, yM: baseY, shifted: false };
  }

  const step = Math.max(0.5, snapStepM || 0.5);
  const maxRing = 28;
  for (const gap of [clearanceM, 0.05]) {
    const candidates: { xM: number; yM: number; dist: number }[] = [];
    for (let ring = 1; ring <= maxRing; ring++) {
      for (let dx = -ring; dx <= ring; dx++) {
        for (let dy = -ring; dy <= ring; dy++) {
          if (Math.abs(dx) !== ring && Math.abs(dy) !== ring) continue;
          const cx = snapCoord(baseX + dx * step);
          const cy = snapCoord(baseY + dy * step);
          candidates.push({
            xM: cx,
            yM: cy,
            dist: Math.hypot(cx - baseX, cy - baseY),
          });
        }
      }
      candidates.sort((a, b) => a.dist - b.dist);
      for (const c of candidates) {
        if (!collides(c.xM, c.yM, gap)) {
          return { xM: c.xM, yM: c.yM, shifted: true };
        }
      }
      candidates.length = 0;
    }
  }

  const maxRight = existingRooms.reduce(
    (max, r) => Math.max(max, r.xM + r.widthM),
    baseX
  );
  return {
    xM: snapCoord(maxRight + Math.max(0.5, clearanceM)),
    yM: baseY,
    shifted: true,
  };
}

export function computePresetAppliancePositions(
  count: number
): { xRel: number; yRel: number }[] {
  if (count <= 0) return [];
  if (count === 1) return [{ xRel: 0.5, yRel: 0.64 }];
  if (count === 2) {
    return [
      { xRel: 0.32, yRel: 0.64 },
      { xRel: 0.68, yRel: 0.64 },
    ];
  }
  if (count === 3) {
    return [
      { xRel: 0.23, yRel: 0.64 },
      { xRel: 0.5, yRel: 0.64 },
      { xRel: 0.77, yRel: 0.64 },
    ];
  }
  if (count === 4) {
    return [
      { xRel: 0.31, yRel: 0.5 },
      { xRel: 0.69, yRel: 0.5 },
      { xRel: 0.31, yRel: 0.76 },
      { xRel: 0.69, yRel: 0.76 },
    ];
  }
  if (count === 5) {
    return [
      { xRel: 0.23, yRel: 0.49 },
      { xRel: 0.5, yRel: 0.49 },
      { xRel: 0.77, yRel: 0.49 },
      { xRel: 0.34, yRel: 0.76 },
      { xRel: 0.66, yRel: 0.76 },
    ];
  }

  const cols = 3;
  const rows = Math.ceil(count / cols);
  const points: { xRel: number; yRel: number }[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const xRel = 0.22 + (col / (cols - 1)) * 0.56;
    const yRel =
      rows === 1 ? 0.64 : 0.46 + (row / (rows - 1)) * 0.32;
    points.push({
      xRel: Number(xRel.toFixed(2)),
      yRel: Number(yRel.toFixed(2)),
    });
  }
  return points;
}

export function findNextFreeApplianceSlot(
  existing: PlacedAppliance[]
): { xRel: number; yRel: number } {
  const candidates: { xRel: number; yRel: number }[] = [];
  const xs = [0.25, 0.5, 0.75];
  const ys = [0.48, 0.64, 0.78];
  for (const yRel of ys) {
    for (const xRel of xs) {
      candidates.push({ xRel, yRel });
    }
  }
  if (existing.length === 0) return candidates[0];

  let best = candidates[0];
  let bestMinDist = -1;
  for (const c of candidates) {
    let minDist = Infinity;
    for (const app of existing) {
      const dx = (app.xRel ?? 0.5) - c.xRel;
      const dy = (app.yRel ?? 0.6) - c.yRel;
      minDist = Math.min(minDist, Math.hypot(dx, dy));
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      best = c;
    }
  }
  return best;
}

