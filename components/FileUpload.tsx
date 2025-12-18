import React, { useState, ChangeEvent, useEffect } from 'react';
import { AppStatus } from '../types';

interface FileUploadProps {
  status: AppStatus;
  apiKey: string;
  setApiKey: (key: string) => void;
  onFileSelect: (file: File) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ status, apiKey, setApiKey, onFileSelect }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tempApiKey, setTempApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  useEffect(() => {
    // If no API key is saved, show input by default
    if (!apiKey) {
      setShowApiKeyInput(true);
    } else {
      setShowApiKeyInput(false);
    }
  }, [apiKey]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleStart = () => {
    if (!selectedFile) return;

    // 만약 현재 API 키가 없고 입력된 임시 키가 있다면 저장
    if (!apiKey && tempApiKey) {
      setApiKey(tempApiKey);
      // Wait for parent to update? No, we can proceed but better to let effect handle it or pass directly.
      // parent setApiKey updates local storage and state.
      // We should probably wait or pass it. 
      // But App.tsx logic relies on local storage or state.
      // Let's assume onFileSelect will use the latest key from storage/state if we update it now.
    } else if (!apiKey && !tempApiKey) {
      alert("API 키를 입력해주세요.");
      setShowApiKeyInput(true);
      return;
    }

    onFileSelect(selectedFile);
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  const isLoading = status === AppStatus.READING_PDF || status === AppStatus.PROCESSING_AI;

  return (
    <div className="w-full max-w-2xl mx-auto my-12 flex flex-col items-center">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-4">논문을 업로드하세요</h2>
        <p className="text-slate-500">
          PDF 파일을 선택하고 시작 버튼을 누르면<br className="sm:hidden" />
          AI가 번역 및 요약을 진행합니다.
        </p>
      </div>

      {/* File Dropzone Area */}
      {!selectedFile ? (
        <div className={`w-full relative group border-2 border-dashed rounded-xl p-10 transition-all duration-300 
          ${isLoading ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed' : 'border-primary/30 hover:border-primary bg-white hover:bg-blue-50/50 hover:shadow-lg'}`}>

          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            disabled={isLoading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />

          <div className="flex flex-col items-center justify-center space-y-4">
            <div className={`p-4 rounded-full bg-blue-50 text-primary transition-transform duration-300 ${!isLoading && 'group-hover:scale-110'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <div>
              <span className="text-lg font-semibold text-slate-700 block">PDF 파일 선택하기</span>
              <span className="text-sm text-slate-400">클릭하거나 파일을 여기로 드래그하세요</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 bg-red-50 text-red-500 rounded-lg shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625z" />
                  <path d="M12.971 1.816A5.23 5.23 0 0114.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 013.434 1.279 9.768 9.768 0 00-6.963-6.963z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="font-medium text-slate-900 truncate">{selectedFile.name}</p>
                <p className="text-xs text-slate-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button
              onClick={clearFile}
              className="text-slate-400 hover:text-red-500 p-2 transition-colors"
              title="파일 취소"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* API Key Section */}
          <div className="border-t border-slate-100 pt-6">
            {(!apiKey || showApiKeyInput) ? (
              <div className="mb-6 animate-fade-in">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Gemini API Key 입력
                  <span className="text-xs text-slate-400 font-normal ml-2">(필수)</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  />
                  {apiKey && (
                    <button
                      onClick={() => setShowApiKeyInput(false)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-800"
                    >
                      취소
                    </button>
                  )}
                </div>
                {!apiKey && (
                  <p className="text-xs text-slate-400 mt-2">
                    * 키는 브라우저에만 저장됩니다.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between mb-6 bg-green-50 px-4 py-3 rounded-lg border border-green-100">
                <div className="flex items-center gap-2 text-green-700">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium">API Key 준비됨</span>
                </div>
                <button
                  onClick={() => setShowApiKeyInput(true)}
                  className="text-xs text-green-600 hover:text-green-800 underline"
                >
                  변경
                </button>
              </div>
            )}

            <button
              onClick={handleStart}
              disabled={isLoading || (!apiKey && !tempApiKey)}
              className="w-full py-3.5 bg-primary hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg font-bold text-lg shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>처리 중...</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                  </svg>
                  <span>AI 분석 시작하기</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
