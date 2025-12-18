import React from 'react';
import { AppStatus } from '../types';

interface LoadingProps {
  status: AppStatus;
}

export const Loading: React.FC<LoadingProps> = ({ status }) => {
  const isReading = status === AppStatus.READING_PDF;
  const message = isReading 
    ? "PDF 파일을 읽고 텍스트를 추출하고 있습니다..." 
    : "Gemini AI가 논문을 분석, 번역, 요약하고 있습니다...";
    
  return (
    <div className="flex flex-col items-center justify-center p-12 animate-pulse">
      <div className="relative w-20 h-20 mb-6">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-200 rounded-full"></div>
        <div className="absolute top-0 left-0 w-full h-full border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
      </div>
      <h3 className="text-xl font-semibold text-slate-800 mb-2">{isReading ? 'PDF 스캔 중' : 'AI 분석 중'}</h3>
      <p className="text-slate-500 max-w-md text-center">{message}</p>
    </div>
  );
};
