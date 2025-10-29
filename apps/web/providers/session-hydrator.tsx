"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { fetchSession, sessionKeys } from "@acme/api-client";

export function SessionHydrator() {
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.prefetchQuery({
      queryKey: sessionKeys.detail(),
      queryFn: fetchSession
    });
  }, [queryClient]);

  return null;
}
