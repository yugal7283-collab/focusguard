import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StudySession {
    id: bigint;
    completedAt: bigint;
    tasksCompleted: bigint;
    durationMinutes: bigint;
}
export interface BlocklistEntry {
    id: bigint;
    url: string;
    name: string;
}
export interface StudyTask {
    id: bigint;
    title: string;
    completed: boolean;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBlocklistEntry(name: string, url: string): Promise<void>;
    addTask(title: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeStudySession(durationMinutes: bigint): Promise<void>;
    completeTask(taskId: bigint): Promise<void>;
    getAllStudySessions(): Promise<Array<StudySession>>;
    getBlockedEntries(): Promise<Array<BlocklistEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletedTasks(): Promise<Array<StudyTask>>;
    getIncompletedTasks(): Promise<Array<StudyTask>>;
    getRecentSessions(maxSessions: bigint): Promise<Array<StudySession>>;
    getSessionStats(): Promise<[bigint, bigint]>;
    getTasksCount(): Promise<[bigint, bigint]>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeBlocklistEntry(entryId: bigint): Promise<void>;
    removeTask(taskId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
