
import { GoogleGenAI, Type, Modality, GenerateContentResponse, LiveServerMessage } from "@google/genai";
import { ImageGenConfig, VideoGenConfig, MediaFile } from "../types";

// Helper for encoding/decoding as required by Live API
export const encode = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiService {
  private static instance: GeminiService;
  private apiKey: string = process.env.API_KEY || '';

  private constructor() {}

  static getInstance() {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  getNewClient() {
    return new GoogleGenAI({ apiKey: this.apiKey });
  }

  async checkVeoKey() {
    // @ts-ignore
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
      }
    }
  }

  // --- Text & Reasoning ---
  async generateResponse(prompt: string, options: { 
    model?: string, 
    useThinking?: boolean, 
    useSearch?: boolean, 
    useMaps?: boolean,
    location?: { lat: number, lng: number }
  }) {
    const ai = this.getNewClient();
    const model = options.model || (options.useThinking ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview');
    
    const config: any = {};
    if (options.useThinking) {
      config.thinkingConfig = { thinkingBudget: 32768 };
    }
    
    if (options.useSearch) {
      config.tools = [{ googleSearch: {} }];
    } else if (options.useMaps) {
      config.tools = [{ googleMaps: {} }];
      if (options.location) {
        config.toolConfig = {
          retrievalConfig: {
            latLng: {
              latitude: options.location.lat,
              longitude: options.location.lng
            }
          }
        };
      }
    }

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config
      });
      return response;
    } catch (error: any) {
      if (error.message?.includes("Requested entity was not found")) {
        // @ts-ignore
        if (window.aistudio) await window.aistudio.openSelectKey();
      }
      throw error;
    }
  }

  // --- Image Gen & Edit ---
  async generateImage(prompt: string, config: ImageGenConfig, baseImage?: MediaFile) {
    const ai = this.getNewClient();
    const model = baseImage ? 'gemini-2.5-flash-image' : 'gemini-3-pro-image-preview';
    
    const parts: any[] = [{ text: prompt }];
    if (baseImage) {
      parts.unshift({
        inlineData: {
          data: baseImage.data,
          mimeType: baseImage.mimeType
        }
      });
    }

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        imageConfig: baseImage ? undefined : {
          aspectRatio: config.aspectRatio,
          imageSize: config.imageSize
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  }

  // --- Video Gen ---
  async generateVideo(prompt: string, config: VideoGenConfig, image?: MediaFile) {
    await this.checkVeoKey();
    const ai = this.getNewClient();
    
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      image: image ? {
        imageBytes: image.data,
        mimeType: image.mimeType
      } : undefined,
      config: {
        numberOfVideos: 1,
        resolution: config.resolution,
        aspectRatio: config.aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed");
    
    const videoResponse = await fetch(`${downloadLink}&key=${this.apiKey}`);
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
  }

  // --- TTS ---
  async textToSpeech(text: string, voiceName: string = 'Kore') {
    const ai = this.getNewClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  }

  // --- Analysis ---
  async analyzeMedia(prompt: string, files: MediaFile[]) {
    const ai = this.getNewClient();
    const parts = files.map(file => ({
      inlineData: {
        data: file.data,
        mimeType: file.mimeType
      }
    }));
    parts.push({ text: prompt } as any);

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: { parts }
    });
    return response.text;
  }
}
