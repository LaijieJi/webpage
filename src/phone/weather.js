// Valencia's weather for the phone's widget, from Open-Meteo (free, no key, no
// cookies; the request carries only the city's coordinates). Kept for 30 minutes.
const URL_ =
  'https://api.open-meteo.com/v1/forecast?latitude=39.47&longitude=-0.38' +
  '&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min' +
  '&timezone=Europe%2FMadrid&forecast_days=1';
const KEY = 'weather:valencia';
const FRESH = 30 * 60 * 1000;

// WMO weather codes, as the iPhone's widget words them
export function describe(code, day = true) {
  if (code === 0) return { label: day ? 'Sunny' : 'Clear', icon: day ? 'sun' : 'moon' };
  if (code === 1 || code === 2) return { label: code === 1 ? 'Mostly Clear' : 'Partly Cloudy', icon: day ? 'sun-cloud' : 'moon-cloud' };
  if (code === 3) return { label: 'Cloudy', icon: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'rain' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { label: code >= 80 ? 'Showers' : 'Rain', icon: 'rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Snow', icon: 'snow' };
  if (code >= 95 && code <= 99) return { label: 'Thunderstorms', icon: 'storm' };
  return { label: 'Cloudy', icon: 'cloud' };
}

// { temp, high, low, code, day } or null when it can't be had (offline, blocked)
export async function valenciaWeather() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (kept && Date.now() - kept.at < FRESH) return kept.w;
  } catch { /* storage off: just ask */ }
  try {
    const res = await fetch(URL_, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const d = await res.json();
    const w = {
      temp: Math.round(d.current.temperature_2m),
      code: d.current.weather_code,
      day: d.current.is_day === 1,
      high: Math.round(d.daily.temperature_2m_max[0]),
      low: Math.round(d.daily.temperature_2m_min[0])
    };
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), w })); } catch { /* fine */ }
    return w;
  } catch {
    return null;
  }
}
