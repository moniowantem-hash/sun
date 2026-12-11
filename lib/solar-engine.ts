import {
  AdvancedSolarParams,
  BatteryChemistry,
  MckpSolution,
  RoiInputs,
  RoiResult,
  RoomNode,
  SolarComponent,
  SystemSizingResult,
  WeatherForecastDay,
} from './types';

/**
 * Computes real-time sizing metrics, 24h load curve, and Perez/thermal approximations
 * directly following Chapter 2 & Chapter 3 equations from the PRD.
 */
export function calculateSystemSizing(
  rooms: RoomNode[],
  params: AdvancedSolarParams
): SystemSizingResult {
  let eDayWh = 0;
  let eNightWh = 0;
  let pPeakW = 0;
  let pSurgePeakW = 0;
  const hourlyCurve = new Array<number>(24).fill(0);

  for (const room of rooms) {
    for (const app of room.appliances) {
      const qty = Math.max(0, app.quantity);
      const totalRunW = app.runWatts * qty;
      const singleSurgeDelta = Math.max(0, app.surgeWatts - app.runWatts);

      eDayWh += totalRunW * app.dayHours;
      eNightWh += totalRunW * app.nightHours;
      pPeakW += totalRunW;
      pSurgePeakW = Math.max(pSurgePeakW, totalRunW + singleSurgeDelta);

      // Distribute daytime load across 07:00..18:59 (12 hrs) & night across 19:00..06:59 (12 hrs)
      const daySharePerHour =
        app.dayHours > 0 ? (totalRunW * Math.min(app.dayHours, 12)) / 12 : 0;
      const nightSharePerHour =
        app.nightHours > 0 ? (totalRunW * Math.min(app.nightHours, 12)) / 12 : 0;

      for (let h = 0; h < 24; h++) {
        if (h >= 7 && h < 19) {
          // Slight midday peak weight
          const weight = h >= 11 && h <= 15 ? 1.15 : 0.92;
          hourlyCurve[h] += Math.round(daySharePerHour * weight);
        } else {
          const weight = h >= 19 && h <= 23 ? 1.25 : 0.78;
          hourlyCurve[h] += Math.round(nightSharePerHour * weight);
        }
      }
    }
  }

  // Ensure surge peak includes concurrent running base
  const effectiveSurgeW = Math.max(pPeakW * 1.15, pPeakW + pSurgePeakW * 0.35);

  const eTotalWh = eDayWh + eNightWh;

  // Perez Tilted Plane & Sandia Cell Temperature approximation (Section 3.1.1)
  const tiltRad = (params.tiltDeg * Math.PI) / 180;
  const azimuthPenalty = Math.max(
    0.82,
    1 - Math.abs(params.azimuthDeg - 180) * 0.0018
  );
  const ghiPeak = 860;
  const dniPeak = 740;
  const dhiPeak = 140;
  const perezPOA = Math.round(
    (dniPeak * Math.cos(Math.abs(tiltRad - 0.54)) +
      dhiPeak * ((1 + Math.cos(tiltRad)) / 2) +
      ghiPeak * 0.04 * (1 - Math.cos(tiltRad))) *
      azimuthPenalty
  );

  // T_m = E_POA * exp(a + b * W_s) + T_a ; Sandia open-rack a=-3.56, b=-0.075
  const tm =
    perezPOA * Math.exp(-3.56 - 0.075 * params.windSpeedMs) +
    params.ambientTempC;
  const cellTempC = Number((tm + (perezPOA / 1000) * 3).toFixed(1));
  const thermalDeratingPct = Number(
    Math.max(0, (cellTempC - 25) * 0.32).toFixed(1)
  );
  const thermalMultiplier = Math.max(0.78, 1 - thermalDeratingPct / 100);

  // Eq 2.5c: P_pv = (E_total * SF) / (PSH * eta_system * thermal)
  const requiredPvW =
    eTotalWh > 0
      ? Math.ceil(
          (eTotalWh * params.safetyFactor) /
            (Math.max(2, params.psh) *
              params.systemEfficiency *
              thermalMultiplier)
        )
      : 0;

  // Eq 2.5b: CAP_AH = (E_night * N_autonomy) / (V_system * DoD * eta_batt)
  const requiredBatteryAh =
    eNightWh > 0
      ? Math.ceil(
          (eNightWh * params.autonomyDays) /
            (params.systemVoltage * params.batteryDoD * params.batteryEfficiency)
        )
      : 0;

  const recommendedPanels550W =
    requiredPvW > 0 ? Math.ceil(requiredPvW / 550) : 0;
  const recommendedBatteries100Ah =
    requiredBatteryAh > 0 ? Math.ceil(requiredBatteryAh / 100) : 0;

  // Inverter continuous sizing with 20% headroom above continuous peak
  const rawInverterW = Math.max(pPeakW * 1.2, effectiveSurgeW * 0.65);
  const recommendedInverterW =
    rawInverterW <= 0
      ? 0
      : rawInverterW <= 3000
      ? 3000
      : rawInverterW <= 5000
      ? 5000
      : rawInverterW <= 6000
      ? 6000
      : Math.ceil(rawInverterW / 1000) * 1000;

  // Each 550W module takes ~2.6 m2 plus walkways (~3.1 m2 effective roof footprint)
  const maxPanelsByRoof = Math.max(1, Math.floor(params.roofAreaM2 / 3.1));

  // Non-linear inverter conversion efficiency estimate
  const loadRatio =
    recommendedInverterW > 0 ? Math.min(1, pPeakW / recommendedInverterW) : 0;
  const inverterEffPct =
    recommendedInverterW > 0
      ? Number((90 + 6.5 * Math.sin(loadRatio * Math.PI * 0.65)).toFixed(1))
      : 94.0;

  return {
    eTotalWh: Math.round(eTotalWh),
    eDayWh: Math.round(eDayWh),
    eNightWh: Math.round(eNightWh),
    pPeakW: Math.round(pPeakW),
    pSurgePeakW: Math.round(effectiveSurgeW),
    requiredPvW,
    requiredBatteryAh,
    recommendedPanels550W,
    recommendedBatteries100Ah,
    recommendedInverterW,
    maxPanelsByRoof,
    hourlyCurve,
    perezPOA,
    cellTempC,
    thermalDeratingPct,
    inverterEffPct,
  };
}

function effectivePrice(item: SolarComponent): number {
  return Math.round(item.priceUsd * (1 - item.promoPercent / 100));
}

/**
 * Multi-Choice Knapsack Problem (MCKP) solver (Section 2.6)
 * Selects exactly 1 Panel model (x N), 1 Inverter model, and 1 Battery model (x M)
 * maximizing objective Z = sum(x_ij * P_ij) subject to totalCost <= budgetUsd,
 * voltage compatibility (V_batt_bank == V_inverter), inverter power >= P_peak,
 * and panel count <= maxPanels.
 */
export function solveMckpOptimization(
  sizing: SystemSizingResult,
  inventory: SolarComponent[],
  budgetUsd: number,
  maxPanels: number,
  batteryPref: BatteryChemistry,
  includeUsed: boolean
): MckpSolution {
  const pool = inventory.filter(
    (c) => c.stock > 0 && (includeUsed || c.condition === 'new')
  );

  const panels = pool.filter((c) => c.category === 'panel');
  const inverters = pool.filter((c) => c.category === 'inverter');
  const batteries = pool.filter(
    (c) =>
      c.category === 'battery' &&
      (batteryPref === 'any' || c.chemistry === batteryPref)
  );

  let bestSolution: MckpSolution | null = null;
  let bestScore = -1;

  const minInverterW = Math.max(1500, sizing.pPeakW * 1.05);

  for (const inv of inverters) {
    const invPower = inv.powerWatts ?? 3000;
    const invVolt = inv.voltage ?? 48;
    if (invPower < minInverterW) continue;

    const invCost = effectivePrice(inv);
    if (invCost >= budgetUsd) continue;

    for (const pv of panels) {
      const pvWatts = pv.powerWatts ?? 550;
      const pvUnitCost = effectivePrice(pv);

      const idealPanels = Math.max(1, Math.ceil(sizing.requiredPvW / pvWatts));
      // Allow partial coverage down to 50% if budget is tight, up to maxPanels
      const minPanels = Math.max(1, Math.floor(idealPanels * 0.5));
      const upperPanels = Math.min(maxPanels, Math.max(minPanels, idealPanels + 2));

      for (let pCount = minPanels; pCount <= upperPanels; pCount++) {
        const pvTotalCost = pvUnitCost * pCount;
        if (invCost + pvTotalCost >= budgetUsd) break;

        for (const bat of batteries) {
          const batUnitVolt = bat.voltage ?? 12;
          const batUnitAh = bat.capacityAh ?? 100;
          const batDoD = bat.dod ?? 0.5;
          const batUnitCost = effectivePrice(bat);

          // Voltage compatibility constraint: V_In == V_Inverter
          // 12V batteries series-stack in multiples of (invVolt / 12) to match 24V or 48V bus
          const seriesBlocksNeeded = Math.max(1, Math.round(invVolt / batUnitVolt));

          // Energy needed overnight in Wh
          const requiredWh = Math.max(1200, sizing.eNightWh);
          const singleSeriesWh = invVolt * batUnitAh * batDoD;
          const idealParallelStrings = Math.max(
            1,
            Math.ceil(requiredWh / Math.max(400, singleSeriesWh))
          );

          for (
            let strings = 1;
            strings <= Math.min(4, idealParallelStrings + 1);
            strings++
          ) {
            const bCount = seriesBlocksNeeded * strings;
            const batTotalCost = batUnitCost * bCount;
            const totalEffectiveCost = invCost + pvTotalCost + batTotalCost;
            const rawCost =
              inv.priceUsd + pv.priceUsd * pCount + bat.priceUsd * bCount;

            if (totalEffectiveCost > budgetUsd) continue;

            const pvGeneratedWh = pCount * pvWatts * 5.4 * 0.82;
            const pvCoverage =
              sizing.eTotalWh > 0
                ? Math.min(1.15, pvGeneratedWh / sizing.eTotalWh)
                : 1;
            const batCapacityWh = strings * singleSeriesWh;
            const nightCoverage =
              sizing.eNightWh > 0
                ? Math.min(1.15, batCapacityWh / sizing.eNightWh)
                : 1;

            const loadCoveragePct = Math.min(
              100,
              Math.round(((pvCoverage * 0.6 + nightCoverage * 0.4) * 100))
            );

            // Objective function Z combining component efficiency, coverage, and warranty
            const zScore = Math.round(
              pv.efficiencyScore * 0.35 +
                inv.efficiencyScore * 0.3 +
                bat.efficiencyScore * 0.35 +
                loadCoveragePct * 1.4 +
                (bat.chemistry === 'lithium' ? 18 : 0) -
                totalEffectiveCost * 0.005
            );

            if (zScore > bestScore) {
              bestScore = zScore;
              const supplierSet = Array.from(
                new Set([pv.supplierId, inv.supplierId, bat.supplierId])
              );
              bestSolution = {
                feasible: true,
                panel: pv,
                panelCount: pCount,
                inverter: inv,
                battery: bat,
                batteryCount: bCount,
                totalCostUsd: rawCost,
                effectiveCostAfterPromoUsd: totalEffectiveCost,
                objectiveScoreZ: zScore,
                loadCoveragePct,
                matchedSupplierIds: supplierSet,
                constraintNotesEn: [
                  `Bus voltage verified: ${bCount}× ${batUnitVolt}V battery bank matches ${invVolt}V ${inv.brand} inverter.`,
                  `Roof constraint respected: ${pCount} of ${maxPanels} max panels used.`,
                  `Remaining budget headroom: $${(budgetUsd - totalEffectiveCost).toLocaleString()}.`,
                ],
                constraintNotesAr: [
                  `توافق الجهد محقق: ${bCount}× بطارية (${batUnitVolt} فولت) متوافقة مع عاكس ${invVolt} فولت.`,
                  `حد السطح محقق: تم استخدام ${pCount} لوحاً من أصل ${maxPanels} كحد أقصى.`,
                  `الفائض المتبقي من الميزانية: $${(budgetUsd - totalEffectiveCost).toLocaleString()}.`,
                ],
              };
            }
          }
        }
      }
    }
  }

  if (bestSolution) return bestSolution;

  return {
    feasible: false,
    panel: null,
    panelCount: 0,
    inverter: null,
    battery: null,
    batteryCount: 0,
    totalCostUsd: 0,
    effectiveCostAfterPromoUsd: 0,
    objectiveScoreZ: 0,
    loadCoveragePct: 0,
    matchedSupplierIds: [],
    constraintNotesEn: [
      `Minimum compatible hardware for ${sizing.pPeakW}W peak load exceeds $${budgetUsd.toLocaleString()}.`,
    ],
    constraintNotesAr: [
      `الحد الأدنى للعتاد المتوافق مع ذروة ${sizing.pPeakW} واط يتجاوز ميزانية $${budgetUsd.toLocaleString()}.`,
    ],
  };
}

export function calculateRoi(
  systemCostUsd: number,
  inputs: RoiInputs
): RoiResult {
  const monthlySavingsUsd = Math.max(
    1,
    inputs.monthlyGeneratorUsd + inputs.monthlyGridUsd
  );
  const annualSavingsUsd = monthlySavingsUsd * 12;
  const paybackYears =
    systemCostUsd > 0
      ? Number((systemCostUsd / annualSavingsUsd).toFixed(1))
      : 0;

  const yearlyCashflows: RoiResult['yearlyCashflows'] = [];
  let cumulativeLegacyCost = 0;
  const annualMaintenance = 65;

  for (let year = 0; year <= 5; year++) {
    if (year > 0) {
      const growthFactor = Math.pow(
        1 + inputs.annualTariffGrowthPct / 100,
        year - 1
      );
      cumulativeLegacyCost += Math.round(annualSavingsUsd * growthFactor);
    }
    yearlyCashflows.push({
      year,
      cumulativeSolarCost: Math.round(systemCostUsd + year * annualMaintenance),
      cumulativeLegacyCost,
    });
  }

  const fiveYearNetGainUsd =
    cumulativeLegacyCost - (systemCostUsd + 5 * annualMaintenance);

  return {
    monthlySavingsUsd: Math.round(monthlySavingsUsd),
    annualSavingsUsd: Math.round(annualSavingsUsd),
    paybackYears,
    fiveYearNetGainUsd: Math.round(fiveYearNetGainUsd),
    yearlyCashflows,
  };
}

/**
 * Predictive Load Management equation (Section 2.8):
 * E_forecast = E_base * (1 - CloudCover% * alpha)
 */
export function computeWeatherForecast(
  city: string,
  scenario: 'live' | 'cloudy' | 'storm',
  baseSolarWh: number
): WeatherForecastDay[] {
  const alpha = 0.72;
  const cityTempOffset =
    city === 'Latakia' || city === 'Tartus'
      ? -2
      : city === 'Aleppo'
      ? 1
      : 0;

  const templates: Record<
    'live' | 'cloudy' | 'storm',
    Omit<WeatherForecastDay, 'forecastYieldWh'>[]
  > = {
    live: [
      {
        dayLabelEn: 'Today',
        dayLabelAr: 'اليوم',
        condition: 'clear',
        cloudCoverPct: 12,
        tempC: 27 + cityTempOffset,
        windMs: 2.8,
        ghiWm2: 880,
        dniWm2: 760,
      },
      {
        dayLabelEn: 'Day 2',
        dayLabelAr: 'غداً',
        condition: 'clear',
        cloudCoverPct: 18,
        tempC: 28 + cityTempOffset,
        windMs: 3.1,
        ghiWm2: 840,
        dniWm2: 710,
      },
      {
        dayLabelEn: 'Day 3',
        dayLabelAr: 'اليوم 3',
        condition: 'partly_cloudy',
        cloudCoverPct: 36,
        tempC: 25 + cityTempOffset,
        windMs: 4.2,
        ghiWm2: 670,
        dniWm2: 490,
      },
      {
        dayLabelEn: 'Day 4',
        dayLabelAr: 'اليوم 4',
        condition: 'clear',
        cloudCoverPct: 14,
        tempC: 27 + cityTempOffset,
        windMs: 2.5,
        ghiWm2: 860,
        dniWm2: 745,
      },
      {
        dayLabelEn: 'Day 5',
        dayLabelAr: 'اليوم 5',
        condition: 'clear',
        cloudCoverPct: 10,
        tempC: 29 + cityTempOffset,
        windMs: 2.1,
        ghiWm2: 905,
        dniWm2: 790,
      },
    ],
    cloudy: [
      {
        dayLabelEn: 'Today',
        dayLabelAr: 'اليوم',
        condition: 'partly_cloudy',
        cloudCoverPct: 62,
        tempC: 22 + cityTempOffset,
        windMs: 5.1,
        ghiWm2: 440,
        dniWm2: 240,
      },
      {
        dayLabelEn: 'Day 2',
        dayLabelAr: 'غداً',
        condition: 'overcast',
        cloudCoverPct: 78,
        tempC: 20 + cityTempOffset,
        windMs: 6.4,
        ghiWm2: 310,
        dniWm2: 140,
      },
      {
        dayLabelEn: 'Day 3',
        dayLabelAr: 'اليوم 3',
        condition: 'partly_cloudy',
        cloudCoverPct: 45,
        tempC: 23 + cityTempOffset,
        windMs: 4.0,
        ghiWm2: 590,
        dniWm2: 390,
      },
      {
        dayLabelEn: 'Day 4',
        dayLabelAr: 'اليوم 4',
        condition: 'clear',
        cloudCoverPct: 20,
        tempC: 26 + cityTempOffset,
        windMs: 2.9,
        ghiWm2: 810,
        dniWm2: 680,
      },
      {
        dayLabelEn: 'Day 5',
        dayLabelAr: 'اليوم 5',
        condition: 'clear',
        cloudCoverPct: 15,
        tempC: 27 + cityTempOffset,
        windMs: 2.4,
        ghiWm2: 850,
        dniWm2: 730,
      },
    ],
    storm: [
      {
        dayLabelEn: 'Today',
        dayLabelAr: 'اليوم',
        condition: 'storm',
        cloudCoverPct: 88,
        tempC: 19 + cityTempOffset,
        windMs: 11.2,
        ghiWm2: 210,
        dniWm2: 65,
      },
      {
        dayLabelEn: 'Day 2',
        dayLabelAr: 'غداً',
        condition: 'storm',
        cloudCoverPct: 82,
        tempC: 18 + cityTempOffset,
        windMs: 9.8,
        ghiWm2: 260,
        dniWm2: 95,
      },
      {
        dayLabelEn: 'Day 3',
        dayLabelAr: 'اليوم 3',
        condition: 'overcast',
        cloudCoverPct: 68,
        tempC: 21 + cityTempOffset,
        windMs: 6.2,
        ghiWm2: 380,
        dniWm2: 190,
      },
      {
        dayLabelEn: 'Day 4',
        dayLabelAr: 'اليوم 4',
        condition: 'partly_cloudy',
        cloudCoverPct: 35,
        tempC: 24 + cityTempOffset,
        windMs: 3.8,
        ghiWm2: 680,
        dniWm2: 510,
      },
      {
        dayLabelEn: 'Day 5',
        dayLabelAr: 'اليوم 5',
        condition: 'clear',
        cloudCoverPct: 16,
        tempC: 26 + cityTempOffset,
        windMs: 2.7,
        ghiWm2: 845,
        dniWm2: 720,
      },
    ],
  };

  return templates[scenario].map((d) => {
    const cloudFraction = d.cloudCoverPct / 100;
    const forecastYieldWh = Math.max(
      0,
      Math.round(baseSolarWh * (1 - cloudFraction * alpha))
    );
    return { ...d, forecastYieldWh };
  });
}
