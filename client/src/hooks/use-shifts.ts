import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type Shift, type InsertShift, type Schedule, type InsertSchedule, type ShiftSwapRequest, type InsertShiftSwapRequest } from "@shared/schema";

export function useShifts() {
  return useQuery({
    queryKey: ["/api/shifts"],
    queryFn: async () => {
      const res = await fetch("/api/shifts", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch shifts");
      return (await res.json()) as Shift[];
    },
  });
}

export function useSchedules(filters?: { employeeId?: number; departmentId?: number }) {
  return useQuery({
    queryKey: ["/api/schedules", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.employeeId) params.append("employeeId", String(filters.employeeId));
      if (filters?.departmentId) params.append("departmentId", String(filters.departmentId));
      const res = await fetch(`/api/schedules?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch schedules");
      return (await res.json()) as (Schedule & { employee: any; shift: Shift })[];
    },
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertSchedule) => {
      const res = await fetch("/api/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create schedule");
      return (await res.json()) as Schedule;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/schedules"] }),
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/schedules/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete schedule");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/schedules"] }),
  });
}

export function useShiftSwapRequests() {
  return useQuery({
    queryKey: ["/api/shift-swaps"],
    queryFn: async () => {
      const res = await fetch("/api/shift-swaps", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch swap requests");
      return (await res.json()) as ShiftSwapRequest[];
    },
  });
}

export function useCreateShiftSwap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertShiftSwapRequest) => {
      const res = await fetch("/api/shift-swaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create swap request");
      return (await res.json()) as ShiftSwapRequest;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/shift-swaps"] }),
  });
}

export function useUpdateShiftSwap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<ShiftSwapRequest>) => {
      const res = await fetch(`/api/shift-swaps/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update swap request");
      return (await res.json()) as ShiftSwapRequest;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/shift-swaps"] }),
  });
}
