# BabyPaunch

`https://babypaunch.com`에서 제공되는 BabyPaunch 공식 사이트입니다.

## 로컬 확인

저장소 루트에서 Jekyll 결과물을 생성합니다. 로컬 Ruby 환경에 의존하지 않도록 Docker를 사용합니다.

```powershell
docker run --rm -v "${PWD}:/srv/jekyll" -w /srv/jekyll jekyll/jekyll:3.8 jekyll build
node _tests/blog-tags.test.js
node _tests/site-quality.test.js
python -m http.server 8000 --directory _site
```

`http://localhost:8000`에서 확인할 수 있습니다. GitHub Pages는 `main` 브랜치의 Jekyll 소스를 자동으로 빌드하고 배포합니다.

## Solipet

`/solipet/`은 인접한 `solipet` 저장소의 `dist/web/` 정적 파일을 사용합니다. 앱 목록과 지원 페이지는 `?lang=ko` 또는 `?lang=en`으로 첫 실행 언어를 지정합니다. 이후에는 게임에서 저장한 언어가 우선입니다. 게임 파일을 함께 교체하고 Jekyll 빌드 후 앱 그룹과 사이트 품질 검사를 실행합니다.

## Art Of Jigsaw

`/art-of-jigsaw/`는 옆의 `art-of-jigsaw` 저장소에서 생성한 웹 빌드(`dist/web/`)를 그대로 담습니다. 새 게임 버전을 반영할 때 해당 저장소의 `web/`에서 `npm run build`를 실행하고 결과 파일을 이 저장소의 `art-of-jigsaw/`에 복사한 뒤 위 Jekyll 빌드와 `_tests/app-groups.test.js`, `_tests/site-quality.test.js`를 실행합니다. 퍼즐 모양 생성기는 웹 빌드에 포함되지 않으며, 브라우저는 운영 Access Gate가 전달하는 완성된 경로를 사용합니다.

## 검색 및 정책

- `/robots.txt`: 검색 로봇 접근 규칙과 sitemap 위치
- `/sitemap.xml`: 공개 페이지와 블로그 글의 검색 색인 목록
- `/app-ads.txt`: Google AdMob·AdSense 게시자 인증
- `/policies/`, `/en/policies/`: 프로젝트별 정책 허브
- `/policies/<project>/<document>/`: 프로젝트별 한국어 정책 문서
- `/en/policies/<project>/<document>/`: 프로젝트별 영문 정책 문서

정책 허브의 프로젝트와 문서 목록은 `_data/policies.yml`에서 관리합니다. 정책 본문은 해당 프로젝트 폴더에 둡니다. 공통 SEO 메타데이터는 `_includes/seo.html`에서 관리합니다. Google AdSense 또는 분석 도구를 도입할 때는 광고 코드를 적용하기 전에 한영 개인정보처리방침을 함께 갱신합니다.

## 새 글 접근성·SEO 체크리스트

- 한영 글에 서로를 가리키는 `alternate_ko`, `alternate_en`, `language_url`을 작성합니다.
- 모든 글에 고유한 `title`, `description`, `permalink`를 작성합니다.
- 기존 글에 내용을 추가하거나 고치면 `last_modified_at`을 실제 수정 시각으로 갱신합니다.
- 대표 이미지가 있으면 `image`와 같은 언어의 `image_alt`를 함께 작성합니다.
- 대표 이미지가 없는 페이지는 공통 1200×630 소셜 이미지를 자동 사용합니다.
- 본문 이미지는 의미를 설명하는 `alt`, 실제 `width`와 `height`, `loading="lazy"`를 사용합니다.
- iframe에는 내용을 구분하는 `title`과 `loading="lazy"`를 사용합니다.
- 제목은 `h1` 다음 `h2` 순서로 건너뛰지 않고 작성합니다.
- 링크 문구만 읽어도 목적지를 알 수 있게 작성하고, 새 창 링크에는 `rel="noopener noreferrer"`를 사용합니다.
- 새 태그는 `_data/ko.yml`과 `_data/en.yml`에 함께 등록합니다.
- 기존 글에 추가 업데이트를 붙일 때는 각 추가본 바로 앞에 `<hr>`을 넣고 날짜가 포함된 제목으로 구분합니다.
- 발행 전 Jekyll 빌드 후 `_tests`의 모든 Node 검사를 실행합니다.

접근성 목표와 알려진 제한 사항은 `/policies/babypaunch/accessibility/`와 `/en/policies/babypaunch/accessibility/`에서 공개합니다.

## 언어 구조

- `/`: 한국어
- `/en/`: English

페이지 구조는 `_layouts`, 공통 헤더와 푸터는 `_includes`, 언어별 문구는 `_data/ko.yml`과 `_data/en.yml`에서 관리합니다. 두 언어 페이지는 루트의 `styles.css`를 공통으로 사용합니다.

## 음악 추가

새 음악은 `_data/music.yml`에 항목을 추가합니다. `slug`, `title`, `youtube_id`, `spotify_id`를 입력하면 `/music/`과 `/en/music/`에 함께 표시됩니다.

## Node.js 개발 도구

Node 스크립트와 테스트는 `.nvmrc`의 Node.js `24.22.1` LTS를 기준으로 실행합니다. 애플리케이션 자체의 런타임과는 별개입니다.
