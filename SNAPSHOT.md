# 프로젝트 스냅샷

- 최종 갱신일: 2027-01-02 KST
- 상태: 검증 중
- 기준 브랜치: main
- 기준 commit: 8200731
- 현재 판단: Art Of Jigsaw Android 0.5.6 (17)의 Play 설치본이 babypaunch.com에 연결될 수 있도록 앱 링크 설정을 갱신했다.

## 마지막 완료 작업

Play Console의 디지털 애셋 링크 JSON에 표시된 앱 서명 인증서 SHA-256을 추가했다. 기존 디버그 지문과 URL 처리 권한은 유지했다.

## 변경 파일

[앱 링크 설정](.well-known/assetlinks.json), SNAPSHOT.md.

## 검증 결과

배포 전 공개 JSON과 기존 main의 일치를 확인했다. JSON 구조 비교에서 com.babypaunch.artofjigsaw에 공개 지문 하나만 추가됐다. 서명된 AAB에 사용한 업로드 인증서와 다르다.

## 차단 요소

Play 설치본에서의 인증 및 복귀 검증이 남아 있다.

## 다음 작업 하나

Play 설치본에서 앱 링크를 통한 Google 로그인 복귀를 확인한다.

## 사용자에게 필요한 작업

홈페이지 설정에 필요한 추가 작업은 없다.

## 경고

서명 키 변경 시 Play Console의 디지털 애셋 링크와 다시 대조한다. 변경을 되돌릴 때는 이 변경의 커밋만 revert한다.
