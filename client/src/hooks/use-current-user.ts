import { useQuery } from "@tanstack/react-query";
import { type User } from "@shared/schema";

export function useCurrentUser() {
  return useQuery<User>({
    queryKey: ["/api/current-user"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}