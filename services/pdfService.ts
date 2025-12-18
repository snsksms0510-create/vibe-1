/**
 * Extracts text content from a PDF file object.
 * Uses the pdf.js library loaded via CDN in index.html.
 */
export const extractTextFromPdf = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();

    fileReader.onload = async () => {
      try {
        const typedarray = new Uint8Array(fileReader.result as ArrayBuffer);
        
        // Load the PDF document
        const pdf = await window.pdfjsLib.getDocument(typedarray).promise;
        const maxPages = pdf.numPages;
        let fullText = '';

        // Iterate through all pages
        for (let i = 1; i <= maxPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          
          // Combine items into a string with spaces
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
            
          fullText += `--- Page ${i} ---\n${pageText}\n\n`;
        }

        if (!fullText.trim()) {
          reject(new Error("PDF에서 텍스트를 추출할 수 없습니다. 스캔된 이미지 PDF일 수 있습니다."));
        } else {
          resolve(fullText);
        }
      } catch (error) {
        console.error("PDF extraction error:", error);
        reject(new Error("PDF 파일을 읽는 중 오류가 발생했습니다."));
      }
    };

    fileReader.onerror = () => {
      reject(new Error("파일을 읽을 수 없습니다."));
    };

    fileReader.readAsArrayBuffer(file);
  });
};
