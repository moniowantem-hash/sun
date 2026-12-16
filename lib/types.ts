export type Language = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type AppView =
  | 'overview'
  | 'studio'
  | 'optimizer'
  | 'marketplace'
  | 'monitor'
  | 'supplier'
  | 'about';

export type FacilityType = 'residential' | 'commercial';
export type OperatingPeriod = 'day' | 'night' | 'continuous' | 'custom';
export type ComponentCategory = 'panel' | 'inverter' | 'battery' | 'accessory';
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

export type WallSide = 'top' | 'bottom' | 'left' | 'right';
export type ArchitecturalCategory = 'door' | 'window' | 'balcony';
export type DoorSubtype = 'single' | 'double' | 'sliding' | 'entrance' | 'bathroom';
export type WindowSubtype =
  | 'standard'
  | 'sliding'
  | 'panoramic'
  | 'floor-to-ceiling'
  | 'bathroom';
export type BalconySubtype = 'standard' | 'extended' | 'veranda' | 'terrace';
export type DoorStyle = 'flush' | 'paneled' | 'glazed';
export type RailingStyle = 'bars' | 'glass' | 'solid-parapet';
export type BalconySurface = 'ceramic' | 'wood-deck' | 'stone';

export interface ArchitecturalCatalogItem {
  id: string;
  category: ArchitecturalCategory;
  subtype: DoorSubtype | WindowSubtype | BalconySubtype;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  defaultWidthM: number;
  defaultHeightM: number; // Door/window vertical height or balcony outward depthM
  defaultDepthM?: number; // Balcony projection depth
  defaultSillM?: number; // Window sill height
  defaultPanelCount?: 1 | 2 | 3;
  defaultSwingDir?: 'inward' | 'outward';
  defaultSwingAngleDeg?: number;
  defaultRailingStyle?: RailingStyle;
  defaultSurface?: BalconySurface;
  isCovered?: boolean;
  hasColumns?: boolean;
  doubleLeaf?: boolean;
}

export interface WallOpening {
  id: string;
  kind: 'door' | 'window';
  subtype: DoorSubtype | WindowSubtype;
  roomId: string;
  wall: WallSide;
  /** Center offset from wall start (left on top/bottom walls, top on left/right walls) in meters */
  offsetM: number;
  widthM: number;
  heightM: number;
  // Door properties
  swingDir?: 'inward' | 'outward';
  hingeSide?: 'left' | 'right';
  swingAngleDeg?: number;
  doorStyle?: DoorStyle;
  doubleLeaf?: boolean;
  // Window properties
  sillHeightM?: number;
  panelCount?: 1 | 2 | 3;
  frameThicknessMm?: number;
}

export interface BalconyNode {
  id: string;
  subtype: BalconySubtype;
  nameEn: string;
  nameAr: string;
  roomId: string;
  wall: WallSide;
  /** Center offset along parent room's exterior wall in meters */
  offsetM: number;
  /** Span along the exterior wall in meters */
  widthM: number;
  /** Outward projection depth perpendicular to wall in meters */
  depthM: number;
  hasRailing: boolean;
  railingStyle: RailingStyle;
  surface: BalconySurface;
  hasColumns?: boolean;
  isCovered?: boolean;
  orientationDeg?: 0 | 90 | 180 | 270;
}

export type RoomType =
  | 'living'
  | 'master_bedroom'
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'dressing'
  | 'laundry'
  | 'office'
  | 'garage'
  | 'balcony'
  | 'hall'
  | 'shop';

export interface RoomNode {
  id: string;
  nameEn: string;
  nameAr: string;
  roomType: RoomType;
  // 2D CAD floor plan coordinates & dimensions in meters
  xM: number;
  yM: number;
  widthM: number;
  heightM: number;
  doorWall?: 'top' | 'bottom' | 'left' | 'right';
  appliances: PlacedAppliance[];
}

export interface FloorPlanSnapshot {
  rooms: RoomNode[];
  openings: WallOpening[];
  balconies: BalconyNode[];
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
  // Storefront & merchandising extensions
  imageUrl?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  soldCount?: number;
}

export interface SolarStore {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  taglineEn: string;
  taglineAr: string;
  descriptionEn: string;
  descriptionAr: string;
  storyEn: string;
  storyAr: string;
  city: string;
  addressEn: string;
  addressAr: string;
  phone: string;
  email: string;
  hoursEn: string;
  hoursAr: string;
  coverImage: string;
  logoBg: string;
  logoAccent: string;
  logoImage?: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  followerCount: number;
  establishedYear: number;
  isFeatured: boolean;
  isNew: boolean;
  popularityScore: number;
  categories: ComponentCategory[];
  ownerId: string;
  createdAt: string;
}

export interface StoreReview {
  id: string;
  storeId: string;
  authorName: string;
  rating: number;
  commentEn: string;
  commentAr: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface SellerSession {
  authenticated: boolean;
  role: 'customer' | 'seller';
  ownerName: string;
  ownerEmail: string;
  storeId: string | null;
  accountId?: string;
  phone?: string;
  city?: string;
  homeName?: string;
  rememberMe?: boolean;
  expiresAt?: number;
  createdAt?: string;
}

export interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'seller';
  city: string;
  phone?: string;
  homeName?: string;
  storeId: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AccountActivityItem {
  id: string;
  type: 'auth' | 'profile' | 'project' | 'order' | 'maintenance' | 'service';
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  timestamp: string;
}

export interface MaintenanceRecord {
  id: string;
  kind: 'cleaning' | 'inspection' | 'visit';
  titleEn: string;
  titleAr: string;
  date: string;
  status: 'completed' | 'scheduled' | 'pending';
  notes?: string;
  nextScheduledDate?: string;
  technicianName?: string;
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

export type TechnicianSpecialtyCategory =
  | 'pv_installation'
  | 'electrical_engineering'
  | 'system_design'
  | 'hybrid_inverters'
  | 'battery_bms'
  | 'maintenance_troubleshooting'
  | 'off_grid'
  | 'commercial_solar';

export interface TechnicianProject {
  id: string;
  titleEn: string;
  titleAr: string;
  locationEn: string;
  locationAr: string;
  capacityKw: number;
  storageKwh: number;
  year: number;
  imageUrl: string;
  summaryEn: string;
  summaryAr: string;
}

export interface TechnicianReview {
  id: string;
  authorName: string;
  projectTypeEn: string;
  projectTypeAr: string;
  rating: 5 | 4 | 3 | 2 | 1;
  date: string;
  commentEn: string;
  commentAr: string;
  verifiedCustomer: boolean;
}

export interface TechnicianServiceItem {
  id: string;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  turnaroundEn: string;
  turnaroundAr: string;
  requestType: ServiceRequest['type'];
}

export interface TechnicianProfile {
  id: string;
  isSampleDemo: boolean;
  verified: boolean;
  verifiedStatusEn: string;
  verifiedStatusAr: string;
  publicContactConsent: boolean;
  portraitUrl: string;
  nameEn: string;
  nameAr: string;
  titleEn: string;
  titleAr: string;
  countryEn: string;
  countryAr: string;
  city: string;
  cityAr: string;
  serviceCoverageEn: string[];
  serviceCoverageAr: string[];
  specializationEn: string;
  specializationAr: string;
  primarySpecialtyKey: TechnicianSpecialtyCategory;
  specialties: TechnicianSpecialtyCategory[];
  universityEn: string;
  universityAr: string;
  degreeEn: string;
  degreeAr: string;
  fieldOfStudyEn: string;
  fieldOfStudyAr: string;
  certificationsEn: string[];
  certificationsAr: string[];
  technologies: string[];
  yearsExperience: number;
  rating: number;
  completedJobs: number;
  satisfiedCustomers: number;
  reviewCount: number;
  warrantyYears: number;
  responseTimeHours: number;
  joinedAt: string;
  phone: string;
  bioEn: string;
  bioAr: string;
  ratingBreakdown: { stars: 5 | 4 | 3 | 2 | 1; count: number }[];
  services: TechnicianServiceItem[];
  projects: TechnicianProject[];
  reviews: TechnicianReview[];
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
  trashedAt?: string;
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
