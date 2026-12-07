import data from '../data/images.json';

export interface Slide { image: string; alt?: string; caption?: string; }

export const homeSlides: Slide[] = (data as any).homeSlides ?? [];

// 대문 슬라이드 넘김 간격(초) — 관리자 화면 '사진 관리'에서 설정. 없으면 7초
const rawSeconds = Number((data as any).slideSeconds);
export const slideSeconds: number =
  Number.isFinite(rawSeconds) && rawSeconds >= 3 ? Math.min(rawSeconds, 30) : 7;

// 한글·공백이 들어간 파일명도 안전한 주소로 (이미 인코딩된 주소는 그대로)
export function safeUrl(u?: string): string {
  if (!u) return '';
  try { return encodeURI(decodeURI(u)); } catch { return encodeURI(u); }
}

export function pageImages(key: string): { hero: string; gallery: string[] } {
  const p = ((data as any).pages ?? {})[key] ?? {};
  const gallery = Array.isArray(p.gallery)
    ? p.gallery.map((g: any) => (typeof g === 'string' ? g : g?.image)).filter(Boolean)
    : [];
  return { hero: p.hero || '', gallery };
}
