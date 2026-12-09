export const assistantModes = ['marketing','sales','knowledge','analyst'] as const;
export type AssistantMode = typeof assistantModes[number];
export function validateAssistant(input: Record<string, unknown>) {
 const mode = assistantModes.find(m => m === input.mode);
 const prompt = typeof input.prompt === 'string' ? input.prompt.trim() : '';
 if (!mode || !prompt || prompt.length > 3000) throw new Error('Pilih jenis asisten dan isi kebutuhan (maksimal 3000 karakter).');
 return {mode,prompt};
}
export function targetProgress(actual: number, target: number) {
 return Number.isFinite(actual) && Number.isFinite(target) && target > 0 ? Math.max(0,actual / target * 100) : null;
}
