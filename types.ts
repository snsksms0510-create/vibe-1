export enum AppStatus {
  IDLE = 'IDLE',
  READING_PDF = 'READING_PDF',
  PROCESSING_AI = 'PROCESSING_AI',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface ProcessingError {
  message: string;
}

// Global declaration for external libraries loaded via CDN
declare global {
  interface Window {
    pdfjsLib: any;
    marked: any;
    DOMPurify: any;
    html2pdf: any;
  }
}