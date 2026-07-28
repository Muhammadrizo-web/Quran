import { useEffect, useMemo, useState } from 'react';

export interface PrayerTime {
  key: string;
  name: string;
  time: string; // "HH:MM"
}

const PRAYER_LABELS: Record<string, string> = {
  Fajr: 'Фаджр',
  Dhuhr: 'Зухр',
  Asr: 'Аср',
  Maghrib: 'Магриб',
  Isha: 'Иша',
};

const MAIN_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// Ташкент используется как запасной город, если геолокация недоступна/запрещена
const FALLBACK_LOCATION = { lat: 41.2995, lon: 69.2401, city: 'Ташкент' };

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const usePrayerTimes = () => {
  const [prayers, setPrayers] = useState<PrayerTime[]>([]);
  const [city, setCity] = useState(FALLBACK_LOCATION.city);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  // Пересчитываем "ближайший намаз" раз в минуту без новых запросов к API
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchTimings = async (lat: number, lon: number, cityLabel: string) => {
      try {
        const d = new Date();
        const dateStr = `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
        const res = await fetch(
          `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${lat}&longitude=${lon}&method=2`
        );
        if (!res.ok) throw new Error('bad response');
        const json = await res.json();
        const timings = json?.data?.timings;
        if (!timings) throw new Error('no timings in response');

        const list: PrayerTime[] = MAIN_PRAYERS.map((key) => ({
          key,
          name: PRAYER_LABELS[key],
          time: String(timings[key]).slice(0, 5),
        }));

        if (!cancelled) {
          setPrayers(list);
          setCity(cityLabel);
          setLoading(false);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError('Не удалось определить время намаза');
          setLoading(false);
        }
      }
    };

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchTimings(pos.coords.latitude, pos.coords.longitude, 'Моё местоположение'),
        // отказано в доступе к геолокации — используем город по умолчанию
        () => fetchTimings(FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lon, FALLBACK_LOCATION.city),
        { timeout: 8000, maximumAge: 3_600_000 }
      );
    } else {
      fetchTimings(FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lon, FALLBACK_LOCATION.city);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const { current, next } = useMemo(() => {
    if (prayers.length === 0) {
      return { current: null as PrayerTime | null, next: null as PrayerTime | null };
    }
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    let currentPrayer: PrayerTime | null = null;
    let nextPrayer: PrayerTime | null = null;

    for (const p of prayers) {
      if (toMinutes(p.time) <= nowMinutes) {
        currentPrayer = p;
      } else if (!nextPrayer) {
        nextPrayer = p;
      }
    }
    // После Иша следующий намаз — завтрашний Фаджр
    if (!nextPrayer) nextPrayer = prayers[0];
    if (!currentPrayer) currentPrayer = prayers[prayers.length - 1];

    return { current: currentPrayer, next: nextPrayer };
  }, [prayers, now]);

  return { prayers, current, next, city, loading, error };
};
