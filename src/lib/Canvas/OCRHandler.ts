import { recognizeSelection } from '../OllamaOCRService';
import { screenToImageCoords, type TransformParams } from '../CoordinateTransforms';
import { dbService } from '../DatabaseService';
import { get } from 'svelte/store';
import { ollamaSettings } from '../../stores';

export interface OCRResultItem {
    text: string;
    translation: string;
    x: number;
    y: number;
    w: number;
    h: number;
    visible: boolean;
    loading: boolean;
    isFallback?: boolean;
    dbId?: number; // To allow deletion from DB
}

// Global controller to manage single active request per session if preferred,
// or we can attach it to the result item. For now, let's keep it simple:
// If the user selects a new area, they probably don't care about the previous loose selection if it was stuck.
// BUT, multiple results can exist. 
// We will simply attach a timeout logic inside the service (done above)
// And here we ensure we catch it safely.

export function performOCR(
    selection: { x: number, y: number, w: number, h: number },
    media: { image: HTMLImageElement | null, video: HTMLVideoElement | null, currentFilePath?: string },
    params: TransformParams,
    existingResults: OCRResultItem[],
    onUpdate: (results: OCRResultItem[]) => void
): OCRResultItem[] {
    const source = media.image || media.video;
    if (!source) return existingResults;

    const p1 = screenToImageCoords(selection.x, selection.y, params);
    const p2 = screenToImageCoords(selection.x + selection.w, selection.y + selection.h, params);
    const imgX = Math.min(p1.x, p2.x);
    const imgY = Math.min(p1.y, p2.y);
    const imgW = Math.abs(p2.x - p1.x);
    const imgH = Math.abs(p2.y - p1.y);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = imgW;
    tempCanvas.height = imgH;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return existingResults;

    if (imgW < 1 || imgH < 1) {
        console.warn("OCR: Invalid selection size", imgW, imgH);
        return existingResults;
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, imgW, imgH);
    ctx.drawImage(source as any, imgX, imgY, imgW, imgH, 0, 0, imgW, imgH);

    const dataUrl = tempCanvas.toDataURL('image/jpeg', 0.95);
    
    if (!dataUrl || !dataUrl.includes(',')) {
        console.error("OCR: Failed to generate image data");
        return existingResults;
    }

    const controller = new AbortController();

    const newResults = [...existingResults, {
        text: "Scanning...",
        translation: "Translating...",
        x: imgX,
        y: imgY,
        w: imgW,
        h: imgH,
        visible: true,
        loading: true
    }];

    const resultIndex = newResults.length - 1;

    // Run OCR asynchronously without blocking the return
    (async () => {
        try {
            const targetLang = get(ollamaSettings).targetLanguage || "English";
            const result = await recognizeSelection(dataUrl, targetLang, controller.signal);

            if (!result || typeof result.originalText !== 'string') {
                throw new Error("Invalid OCR result received");
            }

            const updatedResults = [...newResults];
            updatedResults[resultIndex] = {
                ...updatedResults[resultIndex],
                text: result.originalText,
                translation: result.translation,
                loading: false
            };

            onUpdate(updatedResults);

            if (media.currentFilePath) {
                await dbService.saveTranslation({
                    file_path: media.currentFilePath,
                    x: imgX,
                    y: imgY,
                    w: imgW,
                    h: imgH,
                    text: result.originalText,
                    translated_text: result.translation,
                    language: targetLang
                });
            }

        } catch (e) {
            const updatedResults = [...newResults];
            updatedResults[resultIndex] = {
                ...updatedResults[resultIndex],
                text: "Error",
                translation: "Failed: " + (e as Error).message,
                loading: false
            };
            onUpdate(updatedResults);
        }
    })();

    return newResults;
}