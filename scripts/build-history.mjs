// Builds public/data/model-history.json from the weekly Hugging Face Hub snapshots.
//
// Why: the Hub API only returns `downloads` (a rolling 30-day count, as of now)
// and `downloadsAllTime`. It has no history, so 90/120-day stats are impossible
// from the API alone. The dataset `hfmlsoc/hub_weekly_snapshots` stores a full
// copy of the model list every week, including that rolling 30-day `downloads`.
// Reading the last ~18 weeks gives us a history to compute 90/120-day stats from.
//
// Usage: npm run data            (top 50 models, last 19 snapshots)
//        npm run data -- 100 24  (top 100 models, last 24 snapshots)

import { DuckDBInstance } from '@duckdb/node-api'
import { mkdir, writeFile } from 'node:fs/promises'

const DATASET = 'hfmlsoc/hub_weekly_snapshots'
const TOP_N = Number(process.argv[2] ?? 50)
const SNAPSHOT_COUNT = Number(process.argv[3] ?? 19)
const OUT_FILE = new URL('../public/data/model-history.json', import.meta.url)

const fileUrl = (date) =>
  `https://huggingface.co/datasets/${DATASET}/resolve/main/models/${date}/models.parquet`

async function listSnapshotDates() {
  const res = await fetch(`https://huggingface.co/api/datasets/${DATASET}/tree/main/models`)
  if (!res.ok) throw new Error(`Listing snapshots failed: ${res.status}`)
  const entries = await res.json()
  return entries
    .filter((e) => e.type === 'directory')
    .map((e) => e.path.split('/').pop())
    .sort()
}

const dates = (await listSnapshotDates()).slice(-SNAPSHOT_COUNT)
const latest = dates.at(-1)
console.log(`Snapshots: ${dates[0]} … ${latest} (${dates.length})`)

const db = await DuckDBInstance.create(':memory:')
const conn = await db.connect()
await conn.run('INSTALL httpfs; LOAD httpfs;')

console.log(`Picking top ${TOP_N} models from ${latest}…`)
const top = (
  await conn.runAndReadAll(`
    SELECT id, author, pipeline_tag, library_name,
           CAST(likes AS DOUBLE)            AS likes,
           CAST(downloads AS DOUBLE)        AS downloads,
           CAST(downloadsAllTime AS DOUBLE) AS downloads_all_time,
           CAST(createdAt AS VARCHAR)       AS created_at
    FROM '${fileUrl(latest)}'
    ORDER BY downloads DESC
    LIMIT ${TOP_N}`)
).getRowObjectsJson()

const ids = top.map((m) => m.id)
const idList = ids.map((id) => `'${id.replaceAll("'", "''")}'`).join(',')

console.log(`Reading ${dates.length} snapshots (about 5–10 s each)…`)
const rows = (
  await conn.runAndReadAll(`
    SELECT regexp_extract(filename, 'models/([0-9-]+)/', 1) AS date,
           id,
           CAST(downloads AS DOUBLE) AS downloads
    FROM read_parquet([${dates.map((d) => `'${fileUrl(d)}'`).join(',')}], filename = true)
    WHERE id IN (${idList})`)
).getRowObjectsJson()

// id -> date -> rolling 30-day downloads at that snapshot
const byId = new Map(ids.map((id) => [id, new Map()]))
for (const r of rows) byId.get(r.id).set(r.date, r.downloads)

const output = {
  generatedAt: new Date().toISOString(),
  source: `https://huggingface.co/datasets/${DATASET}`,
  note: 'downloads30d[i] is the rolling 30-day download count as of snapshotDates[i]; null means the model did not exist yet (or was missing) in that snapshot.',
  snapshotDates: dates,
  models: top.map((m) => ({
    id: m.id,
    author: m.author,
    pipelineTag: m.pipeline_tag,
    libraryName: m.library_name,
    likes: m.likes,
    downloadsAllTime: m.downloads_all_time,
    createdAt: m.created_at,
    downloads30d: dates.map((d) => byId.get(m.id).get(d) ?? null),
  })),
}

await mkdir(new URL('.', OUT_FILE), { recursive: true })
await writeFile(OUT_FILE, JSON.stringify(output, null, 2) + '\n')
console.log(`Wrote ${output.models.length} models → public/data/model-history.json`)
