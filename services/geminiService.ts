import { GoogleGenAI } from "@google/genai";

/**
 * Sends text to Gemini for translation and structured summarization.
 */
export const translateAndSummarize = async (text: string, apiKey: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const modelId = 'gemini-2.5-flash';

    // Updated Prompt: Detailed summary, formatted tables, clear sections
    const prompt = `
      You are an expert academic researcher and data analyst.
      I will provide you with text extracted from a research paper.

      **Task:**
      1. **Analyze** the content deeply.
      2. **Translate** to Korean (한국어).
      3. **Summarize** while keeping ~50% of the original detail.
      4. **Reconstruct Tables**: If the text contains data that looks like a table, format it as a clean Markdown table.

      **Output Structure (Use Markdown):**

      # [논문 제목 (Korean Title)]

      ## 1. 핵심 요약 (Executive Summary)
      - Provide a solid 300-word overview.
      - Use **bold** for key metrics.

      ## 2. 서론 및 연구 배경 (Background)
      - **목적 (Purpose)**: ...
      - **배경 (Context)**: ...
      
      ## 3. 연구 방법 및 데이터 (Methodology & Data)
      - **참여자/대상**: ...
      - **분석 도구**: ...
      - **데이터 구조**: Summarize the data used.

      ## 4. 주요 연구 결과 (Key Findings)
      - This is the most important section. Use subsections (###) if needed.
      - **Detailed Point 1**: ...
      - **Detailed Point 2**: ...
      
      ## 5. 데이터 표 및 통계 정리 (Tables & Statistics)
      - **IMPORTANT**: Look for any tabular data in the source text.
      - **Format them as Markdown Tables**.
      - If no explicit table exists but statistics are listed, create a table to summarize them (e.g., Comparison of Method A vs Method B).

      ## 6. 결론 (Conclusion)
      - Summary of implications.
      - Limitations of the study.

      **Styling Rules:**
      - Use **Bold** for emphasis.
      - Use Bullet points for readability.
      - **Tables**: Must use standard Markdown table syntax (e.g., | Header | Header |).

      **Raw Text:**
      ${text}
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "결과를 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("AI 처리 중 오류가 발생했습니다. API 키를 확인하거나 잠시 후 다시 시도해주세요.");
  }
};