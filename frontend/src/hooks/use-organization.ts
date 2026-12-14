"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import type { Organization } from "@/types/organization";

export function useOrganization() {
  return useQuery<Organization | null>({
    queryKey: ["organization"],
    queryFn: () =>
      apiClient
        .get<Organization[] | { data?: Organization[] }>("/organizations/")
        .then((r) => {
          const payload = r.data as unknown;
          const list: Organization[] = Array.isArray(payload)
            ? (payload as Organization[])
            : ((payload as { data?: Organization[] })?.data ?? []);
          return list[0] ?? null;
        })
        .catch(() => null),
    retry: false,
  });
}
