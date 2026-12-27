// Files for ChatGPT, Claude and others that belong to a film: who the customer is, the rules and ready tasks
import ALL from './prompts.json';

export type PromptFile = { name: string; text: string };
export const promptFile = (mission: number, lang: string): PromptFile | undefined => (ALL as Record<string, Record<string, PromptFile>>)[mission]?.[lang];
/** Every lesson that has a file, in the order of the courses */
export const PROMPT_IDS = Object.keys(ALL).map(Number).sort((a, b) => a - b);
/** The headline inside the file */
export const promptTitle = (file: PromptFile) => file.text.split('\n', 1)[0].replace(/^#\s*/, '');
