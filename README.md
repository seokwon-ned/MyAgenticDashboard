# SecondBrain

사내용 **Agentic OS 대시보드** — 한 화면에서 AI 에이전트(Claude · ChatGPT/Codex · Gemini)에게 지시하고, 진행 상황을 보고, 승인합니다.

- 중앙: **Core Orb**(실제 그래프 노드를 회전하는 구에 배치, 상태 표시) / 지식 그래프 2D·3D / TASKS 칸반 보드
- Skill Backbone: Task → Skill → Automation 승격 (Skills · Routines · Approvals 위젯 연동)
- 좌·우: 위젯 플러그인 보드 (드래그로 위치 이동, 편집 모드에서 추가·제거·설정)
- 하단: 커맨드 바 — 엔진 지정(⌘1~4, `@claude` `@codex` `@gemini`), ⌘K
- 테마 10종 (라이트 7 · 다크 3, Deep Space 포함)

> 현재 단계: **M1 (UI, 목업 데이터)** — 백엔드(FastAPI + DB)와 실제 AI 실행은 M2·M3에서 진행

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## 문서

- [PLAN.md](PLAN.md) — 계획서 (아키텍처, 데이터 모델, API, 보안, 마일스톤)
- [WIDGETS.md](WIDGETS.md) — 위젯(보드) 플러그인 개발 가이드

## 구조

```
src/
  App.tsx              레이아웃 · 상태(테마, 엔진, 위젯 배치)
  components/          Core Orb, 그래프, 칸반, 엔진 선택, 테마 선택, 브레인 로고
  dashboard/           위젯 플러그인 규약 · 자동 등록 · 배치 편집
  widgets/<id>/        위젯 플러그인 (폴더 하나 = 보드 하나)
  data/                목업 데이터 · AI 엔진 정의 · 작업 데이터 · skill 모델/공유 스토어(skills.ts)
  themes.ts            테마 정의
```
