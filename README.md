# HF Model Stats

Hugging Face에서 가장 많이 사용되는 모델들의 메트릭 정보를 조회해
**최근 30일 / 90일 / 120일** 통계를 보여주는 대시보드.

같은 화면을 상태 관리 방식만 바꿔가며 여러 번 구현하고,
각 방식의 한계와 다음 방식이 등장한 이유를 직접 체감하고 기록하는 것이 목적이다.

## 목표

1. **Context API의 어떤 단점 때문에 Redux를 사용하게 되었는지** 검증한다.
2. **Redux의 어떤 단점 때문에 Redux-saga와 다른 전역 상태 라이브러리들이 탄생했는지** 이해한다.

## 원칙

- 기본 UI 컴포넌트와 Chart.js 연동은 AI 도움을 받아도 된다.
- **서버 사이드 상태 / 클라이언트 사이드 상태 관리 코드는 직접 손코딩한다.**

## 진행 단계

| 단계 | 상태 관리 방식 | 상태 |
| --- | --- | --- |
| 0 | 프로젝트 세팅 + Hugging Face API 확인 | 완료 |
| 1 | React Context API | 예정 |
| 2 | Redux | 예정 |
| 3 | Redux-saga (비동기 처리) | 예정 |
| 4 | Zustand | 예정 |
| 5 | (선택) TanStack Query로 서버 상태 분리 | 예정 |

## 기술 스택

- React, TypeScript (Vite)
- Chart.js (react-chartjs-2)
- Tailwind CSS
- 상태 관리: 단계별로 변경 (위 표 참고)

## 실행

```bash
npm install
npm run dev     # http://localhost:5173
npm run data    # 주간 스냅샷에서 public/data/model-history.json 다시 생성 (약 3~4분)
```

## 데이터 소스 (0단계 확인 결과)

### 1. Hugging Face Hub API: 실시간, 히스토리 없음

```
GET https://huggingface.co/api/models?sort=downloads&direction=-1&limit=20
    &expand[]=downloads&expand[]=downloadsAllTime&expand[]=likes
    &expand[]=trendingScore&expand[]=pipeline_tag&expand[]=createdAt
GET https://huggingface.co/api/models/{owner}/{name}?expand[]=downloads&...
```

- `downloads`는 **지금 시점의 최근 30일 다운로드 수**이고, `downloadsAllTime`은 전체 누적이다.
- **90일, 120일 데이터나 날짜별 추이는 API에 없다.**
- 브라우저에서 직접 호출할 수 있다(CORS 허용). 인증은 필요 없다.

### 2. `public/data/model-history.json`: 주간 스냅샷으로 만든 히스토리

- 출처: [`hfmlsoc/hub_weekly_snapshots`](https://huggingface.co/datasets/hfmlsoc/hub_weekly_snapshots). Hub 전체 모델 목록을 매주 저장한 데이터셋이다(주당 parquet 약 1.8GB).
- `scripts/build-history.mjs`가 DuckDB로 필요한 컬럼만 원격에서 읽는다. 최신 스냅샷 기준 상위 50개 모델의 최근 19주(약 126일) 값을 JSON으로 저장한다.
- `downloads30d[i]`는 `snapshotDates[i]` 시점의 **최근 30일 다운로드 수**다. 그 시점에 모델이 없었으면 `null`이다.
- 90일, 120일은 겹치지 않는 30일 구간들을 더해서 **근사**한다. 예: `90일 ≈ d30(t) + d30(t−30일) + d30(t−60일)`. 스냅샷이 주 단위라 날짜는 가장 가까운 것을 쓴다.
- 앱에서는 `fetch('/data/model-history.json')`로 불러온다. 정적 파일이지만 비동기로 가져오므로 서버 상태로 다룬다.

응답 타입은 `src/api/types.ts`에 있다.

## 학습 기록

각 단계를 마칠 때마다 아래 내용을 정리한다.

- 구현하면서 불편했던 점
- 이 방식의 한계
- 다음 방식이 이 한계를 어떻게 해결하는지

### 0단계: 세팅 + API 확인

- HF API에는 30일 값과 전체 누적값만 있어서, 90일·120일 통계는 API만으로 만들 수 없다. 그래서 주간 스냅샷 데이터셋으로 히스토리 JSON을 미리 만들었다.
- 결과적으로 서버 데이터의 출처가 두 개(실시간 API, 히스토리 JSON)가 됐다. 두 요청의 로딩·에러 상태를 어떻게 관리할지가 이후 단계의 비교 포인트가 된다.

### 1단계 — Context API

_(작성 예정)_

### 2단계 — Redux

_(작성 예정)_

### 3단계 — Redux-saga

_(작성 예정)_

### 4단계 — Zustand

_(작성 예정)_
# hf-model-stats-state-lab
