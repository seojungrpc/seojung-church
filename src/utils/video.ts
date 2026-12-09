// 동영상 — 유튜브 주소 또는 직접 올린 영상 파일

// 한글·공백 파일명도 안전한 주소로 (images.ts 의 safeUrl 과 같음 — 서로 불러오지 않게 따로 둠)
function safeUrl(u: string): string {
  try { return encodeURI(decodeURI(u)); } catch { return encodeURI(u); }
}

export type VideoSource =
  | { kind: 'youtube'; id: string; title?: string }
  | { kind: 'file'; src: string; title?: string };

const ID = /^[\w-]{11}$/;

/** 여러 형태의 유튜브 주소에서 영상 ID(11자리) 추출. 유튜브가 아니면 '' */
export function youtubeId(input?: string): string {
  const s = String(input ?? '').trim();
  if (!s) return '';
  if (ID.test(s)) return s;
  try {
    const url = new URL(s.startsWith('http') ? s : `https://${s}`);
    const host = url.hostname.replace(/^(www|m|music)\./, '');
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? '';
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = url.searchParams.get('v') ?? '';
      if (!id) id = url.pathname.match(/\/(?:embed|shorts|live|v)\/([\w-]{11})/)?.[1] ?? '';
    }
    return ID.test(id) ? id : '';
  } catch {
    return '';
  }
}

/** 유튜브 주소가 있으면 유튜브, 없으면 영상 파일. 둘 다 없으면 null */
export function videoOf(url?: string, file?: string, title?: string): VideoSource | null {
  const id = youtubeId(url);
  if (id) return { kind: 'youtube', id, title };
  if (file && String(file).trim()) return { kind: 'file', src: safeUrl(String(file).trim()), title };
  return null;
}

/** 유튜브 썸네일 (고화질 → 없으면 VideoModal 스크립트가 보통 화질로 바꿈) */
export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
export const ytWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** 재생 버튼에 붙일 속성 (누르면 VideoModal 창에서 재생, 스크립트가 없으면 링크로 열림) */
export function playAttrs(v: VideoSource) {
  return v.kind === 'youtube'
    ? { href: ytWatch(v.id), 'data-video-yt': v.id, 'data-video-title': v.title || '' }
    : { href: v.src, 'data-video-src': v.src, 'data-video-title': v.title || '' };
}
