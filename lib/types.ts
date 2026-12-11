export type Language = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type AppView =
  | 'overview'
  | 'studio'
  | 'optimizer'
  | 'marketplace'
  | 'monitor'
  | 'supplier';

export type FacilityType = 'residential' | 'commercial';
export type OperatingPeriod = 'day' | 'night' | 'continuous' | 'custom';
export type ComponentCategory = 'panel' | 'inverter' | 'battery';
export type ItemCondition = 'new' | 'used';
export type BatteryChemistry = 'any' | 'lithium' | 'gel';

export type ApplianceCategory =
  | 'cooling'
  | 'kitchen'
  | 'lighting'
  | 'motor'
  | 'heavy';

export interface ApplianceCatalogItem {
  id: string;
  nameEn: string;
  nameAr: string;
  category: ApplianceCategory;
  runWatts: number;
  surgeWatts: number;
  defaultDayHours: number;
  defaultNightHours: number;
  iconName: string;
}

export interface PlacedAppliance {
  instanceId: string;
  catalogId: string;
  nameEn: string;
  nameAr: string;
  runWatts: number;
  surgeWatts: number;
  quantity: number;
  dayHours: number;
  nightHours: number;
  period: OperatingPeriod;
  // 2D CAD relative coordinates inside parent room (0.12 .. 0.88)
  xRel?: number;
  yRel?: number;
}

export interface RoomNode {
  id: string;
  nameEn: string;
  nameAr: string;
  roomType: 'living' | 'kitchen' | 'bedroom' | 'hall' | 'office' | 'shop';
  // 2D CAD floor plan coordinates & dimensions in meters
  xM: number;
  yM: number;
  widthM: number;
  heightM: number;
  doorWall?: 'top' | 'bottom' | 'left' | 'right';
  appliances: PlacedAppliance[];
}

export interface AdvancedSolarParams {
  psh: number; // Peak Sun Hours (default 5.4 in region)
  tiltDeg: number; // Panel tilt angle (default 32)
  azimuthDeg: number; // 180 = South
  ambientTempC: number; // Ambient temp (default 28)
  windSpeedMs: number; // Wind speed (default 2.4)
  safetyFactor: number; // 1.25
  autonomyDays: number; // 1.0 default
  systemVoltage: 12 | 24 | 48;
  batteryDoD: number; // 0.8 for lithium, 0.5 for gel
  batteryEfficiency: number; // 0.92
  systemEfficiency: number; // 0.82
  roofAreaM2: number; // Used to derive max panels ceiling
}

export interface SystemSizingResult {
  eTotalWh: number;
  eDayWh: number;
  eNightWh: number;
  pPeakW: number;
  pSurgePeakW: number;
  requiredPvW: number;
  requiredBatteryAh: number;
  recommendedPanels550W: number;
  recommendedBatteries100Ah: number;
  recommendedInverterW: number;
  maxPanelsByRoof: number;
  hourlyCurve: number[]; // 24 entries in Watts
  perezPOA: number; // W/m2
  cellTempC: number;
  thermalDeratingPct: number;
  inverterEffPct: number;
}

export interface SolarComponent {
  id: string;
  category: ComponentCategory;
  brand: string;
  modelEn: string;
  modelAr: string;
  condition: ItemCondition;
  priceUsd: number;
  promoPercent: number;
  warrantyYears: number;
  supplierId: string;
  supplierNameEn: string;
  supplierNameAr: string;
  city: string;
  stock: number;
  rating: number;
  // Category-specific specs
  powerWatts?: number; // Panel W or Inverter W
  efficiencyPct?: number;
  voltage?: 12 | 24 | 48;
  capacityAh?: number; // Battery Ah
  chemistry?: 'lithium' | 'gel';
  dod?: number;
  efficiencyScore: number; // Used by MCKP objective function Z
}

export interface MckpSolution {
  feasible: boolean;
  panel: SolarComponent | null;
  panelCount: number;
  inverter: SolarComponent | null;
  battery: SolarComponent | null;
  batteryCount: number;
  totalCostUsd: number;
  effectiveCostAfterPromoUsd: number;
  objectiveScoreZ: number;
  loadCoveragePct: number;
  matchedSupplierIds: string[];
  constraintNotesEn: string[];
  constraintNotesAr: string[];
}

export interface RoiInputs {
  monthlyGeneratorUsd: number;
  monthlyGridUsd: number;
  annualTariffGrowthPct: number;
}

export interface RoiResult {
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  paybackYears: number;
  fiveYearNetGainUsd: number;
  yearlyCashflows: { year: number; cumulativeSolarCost: number; cumulativeLegacyCost: number }[];
}

export interface TechnicianProfile {
  id: string;
  nameEn: string;
  nameAr: string;
  city: string;
  specializationEn: string;
  specializationAr: string;
  rating: number;
  completedJobs: number;
  warrantyYears: number;
  responseTimeHours: number;
  phone: string;
}

export interface CartItem {
  componentId: string;
  quantity: number;
}

export interface PurchaseOrder {
  id: string;
  createdAt: string;
  items: {
    componentId: string;
    labelEn: string;
    labelAr: string;
    quantity: number;
    unitPriceUsd: number;
  }[];
  totalUsd: number;
  status: 'processing' | 'matched' | 'dispatched' | 'delivered';
}

export interface ServiceRequest {
  id: string;
  createdAt: string;
  type: 'installation' | 'maintenance' | 'emergency';
  technicianId: string;
  technicianNameEn: string;
  technicianNameAr: string;
  city: string;
  notes: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed';
}

export interface WeatherForecastDay {
  dayLabelEn: string;
  dayLabelAr: string;
  condition: 'clear' | 'partly_cloudy' | 'overcast' | 'storm';
  cloudCoverPct: number;
  tempC: number;
  windMs: number;
  ghiWm2: number;
  dniWm2: number;
  forecastYieldWh: number;
}

export interface MaintenanceTask {
  id: string;
  titleEn: string;
  titleAr: string;
  cadenceEn: string;
  cadenceAr: string;
  completed: boolean;
}

export interface CatalogDocument {
  id: string;
  title: string;
  supplier: string;
  category: string;
  content: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: string[];
  timestamp: string;
}
