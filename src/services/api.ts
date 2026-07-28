const BASE_URL = 'https://api.alquran.cloud/v1';

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  translation?: string;
  audio?: string;
}

export interface SurahDetail extends Surah {
  ayahs: Ayah[];
}

export const getSurahs = async (): Promise<Surah[]> => {
  const response = await fetch(`${BASE_URL}/surah`);
  if (!response.ok) throw new Error('Failed to fetch surahs');
  const data = await response.json();
  return data.data;
};

export interface AyahSearchResult {
  number: number;
  numberInSurah: number;
  text: string;
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
}

export const searchAyahs = async (
  keyword: string,
  editionId: string = 'ru.kuliev'
): Promise<AyahSearchResult[]> => {
  const q = keyword.trim();
  if (!q) return [];

  const response = await fetch(`${BASE_URL}/search/${encodeURIComponent(q)}/all/${editionId}`);
  if (!response.ok) {
    if (response.status === 404) return []; // API возвращает 404, если совпадений нет
    throw new Error('Не удалось выполнить поиск');
  }
  const data = await response.json();
  const matches = data?.data?.matches ?? [];

  return matches.map((m: any) => ({
    number: m.number,
    numberInSurah: m.numberInSurah,
    text: m.text,
    surahNumber: m.surah?.number,
    surahName: m.surah?.englishName ?? m.surah?.name,
    surahEnglishName: m.surah?.englishName,
  }));
};

export const getSurahDetail = async (
  id: string,
  translationId: string = 'ru.kuliev',
  reciterId: string = 'ar.alafasy'
): Promise<SurahDetail> => {
  const [surahRes, transRes, audioRes] = await Promise.all([
    fetch(`${BASE_URL}/surah/${id}/quran-uthmani`),
    fetch(`${BASE_URL}/surah/${id}/${translationId}`),
    fetch(`${BASE_URL}/surah/${id}/${reciterId}`)
  ]);

  if (!surahRes.ok) throw new Error('Failed to fetch surah text');

  const surahData = await surahRes.json();

  let translationAyahs: { text: string }[] = [];
  if (transRes.ok) {
    const transData = await transRes.json();
    translationAyahs = transData?.data?.ayahs ?? [];
  }

  let audioAyahs: { audio: string }[] = [];
  if (audioRes.ok) {
    const audioData = await audioRes.json();
    audioAyahs = audioData?.data?.ayahs ?? [];
  }

  // Вырезаем Басмалю для всех сур, кроме 1 и 9
  const BISMILLAH_REGEX = /^بِسْمِ\s+[\u0600-\u06FF]+\s+[\u0600-\u06FF]+\s+[\u0600-\u06FF]+\s*/;

  const processedAyahs = surahData.data.ayahs.map((ayah: Ayah, index: number) => {
    let cleanText = ayah.text;

    if (Number(id) !== 1 && Number(id) !== 9 && index === 0) {
      cleanText = cleanText.replace(BISMILLAH_REGEX, '').trim();
    }

    // Гарантируем HTTPS-ссылку на аудиофайл
    const rawAudio = audioAyahs[index]?.audio;
    const secureAudio = rawAudio
      ? rawAudio.replace('http://', 'https://')
      : `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`;

    return {
      ...ayah,
      text: cleanText,
      translation: translationAyahs[index]?.text ?? '',
      audio: secureAudio,
    };
  });

  return {
    ...surahData.data,
    ayahs: processedAyahs,
  };
};