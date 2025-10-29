"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchSession, sessionKeys } from "@acme/api-client";

export function useSession() {
  return useQuery({
    queryKey: sessionKeys.detail(),
    queryFn: fetchSession
  });
}
