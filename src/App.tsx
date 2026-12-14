// 0단계: 빈 화면. 상태 관리 코드는 1단계(Context API)부터 직접 작성한다.
export default function App() {
  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-2xl font-bold">HF Model Stats</h1>
      <p className="mt-2 text-gray-500">Hugging Face 인기 모델 다운로드 통계 (30 / 90 / 120일)</p>
    </main>
  )
}
