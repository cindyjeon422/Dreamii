# Dreamii — Build Report v1.0

> 빌드일: 2026-03-26
> 기술 스택: Vanilla HTML/CSS/JS (프레임워크 없음)

---

## 생성된 파일 목록

| 파일 | 역할 |
|------|------|
| `index.html` | 앱 전체 HTML 구조 — 온보딩, 꿈 설정, 메인 대시보드, 하단 시트(저축/지출/설정), 삭제 확인 다이얼로그 포함 |
| `style.css` | 전체 스타일시트 — CSS 커스텀 프로퍼티 기반 디자인 토큰, 모바일 우선 반응형, 파스텔 dreamy 테마 |
| `app.js` | 애플리케이션 로직 — 상태 관리, localStorage 영속화, UI 렌더링, 이벤트 핸들링, 애니메이션 |

---

## 구현된 기능 체크리스트

### 핵심 기능 (V1)

- [x] **계정 설정** — 앱 첫 실행 시 두 사람 닉네임 입력, localStorage 저장
- [x] **꿈 목표 설정** — 꿈 이름 + 목표 금액 입력 및 저장
- [x] **메인 대시보드** — 좌우 분할 화면 (베이비 핑크 / 베이비 블루)
- [x] **각자 닉네임 + 저축 합계 표시** — 사이드별 실시간 금액 계산
- [x] **저축 추가 FAB (+)** — 각 사이드 상단 코너에 플로팅 액션 버튼
- [x] **저축 로그 입력** — 날짜, 금액, 선택적 메모 (Bottom Sheet 형태)
- [x] **지출 기록** — 금액, 날짜, 메모, 지출자 선택 (세그먼트 컨트롤)
- [x] **하단 합산 영역** — 꿈 이름 + 총 합산 / 목표 금액 + 달성률 progress bar
- [x] **저축/지출 내역 리스트** — 각 사이드별 최근 기록 날짜 내림차순 표시
- [x] **기록 삭제** — 스와이프(모바일) + 삭제 확인 다이얼로그
- [x] **설정 변경** — 닉네임, 꿈 이름, 목표 금액 수정 가능
- [x] **데이터 초기화** — 모든 데이터 리셋 기능

### 디자인 구현

- [x] 전체 배경: 연한 라벤더 (`#F5F0FF`) 및 크림 화이트 (`#FEFEFE`)
- [x] 왼쪽 패널: 베이비 핑크 (`#FFD6E0`) + 그라디언트
- [x] 오른쪽 패널: 베이비 블루 (`#C8E6FF`) + 그라디언트
- [x] Progress bar: 핑크 → 보라 → 블루 그라디언트
- [x] Dreamy 데코 요소: 구름, 별, 달 아이콘
- [x] 폰트: Nunito (Google Fonts) + DM Mono (금액 표시)
- [x] Frosted glass 카드 효과 (`backdrop-filter: blur`)
- [x] 부드러운 border-radius (최소 12px)
- [x] 보라 tint 그림자
- [x] 8px 그리드 기반 spacing

### 반응형

- [x] 모바일 우선 (375px 기준)
- [x] Mobile L (430px) — 패딩 확장, 메모 2줄 허용
- [x] Tablet (768px) — 폰트 스케일 업, Merged Area 확장
- [x] Desktop (1280px) — 480px 고정 너비 중앙 정렬
- [x] Landscape 대응 — Merged Area 축소

### 접근성

- [x] ARIA role/label — progressbar, dialog, listitem, list
- [x] 키보드 ESC로 시트 닫기
- [x] Bottom Sheet 내 포커스 트랩
- [x] 포커스 복귀 (시트 닫힘 시 FAB으로 복귀)
- [x] focus-visible 스타일

### 애니메이션

- [x] Bottom Sheet 슬라이드 업/다운 (300ms / 200ms)
- [x] Progress bar fill (600ms ease-out)
- [x] 카드 추가 애니메이션 (opacity + translateY, 250ms)
- [x] FAB 탭 피드백 (scale)
- [x] 100% 달성 시 축하 파티클 애니메이션

---

## 주요 기술 결정 사항

| 결정 | 이유 |
|------|------|
| **IIFE 패턴** | 전역 스코프 오염 방지, 단일 파일 vanilla JS에서 모듈 역할 |
| **localStorage 단일 키** | 하나의 JSON 객체로 전체 상태 관리 — 구조 단순화, 일관성 유지 |
| **CSS Custom Properties** | 디자인 토큰을 한 곳에서 관리, 테마 확장(V2) 시 용이 |
| **Bottom Sheet 패턴** | 모바일 네이티브 앱 경험 재현, 대시보드 컨텍스트 유지 |
| **지출은 합산에서 차감** | Open Question #1에 대해 — 지출은 개인 사이드 + 합산 모두에서 차감하는 방식 채택 |
| **스와이프 삭제** | 모바일 UX 관행 준수, 실수 방지를 위한 확인 다이얼로그 추가 |
| **MutationObserver로 포커스 트랩** | 시트 열림/닫힘 시 자동 포커스 관리, 접근성 요구사항 준수 |

---

## 미구현 항목 (V2 범위)

| 항목 | 비고 |
|------|------|
| 실제 페어링 (초대 코드) | V1은 한 기기에서 두 사람이 함께 사용하는 구조 |
| 여러 개의 꿈 목표 | V2 계획 |
| 색상 테마 옵션 | V2 계획 |
| 캘린더 뷰 | V2 계획 |
| 다크 모드 | V2 계획 |
| 로그 무한 스크롤/페이지네이션 | 현재는 전체 렌더링 (localStorage 용량 내에서 성능 문제 없음) |
| 목표 달성 후 아카이브/리셋 플로우 | Open Question #3 — PM 결정 필요 |

---

## 실행 방법

1. `/Users/joohyunjeon/Desktop/Dreamii/` 디렉토리에서 `index.html`을 브라우저로 열기
2. 또는 로컬 서버로 실행:
   ```bash
   cd /Users/joohyunjeon/Desktop/Dreamii && python3 -m http.server 8080
   ```
   → `http://localhost:8080` 접속

---

*Dreamii Build Report v1.0 — 2026-03-26*
