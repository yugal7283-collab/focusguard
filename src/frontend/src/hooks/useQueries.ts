import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useBlockedEntries() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["blocklist"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBlockedEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddBlocklistEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, url }: { name: string; url: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addBlocklistEntry(name, url);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blocklist"] }),
  });
}

export function useRemoveBlocklistEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.removeBlocklistEntry(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blocklist"] }),
  });
}

export function useIncompleteTasks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["tasks", "incomplete"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getIncompletedTasks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompletedTasks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["tasks", "completed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCompletedTasks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTasksCount() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["tasks", "count"],
    queryFn: async () => {
      if (!actor) return [0n, 0n] as [bigint, bigint];
      return actor.getTasksCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      if (!actor) throw new Error("No actor");
      return actor.addTask(title);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useCompleteTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.completeTask(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useRemoveTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.removeTask(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useSessionStats() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["sessions", "stats"],
    queryFn: async () => {
      if (!actor) return [0n, 0n] as [bigint, bigint];
      return actor.getSessionStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecentSessions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["sessions", "recent"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentSessions(20n);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompleteStudySession() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (durationMinutes: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.completeStudySession(durationMinutes);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"] });
    },
  });
}
