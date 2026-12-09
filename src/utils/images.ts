import data from '../data/images.json';
import { videoOf, type VideoSource } from './video';

/** 관리자 화면 '사진 관리'에서 정하는 사진 위치(%)·비율 — 컴퓨터/휴대폰 따로 */
export interface FocusSetting { x?: number; y?: number; ratio?: string; }
export interface Slide {
  image: string; alt?: string; caption?: string;
  pcX?: number; pcY?: number; mobileX?: number; mobileY?: number;
  videoUrl?: string; videoFile?: string; // 이 슬라이드에 연결한 영상 (선택)
  pc?: FocusSetting; mobile?: FocusSetting; // 이전 형식도 읽음
}

/** 대문 슬라이드 한 장의 컴퓨터/휴대폰 위치 */
export function slideFocus(s: Slide): { pc: string; mobile: string } {
  return {
    pc: focusOf({ x: s.pcX ?? s.pc?.x, y: s.pcY ?? s.pc?.y }),
    mobile: focusOf({ x: s.mobileX ?? s.mobile?.x, y: s.mobileY ?? s.mobile?.y }),
  };
}

export const imageData: any = data;
// 사진이나 영상 중 하나라도 있는 슬라이드만
export const homeSlides: Slide[] = ((data as any).homeSlides ?? []).filter(
  (s: Slide) => s && (s.image || videoOf(s.videoUrl, s.videoFile)),
);

/** 메인 슬라이드 전체 비율 (컴퓨터/휴대폰). '기본'이면 '' → 화면 높이에 맞춤 */
export const slideRatio = {
  pc: ratioOf({ ratio: (data as any).slidePcRatio }),
  mobile: ratioOf({ ratio: (data as any).slideMobileRatio }),
};

/** 슬라이드에 연결된 영상 (없으면 null) */
export const slideVideo = (s: Slide): VideoSource | null => videoOf(s.videoUrl, s.videoFile, s.caption || s.alt);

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

export interface PageVideo { video: VideoSource; title: string; poster: string; }

export function pageImages(key: string): {
  hero: string; gallery: string[]; look: HeroLook; heroVideo: VideoSource | null; videos: PageVideo[];
} {
  const p = ((data as any).pages ?? {})[key] ?? {};
  const gallery = Array.isArray(p.gallery)
    ? p.gallery.map((g: any) => (typeof g === 'string' ? g : g?.image)).filter(Boolean)
    : [];
  const pc = { x: p.heroPcX ?? p.heroPc?.x, y: p.heroPcY ?? p.heroPc?.y, ratio: p.heroPcRatio ?? p.heroPc?.ratio };
  const mo = { x: p.heroMobileX ?? p.heroMobile?.x, y: p.heroMobileY ?? p.heroMobile?.y, ratio: p.heroMobileRatio ?? p.heroMobile?.ratio };
  const look: HeroLook = {
    posPc: focusOf(pc, 30),
    posMobile: focusOf(mo, 30),
    ratioPc: ratioOf(pc),
    ratioMobile: ratioOf(mo),
  };
  const heroVideo = videoOf(p.heroVideoUrl, p.heroVideoFile);
  const videos: PageVideo[] = (Array.isArray(p.videos) ? p.videos : [])
    .map((v: any) => {
      const video = videoOf(v?.url, v?.file, v?.title);
      return video ? { video, title: v?.title || '', poster: v?.poster ? safeUrl(v.poster) : '' } : null;
    })
    .filter(Boolean) as PageVideo[];
  return { hero: p.hero || '', gallery, look, heroVideo, videos };
}
