type Maybe<T> = T | undefined | null;

type ClientConfig = {
  apiBaseUrl: string;
  websocketUrl: string;
};

type ServerConfig = {
  apiBaseUrl: string;
  websocketOrigins: string[];
  databaseUrl: string;
  aiServiceUrl: string;
};

const isServer = typeof window === "undefined";

function readEnv(key: string): string | undefined {
  if (typeof process === "undefined" || typeof process.env === "undefined") {
    return undefined;
  }

  return process.env[key];
}

function getEnvValue(key: string, fallback?: string): string {
  const value = readEnv(key);

  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) {
      return fallback;
    }

    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

function getEnvList(key: string, fallback?: string[]): string[] {
  const raw = readEnv(key);
  if (!raw || raw.trim().length === 0) {
    return fallback ?? [];
  }

  return raw
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

export function clientConfig(): ClientConfig {
  return {
    apiBaseUrl: getEnvValue("NEXT_PUBLIC_API_BASE_URL", "http://localhost:3001"),
    websocketUrl: getEnvValue("NEXT_PUBLIC_WS_URL", "ws://localhost:3001")
  };
}

export function serverConfig(): ServerConfig {
  if (!isServer) {
    throw new Error("serverConfig can only be accessed on the server");
  }

  return {
    apiBaseUrl: getEnvValue("API_BASE_URL", "http://localhost:3000"),
    websocketOrigins: getEnvList("WS_ALLOWED_ORIGINS", ["http://localhost:3000"]),
    databaseUrl: getEnvValue(
      "DATABASE_URL",
      "postgresql://stocktrak:stocktrak@localhost:5432/stocktrak"
    ),
    aiServiceUrl: getEnvValue("AI_SERVICE_URL", "http://localhost:8000")
  };
}

export function optionalEnv(key: string, fallback?: string): Maybe<string> {
  const value = readEnv(key);
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return value;
}

export type { ClientConfig, ServerConfig };
