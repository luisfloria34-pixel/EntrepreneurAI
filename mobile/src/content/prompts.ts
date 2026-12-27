// Files for ChatGPT, Claude and others that belong to a film: who the customer is, the rules and ready tasks
import ALL from './prompts.json';

export type PromptFile = { name: string; text: string };
export const promptFile = (mission: number, lang: string): PromptFile | undefined => (ALL as Record<string, Record<string, PromptFile>>)[mission]?.[lang];
