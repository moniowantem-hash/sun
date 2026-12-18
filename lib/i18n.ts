import { Language } from './types';

export interface Translations {
  brandName: string;
  brandTagline: string;
  nav: {
    overview: string;
    studio: string;
    optimizer: string;
    marketplace: string;
    monitor: string;
    supplier: string;
    about: string;
  };
  global: {
    langToggle: string;
    lightMode: string;
    darkMode: string;
    primaryCta: string;
    askAssistant: string;
    settings: string;
    languageLabel: string;
    themeLabel: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    searchClear: string;
    searchNoResults: string;
    searchCategorySections: string;
    searchCategoryHardware: string;
    searchCategoryStores: string;
    searchCategoryStudio: string;
    backToTopLabel: string;
  };
  overview: {
    heroHeadline: string;
    heroSubhead: string;
    heroCta: string;
    heroSecondary: string;
    flowTitle: string;
    flowSubtitle: string;
    pvNode: string;
    mpptNode: string;
    inverterNode: string;
    batteryNode: string;
    loadNode: string;
    lifecycleTitle: string;
    preSaleTitle: string;
    preSaleDesc: string;
    saleTitle: string;
    saleDesc: string;
    postSaleTitle: string;
    postSaleDesc: string;
  };
  studio: {
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    residential: string;
    commercial: string;
    projectName: string;
    roofArea: string;
    maxPanelsRoof: string;
    addRoom: string;
    roomNamePlaceholder: string;
    appliancePalette: string;
    paletteHint: string;
    searchPlaceholder: string;
    catAll: string;
    catCooling: string;
    catKitchen: string;
    catLighting: string;
    catMotor: string;
    catHeavy: string;
    cadSelectTool: string;
    cadDrawRoom: string;
    cadSnapGrid: string;
    cadDimensions: string;
    cadFitScreen: string;
    cadResetZoom: string;
    cadZenMode: string;
    cadExitZen: string;
    cadPanHint: string;
    cadUndo: string;
    cadRedo: string;
    cadDrawHint: string;
    cadPresetRooms: string;
    cadLayers: string;
    cadOrtho: string;
    cadOsnap: string;
    cadWorkspaceTitle: string;
    cadCorridorPvdb: string;
    hudComponentsChip: string;
    hudSizingChip: string;
    hudMinimize: string;
    hudExpand: string;
    inspectorTitle: string;
    inspectorRoom: string;
    inspectorAppliance: string;
    inspectorEmpty: string;
    roomWidth: string;
    roomLength: string;
    runWattsLabel: string;
    surgeWattsLabel: string;
    dayHours: string;
    nightHours: string;
    qty: string;
    periodDay: string;
    periodNight: string;
    period24h: string;
    periodCustom: string;
    liveMetricsTitle: string;
    dailyEnergy: string;
    peakPower: string;
    surgePower: string;
    panelsNeeded: string;
    roofWarning: string;
    batteryNeeded: string;
    inverterNeeded: string;
    loadCurveTitle: string;
    roomBreakdownTitle: string;
    advancedParams: string;
    hideAdvanced: string;
    exportPdf: string;
    goToOptimizer: string;
    openFullOptimizer: string;
    emptyRoom: string;
    noRooms: string;
    tooltipPsh: string;
    tooltipTilt: string;
    tooltipDoD: string;
    tooltipSafety: string;
    masterPowerOn: string;
    masterPowerOff: string;
    masterPowerAriaLabel: string;
    masterPowerDisconnectedHint: string;
    // Architectural Elements
    libModeAppliances: string;
    libModeArchitectural: string;
    archCatAll: string;
    archCatDoors: string;
    archCatWindows: string;
    archCatBalconies: string;
    archSearchPlaceholder: string;
    archPaletteHint: string;
    archPlacingBanner: string;
    archCancelPlace: string;
    inspectorDoor: string;
    inspectorWindow: string;
    inspectorBalcony: string;
    layerWalls: string;
    layerDoors: string;
    layerWindows: string;
    layerBalconies: string;
    layerDimensions: string;
    layerFeeders: string;
    layerAppliances: string;
    layerGrid: string;
    archBalconiesArea: string;
    archGlazingArea: string;
    archOpeningsLabel: string;
    // Smart Room Context Menu
    ctxAddRoomTitle: string;
    ctxRoomMenuTitle: string;
    ctxApplianceMenuTitle: string;
    ctxAllowOverlap: string;
    ctxPreventOverlap: string;
    ctxEditRoom: string;
    ctxAddAppliance: string;
    ctxDuplicateRoom: string;
    ctxChangeRoomType: string;
    ctxRenameRoom: string;
    ctxDeleteRoom: string;
    ctxEditAppliance: string;
    ctxDuplicateAppliance: string;
    ctxReplaceAppliance: string;
    ctxRemoveAppliance: string;
    ctxSearchAppliances: string;
    ctxApplyRename: string;
    ctxBack: string;
    ctxTouchHint: string;
    ctxPresetLoadSuffix: string;
    ctxPresetDevicesLabel: string;
    ctxLastRoomHint: string;
    ctxWorkspaceControlsTitle: string;
    ctxFitPlan: string;
    ctxTurnProjectOff: string;
    ctxTurnProjectOn: string;
  };
  optimizer: {
    title: string;
    subtitle: string;
    budgetLabel: string;
    maxPanelsLabel: string;
    batteryPrefLabel: string;
    prefAny: string;
    prefLithium: string;
    prefGel: string;
    includeUsedLabel: string;
    runMckp: string;
    feasibleBadge: string;
    infeasibleBadge: string;
    infeasibleHint: string;
    recommendedStack: string;
    totalSystemCost: string;
    efficiencyScore: string;
    coverage: string;
    panelsLabel: string;
    inverterLabel: string;
    batteryLabel: string;
    roiTitle: string;
    roiSubtitle: string;
    genCostLabel: string;
    gridCostLabel: string;
    monthlySavings: string;
    annualSavings: string;
    paybackPeriod: string;
    fiveYearGain: string;
    yearsUnit: string;
    sendToMarketplace: string;
  };
  marketplace: {
    title: string;
    subtitle: string;
    smartMatchBanner: string;
    smartMatchCta: string;
    filterAll: string;
    filterPanels: string;
    filterInverters: string;
    filterBatteries: string;
    filterAccessories: string;
    conditionAll: string;
    conditionNew: string;
    conditionUsed: string;
    promoOnly: string;
    allStoresOption: string;
    addToCart: string;
    cartTitle: string;
    cartEmpty: string;
    placeOrder: string;
    warranty: string;
    inStock: string;
    techTitle: string;
    techSubtitle: string;
    allCities: string;
    requestService: string;
    serviceTypeInstall: string;
    serviceTypeMaint: string;
    serviceTypeEmergency: string;
    serviceNotesPlaceholder: string;
    submitServiceRequest: string;
    orderSuccess: string;
    serviceSuccess: string;
    featuredStoresTitle: string;
    featuredStoresSub: string;
    newStoresTitle: string;
    newStoresSub: string;
    popularStoresTitle: string;
    popularStoresSub: string;
    visitStore: string;
    verifiedSeller: string;
    itemsCountLabel: string;
    followersLabel: string;
    createStorePromptTitle: string;
    createStorePromptSub: string;
    createStorePromptCta: string;
    techniciansPortalCta: string;
    exploreAllStoresCta: string;
    railBestProducts: string;
    railNewArrivals: string;
    railBestPanels: string;
    railRecommendedInverters: string;
    railBatteries: string;
    railSpecialOffers: string;
    soldBy: string;
    viewDetails: string;
    outOfStock: string;
  };
  technicians: {
    sectionTitle: string;
    sectionSubtitle: string;
    exploreAllCta: string;
    demoNote: string;
    verifiedBadge: string;
    experienceSuffix: string;
    universityLabel: string;
    qualificationLabel: string;
    specializationLabel: string;
    certificationsLabel: string;
    technologiesLabel: string;
    projectsLabel: string;
    customersLabel: string;
    reviewsLabel: string;
    ratingLabel: string;
    phoneLabel: string;
    contactCta: string;
    viewProfileCta: string;
    hoverHint: string;
    directoryTitle: string;
    directorySubtitle: string;
    backToMarketplace: string;
    backToDirectory: string;
    searchPlaceholder: string;
    allSpecialties: string;
    allLocations: string;
    sortLabel: string;
    sortHighestRated: string;
    sortMostExperienced: string;
    sortMostProjects: string;
    sortRecentlyJoined: string;
    showingCount: string;
    resetFilters: string;
    noResultsTitle: string;
    noResultsDesc: string;
    specialtyLabels: {
      pv_installation: string;
      electrical_engineering: string;
      system_design: string;
      hybrid_inverters: string;
      battery_bms: string;
      maintenance_troubleshooting: string;
      off_grid: string;
      commercial_solar: string;
    };
    profileBioTitle: string;
    profileEducationTitle: string;
    profileCertificationsTitle: string;
    profileSpecialtiesTitle: string;
    profileProjectsTitle: string;
    profileReviewsTitle: string;
    profileBreakdownTitle: string;
    profileServicesTitle: string;
    profileCoverageTitle: string;
    profileContactTitle: string;
    profileCallNow: string;
    profileBookService: string;
    profileCapacityUnit: string;
    profileStorageUnit: string;
    profileResponseLabel: string;
    profileWarrantyLabel: string;
    verifiedCustomerLabel: string;
    privateContactNote: string;
  };
  storefront: {
    backToMarketplace: string;
    followStore: string;
    followingStore: string;
    verifiedBadgeLabel: string;
    establishedLabel: string;
    aboutStoreTitle: string;
    contactTitle: string;
    hoursLabel: string;
    searchInStore: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortTopRated: string;
    reviewsTitle: string;
    writeReviewTitle: string;
    yourNamePlaceholder: string;
    yourReviewPlaceholder: string;
    submitReview: string;
    loadMoreProducts: string;
    noMatchingProducts: string;
    storeCatalogTitle: string;
    specsTitle: string;
    quantityLabel: string;
    closeModal: string;
    partnerSwitchLabel: string;
  };
  monitor: {
    title: string;
    subtitle: string;
    cityLabel: string;
    scenarioLabel: string;
    scenarioLive: string;
    scenarioCloudy: string;
    scenarioStorm: string;
    alertCriticalTitle: string;
    alertNormalTitle: string;
    expectedYield: string;
    requiredLoad: string;
    batteryReserve: string;
    cloudCover: string;
    forecastChartTitle: string;
    maintenanceTitle: string;
    ordersTitle: string;
    requestsTitle: string;
    noOrders: string;
    noRequests: string;
    trashBinBtnArchive: string;
    trashBinBtnOpen: string;
    trashBinViewArchived: string;
    trashBinTitle: string;
    trashBinSubtitle: string;
    trashBinEmpty: string;
    trashBinRestoreOrder: string;
    trashBinRestoreAll: string;
    trashBinMovedLabel: string;
    trashBinCountSuffix: string;
    cycleSettingsAria: string;
    cyclePillTooltip: string;
    cyclePopoverTitle: string;
    cyclePopoverSubtitle: string;
    cyclePresetsLabel: string;
    cycleCustomDaysLabel: string;
    cycleApplyBtn: string;
    cycleResetNowBtn: string;
    cycleNextResetPrefix: string;
    cycleDayUnit: string;
    cycleHourUnit: string;
  };
  supplier: {
    title: string;
    subtitle: string;
    inventoryTitle: string;
    addProductTitle: string;
    brandLabel: string;
    modelEnLabel: string;
    modelArLabel: string;
    categoryLabel: string;
    conditionLabel: string;
    priceLabel: string;
    promoLabel: string;
    warrantyLabel: string;
    specPowerLabel: string;
    stockLabel: string;
    addProductBtn: string;
    incomingOrders: string;
    serviceQueue: string;
    acceptJob: string;
    markCompleted: string;
    togglePromo: string;
    authGateTitle: string;
    authGateSub: string;
    ownerNameLabel: string;
    ownerEmailLabel: string;
    signInExisting: string;
    launchNewStore: string;
    signOutSeller: string;
    previewStorefront: string;
    storeProfileTitle: string;
    storeNameEnLabel: string;
    storeNameArLabel: string;
    taglineEnLabel: string;
    taglineArLabel: string;
    descriptionEnLabel: string;
    descriptionArLabel: string;
    cityLabel: string;
    phoneLabel: string;
    emailLabel: string;
    hoursEnLabel: string;
    coverPresetLabel: string;
    uploadCoverLabel: string;
    uploadLogoLabel: string;
    saveStoreBtn: string;
    storeSavedNotice: string;
    kpiRevenue: string;
    kpiProducts: string;
    kpiLowStock: string;
    kpiPendingOrders: string;
    kpiRating: string;
    updateStockPrice: string;
    deleteItem: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    sourcesLabel: string;
    welcomeMessage: string;
    quickQ1: string;
    quickQ2: string;
    quickQ3: string;
    minimizeLabel: string;
    closeLabel: string;
    groundedBadge: string;
  };
  dock: {
    barAriaLabel: string;
    favoritesLabel: string;
    cartLabel: string;
    accountLabel: string;
    aiAssistantLabel: string;
    favoritesTitle: string;
    savedProductsTab: string;
    followedStoresTab: string;
    emptyFavoritesProducts: string;
    emptyFollowedStores: string;
    removeFavorite: string;
    unfollowStore: string;
    browseMarketplace: string;
    addToFavorites: string;
    removeFromFavorites: string;
    cartDrawerTitle: string;
    cartItemsLabel: string;
    subtotalLabel: string;
    loadMckpAction: string;
    checkoutAction: string;
    orderConfirmedBanner: string;
    viewOrdersInMonitor: string;
    accountModalTitle: string;
    signInTab: string;
    createAccountTab: string;
    noAccountPrompt: string;
    haveAccountPrompt: string;
    fullNameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    cityLabel: string;
    accountTypeLabel: string;
    customerRoleLabel: string;
    sellerRoleLabel: string;
    partnerStoreLabel: string;
    signInBtn: string;
    createAccountBtn: string;
    partnerQuickSignInBtn: string;
    invalidCredentialsError: string;
    emailAlreadyExistsError: string;
    myAccountTab: string;
    myOrdersTab: string;
    myStoreTab: string;
    signOutBtn: string;
    noOrdersYet: string;
    visitMyStoreBtn: string;
    openSupplierHubBtn: string;
    customerRoleBadge: string;
    sellerRoleBadge: string;
    savedCountLabel: string;
    followedCountLabel: string;
    ordersCountLabel: string;
    // Redesigned Settings Capsule, Auth & My Account Dashboard
    capsuleSignInTitle: string;
    capsuleSignInSub: string;
    capsuleMyAccountSub: string;
    capsuleOnlineStatus: string;
    welcomeBackTitle: string;
    signInSubtitle: string;
    createAccountTitle: string;
    createAccountSubtitle: string;
    confirmPasswordLabel: string;
    passwordMismatchError: string;
    passwordTooShortError: string;
    acceptTermsLabel: string;
    acceptTermsError: string;
    rememberMeLabel: string;
    forgotPasswordLink: string;
    backToSignIn: string;
    recoveryTitle: string;
    recoverySubtitle: string;
    recoveryVerifyCityLabel: string;
    recoveryNewPasswordLabel: string;
    recoverySubmitBtn: string;
    recoverySuccessMsg: string;
    recoveryNotFoundError: string;
    showPasswordLabel: string;
    hidePasswordLabel: string;
    phoneLabel: string;
    homeNameLabel: string;
    welcomeUserPrefix: string;
    editProfileBtn: string;
    saveProfileBtn: string;
    cancelEditBtn: string;
    profileUpdatedMsg: string;
    accountStatusActive: string;
    overviewTabLabel: string;
    maintenanceTabLabel: string;
    profileTabLabel: string;
    solarHomeOverviewTitle: string;
    projectNameField: string;
    systemCapacityField: string;
    installedPanelsField: string;
    batteryCapacityField: string;
    inverterCapacityField: string;
    systemStatusField: string;
    systemStatusLive: string;
    systemStatusStandby: string;
    serviceMaintenanceTitle: string;
    lastCleaningTitle: string;
    noCleaningRecorded: string;
    logCleaningTodayBtn: string;
    nextScheduledLabel: string;
    lastTechVisitTitle: string;
    noTechVisitRecorded: string;
    maintenanceHistoryTitle: string;
    noMaintenanceRecords: string;
    scheduleMaintenanceBtn: string;
    recentActivityTitle: string;
    noRecentActivity: string;
    accountInfoTitle: string;
    savedProjectsLabel: string;
    quickActionsTitle: string;
    qaMyProjects: string;
    qaMaintenanceHistory: string;
    qaContactTech: string;
    qaMarketplaceOrders: string;
    qaEditProfile: string;
    qaAccountSettings: string;
  };
  about: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    snapshotTitle: string;
    snapshotSubtitle: string;
    metricStores: string;
    metricProducts: string;
    metricTechs: string;
    metricDailyLoad: string;
    featuresTitle: string;
    featuresSubtitle: string;
    featMarketplaceIndex: string;
    featMarketplaceTitle: string;
    featMarketplaceDesc: string;
    featMarketplaceMeta: string;
    featMarketplaceCta: string;
    featMonitorIndex: string;
    featMonitorTitle: string;
    featMonitorDesc: string;
    featMonitorMeta: string;
    featMonitorCta: string;
    featStoreIndex: string;
    featStoreTitle: string;
    featStoreDesc: string;
    featStoreMeta: string;
    featStoreCta: string;
    featTechIndex: string;
    featTechTitle: string;
    featTechDesc: string;
    featTechMeta: string;
    featTechCta: string;
    workflowTitle: string;
    workflowSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
  };
  orderConfirmation: {
    eyebrow: string;
    headline: string;
    message: string;
    orderNumberLabel: string;
    productLabel: string;
    quantityLabel: string;
    totalAmountLabel: string;
    purchaseDateLabel: string;
    paymentStatusLabel: string;
    statusConfirmed: string;
    statusDispatched: string;
    statusCompleted: string;
    moreItemsSuffix: string;
    unitSuffix: string;
    unitsSuffix: string;
    viewOrderCta: string;
    continueExploringCta: string;
    closeAriaLabel: string;
  };
}

export const DICTIONARY: Record<Language, Translations> = {
  en: {
    brandName: 'SunCell',
    brandTagline: 'Solar Energy & Supplies',
    nav: {
      overview: 'Overview',
      studio: 'Load Studio',
      optimizer: 'MCKP Optimizer',
      marketplace: 'Marketplace',
      monitor: 'Post-Sale Monitor',
      supplier: 'Supplier Hub',
      about: 'About Us',
    },
    global: {
      langToggle: 'العربية',
      lightMode: 'Light',
      darkMode: 'Dark',
      primaryCta: 'Design My System',
      askAssistant: 'Technical Assistant',
      settings: 'Settings',
      languageLabel: 'Language',
      themeLabel: 'Appearance',
      searchPlaceholder: 'Search rooms, hardware, stores...',
      searchAriaLabel: 'Search SunCell',
      searchClear: 'Clear search',
      searchNoResults: 'No matching sections, hardware, stores, or appliances found.',
      searchCategorySections: 'Sections',
      searchCategoryHardware: 'Solar Hardware',
      searchCategoryStores: 'Verified Stores',
      searchCategoryStudio: 'Studio Rooms & Appliances',
      backToTopLabel: 'Back to Top',
    },
    overview: {
      heroHeadline: 'Smart Solar Engineering.\nFrom Floor Plan to Daily Care.',
      heroSubhead:
        'Design off-grid systems visually, optimize for your exact budget, and protect battery life with real-time weather analytics.',
      heroCta: 'Open Visual Load Studio',
      heroSecondary: 'Optimize by Budget',
      flowTitle: 'Live Stand-Alone Solar Architecture',
      flowSubtitle:
        'Synced in real time to your active house profile: PV array generation, MPPT tracking, hybrid inversion, and battery autonomy.',
      pvNode: 'PV Solar Array',
      mpptNode: 'MPPT Controller (98%)',
      inverterNode: 'Pure Sine Hybrid Inverter',
      batteryNode: 'Battery Bank Storage',
      loadNode: 'Household AC Loads',
      lifecycleTitle: 'Complete Solar Lifecycle Management',
      preSaleTitle: '01. Pre-Sale Visual Studio',
      preSaleDesc:
        'Replace guesswork with an interactive room-by-room floor plan. Every appliance updates panel counts, battery Ah, and 24h load curves instantly.',
      saleTitle: '02. MCKP Optimization & Matching',
      saleDesc:
        'Solve the Multi-Choice Knapsack Problem across new and certified used parts, calculate ROI payback, and match verified local installers.',
      postSaleTitle: '03. Post-Sale Weather & RAG Care',
      postSaleDesc:
        'Anticipate cloud cover via weather forecasting to rationalize heavy loads before batteries deplete, backed by catalog-grounded AI support.',
    },
    studio: {
      title: 'Visual Load & Room Studio',
      subtitle:
        'Draft your facility layout on the 2D CAD grid, drag appliances into rooms, and inspect real-time solar sizing.',
      step1: '1. Facility & Roof Profile',
      step2: '2. 2D CAD & Schematic Floor Plan',
      step3: '3. Real-Time Sizing & Load Telemetry',
      residential: 'Residential Home',
      commercial: 'Commercial Shop',
      projectName: 'Project Name',
      roofArea: 'Available Roof Area (m²)',
      maxPanelsRoof: 'Roof Ceiling',
      addRoom: 'Add Room',
      roomNamePlaceholder: 'e.g., Guest Room',
      appliancePalette: 'Component & Appliance Library',
      paletteHint: 'Drag onto any room on the floor plan or click to place',
      searchPlaceholder: 'Search appliances (AC, fridge, pump...)',
      catAll: 'All',
      catCooling: 'Cooling & HVAC',
      catKitchen: 'Kitchen & Cold',
      catLighting: 'Lighting & Tech',
      catMotor: 'Motors & Pumps',
      catHeavy: 'Heavy Appliances',
      cadSelectTool: 'Select / Move',
      cadDrawRoom: 'Draw Room',
      cadSnapGrid: 'Snap 0.5m',
      cadDimensions: 'Dimensions',
      cadFitScreen: 'Fit Plan',
      cadResetZoom: '100%',
      cadZenMode: 'Focus',
      cadExitZen: 'Exit Focus (Tab)',
      cadPanHint: 'Space+Drag or Scroll to Zoom',
      cadUndo: 'Undo',
      cadRedo: 'Redo',
      cadDrawHint: 'Click and drag on the CAD grid to draw a new room.',
      cadPresetRooms: 'Preset Room',
      cadLayers: 'Layers',
      cadOrtho: 'ORTHO',
      cadOsnap: 'OSNAP',
      cadWorkspaceTitle: 'AutoCAD Solar Workspace v2.6',
      cadCorridorPvdb: 'Corridor / PVDB',
      hudComponentsChip: 'Components',
      hudSizingChip: 'Sizing HUD',
      hudMinimize: 'Minimize panel',
      hudExpand: 'Expand panel',
      inspectorTitle: 'Property & Load Inspector',
      inspectorRoom: 'Selected Room',
      inspectorAppliance: 'Selected Appliance',
      inspectorEmpty: 'Click any room or placed appliance on the floor plan to inspect and edit its engineering properties.',
      roomWidth: 'Width (m)',
      roomLength: 'Length (m)',
      runWattsLabel: 'Running (W)',
      surgeWattsLabel: 'Surge (W)',
      dayHours: 'Day hrs',
      nightHours: 'Night hrs',
      qty: 'Qty',
      periodDay: 'Daytime',
      periodNight: 'Evening',
      period24h: '24 Hours',
      periodCustom: 'Custom',
      liveMetricsTitle: 'Real-Time Sizing Engine',
      dailyEnergy: 'Daily Energy Need',
      peakPower: 'Continuous Peak',
      surgePower: 'Inrush Surge Peak',
      panelsNeeded: '550W Panels Needed',
      roofWarning: 'Exceeds roof area limit! Increase roof area or trim loads.',
      batteryNeeded: 'Battery Bank Capacity',
      inverterNeeded: 'Min Inverter Rating',
      loadCurveTitle: '24-Hour Load Profile (Watts)',
      roomBreakdownTitle: 'Room-by-Room Load Breakdown',
      advancedParams: 'Advanced Engineering Parameters (Perez & Sizing)',
      hideAdvanced: 'Hide Advanced Parameters',
      exportPdf: 'Export Engineering PDF',
      goToOptimizer: 'Optimize Within Budget',
      openFullOptimizer: 'Open Full MCKP & ROI Workspace',
      emptyRoom: 'No appliances in this room yet. Drag or click an appliance from the library.',
      noRooms: 'Use Draw Room or Add Preset Room to begin.',
      tooltipPsh: 'Peak Sun Hours (PSH): Equivalent hours of 1,000 W/m² irradiance per day (5.2–5.5 h/day regionally).',
      tooltipTilt: 'Panel Tilt & Azimuth: Used by the Perez irradiance model to estimate Plane-of-Array energy.',
      tooltipDoD: 'Depth of Discharge (DoD): Safe usable battery capacity (80%–90% for Lithium, 50% for Gel).',
      tooltipSafety: 'Safety Factor (SF): Sizing margin accounting for wiring losses, dust, and seasonal variation.',
      masterPowerOn: 'HOUSE POWER ON',
      masterPowerOff: 'HOUSE POWER OFF',
      masterPowerAriaLabel: 'Master Home Power Switch',
      masterPowerDisconnectedHint: 'Master power is OFF · Saved floor plan & ratings preserved',
      libModeAppliances: 'Appliances',
      libModeArchitectural: 'Architectural',
      archCatAll: 'All',
      archCatDoors: 'Doors',
      archCatWindows: 'Windows',
      archCatBalconies: 'Balconies & Verandas',
      archSearchPlaceholder: 'Search doors, windows, balconies...',
      archPaletteHint: 'Click or drag onto a room wall on the CAD floor plan',
      archPlacingBanner: 'Placement Mode: Hover a wall & click to attach',
      archCancelPlace: 'Cancel (Esc)',
      inspectorDoor: 'Selected Door',
      inspectorWindow: 'Selected Window',
      inspectorBalcony: 'Selected Balcony / Veranda',
      layerWalls: 'Architectural Walls',
      layerDoors: 'Doors',
      layerWindows: 'Windows',
      layerBalconies: 'Balconies & Verandas',
      layerDimensions: 'Dimensions',
      layerFeeders: 'PVDB Feeders',
      layerAppliances: 'Electrical Components',
      layerGrid: 'Coordinate Matrix',
      archBalconiesArea: 'Balcony / Veranda Area',
      archGlazingArea: 'Daylight Glazing',
      archOpeningsLabel: 'Doors & Windows',
      ctxAddRoomTitle: 'Add Room & Presets',
      ctxRoomMenuTitle: 'Room Actions',
      ctxApplianceMenuTitle: 'Appliance Actions',
      ctxAllowOverlap: 'Allow overlap',
      ctxPreventOverlap: 'Auto-space rooms',
      ctxEditRoom: 'Edit Room',
      ctxAddAppliance: 'Add Appliance',
      ctxDuplicateRoom: 'Duplicate Room',
      ctxChangeRoomType: 'Change Room Type',
      ctxRenameRoom: 'Rename Room',
      ctxDeleteRoom: 'Delete Room',
      ctxEditAppliance: 'Edit Appliance',
      ctxDuplicateAppliance: 'Duplicate Appliance',
      ctxReplaceAppliance: 'Replace Appliance',
      ctxRemoveAppliance: 'Remove Appliance',
      ctxSearchAppliances: 'Filter appliances...',
      ctxApplyRename: 'Save',
      ctxBack: 'Back',
      ctxTouchHint: 'Right-click or hold grid to add room',
      ctxPresetLoadSuffix: 'W load',
      ctxPresetDevicesLabel: 'devices',
      ctxLastRoomHint: 'Keep at least 1 room in floor plan',
      ctxWorkspaceControlsTitle: 'Canvas & Project',
      ctxFitPlan: 'Fit Plan',
      ctxTurnProjectOff: 'Turn Project Off',
      ctxTurnProjectOn: 'Turn Project On',
    },
    optimizer: {
      title: 'MCKP Budget Optimizer & ROI Calculator',
      subtitle:
        'Set your financial ceiling and roof constraints. Our Multi-Choice Knapsack solver finds the highest-efficiency compatible hardware stack.',
      budgetLabel: 'Available Financial Budget ($)',
      maxPanelsLabel: 'Max Panels Allowed on Roof',
      batteryPrefLabel: 'Battery Chemistry',
      prefAny: 'Any Chemistry',
      prefLithium: 'Lithium (LiFePO4)',
      prefGel: 'Gel Deep-Cycle',
      includeUsedLabel: 'Include certified used parts to stretch budget',
      runMckp: 'Run MCKP Optimization',
      feasibleBadge: 'Optimal Budget Match Found',
      infeasibleBadge: 'Budget Below Minimum Load Threshold',
      infeasibleHint:
        'No compatible hardware combination fits this budget. Try raising your budget, enabling certified used parts, or trimming heavy night appliances in the Load Studio.',
      recommendedStack: 'Optimal Component Combination',
      totalSystemCost: 'Optimized Bundle Price',
      efficiencyScore: 'MCKP Efficiency Score (Z)',
      coverage: 'Daily Load Coverage',
      panelsLabel: 'Solar Panels',
      inverterLabel: 'Hybrid Inverter',
      batteryLabel: 'Battery Bank',
      roiTitle: 'Financial Savings & Payback (ROI)',
      roiSubtitle: 'Compare your solar investment against monthly generator amp subscriptions and utility bills.',
      genCostLabel: 'Monthly Generator Subscription ($)',
      gridCostLabel: 'Monthly Grid Electricity Bill ($)',
      monthlySavings: 'Monthly Savings',
      annualSavings: 'Annual Savings',
      paybackPeriod: 'Capital Payback Period',
      fiveYearGain: '5-Year Net Gain',
      yearsUnit: 'yrs',
      sendToMarketplace: 'Match Stores in Marketplace',
    },
    marketplace: {
      title: 'Solar Marketplace & Certified Technicians',
      subtitle:
        'Discover independent verified solar stores, browse horizontal hardware collections, claim promotional deals, and book vetted installation technicians.',
      smartMatchBanner: 'Smart Order Match Ready from MCKP',
      smartMatchCta: 'Add Optimal Bundle to Cart',
      filterAll: 'All Hardware',
      filterPanels: 'Solar Panels',
      filterInverters: 'Inverters',
      filterBatteries: 'Batteries',
      filterAccessories: 'Accessories',
      conditionAll: 'New & Used',
      conditionNew: 'New Only',
      conditionUsed: 'Certified Used',
      promoOnly: 'Promotional Deals',
      allStoresOption: 'All Stores',
      addToCart: 'Add to Order',
      cartTitle: 'Purchase Order Cart',
      cartEmpty: 'Your order cart is empty. Add components or load your MCKP matched bundle.',
      placeOrder: 'Confirm Purchase Order',
      warranty: 'yr warranty',
      inStock: 'in stock',
      techTitle: 'Certified Installation & Maintenance Technicians',
      techSubtitle: 'Select a regional specialist to install your designed system or handle periodic/emergency service.',
      allCities: 'All Regions',
      requestService: 'Book Technician',
      serviceTypeInstall: 'Full System Installation',
      serviceTypeMaint: 'Preventive Maintenance',
      serviceTypeEmergency: 'Emergency Fault Repair',
      serviceNotesPlaceholder: 'Describe your roof access, inverter code, or preferred schedule...',
      submitServiceRequest: 'Send Service Request',
      orderSuccess: 'Purchase order recorded! Track it anytime in Post-Sale Monitor.',
      serviceSuccess: 'Service request sent to technician! Track status in Post-Sale Monitor.',
      featuredStoresTitle: 'Featured Solar Stores',
      featuredStoresSub: 'Flagship regional solar showrooms & engineering hubs vetted for authentic warranties.',
      newStoresTitle: 'New Solar Stores',
      newStoresSub: 'Recently onboarded clean-energy suppliers & coastal mounting studios.',
      popularStoresTitle: 'Popular Stores',
      popularStoresSub: 'Highest-rated stores ranked by customer reviews and hardware fulfillment.',
      visitStore: 'Visit Store',
      verifiedSeller: 'Verified Seller',
      itemsCountLabel: 'items',
      followersLabel: 'followers',
      createStorePromptTitle: 'Run a Solar Hardware Store or Engineering Hub?',
      createStorePromptSub: 'Launch your independent storefront with cover branding, product rails, and live MCKP order matching.',
      createStorePromptCta: 'Create Your Store',
      techniciansPortalCta: 'Technicians Portal',
      exploreAllStoresCta: 'Explore Stores & Marketplace',
      railBestProducts: 'Best Products from Solar Stores',
      railNewArrivals: 'New Arrivals',
      railBestPanels: 'Best-Selling Solar Panels',
      railRecommendedInverters: 'Recommended Inverters',
      railBatteries: 'Solar Batteries',
      railSpecialOffers: 'Special Offers',
      soldBy: 'Sold by',
      viewDetails: 'Specs',
      outOfStock: 'Out of stock',
    },
    technicians: {
      sectionTitle: 'Verified Solar Technicians',
      sectionSubtitle:
        'Discover certified solar engineers, electrical specialists, and professional installation technicians.',
      exploreAllCta: 'Explore All Technicians',
      demoNote:
        'Sample engineering profiles shown for demonstration until live technician verification records are connected.',
      verifiedBadge: 'Verified Technician',
      experienceSuffix: 'yrs experience',
      universityLabel: 'University / Institute',
      qualificationLabel: 'Degree & Field',
      specializationLabel: 'Main Specialization',
      certificationsLabel: 'Technical Qualifications',
      technologiesLabel: 'Solar Technologies',
      projectsLabel: 'Completed Projects',
      customersLabel: 'Satisfied Customers',
      reviewsLabel: 'Verified Reviews',
      ratingLabel: 'Average Rating',
      phoneLabel: 'Professional Phone',
      contactCta: 'Contact Technician',
      viewProfileCta: 'View Full Profile',
      hoverHint: 'Hover to preview full credentials',
      directoryTitle: 'Find the Right Solar Expert',
      directorySubtitle:
        'Discover verified solar engineers and professional installation specialists.',
      backToMarketplace: 'Back to Marketplace',
      backToDirectory: 'Back to Directory',
      searchPlaceholder: 'Search by name, city, country, specialization, or university...',
      allSpecialties: 'All Specializations',
      allLocations: 'All Locations',
      sortLabel: 'Sort by',
      sortHighestRated: 'Highest Rated',
      sortMostExperienced: 'Most Experienced',
      sortMostProjects: 'Most Completed Projects',
      sortRecentlyJoined: 'Recently Joined',
      showingCount: 'profiles available',
      resetFilters: 'Reset Filters',
      noResultsTitle: 'No matching technicians found',
      noResultsDesc: 'Try adjusting your search keywords or clearing one of the specialization filters.',
      specialtyLabels: {
        pv_installation: 'Solar PV Installation',
        electrical_engineering: 'Electrical Engineering',
        system_design: 'Solar System Design',
        hybrid_inverters: 'Hybrid Inverter Specialists',
        battery_bms: 'Battery Storage & BMS',
        maintenance_troubleshooting: 'Maintenance & Troubleshooting',
        off_grid: 'Off-Grid Solar Systems',
        commercial_solar: 'Commercial Solar Projects',
      },
      profileBioTitle: 'Professional Biography',
      profileEducationTitle: 'Education & Academic Background',
      profileCertificationsTitle: 'Technical Qualifications & Certifications',
      profileSpecialtiesTitle: 'Core Engineering Specializations',
      profileProjectsTitle: 'Previous Solar Installation Projects',
      profileReviewsTitle: 'Customer Reviews & Ratings',
      profileBreakdownTitle: 'Rating Breakdown',
      profileServicesTitle: 'Available Engineering Services',
      profileCoverageTitle: 'Location & Service Coverage',
      profileContactTitle: 'Direct Contact & Booking',
      profileCallNow: 'Call Professional Line',
      profileBookService: 'Request Installation / Consultation',
      profileCapacityUnit: 'kWp PV',
      profileStorageUnit: 'kWh Storage',
      profileResponseLabel: 'Avg. Response',
      profileWarrantyLabel: 'Workmanship Warranty',
      verifiedCustomerLabel: 'Verified Customer',
      privateContactNote: 'Contact shown only by technician public directory consent.',
    },
    storefront: {
      backToMarketplace: 'Back to Marketplace',
      followStore: 'Follow Store',
      followingStore: 'Following',
      verifiedBadgeLabel: 'Verified Solar Store',
      establishedLabel: 'Est.',
      aboutStoreTitle: 'About This Showroom',
      contactTitle: 'Contact & Dispatch',
      hoursLabel: 'Hours',
      searchInStore: 'Search models, brands, wattages...',
      sortFeatured: 'Sort: Featured',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortTopRated: 'Highest Rated',
      reviewsTitle: 'Verified Customer Reviews',
      writeReviewTitle: 'Leave a Store Review',
      yourNamePlaceholder: 'Your name (e.g., Eng. Kareem)',
      yourReviewPlaceholder: 'Share your experience with this store’s hardware, delivery, or warranty support...',
      submitReview: 'Post Review',
      loadMoreProducts: 'Load More Products',
      noMatchingProducts: 'No products match your search or category filter in this store.',
      storeCatalogTitle: 'Store Hardware Catalog',
      specsTitle: 'Technical Specifications',
      quantityLabel: 'Quantity',
      closeModal: 'Close',
      partnerSwitchLabel: 'Switch Storefront',
    },
    monitor: {
      title: 'Post-Sale Weather Monitor & Care Dashboard',
      subtitle:
        'Proactive generation forecasting using cloud-cover equations, battery preservation alerts, preventive checklists, and live order tracking.',
      cityLabel: 'Facility Location',
      scenarioLabel: 'Weather Feed Mode',
      scenarioLive: 'Clear / Normal Forecast',
      scenarioCloudy: 'High Cloud Cover',
      scenarioStorm: 'Dust Storm / Heavy Overcast',
      alertCriticalTitle: 'Proactive Consumption Rationalization Alert',
      alertNormalTitle: 'Solar Yield Healthy — Normal Operation',
      expectedYield: 'Forecast Yield Today',
      requiredLoad: 'Configured Daily Load',
      batteryReserve: 'Projected Night Reserve',
      cloudCover: 'Cloud Cover',
      forecastChartTitle: '5-Day Solar Generation vs. Daily Consumption (kWh)',
      maintenanceTitle: 'Preventive Maintenance Schedule',
      ordersTitle: 'My Purchase Orders',
      requestsTitle: 'Installation & Maintenance Requests',
      noOrders: 'No purchase orders placed yet.',
      noRequests: 'No technician service requests submitted yet.',
      trashBinBtnArchive: 'Move orders to Trash Bin',
      trashBinBtnOpen: 'Open Trash Bin',
      trashBinViewArchived: 'Trash',
      trashBinTitle: 'Archived Purchase Orders',
      trashBinSubtitle: 'Previously moved purchase orders remain safely preserved here and can be restored anytime.',
      trashBinEmpty: 'Your Trash Bin is empty. Orders moved from My Purchase Orders will appear here safely.',
      trashBinRestoreOrder: 'Restore',
      trashBinRestoreAll: 'Restore All',
      trashBinMovedLabel: 'Moved',
      trashBinCountSuffix: 'archived',
      cycleSettingsAria: 'Configure maintenance reset cycle',
      cyclePillTooltip: 'Automatic checklist reset countdown',
      cyclePopoverTitle: 'Maintenance Reset Cycle',
      cyclePopoverSubtitle: 'Automatically unchecks tasks when the timer completes.',
      cyclePresetsLabel: 'Presets',
      cycleCustomDaysLabel: 'Custom Days',
      cycleApplyBtn: 'Apply',
      cycleResetNowBtn: 'Reset checklist now',
      cycleNextResetPrefix: 'Next auto-reset in',
      cycleDayUnit: 'd',
      cycleHourUnit: 'h',
    },
    supplier: {
      title: 'Storefront Studio & Supplier Hub',
      subtitle:
        'Create or customize your independent solar storefront, manage inventory pricing & stock, and fulfill smart-matched orders.',
      inventoryTitle: 'Store Product Catalog & Stock',
      addProductTitle: 'Add Product to Store',
      brandLabel: 'Brand',
      modelEnLabel: 'Model Name (EN)',
      modelArLabel: 'Model Name (AR)',
      categoryLabel: 'Category',
      conditionLabel: 'Condition',
      priceLabel: 'Price ($)',
      promoLabel: 'Promo Discount (%)',
      warrantyLabel: 'Warranty (Years)',
      specPowerLabel: 'Rating (W or Ah)',
      stockLabel: 'Stock Qty',
      addProductBtn: 'Publish to Storefront',
      incomingOrders: 'Smart-Matched Purchase Orders',
      serviceQueue: 'Field Technician Dispatch Queue',
      acceptJob: 'Accept Request',
      markCompleted: 'Mark Completed',
      togglePromo: 'Toggle 10% Promo',
      authGateTitle: 'Seller Account & Storefront Access',
      authGateSub:
        'Store management tools are restricted to authenticated solar store partners. Sign in to manage an existing showroom or create a new solar storefront.',
      ownerNameLabel: 'Partner / Manager Name',
      ownerEmailLabel: 'Business Email',
      signInExisting: 'Sign In to Partner Store',
      launchNewStore: 'Create a New Store',
      signOutSeller: 'Sign Out (Customer View)',
      previewStorefront: 'Visit Live Storefront',
      storeProfileTitle: 'Store Branding & Identity',
      storeNameEnLabel: 'Store Name (EN)',
      storeNameArLabel: 'Store Name (AR)',
      taglineEnLabel: 'Tagline (EN)',
      taglineArLabel: 'Tagline (AR)',
      descriptionEnLabel: 'Business Description (EN)',
      descriptionArLabel: 'Business Description (AR)',
      cityLabel: 'City / Governorate',
      phoneLabel: 'Phone',
      emailLabel: 'Contact Email',
      hoursEnLabel: 'Working Hours',
      coverPresetLabel: 'Showroom Cover Preset',
      uploadCoverLabel: 'Upload Cover Banner',
      uploadLogoLabel: 'Upload Store Logo',
      saveStoreBtn: 'Save Storefront Profile',
      storeSavedNotice: 'Storefront profile updated & published to Marketplace!',
      kpiRevenue: 'Matched Revenue',
      kpiProducts: 'Active Products',
      kpiLowStock: 'Low Stock Alerts',
      kpiPendingOrders: 'Pending Dispatch',
      kpiRating: 'Store Rating',
      updateStockPrice: 'Edit',
      deleteItem: 'Remove',
    },
    assistant: {
      title: 'SunCell RAG Technical Assistant',
      subtitle: 'Grounded in manufacturer datasheets & maintenance manuals',
      placeholder: 'Ask about inverter fault codes, MPPT wiring, LiFePO4 vs Gel DoD...',
      send: 'Send',
      sourcesLabel: 'Retrieved Catalog Sources:',
      welcomeMessage:
        'Hello! I am the SunCell technical assistant. Ask me about panel sizing, inverter error codes, battery Depth of Discharge, or preventive care—every numerical answer is grounded in our verified catalogs.',
      quickQ1: 'What is the safe Depth of Discharge for Gel vs Lithium batteries?',
      quickQ2: 'How do I fix Growatt SPF 5000ES Fault Code 04 / Low Battery?',
      quickQ3: 'How many 550W panels can fit on my current roof and MPPT?',
      minimizeLabel: 'Minimize to dock',
      closeLabel: 'Close assistant',
      groundedBadge: 'Catalog RAG Active',
    },
    dock: {
      barAriaLabel: 'Quick actions navigation dock',
      favoritesLabel: 'Favorites',
      cartLabel: 'Shopping Cart',
      accountLabel: 'Account',
      aiAssistantLabel: 'AI Assistant',
      favoritesTitle: 'Saved Favorites',
      savedProductsTab: 'Saved Products',
      followedStoresTab: 'Followed Stores',
      emptyFavoritesProducts: 'No saved solar components yet. Tap the heart icon on any panel, inverter, or battery to save it here.',
      emptyFollowedStores: 'You are not following any solar storefronts yet. Visit a store to follow its updates.',
      removeFavorite: 'Remove',
      unfollowStore: 'Unfollow',
      browseMarketplace: 'Browse Marketplace',
      addToFavorites: 'Save to favorites',
      removeFromFavorites: 'Remove from favorites',
      cartDrawerTitle: 'Shopping Cart',
      cartItemsLabel: 'items',
      subtotalLabel: 'Total',
      loadMckpAction: 'Load MCKP Optimal Bundle',
      checkoutAction: 'Confirm Purchase Order',
      orderConfirmedBanner: 'Order confirmed! Your purchase order is saved and ready to track.',
      viewOrdersInMonitor: 'Track in Post-Sale Monitor',
      accountModalTitle: 'SunCell Account',
      signInTab: 'Sign In',
      createAccountTab: 'Create Account',
      noAccountPrompt: "Don't have an account? Create a new account",
      haveAccountPrompt: 'Already have an account? Sign in',
      fullNameLabel: 'Full Name',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      cityLabel: 'City / Governorate',
      accountTypeLabel: 'Account Role',
      customerRoleLabel: 'Solar Customer / Homeowner',
      sellerRoleLabel: 'Store Partner / Supplier',
      partnerStoreLabel: 'Select Partner Storefront',
      signInBtn: 'Sign In',
      createAccountBtn: 'Create Account',
      partnerQuickSignInBtn: 'Sign In to Selected Store',
      invalidCredentialsError: 'Invalid email or password. Please check your credentials or create an account.',
      emailAlreadyExistsError: 'An account with this email already exists. Please sign in instead.',
      myAccountTab: 'My Account',
      myOrdersTab: 'My Orders',
      myStoreTab: 'My Store',
      signOutBtn: 'Sign Out',
      noOrdersYet: 'No purchase orders placed yet. Add hardware to your cart to place your first order.',
      visitMyStoreBtn: 'View Live Storefront',
      openSupplierHubBtn: 'Open Supplier Management Hub',
      customerRoleBadge: 'Customer Account',
      sellerRoleBadge: 'Verified Store Partner',
      savedCountLabel: 'Saved Items',
      followedCountLabel: 'Followed Stores',
      ordersCountLabel: 'Orders',
      capsuleSignInTitle: 'Sign In / Create Account',
      capsuleSignInSub: 'Manage your solar home & orders',
      capsuleMyAccountSub: 'My Account',
      capsuleOnlineStatus: 'Active session',
      welcomeBackTitle: 'Welcome Back',
      signInSubtitle: 'Sign in to manage your solar home and services.',
      createAccountTitle: 'Create Your SunCell Account',
      createAccountSubtitle: 'Configure your solar villa, track orders, and schedule certified care.',
      confirmPasswordLabel: 'Confirm Password',
      passwordMismatchError: 'Passwords do not match. Please verify both fields.',
      passwordTooShortError: 'Password must be at least 6 characters long.',
      acceptTermsLabel: 'I agree to SunCell Terms of Service and Privacy Policy.',
      acceptTermsError: 'Please accept the Terms and Conditions to create your account.',
      rememberMeLabel: 'Remember me on this device',
      forgotPasswordLink: 'Forgot password?',
      backToSignIn: 'Back to Sign In',
      recoveryTitle: 'Recover Account Access',
      recoverySubtitle: 'Verify your registered email and city to set a new password.',
      recoveryVerifyCityLabel: 'Registered City / Governorate',
      recoveryNewPasswordLabel: 'New Password',
      recoverySubmitBtn: 'Update Password',
      recoverySuccessMsg: 'Password updated securely. You can now sign in with your new password.',
      recoveryNotFoundError: 'No matching account found for that email and city combination.',
      showPasswordLabel: 'Show password',
      hidePasswordLabel: 'Hide password',
      phoneLabel: 'Phone Number',
      homeNameLabel: 'Solar Home / Project Name',
      welcomeUserPrefix: 'Welcome back,',
      editProfileBtn: 'Edit Profile',
      saveProfileBtn: 'Save Changes',
      cancelEditBtn: 'Cancel',
      profileUpdatedMsg: 'Profile details updated successfully.',
      accountStatusActive: 'Authenticated',
      overviewTabLabel: 'Overview',
      maintenanceTabLabel: 'Maintenance',
      profileTabLabel: 'Account & Profile',
      solarHomeOverviewTitle: 'Solar Home Overview',
      projectNameField: 'Project / Home',
      systemCapacityField: 'PV Array Capacity',
      installedPanelsField: 'Solar Panels (550W)',
      batteryCapacityField: 'Battery Bank',
      inverterCapacityField: 'Inverter Capacity',
      systemStatusField: 'System Power',
      systemStatusLive: 'Live · Energized',
      systemStatusStandby: 'Standby · Off',
      serviceMaintenanceTitle: 'Service & Maintenance History',
      lastCleaningTitle: 'Last Solar Panel Cleaning',
      noCleaningRecorded: 'No panel cleaning recorded yet.',
      logCleaningTodayBtn: 'Log Cleaning Today',
      nextScheduledLabel: 'Next scheduled',
      lastTechVisitTitle: 'Last Technician Visit',
      noTechVisitRecorded: 'No technician visits recorded yet.',
      maintenanceHistoryTitle: 'Maintenance History',
      noMaintenanceRecords: 'No maintenance records yet.',
      scheduleMaintenanceBtn: 'Schedule Maintenance',
      recentActivityTitle: 'Recent Activity',
      noRecentActivity: 'No recent account activity recorded yet.',
      accountInfoTitle: 'Account Information',
      savedProjectsLabel: 'Configured Floor Plan',
      quickActionsTitle: 'Quick Actions',
      qaMyProjects: 'My Solar Projects',
      qaMaintenanceHistory: 'Maintenance History',
      qaContactTech: 'Contact a Technician',
      qaMarketplaceOrders: 'Marketplace Orders',
      qaEditProfile: 'Edit Profile',
      qaAccountSettings: 'Account Settings',
    },
    about: {
      eyebrow: 'SunCell Solar Ecosystem · Unified Clean Energy Platform',
      heroTitle: 'Built to connect solar engineering, hardware commerce, and field care.',
      heroSubtitle:
        'SunCell brings together interactive 2D home sizing, budget-constrained component selection, multi-vendor solar storefronts, certified technicians, and post-sale weather monitoring inside one cohesive platform.',
      primaryCta: 'Open Visual Load Studio',
      secondaryCta: 'Browse Marketplace',
      snapshotTitle: 'Live Platform Ecosystem',
      snapshotSubtitle: 'Active storefronts, verified hardware, regional technicians, and your configured system load.',
      metricStores: 'Verified Solar Stores',
      metricProducts: 'Listed Hardware SKUs',
      metricTechs: 'Certified Technicians',
      metricDailyLoad: 'Active System Load',
      featuresTitle: 'Core Capabilities of the SunCell Platform',
      featuresSubtitle:
        'Every stage of an off-grid solar installation—from selecting certified hardware to protecting battery life—lives inside four dedicated pillars.',
      featMarketplaceIndex: '01. Equipment Commerce',
      featMarketplaceTitle: 'Solar Panels & Inverters Purchasing',
      featMarketplaceDesc:
        'Browse, compare technical specs, and purchase Tier-1 solar panels, pure-sine hybrid inverters, and LiFePO4 or Gel batteries across independent storefronts with smart MCKP bundle matching.',
      featMarketplaceMeta: 'Panels · Inverters · Batteries · Verified Stock',
      featMarketplaceCta: 'Open Marketplace',
      featMonitorIndex: '02. Post-Sale Tracking',
      featMonitorTitle: 'Smart Monitoring & Weather Care',
      featMonitorDesc:
        'Track real-time generation forecasts using irradiance and cloud-cover modeling, protect battery reserve health with proactive load alerts, and follow live order and maintenance progress.',
      featMonitorMeta: '5-Day Irradiance Forecast · Battery Guard · Order Tracking',
      featMonitorCta: 'Open Smart Monitor',
      featStoreIndex: '03. Merchant Storefronts',
      featStoreTitle: 'Create & Manage a Store',
      featStoreDesc:
        'Launch an independent solar storefront with custom cover branding, verified badges, live catalog publishing, promotional pricing controls, and direct dispatch for smart-matched orders.',
      featStoreMeta: 'Custom Storefront · Live Inventory · Order Fulfillment',
      featStoreCta: 'Launch Store Hub',
      featTechIndex: '04. Field Engineering',
      featTechTitle: 'Connect with Technicians',
      featTechDesc:
        'Find and book vetted local solar engineers and installation specialists filtered by city, specialization, response time, and completed jobs for installations, periodic checkups, or urgent repairs.',
      featTechMeta: 'City Filtering · Rapid Dispatch · Certified Warranty',
      featTechCta: 'Find a Technician',
      workflowTitle: 'One Continuous Solar Lifecycle',
      workflowSubtitle: 'Move seamlessly from floor-plan sizing to procurement and long-term performance protection.',
      step1Title: '01. Model Rooms & Budget',
      step1Desc: 'Draft rooms in the 2D CAD Load Studio and solve optimal stacks in the MCKP Optimizer.',
      step2Title: '02. Shop Stores & Book Engineers',
      step2Desc: 'Order matched panels, inverters, and batteries from trusted stores alongside regional installers.',
      step3Title: '03. Monitor Yield & Protect Batteries',
      step3Desc: 'Stay ahead of cloudy days and dust storms with proactive alerts and preventive maintenance checklists.',
    },
    orderConfirmation: {
      eyebrow: 'Purchase Confirmed',
      headline: 'Thank You for Choosing SunCell!',
      message:
        "Your purchase means more than a transaction. You're taking another step toward a smarter, cleaner energy future.",
      orderNumberLabel: 'Order Number',
      productLabel: 'Purchased Product',
      quantityLabel: 'Quantity',
      totalAmountLabel: 'Total Amount',
      purchaseDateLabel: 'Purchase Date',
      paymentStatusLabel: 'Payment Status',
      statusConfirmed: 'Confirmed',
      statusDispatched: 'Dispatched',
      statusCompleted: 'Completed',
      moreItemsSuffix: 'more',
      unitSuffix: 'unit',
      unitsSuffix: 'units',
      viewOrderCta: 'View My Order',
      continueExploringCta: 'Continue Exploring',
      closeAriaLabel: 'Close purchase confirmation',
    },
  },
  ar: {
    brandName: 'صن سيل',
    brandTagline: 'الطاقة الشمسية والتجهيزات',
    nav: {
      overview: 'الرئيسية',
      studio: 'حاسبة الأحمال',
      optimizer: 'تحسين الميزانية',
      marketplace: 'السوق والفنيون',
      monitor: 'المتابعة الذكية',
      supplier: 'بوابة الموردين',
      about: 'من نحن',
    },
    global: {
      langToggle: 'English',
      lightMode: 'نهاري',
      darkMode: 'ليلي',
      primaryCta: 'صمّم منظومتك',
      askAssistant: 'المساعد التقني',
      settings: 'الإعدادات',
      languageLabel: 'اللغة',
      themeLabel: 'المظهر',
      searchPlaceholder: 'ابحث عن غرف، عتاد، متاجر...',
      searchAriaLabel: 'البحث في صن سيل',
      searchClear: 'مسح البحث',
      searchNoResults: 'لا توجد نتائج مطابقة في الأقسام أو المتاجر أو العتاد.',
      searchCategorySections: 'الأقسام',
      searchCategoryHardware: 'المعدات الشمسية',
      searchCategoryStores: 'المتاجر المعتمدة',
      searchCategoryStudio: 'غرف وأجهزة الاستوديو',
      backToTopLabel: 'العودة للأعلى',
    },
    overview: {
      heroHeadline: 'هندسة طاقة شمسية ذكية.\nمن مخطط المنزل إلى الرعاية اليومية.',
      heroSubhead:
        'صمّم منظومتك المستقلة بصرياً، وحسّن العتاد وفق ميزانيتك الدقيقة، واحمِ عمر البطاريات بتحليلات الطقس اللحظية.',
      heroCta: 'افتح استوديو الأحمال البصري',
      heroSecondary: 'تحسين حسب الميزانية',
      flowTitle: 'البنية الهندسية الحية للمنظومة المستقلة',
      flowSubtitle:
        'مرتبطة لحظياً بمخطط منزلك الحالي: توليد الألواح، تتبع MPPT، العاكس الهجين، ومخزون البطاريات.',
      pvNode: 'مصفوفة الألواح الشمسية',
      mpptNode: 'منظم الشحن MPPT (%98)',
      inverterNode: 'العاكس الهجين موجة نقية',
      batteryNode: 'بنك البطاريات والتخزين',
      loadNode: 'أحمال المنزل المتناوبة',
      lifecycleTitle: 'إدارة دورة حياة المنظومة بالكامل',
      preSaleTitle: '01. استوديو الأحمال قبل البيع',
      preSaleDesc:
        'استبدل التخمين بمخطط غرف بصري تفاعلي. كل جهاز يحدّث عدد الألواح وسعة البطاريات ومنحنى الحمل اليومي فوراً.',
      saleTitle: '02. خوارزمية MCKP والمطابقة',
      saleDesc:
        'حل مسألة حقيبة الظهر متعددة الخيارات بين القطع الجديدة والمستعملة المضمونة، مع حساب فترة استرداد رأس المال واختيار الفني.',
      postSaleTitle: '03. متابعة الطقس والمساعد الذكي',
      postSaleDesc:
        'تنبيهات استباقية عند الغيوم والعواصف لترشيد الأحمال وحماية البطاريات، مع مساعد تقني موثّق من الكتالوجات دون هلوسة.',
    },
    studio: {
      title: 'استوديو الأحمال والغرف البصري',
      subtitle:
        'ارسم مخطط الغرف على شبكة CAD الهندسية، واسحب الأجهزة إلى داخل الغرف لتحديث حسابات التحجيم لحظياً.',
      step1: '1. بيانات المنشأة والسطح',
      step2: '2. مخطط الغرف والأجهزة الهندسي (2D CAD)',
      step3: '3. محرك التحجيم والقياس اللحظي',
      residential: 'منزل سكني',
      commercial: 'محل تجاري',
      projectName: 'اسم المشروع',
      roofArea: 'مساحة السطح المتاحة (م²)',
      maxPanelsRoof: 'الحد الأقصى للسطح',
      addRoom: 'إضافة غرفة',
      roomNamePlaceholder: 'مثال: غرفة الضيوف',
      appliancePalette: 'مكتبة الأجهزة والمكونات',
      paletteHint: 'اسحب الجهاز إلى المخطط أو انقر لإضافته للغرفة المحددة',
      searchPlaceholder: 'ابحث عن جهاز...',
      catAll: 'الكل',
      catCooling: 'تكييف وتبريد',
      catKitchen: 'مطبخ وتبريد',
      catLighting: 'إنارة وتقنية',
      catMotor: 'محركات ومضخات',
      catHeavy: 'أجهزة ثقيلة',
      cadSelectTool: 'تحديد / تحريك',
      cadDrawRoom: 'رسم غرفة',
      cadSnapGrid: 'محاذاة 0.5م',
      cadDimensions: 'الأبعاد',
      cadFitScreen: 'ملاءمة',
      cadResetZoom: '100%',
      cadZenMode: 'وضع التركيز',
      cadExitZen: 'إنهاء التركيز (Tab)',
      cadPanHint: 'مسافة+سحب للتحريك أو العجلة للتكبير',
      cadUndo: 'تراجع',
      cadRedo: 'إعادة',
      cadDrawHint: 'انقر واسحب على الشبكة لرسم غرفة جديدة.',
      cadPresetRooms: 'غرفة جاهزة',
      cadLayers: 'الطبقات',
      cadOrtho: 'ORTHO',
      cadOsnap: 'OSNAP',
      cadWorkspaceTitle: 'AutoCAD Solar Workspace v2.6',
      cadCorridorPvdb: 'الممر / PVDB',
      hudComponentsChip: 'المكونات',
      hudSizingChip: 'ملخص التحجيم',
      hudMinimize: 'تصغير اللوحة',
      hudExpand: 'توسيع اللوحة',
      inspectorTitle: 'مفتش الخصائص والأحمال',
      inspectorRoom: 'الغرفة المحددة',
      inspectorAppliance: 'الجهاز المحدد',
      inspectorEmpty: 'انقر على أي غرفة أو جهاز داخل المخطط لتعديل أبعاده وساعات تشغيله واستطاعته.',
      roomWidth: 'العرض (م)',
      roomLength: 'الطول (م)',
      runWattsLabel: 'التشغيل (واط)',
      surgeWattsLabel: 'الإقلاع (واط)',
      dayHours: 'ساعات النهار',
      nightHours: 'ساعات الليل',
      qty: 'العدد',
      periodDay: 'نهاري',
      periodNight: 'مسائي',
      period24h: '24 ساعة',
      periodCustom: 'مخصص',
      liveMetricsTitle: 'محرك التحجيم اللحظي',
      dailyEnergy: 'الاستهلاك اليومي المطلوب',
      peakPower: 'الاستطاعة المستمرة القصوى',
      surgePower: 'ذروة تيار الإقلاع',
      panelsNeeded: 'الألواح المطلوبة (550W)',
      roofWarning: 'يتجاوز سعة السطح المتاحة! زد المساحة أو خفف الأحمال.',
      batteryNeeded: 'سعة بنك البطاريات',
      inverterNeeded: 'استطاعة العاكس الدنيا',
      loadCurveTitle: 'منحنى الحمل على مدار 24 ساعة (واط)',
      roomBreakdownTitle: 'توزيع الأحمال حسب الغرف',
      advancedParams: 'المعاملات الهندسية المتقدمة (نموذج بيريز والتحجيم)',
      hideAdvanced: 'إخفاء المعاملات المتقدمة',
      exportPdf: 'تصدير التقرير الهندسي PDF',
      goToOptimizer: 'تحسين ضمن الميزانية',
      openFullOptimizer: 'فتح مساحة التحسين الكاملة والعائد ROI',
      emptyRoom: 'لا توجد أجهزة في هذه الغرفة بعد. اسحب جهازاً من المكتبة.',
      noRooms: 'استخدم أداة رسم غرفة أو أضف غرفة جاهزة للبدء.',
      tooltipPsh: 'ساعات الذروة الشمسية (PSH): مكافئ ساعات الإشعاع بقيمة 1000 واط/م² يومياً (5.2–5.5 ساعة محلياً).',
      tooltipTilt: 'زاوية الميل والاتجاه: يستخدمها نموذج بيريز لحساب الإشعاع الساقط على سطح اللوح المائل.',
      tooltipDoD: 'عمق التفريغ الآمن (DoD): النسبة القابلة للاستخدام من البطارية (80%–90% لليثيوم، و50% للجل).',
      tooltipSafety: 'معامل الأمان (SF): هامش هندسي لتعويض فواقد الأسلاك والغبار وتقلبات الطقس.',
      masterPowerOn: 'طاقة المنزل · تشغيل',
      masterPowerOff: 'طاقة المنزل · إيقاف',
      masterPowerAriaLabel: 'مفتاح الطاقة الرئيسي للمنزل',
      masterPowerDisconnectedHint: 'الطاقة الرئيسية مفصولة · المخطط والأحمال محفوظة',
      libModeAppliances: 'الأجهزة الكهربائية',
      libModeArchitectural: 'العناصر المعمارية',
      archCatAll: 'الكل',
      archCatDoors: 'الأبواب',
      archCatWindows: 'النوافذ',
      archCatBalconies: 'الشرفات والفرندات',
      archSearchPlaceholder: 'ابحث عن باب، نافذة، شرفة...',
      archPaletteHint: 'انقر أو اسحب العنصر إلى جدار الغرفة على المخطط',
      archPlacingBanner: 'وضع التثبيت: مرّر على الجدار وانقر للتثبيت',
      archCancelPlace: 'إلغاء (Esc)',
      inspectorDoor: 'الباب المحدد',
      inspectorWindow: 'النافذة المحددة',
      inspectorBalcony: 'الشرفة / الفرندة المحددة',
      layerWalls: 'الجدران المعمارية',
      layerDoors: 'الأبواب',
      layerWindows: 'النوافذ',
      layerBalconies: 'الشرفات والفرندات',
      layerDimensions: 'الأبعاد والمقاسات',
      layerFeeders: 'تغذية PVDB الكهربائية',
      layerAppliances: 'الأجهزة الكهربائية',
      layerGrid: 'شبكة الإحداثيات',
      archBalconiesArea: 'مساحة الشرفات والفرندات',
      archGlazingArea: 'مساحة الإضاءة الطبيعية',
      archOpeningsLabel: 'الأبواب والنوافذ',
      ctxAddRoomTitle: 'إضافة غرفة وإعدادات مسبقة',
      ctxRoomMenuTitle: 'إجراءات الغرفة',
      ctxApplianceMenuTitle: 'إجراءات الجهاز',
      ctxAllowOverlap: 'السماح بالتداخل',
      ctxPreventOverlap: 'منع تداخل الغرف تلقائياً',
      ctxEditRoom: 'تعديل الغرفة',
      ctxAddAppliance: 'إضافة جهاز',
      ctxDuplicateRoom: 'تكرار الغرفة',
      ctxChangeRoomType: 'تغيير نوع الغرفة',
      ctxRenameRoom: 'إعادة تسمية الغرفة',
      ctxDeleteRoom: 'حذف الغرفة',
      ctxEditAppliance: 'تعديل الجهاز',
      ctxDuplicateAppliance: 'تكرار الجهاز',
      ctxReplaceAppliance: 'استبدال الجهاز',
      ctxRemoveAppliance: 'إزالة الجهاز',
      ctxSearchAppliances: 'ابحث عن جهاز...',
      ctxApplyRename: 'حفظ',
      ctxBack: 'رجوع',
      ctxTouchHint: 'انقر يميناً أو اضغط مطولاً على الشبكة لإضافة غرفة',
      ctxPresetLoadSuffix: 'واط',
      ctxPresetDevicesLabel: 'أجهزة',
      ctxLastRoomHint: 'يجب الإبقاء على غرفة واحدة على الأقل',
      ctxWorkspaceControlsTitle: 'المخطط والمشروع',
      ctxFitPlan: 'ملاءمة المخطط',
      ctxTurnProjectOff: 'إيقاف تشغيل المشروع',
      ctxTurnProjectOn: 'تشغيل المشروع',
    },
    optimizer: {
      title: 'محسّن الميزانية (MCKP) وحاسبة العائد ROI',
      subtitle:
        'حدد سقف ميزانيتك المالية وحدود السطح، وستقوم خوارزمية حقيبة الظهر متعددة الخيارات باختيار أفضل توليفة متوافقة.',
      budgetLabel: 'الميزانية المالية المتاحة ($)',
      maxPanelsLabel: 'أقصى عدد ألواح مسموح على السطح',
      batteryPrefLabel: 'نوع البطاريات المفضل',
      prefAny: 'أي نوع مناسب',
      prefLithium: 'ليثيوم (LiFePO4)',
      prefGel: 'جل (Deep-Cycle)',
      includeUsedLabel: 'تضمين القطع المستعملة المفحوصة لتخفيض الكلفة',
      runMckp: 'تشغيل خوارزمية التحسين',
      feasibleBadge: 'تم إيجاد التوليفة المثلى ضمن الميزانية',
      infeasibleBadge: 'الميزانية أقل من الحد الأدنى للأحمال',
      infeasibleHint:
        'لم يتم العثور على توليفة متوافقة ضمن هذا السقف المالي. جرّب رفع الميزانية قليلاً أو تفعيل القطع المستعملة أو تقليل الأحمال الليلية.',
      recommendedStack: 'التوليفة المثلى المقترحة للعتاد',
      totalSystemCost: 'التكلفة الإجمالية المحسّنة',
      efficiencyScore: 'مؤشر الكفاءة الهندسي (Z)',
      coverage: 'نسبة تغطية الحمل اليومي',
      panelsLabel: 'الألواح الشمسية',
      inverterLabel: 'العاكس الهجين',
      batteryLabel: 'بنك البطاريات',
      roiTitle: 'حاسبة التوفير المالي واسترداد رأس المال (ROI)',
      roiSubtitle: 'قارن تكلفة المنظومة باشتراكات الأمبيرات وفواتير الكهرباء الشهرية.',
      genCostLabel: 'اشتراك المولدة / الأمبيرات شهرياً ($)',
      gridCostLabel: 'فاتورة كهرباء الشبكة شهرياً ($)',
      monthlySavings: 'التوفير الشهري',
      annualSavings: 'التوفير السنوي',
      paybackPeriod: 'فترة استرداد رأس المال',
      fiveYearGain: 'صافي الربح خلال 5 سنوات',
      yearsUnit: 'سنة',
      sendToMarketplace: 'مطابقة المتاجر في السوق',
    },
    marketplace: {
      title: 'سوق الطاقة الشمسية والمتاجر المعتمدة',
      subtitle:
        'اكتشف متاجر الطاقة الشمسية المستقلة، تصفح خطوط المنتجات الأفقية، استفد من العروض الترويجية، واحجز فني تركيب معتمد.',
      smartMatchBanner: 'مطابقة ذكية جاهزة من نتائج MCKP',
      smartMatchCta: 'إضافة التوليفة المثلى للسلة',
      filterAll: 'كل القطع',
      filterPanels: 'الألواح',
      filterInverters: 'العواكس',
      filterBatteries: 'البطاريات',
      filterAccessories: 'الإكسسوارات',
      conditionAll: 'جديد ومستعمل',
      conditionNew: 'جديد فقط',
      conditionUsed: 'مستعمل مفحوص',
      promoOnly: 'عروض ترويجية',
      allStoresOption: 'كل المتاجر',
      addToCart: 'إضافة للطلب',
      cartTitle: 'سلة طلبات الشراء',
      cartEmpty: 'السلة فارغة حالياً. أضف قطعاً أو حمّل التوليفة المطابقة من المحسّن.',
      placeOrder: 'تأكيد طلب الشراء',
      warranty: 'سنة ضمان',
      inStock: 'متوفر',
      techTitle: 'دليل فنيي التركيب والصيانة المعتمدين',
      techSubtitle: 'اختر فنياً مختصاً في منطقتك لتركيب المنظومة أو إجراء الصيانة الدورية والطارئة.',
      allCities: 'كل المناطق',
      requestService: 'طلب خدمة',
      serviceTypeInstall: 'تركيب منظومة كاملة',
      serviceTypeMaint: 'صيانة وقائية دورية',
      serviceTypeEmergency: 'إصلاح عطل طارئ',
      serviceNotesPlaceholder: 'اكتب تفاصيل الموقع أو رمز العطل أو الموعد المناسب...',
      submitServiceRequest: 'إرسال طلب الخدمة',
      orderSuccess: 'تم تسجيل طلب الشراء بنجاح! يمكنك متابعته في لوحة المتابعة الذكية.',
      serviceSuccess: 'تم إرسال طلب الخدمة للفني! يمكنك متابعة الحالة في لوحة المتابعة الذكية.',
      featuredStoresTitle: 'متاجر الطاقة الشمسية المميزة',
      featuredStoresSub: 'صالات عرض ومراكز هندسية موثوقة بضمانات حقيقية ومخزون محدث.',
      newStoresTitle: 'متاجر جديدة',
      newStoresSub: 'أحدث المتاجر والشركات المنضمة إلى منصة صن سيل في المحافظات.',
      popularStoresTitle: 'المتاجر الأكثر رواجاً',
      popularStoresSub: 'مرتبة حسب تقييمات العملاء ونشاط المنتجات والطلبات.',
      visitStore: 'زيارة المتجر',
      verifiedSeller: 'بائع موثق',
      itemsCountLabel: 'منتج',
      followersLabel: 'متابع',
      createStorePromptTitle: 'هل تدير شركة أو متجراً لتجهيزات الطاقة الشمسية؟',
      createStorePromptSub: 'أنشئ واجهة متجرك المستقلة بصورة غلاف وشعار وخطوط منتجات مرتبطة بخوارزمية المطابقة الذكية.',
      createStorePromptCta: 'أنشئ متجرك الآن',
      techniciansPortalCta: 'بوابة الفنيين',
      exploreAllStoresCta: 'استكشاف المتاجر والسوق',
      railBestProducts: 'أفضل المنتجات من متاجر الطاقة الشمسية',
      railNewArrivals: 'وصل حديثاً',
      railBestPanels: 'الألواح الشمسية الأكثر مبيعاً',
      railRecommendedInverters: 'العواكس الهجينة الموصى بها',
      railBatteries: 'بطاريات التخزين الشمسية',
      railSpecialOffers: 'العروض والخصومات الخاصة',
      soldBy: 'من متجر',
      viewDetails: 'المواصفات',
      outOfStock: 'نفد المخزون',
    },
    technicians: {
      sectionTitle: 'فنيو الطاقة الشمسية الموثقون',
      sectionSubtitle:
        'تعرّف على مهندسي الطاقة الشمسية المعتمدين، واختصاصيي الكهرباء، وفنيي التركيب المحترفين.',
      exploreAllCta: 'استكشاف جميع الفنيين',
      demoNote:
        'ملفات هندسية نموذجية للعرض التوضيحي حتى ربط قاعدة بيانات تسجيل وتوثيق الفنيين الفعلية.',
      verifiedBadge: 'فني موثق',
      experienceSuffix: 'سنة خبرة',
      universityLabel: 'الجامعة / المعهد التقني',
      qualificationLabel: 'المؤهل والتخصص الدراسي',
      specializationLabel: 'التخصص الهندسي الرئيسي',
      certificationsLabel: 'الشهادات والمؤهلات الفنية',
      technologiesLabel: 'التقنيات الشمسية المعتمدة',
      projectsLabel: 'المشاريع المنجزة',
      customersLabel: 'عملاء راضون',
      reviewsLabel: 'تقييمات موثقة',
      ratingLabel: 'متوسط التقييم',
      phoneLabel: 'هاتف العمل',
      contactCta: 'تواصل مع الفني',
      viewProfileCta: 'عرض الملف الكامل',
      hoverHint: 'مرّر لعرض المؤهلات التفصيلية',
      directoryTitle: 'اعثر على خبير الطاقة الشمسية المناسب',
      directorySubtitle:
        'اكتشف مهندسي الطاقة الشمسية المعتمدين واختصاصيي التركيب المحترفين.',
      backToMarketplace: 'العودة إلى السوق',
      backToDirectory: 'العودة إلى الدليل',
      searchPlaceholder: 'ابحث بالاسم، المدينة، الدولة، التخصص أو الجامعة...',
      allSpecialties: 'كل التخصصات',
      allLocations: 'كل المواقع',
      sortLabel: 'ترتيب حسب',
      sortHighestRated: 'الأعلى تقييماً',
      sortMostExperienced: 'الأكثر خبرة',
      sortMostProjects: 'الأكثر مشاريع منجزة',
      sortRecentlyJoined: 'المنضمون حديثاً',
      showingCount: 'ملفاً متاحاً',
      resetFilters: 'إعادة ضبط الفلاتر',
      noResultsTitle: 'لم يتم العثور على فنيين مطابقين',
      noResultsDesc: 'جرّب تعديل كلمات البحث أو إلغاء أحد فلاتر التخصص.',
      specialtyLabels: {
        pv_installation: 'تركيب الألواح الشمسية',
        electrical_engineering: 'الهندسة الكهربائية',
        system_design: 'تصميم المنظومات الشمسية',
        hybrid_inverters: 'اختصاصيو العواكس الهجينة',
        battery_bms: 'تخزين البطاريات و BMS',
        maintenance_troubleshooting: 'الصيانة وتشخيص الأعطال',
        off_grid: 'الأنظمة الشمسية المستقلة',
        commercial_solar: 'مشاريع الطاقة التجارية',
      },
      profileBioTitle: 'النبذة المهنية',
      profileEducationTitle: 'الخلفية الأكاديمية والدراسية',
      profileCertificationsTitle: 'المؤهلات والشهادات الفنية',
      profileSpecialtiesTitle: 'التخصصات الهندسية الأساسية',
      profileProjectsTitle: 'سجل مشاريع التركيب السابقة',
      profileReviewsTitle: 'تقييمات وآراء العملاء',
      profileBreakdownTitle: 'توزيع التقييمات',
      profileServicesTitle: 'الخدمات الهندسية المتاحة',
      profileCoverageTitle: 'الموقع ونطاق الخدمة',
      profileContactTitle: 'التواصل المباشر والحجز',
      profileCallNow: 'اتصال برقم العمل',
      profileBookService: 'طلب تركيب أو استشارة',
      profileCapacityUnit: 'ك.و ألواح',
      profileStorageUnit: 'ك.و.س تخزين',
      profileResponseLabel: 'متوسط الاستجابة',
      profileWarrantyLabel: 'ضمان التنفيذ',
      verifiedCustomerLabel: 'عميل موثق',
      privateContactNote: 'يُعرض رقم العمل وفق موافقة الفني الصريحة للنشر العام.',
    },
    storefront: {
      backToMarketplace: 'العودة إلى السوق',
      followStore: 'متابعة المتجر',
      followingStore: 'تتابع المتجر',
      verifiedBadgeLabel: 'متجر طاقة شمسية موثق',
      establishedLabel: 'تأسس',
      aboutStoreTitle: 'نبذة عن المعرض والشركة',
      contactTitle: 'بيانات التواصل وساعات العمل',
      hoursLabel: 'ساعات العمل',
      searchInStore: 'ابحث داخل المتجر (موديل، ماركة، استطاعة)...',
      sortFeatured: 'الترتيب: المميزة',
      sortPriceAsc: 'السعر: من الأقل للأعلى',
      sortPriceDesc: 'السعر: من الأعلى للأقل',
      sortTopRated: 'الأعلى تقييماً',
      reviewsTitle: 'تقييمات العملاء الموثقة',
      writeReviewTitle: 'أضف تقييمك للمتجر',
      yourNamePlaceholder: 'اسمك (مثال: م. كريم)',
      yourReviewPlaceholder: 'شارك تجربتك مع جودة القطع وسرعة التسليم أو خدمة الضمان...',
      submitReview: 'نشر التقييم',
      loadMoreProducts: 'عرض المزيد من المنتجات',
      noMatchingProducts: 'لا توجد منتجات مطابقة لبحثك داخل هذا المتجر.',
      storeCatalogTitle: 'كتالوج منتجات المتجر',
      specsTitle: 'المواصفات الهندسية الكاملة',
      quantityLabel: 'الكمية',
      closeModal: 'إغلاق',
      partnerSwitchLabel: 'تبديل المتجر',
    },
    monitor: {
      title: 'لوحة المتابعة الذكية وتوقعات الطقس',
      subtitle:
        'تنبؤ استباقي بالإنتاج وفق الغطاء السحابي، وتنبيهات حماية البطاريات، وجدول الصيانة الوقائية، وتتبع الطلبات.',
      cityLabel: 'موقع المنظومة',
      scenarioLabel: 'محاكاة حالة الطقس',
      scenarioLive: 'سماء صافية / طقس معتاد',
      scenarioCloudy: 'غائم جزئياً إلى كثيف',
      scenarioStorm: 'عاصفة غبارية / غيوم كثيفة',
      alertCriticalTitle: 'تنبيه استباقي لترشيد الاستهلاك',
      alertNormalTitle: 'الإنتاج الشمسي ممتاز — تشغيل مستقر',
      expectedYield: 'الإنتاج المتوقع اليوم',
      requiredLoad: 'الحمل اليومي المصمم',
      batteryReserve: 'الاحتياطي الليلي المتوقع',
      cloudCover: 'نسبة الغيوم',
      forecastChartTitle: 'مقارنة الإنتاج المتوقع لـ 5 أيام مع الاستهلاك اليومي (ك.و.س)',
      maintenanceTitle: 'جدول الصيانة الوقائية الدورية',
      ordersTitle: 'طلبات الشراء الخاصة بي',
      requestsTitle: 'طلبات التركيب والصيانة',
      noOrders: 'لم يتم إرسال أي طلبات شراء بعد.',
      noRequests: 'لم يتم إرسال أي طلبات فنية بعد.',
      trashBinBtnArchive: 'نقل الطلبات إلى سلة المهملات',
      trashBinBtnOpen: 'فتح سلة المهملات',
      trashBinViewArchived: 'السلة',
      trashBinTitle: 'الطلبات المؤرشفة في سلة المهملات',
      trashBinSubtitle: 'تبقى جميع طلبات الشراء المنقولة محفوظة بأمان هنا ويمكنك استعادتها في أي وقت.',
      trashBinEmpty: 'سلة المهملات فارغة حالياً. ستظهر هنا الطلبات المنقولة من قائمة طلبات الشراء.',
      trashBinRestoreOrder: 'استعادة',
      trashBinRestoreAll: 'استعادة الكل',
      trashBinMovedLabel: 'نُقل',
      trashBinCountSuffix: 'مؤرشف',
      cycleSettingsAria: 'تعديل دورة إعادة ضبط الصيانة',
      cyclePillTooltip: 'العد التنازلي لإعادة ضبط جدول الصيانة تلقائياً',
      cyclePopoverTitle: 'دورة إعادة ضبط الصيانة',
      cyclePopoverSubtitle: 'تُعاد جميع المهام غير محددة تلقائياً عند انتهاء الدورة.',
      cyclePresetsLabel: 'فترات جاهزة',
      cycleCustomDaysLabel: 'عدد أيام مخصص',
      cycleApplyBtn: 'تطبيق',
      cycleResetNowBtn: 'إعادة ضبط الجدول الآن',
      cycleNextResetPrefix: 'إعادة الضبط التلقائية خلال',
      cycleDayUnit: 'ي',
      cycleHourUnit: 'س',
    },
    supplier: {
      title: 'لوحة تحكم المتجر وبوابة الموردين',
      subtitle:
        'أنشئ واجهة متجرك المستقلة أو خصّص هويتها البصرية، وأدر الأسعار والمخزون، ونفّذ طلبات المطابقة الذكية.',
      inventoryTitle: 'كتالوج منتجات المتجر والمخزون',
      addProductTitle: 'إضافة منتج إلى المتجر',
      brandLabel: 'الشركة المصنعة',
      modelEnLabel: 'اسم الموديل (إنكليزي)',
      modelArLabel: 'اسم الموديل (عربي)',
      categoryLabel: 'الفئة',
      conditionLabel: 'الحالة',
      priceLabel: 'السعر ($)',
      promoLabel: 'نسبة الخصم (%)',
      warrantyLabel: 'الضمان (سنوات)',
      specPowerLabel: 'السعة / الاستطاعة (واط أو أمبير)',
      stockLabel: 'الكمية المتوفرة',
      addProductBtn: 'نشر في واجهة المتجر',
      incomingOrders: 'طلبات الشراء والمطابقة الذكية',
      serviceQueue: 'طلبات التركيب والصيانة الواردة',
      acceptJob: 'قبول الطلب',
      markCompleted: 'تعيين كمكتمل',
      togglePromo: 'تفعيل خصم 10%',
      authGateTitle: 'بوابة حساب البائع وإدارة المتاجر',
      authGateSub:
        'أدوات إدارة المتاجر والمنتجات محمية لحسابات الشركاء المسجلين. سجّل الدخول لإدارة متجرك أو أنشئ متجراً جديداً.',
      ownerNameLabel: 'اسم صاحب المتجر / المهندس',
      ownerEmailLabel: 'البريد التجاري',
      signInExisting: 'الدخول إلى متجر شريك',
      launchNewStore: 'إنشاء متجر جديد',
      signOutSeller: 'تسجيل الخروج (وضع الزائر)',
      previewStorefront: 'معاينة واجهة المتجر',
      storeProfileTitle: 'هوية المتجر والمظهر العام',
      storeNameEnLabel: 'اسم المتجر (إنكليزي)',
      storeNameArLabel: 'اسم المتجر (عربي)',
      taglineEnLabel: 'الشعار المختصر (إنكليزي)',
      taglineArLabel: 'الشعار المختصر (عربي)',
      descriptionEnLabel: 'وصف النشاط التجاري (إنكليزي)',
      descriptionArLabel: 'وصف النشاط التجاري (عربي)',
      cityLabel: 'المدينة / المحافظة',
      phoneLabel: 'رقم الهاتف',
      emailLabel: 'البريد الإلكتروني',
      hoursEnLabel: 'ساعات العمل',
      coverPresetLabel: 'اختر غلاف المعرض',
      uploadCoverLabel: 'رفع صورة الغلاف',
      uploadLogoLabel: 'رفع شعار المتجر',
      saveStoreBtn: 'حفظ ونشر واجهة المتجر',
      storeSavedNotice: 'تم حفظ بيانات المتجر ونشرها في السوق بنجاح!',
      kpiRevenue: 'إيرادات الطلبات',
      kpiProducts: 'المنتجات الفعالة',
      kpiLowStock: 'تنبيهات نقص المخزون',
      kpiPendingOrders: 'طلبات بانتظار التجهيز',
      kpiRating: 'تقييم المتجر',
      updateStockPrice: 'تعديل',
      deleteItem: 'حذف',
    },
    assistant: {
      title: 'المساعد التقني الذكي (RAG)',
      subtitle: 'موثّق بكتالوجات الشركات وأدلة الصيانة المعتمدة',
      placeholder: 'اسأل عن رموز أعطال العواكس، توصيل MPPT، أو عمق تفريغ البطاريات...',
      send: 'إرسال',
      sourcesLabel: 'المصادر المسترجعة من الكتالوجات:',
      welcomeMessage:
        'أهلاً بك في المساعد التقني لمنصة صن سيل! اسألني عن تحجيم الألواح، رموز الأعطال، أو مقارنة بطاريات الليثيوم والجل، وسأجيبك بدقة من الكتالوجات الموثقة.',
      quickQ1: 'ما هو عمق التفريغ الآمن لبطاريات الجل مقابل الليثيوم؟',
      quickQ2: 'كيف أعالج رمز العطل 04 في عاكس Growatt SPF 5000ES؟',
      quickQ3: 'كم لوح 550 واط يناسب سطحي الحالي ومنظم الشحن؟',
      minimizeLabel: 'تصغير إلى الشريط السفلي',
      closeLabel: 'إغلاق المساعد',
      groundedBadge: 'بحث موثّق من الكتالوجات',
    },
    dock: {
      barAriaLabel: 'شريط الإجراءات السريعة السفلي',
      favoritesLabel: 'المفضلة',
      cartLabel: 'سلة المشتريات',
      accountLabel: 'الحساب',
      aiAssistantLabel: 'المساعد الذكي',
      favoritesTitle: 'قائمة المفضلة',
      savedProductsTab: 'المنتجات المحفوظة',
      followedStoresTab: 'المتاجر المتابعة',
      emptyFavoritesProducts: 'لا توجد قطع شمسية محفوظة بعد. اضغط على أيقونة القلب على أي منتج لحفظه هنا.',
      emptyFollowedStores: 'لا تتابع أي متاجر حالياً. زر أي متجر شمسية واضغط متابعة لحفظه هنا.',
      removeFavorite: 'إزالة',
      unfollowStore: 'إلغاء المتابعة',
      browseMarketplace: 'تصفح السوق',
      addToFavorites: 'إضافة إلى المفضلة',
      removeFromFavorites: 'إزالة من المفضلة',
      cartDrawerTitle: 'سلة طلبات الشراء',
      cartItemsLabel: 'قطعة',
      subtotalLabel: 'الإجمالي',
      loadMckpAction: 'تحميل التوليفة المثلى من MCKP',
      checkoutAction: 'تأكيد طلب الشراء',
      orderConfirmedBanner: 'تم تأكيد الطلب بنجاح! يمكنك متابعة حالة التجهيز من لوحة المتابعة.',
      viewOrdersInMonitor: 'تتبع في لوحة المتابعة الذكية',
      accountModalTitle: 'حساب صن سيل',
      signInTab: 'تسجيل الدخول',
      createAccountTab: 'إنشاء حساب جديد',
      noAccountPrompt: 'ليس لديك حساب؟ أنشئ حساباً جديداً',
      haveAccountPrompt: 'لديك حساب بالفعل؟ سجّل الدخول',
      fullNameLabel: 'الاسم الكامل',
      emailLabel: 'البريد الإلكتروني',
      passwordLabel: 'كلمة المرور',
      cityLabel: 'المدينة / المحافظة',
      accountTypeLabel: 'نوع الحساب',
      customerRoleLabel: 'عميل / مالك منظومة',
      sellerRoleLabel: 'شريك بائع / متجر طاقة',
      partnerStoreLabel: 'اختر المتجر الشريك',
      signInBtn: 'تسجيل الدخول',
      createAccountBtn: 'إنشاء الحساب',
      partnerQuickSignInBtn: 'الدخول إلى المتجر المحدد',
      invalidCredentialsError: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. تأكد من البيانات أو أنشئ حساباً جديداً.',
      emailAlreadyExistsError: 'يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل. يرجى تسجيل الدخول.',
      myAccountTab: 'حسابي',
      myOrdersTab: 'طلباتي',
      myStoreTab: 'متجري',
      signOutBtn: 'تسجيل الخروج',
      noOrdersYet: 'لا توجد طلبات شراء مسجلة بعد. أضف منتجات إلى السلة لتأكيد طلبك الأول.',
      visitMyStoreBtn: 'عرض واجهة متجري',
      openSupplierHubBtn: 'إدارة المتجر وبوابة الموردين',
      customerRoleBadge: 'حساب عميل',
      sellerRoleBadge: 'شريك متجر موثق',
      savedCountLabel: 'منتجات محفوظة',
      followedCountLabel: 'متاجر متابعة',
      ordersCountLabel: 'الطلبات',
      capsuleSignInTitle: 'تسجيل الدخول / إنشاء حساب',
      capsuleSignInSub: 'إدارة منزلك الشمسي وطلباتك',
      capsuleMyAccountSub: 'حسابي',
      capsuleOnlineStatus: 'جلسة نشطة',
      welcomeBackTitle: 'مرحباً بعودتك',
      signInSubtitle: 'سجّل الدخول لإدارة منزلك الشمسي وخدمات الصيانة.',
      createAccountTitle: 'إنشاء حساب صن سيل جديد',
      createAccountSubtitle: 'صمّم منظومتك الشمسية وتابع الطلبات والصيانة المعتمدة.',
      confirmPasswordLabel: 'تأكيد كلمة المرور',
      passwordMismatchError: 'كلمتا المرور غير متطابقتين. يرجى التحقق منهما.',
      passwordTooShortError: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      acceptTermsLabel: 'أوافق على شروط الخدمة وسياسة الخصوصية في صن سيل.',
      acceptTermsError: 'يرجى الموافقة على الشروط والأحكام لإتمام إنشاء الحساب.',
      rememberMeLabel: 'تذكّرني على هذا الجهاز',
      forgotPasswordLink: 'نسيت كلمة المرور؟',
      backToSignIn: 'العودة لتسجيل الدخول',
      recoveryTitle: 'استعادة الوصول للحساب',
      recoverySubtitle: 'تحقق من البريد الإلكتروني والمدينة المسجلة لتعيين كلمة مرور جديدة.',
      recoveryVerifyCityLabel: 'المدينة / المحافظة المسجلة',
      recoveryNewPasswordLabel: 'كلمة المرور الجديدة',
      recoverySubmitBtn: 'تحديث كلمة المرور',
      recoverySuccessMsg: 'تم تحديث كلمة المرور بأمان. يمكنك تسجيل الدخول الآن.',
      recoveryNotFoundError: 'لم يتم العثور على حساب يطابق البريد والمدينة المدخلة.',
      showPasswordLabel: 'إظهار كلمة المرور',
      hidePasswordLabel: 'إخفاء كلمة المرور',
      phoneLabel: 'رقم الهاتف',
      homeNameLabel: 'اسم المنزل / المشروع الشمسي',
      welcomeUserPrefix: 'أهلاً بعودتك،',
      editProfileBtn: 'تعديل الملف',
      saveProfileBtn: 'حفظ التعديلات',
      cancelEditBtn: 'إلغاء',
      profileUpdatedMsg: 'تم تحديث بيانات الحساب بنجاح.',
      accountStatusActive: 'موثّق ونشط',
      overviewTabLabel: 'نظرة عامة',
      maintenanceTabLabel: 'الصيانة والزيارات',
      profileTabLabel: 'بيانات الحساب',
      solarHomeOverviewTitle: 'ملخص المنزل الشمسي',
      projectNameField: 'المشروع / المنزل',
      systemCapacityField: 'سعة الألواح',
      installedPanelsField: 'الألواح الشمسية (550 واط)',
      batteryCapacityField: 'بنك البطاريات',
      inverterCapacityField: 'سعة العاكس',
      systemStatusField: 'حالة الطاقة',
      systemStatusLive: 'نشط · مُغذّى',
      systemStatusStandby: 'وضع الاستعداد · متوقف',
      serviceMaintenanceTitle: 'سجل الصيانة والخدمات',
      lastCleaningTitle: 'آخر تنظيف للألواح الشمسية',
      noCleaningRecorded: 'لم يتم تسجيل أي تنظيف للألواح بعد.',
      logCleaningTodayBtn: 'تسجيل تنظيف اليوم',
      nextScheduledLabel: 'الموعد القادم',
      lastTechVisitTitle: 'آخر زيارة فني',
      noTechVisitRecorded: 'لم تُسجّل زيارات فنيين بعد.',
      maintenanceHistoryTitle: 'تاريخ الصيانة والطلبات',
      noMaintenanceRecords: 'لا توجد سجلات صيانة حتى الآن.',
      scheduleMaintenanceBtn: 'جدولة صيانة',
      recentActivityTitle: 'النشاط الأخير',
      noRecentActivity: 'لا يوجد نشاط مسجل في الحساب بعد.',
      accountInfoTitle: 'معلومات الحساب',
      savedProjectsLabel: 'المخطط المعماري المحفوظ',
      quickActionsTitle: 'إجراءات سريعة',
      qaMyProjects: 'مشاريعي الشمسية',
      qaMaintenanceHistory: 'سجل الصيانة',
      qaContactTech: 'التواصل مع فني',
      qaMarketplaceOrders: 'طلبات المتجر',
      qaEditProfile: 'تعديل الملف الشخصي',
      qaAccountSettings: 'إعدادات الحساب',
    },
    about: {
      eyebrow: 'منظومة صن سيل الشمسية · منصة طاقة نظيفة متكاملة',
      heroTitle: 'صُمّمت لربط الهندسة الشمسية، وتجارة العتاد، والرعاية الميدانية في مكان واحد.',
      heroSubtitle:
        'تجمع منصة صن سيل بين تخطيط الأحمال ثنائي الأبعاد، واختيار العتاد ضمن الميزانية، والمتاجر متعددة الموردين، والفنيين المعتمدين، والمتابعة الذكية للطقس والأداء بعد البيع في تجربة مترابطة.',
      primaryCta: 'افتح استوديو الأحمال البصري',
      secondaryCta: 'تصفح السوق والمتاجر',
      snapshotTitle: 'نبض المنظومة الحية',
      snapshotSubtitle: 'إحصاءات حية للمتاجر المعتمدة، القطع المتوفرة، الفنيين الإقليميين، وحمل منظومتك الحالي.',
      metricStores: 'متجر طاقة موثق',
      metricProducts: 'منتج ومكوّن شمسي',
      metricTechs: 'فني ومهندس معتمد',
      metricDailyLoad: 'الحمل اليومي المصمم',
      featuresTitle: 'الركائز الأساسية لمنصة صن سيل',
      featuresSubtitle:
        'كل مرحلة من مراحل منظومة الطاقة الشمسية—من شراء الألواح والعواكس وحتى الرعاية الذكية والتواصل مع الفنيين—منظمة في أربع قدرات متكاملة.',
      featMarketplaceIndex: '01. تجارة العتاد والمعدات',
      featMarketplaceTitle: 'شراء الألواح والعواكس والبطاريات',
      featMarketplaceDesc:
        'تصفح، قارن المواصفات الهندسية، واشترِ الألواح الشمسية والعواكس الهجينة وبطاريات الليثيوم والجل عبر متاجر موثوقة مع مطابقة ذكية لتوليفة MCKP.',
      featMarketplaceMeta: 'ألواح شمسية · عواكس هجينة · بطاريات · مخزون موثق',
      featMarketplaceCta: 'استكشاف السوق',
      featMonitorIndex: '02. التتبع الذكي بعد البيع',
      featMonitorTitle: 'المتابعة الذكية ومراقبة الأداء',
      featMonitorDesc:
        'راقب الإنتاج الشمسي المتوقع لخمسة أيام وفق معادلات الغطاء السحابي، واحمِ بطارياتك بتنبيهات ترشيد الأحمال الاستباقية وتتبّع طلبات الشراء والصيانة لحظياً.',
      featMonitorMeta: 'توقعات الإشعاع 5 أيام · حماية البطارية · تتبع الطلبات',
      featMonitorCta: 'فتح المتابعة الذكية',
      featStoreIndex: '03. واجهات المتاجر المستقلة',
      featStoreTitle: 'إنشاء وإدارة متجر خاص',
      featStoreDesc:
        'أنشئ واجهة متجرك المستقلة بهوية بصرية وغلاف مخصص، وانشر منتجاتك وأسعارك وعروضك الترويجية، وأدر طلبات المطابقة الذكية بسهولة من بوابة الموردين.',
      featStoreMeta: 'هوية متجر مستقلة · إدارة المخزون · تنفيذ الطلبات',
      featStoreCta: 'إطلاق متجرك الآن',
      featTechIndex: '04. الخبرة والتركيب الميداني',
      featTechTitle: 'التواصل مع الفنيين المعتمدين',
      featTechDesc:
        'تواصل مباشرة مع مهندسي وفنيي الطاقة الشمسية المعتمدين حسب المدينة والتخصص وسرعة الاستجابة وسجل الأعمال المنجزة للتركيب أو الصيانة الدورية والطارئة.',
      featTechMeta: 'تصفية حسب المدينة · استجابة سريعة · ضمان تركيب معتمد',
      featTechCta: 'تصفح دليل الفنيين',
      workflowTitle: 'دورة حياة شمسية متكاملة',
      workflowSubtitle: 'انتقل بسلاسة من تصميم المخطط وحساب الميزانية إلى الشراء والمتابعة المستمرة.',
      step1Title: '01. تخطيط الغرف والميزانية',
      step1Desc: 'ارسم الغرف في استوديو CAD وحدد التوليفة المثالية في محسّن MCKP.',
      step2Title: '02. الشراء وحجز الفنيين',
      step2Desc: 'اطلب الألواح والعواكس والبطاريات من المتاجر الموثوقة واحجز فني التركيب المختص.',
      step3Title: '03. المراقبة وحماية البطاريات',
      step3Desc: 'توقع الأيام الغائمة والعواصف مسبقاً وحافظ على كفاءة المنظومة بجدول الصيانة الدورية.',
    },
    orderConfirmation: {
      eyebrow: 'تم تأكيد الشراء بنجاح',
      headline: 'شكراً لاختيارك صن سيل!',
      message:
        'عملية شرائك تعني أكثر من مجرد معاملة. أنت تخطو خطوة جديدة نحو مستقبل طاقة أذكى وأنظف.',
      orderNumberLabel: 'رقم الطلب',
      productLabel: 'المنتج المُشترى',
      quantityLabel: 'الكمية',
      totalAmountLabel: 'المبلغ الإجمالي',
      purchaseDateLabel: 'تاريخ الشراء',
      paymentStatusLabel: 'حالة الدفع',
      statusConfirmed: 'مؤكد',
      statusDispatched: 'قيد التجهيز',
      statusCompleted: 'مكتمل',
      moreItemsSuffix: 'منتجات أخرى',
      unitSuffix: 'قطعة',
      unitsSuffix: 'قطع',
      viewOrderCta: 'عرض طلبي',
      continueExploringCta: 'مواصلة الاستكشاف',
      closeAriaLabel: 'إغلاق نافذة تأكيد الشراء',
    },
  },
};
