import { jsPDF } from 'jspdf';
import { computeArchitecturalSummary } from './architecture-geometry';
import {
  AdvancedSolarParams,
  BalconyNode,
  FacilityType,
  MckpSolution,
  RoiResult,
  RoomNode,
  SystemSizingResult,
  WallOpening,
} from './types';

export interface PdfReportPayload {
  projectName: string;
  facilityType: FacilityType;
  rooms: RoomNode[];
  openings?: WallOpening[];
  balconies?: BalconyNode[];
  params: AdvancedSolarParams;
  sizing: SystemSizingResult;
  mckp: MckpSolution | null;
  roi: RoiResult | null;
}

export function exportEngineeringPdf(payload: PdfReportPayload): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 48;

  const addLine = (text: string, size = 10.5, bold = false, color: [number, number, number] = [7, 30, 61]) => {
    if (y > 770) {
      doc.addPage();
      y = 48;
    }
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const wrapped = doc.splitTextToSize(text, pageWidth - 96);
    doc.text(wrapped, 48, y);
    y += wrapped.length * (size * 1.38) + 4;
  };

  // Header Banner
  doc.setFillColor(7, 30, 61);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setTextColor(255, 154, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('SunCell — Solar Engineering & Feasibility Report', 48, 42);
  doc.setTextColor(240, 245, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Project: ${payload.projectName}  |  Facility: ${payload.facilityType.toUpperCase()}  |  Generated: ${new Date().toISOString().slice(0, 10)}`,
    48,
    64
  );

  y = 112;

  addLine('1. Engineering Sizing Summary (Off-Grid Stand-Alone Equations)', 13, true);
  addLine(
    `Daily Energy Consumption: ${(payload.sizing.eTotalWh / 1000).toFixed(2)} kWh/day  (Day: ${(payload.sizing.eDayWh / 1000).toFixed(2)} kWh | Night: ${(payload.sizing.eNightWh / 1000).toFixed(2)} kWh)`
  );
  addLine(
    `Continuous Peak Power: ${payload.sizing.pPeakW} W  |  Surge Peak Estimate: ${payload.sizing.pSurgePeakW} W`
  );
  addLine(
    `Required PV Array: ${payload.sizing.requiredPvW} W (~${payload.sizing.recommendedPanels550W} x 550W panels, Roof Limit: ${payload.sizing.maxPanelsByRoof} panels)`
  );
  addLine(
    `Required Battery Bank: ${payload.sizing.requiredBatteryAh} Ah @ ${payload.params.systemVoltage}V (DoD ${(payload.params.batteryDoD * 100).toFixed(0)}%, Autonomy ${payload.params.autonomyDays} day)`
  );
  addLine(
    `Perez Plane-of-Array Peak Irradiance: ${payload.sizing.perezPOA} W/m2  |  Est. Cell Temp: ${payload.sizing.cellTempC} C (Thermal Derating: -${payload.sizing.thermalDeratingPct}%)`
  );

  y += 10;
  addLine('2. Room-by-Room Electrical Load Breakdown', 13, true);
  for (const room of payload.rooms) {
    const roomWh = room.appliances.reduce(
      (sum, a) => sum + a.runWatts * a.quantity * (a.dayHours + a.nightHours),
      0
    );
    addLine(
      `• ${room.nameEn} [${room.widthM.toFixed(1)}m x ${room.heightM.toFixed(1)}m = ${(
        room.widthM * room.heightM
      ).toFixed(1)} m2] (${(roomWh / 1000).toFixed(2)} kWh/day)`,
      11,
      true
    );
    if (room.appliances.length === 0) {
      addLine('   - No appliances configured', 9.5, false, [100, 116, 139]);
    } else {
      for (const app of room.appliances) {
        addLine(
          `   - ${app.quantity}x ${app.nameEn}: ${app.runWatts}W (Surge ${app.surgeWatts}W) | Day ${app.dayHours}h, Night ${app.nightHours}h`,
          9.5,
          false,
          [51, 65, 85]
        );
      }
    }
  }

  const openings = payload.openings ?? [];
  const balconies = payload.balconies ?? [];
  const archSummary = computeArchitecturalSummary(payload.rooms, openings, balconies);

  y += 10;
  addLine('3. Architectural Openings, Balconies & Daylight Schedule', 13, true);
  addLine(
    `Interior Room Area: ${archSummary.roomsAreaM2} m2  |  Exterior Balcony/Veranda Area: ${archSummary.balconiesAreaM2} m2  |  Window Glazing: ${archSummary.glazingAreaM2} m2 (${archSummary.naturalLightRatioPct}% glazing ratio)`
  );
  if (openings.length > 0) {
    for (const op of openings) {
      const host = payload.rooms.find((r) => r.id === op.roomId);
      addLine(
        `   - ${op.kind.toUpperCase()} (${op.subtype}) on ${host?.nameEn ?? op.roomId} [${op.wall} wall]: ${(
          op.widthM * 100
        ).toFixed(0)}cm x ${(op.heightM * 100).toFixed(0)}cm`,
        9.5,
        false,
        [51, 65, 85]
      );
    }
  }
  if (balconies.length > 0) {
    for (const bal of balconies) {
      const host = payload.rooms.find((r) => r.id === bal.roomId);
      addLine(
        `   - ${bal.nameEn} (${bal.subtype}) attached to ${host?.nameEn ?? bal.roomId} [${bal.wall} exterior]: ${bal.widthM.toFixed(
          2
        )}m x ${bal.depthM.toFixed(2)}m (${(bal.widthM * bal.depthM).toFixed(2)} m2) | Surface: ${bal.surface}, Railing: ${bal.hasRailing ? bal.railingStyle : 'none'}`,
        9.5,
        false,
        [51, 65, 85]
      );
    }
  }

  if (payload.mckp) {
    y += 10;
    addLine('4. MCKP Budget-Optimized Hardware Selection', 13, true);
    if (payload.mckp.feasible && payload.mckp.panel && payload.mckp.inverter && payload.mckp.battery) {
      addLine(
        `• Panels: ${payload.mckp.panelCount}x ${payload.mckp.panel.brand} ${payload.mckp.panel.modelEn} ($${payload.mckp.panel.priceUsd} ea)`
      );
      addLine(
        `• Inverter: 1x ${payload.mckp.inverter.brand} ${payload.mckp.inverter.modelEn} ($${payload.mckp.inverter.priceUsd})`
      );
      addLine(
        `• Batteries: ${payload.mckp.batteryCount}x ${payload.mckp.battery.brand} ${payload.mckp.battery.modelEn} ($${payload.mckp.battery.priceUsd} ea)`
      );
      addLine(
        `Total Optimized Price: $${payload.mckp.effectiveCostAfterPromoUsd.toLocaleString()}  |  Coverage: ${payload.mckp.loadCoveragePct}%  |  MCKP Score Z: ${payload.mckp.objectiveScoreZ}`,
        11,
        true,
        [254, 37, 83]
      );
    } else {
      addLine('Current budget ceiling did not yield a compatible hardware stack.', 10.5, false, [254, 37, 83]);
    }
  }

  if (payload.roi) {
    y += 10;
    addLine('5. Financial Return on Investment (ROI)', 13, true);
    addLine(
      `Monthly Savings vs. Legacy Bills: $${payload.roi.monthlySavingsUsd}/mo  |  Annual Savings: $${payload.roi.annualSavingsUsd}/yr`
    );
    addLine(
      `Estimated Payback Period: ${payload.roi.paybackYears} years  |  5-Year Cumulative Net Gain: $${payload.roi.fiveYearNetGainUsd.toLocaleString()}`
    );
  }

  y += 16;
  addLine(
    'Cordoba Private University — Faculty of Engineering, Dept. of Informatics Engineering (SunCell Platform)',
    9,
    false,
    [100, 116, 139]
  );

  doc.save(`SunCell-Solar-Report-${payload.projectName.replace(/\s+/g, '-')}.pdf`);
}
