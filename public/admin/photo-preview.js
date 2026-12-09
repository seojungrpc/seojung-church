/* ============================================================
   관리자 화면 › 사진 › 사진 관리 — 오른쪽 '미리 보기' 칸
   큰 모니터 · 노트북 · 휴대폰에서 사진이 어떻게 잘리는지 바로 보여 줌
   (사이트의 실제 계산식과 같음: Slideshow.astro, PageHero.astro)
   ============================================================ */
(function () {
  var CMS = window.CMS;
  if (!CMS || !CMS.React || !CMS.registerPreviewTemplate) return;
  var h = CMS.React.createElement;

  var SCREENS = [
    { key: 'mon', label: '큰 모니터', note: '화면 가로 2560', dev: 'pc', W: 2560, VH: 1300 },
    { key: 'lap', label: '노트북', note: '화면 가로 1440', dev: 'pc', W: 1440, VH: 780 },
    { key: 'phone', label: '휴대폰', note: '', dev: 'm', W: 390, VH: 780 },
  ];
  var PAGES = [
    ['about', '소개'], ['beliefs', '신앙고백'], ['worship', '예배'], ['sermons', '설교'],
    ['news', '소식'], ['resources', '자료 · 개혁장로교회 역사'], ['visit', '오시는 길'],
  ];
  var RATIO_NAMES = { auto: '기본', '4/1': '4:1', '3/1': '3:1', '21/9': '21:9', '2/1': '2:1', '16/9': '16:9', '3/2': '3:2', '4/3': '4:3', '1/1': '1:1', '4/5': '4:5', '3/4': '3:4', '2/3': '2:3' };

  function clamp(min, v, max) { return Math.min(max, Math.max(min, v)); }
  function pct(v, d) {
    if (v === '' || v === null || v === undefined) return d;
    var n = Number(v);
    return isFinite(n) ? clamp(0, Math.round(n), 100) : d;
  }
  function ratioNum(r) {
    var m = String(r || '').match(/^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/);
    return m && +m[1] > 0 && +m[2] > 0 ? +m[1] / +m[2] : 0;
  }
  function safe(u) { try { return encodeURI(decodeURI(u)); } catch (e) { return encodeURI(u); } }
  function urlOf(props, path) {
    if (!path) return '';
    try {
      var a = props.getAsset && props.getAsset(path);
      var u = a && (a.url || (a.toString && a.toString()));
      if (typeof u === 'string' && u && u.indexOf('[object') !== 0) return u;
    } catch (e) { /* 아래 주소 사용 */ }
    return safe(path);
  }

  // 유튜브 주소 → 영상 ID (사이트 src/utils/video.ts 와 같은 규칙)
  function ytId(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    if (/^[\w-]{11}$/.test(s)) return s;
    try {
      var url = new URL(/^https?:/.test(s) ? s : 'https://' + s);
      var host = url.hostname.replace(/^(www|m|music)\./, '');
      var id = '';
      if (host === 'youtu.be') id = url.pathname.split('/')[1] || '';
      else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        id = url.searchParams.get('v') || '';
        if (!id) { var m = url.pathname.match(/\/(?:embed|shorts|live|v)\/([\w-]{11})/); id = m ? m[1] : ''; }
      }
      return /^[\w-]{11}$/.test(id) ? id : '';
    } catch (e) { return ''; }
  }
  // 보여줄 그림: 사진 > 유튜브 썸네일 > 영상 파일 첫 화면
  function mediaOf(props, image, vUrl, vFile) {
    var id = ytId(vUrl);
    var hasVideo = !!(id || (vFile && String(vFile).trim()));
    if (image) return { type: 'img', src: urlOf(props, image), video: hasVideo };
    if (id) return { type: 'img', src: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg', video: true };
    if (hasVideo) return { type: 'video', src: urlOf(props, vFile) + '#t=0.1', video: true };
    return null;
  }

  // 사이트 CSS와 같은 높이 계산
  function heroHeight(kind, s, f) {
    var r = ratioNum(f.ratio);
    if (kind === 'home') return r ? clamp((s.dev === 'm' ? 26 : 24) * 16, s.W / r, 0.85 * s.VH) : clamp(24 * 16, 0.62 * s.VH, 40 * 16);
    if (r) return Math.min(s.W / r, 0.8 * s.VH);
    return clamp(12 * 16, 0.30 * s.VH, 20 * 16);
  }

  // 대문 글자 (위치 확인용으로 겹쳐 보여 줌)
  function ghost(s) {
    var h1px = clamp(35.2, s.W * 0.05, 51.2);
    return h('div', { className: 'pp-ghost', style: { fontSize: 'calc(100cqw * ' + (16 / s.W) + ')' } },
      h('div', { className: 'pp-g-c' },
        h('div', { className: 'pp-g-t' },
          h('p', { className: 'pp-g-e' }, '개혁장로교회 개척 모임'),
          h('p', { className: 'pp-g-h', style: { fontSize: (h1px / 16) + 'em' } }, '서정교회'),
          h('p', { className: 'pp-g-v' }, '“오라 우리가 여호와께 노래하며 우리의 구원의 반석을 향하여 즐거이 외치자”',
            h('span', null, '— 시편 95:1')),
          h('p', { className: 'pp-g-w' }, '주일 오전 11시에 함께 예배드립니다 · 서울 가산디지털단지 내'),
          h('div', { className: 'pp-g-b' }, h('span', { className: 'gold' }, '예배 안내'), h('span', null, '유튜브 채널'))
        )
      )
    );
  }

  function screen(kind, s, f, media) {
    var H = heroHeight(kind, s, f);
    var pos = { objectPosition: f.x + '% ' + f.y + '%' };
    return h('figure', { key: s.key, className: 'pp-f pp-f--' + s.key },
      h('figcaption', null, s.label, s.note ? h('small', null, s.note) : null),
      h('div', { className: 'pp-screen', style: { aspectRatio: s.W + ' / ' + H } },
        media && media.type === 'img' ? h('img', { src: media.src, alt: '', style: pos }) : null,
        media && media.type === 'video' ? h('video', { src: media.src, muted: true, playsInline: true, preload: 'metadata', style: pos }) : null,
        h('div', { className: 'pp-ov pp-ov--' + kind }),
        kind === 'home' ? ghost(s) : null,
        media && media.video ? h('div', { className: 'pp-play pp-play--' + kind + ' pp-play--' + s.dev }, h('span', { className: 'pp-play__btn' }, h('i'), '영상 보기')) : null
      )
    );
  }

  function section(key, title, kind, src, pc, m) {
    var line = function (name, f, withRatio) {
      return h('span', null, h('b', null, name), (withRatio ? '비율 ' + (RATIO_NAMES[f.ratio] || '기본') + ' · ' : '') + '가로 ' + f.x + ' · 세로 ' + f.y);
    };
    return h('section', { key: key, className: 'pp-sec' },
      h('h2', null, title),
      h('p', { className: 'pp-vals' }, line('컴퓨터', pc, true), line('휴대폰', m, true)),
      screen(kind, SCREENS[0], pc, src),
      h('div', { className: 'pp-row' }, screen(kind, SCREENS[1], pc, src), screen(kind, SCREENS[2], m, src))
    );
  }

  function PhotoPreview(props) {
    var d = props.entry && props.entry.getIn ? props.entry.getIn(['data']) : null;
    d = d && d.toJS ? d.toJS() : (d || {});
    var out = [];

    (d.homeSlides || []).forEach(function (sl, i) {
      var media = sl && mediaOf(props, sl.image, sl.videoUrl, sl.videoFile);
      if (!media) return;
      var pc = { x: pct(sl.pcX, 50), y: pct(sl.pcY, 50), ratio: d.slidePcRatio || 'auto' };
      var m = { x: pct(sl.mobileX, 50), y: pct(sl.mobileY, 50), ratio: d.slideMobileRatio || 'auto' };
      out.push(section('s' + i, '대문 슬라이드 ' + (i + 1), 'home', media, pc, m));
    });

    var pages = d.pages || {};
    PAGES.forEach(function (pg) {
      var p = pages[pg[0]];
      var media = p && mediaOf(props, p.hero, p.heroVideoUrl, p.heroVideoFile);
      if (!media) return;
      var pc = { x: pct(p.heroPcX, 50), y: pct(p.heroPcY, 30), ratio: p.heroPcRatio || 'auto' };
      var m = { x: pct(p.heroMobileX, 50), y: pct(p.heroMobileY, 30), ratio: p.heroMobileRatio || 'auto' };
      out.push(section('p-' + pg[0], pg[1] + ' 페이지 상단', 'page', media, pc, m));
    });

    return h('div', { className: 'pp' },
      h('p', { className: 'pp-intro' }, '왼쪽 숫자를 바꾸면 여기서 바로 바뀝니다. 마음에 들면 위의 저장 버튼을 누르세요. (저장 후 1~2분 뒤 사이트에 반영)'),
      out.length ? out : h('p', { className: 'pp-empty' }, '아직 사진이 없습니다. 왼쪽에서 사진을 올려 주세요.')
    );
  }

  CMS.registerPreviewTemplate('images', PhotoPreview);

  CMS.registerPreviewStyle(
    'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@600&display=swap'
  );
  CMS.registerPreviewStyle([
    '.pp{font-family:"Noto Sans KR","Malgun Gothic",system-ui,-apple-system,sans-serif;color:#17233d;background:#f4f2ec;border-radius:10px;padding:14px 16px 24px;line-height:1.5}',
    '.pp *{box-sizing:border-box}',
    '.pp-intro{margin:0 0 4px;font-size:13px;color:#5c6472}',
    '.pp-empty{margin:16px 0;font-size:14px}',
    '.pp-sec{padding-top:18px;margin-top:14px;border-top:1px solid #e3dfd5}',
    '.pp-sec:first-of-type{border-top:0;margin-top:0}',
    '.pp-sec h2{font-family:"Noto Serif KR",Georgia,serif;font-size:16px;margin:0 0 4px}',
    '.pp-vals{margin:0 0 10px;font-size:12.5px;color:#2c3a57;display:flex;flex-wrap:wrap;gap:4px 18px}',
    '.pp-vals b{color:#9a8652;margin-right:6px}',
    '.pp-row{display:grid;grid-template-columns:1fr 27%;gap:12px;align-items:start;margin-top:12px}',
    '.pp-f{margin:0;min-width:0}',
    '.pp-f figcaption{font-size:12px;font-weight:700;margin:0 0 4px}',
    '.pp-f figcaption small{font-weight:400;color:#5c6472;margin-left:6px}',
    '.pp-screen{position:relative;overflow:hidden;background:#17233d;border-radius:6px;container-type:inline-size;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 4px 12px rgba(23,35,61,.12)}',
    '.pp-f--phone .pp-screen{border-radius:10px}',
    '.pp-screen img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;max-width:none}',
    '.pp-ov{position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,29,49,.25),rgba(19,29,49,.55))}',
    '.pp-ov--home{background:linear-gradient(90deg,rgba(19,29,49,.82) 0%,rgba(19,29,49,.55) 45%,rgba(19,29,49,.25) 100%)}',
    '.pp-ghost{position:absolute;inset:0;display:flex;align-items:center;line-height:1.75;color:#fff;pointer-events:none}',
    '.pp-g-c{width:100%;max-width:72em;margin:0 auto;padding:0 1.5em}',
    '.pp-g-t{max-width:42em;padding:2em 0}',
    '.pp-g-t p{margin:0}',
    '.pp-g-e{font-size:.75em;letter-spacing:.2em;color:#b89f6b;font-weight:700;margin-bottom:.8em!important}',
    '.pp-g-h{font-family:"Noto Serif KR",Georgia,serif;font-weight:600;line-height:1.35;margin-bottom:.35em!important}',
    '.pp-g-v{font-family:"Noto Serif KR",Georgia,serif;font-size:1.1em;color:rgba(255,255,255,.9);margin-bottom:.75em!important}',
    '.pp-g-v span{display:block;margin-top:.3em;font-size:.86em;color:rgba(255,255,255,.7)}',
    '.pp-g-w{color:rgba(255,255,255,.8);margin-bottom:1.5em!important}',
    '.pp-g-b{display:flex;flex-wrap:wrap;gap:.7em}',
    '.pp-g-b span{display:inline-block;font-size:.95em;font-weight:500;padding:.68em 1.26em;border-radius:.4em;border:1px solid rgba(255,255,255,.7)}',
    '.pp-g-b .gold{background:#9a8652;border-color:#9a8652}',
    '.pp-screen video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.pp-play{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font-size:calc(100cqw * 0.022)}',
    '.pp-play--home.pp-play--pc{justify-items:end;padding-right:9%}',
    '.pp-play--m{font-size:calc(100cqw * 0.035)}',
    '.pp-play--home.pp-play--m{place-items:start end;padding:4% 3%}',
    '.pp-play__btn{display:inline-flex;align-items:center;gap:.5em;padding:.35em .9em .35em .35em;border-radius:999px;background:rgba(19,29,49,.55);border:1px solid rgba(255,255,255,.55);color:#fff;font-weight:500;white-space:nowrap}',
    '.pp-play__btn i{width:1.8em;height:1.8em;border-radius:50%;background:#9a8652;display:inline-block;position:relative}',
    '.pp-play__btn i:before{content:"";position:absolute;left:38%;top:28%;border-style:solid;border-width:.4em 0 .4em .65em;border-color:transparent transparent transparent #fff}',
  ].join('\n'), { raw: true });
})();
