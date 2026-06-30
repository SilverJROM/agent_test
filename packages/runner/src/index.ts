export type RunInput = {
  command: string;
};

export const runPlaceholder = (input: RunInput): string => `queued:${input.command}`;
