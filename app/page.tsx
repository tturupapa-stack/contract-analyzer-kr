'use client';

import { useState } from 'react';

interface AnalysisResult {
  riskScore: number;
  summary: string;
  keyPoints: string[];
  risks: string[];
  benefits: string[];
  dates: string[];
  amounts: string[];
  disclaimer: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('PDF 파일만 업로드 가능합니다');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || '분석 실패');
      }

      const analysisResult = await res.json();
      setResult(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : '분석 중 오류 발생');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskColor = (score: number) => {
    if (score <= 3) return 'text-green-600';
    if (score <= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <main className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            계약서 분석 AI
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            PDF 계약서를 업로드하고 AI 분석을 받아보세요
          </p>
        </div>

        {!result ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center">
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer block"
              >
                <div className="text-6xl mb-4">📄</div>
                <div className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {file ? file.name : 'PDF 파일을 선택하세요'}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  최대 10MB, PDF만 지원
                </div>
              </label>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-400 rounded-md">
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!file || isAnalyzing}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? '분석 중...' : '계약서 분석하기'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                분석 결과
              </h2>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                  위험도 점수
                </h3>
                <div className={`text-5xl font-bold ${getRiskColor(result.riskScore)}`}>
                  {result.riskScore}/10
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                  요약
                </h3>
                <p className="text-gray-700 dark:text-gray-300">{result.summary}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                  📋 핵심 조항
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.keyPoints.map((point, idx) => (
                    <li key={idx} className="text-gray-700 dark:text-gray-300">{point}</li>
                  ))}
                </ul>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 text-red-600 dark:text-red-400">
                  ⚠️ 위험 요소
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.risks.map((risk, idx) => (
                    <li key={idx} className="text-gray-700 dark:text-gray-300">{risk}</li>
                  ))}
                </ul>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 text-green-600 dark:text-green-400">
                  ✅ 유리한 조항
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.benefits.map((benefit, idx) => (
                    <li key={idx} className="text-gray-700 dark:text-gray-300">{benefit}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-400 text-yellow-800 dark:text-yellow-400 rounded-md text-sm">
                {result.disclaimer}
              </div>

              <button
                onClick={() => {
                  setResult(null);
                  setFile(null);
                }}
                className="mt-6 w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-md transition"
              >
                새로운 계약서 분석하기
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
