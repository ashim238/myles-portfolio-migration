// Open-Meteo's WMO table: https://open-meteo.com/en/docs#weather_variable_documentation
const skies = {
  0: { label: 'clear sky', day: 'clear-day', night: 'clear-night' },
  1: { label: 'mainly clear', day: 'mainly-clear-day', night: 'mainly-clear-night' },
  2: { label: 'partly cloudy', day: 'partly-cloudy-day', night: 'partly-cloudy-night' },
} as const;

const conditions = {
  3:  { icon: 'overcast', label: 'overcast' },
  45: { icon: 'fog', label: 'fog' },
  48: { icon: 'fog', label: 'freezing fog' },
  51: { icon: 'drizzle', label: 'light drizzle' },
  53: { icon: 'drizzle', label: 'moderate drizzle' },
  55: { icon: 'drizzle', label: 'dense drizzle' },
  56: { icon: 'freezing-rain', label: 'light freezing drizzle' },
  57: { icon: 'freezing-rain', label: 'dense freezing drizzle' },
  61: { icon: 'rain', label: 'light rain' },
  63: { icon: 'rain', label: 'moderate rain' },
  65: { icon: 'rain', label: 'heavy rain' },
  66: { icon: 'freezing-rain', label: 'light freezing rain' },
  67: { icon: 'freezing-rain', label: 'heavy freezing rain' },
  71: { icon: 'snow', label: 'light snow' },
  73: { icon: 'snow', label: 'moderate snow' },
  75: { icon: 'snow', label: 'heavy snow' },
  77: { icon: 'snow', label: 'snow grains' },
  80: { icon: 'rain', label: 'light rain showers' },
  81: { icon: 'rain', label: 'moderate rain showers' },
  82: { icon: 'rain', label: 'violent rain showers' },
  85: { icon: 'snow', label: 'light snow showers' },
  86: { icon: 'snow', label: 'heavy snow showers' },
  95: { icon: 'thunderstorm', label: 'thunderstorm' },
  96: { icon: 'thunderstorm', label: 'thunderstorm with light hail' },
  97: { icon: 'thunderstorm', label: 'heavy thunderstorm' },
  99: { icon: 'thunderstorm', label: 'thunderstorm with heavy hail' },
} as const;

type Sky = (typeof skies)[keyof typeof skies];
type Condition = (typeof conditions)[keyof typeof conditions];
export type WeatherIconName = Sky['day' | 'night'] | Condition['icon'] | 'unavailable';
export type WeatherSymbol = { icon: WeatherIconName; label: string };

const conditionByCode: Readonly<Partial<Record<number, Condition>>> = conditions;
const unavailable: WeatherSymbol = { icon: 'unavailable', label: 'weather condition unavailable' };

export function weatherSymbolFor(
  code: number | null | undefined,
  isDay: number | null | undefined,
): WeatherSymbol {
  if (code === 0 || code === 1 || code === 2) {
    const sky = skies[code];
    if (isDay === 1) return { icon: sky.day, label: sky.label };
    if (isDay === 0) return { icon: sky.night, label: `${sky.label} at night` };
    return { icon: 'unavailable', label: sky.label };
  }
  return typeof code === 'number' ? conditionByCode[code] ?? unavailable : unavailable;
}
