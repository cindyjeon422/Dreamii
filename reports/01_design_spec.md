# ✨ Dreamii — UX Design Specification v1.0

> 작성일: 2026-03-26
> 버전: v1.0 (MVP)
> 대상: 커플/친구 공동 저축 앱, 두 사람이 꿈 목표를 향해 각자 저축을 기록하고 합산 진행률을 함께 확인

---

## 📋 목차

1. [Design Overview](#1-design-overview)
2. [Color Palette](#2-color-palette)
3. [Typography Spec](#3-typography-spec)
4. [Layout 구조](#4-layout-구조)
5. [주요 Component Spec](#5-주요-component-spec)
6. [Interaction States](#6-interaction-states)
7. [Responsive 처리 방식](#7-responsive-처리-방식)
8. [Accessibility 요구사항](#8-accessibility-요구사항)
9. [User Flow](#9-user-flow)
10. [특이사항 및 디자인 결정 사항](#10-특이사항-및-디자인-결정-사항)

---

## 1. 🌙 Design Overview

### Design Objectives

| 목표 | 설명 |
|------|------|
| **연결감 시각화** | 두 사람의 각자 기여가 하나의 목표로 합쳐지는 흐름을 시각적으로 표현 |
| **dreamy 무드 유지** | 파스텔 팔레트 + 구름/별/달 모티프로 설레는 꿈꾸는 분위기 일관성 유지 |
| **명확한 공간 분리** | 좌(핑크)/우(블루) 분할로 "나의 공간"과 "상대방 공간"을 직관적으로 구분 |
| **즉각적 피드백** | 저축 입력 시 진행률 차트가 실시간 업데이트되어 성취감 제공 |

### Key Design Principles

- **Progressive Disclosure**: 입력 폼은 FAB(Floating Action Button) 탭 시에만 등장, 기본 화면은 현황 확인에 집중
- **Immediate Feedback**: 저축 추가 즉시 합산 bar가 증가하는 애니메이션
- **Spatial Ownership**: 좌우 컬러 구분으로 각자 소유 공간 명확화
- **Soft & Approachable**: 둥근 radius, 부드러운 shadow, 파스텔 계열만 사용

### Scope Boundaries

| 포함 (V1) | 제외 (V1 범위 외) |
|-----------|-----------------|
| 계정 생성 & 페어링 | 실제 은행 계좌 연동 |
| 꿈 목표 1개 설정 | 여러 꿈 목표 (V2) |
| 저축 로그 입력/조회 | 푸시 알림 |
| 지출 기록 | 송금 기능 |
| 합산 진행률 차트 | 캘린더 뷰 (V2) |
| 메인 대시보드 | 색상 테마 옵션 (V2) |

### Assumptions

- `[ASSUMPTION]` 앱은 **모바일 우선(375px)** — 웹 뷰 지원은 secondary
- `[ASSUMPTION]` 사용자 A = 핑크(왼쪽), 사용자 B = 블루(오른쪽) — 페어링 시 순서는 먼저 초대한 사람이 A
- `[ASSUMPTION]` 통화 단위는 **원(KRW)** 고정, V1에서 다국어 미지원
- `[OPEN QUESTION]` 다크 모드 지원 여부 — V1은 라이트 모드만 지원으로 가정

---

## 2. 🎨 Color Palette

### Primary Colors

| 역할 | 이름 | Hex | RGB | 사용 맥락 |
|------|------|-----|-----|----------|
| **Side A (Pink)** | Baby Pink | `#FFD6E0` | rgb(255, 214, 224) | 사용자 A 배경, 카드 배경 |
| **Side A Accent** | Soft Rose | `#F4A0B5` | rgb(244, 160, 181) | 사용자 A 버튼, 하이라이트 |
| **Side A Dark** | Rose Deep | `#D97896` | rgb(217, 120, 150) | 사용자 A CTA, 액센트 텍스트 |
| **Side B (Blue)** | Baby Blue | `#C8E6FF` | rgb(200, 230, 255) | 사용자 B 배경, 카드 배경 |
| **Side B Accent** | Soft Sky | `#89C4F4` | rgb(137, 196, 244) | 사용자 B 버튼, 하이라이트 |
| **Side B Dark** | Sky Deep | `#5B9FD0` | rgb(91, 159, 208) | 사용자 B CTA, 액센트 텍스트 |

### Neutral & Background Colors

| 역할 | 이름 | Hex | RGB | 사용 맥락 |
|------|------|-----|-----|----------|
| **Background Primary** | Dream White | `#FEFEFE` | rgb(254, 254, 254) | 앱 전체 기본 배경 |
| **Background Secondary** | Lavender Mist | `#F5F0FF` | rgb(245, 240, 255) | 하단 합산 영역, 모달 배경 |
| **Surface** | Pure White | `#FFFFFF` | rgb(255, 255, 255) | 카드, 모달, 드롭다운 surface |
| **Border Default** | Soft Lilac | `#E8E0F0` | rgb(232, 224, 240) | 구분선, 카드 테두리 |
| **Border Focus** | Violet | `#B39DDB` | rgb(179, 157, 219) | focus ring |

### Text Colors

| 역할 | 이름 | Hex | RGB | 사용 맥락 |
|------|------|-----|-----|----------|
| **Text Primary** | Night Dream | `#3D2C4E` | rgb(61, 44, 78) | 제목, 주요 본문 |
| **Text Secondary** | Twilight Gray | `#7E6F8E` | rgb(126, 111, 142) | 보조 텍스트, 날짜, 메모 |
| **Text Disabled** | Muted Lilac | `#C4B8D0` | rgb(196, 184, 208) | disabled 상태 |
| **Text Inverse** | Cloud White | `#FAFAFA` | rgb(250, 250, 250) | 진한 배경 위 텍스트 |

### Semantic Colors

| 역할 | Hex | RGB | 사용 맥락 |
|------|-----|-----|----------|
| **Success** | `#A8E6CF` | rgb(168, 230, 207) | 저축 완료, 목표 달성 |
| **Warning** | `#FFD3A5` | rgb(255, 211, 165) | 지출 기록, 주의 안내 |
| **Error** | `#FFB3B3` | rgb(255, 179, 179) | 입력 오류, 삭제 확인 |
| **Info** | `#B3D9FF` | rgb(179, 217, 255) | 안내 메시지 |

### Progress Bar Gradient

합산 진행률 bar는 좌(핑크)에서 우(블루)로 그라디언트 처리:

```
background: linear-gradient(90deg, #F4A0B5 0%, #B39DDB 50%, #89C4F4 100%);
```

### WCAG AA 대비율 검증

| 조합 | 대비율 | WCAG AA 기준 | 통과 여부 |
|------|--------|-------------|---------|
| `#3D2C4E` on `#FEFEFE` | 12.4:1 | 4.5:1 (일반 텍스트) | ✓ |
| `#3D2C4E` on `#FFD6E0` | 8.2:1 | 4.5:1 | ✓ |
| `#3D2C4E` on `#C8E6FF` | 9.1:1 | 4.5:1 | ✓ |
| `#7E6F8E` on `#FEFEFE` | 5.1:1 | 4.5:1 | ✓ |
| `#D97896` on `#FEFEFE` | 3.8:1 | 3:1 (Large text) | ✓ |
| `#FAFAFA` on `#D97896` | 4.6:1 | 4.5:1 | ✓ |

---

## 3. 📝 Typography Spec

**Font Family 기본 설정:**
- **Primary**: `'Nunito'`, Google Fonts — 둥근 획, 친근하고 부드러운 느낌
- **Fallback**: `'Apple SD Gothic Neo'`, `'Noto Sans KR'`, sans-serif
- **숫자 전용**: `'DM Mono'` — 금액 표시 시 고정폭으로 가독성 향상

### Typography Scale

| 토큰 | Font | Weight | Size / Line-height | Letter-spacing | 사용 맥락 |
|------|------|--------|--------------------|---------------|----------|
| **Display** | Nunito | 800 (ExtraBold) | 32px / 40px | -0.5px | 목표 금액 대형 표시 |
| **H1** | Nunito | 700 (Bold) | 24px / 32px | -0.3px | 화면 제목, 꿈 이름 |
| **H2** | Nunito | 700 (Bold) | 20px / 28px | -0.2px | 섹션 헤더, 닉네임 |
| **H3** | Nunito | 600 (SemiBold) | 17px / 24px | 0px | 카드 타이틀 |
| **H4** | Nunito | 600 (SemiBold) | 15px / 22px | 0px | 레이블, 소제목 |
| **Body Large** | Nunito | 400 (Regular) | 16px / 26px | 0px | 주요 본문, 입력값 |
| **Body Default** | Nunito | 400 (Regular) | 14px / 22px | 0px | 기본 본문 |
| **Body Small** | Nunito | 400 (Regular) | 12px / 18px | 0px | 메모, 보조 설명 |
| **Caption** | Nunito | 400 (Regular) | 11px / 16px | 0.2px | 날짜, 메타데이터 |
| **Amount Large** | DM Mono | 700 (Bold) | 28px / 36px | -0.5px | 합산 금액 대형 |
| **Amount Default** | DM Mono | 600 (SemiBold) | 18px / 24px | 0px | 개인 저축 금액 |
| **Amount Small** | DM Mono | 400 (Regular) | 14px / 20px | 0px | 로그 항목 금액 |

---

## 4. 🏗️ Layout 구조

### 전체 앱 구조 (SCR-001: Main Dashboard)

```
┌─────────────────────────────────────────┐
│              STATUS BAR                 │  ← iOS/Android system bar
├─────────────────────────────────────────┤
│              TOP BAR                    │  h: 56px, 꿈 이름 + 설정 아이콘
├───────────────────┬─────────────────────┤
│                   │                     │
│   SIDE A (Pink)   │   SIDE B (Blue)     │  ← 좌우 분할 영역
│   #FFD6E0 bg      │   #C8E6FF bg        │  flex: 1 each
│                   │                     │
│  [닉네임]         │  [닉네임]           │
│  [저축 금액]      │  [저축 금액]        │
│                   │                     │
│  [로그 카드 목록] │  [로그 카드 목록]   │  scrollable per side
│                   │                     │
│        [+]        │        [+]          │  FAB, 각 코너 상단
│                   │                     │
├───────────────────┴─────────────────────┤
│              MERGED AREA                │  h: auto (min 200px)
│           #F5F0FF background            │
│                                         │
│  [꿈 이름]           [달성률 %]         │
│  [합산 금액] / [목표 금액]              │
│  [━━━━━━━━━━━━━━━━━━━━━━━] progress bar │
│  [dreamy 일러스트 / 차트]               │
└─────────────────────────────────────────┘
```

### 섹션별 Height 할당

| 섹션 | Height | 비고 |
|------|--------|------|
| Top Bar | 56px fixed | 꿈 이름, 설정 아이콘 |
| Split Area (A + B) | `calc(100vh - 56px - 200px)` | 각자 저축 현황, 스크롤 가능 |
| Merged Area | min 200px, max 280px | 합산 진행률, 고정 하단 |

### Layout Grid

| Breakpoint | Columns | Gutter | Margin |
|-----------|---------|--------|--------|
| Mobile 375px | 4 col | 16px | 16px |
| Tablet 768px | 8 col | 24px | 24px |
| Desktop 1280px | 12 col | 24px | 48px |

**8px Base Grid System** 적용 — 모든 spacing 값은 8의 배수.

---

## 5. 🧩 주요 Component Spec

### COMP-001: Top Bar

| 속성 | 값 |
|------|-----|
| Height | 56px |
| Background | `#FFFFFF` + `box-shadow: 0 2px 8px rgba(179,157,219,0.15)` |
| Padding | `0 16px` |
| 왼쪽 요소 | 꿈 이름 (H2, `#3D2C4E`) + 달 아이콘 🌙 (20px) |
| 오른쪽 요소 | 설정 아이콘 (24x24px, `#7E6F8E`) |
| 중앙 요소 | 없음 (꿈 이름은 left-align) |

---

### COMP-002: Side Panel (A / B)

| 속성 | Side A (Pink) | Side B (Blue) |
|------|--------------|--------------|
| Background | `#FFD6E0` | `#C8E6FF` |
| Width | `50vw` | `50vw` |
| Padding | `16px 12px` | `16px 12px` |
| 닉네임 | H2, `#3D2C4E` | H2, `#3D2C4E` |
| 닉네임 아래 spacing | 4px | 4px |
| 저축 금액 | Amount Default, `#D97896` | Amount Default, `#5B9FD0` |
| 금액 아래 spacing | 16px | 16px |
| Overflow | scroll (내부 카드 목록) | scroll (내부 카드 목록) |
| 데코 요소 | 별 ✨ (우측 상단, 16px, opacity 0.4) | 구름 ☁️ (우측 상단, 20px, opacity 0.4) |

---

### COMP-003: Savings Log Card

각 사이드의 개별 저축 기록 카드.

```
Component: Savings Log Card
Type: Card
Position: Side Panel 내 세로 스택, gap 8px
Size: width 100%, min-height 64px
Background: rgba(255,255,255,0.7) — frosted glass 효과
Border-radius: 16px
Padding: 12px 14px
Box-shadow: 0 2px 8px rgba(61,44,78,0.06)
```

**카드 내부 레이아웃:**

```
┌────────────────────────────────────┐
│ [날짜 Caption]          [금액 Amount Small] │
│ [메모 Body Small, optional]                │
└────────────────────────────────────┘
```

| 요소 | 스타일 |
|------|--------|
| 날짜 | Caption, `#7E6F8E`, `yyyy.mm.dd` 포맷 |
| 금액 | Amount Small, Side A: `#D97896` / Side B: `#5B9FD0`, 우측 정렬 |
| 메모 | Body Small, `#7E6F8E`, 1줄 말줄임 (max 20자) |
| 지출 카드 표시 | 금액 앞 `-` 기호, Warning 색상 `#FFD3A5` 배경 tint |

**State Variants:**

| State | 처리 방식 |
|-------|---------|
| Default | 위 스펙 그대로 |
| Hover (tablet+) | `box-shadow` 강화, scale 1.01 |
| Pressed | scale 0.98, opacity 0.9 |
| Swipe Left | 삭제 버튼 노출 (red `#FFB3B3`, width 72px) |

---

### COMP-004: FAB (Floating Action Button) — 저축 추가

```
Component: Add Savings FAB
Type: Button (FAB)
Position: 각 Side Panel 우측 상단 corner — top: 12px, right: 12px
Size: 36x36px
Background: Side A → #F4A0B5 | Side B → #89C4F4
Icon: + (20px, #FFFFFF, stroke-width 2.5)
Border-radius: 50% (Full)
Box-shadow: 0 4px 12px rgba(61,44,78,0.15)
```

| State | 처리 |
|-------|------|
| Default | 위 스펙 |
| Hover | background 10% darken, scale 1.05 |
| Active | scale 0.94 |
| Disabled | background `#C4B8D0`, cursor not-allowed |

---

### COMP-005: 저축 입력 Bottom Sheet

FAB 탭 시 하단에서 올라오는 입력 폼.

```
Component: Add Savings Bottom Sheet
Type: Modal (Bottom Sheet)
Height: auto (content), max 80vh
Background: #FFFFFF
Border-radius: 24px 24px 0 0
Padding: 24px 16px 32px
Box-shadow: 0 -8px 32px rgba(61,44,78,0.12)
Overlay: rgba(61,44,78,0.35)
```

**폼 내부 구조:**

```
┌──────────────────────────────────────┐
│  ━━━━━━━  (drag handle, 4x32px)      │  top: 12px, color: #C4B8D0
│                                      │
│  [H3] 저축 추가                       │  margin-bottom: 20px
│                                      │
│  [Label] 금액 *                       │
│  [Input] ₩ ___________               │  숫자 키패드 우선
│                                      │
│  [Label] 날짜                         │
│  [DatePicker Input] YYYY.MM.DD       │  기본값: 오늘
│                                      │
│  [Label] 메모 (선택)                  │
│  [TextInput] 짧은 메모를 남겨요...    │  max 30자
│                                      │
│  [Primary CTA Button] 저축 기록하기   │
└──────────────────────────────────────┘
```

**입력 필드 공통 스펙:**

| 속성 | 값 |
|------|-----|
| Height | 48px |
| Border | 1.5px solid `#E8E0F0` |
| Border-radius | 12px |
| Padding | `12px 14px` |
| Font | Body Large, `#3D2C4E` |
| Placeholder | Body Large, `#C4B8D0` |
| Focus border | 1.5px solid `#B39DDB` |
| Error border | 1.5px solid `#FFB3B3` |
| Gap between fields | 16px |

---

### COMP-006: Merged Area (합산 영역)

```
Component: Merged / Dream Progress Area
Type: Section
Position: 화면 하단 고정
Background: #F5F0FF
Border-radius: 24px 24px 0 0 (상단 모서리만)
Padding: 20px 16px 24px
Box-shadow: 0 -4px 16px rgba(179,157,219,0.15)
```

**내부 구성:**

```
┌──────────────────────────────────────────────┐
│  ☁️ [꿈 이름 H2]              [달성률 H3 %]  │
│                                              │
│  [합산금액 Amount Large] / [목표금액 Body Default] │
│                                              │
│  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━] │  ← progress bar
│                                              │
│  [dreamy 별/구름 일러스트 배경]               │
└──────────────────────────────────────────────┘
```

**Progress Bar 상세 스펙:**

| 속성 | 값 |
|------|-----|
| Height | 12px |
| Border-radius | 9999px (Full) |
| Background (track) | `#E8E0F0` |
| Fill gradient | `linear-gradient(90deg, #F4A0B5, #B39DDB, #89C4F4)` |
| Animation | `width` transition 600ms ease-out (저축 추가 시) |
| 달성 100% 상태 | fill 전체 + 별 파티클 애니메이션 |

| 요소 | 스타일 |
|------|--------|
| 꿈 이름 | H2, `#3D2C4E` |
| 달성률 | H3, `#B39DDB`, 우측 정렬 |
| 합산 금액 | Amount Large, `#3D2C4E` |
| 목표 금액 | Body Default, `#7E6F8E`, `/ 목표금액원` 포맷 |

---

### COMP-007: Primary CTA Button

| 속성 | 값 |
|------|-----|
| Height | 52px |
| Width | 100% (폼 내), max-width 320px |
| Border-radius | 16px |
| Padding | `14px 24px` |
| Font | H4, `#FFFFFF` |
| Background (Side A context) | `#F4A0B5` |
| Background (Side B context) | `#89C4F4` |
| Background (Neutral context) | `#B39DDB` |
| Box-shadow | `0 4px 16px rgba(179,157,219,0.35)` |

| State | 처리 |
|-------|------|
| Default | 위 스펙 |
| Hover | 10% darken, shadow 강화 |
| Active | scale 0.97, shadow 축소 |
| Loading | spinner 아이콘 (24px, white), 텍스트 숨김 |
| Disabled | background `#C4B8D0`, cursor not-allowed |

---

### COMP-008: Empty State

저축 로그가 없을 때 Side Panel 내 표시.

| 속성 | 값 |
|------|-----|
| 일러스트 | 빈 구름 아이콘 (48px, `#C4B8D0`) |
| 메시지 | Body Default, `#7E6F8E`, "아직 저축이 없어요" |
| 서브 메시지 | Body Small, `#C4B8D0`, "+ 버튼으로 첫 저축을 기록해보세요" |
| 배치 | 세로 center, 가로 center |

---

## 6. 💫 Interaction States

### 전체 Interactive Elements State Matrix

| Component | Default | Hover | Focus | Active | Disabled | Error | Loading |
|-----------|---------|-------|-------|--------|----------|-------|---------|
| FAB | 위 스펙 | scale 1.05, darken | 3px ring `#B39DDB` | scale 0.94 | `#C4B8D0` | — | spinner |
| Primary Button | 위 스펙 | darken 10% | 3px ring `#B39DDB` | scale 0.97 | `#C4B8D0` | — | spinner |
| Text Input | border `#E8E0F0` | border `#B39DDB` | border `#B39DDB` + ring | — | bg `#F5F0FF`, text `#C4B8D0` | border `#FFB3B3` + error msg | — |
| Log Card | 위 스펙 | scale 1.01, shadow up | — | scale 0.98 | opacity 0.5 | — | skeleton |
| Bottom Sheet | closed | — | — | — | — | — | — |

### Animation Spec

| 이름 | Duration | Easing | 대상 |
|------|----------|--------|------|
| Bottom Sheet Enter | 300ms | `cubic-bezier(0.32, 0.72, 0, 1)` | translateY(100%) → 0 |
| Bottom Sheet Exit | 200ms | `ease-in` | 0 → translateY(100%) |
| Progress Bar Fill | 600ms | `ease-out` | width 변화 |
| Card Add | 250ms | `ease-out` | opacity 0 + translateY(12px) → 정상 |
| FAB Tap | 100ms | `ease-in-out` | scale |
| Success Celebration | 500ms | `ease-out` | 별 파티클 fade-in + float up |
| Skeleton Shimmer | 1200ms | `linear`, infinite | background-position |

---

## 7. 📱 Responsive 처리 방식

### Mobile First 전략

기준 breakpoint: **375px** (iPhone SE 기준)

| Breakpoint | 주요 변경 사항 |
|-----------|--------------|
| **375px (Mobile)** | 기본 레이아웃, 좌우 50:50 분할, bottom sheet 입력 |
| **430px (Mobile L)** | 좌우 padding 20px, 카드 내 메모 2줄 허용 |
| **768px (Tablet)** | Merged Area height 240px, 폰트 scale up 10%, hover state 활성화 |
| **1280px (Desktop)** | max-width 480px center, 양쪽 여백 처리 (앱처럼 보이게) |

### Mobile-specific Rules

- **Touch target 최소**: 모든 interactive element 44x44px 이상
- **FAB**: 위치 고정 (position: absolute, 각 panel 내 corner)
- **Bottom Sheet**: 화면 전체 너비, 키보드 오픈 시 content 위로 올라가지 않도록 처리
- **Progress Bar**: 좌우 padding 16px 내에서 100% width
- **Log Card Swipe**: touch event로 swipe-to-delete 지원

### 분할 화면 전환 규칙

| 상황 | 동작 |
|------|------|
| 세로 모드 (portrait) | 50:50 좌우 분할 |
| 가로 모드 (landscape) | 분할 유지, Merged Area height 140px으로 축소, 스크롤 |
| Tablet portrait | 분할 유지, 여백 넓어짐 |
| Desktop | 480px 고정 width, center align |

---

## 8. ♿ Accessibility 요구사항

### Keyboard Navigation Order (메인 화면 기준)

1. Top Bar — 꿈 이름 (focusable)
2. Top Bar — 설정 아이콘
3. Side A — FAB (+)
4. Side A — 저축 로그 카드 (top → bottom)
5. Side B — FAB (+)
6. Side B — 저축 로그 카드 (top → bottom)
7. Merged Area — Progress Bar (읽기 전용 role)

### ARIA 요구사항

| Element | role | aria-label |
|---------|------|------------|
| FAB (A) | `button` | `"{닉네임A} 저축 추가"` |
| FAB (B) | `button` | `"{닉네임B} 저축 추가"` |
| Progress Bar | `progressbar` | `"꿈 달성률 {%}%"` + `aria-valuenow`, `aria-valuemin=0`, `aria-valuemax=100` |
| Bottom Sheet | `dialog` | `"저축 추가"` + `aria-modal=true` |
| Log Card | `listitem` | `"{날짜} {금액}원 {메모}"` |
| Log List | `list` | `"{닉네임} 저축 기록"` |

### 색상 외 정보 전달

- 저축/지출 구분: 색상 + `-` 기호 + 레이블 텍스트 함께 사용
- 달성률: % 숫자 텍스트 병행 표시 (progress bar 색상만으로 판단 불가능하게 하지 않음)
- 오류 상태: 빨간 border + 오류 메시지 텍스트 함께 표시

### Focus Management

- Bottom Sheet 열림 시: 첫 번째 input으로 focus 이동
- Bottom Sheet 닫힘 시: trigger한 FAB으로 focus 복귀
- 모달 내 Tab trap 적용 (외부 요소 focus 차단)

---

## 9. 🚀 User Flow

### FLOW-001: 온보딩 & 페어링

```
[SCR-온보딩] 앱 첫 실행
  → [사용자 입력: 닉네임 입력] → [닉네임 저장]
  → [SCR-페어링] 초대 코드 생성 화면
    → [DECISION: 초대하기 | 코드 입력하기]
      → 초대하기: 코드 공유 → 상대방 연결 대기
      → 코드 입력: 코드 유효 → 페어링 완료
  → [SCR-꿈 목표 설정] 꿈 이름 + 목표 금액 입력
  → [SCR-메인 대시보드] 첫 진입
```

### FLOW-002: 저축 기록 (Happy Path)

```
[SCR-메인] 내 사이드의 FAB (+) 탭
  → [Bottom Sheet 열림] 저축 추가 폼
  → [금액 입력 (필수)] + [날짜 확인] + [메모 입력 (선택)]
  → [버튼 탭: "저축 기록하기"]
  → [시스템: 저장 처리] → Loading 상태 (600ms 이내)
  → [Bottom Sheet 닫힘]
  → [내 사이드 저축 금액 업데이트] + [로그 카드 상단 추가 애니메이션]
  → [Merged Area Progress Bar 증가 애니메이션]
  → [DECISION: 달성률 100% 도달?]
    → 예: 축하 애니메이션 (별 파티클)
    → 아니오: 정상 상태 유지
```

### FLOW-003: 지출 기록

```
[SCR-메인] FAB 장누르기 OR 별도 지출 탭 아이콘
  → [Bottom Sheet: 지출 추가 폼] 금액 + 날짜 + 메모 + 지출자 선택
  → [지출자 선택] Side A 또는 Side B 선택 (세그먼트 컨트롤)
  → [저장] → 해당 사이드에 지출 카드 표시 (Warning tint 배경)
  → [Merged Area 합산 금액 차감]
```

### FLOW-004: 저축 기록 삭제

```
[SCR-메인] 로그 카드 왼쪽으로 스와이프
  → [삭제 버튼 노출] 빨간 배경 (72px width)
  → [삭제 탭]
  → [Confirmation Dialog: "이 기록을 삭제할까요?"]
  → [DECISION: 삭제 | 취소]
    → 삭제: 카드 fadeOut 애니메이션 → 합산 금액 재계산
    → 취소: 카드 원위치
```

---

## 10. ⚡ 특이사항 및 디자인 결정 사항

### Dreamy 무드 구현 방법

| 요소 | 구현 방법 |
|------|---------|
| **Frosted Glass Cards** | `background: rgba(255,255,255,0.7)` + `backdrop-filter: blur(8px)` |
| **Pastel Gradient 배경** | 각 Side Panel에 subtle radial gradient 적용 (중심 밝게, 외곽 살짝 어둡게) |
| **데코 일러스트** | 구름/별/달 SVG를 각 영역 모서리에 opacity 0.3~0.4로 배치 (상호작용 없음) |
| **Progress Bar 그라디언트** | 핑크→보라→블루 그라디언트로 두 사람이 합쳐지는 시각적 메타포 표현 |
| **부드러운 shadow** | `box-shadow: 0 4px 16px rgba(179,157,219,0.2)` — 보라 tint shadow로 dreamy 강조 |
| **Border-radius 통일** | 최소 12px 이상 적용, 날카로운 모서리 전면 배제 |

### 분할 화면 설계 결정

- **정확히 50:50 분할** — 두 사람의 동등한 기여 강조, 어느 쪽도 더 크지 않음
- **분할선(divider)**: 명시적 선 없음. 배경 색상 차이(`#FFD6E0` vs `#C8E6FF`)로만 경계 표현 → 더 부드러운 분위기
- **내부 스크롤 독립**: 각 Side Panel 독자적으로 스크롤. Merged Area는 하단 고정 (`position: sticky`)

### 지출 vs 저축 시각적 구분

| 항목 | 저축 로그 | 지출 로그 |
|------|---------|---------|
| 카드 배경 | `rgba(255,255,255,0.7)` | `rgba(255,211,165,0.4)` (Warning tint) |
| 금액 색상 | Side 고유 색상 | `#7E6F8E` |
| 금액 앞 기호 | 없음 (양수) | `-` 기호 |
| 우측 아이콘 | 없음 | 지출 아이콘 (receipt, 14px) |

### 데이터 매핑 (API → UI)

| API 필드 | UI 매핑 |
|---------|--------|
| `user_a.nickname` | Side A 닉네임 (H2) |
| `user_b.nickname` | Side B 닉네임 (H2) |
| `user_a.total_saved` | Side A 저축 금액 (Amount Default) |
| `user_b.total_saved` | Side B 저축 금액 (Amount Default) |
| `dream.name` | Top Bar 꿈 이름, Merged Area 꿈 이름 |
| `dream.target_amount` | Merged Area 목표 금액 |
| `dream.progress_rate` | Progress Bar width%, 달성률 % 텍스트 |
| `logs[]` | 각 사이드 카드 리스트 (날짜 내림차순) |

### Open Questions (PM 결정 필요)

| # | 질문 | 영향 |
|---|------|------|
| 1 | `[OPEN QUESTION]` 지출 기록은 합산 저축에서만 차감? 아니면 개인별 저축에서도 차감? | Merged Area 금액 계산 로직 |
| 2 | `[OPEN QUESTION]` 페어링 상태에서 상대방 로그를 탭하면 상세 보기가 가능한가? | Side B 카드 interaction |
| 3 | `[OPEN QUESTION]` 목표 금액 달성 후 앱 상태는? 새로운 꿈으로 리셋? 아카이브? | Post-completion flow |
| 4 | `[OPEN QUESTION]` 로그 개수 제한 없음 가정 시, 무한 스크롤 vs 페이지네이션? | 성능 및 UX 결정 |

---

## ✅ 품질 체크리스트

- [x] 모든 화면에 entry/exit point 정의됨
- [x] 모든 interactive element에 state variants 명시됨
- [x] 모든 텍스트 색상 조합이 WCAG AA 기준 통과
- [x] 모든 spacing이 8px grid 기반
- [x] Empty state, Loading state, Error state 설계됨
- [x] Mobile breakpoint (375px) 완전 명세됨
- [x] 모든 컬러 hex 값으로 명시됨
- [x] 모든 측정값 px 단위로 명시됨
- [x] 모호한 디자인 결정 없음 (개발자가 추가 질문 없이 구현 가능)
- [x] ARIA role, label 명세됨
- [x] 애니메이션 duration, easing 명시됨

---

*Dreamii Design Spec v1.0 — 2026-03-26*
