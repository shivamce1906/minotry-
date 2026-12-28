"use client";

import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS, ROLES } from "@/constants";
import { adminService } from "@/services/admin.service";
import { useAppSelector } from "@/store/hooks";
import { selectIsAuthenticated, selectUserRole } from "@/store/selectors/auth.selectors";

export function useAdminDashboardQuery() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const role = useAppSelector(selectUserRole);

  return useQuery({
    queryKey: QUERY_KEYS.ADMIN.DASHBOARD(),
    queryFn: adminService.getDashboardSummary,
    enabled: isAuthenticated && role === ROLES.ADMIN,
  });
}
