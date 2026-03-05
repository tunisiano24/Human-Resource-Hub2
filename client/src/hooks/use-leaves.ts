import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertLeave } from "@shared/schema";

export function useLeaves(filters?: { employeeId?: number; status?: string }) {
  return useQuery({
    queryKey: [api.leaves.list.path, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.employeeId) params.append("employeeId", String(filters.employeeId));
      if (filters?.status) params.append("status", filters.status);
      
      const url = `${api.leaves.list.path}?${params.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leaves");
      return api.leaves.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertLeave) => {
      const validated = api.leaves.create.input.parse(data);
      const res = await fetch(api.leaves.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create leave request");
      return api.leaves.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] }),
  });
}

export function useDeleteLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/leaves/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete leave request");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] }),
  });
}

export function useUpdateLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertLeave>) => {
      const validated = api.leaves.update.input.parse(data);
      const url = buildUrl(api.leaves.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update leave request");
      return api.leaves.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] }),
  });
}

export function useUpdateLeaveStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number, status: 'approved' | 'rejected' }) => {
      const url = buildUrl(api.leaves.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update leave status");
      return api.leaves.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.leaves.list.path] }),
  });
}
