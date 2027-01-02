# 프로젝트 스냅샷

- 최종 갱신일: 2027-01-02 KST
- 상태: 검증됨
- 기준 브랜치: main
- 기준 commit: 429337a 위에 Google Play 게임용 공식 지원·정책 경로 추가
- 현재 판단: Art Of Jigsaw 싱글 및 Solipet의 한국어·영어 지원·삭제와 개인정보처리방침은 babypaunch.com에서 제공한다. 기존 웹 게임과 협동 서비스는 변경하지 않았다.

## 마지막 완료 작업

AOJ의 기존 정책 주소와 최초 시행일을 유지하고 Android의 로그인·보상·광고와 계정 삭제 절차를 보완했다. Solipet은 기기 내 저장 및 Android 광고, 데이터 삭제와 실제 조작 방법을 안내한다. 두 게임에 지원 주소를 추가했다.

## 변경 파일

_data/{policies,ko,en}.yml, _tests/site-quality.test.js, 두 언어의 policies/{art-of-jigsaw,solipet}/privacy/와 support/{art-of-jigsaw,solipet}/, SNAPSHOT.md.

## 검증 결과

Jekyll 3.8 빌드와 site-quality 85개 페이지 검사 통과. 공용 정책·지원 레이아웃을 재사용하고 사이트맵, 두 언어의 링크, 날짜, 광고 및 삭제 항목을 검증했다.

## 차단 요소

없음.

## 다음 작업 하나

공개된 두 언어의 정책 및 지원 경로와 앱의 링크가 일치하는지 확인한다.

## 사용자에게 필요한 작업

없음.

## 경고

Google Play의 앱 제출·심사·공개는 별도 작업이다. 실제 출시 전 Play 앱 서명 인증서와 AOJ의 디지털 애셋 링크를 대조한다.
