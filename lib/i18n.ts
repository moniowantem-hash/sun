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
  };
  global: {
    langToggle: string;
    lightMode: string;
    darkMode: string;
    primaryCta: string;
    askAssistant: string;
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
    benchmarkTitle: string;
    benchmarkSub: string;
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
    conditionAll: string;
    conditionNew: string;
    conditionUsed: string;
    promoOnly: string;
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
    addProductBtn: string;
    incomingOrders: string;
    serviceQueue: string;
    acceptJob: string;
    markCompleted: string;
    togglePromo: string;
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
  };
  footer: {
    universityNote: string;
    credits: string;
    rights: string;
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
    },
    global: {
      langToggle: 'العربية',
      lightMode: 'Light',
      darkMode: 'Dark',
      primaryCta: 'Design My System',
      askAssistant: 'Technical Assistant',
    },
    overview: {
      heroHeadline: 'Smart solar engineering from home floor plan to daily weather care.',
      heroSubhead:
        'Design your off-grid solar system visually by rooms and appliances, optimize hardware within your exact budget using MCKP, match local suppliers and technicians, and protect battery life with live weather alerts.',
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
      benchmarkTitle: 'Why SunCell Bridges the Engineering Gap',
      benchmarkSub:
        'Combining visual room interactivity with off-grid battery physics, budget-constrained MCKP optimization, and regional aftermarket support.',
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
        'Browse new and certified used components from regional suppliers, claim promotional deals, and book vetted installation technicians.',
      smartMatchBanner: 'Smart Order Match Ready from MCKP',
      smartMatchCta: 'Add Optimal Bundle to Cart',
      filterAll: 'All Hardware',
      filterPanels: 'Solar Panels',
      filterInverters: 'Inverters',
      filterBatteries: 'Batteries',
      conditionAll: 'New & Used',
      conditionNew: 'New Only',
      conditionUsed: 'Certified Used',
      promoOnly: 'Promotional Deals',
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
    },
    supplier: {
      title: 'Store & Supplier Ecosystem Portal',
      subtitle:
        'Manage component inventory (new & used), launch promotional offers, and fulfill smart-matched orders and field service requests.',
      inventoryTitle: 'Live Supplier Catalog & Promotions',
      addProductTitle: 'Publish New / Used Component',
      brandLabel: 'Brand',
      modelEnLabel: 'Model Name (EN)',
      modelArLabel: 'Model Name (AR)',
      categoryLabel: 'Category',
      conditionLabel: 'Condition',
      priceLabel: 'Price ($)',
      promoLabel: 'Promo Discount (%)',
      warrantyLabel: 'Warranty (Years)',
      specPowerLabel: 'Rating (W or Ah)',
      addProductBtn: 'Publish to Marketplace',
      incomingOrders: 'Smart-Matched Purchase Orders',
      serviceQueue: 'Field Technician Dispatch Queue',
      acceptJob: 'Accept Request',
      markCompleted: 'Mark Completed',
      togglePromo: 'Toggle 10% Promo',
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
    },
    footer: {
      universityNote:
        'Cordoba Private University — Faculty of Engineering, Dept. of Informatics Engineering (2026–2027)',
      credits: 'Prepared by Zakaria Bakir & Hassan Mkhallati · Supervised by Dr. Eng. Kinan Samaan',
      rights: 'SunCell Solar Energy & Supplies Platform',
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
    },
    global: {
      langToggle: 'English',
      lightMode: 'نهاري',
      darkMode: 'ليلي',
      primaryCta: 'صمّم منظومتك',
      askAssistant: 'المساعد التقني',
    },
    overview: {
      heroHeadline: 'هندسة الطاقة الشمسية الذكية من مخطط منزلك إلى الرعاية اليومية بالطقس.',
      heroSubhead:
        'صمّم منظومتك الشمسية المستقلة بصرياً عبر الغرف والأجهزة، وحسّن العتاد ضمن ميزانيتك بدقة خوارزمية MCKP، وتواصل مع الموردين والفنيين المعتمدين، واحمِ بطارياتك بتنبيهات الطقس الاستباقية.',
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
      benchmarkTitle: 'كيف تسد منصة صن سيل الفجوة الهندسية',
      benchmarkSub:
        'دمج التصميم البصري للغرف مع معادلات المنظومات المستقلة، وتحسين الميزانية، وسوق القطع والفنيين المحلي.',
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
      title: 'سوق الطاقة الشمسية والفنيون المعتمدون',
      subtitle:
        'تصفح القطع الجديدة والمستعملة المفحوصة من الموردين المحليين، استفد من العروض الترويجية، واحجز فني تركيب معتمد.',
      smartMatchBanner: 'مطابقة ذكية جاهزة من نتائج MCKP',
      smartMatchCta: 'إضافة التوليفة المثلى للسلة',
      filterAll: 'كل القطع',
      filterPanels: 'الألواح',
      filterInverters: 'العواكس',
      filterBatteries: 'البطاريات',
      conditionAll: 'جديد ومستعمل',
      conditionNew: 'جديد فقط',
      conditionUsed: 'مستعمل مفحوص',
      promoOnly: 'عروض ترويجية',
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
    },
    supplier: {
      title: 'بوابة المتاجر والموردين والفنيين',
      subtitle:
        'إدارة مخزون القطع الجديدة والمستعملة، إطلاق العروض الترويجية، ومتابعة طلبات المطابقة الذكية ومهام الصيانة.',
      inventoryTitle: 'كتالوج الموردين والعروض الفعالة',
      addProductTitle: 'نشر قطعة جديدة أو مستعملة',
      brandLabel: 'الشركة المصنعة',
      modelEnLabel: 'اسم الموديل (إنكليزي)',
      modelArLabel: 'اسم الموديل (عربي)',
      categoryLabel: 'الفئة',
      conditionLabel: 'الحالة',
      priceLabel: 'السعر ($)',
      promoLabel: 'نسبة الخصم (%)',
      warrantyLabel: 'الضمان (سنوات)',
      specPowerLabel: 'السعة / الاستطاعة (واط أو أمبير)',
      addProductBtn: 'نشر في السوق',
      incomingOrders: 'طلبات الشراء والمطابقة الذكية',
      serviceQueue: 'طلبات التركيب والصيانة الواردة',
      acceptJob: 'قبول الطلب',
      markCompleted: 'تعيين كمكتمل',
      togglePromo: 'تفعيل خصم 10%',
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
    },
    footer: {
      universityNote: 'جامعة قرطبة الخاصة — كلية الهندسة، قسم الهندسة المعلوماتية (2026–2027)',
      credits: 'إعداد: زكريا بكير وحسن مخللاتي · إشراف: د. م. كنان سمعان',
      rights: 'منصة صن سيل لإدارة منظومات الطاقة الشمسية',
    },
  },
};
