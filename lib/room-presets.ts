import {
  ApplianceCatalogItem,
  OperatingPeriod,
  PlacedAppliance,
  RoomNode,
  RoomType,
} from './types';
import { APPLIANCE_CATALOG } from './solar-data';
import { computePresetAppliancePositions } from './architecture-geometry';

export interface SmartPresetApplianceTemplate {
  catalogId: string;
  nameEn: string;
  nameAr: string;
  runWatts: number;
  surgeWatts: number;
  dayHours: number;
  nightHours: number;
  period: OperatingPeriod;
}

export interface SmartRoomPreset {
  id: string;
  roomType: RoomType;
  nameEn: string;
  nameAr: string;
  widthM: number;
  heightM: number;
  iconKey:
    | 'living'
    | 'master_bedroom'
    | 'bedroom'
    | 'kitchen'
    | 'bathroom'
    | 'dressing'
    | 'laundry'
    | 'office'
    | 'garage'
    | 'balcony';
  appliances: SmartPresetApplianceTemplate[];
}

export const SMART_ROOM_PRESETS: SmartRoomPreset[] = [
  {
    id: 'preset-living-room',
    roomType: 'living',
    nameEn: 'Living Room',
    nameAr: 'غرفة المعيشة',
    widthM: 5.5,
    heightM: 4.5,
    iconKey: 'living',
    appliances: [
      {
        catalogId: 'smart-tv',
        nameEn: 'Smart TV',
        nameAr: 'تلفاز ذكي',
        runWatts: 120,
        surgeWatts: 140,
        dayHours: 2,
        nightHours: 4,
        period: 'custom',
      },
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 60,
        surgeWatts: 60,
        dayHours: 1,
        nightHours: 5,
        period: 'night',
      },
      {
        catalogId: 'router',
        nameEn: 'Internet Router',
        nameAr: 'راوتر إنترنت',
        runWatts: 15,
        surgeWatts: 20,
        dayHours: 12,
        nightHours: 12,
        period: 'continuous',
      },
      {
        catalogId: 'ceiling-fan',
        nameEn: 'Ceiling Fan',
        nameAr: 'مروحة سقفية',
        runWatts: 75,
        surgeWatts: 105,
        dayHours: 4,
        nightHours: 3,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-master-bedroom',
    roomType: 'master_bedroom',
    nameEn: 'Master Bedroom',
    nameAr: 'غرفة النوم الرئيسية',
    widthM: 4.5,
    heightM: 4.0,
    iconKey: 'master_bedroom',
    appliances: [
      {
        catalogId: 'ac-1ton',
        nameEn: 'Air Conditioner',
        nameAr: 'مكيف هواء',
        runWatts: 900,
        surgeWatts: 1350,
        dayHours: 3,
        nightHours: 4,
        period: 'custom',
      },
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 40,
        surgeWatts: 40,
        dayHours: 1,
        nightHours: 4,
        period: 'night',
      },
      {
        catalogId: 'ceiling-fan',
        nameEn: 'Ceiling Fan',
        nameAr: 'مروحة سقفية',
        runWatts: 60,
        surgeWatts: 85,
        dayHours: 3,
        nightHours: 4,
        period: 'custom',
      },
      {
        catalogId: 'charging-outlets',
        nameEn: 'Charging Outlets',
        nameAr: 'مقابس شحن الأجهزة',
        runWatts: 30,
        surgeWatts: 35,
        dayHours: 2,
        nightHours: 4,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-guest-bedroom',
    roomType: 'bedroom',
    nameEn: 'Guest Bedroom',
    nameAr: 'غرفة الضيوف',
    widthM: 4.0,
    heightM: 3.5,
    iconKey: 'bedroom',
    appliances: [
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 40,
        surgeWatts: 40,
        dayHours: 0.5,
        nightHours: 3.5,
        period: 'night',
      },
      {
        catalogId: 'ceiling-fan',
        nameEn: 'Ceiling Fan',
        nameAr: 'مروحة سقفية',
        runWatts: 60,
        surgeWatts: 85,
        dayHours: 2,
        nightHours: 4,
        period: 'custom',
      },
      {
        catalogId: 'charging-outlets',
        nameEn: 'Charging Outlets',
        nameAr: 'مقابس شحن الأجهزة',
        runWatts: 30,
        surgeWatts: 35,
        dayHours: 1.5,
        nightHours: 3.5,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-kitchen',
    roomType: 'kitchen',
    nameEn: 'Kitchen',
    nameAr: 'المطبخ',
    widthM: 4.5,
    heightM: 4.0,
    iconKey: 'kitchen',
    appliances: [
      {
        catalogId: 'fridge',
        nameEn: 'Inverter Refrigerator',
        nameAr: 'براد إنفرتر',
        runWatts: 150,
        surgeWatts: 450,
        dayHours: 8,
        nightHours: 6,
        period: 'continuous',
      },
      {
        catalogId: 'washer',
        nameEn: 'Washing Machine',
        nameAr: 'غسالة أوتوماتيك',
        runWatts: 550,
        surgeWatts: 1100,
        dayHours: 1.5,
        nightHours: 0,
        period: 'day',
      },
      {
        catalogId: 'microwave',
        nameEn: 'Microwave',
        nameAr: 'مايكروويف',
        runWatts: 1200,
        surgeWatts: 1300,
        dayHours: 0.5,
        nightHours: 0.5,
        period: 'custom',
      },
      {
        catalogId: 'led-pack',
        nameEn: 'Kitchen Lighting',
        nameAr: 'إنارة المطبخ',
        runWatts: 40,
        surgeWatts: 40,
        dayHours: 1.5,
        nightHours: 4,
        period: 'night',
      },
      {
        catalogId: 'extractor-hood',
        nameEn: 'Extractor Hood',
        nameAr: 'شفاط مطبخ',
        runWatts: 100,
        surgeWatts: 140,
        dayHours: 1,
        nightHours: 1,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-bathroom',
    roomType: 'bathroom',
    nameEn: 'Bathroom',
    nameAr: 'الحمام',
    widthM: 3.0,
    heightM: 2.5,
    iconKey: 'bathroom',
    appliances: [
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 20,
        surgeWatts: 20,
        dayHours: 1,
        nightHours: 3,
        period: 'night',
      },
      {
        catalogId: 'exhaust-fan',
        nameEn: 'Exhaust Fan',
        nameAr: 'مروحة تهوية',
        runWatts: 30,
        surgeWatts: 45,
        dayHours: 1.5,
        nightHours: 1.5,
        period: 'custom',
      },
      {
        catalogId: 'water-heater',
        nameEn: 'Water Heater',
        nameAr: 'سخان مياه',
        runWatts: 1500,
        surgeWatts: 1550,
        dayHours: 1.5,
        nightHours: 0.5,
        period: 'day',
      },
    ],
  },
  {
    id: 'preset-dressing-room',
    roomType: 'dressing',
    nameEn: 'Dressing Room',
    nameAr: 'غرفة الملابس',
    widthM: 3.0,
    heightM: 2.5,
    iconKey: 'dressing',
    appliances: [
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 30,
        surgeWatts: 30,
        dayHours: 1,
        nightHours: 2.5,
        period: 'night',
      },
      {
        catalogId: 'exhaust-fan',
        nameEn: 'Ventilation Fan',
        nameAr: 'مروحة تهوية',
        runWatts: 25,
        surgeWatts: 35,
        dayHours: 1.5,
        nightHours: 1.5,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-laundry-room',
    roomType: 'laundry',
    nameEn: 'Laundry Room',
    nameAr: 'غرفة الغسيل',
    widthM: 3.5,
    heightM: 3.0,
    iconKey: 'laundry',
    appliances: [
      {
        catalogId: 'washer',
        nameEn: 'Washing Machine',
        nameAr: 'غسالة ملابس',
        runWatts: 550,
        surgeWatts: 1100,
        dayHours: 1.5,
        nightHours: 0,
        period: 'day',
      },
      {
        catalogId: 'dryer',
        nameEn: 'Dryer',
        nameAr: 'نشافة ملابس',
        runWatts: 2000,
        surgeWatts: 2400,
        dayHours: 1,
        nightHours: 0,
        period: 'day',
      },
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 30,
        surgeWatts: 30,
        dayHours: 1,
        nightHours: 2,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-office',
    roomType: 'office',
    nameEn: 'Office',
    nameAr: 'المكتب',
    widthM: 4.0,
    heightM: 3.5,
    iconKey: 'office',
    appliances: [
      {
        catalogId: 'desktop-pc',
        nameEn: 'Desktop Computer',
        nameAr: 'حاسوب مكتبي',
        runWatts: 250,
        surgeWatts: 310,
        dayHours: 6,
        nightHours: 2,
        period: 'day',
      },
      {
        catalogId: 'monitor',
        nameEn: 'Monitor',
        nameAr: 'شاشة عرض',
        runWatts: 60,
        surgeWatts: 70,
        dayHours: 6,
        nightHours: 2,
        period: 'day',
      },
      {
        catalogId: 'router',
        nameEn: 'Internet Router',
        nameAr: 'راوتر إنترنت',
        runWatts: 15,
        surgeWatts: 20,
        dayHours: 12,
        nightHours: 12,
        period: 'continuous',
      },
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 40,
        surgeWatts: 40,
        dayHours: 2,
        nightHours: 4,
        period: 'night',
      },
    ],
  },
  {
    id: 'preset-garage',
    roomType: 'garage',
    nameEn: 'Garage',
    nameAr: 'المرآب',
    widthM: 5.5,
    heightM: 3.5,
    iconKey: 'garage',
    appliances: [
      {
        catalogId: 'led-pack',
        nameEn: 'LED Lighting',
        nameAr: 'إنارة LED',
        runWatts: 50,
        surgeWatts: 50,
        dayHours: 1,
        nightHours: 3,
        period: 'night',
      },
      {
        catalogId: 'garage-motor',
        nameEn: 'Garage Door Motor',
        nameAr: 'محرك باب المرآب',
        runWatts: 400,
        surgeWatts: 850,
        dayHours: 0.5,
        nightHours: 0.5,
        period: 'custom',
      },
    ],
  },
  {
    id: 'preset-balcony-terrace',
    roomType: 'balcony',
    nameEn: 'Balcony / Terrace',
    nameAr: 'الشرفة / التراس',
    widthM: 4.5,
    heightM: 2.5,
    iconKey: 'balcony',
    appliances: [
      {
        catalogId: 'led-pack',
        nameEn: 'Outdoor LED Lighting',
        nameAr: 'إنارة خارجية LED',
        runWatts: 30,
        surgeWatts: 30,
        dayHours: 0,
        nightHours: 5,
        period: 'night',
      },
      {
        catalogId: 'water-pump',
        nameEn: 'Small Water Pump',
        nameAr: 'مضخة مياه صغيرة',
        runWatts: 250,
        surgeWatts: 650,
        dayHours: 1,
        nightHours: 0,
        period: 'day',
      },
    ],
  },
];

export const ROOM_TYPE_META: {
  type: RoomType;
  labelEn: string;
  labelAr: string;
}[] = [
  { type: 'living', labelEn: 'Living Room', labelAr: 'غرفة معيشة' },
  { type: 'master_bedroom', labelEn: 'Master Bedroom', labelAr: 'غرفة نوم رئيسية' },
  { type: 'bedroom', labelEn: 'Guest Bedroom', labelAr: 'غرفة ضيوف' },
  { type: 'kitchen', labelEn: 'Kitchen', labelAr: 'مطبخ' },
  { type: 'bathroom', labelEn: 'Bathroom', labelAr: 'حمام' },
  { type: 'dressing', labelEn: 'Dressing Room', labelAr: 'غرفة ملابس' },
  { type: 'laundry', labelEn: 'Laundry Room', labelAr: 'غرفة غسيل' },
  { type: 'office', labelEn: 'Office', labelAr: 'مكتب' },
  { type: 'garage', labelEn: 'Garage', labelAr: 'مرآب' },
  { type: 'balcony', labelEn: 'Balcony / Terrace', labelAr: 'شرفة / تراس' },
  { type: 'hall', labelEn: 'Hallway / Corridor', labelAr: 'ممر' },
  { type: 'shop', labelEn: 'Commercial / Shop', labelAr: 'متجر / مستودع' },
];

export const EXTRA_PRESET_CATALOG_ITEMS: ApplianceCatalogItem[] = [
  {
    id: 'router',
    nameEn: 'Internet Router',
    nameAr: 'راوتر إنترنت',
    category: 'lighting',
    runWatts: 15,
    surgeWatts: 20,
    defaultDayHours: 12,
    defaultNightHours: 12,
    iconName: 'Laptop',
  },
  {
    id: 'ceiling-fan',
    nameEn: 'Ceiling Fan',
    nameAr: 'مروحة سقفية',
    category: 'cooling',
    runWatts: 75,
    surgeWatts: 105,
    defaultDayHours: 4,
    defaultNightHours: 3,
    iconName: 'Wind',
  },
  {
    id: 'exhaust-fan',
    nameEn: 'Exhaust / Ventilation Fan',
    nameAr: 'مروحة شفط وتهوية',
    category: 'cooling',
    runWatts: 30,
    surgeWatts: 45,
    defaultDayHours: 1.5,
    defaultNightHours: 1.5,
    iconName: 'Wind',
  },
  {
    id: 'charging-outlets',
    nameEn: 'Charging Outlets',
    nameAr: 'مقابس شحن الأجهزة',
    category: 'lighting',
    runWatts: 30,
    surgeWatts: 35,
    defaultDayHours: 2,
    defaultNightHours: 4,
    iconName: 'Zap',
  },
  {
    id: 'extractor-hood',
    nameEn: 'Extractor Hood',
    nameAr: 'شفاط مطبخ',
    category: 'kitchen',
    runWatts: 100,
    surgeWatts: 140,
    defaultDayHours: 1,
    defaultNightHours: 1,
    iconName: 'Wind',
  },
  {
    id: 'dryer',
    nameEn: 'Clothes Dryer',
    nameAr: 'نشافة ملابس',
    category: 'heavy',
    runWatts: 2000,
    surgeWatts: 2400,
    defaultDayHours: 1,
    defaultNightHours: 0,
    iconName: 'Flame',
  },
  {
    id: 'desktop-pc',
    nameEn: 'Desktop Computer',
    nameAr: 'حاسوب مكتبي',
    category: 'lighting',
    runWatts: 250,
    surgeWatts: 310,
    defaultDayHours: 6,
    defaultNightHours: 2,
    iconName: 'Laptop',
  },
  {
    id: 'monitor',
    nameEn: 'Monitor',
    nameAr: 'شاشة عرض',
    category: 'lighting',
    runWatts: 60,
    surgeWatts: 70,
    defaultDayHours: 6,
    defaultNightHours: 2,
    iconName: 'Tv',
  },
  {
    id: 'garage-motor',
    nameEn: 'Garage Door Motor',
    nameAr: 'محرك باب المرآب',
    category: 'motor',
    runWatts: 400,
    surgeWatts: 850,
    defaultDayHours: 0.5,
    defaultNightHours: 0.5,
    iconName: 'Zap',
  },
];

export const ALL_CONTEXT_APPLIANCE_OPTIONS: ApplianceCatalogItem[] = [
  ...APPLIANCE_CATALOG,
  ...EXTRA_PRESET_CATALOG_ITEMS,
];

export function buildRoomFromSmartPreset(
  preset: SmartRoomPreset,
  origin: { xM: number; yM: number },
  existingRooms: RoomNode[]
): RoomNode {
  const duplicateCount = existingRooms.filter(
    (r) =>
      r.nameEn === preset.nameEn ||
      r.nameEn.startsWith(`${preset.nameEn} `)
  ).length;
  const suffix = duplicateCount > 0 ? ` ${duplicateCount + 1}` : '';
  const suffixAr = duplicateCount > 0 ? ` ${duplicateCount + 1}` : '';

  const positions = computePresetAppliancePositions(preset.appliances.length);
  const stamp = Date.now().toString(36);

  const appliances: PlacedAppliance[] = preset.appliances.map((tpl, idx) => {
    const pos = positions[idx] ?? { xRel: 0.5, yRel: 0.62 };
    return {
      instanceId: `inst-${stamp}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      catalogId: tpl.catalogId,
      nameEn: tpl.nameEn,
      nameAr: tpl.nameAr,
      runWatts: tpl.runWatts,
      surgeWatts: tpl.surgeWatts,
      quantity: 1,
      dayHours: tpl.dayHours,
      nightHours: tpl.nightHours,
      period: tpl.period,
      xRel: pos.xRel,
      yRel: pos.yRel,
    };
  });

  return {
    id: `room-${stamp}-${Math.random().toString(36).slice(2, 5)}`,
    nameEn: `${preset.nameEn}${suffix}`,
    nameAr: `${preset.nameAr}${suffixAr}`,
    roomType: preset.roomType,
    xM: origin.xM,
    yM: origin.yM,
    widthM: preset.widthM,
    heightM: preset.heightM,
    doorWall: 'bottom',
    appliances,
  };
}
