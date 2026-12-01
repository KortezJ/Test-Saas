// ==========================================
// 🎨 THE SECURE HEYSOLVELY BRAIN (IPC WRAPPER)
// ==========================================
/**
 * SECURE REFACTOR:
 * We no longer store API keys in the renderer or use Browser-based SDKs.
 * All requests are routed through the Main process via IPC for safety.
 */

export async function askAI(params: {
  text?: string;
  image?: string;
  contextType?: 'screen' | 'transcript' | 'general';
  transcriptData?: string;
}) {
  const { text, image, transcriptData } = params;

  try {
    // 🚀 ROUTE THROUGH SECURE MAIN PROCESS
    const response = await (window as any).electron?.ipcRenderer?.invoke('overlay:askAI', {
      text,
      imageBase64: image, // Main process handles extraction if needed
      transcriptData
    });

    if (response?.ok) {
      return response.answer;
    } else {
      throw new Error(response?.message || 'AI request failed');
    }

  } catch (error: any) {
    console.error("❌ [AI] Security Error:", error);
    return `❌ AI Error: Secure connection failed. ${error.message}`;
  }
}

// Helper functions updated to use the new secure askAI
export const askScreenAI = async (mode: string, image: string, text: string) =>
  askAI({ text: `[Mode: ${mode}] ${text}`, image, contextType: 'screen' });

export const askTranscriptAI = async (action: string, transcript: string, text: string = "") =>
  askAI({ text: `[Action: ${action}] ${text}`, transcriptData: transcript, contextType: 'transcript' });
