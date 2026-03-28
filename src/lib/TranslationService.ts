import { get } from "svelte/store";
import { ollamaSettings } from "../stores";

function isOllamaUrl(url: string): boolean {
  return url.includes(':11434') || url.includes('/api/');
}

function extractResponseContent(data: any): string {
  if (data.choices && data.choices.length > 0) {
    return data.choices[0].message?.content ?? '';
  }
  return data.response || data.message?.content || data.thinking || "";
}

export async function translateText(text: string): Promise<string> {
  const settings = get(ollamaSettings);

  const baseUrl = settings.url.replace(/\/$/, "");
  const isOllama = isOllamaUrl(baseUrl);
  const endpoint = isOllama ? '/api/chat' : '/v1/chat/completions';

  const prompt = `Translate the following text to ${settings.targetLanguage}.
Output valid JSON only with a single key "translation".
Do not output any other text or explanation.
Example:
{"translation": "Bonjour"}

Text to translate:
${text}`;

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Connection": "keep-alive"
      },
      body: JSON.stringify({
        model: settings.model,
        messages: [{ role: "user", content: prompt }],
        stream: false,
        temperature: 0,
        max_tokens: 256
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    let rawResponse = extractResponseContent(data);
    
    if (!rawResponse) return "Translation failed";
    
    rawResponse = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      let json = JSON.parse(rawResponse);
      if (typeof json === "string") {
          try { json = JSON.parse(json); } catch {}
      }
      return json.translation || rawResponse;
    } catch (e) {
      const jsonMatch = rawResponse.match(/\{[^]*?\}/);
      if (jsonMatch) {
        try {
          let extracted = JSON.parse(jsonMatch[0]);
          if (typeof extracted === "string") {
              try { extracted = JSON.parse(extracted); } catch {}
          }
          if (extracted.translation) return extracted.translation;
        } catch {}
      }
      
      return rawResponse
        .replace(/^{"translation":\s*"/, "")
        .replace(/"}$/, "")
        .trim();
    }
  } catch (error) {
    if (settings.debug) throw error;
    console.error("Translation error:", error);
    return "Translation failed";
  }
}

export async function recognizeAndTranslateWithVision(
  imageDataUrl: string,
  targetLang: string = "English"
): Promise<Record<string, string>> {
  const settings = get(ollamaSettings);
  const modelToUse = settings.model || "qwen/qwen3-vl-4b";
  const baseUrl = settings.url.replace(/\/$/, "");
  const isOllama = isOllamaUrl(baseUrl);
  const endpoint = isOllama ? '/api/chat' : '/v1/chat/completions';

  if (!modelToUse.includes("vl") && !modelToUse.includes("vision") && !modelToUse.includes("qwen") && !modelToUse.includes("llava") && !modelToUse.includes("moondream") && !modelToUse.includes("llama3.2") && !modelToUse.includes("gemma")) {
    console.warn("Model may not support images:", modelToUse);
  }

  const base64Data = imageDataUrl.split(',')[1];
  const imagePayload = settings.useRawBase64 !== false ? base64Data : imageDataUrl;

  const messageContent: any[] = [
    { type: "text", text: `OCR: Translate the text in the image to ${targetLang}.
Map each text region (top-to-bottom, left-to-right) to a region name and translation.
Respond with a JSON object where keys are region names and values are translations.` },
    { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imagePayload}` } }
  ];

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Connection': 'keep-alive'
      },
      body: JSON.stringify({
        model: modelToUse,
        messages: [
          {
            role: "user",
            content: messageContent
          }
        ],
        stream: false,
        temperature: 0,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`HTTP ${response.status}: ${err}`);
    }

    const data = await response.json();
    let content = extractResponseContent(data);

    if (!content) return { "error": "Empty response from LLM" };

    content = content.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
      let json = JSON.parse(content);
      if (typeof json === "string") {
          try { json = JSON.parse(json); } catch {}
      }
      return json;
    } catch (e) {
      const jsonMatch = content.match(/\{[^]*?\}/);
      if (jsonMatch) {
        try {
          let extracted = JSON.parse(jsonMatch[0]);
          if (typeof extracted === "string") {
              try { extracted = JSON.parse(extracted); } catch {}
          }
          return extracted;
        } catch {}
      }
      console.error("Failed to parse Vision JSON:", content);
      return { "error": "Failed to parse translation" };
    }

  } catch (err: any) {
    if (settings.debug) throw err;
    console.error("Vision model failed:", err);
    return { "error": err.message || "Vision model error" };
  }
}