export interface DbConfig {
  path: string;
}

export const dbConfig = (path: string): DbConfig => ({ path });
