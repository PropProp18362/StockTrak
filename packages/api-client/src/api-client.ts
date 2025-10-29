import axios, { type AxiosInstance } from "axios";

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function createApiClient(baseURL?: string): AxiosInstance {
  const instance = axios.create({
    baseURL: baseURL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://demo.auroramarkets.ai",
    withCredentials: true
  });

  instance.interceptors.request.use((config) => {
    if (accessToken) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${accessToken}`
      };
    }
    return config;
  });

  return instance;
}

export const apiClient = createApiClient();
