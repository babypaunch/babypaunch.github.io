# 프로젝트 스냅샷

- 최종 갱신일: 2027-01-02 KST
- 상태: 검증됨
- 기준 브랜치: main
- 기준 commit: 18388e3 (Solipet 4379b47 웹 빌드)
- 현재 판단: 한국어와 영어 홈페이지에서 Solipet을 바로 시작할 수 있다. 게임 경로는 [/solipet/](https://babypaunch.com/solipet/)이다.

## 마지막 완료 작업

홈페이지와 디자인 미리보기의 기존 앱 목록, 지원 페이지에 한국어와 영어 실행 링크를 추가했다. 브라우저 저장 범위와 삭제 시 주의 사항을 두 언어로 안내한다. AOJ와 Battle Gate는 그대로 유지했다.

## 변경 파일

solipet/, _data/ko.yml, _data/en.yml, support/solipet/, en/support/solipet/, policies/solipet/, en/policies/solipet/, _tests/app-groups.test.js, _tests/site-quality.test.js, README.md.

## 검증 결과

Jekyll 3.8 빌드와 전체 Node 검사 통과. 86개 페이지와 15개 번역 쌍 확인. GitHub Pages 빌드 완료 후 공개 홈페이지와 지원 페이지의 두 언어별 링크, 게임 진입점 3개, 런처 버전과 나머지 6개 파일의 해시 일치, WebAssembly 응답 형식을 확인했다.

## 차단 요소

없음.

## 다음 작업 하나

실제 브라우저에서 첫 판과 새로고침 후 저장 내역을 확인한다.

## 사용자에게 필요한 작업

없음.

## 경고

실제 브라우저 화면·터치는 확인하지 않았다. 브라우저 사이트 데이터 제거 시 이 도메인의 다른 게임 저장 내역도 지워질 수 있다.
