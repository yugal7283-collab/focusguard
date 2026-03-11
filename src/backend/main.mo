import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Persistent state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Data types
  type BlocklistEntry = {
    id : Nat;
    name : Text;
    url : Text;
  };

  module BlocklistEntry {
    public func compare(a : BlocklistEntry, b : BlocklistEntry) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type StudyTask = {
    id : Nat;
    title : Text;
    completed : Bool;
  };

  module StudyTask {
    public func compare(a : StudyTask, b : StudyTask) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  type StudySession = {
    id : Nat;
    durationMinutes : Nat;
    completedAt : Int;
    tasksCompleted : Nat;
  };

  module StudySession {
    public func compare(a : StudySession, b : StudySession) : Order.Order {
      Int.compare(a.completedAt, b.completedAt);
    };
  };

  // Storage
  var sessionIdCounter = 0;
  var taskIdCounter = 0;
  var blocklistIdCounter = 0;

  let blocklists = Map.empty<Principal, [BlocklistEntry]>();
  let tasks = Map.empty<Principal, [StudyTask]>();
  let sessions = Map.empty<Principal, [StudySession]>();

  // Blocklist functions
  public shared ({ caller }) func addBlocklistEntry(name : Text, url : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage blocklist");
    };

    let entry : BlocklistEntry = {
      id = blocklistIdCounter;
      name;
      url;
    };
    blocklistIdCounter += 1;

    let userBlocklist = switch (blocklists.get(caller)) {
      case (null) { [entry] };
      case (?entries) { entries.concat([entry]) };
    };

    blocklists.add(caller, userBlocklist);
  };

  public query ({ caller }) func getBlockedEntries() : async [BlocklistEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view blocklist");
    };

    switch (blocklists.get(caller)) {
      case (null) { [] };
      case (?entries) { entries };
    };
  };

  public shared ({ caller }) func removeBlocklistEntry(entryId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage blocklist");
    };

    let currentEntries = switch (blocklists.get(caller)) {
      case (null) { Runtime.trap("Blocklist entry does not exist") };
      case (?entries) { entries };
    };

    let filtered = currentEntries.filter(
      func(entry) { entry.id != entryId }
    );

    blocklists.add(caller, filtered);
  };

  // Task functions
  public shared ({ caller }) func addTask(title : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage tasks");
    };

    let task : StudyTask = {
      id = taskIdCounter;
      title;
      completed = false;
    };
    taskIdCounter += 1;
    let userTasks = switch (tasks.get(caller)) {
      case (null) { [task] };
      case (?currentTasks) { currentTasks.concat([task]) };
    };
    tasks.add(caller, userTasks);
  };

  public shared ({ caller }) func completeTask(taskId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage tasks");
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Study task does not exist") };
      case (?t) { t };
    };

    let updatedTasks = userTasks.map(
      func(task) {
        if (task.id == taskId) { { task with completed = true } } else { task };
      }
    );

    tasks.add(caller, updatedTasks);
  };

  public shared ({ caller }) func removeTask(taskId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage tasks");
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Study task does not exist") };
      case (?t) { t };
    };

    let filtered = userTasks.filter(
      func(task) { task.id != taskId }
    );

    tasks.add(caller, filtered);
  };

  public query ({ caller }) func getIncompletedTasks() : async [StudyTask] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tasks");
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Study task does not exist") };
      case (?t) { t };
    };
    let filtered = userTasks.filter(
      func(task) { not task.completed }
    );
    filtered;
  };

  public query ({ caller }) func getCompletedTasks() : async [StudyTask] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tasks");
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { Runtime.trap("Study task does not exist") };
      case (?t) { t };
    };
    let filtered = userTasks.filter(
      func(task) { task.completed }
    );
    filtered;
  };

  // Session functions
  public shared ({ caller }) func completeStudySession(durationMinutes : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record sessions");
    };

    let completedTasks = switch (tasks.get(caller)) {
      case (null) { [] };
      case (?t) { t.filter(func(task) { task.completed }) };
    };

    let tasksCompleted = completedTasks.size();

    let session : StudySession = {
      id = sessionIdCounter;
      durationMinutes;
      completedAt = Time.now();
      tasksCompleted;
    };
    sessionIdCounter += 1;

    let userSessions = switch (sessions.get(caller)) {
      case (null) { [session] };
      case (?currentSessions) { currentSessions.concat([session]) };
    };

    sessions.add(caller, userSessions);
  };

  public query ({ caller }) func getAllStudySessions() : async [StudySession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sessions");
    };

    switch (sessions.get(caller)) {
      case (null) { Runtime.trap("Study session does not exist") };
      case (?s) { s };
    };
  };

  public query ({ caller }) func getSessionStats() : async (Nat, Nat) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stats");
    };

    let userSessions = switch (sessions.get(caller)) {
      case (null) { [] };
      case (?s) { s };
    };

    let totalMinutes = userSessions.foldLeft(
      0,
      func(acc, session) { acc + session.durationMinutes },
    );
    let totalSessions = userSessions.size();

    (totalMinutes, totalSessions);
  };

  public query ({ caller }) func getRecentSessions(maxSessions : Nat) : async [StudySession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sessions");
    };

    let userSessions = switch (sessions.get(caller)) {
      case (null) { [] };
      case (?s) { s };
    };

    let sorted = userSessions.sort();

    let arraySorted = sorted;

    let toTake = if (maxSessions > arraySorted.size()) {
      arraySorted.size();
    } else {
      maxSessions;
    };

    arraySorted.sliceToArray(0, toTake);
  };

  public query ({ caller }) func getTasksCount() : async (Nat, Nat) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view task counts");
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { [] };
      case (?t) { t };
    };
    let completedCount = userTasks.filter(func(task) { task.completed }).size();
    let incompletedCount = userTasks.filter(func(task) { not task.completed }).size();
    (completedCount, incompletedCount);
  };
};
