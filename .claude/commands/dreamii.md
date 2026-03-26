# Dreamii 앱 빌드 파이프라인

Dreamii 앱을 아래 단계에 따라 순서대로 빌드합니다. **각 단계가 끝나면 반드시 유저의 확인을 받고 다음 단계로 넘어갑니다.**

---

## 파이프라인 규칙

1. **에이전트 실행** → 작업 완료 후 리포트 파일 저장
2. **리포트 파일 경로를 유저에게 안내** → "파일을 확인하고 수정할 부분이 있으면 직접 편집해주세요"
3. **유저 확인 대기** → "다음 단계로 넘어갈까요?" 라고 물어보기
4. **유저가 OK하면** 리포트 파일을 다시 읽고 (편집 반영) → 다음 단계 진행
5. **절대 유저 확인 없이 다음 단계로 넘어가지 않기**

---

## 리포트 형식 규칙

모든 리포트는 아래 형식을 따릅니다:
- **언어**: 한국어 베이스, 기술 용어·UI 용어는 영어 그대로 사용 (예: layout, component, padding, breakpoint)
- **구조**: 섹션별 헤더, 표(table), 체크리스트 적극 활용
- **시각화**: 이모지로 섹션 구분, 중요 항목은 bold 처리
- **길이**: 핵심만, 불필요한 설명 제거
- **저장 위치**: `/Users/joohyunjeon/Desktop/Dreamii/reports/` 폴더

---

## 단계별 작업

### STEP 1 — UX Design Spec (`ux-design-spec-writer` 에이전트)

- PRD 파일 읽기: `/Users/joohyunjeon/Desktop/Dreamii/dreamii_prd.md`
- 프로젝트 브리프 읽기: `/Users/joohyunjeon/Desktop/Dreamii/dreamii_project_brief.md`
- 디자인 스펙 작성 후 리포트 저장: `/Users/joohyunjeon/Desktop/Dreamii/reports/01_design_spec.md`

리포트 포함 내용:
- 색상 팔레트 (hex 값 포함 표)
- 타이포그래피 스펙
- 레이아웃 구조 (섹션별 설명)
- 주요 컴포넌트 스펙
- Responsive 처리 방식
- 특이사항 또는 디자인 결정 사항

---

### STEP 2 — 앱 빌드 (`fullstack-prd-builder` 에이전트)

- STEP 1 리포트 읽기: `/Users/joohyunjeon/Desktop/Dreamii/reports/01_design_spec.md`
- PRD 읽기: `/Users/joohyunjeon/Desktop/Dreamii/dreamii_prd.md`
- 빌드 대상 폴더: `/Users/joohyunjeon/Desktop/Dreamii/`
- 파일 생성: `index.html`, `style.css`, `app.js` (vanilla HTML/CSS/JS only, no frameworks)
- 빌드 완료 후 리포트 저장: `/Users/joohyunjeon/Desktop/Dreamii/reports/02_build_report.md`

리포트 포함 내용:
- 생성된 파일 목록 및 각 파일 역할
- 구현된 기능 체크리스트
- 주요 기술 결정 사항
- 미구현 항목 (있을 경우)

---

### STEP 3 — QA 검토 (`qa-research-analyst` 에이전트)

- 생성된 파일 읽기: `index.html`, `style.css`, `app.js`
- PRD 기준으로 요구사항 대비 구현 검토
- QA 리포트 저장: `/Users/joohyunjeon/Desktop/Dreamii/reports/03_qa_report.md`

리포트 포함 내용:
- 요구사항별 Pass/Fail 표
- 발견된 버그 목록 (심각도, 재현 방법, 수정 제안)
- UX 이슈
- 총평

---

### STEP 4 — 버그 수정

- QA 리포트를 기반으로 버그 직접 수정
- 수정 완료 후 유저에게 요약 보고

---

## 시작 방법

`$ARGUMENTS`가 있으면 해당 단계부터 시작합니다.
없으면 STEP 1부터 시작합니다.

지금 바로 STEP 1을 시작하기 전에 유저에게 "STEP 1 (Design Spec)부터 시작할까요?" 라고 먼저 물어보세요.
