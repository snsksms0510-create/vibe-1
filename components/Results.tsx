import React, { useEffect, useRef } from 'react';

interface ResultsProps {
  content: string;
}

export const Results: React.FC<ResultsProps> = ({ content }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Use the global 'marked' and 'DOMPurify' libraries loaded in index.html
    if (contentRef.current && window.marked && window.DOMPurify) {
      const rawHtml = window.marked.parse(content);
      const cleanHtml = window.DOMPurify.sanitize(rawHtml);
      contentRef.current.innerHTML = cleanHtml;
    }
  }, [content]);

  // Generate timestamp
  const getTimestampFilename = (ext: string) => {
    const now = new Date();
    const time = now.getFullYear() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0') + '_' +
      now.getHours().toString().padStart(2, '0') +
      now.getMinutes().toString().padStart(2, '0');
    return `ScholarSync_${time}.${ext}`;
  };

  // Advanced Download Handler
  const downloadFile = async (baseFilename: string, content: string | Blob, mimeType: string) => {
    try {
      // 1. Try File System Access API (Allows user to choose location)
      if ('showSaveFilePicker' in window) {
        const ext = baseFilename.split('.').pop();
        const cleanMime = mimeType.split(';')[0];

        try {
          const handle = await (window as any).showSaveFilePicker({
            suggestedName: baseFilename,
            types: [{
              description: `${ext?.toUpperCase()} File`,
              accept: { [cleanMime]: [`.${ext}`] },
            }],
          });

          const writable = await handle.createWritable();
          await writable.write(content);
          await writable.close();
          return; // Success
        } catch (pickerError: any) {
          if (pickerError.name === 'AbortError') return; // User cancelled
          throw pickerError; // Fallback to classic download
        }
      }
    } catch (err: any) {
      console.warn("FileSystem API skipped/failed, using fallback:", err);
    }

    // 2. Fallback: Classic Download
    try {
      const blob = (content instanceof Blob)
        ? content
        : new Blob(['\ufeff', content], { type: mimeType }); // Add BOM for strings

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = baseFilename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    } catch (e) {
      console.error("Download failed:", e);
      alert("파일 저장 중 오류가 발생했습니다.");
    }
  };

  const handleDownloadMD = () => downloadFile(getTimestampFilename('md'), content, 'text/markdown;charset=utf-8');
  const handleDownloadTXT = () => downloadFile(getTimestampFilename('txt'), content, 'text/plain;charset=utf-8');

  const handleDownloadDOC = () => {
    const docStyles = `
      <style>
        body { font-family: 'Malgun Gothic', 'Segoe UI', Arial, sans-serif; color: #37352f; line-height: 1.5; font-size: 11pt; }
        h1 { font-size: 22pt; color: #37352f; font-weight: bold; margin-bottom: 12pt; margin-top: 12pt; }
        h2 { font-size: 16pt; color: #37352f; font-weight: bold; border-bottom: 1px solid #E9E9E7; padding-bottom: 4pt; margin-top: 18pt; margin-bottom: 6pt; }
        h3 { font-size: 13pt; color: #37352f; font-weight: bold; margin-top: 12pt; margin-bottom: 4pt; }
        p { margin-bottom: 8pt; }
        table { border-collapse: collapse; width: 100%; margin-top: 8pt; margin-bottom: 12pt; border: 1px solid #d3d3d3; }
        th { background-color: #F7F7F5 !important; border: 1px solid #d3d3d3; padding: 6pt; font-weight: bold; text-align: left; }
        td { border: 1px solid #d3d3d3; padding: 6pt; vertical-align: top; }
        ul, ol { margin-left: 18pt; margin-bottom: 8pt; }
        li { margin-bottom: 2pt; }
        blockquote { border-left: 3px solid #37352f; padding-left: 10pt; margin-left: 10pt; color: #5A5A55; font-style: italic; background-color: #fafafa; }
      </style>
    `;

    const htmlBody = window.marked ? window.marked.parse(content) : content;
    const docContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Summary</title>${docStyles}</head>
      <body>${htmlBody}</body>
      </html>
    `;

    downloadFile(getTimestampFilename('doc'), docContent, 'application/msword;charset=utf-8');
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const btnClass = "px-3 py-1.5 text-xs font-medium bg-white border border-[#E9E9E7] hover:bg-gray-50 rounded text-[#37352f] transition-colors flex items-center justify-center cursor-pointer";

  return (
    <div className="w-full max-w-4xl mx-auto mb-24 animate-fade-in-up">
      {/* Notion Page Container */}
      <div className="bg-white rounded-none md:rounded-lg shadow-sm border border-[#E9E9E7] overflow-hidden">

        {/* Toolbar */}
        <div className="bg-[#F7F7F5] border-b border-[#E9E9E7] p-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#37352f] font-medium text-sm">
            <span className="text-lg">📄</span>
            <span>Summary</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleDownloadMD} className={btnClass}>
              Markdown
            </button>
            <button onClick={handleDownloadTXT} className={btnClass}>
              Text
            </button>
            <button onClick={handleDownloadDOC} className={btnClass}>
              Word
            </button>
            <button
              onClick={handleDownloadPDF}
              className="px-3 py-1.5 text-xs font-medium bg-[#37352f] text-white rounded hover:bg-black transition-colors flex items-center gap-1 cursor-pointer"
            >
              PDF / Print
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div id="printable-area" className="bg-white p-[50px] md:p-[60px] min-h-[800px]">
          {/* Notion Cover Placeholder */}
          <div className="w-full h-8 mb-8 hidden md:block"></div>

          {/* Actual Content */}
          <div
            ref={contentRef}
            className="notion-style"
          >
            {/* HTML injected by useEffect */}
          </div>
        </div>
      </div>
    </div>
  );
};