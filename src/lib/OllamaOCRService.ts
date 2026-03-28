import { get } from 'svelte/store';
import { ollamaSettings } from '../stores';

export interface OllamaOCRResult {
    originalText: string;
    translation: string;
}

/**
 * 1. MANUAL MODE: Single Selection
 */
export async function recognizeSelection(
    imageDataUrl: string,
    targetLanguage: string,
    signal?: AbortSignal
): Promise<OllamaOCRResult> {
    const settings = get(ollamaSettings);

    const prompt = `OCR: Transcribe the text from the image and translate it to ${targetLanguage}.
Respond with a JSON object containing keys "originalText" (the raw characters from the image) and "translation" (translated text).`;

    return await callVisionAPI(imageDataUrl, prompt, settings, false, signal);
}

/**
 * 2. AUTO MODE: Full Page
 */
export async function recognizeFullImage(
    imageDataUrl: string,
    targetLanguage: string,
    signal?: AbortSignal
): Promise<OllamaOCRResult[]> {
    const settings = get(ollamaSettings);

    const prompt = `OCR: Find and transcribe all text blocks in the image and translate them to ${targetLanguage}.
Respond with a JSON Array of objects. Each object must have "originalText" and "translation" keys.`;

    const result = await callVisionAPI(imageDataUrl, prompt, settings, true, signal);
    return Array.isArray(result) ? result : [result];
}

function isOllamaUrl(url: string): boolean {
    return url.includes(':11434') || url.includes('/api/');
}

function extractResponseContent(data: any): string {
    if (data.choices && data.choices.length > 0) {
        return data.choices[0].message?.content ?? '';
    }
    return data.message?.content ?? data.response ?? data.thinking ?? '';
}

async function callVisionAPI(
    imageDataUrl: string,
    prompt: string,
    settings: any,
    expectArray: boolean,
    signal?: AbortSignal
): Promise<any> {
    const baseUrl = settings.url.replace(/\/$/, '');
    const isOllama = isOllamaUrl(baseUrl);

    const isVisionModel = settings.model.includes("vl") || settings.model.includes("vision") || settings.model.includes("qwen") || settings.model.includes("llava") || settings.model.includes("moondream") || settings.model.includes("llama3.2") || settings.model.includes("gemma");
    if (!isVisionModel) {
        console.warn("Model may not support images:", settings.model);
    }

    const base64Data = imageDataUrl.split(',')[1];
    
    if (!base64Data) {
        throw new Error("Invalid image data URL - missing base64 content");
    }

    let imagePayload: string;
    if (settings.useRawBase64 !== false) {
        imagePayload = base64Data;
    } else {
        imagePayload = imageDataUrl;
    }

    if (!imagePayload) {
        throw new Error("No image data to send");
    }

    let timeoutId: number | undefined;
    let effectiveSignal = signal;
    let controller: AbortController | undefined;

    if (!effectiveSignal) {
        controller = new AbortController();
        effectiveSignal = controller.signal;
        timeoutId = setTimeout(() => controller?.abort("Timeout: No response from LLM within 60s"), 60000) as unknown as number;
    }

    const messageContent: any[] = [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imagePayload}` } }
    ];

    const requestBody: any = {
        model: settings.model,
        messages: [
            {
                role: "user",
                content: messageContent
            }
        ],
        stream: false,
        temperature: 0,
        max_tokens: 256
    };

    const endpoint = isOllama ? '/api/chat' : '/v1/chat/completions';

    try {
        const response = await fetch(`${baseUrl}${endpoint}`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Connection': 'keep-alive'
            },
            body: JSON.stringify(requestBody),
            signal: effectiveSignal
        });

        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = undefined;
        }

        if (!response.ok) {
            let errorMsg = `API Error: ${response.status}`;
            try {
                const errData = await response.json();
                if (errData.error?.message) errorMsg = errData.error.message;
                else if (errData.error) errorMsg = typeof errData.error === 'string' ? errData.error : JSON.stringify(errData.error);
            } catch (e) {
                // Ignore parsing error
            }
            throw new Error(errorMsg);
        }

        const data = await response.json();
        
        let rawResponse = extractResponseContent(data);
        
        if (data.error) {
            throw new Error(typeof data.error === 'string' ? data.error : data.error.message || JSON.stringify(data.error));
        }

        console.log("LLM Raw Output:", JSON.stringify(data));

        if (!rawResponse) return handleError("Empty response from LLM", expectArray, settings.debug);

        // 1. Clean Markdown
        rawResponse = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();

        // 2. Attempt Clean Parse
        try {
            let parsed = JSON.parse(rawResponse);
            if (typeof parsed === "string") {
                try {
                    parsed = JSON.parse(parsed);
                } catch {}
            }
            if (!parsed) throw new Error("Parsed JSON is null or undefined");
            return parsed;
        } catch (e) {
            console.warn("Strict JSON Parse failed, attempting dirty extraction...");

            // 3. Robust Extraction (Find first {...} or [...]) non-greedy
            const jsonMatch = rawResponse.match(/\{[^]*?\}|\[[^]*?\]/);
            if (jsonMatch) {
                try {
                    let extracted = JSON.parse(jsonMatch[0]);
                    if (typeof extracted === "string") {
                        try {
                            extracted = JSON.parse(extracted);
                        } catch {}
                    }
                    if (extracted) return extracted;
                } catch (e2) {
                    console.error("Dirty JSON extraction failed:", e2);
                }
            }

            // 4. Fallback: Regex Extraction for Single Object
            const originalMatch = rawResponse.match(/"originalText"\s*:\s*"([^"]+)"/);
            const translationMatch = rawResponse.match(/"translation"\s*:\s*"([^"]+)"/);

            if (originalMatch || translationMatch) {
                const fallbackObj = {
                    originalText: originalMatch ? originalMatch[1] : "...",
                    translation: translationMatch ? translationMatch[1] : rawResponse
                };
                return fallbackObj;
            }

            // 5. Total Failure
            return handleError("Could not parse JSON structure", expectArray, settings.debug);
        }
    } catch (error: globalThis.Error | any) {
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = undefined;
        }

        if (settings.debug) throw error;

        if (error.name === 'AbortError') {
            console.warn("Vision API Request Aborted/Timed out");
            return handleError("Request Timed Out or Aborted", expectArray, settings.debug);
        }
        console.error('Vision API Error:', error);

        const errorMsg = (error as Error).message || "Unknown Error";
        return handleError(errorMsg, expectArray, settings.debug);
    }
}

function handleError(msg: string, expectArray: boolean, debug?: boolean) {
    console.error("Vision API Parse Error:", msg);
    if (debug) throw new Error(msg);
    if (expectArray) return [];
    return { originalText: "Error", translation: msg };
}