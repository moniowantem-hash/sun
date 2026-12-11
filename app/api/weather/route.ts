import { NextRequest, NextResponse } from 'next/server';
import { computeWeatherForecast } from '@/lib/solar-engine';

const CITY_COORDS: Record<string, { lat: number; lon: number }> = {
  Damascus: { lat: 33.5138, lon: 36.2765 },
  Aleppo: { lat: 36.2021, lon: 37.1343 },
  Homs: { lat: 34.7324, lon: 36.7137 },
  Latakia: { lat: 35.5317, lon: 35.7901 },
  Tartus: { lat: 34.889, lon: 35.8866 },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get('city') || 'Damascus';
  const scenarioParam = searchParams.get('scenario');
  const scenario: 'live' | 'cloudy' | 'storm' =
    scenarioParam === 'storm'
      ? 'storm'
      : scenarioParam === 'live'
      ? 'live'
      : 'cloudy';
  const baseWh = Math.max(1500, Number(searchParams.get('baseWh') || '6000'));

  const openWeatherKey = process.env.OPENWEATHER_API_KEY;
  if (openWeatherKey && scenario === 'live' && CITY_COORDS[city]) {
    try {
      const { lat, lon } = CITY_COORDS[city];
      const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${openWeatherKey}`;
      const res = await fetch(url, { next: { revalidate: 1800 } });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.list) ? data.list : [];
        const dailyBuckets = [0, 8, 16, 24, 32]
          .map((idx) => list[idx])
          .filter(Boolean);

        if (dailyBuckets.length >= 3) {
          const alpha = 0.72;
          const forecast = dailyBuckets.map((entry, idx) => {
            const cloudCoverPct = Math.round(entry?.clouds?.all ?? 15);
            const tempC = Math.round(entry?.main?.temp ?? 25);
            const windMs = Number((entry?.wind?.speed ?? 3.0).toFixed(1));
            const condition =
              cloudCoverPct > 75
                ? 'storm'
                : cloudCoverPct > 55
                ? 'overcast'
                : cloudCoverPct > 25
                ? 'partly_cloudy'
                : 'clear';
            const ghiWm2 = Math.round(920 * (1 - (cloudCoverPct / 100) * 0.72));
            const forecastYieldWh = Math.max(
              0,
              Math.round(baseWh * (1 - (cloudCoverPct / 100) * alpha))
            );
            return {
              dayLabelEn: idx === 0 ? 'Today' : idx === 1 ? 'Day 2' : `Day ${idx + 1}`,
              dayLabelAr: idx === 0 ? 'اليوم' : idx === 1 ? 'غداً' : `اليوم ${idx + 1}`,
              condition,
              cloudCoverPct,
              tempC,
              windMs,
              ghiWm2,
              dniWm2: Math.round(ghiWm2 * 0.8),
              forecastYieldWh,
            };
          });
          return NextResponse.json({ source: 'openweathermap', forecast });
        }
      }
    } catch {
      // Fallback cleanly to regional irradiance model
    }
  }

  const forecast = computeWeatherForecast(city, scenario, baseWh);
  return NextResponse.json({ source: 'suncell-irradiance-model', forecast });
}
