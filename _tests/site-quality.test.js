const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const siteRoot = path.resolve(__dirname, '..', '_site');

const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const target = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(target) : [target];
});

const htmlFiles = walk(siteRoot).filter((file) => file.endsWith('.html'));
const pageTitles = new Map();
const gameRoot = path.join(siteRoot, 'art-of-jigsaw');
const gameLoader = fs.readFileSync(path.join(gameRoot, 'game.js'), 'utf8');
const gameMetadata = gameLoader.match(/"package_uuid":"([^"]+)","remote_package_size":(\d+)/);
assert.ok(gameMetadata, 'Art Of Jigsaw: game loader metadata');
assert.equal(Number(gameMetadata[2]), fs.statSync(path.join(gameRoot, 'game.data')).size,
  'Art Of Jigsaw: game loader and data must match');
assert.ok(gameLoader.includes(`game.data?v=${gameMetadata[1]}`),
  'Art Of Jigsaw: versioned game data URL');

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const label = path.relative(siteRoot, file);

  if (label.replaceAll('\\', '/') === 'font-preview/index.html') {
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.match(html, /url\("\.\/font\.woff2\?v=1"\) format\("woff2"\)/);
    assert.match(html, /가나다라마바사 아자차카타파하/);
    assert.doesNotMatch(html, /<(?:script|form|input|button|a)\b/i);
    assert.ok(fs.existsSync(path.join(siteRoot, 'font-preview', 'font.woff2')));
    continue;
  }

  if (label.replaceAll('\\', '/') === 'solipet/index.html') {
    const dir = path.dirname(file);
    assert.match(html, /<canvas id="canvas"[^>]+aria-label="Solipet"/);
    assert.match(html, /href="https:\/\/babypaunch\.com\/solipet\/"/);
    const version = name => require('node:crypto').createHash('sha256')
      .update(fs.readFileSync(path.join(dir, name))).digest('hex').slice(0, 16);
    for (const name of ['love.js', 'launch.js']) assert.ok(html.includes(`src="${name}?v=${version(name)}"`));
    const launch = fs.readFileSync(path.join(dir, 'launch.js'), 'utf8');
    assert.ok(launch.includes(`game.data?v=${version('game.data')}`));
    assert.ok(WebAssembly.validate(fs.readFileSync(path.join(dir, 'love.wasm'))));
    assert.doesNotMatch(html, /<table\b|adsbygoogle|googletagmanager/);
    continue;
  }

  if (label.replaceAll('\\', '/') === 'art-of-jigsaw/index.html') {
    assert.match(html, /<canvas id="canvas"[^>]+aria-label="Art Of Jigsaw game"/);
    assert.match(html, /arguments: \['\.\/game\.love'\]/);
    assert.match(html, /src="bridge\.js(?:\?v=[^"]+)?"/);
    assert.ok(html.includes(`src="game.js?v=${gameMetadata[1]}"`),
      'Art Of Jigsaw: versioned game loader URL');
    continue;
  }

  assert.match(html, /<html lang="(?:ko|en)">/, `${label}: page language`);
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-inline' https:; object-src 'none'; base-uri 'none'; form-action 'self'">/, `${label}: baseline CSP`);
  assert.equal((html.match(/<main\b/g) || []).length, 1, `${label}: one main landmark`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${label}: one h1`);
  assert.match(html, /class="skip-link" href="#main"/, `${label}: skip link`);
  assert.match(html, /data-analytics-settings/, `${label}: analytics settings control`);
  assert.match(html, /<meta name="description" content="[^"]+">/, `${label}: description`);
  assert.match(html, /<meta name="robots" content="[^"]+">/, `${label}: robots directive`);
  assert.doesNotMatch(html, /<table\b/, `${label}: use cards instead of tables`);
  assert.match(html, /<link rel="canonical" href="https:\/\/babypaunch\.com\//, `${label}: canonical`);
  assert.equal((html.match(/<meta name="twitter:card"/g) || []).length, 1, `${label}: one Twitter card type`);
  assert.match(html, /<meta property="og:image" content="https:\/\//, `${label}: absolute Open Graph image`);
  assert.match(html, /<meta property="og:image:alt" content="[^"]+">/, `${label}: Open Graph image alt`);
  assert.match(html, /<meta name="twitter:image" content="https:\/\//, `${label}: absolute Twitter image`);
  assert.match(html, /<meta name="twitter:image:alt" content="[^"]+">/, `${label}: Twitter image alt`);
  for (const language of ['ko', 'en', 'x-default']) {
    assert.match(html, new RegExp(`<link rel="alternate" hreflang="${language}"`), `${label}: ${language} alternate`);
  }

  const structuredData = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  assert.ok(structuredData, `${label}: structured data`);
  const schema = JSON.parse(structuredData[1]);
  assert.ok(['WebSite', 'WebPage', 'BlogPosting'].includes(schema['@type']), `${label}: schema type`);
  if (schema['@type'] === 'BlogPosting') {
    assert.ok(schema.datePublished, `${label}: published date`);
    assert.ok(schema.dateModified, `${label}: modified date`);
    assert.ok(schema.image, `${label}: structured data image`);
  }

  if (schema['@type'] === 'BlogPosting' || /^(en\/)?design\/index.html$/.test(label.replaceAll('\\', '/'))) {
    assert.doesNotMatch(html, /article-back/, `${label}: no redundant blog return link`);
    assert.match(html, /<nav class="article-navigation" aria-label="[^"]+">/, `${label}: labeled article navigation`);
    for (const target of ['article-start', 'article-end']) {
      assert.match(html, new RegExp(`id="${target}" tabindex="-1"`), `${label}: focusable navigation target`);
      assert.match(html, new RegExp(`href="#${target}" aria-label="[^"]+"`), `${label}: labeled navigation link`);
    }
  }

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title, `${label}: title`);
  assert.ok(!pageTitles.has(title), `${label}: title duplicates ${pageTitles.get(title)}`);
  pageTitles.set(title, label);

  for (const image of html.match(/<img\b[^>]*>/g) || []) {
    assert.match(image, /\salt="[^"]*"/, `${label}: image alt`);
    assert.match(image, /\swidth="\d+"/, `${label}: image width`);
    assert.match(image, /\sheight="\d+"/, `${label}: image height`);
  }

  for (const frame of html.match(/<iframe\b[^>]*>/g) || []) {
    assert.match(frame, /\stitle="[^"]+"/, `${label}: iframe title`);
    assert.match(frame, /\sloading="lazy"/, `${label}: iframe lazy loading`);
  }

  for (const link of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || []) {
    assert.match(link, /\srel="[^"]*noopener[^"]*"/, `${label}: safe new-window link`);
  }

  for (const match of html.matchAll(/href="(\/[^"?#]*)(?:[?#][^"]*)?"/g)) {
    const url = match[1];
    if (!url) continue;
    const relative = url.replace(/^\//, '');
    const target = url === '/'
      ? path.join(siteRoot, 'index.html')
      : path.join(siteRoot, relative, url.endsWith('/') ? 'index.html' : '');
    assert.ok(fs.existsSync(target), `${label}: internal link ${url}`);
  }
}

for (const [relative, locale] of [['blog/index.html', 'ko'], ['en/blog/index.html', 'en']]) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  const filter = html.match(/<nav class="tag-filter"[\s\S]*?<\/nav>/)?.[0] || '';
  const labels = [...filter.matchAll(/<a\b[^>]*data-tag="[^"]+"[^>]*>#([^<]+)<\/a>/g)].map((match) => match[1]);
  assert.equal(labels[0], locale === 'ko' ? '전체' : 'All', `${relative}: all tag stays first`);
  const tags = labels.slice(1);
  const sorted = [...tags].sort(new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }).compare);
  assert.deepEqual(tags, sorted, `${relative}: localized tag order`);

  for (const card of html.match(/<span class="post-tags"[\s\S]*?<\/span>\s*<\/span>/g) || []) {
    const cardTags = [...card.matchAll(/<span>#([^<]+)<\/span>/g)].map((match) => match[1]);
    const sortedCardTags = [...cardTags].sort(new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }).compare);
    assert.deepEqual(cardTags, sortedCardTags, `${relative}: post card tag order`);
  }
}

const css = fs.readFileSync(path.join(siteRoot, 'styles.css'), 'utf8');
assert.match(css, /--font-family: 'Noto Serif KR', serif/, 'typography: one Korean and English font');
assert.doesNotMatch(css, /DM Serif Display|Gowun Batang|Manrope|Nanum Gothic Coding|var\(--(?:serif|sans|mono)\)/, 'typography: no previous font overrides');
for (const relative of ['design/index.html', 'en/design/index.html']) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  assert.match(html, /id="typography-preview-label"/);
  assert.match(html, /Noto Serif KR/);
}
assert.match(css, /\.page-shell h1 \{[^}]*overflow-wrap: anywhere/, 'styles.css: long page titles wrap');
assert.match(css, /\.article-shell \{[^}]*68rem/, 'styles.css: article content shares the full container');
assert.doesNotMatch(css, /\.article-(?:header|body)[^\{]*\{[^}]*max-width/, 'styles.css: article sections do not use narrower inner containers');
assert.match(css, /\.policies-shell,[\s\S]*?\.accessibility-shell \{[^}]*68rem/, 'styles.css: policy pages share the full container');
assert.match(css, /\.policy-projects \{[^}]*grid-template-columns: minmax\(0, 1fr\)/, 'styles.css: mobile policy projects use one column');
assert.match(css, /\.policy-projects \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/, 'styles.css: larger policy projects use two columns');
assert.match(css, /\.data-cards, \.data-cards-compact \{[^}]*grid-template-columns: minmax\(0, 1fr\)/, 'styles.css: mobile cards use one column');
assert.match(css, /\.data-cards, \.data-cards-compact \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/, 'styles.css: tablet cards use two columns');
assert.match(css, /\.data-cards, \.data-cards-compact \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/, 'styles.css: PC cards use three columns');
for (const preference of ['prefers-reduced-motion', 'prefers-contrast', 'forced-colors']) {
  assert.ok(css.includes(preference), `styles.css: ${preference}`);
}

const analyticsScript = fs.readFileSync(path.join(siteRoot, 'analytics-consent.js'), 'utf8');
assert.match(analyticsScript, /localStorage\.setItem\(storageKey, choice\)/, 'analytics: consent choice persists');
assert.match(analyticsScript, /analytics_storage: 'granted'/, 'analytics: granted only after consent');
assert.match(analyticsScript, /2000/, 'analytics: toast dismisses after two seconds');
assert.match(analyticsScript, /querySelectorAll\('\[data-analytics-settings\]'\)/, 'analytics: every settings control is connected');

const adsTxt = fs.readFileSync(path.join(siteRoot, 'ads.txt'), 'utf8').trim();
assert.equal(adsTxt, 'google.com, pub-6876185346340759, DIRECT, f08c47fec0942fa0', 'AdSense: authorized seller record');
const adsenseClient = 'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6876185346340759';
assert.ok(fs.readFileSync(path.join(siteRoot, 'blog', 'github-pages-analytics', 'index.html'), 'utf8').includes(adsenseClient), 'AdSense: enabled blog post loads the client');
for (const relative of ['blog/hepatitis-b-hope/index.html', 'en/blog/hepatitis-b-hope/index.html']) {
  assert.ok(!fs.readFileSync(path.join(siteRoot, relative), 'utf8').includes(adsenseClient), `${relative}: health post excludes AdSense`);
}

for (const relative of [
  'blog/github-pages-analytics/index.html',
  'en/blog/github-pages-analytics/index.html',
  'policies/babypaunch/privacy/index.html',
  'en/policies/babypaunch/privacy/index.html',
]) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  assert.ok((html.match(/data-analytics-settings/g) || []).length >= 2, `${relative}: inline and footer analytics settings controls`);
}

for (const relative of ['policies/battle-gate/privacy/index.html', 'en/policies/battle-gate/privacy/index.html']) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  assert.match(html, /new URLSearchParams\(location\.search\)\.get\('embed'\) === '1'/, `${relative}: policy embed mode`);
}
assert.match(fs.readFileSync(path.join(siteRoot, 'styles.css'), 'utf8'), /\.policy-embed \.site-header,[\s\S]*?\.policy-embed footer,[\s\S]*?display: none !important/, 'policy embed hides site chrome');
assert.match(fs.readFileSync(path.join(siteRoot, 'analytics-consent.js'), 'utf8'), /classList\.contains\('policy-embed'\)\) return/, 'policy embed skips nested analytics consent');

const sitemap = fs.readFileSync(path.join(siteRoot, 'sitemap.xml'), 'utf8');
for (const excluded of ['AGENTS.html', 'SNAPSHOT.html', 'THIRD_PARTY_NOTICES.html', '/assets/css/style.css']) {
  assert.ok(!sitemap.includes(excluded), `sitemap: excludes ${excluded}`);
}
for (const url of [
  '/policies/color-jamo/license/',
  '/en/policies/color-jamo/license/',
  '/policies/ai-karaoke/privacy/',
  '/en/policies/ai-karaoke/privacy/',
  '/policies/babypaunch-account/privacy/',
  '/en/policies/babypaunch-account/privacy/',
  '/policies/art-of-jigsaw/privacy/',
  '/en/policies/art-of-jigsaw/privacy/',
  '/policies/solipet/privacy/',
  '/en/policies/solipet/privacy/',
  '/support/art-of-jigsaw/',
  '/en/support/art-of-jigsaw/',
  '/support/solipet/',
  '/en/support/solipet/',
  '/policies/battle-gate/community/',
  '/en/policies/battle-gate/community/',
  '/policies/battle-gate/privacy/',
  '/en/policies/battle-gate/privacy/',
  '/policies/anydocs/privacy/',
  '/en/policies/anydocs/privacy/',
  '/policies/babypaunch/accessibility/',
  '/en/policies/babypaunch/accessibility/',
  '/policies/babypaunch/privacy/',
  '/en/policies/babypaunch/privacy/',
  '/policies/laftel-mania/privacy/',
  '/en/policies/laftel-mania/privacy/',
  '/policies/netflix-mania/privacy/',
  '/en/policies/netflix-mania/privacy/',
  '/policies/chord-sketch/privacy/',
  '/en/policies/chord-sketch/privacy/',
  '/policies/echo-note/privacy/',
  '/en/policies/echo-note/privacy/',
  '/policies/rehearsal-mp3-player/privacy/',
  '/en/policies/rehearsal-mp3-player/privacy/',
  '/support/chord-sketch/',
  '/en/support/chord-sketch/',
  '/contact/',
  '/en/contact/',
  '/blog/github-pages-analytics/',
  '/en/blog/github-pages-analytics/',
]) {
  assert.ok(sitemap.includes(`https://babypaunch.com${url}`), `sitemap: ${url}`);
}

const socialImage = fs.readFileSync(path.join(siteRoot, 'assets', 'images', 'social', 'babypaunch-social-card.png'));
assert.equal(socialImage.toString('ascii', 1, 4), 'PNG', 'social image: PNG format');
assert.equal(socialImage.readUInt32BE(16), 1200, 'social image: width');
assert.equal(socialImage.readUInt32BE(20), 630, 'social image: height');

const policyData = fs.readFileSync(path.join(__dirname, '..', '_data', 'policies.yml'), 'utf8');
for (const project of ['color-jamo', 'babypaunch', 'babypaunch-account', 'battle-gate', 'art-of-jigsaw', 'solipet', 'laftel-mania', 'netflix-mania', 'chord-sketch', 'echo-note', 'rehearsal-mp3-player', 'anydocs']) {
  assert.ok(policyData.includes(`slug: ${project}`), `policies.yml: ${project}`);
}

for (const relative of [
  'policies/color-jamo/license/index.html',
  'en/policies/color-jamo/license/index.html',
  'policies/babypaunch-account/privacy/index.html',
  'en/policies/babypaunch-account/privacy/index.html',
  'policies/art-of-jigsaw/privacy/index.html',
  'en/policies/art-of-jigsaw/privacy/index.html',
  'policies/solipet/privacy/index.html',
  'en/policies/solipet/privacy/index.html',
  'policies/battle-gate/community/index.html',
  'en/policies/battle-gate/community/index.html',
  'policies/battle-gate/privacy/index.html',
  'en/policies/battle-gate/privacy/index.html',
  'policies/babypaunch/privacy/index.html',
  'en/policies/babypaunch/privacy/index.html',
  'policies/babypaunch/accessibility/index.html',
  'policies/anydocs/privacy/index.html',
  'en/policies/anydocs/privacy/index.html',
  'en/policies/babypaunch/accessibility/index.html',
  'policies/laftel-mania/privacy/index.html',
  'en/policies/laftel-mania/privacy/index.html',
  'policies/netflix-mania/privacy/index.html',
  'en/policies/netflix-mania/privacy/index.html',
  'policies/chord-sketch/privacy/index.html',
  'en/policies/chord-sketch/privacy/index.html',
  'policies/echo-note/privacy/index.html',
  'en/policies/echo-note/privacy/index.html',
  'policies/rehearsal-mp3-player/privacy/index.html',
  'en/policies/rehearsal-mp3-player/privacy/index.html',
]) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  assert.match(html, /class="page-shell (?:privacy|accessibility)-shell"/, `${relative}: responsive policy shell`);
  assert.match(html, /(?:최초 시행일|최초 공개일|First effective|First published):/, `${relative}: first publication date`);
  assert.match(html, /(?:최종 개정일|최종 갱신일|Last revised|Last updated):/, `${relative}: latest revision date`);
  assert.match(html, /<h2>(?:개정 이력|변경 이력|Revision history)<\/h2>/, `${relative}: revision history`);
  assert.match(html, /<time datetime="\d{4}-\d{2}-\d{2}">/, `${relative}: machine-readable revision date`);
}

for (const relative of ['support/chord-sketch/index.html', 'en/support/chord-sketch/index.html']) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  assert.match(html, /class="page-shell contact-shell"/, `${relative}: responsive support shell`);
  assert.match(html, /id="data-deletion"/, `${relative}: data deletion anchor`);
  assert.match(html, /mailto:babypaunch@gmail\.com/, `${relative}: public support email`);
  assert.match(html, /class="data-cards data-cards-compact"/, `${relative}: deletion steps use cards`);
}

for (const [relative, required] of [
  ['policies/color-jamo/license/index.html', ['ColorJamo.romanize', '개인적·비상업적', '2026-10-21', 'LICENSE-Koroman.txt']],
  ['en/policies/color-jamo/license/index.html', ['ColorJamo.romanize', 'Personal, noncommercial', '2026-10-21', 'LICENSE-Koroman.txt']],
  ['policies/ai-karaoke/privacy/index.html', ['IndexedDB', 'chrome.storage.local', '클립보드', 'id="support"', 'id="data-deletion"', 'babypaunch@gmail.com', 'Limited Use', '2026-10-21']],
  ['en/policies/ai-karaoke/privacy/index.html', ['IndexedDB', 'chrome.storage.local', 'clipboard', 'id="support"', 'id="data-deletion"', 'babypaunch@gmail.com', 'Limited Use', '2026-10-21']],
  ['policies/battle-gate/privacy/index.html', ['Google 로그인', '공유 사진', 'Logic Hub', 'id="data-deletion"', 'mailto:babypaunch@gmail.com']],
  ['en/policies/battle-gate/privacy/index.html', ['Google sign-in', 'shared photo', 'Logic Hub', 'id="data-deletion"', 'mailto:babypaunch@gmail.com']],
  ['policies/anydocs/privacy/index.html', ['문서 내용', '광고', 'User Messaging Platform', 'data-deletion', 'babypaunch@gmail.com']],
  ['en/policies/anydocs/privacy/index.html', ['document', 'advertising', 'User Messaging Platform', 'data-deletion', 'babypaunch@gmail.com']],
  ['policies/netflix-mania/privacy/index.html', ['수집하거나 저장하지 않습니다', 'https://www.netflix.com/*', '개발자 서버와 통신하지 않습니다', '공식 제품이 아닙니다']],
  ['en/policies/netflix-mania/privacy/index.html', ['does not collect or store', 'https://www.netflix.com/*', 'developer-operated server', 'not created, approved']],
  ['policies/chord-sketch/privacy/index.html', ['개발자가 운영하는 서버', '광고 식별자', '데이터 삭제 안내', 'babypaunch@gmail.com']],
  ['en/policies/chord-sketch/privacy/index.html', ['developer-operated server', 'advertising identifiers', 'data deletion instructions', 'babypaunch@gmail.com']],
  ['policies/echo-note/privacy/index.html', ['하이브리드 영단어 학습 앱', 'Google Play Integrity 토큰', 'backend.study365.site', '광고 식별자', 'User Messaging Platform', '오프라인 영어 Text-to-Speech', 'babypaunch@gmail.com']],
  ['en/policies/echo-note/privacy/index.html', ['hybrid English vocabulary learning app', 'Google Play Integrity token', 'backend.study365.site', 'advertising ID', 'User Messaging Platform', 'offline English Text-to-Speech', 'babypaunch@gmail.com']],
  ['policies/rehearsal-mp3-player/privacy/index.html', ['MP3', 'Google Mobile Ads SDK', 'User Messaging Platform', '보유 및 삭제', 'babypaunch@gmail.com']],
  ['en/policies/rehearsal-mp3-player/privacy/index.html', ['MP3', 'Google Mobile Ads SDK', 'User Messaging Platform', 'Retention and deletion', 'babypaunch@gmail.com']],
]) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  for (const text of required) assert.ok(html.includes(text), `${relative}: ${text}`);
}

for (const locale of ['', 'en/']) {
  const oldPage = fs.readFileSync(path.join(siteRoot, locale, 'policies/rehearsal-player/privacy/index.html'), 'utf8');
  assert.ok(oldPage.includes(`location.replace('/${locale}policies/rehearsal-mp3-player/privacy/')`));
}

for (const relative of ['policies/index.html', 'en/policies/index.html']) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  assert.match(html, /class="page-shell policies-shell"/, `${relative}: responsive policies index shell`);
}

for (const [relative, required] of [
  ['policies/color-jamo/license/index.html', ['ColorJamo.romanize', '개인적·비상업적', '2026-10-21', 'LICENSE-Koroman.txt']],
  ['en/policies/color-jamo/license/index.html', ['ColorJamo.romanize', 'Personal, noncommercial', '2026-10-21', 'LICENSE-Koroman.txt']],
  ['policies/babypaunch/privacy/index.html', ['_ga', '이벤트 데이터 2개월', '사용자 데이터', '14개월', 'Google Signals', '국외 처리', 'Search Console', '정보 열람·삭제·처리정지', 'Google AdSense', 'Google 인증 동의 관리 플랫폼']],
  ['en/policies/babypaunch/privacy/index.html', ['_ga', 'Event data for two months', '14 months', 'Google Signals', 'International processing', 'Search Console', 'access, delete, or restrict', 'Google AdSense', 'Google-certified consent management platform']],
]) {
  const html = fs.readFileSync(path.join(siteRoot, relative), 'utf8');
  for (const text of required) assert.ok(html.includes(text), `${relative}: ${text}`);
  assert.match(html, /class="data-cards/, `${relative}: policy data cards`);
}

for (const locale of ['', 'en/']) {
  const html = fs.readFileSync(path.join(siteRoot, locale, 'design/index.html'), 'utf8');
  assert.ok(!html.includes('/art-of-jigsaw/view-controls.css'));
  assert.ok(!html.includes('minimap--preview'));
}
assert.ok(!fs.existsSync(path.join(siteRoot, 'art-of-jigsaw/view-controls.css')));

console.log(`Site quality tests passed for ${htmlFiles.length} pages.`);

for (const prefix of ['', 'en/']) {
  const battle = fs.readFileSync(path.join(siteRoot, prefix, 'policies/battle-gate/privacy/index.html'), 'utf8');
  for (const id of ['platform', 'game-art-of-jigsaw', 'data-deletion', 'future-games']) {
    assert.ok(battle.includes(`id="${id}"`), `Battle Gate policy section: ${id}`);
  }
  assert.ok(battle.includes(`href="/${prefix}policies/art-of-jigsaw/privacy/"`));
  const solo = fs.readFileSync(path.join(siteRoot, prefix, 'policies/art-of-jigsaw/privacy/index.html'), 'utf8');
  for (const game of ['art-of-jigsaw', 'solipet']) {
    const privacy = fs.readFileSync(path.join(siteRoot, prefix, 'policies', game, 'privacy/index.html'), 'utf8');
    const help = fs.readFileSync(path.join(siteRoot, prefix, 'support', game, 'index.html'), 'utf8');
    for (const term of ['Android', 'AdMob', 'UMP', '2027-01-02', 'id="data-deletion"', 'mailto:babypaunch@gmail.com']) {
      assert.ok(privacy.includes(term), game + ' policy ' + term);
    }
    assert.ok(privacy.includes('/' + prefix + 'support/' + game + '/#data-deletion'));
    assert.ok(help.includes('/' + prefix + 'policies/' + game + '/privacy/'));
    assert.ok(help.includes('id="data-deletion"') && help.includes('mailto:babypaunch@gmail.com'));
    if (game === 'art-of-jigsaw') assert.ok(help.includes('account%20and%20data%20deletion'));
  }
  for (const value of ['Windows', 'LÖVE', 'auth.babypaunch.com', 'gate.babypaunch.com', 'id="data-deletion"', '#game-art-of-jigsaw']) {
    assert.ok(solo.includes(value), `AOJ single policy: ${value}`);
  }
}

for (const prefix of ['', 'en/']) {
  const community = fs.readFileSync(path.join(siteRoot, prefix, 'policies/battle-gate/community/index.html'), 'utf8');
  for (const id of ['scope', 'allowed', 'prohibited', 'reporting', 'blocking', 'moderation', 'retention']) {
    assert.ok(community.includes(`id="${id}"`), `Community policy section: ${id}`);
  }
  const privacy = fs.readFileSync(path.join(siteRoot, prefix, 'policies/battle-gate/privacy/index.html'), 'utf8');
  assert.ok(privacy.includes(`href="/${prefix}policies/battle-gate/community/"`));
}
