# SecondBrain — 사내용 Agentic OS 대시보드 계획서

> 최종 수정: 2026-12-13 · 상태: **M1(UI) 완료 + M1.5(Core Orb · Skill Backbone) 완료, M2(백엔드) 착수 전**

---

## 0. 한눈에 보기

| 항목 | 내용 |
|---|---|
| 이름 | **SecondBrain** (브랜드 아이콘: 뇌 시각화 — `src/components/brainPaths.ts`) |
| 목표 | 영화 속 AI 비서처럼 **한 화면에서 AI 에이전트에게 지시하고, 진행 상황을 보고, 승인하는** 사내용 웹 대시보드 |
| 사용자 | 사내 구성원 (1차: 본인/소규모 팀 → 2차: 부서 단위) |
| 화면 | 웹앱 · 3단 레이아웃 (좌/우 위젯 보드 + 중앙 그래프·작업 보드 + 하단 커맨드 바) |
| AI 엔진 | 사내 허용 CLI 3종 — **Claude** (`claude -p`), **ChatGPT·Codex** (`codex exec`), **Gemini** (`gemini -p`) |
| 백엔드 | Python · FastAPI |
| 데이터 | 자체 DB (개발 SQLite → 운영 PostgreSQL + pgvector) |
| 확장성 | 모든 보드는 **위젯 플러그인** — 폴더 하나 추가로 새 보드 생성 ([WIDGETS.md](WIDGETS.md)) |

### 하지 않는 것 (Non-goals)
- 외부 SaaS LLM API 직접 호출 (사내 허용 CLI만 사용)
- 모바일 네이티브 앱, 데스크톱 패키징 (웹 반응형으로 대응)
- Obsidian 등 개인 노트 앱 연동 (자체 DB만 사용)

---

## 1. 조사 요약: Agentic OS가 갖춰야 할 기능

2026년 논문·업계 자료에서 공통으로 나오는 레이어와, 이 대시보드에서의 대응:

| 레이어 | 역할 | 대시보드 대응 | 상태 |
|---|---|---|---|
| 의도 인터페이스 | 자연어·음성으로 한 곳에서 명령 | 하단 커맨드 바, ⌘K, `@엔진` 지정 | UI ✅ / 실행 M3 |
| 에이전트 커널 | 의도 해석 → 작업 분해 → 에이전트 배정 | Auto 라우터, 작업(Task) 생성 | 목업 → M3·M5 |
| 도구 레이어 (MCP) | 메일·캘린더·파일·GitHub 표준 연결 | Connectors 위젯 | 목업 → M6 |
| 스킬 | 조합 가능한 능력 단위, Task→Skill→Automation 승격 | Skills 위젯, AI Prompt 위젯 | UI ✅ / 실행 M3 |
| 메모리 | 대화·장기 기억·지식 그래프 | 중앙 그래프 뷰 | UI ✅ / DB M2·M7 |
| 스케줄러 | 예약·트리거 작업 | Routines 위젯 | 목업 → M7 |
| 거버넌스 | 권한·승인·감사 로그 | Approvals 위젯, LOGS 탭 | 목업 → M4·M6 |
| 관측성 | 토큰·비용·지연·오류 | System 게이지, Engine Core 통계 | 목업 → M4 |

---

## 2. 현재 구현 현황 (M1 완료분)

| 영역 | 구현 내용 | 주요 파일 |
|---|---|---|
| 레이아웃 | 3단 HUD 레이아웃, 반응형(701~1000px 3단 유지·사이드 220px, 700px 이하 1열) | `src/App.tsx`, `src/styles.css` |
| Core Orb (기본 뷰) | 실제 그래프 노드를 구면 계층(core→hub→child→leaf)에 배치, 상태(Idle/Listening/Working/Speaking/Error)별 모션, hover·클릭·검색 연동 | `src/components/CoreOrb.tsx` |
| 중앙 그래프 | ORB/2D/3D 전환, 클릭 시 자식 펼치기/접기, 카테고리 필터, 검색, 활성 에이전트 흐름 효과 | `src/components/GraphView.tsx` |
| 작업 보드 | TASKS 탭 칸반 (4단계, 의존·차단 표시, 진행률, 드래그 이동) | `src/components/TaskBoard.tsx`, `src/data/tasks.ts` |
| AI 엔진 선택 | Engine Core 덱, 커맨드 바 칩, ⌘1~4, `@claude/@codex/@gemini`, Auto 라우팅(키워드 규칙) | `src/components/Engines.tsx`, `src/data/providers.ts` |
| 위젯 플러그인 | 자동 등록, 헤더 드래그로 위치 이동, 편집 모드(추가·제거·설정), 위젯별 에러 격리 | `src/dashboard/*`, `src/widgets/*` (13종) |
| 테마 | 10종 (라이트 7, 다크 3 — Deep Space 별 배경 포함), 선택 저장 | `src/themes.ts`, `src/components/ThemePicker.tsx` |
| Skill Backbone | skill 데이터 모델(도메인·단계·트리거·커넥터·연속 성공), 승격 규칙, Skills/Routines/Approvals 공유 스토어, 그래프에 skill→tool 링크 | `src/data/skills.ts`, `src/widgets/{skills,routines,approvals}` |

**한계 (M2부터 해결)**: 모든 데이터가 목업, 저장은 브라우저(localStorage), AI 실제 실행 없음, 로그인 없음.
skill 승격 상태는 메모리 스토어라 새로고침 시 초기화되고, 그래프는 로드 시 1회 생성되어 승격이 즉시 반영되지 않음. Orb 상태는 Auto 데모 순환(실제 에이전트 상태 미연동).

### 2-1. Skill Backbone (2026-12-13)

Domain → **Task**(손으로) → **Skill**(한 번 적어 둠) → **Automation**(스스로 실행)

| 규칙 | 구현 |
|---|---|
| 손으로 두 번 했으면 skill로 | `task` 단계 streak ≥ 2 → "→ Skill로" 버튼 |
| 5회 연속 성공하면 자동화 | `skill` 단계 streak ≥ 5 → "→ 자동화" 버튼, Routines에 표시 |
| 발송·결제·게시는 수동 유지 | `sensitive` skill은 승격 불가, 실행 시 Approvals 대기열로 |

트리거: ⏰ 일정 · ⚡ 이벤트 · 👆 수동. 데이터 모델은 M2에서 `skills` 테이블로 이전 (5장).

### 2-2. 중앙 시각화: Core Orb + 그래프 하이브리드

- **Orb(기본)**: 평소에는 상태, 들여다볼 때는 구조 — 노드 클릭 시 노드 카드, 2D/3D 탭으로 상세 탐색
- **대규모 그래프 성능 전략** (적용됨): force 시뮬레이션 없이 계층 기반 O(n) 1회 배치 · LOD(상위 3단계만 상호작용·라벨, leaf는 점, 4,000개 초과 시 샘플링) · 카테고리별 링크 일괄 그리기 · 탭 숨김/일시정지 시 렌더 중단
- **추가 단계** (데이터 증가 시): 서버 지연 로딩(`/api/graph?root=&depth=`) · 서버 측 클러스터 집계 · Web Worker 레이아웃 · WebGL 렌더링 · 좌표 사전 계산 저장

---

## 3. 시스템 아키텍처

```
┌──────────────────────── 브라우저 (React + Vite) ────────────────────────┐
│  위젯 보드(플러그인)   중앙 그래프 / TASKS 칸반   커맨드 바(엔진 선택)       │
│        │  REST (/api/*)                 │  WebSocket (/ws)               │
└────────┼────────────────────────────────┼──────────────────────────────┘
         ▼                                ▼
┌──────────────────────── FastAPI 백엔드 (Python) ────────────────────────┐
│ 인증(SSO) · 권한(RBAC)                                                   │
│ ┌──────────┐ ┌──────────────┐ ┌────────────┐ ┌──────────┐ ┌──────────┐  │
│ │ 명령 라우터│→│ 작업 오케스트레이터│→│ 엔진 어댑터  │ │ 승인 정책 │ │ 스케줄러  │  │
│ │ (Auto)   │ │ (Task·Run 관리) │ │ claude/codex│ │ (HITL)   │ │(APScheduler)│ │
│ └──────────┘ └──────────────┘ │ /gemini CLI │ └──────────┘ └──────────┘  │
│                               └─────┬──────┘                            │
│ 이벤트 버스 (WebSocket 브로드캐스트) · 감사 로그 · 사용량 집계              │
└────────────────────────────────┬────────────────────────────────────────┘
                                 ▼
                 PostgreSQL (+ pgvector)   ·   작업 디렉터리(격리 workspace)
```

### 핵심 흐름: "명령 → 실행 → 결과"
1. 사용자가 커맨드 바에 입력 (엔진 지정 or Auto)
2. `POST /api/commands` → 라우터가 엔진 결정 → **Task + Run** 레코드 생성
3. 승인 정책 검사 → 필요 시 `pending_approval` 상태로 Approvals 위젯에 표시
4. 엔진 어댑터가 CLI를 하위 프로세스로 실행, stdout을 줄 단위로 WebSocket 전송
5. 화면: 커맨드 로그에 스트리밍, TASKS 칸반 카드 이동, 그래프 노드 발광
6. 종료 시 결과·소요시간·토큰(가능한 경우)을 DB 기록 → 통계 위젯 갱신

---

## 4. AI 엔진 어댑터 설계 (M3)

| 엔진 | 실행 명령 (비대화형) | 주 용도 (Auto 기본 규칙) |
|---|---|---|
| Claude | `claude -p "<prompt>" --output-format stream-json` | 긴 문서·분석, 계획 수립, 에이전트 작업 |
| ChatGPT·Codex | `codex exec "<prompt>"` | 코드 생성·수정·리뷰 |
| Gemini | `gemini -p "<prompt>"` | 대용량 컨텍스트, 검색 연계 |

> 각 CLI의 정확한 옵션(출력 형식, 모델 지정, 권한 플래그)은 사내 설치 버전으로 M3 착수 시 검증.

**공통 인터페이스** (`backend/engines/base.py`)
```python
class Engine(Protocol):
    id: str                                   # "claude" | "codex" | "gemini"
    async def health(self) -> EngineHealth    # 설치·로그인 상태, 버전
    async def run(self, req: RunRequest) -> AsyncIterator[RunEvent]  # 스트리밍
    async def cancel(self, run_id: str) -> None
```

**실행 안전장치**
- 작업마다 **격리된 작업 디렉터리** (`workspaces/<run_id>/`), 허용 경로 밖 접근 금지
- 타임아웃 (기본 10분, 작업 유형별 조정), 사용자 취소 시 프로세스 그룹 종료
- 동시 실행 제한 (엔진별 세마포어, 기본 3) → 초과분은 대기열
- 프롬프트는 셸 문자열이 아닌 **인자 배열**로 전달 (`create_subprocess_exec`), 셸 주입 차단
- CLI 인증 방식 결정 필요: **사용자별 자격 증명** vs **서비스 계정** (→ 9장 결정 사항)

**Auto 라우팅 단계적 고도화**
1. M3: 키워드 규칙 (현재 프론트 로직을 백엔드로 이전)
2. M5: 규칙 + 경량 분류 (가장 저렴한 엔진에게 "작업 유형 분류"만 질의)
3. 이후: 작업 결과 피드백(성공률·소요시간) 기반 가중치

---

## 5. 데이터 모델 (M2)

| 테이블 | 주요 컬럼 | 용도 |
|---|---|---|
| `users` | id, email, name, role, created_at | 사용자 (SSO 연동) |
| `dashboard_layouts` | user_id, layout(JSON), theme_id, default_engine, updated_at | 위젯 배치·설정·테마 (현재 localStorage 대체) |
| `nodes` | id, type, label, parent_id, props(JSON), embedding(vector) | 중앙 그래프 노드 |
| `edges` | source_id, target_id, kind | 그래프 연결 |
| `tasks` | id, title, status, priority, tags[], assignee, agent, progress, created_by | TASKS 칸반 |
| `task_deps` | task_id, depends_on_id | 의존·차단 관계 |
| `runs` | id, task_id, engine, prompt, status, started_at, ended_at, exit_code, tokens, cost | AI 실행 1건 |
| `run_events` | run_id, seq, ts, kind(stdout/stderr/status), data | 스트리밍 로그 (재생용) |
| `approvals` | id, run_id, action, requested_by, decided_by, decision, decided_at | 승인 대기·이력 |
| `skills` | id(slash명), domain, task, flow, stage(task/skill/automation), trigger_kind, trigger_spec, connectors[], streak, sensitive | Skill Backbone |
| `routines` | id, name, cron, prompt, engine, enabled, last_run_at, skill_id | 예약 작업 (automation 단계 skill) |
| `audit_logs` | id, ts, user_id, action, target, detail(JSON) | 감사 로그 (삭제 불가) |

마이그레이션: Alembic · ORM: SQLAlchemy 2.x (async)

---

## 6. API 설계 (M2~M4)

**REST**
| 메서드 | 경로 | 설명 |
|---|---|---|
| GET/PUT | `/api/me/layout` | 내 위젯 배치·테마·기본 엔진 |
| GET | `/api/graph?root=&depth=` | 그래프 노드/엣지 (지연 로딩) |
| GET/POST/PATCH | `/api/tasks`, `/api/tasks/{id}` | 작업 조회·생성·상태 변경 |
| POST | `/api/commands` | 명령 실행 → `{task_id, run_id}` |
| POST | `/api/runs/{id}/cancel` | 실행 취소 |
| GET | `/api/engines` | 엔진 상태·버전·통계 |
| GET/POST | `/api/approvals`, `/api/approvals/{id}/decide` | 승인 대기·결정 |
| GET | `/api/audit?from=&to=&user=` | 감사 로그 (관리자) |

**WebSocket `/ws` 이벤트**
| 이벤트 | 내용 | 받는 화면 |
|---|---|---|
| `run.output` | run_id, 텍스트 조각 | 커맨드 로그 |
| `run.status` | queued / running / done / failed / cancelled | 커맨드 로그, Agents 위젯 |
| `task.updated` | 작업 상태·진행률 | TASKS 칸반, Task Progress 위젯 |
| `approval.requested` | 승인 요청 | Approvals 위젯 (+ 알림) |
| `engine.stats` | 호출 수·지연 | Engine Core, System 위젯 |

---

## 7. 위젯 플러그인 로드맵

현재: 프론트 전용 플러그인 (UI + 목업 데이터).

| 단계 | 추가 기능 | 시점 |
|---|---|---|
| 1 | 위젯 배치·설정을 사용자별 DB 저장 | M2 |
| 2 | 위젯 공용 API 확장: `api.get/post`, `subscribe(event)` (WebSocket) | M2~M3 |
| 3 | 기존 목업 위젯 → 실데이터 연결 (Agents, Approvals, Task Progress, Engine Core, System) | M3~M4 |
| 4 | **백엔드 플러그인**: 위젯 폴더에 `backend.py`를 두면 전용 API 라우트 자동 등록 | M6 |
| 5 | 위젯 크기(1칸/2칸)·접기, 팀 공유 레이아웃 템플릿 | M8 |

추가 후보 위젯: 사내 시스템 상태(헬스체크), Jira/이슈 현황, 배포 현황, 회의록 요약, 팀 캘린더, 비용 리포트.

---

## 8. 보안·거버넌스 (회사 사용 필수)

| 항목 | 방안 | 시점 |
|---|---|---|
| 인증 | 사내 SSO (OIDC/SAML) — 방식 확정 필요 | M4 |
| 권한 | RBAC: `viewer` / `operator`(명령 실행) / `admin`(엔진·정책 설정, 감사 조회) | M4 |
| 승인 정책 | 외부 발송(메일·메시지), 파일 삭제, 저장소 push 등 **위험 작업은 승인 필수**; 정책은 DB에서 관리 | M4 |
| 감사 로그 | 모든 명령·승인·설정 변경 기록, 수정·삭제 불가, 보존 기간 정책 | M4 |
| 데이터 보호 | 프롬프트·결과 저장 시 민감정보 마스킹 옵션, 보존 기간 후 자동 삭제 | M6 |
| 비밀값 | CLI 자격 증명·DB 비밀번호는 서버 환경변수/비밀 저장소, 코드·DB 평문 저장 금지 | M2 |
| 실행 격리 | 작업별 디렉터리, 타임아웃, 동시성 제한 (4장) | M3 |
| 네트워크 | 사내망 전용 배포, HTTPS, CORS 제한 | M8 |

---

## 9. 마일스톤 (재정비)

| # | 이름 | 산출물 | 완료 기준 | 기간 |
|---|---|---|---|---|
| ✅ M1 | UI 골격 | 레이아웃, 그래프, 칸반, 엔진 선택, 위젯 플러그인, 테마 10종 | 목업으로 전 화면 동작 | 완료 |
| ✅ M1.5 | 시각화·스킬 | Core Orb 하이브리드 뷰, Skill Backbone(승격·승인 연동) | 목업으로 승격·승인 흐름 동작 | 완료 |
| M2 | 백엔드 기반 | `backend/` FastAPI, DB 스키마·마이그레이션, 레이아웃·그래프·작업 API, docker-compose | 새로고침해도 배치·작업이 유지되고, 그래프·칸반이 DB 데이터로 표시 | 1~1.5주 |
| M3 | 엔진 실행 | 엔진 어댑터 3종, `/api/commands`, WebSocket 스트리밍, 취소·타임아웃 | 커맨드 바에서 3개 엔진 각각 실제 실행·스트리밍·취소 성공 | 1.5~2주 |
| M4 | 거버넌스 | SSO 로그인, RBAC, 승인 정책·Approvals 실연동, 감사 로그, LOGS 탭 | 위험 작업이 승인 전 실행되지 않고, 모든 실행이 감사 로그에 남음 | 1.5주 |
| M5 | 오케스트레이션 | 명령 → 작업 자동 분해, 하위 작업을 엔진별 배정, 의존 순서 실행 | "기능 X 만들어줘" 한 줄이 칸반에 여러 카드로 생기고 순서대로 진행 | 2주 |
| M6 | 도구 연결 | MCP 커넥터(메일·캘린더·드라이브·GitHub), 백엔드 플러그인 | Connectors 토글이 실제 연결 상태 반영, 위젯이 사내 데이터 조회 | 1.5주 |
| M7 | 메모리·자동화 | 그래프 자동 갱신(작업·문서→노드), 벡터 검색, Routines 스케줄러, 아침 브리핑 | 예약 작업이 정해진 시간에 실행되고 결과가 그래프에 연결됨 | 1.5주 |
| M8 | 운영 준비 | 사내 서버 배포, 모니터링, 백업, 사용자 가이드, 팀 레이아웃 템플릿 | 팀원 3명 이상 1주간 실사용 | 1주 |
| M9 | 음성·연출 (선택) | 웨이크워드, 음성 명령, TTS 응답 | 음성으로 명령 실행 | 1주 |

전체 예상: M2~M8 약 **10~12주** (1인 기준, 사내 승인 절차 제외).

### M2 세부 작업 (다음 착수)
1. `backend/` 구조 생성: `app/main.py`, `app/api/`, `app/models/`, `app/engines/`, `app/core/config.py`
2. SQLAlchemy 모델 + Alembic 초기 마이그레이션 (5장 테이블 중 users·layouts·nodes·edges·tasks·task_deps)
3. 시드 스크립트: 현재 목업(그래프·작업)을 DB로 이관
4. API: `/api/me/layout`, `/api/graph`, `/api/tasks`
5. 프론트: `src/api/client.ts` 추가, layout·그래프·칸반을 API로 교체 (실패 시 목업 fallback)
6. Vite 개발 프록시 (`/api` → FastAPI), `docker-compose.yml` (app + postgres)
7. 테스트: pytest(API), 프론트 타입 체크·빌드

---

## 10. 개발·운영 방식

- **저장소 구조**: 모노레포 — `frontend/`(현재 루트를 이동) + `backend/` + `docs/`
- **버전 관리**: git 초기화 후 마일스톤별 브랜치·PR (현재 미초기화)
- **테스트**: 백엔드 pytest (엔진 어댑터는 가짜 CLI로 테스트), 프론트 Vitest + Playwright 스모크
- **배포**: Docker 이미지 → 사내 서버 (docker-compose 또는 사내 k8s), CLI 3종은 백엔드 이미지/호스트에 설치
- **설정**: `.env` (DB URL, SSO 설정, 엔진별 경로·타임아웃·동시성), 예시는 `.env.example`

---

## 11. 위험 요소와 대응

| 위험 | 영향 | 대응 |
|---|---|---|
| CLI 출력 형식이 버전마다 바뀜 | 스트리밍 파싱 실패 | 엔진별 어댑터에 파서 격리, 원문 텍스트 fallback, 버전 고정 |
| CLI 인증 방식이 서버 실행에 부적합 | M3 지연 | M2 기간 중 사내 담당자와 인증·라이선스 방식 사전 확인 |
| 사내 보안 정책상 AI에 보낼 수 있는 데이터 제한 | 기능 축소 | 데이터 분류 기준 확인, 민감정보 마스킹, 엔진별 허용 범위 설정 |
| AI의 위험 작업 오실행 | 사고 | 승인 정책 기본값 "엄격", 격리 디렉터리, 감사 로그 |
| 그래프 노드 증가 시 성능 저하 | 화면 끊김 | Orb LOD·샘플링(적용), 지연 로딩(root·depth), 서버 측 클러스터 집계, WebGL 전환 |
| 1인 개발 일정 지연 | 출시 지연 | M2~M4를 최소 기능으로 먼저 실사용, 이후 확장 |

---

## 12. 결정 사항

### 확정 (2026-12-12)
- 회사용 · 자체 DB · Python(FastAPI) 백엔드 · 웹앱
- AI 엔진: 사내 허용 CLI 3종 (Claude, ChatGPT·Codex, Gemini), 화면에서 엔진 지정 가능
- 모든 보드는 위젯 플러그인, 드래그로 위치 편집
- 테마 다중 선택 (기본 Arctic Aurora, 우주 테마 Deep Space 포함)

### 확정 (2026-12-13)
- 중앙 기본 뷰는 Core Orb (실제 그래프 노드 기반), 좌우 현황 보드 3단 배치 유지
- Skill Backbone 3단계 승격 규칙 채택, 발송·결제·게시 skill은 항상 승인 필요

### 결정 필요
| 질문 | 선택지 | 필요 시점 |
|---|---|---|
| CLI 인증 주체 | 사용자별 자격 증명 / 공용 서비스 계정 | M3 착수 전 |
| 사내 SSO 방식 | OIDC / SAML / 사내 LDAP | M4 착수 전 |
| 운영 DB | 사내 PostgreSQL 제공 여부, pgvector 설치 가능 여부 | M2 중 |
| 배포 환경 | 사내 VM / k8s / 개인 PC 서버 | M8 전 |
| AI 전송 데이터 범위 | 사내 데이터 분류 기준 확인 | M3 착수 전 |
| 로컬 LLM 병행 | 사용 안 함 / 민감 작업용으로 병행 | M5 전 |

---

## 출처
- arXiv 2603.08938 (Agentic OS 레이어드 설계): https://arxiv.org/html/2603.08938
- Agent Operating Systems (AOS): https://www.alphaxiv.org/abs/2606.01508
- Make.com, Agentic OS 6 레이어: https://www.make.com/en/blog/agentic-operating-system
- Qualcomm EAOS 백서: https://www.qualcomm.com/content/dam/qcomm-martech/dm-assets/documents/EAOS-whitepaper.pdf
- Stanford OpenJarvis: https://openjarvis.stanford.edu/
- mdolton/jarvis (MCP+대시보드): https://github.com/mdolton/jarvis
- UI 참고: automationorbit AI OS workspace 영상, Wadera/clawboard tasks board 스크린샷
