// 응답 데이터의 모양만 정의한다. 데이터를 가져오고 상태로 관리하는 코드는 직접 작성할 것.

/**
 * GET https://huggingface.co/api/models
 *   ?sort=downloads&direction=-1&limit=20
 *   &expand[]=downloads&expand[]=downloadsAllTime&expand[]=likes
 *   &expand[]=trendingScore&expand[]=pipeline_tag&expand[]=library_name
 *   &expand[]=createdAt&expand[]=lastModified
 *
 * 응답 필드는 expand[]로 요청한 것만 온다(id, _id는 항상 온다).
 */
export interface HfModel {
  _id: string
  id: string // "sentence-transformers/all-MiniLM-L6-v2"
  downloads?: number // 지금 기준 최근 30일 다운로드 수
  downloadsAllTime?: number
  likes?: number
  trendingScore?: number
  pipeline_tag?: string // "text-generation", "sentence-similarity", ...
  library_name?: string
  createdAt?: string // ISO 8601
  lastModified?: string
}

/** GET /data/model-history.json (`npm run data`로 생성) */
export interface ModelHistoryFile {
  generatedAt: string
  source: string
  note: string
  /** 오름차순 정렬된 주간 스냅샷 날짜, "YYYY-MM-DD" */
  snapshotDates: string[]
  models: ModelHistory[]
}

export interface ModelHistory {
  id: string
  author: string
  pipelineTag: string | null
  libraryName: string | null
  likes: number
  downloadsAllTime: number
  createdAt: string
  /**
   * downloads30d[i]는 snapshotDates[i] 시점의 "최근 30일 다운로드 수"다.
   * 그 시점에 모델이 없었으면 null이다.
   */
  downloads30d: (number | null)[]
}
