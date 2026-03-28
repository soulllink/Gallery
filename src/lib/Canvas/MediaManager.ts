// src/lib/Canvas/MediaManager.ts
import { getFileUrl } from '../fileSystem';
import type { FileItem } from '../../stores';

interface MediaState {
    image: HTMLImageElement | null;
    video: HTMLVideoElement | null;
    currentUrl: string | null;
    videoFrame: number | null;
    isGif: boolean;
}

export class MediaManager {
    private previousFileItem: FileItem | null = null;
    private audioContext: AudioContext | null = null;
    private gainNode: GainNode | null = null;
    private sourceNode: MediaElementAudioSourceNode | null = null;
    private currentVideoElement: HTMLVideoElement | null = null; // Track the video element

    constructor(
        private onRedraw: () => void,
        private onVideoFrame: (frameId: number) => void
    ) { }

    async loadFile(
        item: FileItem,
        currentVideo: HTMLVideoElement | null,
        settings: any
    ): Promise<MediaState> {
        let newState: MediaState = {
            image: null,
            video: null,
            currentUrl: null,
            videoFrame: null,
            isGif: false
        };

        if (currentVideo) {
            currentVideo.pause();
            currentVideo.src = '';
        }

        if (this.previousFileItem && this.previousFileItem.url) {
            const oldUrl = this.previousFileItem.url;
            this.previousFileItem.url = undefined;
            if (oldUrl.startsWith("blob:")) {
                setTimeout(() => URL.revokeObjectURL(oldUrl), 1000);
            }
        }

        // Cleanup previous audio nodes (but keep the context)
        this.cleanupAudioNodes();

        try {
            const url = await getFileUrl(item);
            newState.currentUrl = url;
            this.previousFileItem = item;

            if (item.type === 'image') {
                newState.image = new Image();
                newState.image.onload = () => this.onRedraw();
                newState.image.onerror = () => console.error('Failed to load image:', item.name);
                newState.image.src = url;
                if (item.name.toLowerCase().endsWith('.gif')) {
                    newState.isGif = true;
                }
            } else if (item.type === 'video') {
                newState.video = document.createElement('video');
                newState.video.src = url;
                newState.video.loop = true;
                newState.video.muted = false;
                newState.video.volume = Math.min(settings.volume / 100, 1); // Native volume 0-1

                this.currentVideoElement = newState.video;

                newState.video.onloadeddata = () => {
                    this.onRedraw();
                    if (newState.video) {
                        // Apply volume (potentially with gain if > 100%)
                        this.updateVolume(settings.volume);
                        this.startVideoLoop(newState.video);
                    }
                };
                newState.video.onerror = (e) => console.error('Failed to load video:', item.name, e);

                try {
                    await newState.video.play();
                } catch (e) {
                    console.error("Auto-play failed", e);
                }
            }
        } catch (e) {
            console.error("Failed to get file URL", e);
        }

        return newState;
    }

    private startVideoLoop(video: HTMLVideoElement) {
        const loop = () => {
            this.onRedraw();

            if (!video.paused && !video.ended) {
                const progress = (video.currentTime / video.duration) * 100;
                window.dispatchEvent(new CustomEvent('videoUpdate', {
                    detail: {
                        progress: progress,
                        duration: video.duration,
                        currentTime: video.currentTime
                    }
                }));
            }

            const frameId = requestAnimationFrame(loop);
            this.onVideoFrame(frameId);
        };
        loop();
    }

    /**
     * Setup AudioContext gain only when needed (volume > 100%).
     * For normal 0-100% volume, use the native video.volume property.
     */
    private setupAudioContextForAmplification(video: HTMLVideoElement, gainValue: number) {
        try {
            if (!this.audioContext || this.audioContext.state === 'closed') {
                this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            }

            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume().catch(e => console.warn("AudioContext resume failed:", e));
            }

            // Only create source if not already connected to THIS video
            if (!this.sourceNode || this.currentVideoElement !== video) {
                this.cleanupAudioNodes(); // Disconnect old nodes first
                this.sourceNode = this.audioContext.createMediaElementSource(video);
                this.gainNode = this.audioContext.createGain();
                this.sourceNode.connect(this.gainNode);
                this.gainNode.connect(this.audioContext.destination);
            }

            if (this.gainNode) {
                this.gainNode.gain.value = gainValue;
            }
        } catch (e) {
            console.error("AudioContext setup for amplification failed:", e);
            // Fallback: clamp native volume
            video.volume = 1.0;
        }
    }

    public async ensureAudioResumed() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                console.log("AudioContext resumed via user interaction.");
            } catch (e) {
                console.warn("Failed to resume AudioContext:", e);
            }
        }
    }

    public updateVolume(volumePercent: number) {
        const video = this.currentVideoElement;
        if (!video) return;

        if (volumePercent <= 100) {
            // Use native volume, disconnect gain if it was connected
            if (this.sourceNode) {
                // Reconnect video output to default (this is tricky -- once hooked to AudioContext, it stays)
                // Best approach: if we previously used gain, we must keep using it, just set gain to <= 1.0
                if (this.gainNode) {
                    // Scale: 100% -> 1.0, 50% -> 0.5
                    this.gainNode.gain.value = volumePercent / 100;
                }
            } else {
                // No audio context in use, use native
                video.volume = volumePercent / 100;
            }
        } else {
            // Volume > 100%, need amplification via AudioContext Gain
            // Native video volume maxes at 1.0, so we set it to 1.0 and use gain for the rest.
            // If sourceNode isn't setup yet, set it up now.
            if (!this.sourceNode) {
                this.setupAudioContextForAmplification(video, volumePercent / 100);
            } else if (this.gainNode) {
                this.gainNode.gain.value = volumePercent / 100;
            }
        }
    }

    private cleanupAudioNodes() {
        if (this.sourceNode) {
            try { this.sourceNode.disconnect(); } catch { /* ignore */ }
            this.sourceNode = null;
        }
        if (this.gainNode) {
            try { this.gainNode.disconnect(); } catch { /* ignore */ }
            this.gainNode = null;
        }
    }

    public cleanupAudio() {
        this.cleanupAudioNodes();
        // Optionally close the context entirely, but we'll keep it for reuse.
    }
}