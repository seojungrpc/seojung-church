import data from '../data/images.json';

/** 관리자 화면 '사진 관리'에서 정하는 사진 위치(%)·비율 — 컴퓨터/휴대폰 따로 */
export interface FocusSetting { x?: number; y?: number; ratio?: string; }
export interface Slide { image: string; alt?: string; caption?: string; pc?: FocusSetting; mobile?: FocusSetting; }

export const imageData: any = data;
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

// 0~100 사이 숫자로 (비어 있으면 기본값)
function pct(v: unknown, d: number): number {
  if (v === '' || v === null || v === undefined) return d;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : d;
}

/** 사진에서 보여줄 지점 → CSS object-position 값 (예: "50% 30%") */
export function focusOf(f: FocusSetting | undefined, defY = 50): string {
  return `${pct(f?.x, 50)}% ${pct(f?.y, defY)}%`;
}

/** "16/9", "3:1" 같은 비율 → CSS aspect-ratio 값. '기본(auto)'이나 잘못된 값이면 '' */
export function ratioOf(f: FocusSetting | undefined): string {
  const m = String(f?.ratio ?? '').trim().match(/^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/);
  return m && Number(m[1]) > 0 && Number(m[2]) > 0 ? `${m[1]} / ${m[2]}` : '';
}

export interface HeroLook { posPc: string; posMobile: string; ratioPc: string; ratioMobile: string; }

export function pageImages(key: string): { hero: string; gallery: string[]; look: HeroLook } {
  const p = ((data as any).pages ?? {})[key] ?? {};
  const gallery = Array.isArray(p.gallery)
    ? p.gallery.map((g: any) => (typeof g === 'string' ? g : g?.image)).filter(Boolean)
    : [];
  const look: HeroLook = {
    posPc: focusOf(p.heroPc, 30),
    posMobile: focusOf(p.heroMobile, 30),
    ratioPc: ratioOf(p.heroPc),
    ratioMobile: ratioOf(p.heroMobile),
  };
  return { hero: p.hero || '', gallery, look };
}
