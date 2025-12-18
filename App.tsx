import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { Loading } from './components/Loading';
import { Results } from './components/Results';
import { AppStatus, ProcessingError } from './types';
import { extractTextFromPdf } from './services/pdfService';
import { translateAndSummarize } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<ProcessingError | null>(null);
  const [apiKey, setApiKey] = useState<string>('');

  // Load API Key on mount
  React.useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    localStorage.setItem('gemini_api_key', key);
    setApiKey(key);
  };

  const handleFileSelect = useCallback(async (file: File) => {
    // API Key is guaranteed to be present/handled by FileUpload before calling this
    const currentApiKey = localStorage.getItem('gemini_api_key') || apiKey;

    if (!currentApiKey) {
      setError({ message: "API 키가 설정되지 않았습니다." });
      setStatus(AppStatus.ERROR);
      return;
    }

    try {
      setError(null);
      setStatus(AppStatus.READING_PDF);
      setResult('');

      // Step 1: Extract Text
      const text = await extractTextFromPdf(file);

      // Step 2: AI Processing
      setStatus(AppStatus.PROCESSING_AI);
      // Pass the API Key
      const aiResult = await translateAndSummarize(text, currentApiKey);

      setResult(aiResult);
      setStatus(AppStatus.SUCCESS);

    } catch (err: any) {
      console.error(err);
      setError({ message: err.message || "알 수 없는 오류가 발생했습니다." });
      setStatus(AppStatus.ERROR);
    }
  }, [apiKey]);

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setResult('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 w-full px-4 flex flex-col items-center">

        {/* Error Notification */}
        {status === AppStatus.ERROR && error && (
          <div className="w-full max-w-2xl mt-8 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-start justify-between rounded shadow-sm animate-fade-in-up">
            <div>
              <p className="font-bold">오류 발생</p>
              <p>{error.message}</p>
            </div>
            <button onClick={handleReset} className="text-red-500 hover:text-red-800 font-semibold text-sm underline">
              처음으로
            </button>
          </div>
        )}

        {/* State: IDLE (Upload) */}
        {status === AppStatus.IDLE && (
          <FileUpload
            status={status}
            onFileSelect={handleFileSelect}
            apiKey={apiKey}
            setApiKey={handleSaveApiKey}
          />
        )}

        {/* State: Loading */}
        {(status === AppStatus.READING_PDF || status === AppStatus.PROCESSING_AI) && (
          <div className="mt-12 w-full flex justify-center">
            <Loading status={status} />
          </div>
        )}

        {/* State: Success */}
        {status === AppStatus.SUCCESS && (
          <div className="w-full flex flex-col items-center mt-8">
            <div className="w-full max-w-4xl flex justify-end mb-4 no-print">
              <button
                onClick={handleReset}
                className="text-sm text-slate-500 hover:text-primary underline"
              >
                다른 파일 번역하기
              </button>
            </div>
            <Results content={result} />
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto no-print">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} ScholarSync KR. Powered by Google Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;
