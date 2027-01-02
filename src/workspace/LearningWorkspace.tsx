import { startTransition, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type {
  LearningRoom,
  WorkspaceProfile,
} from "../domain/types";
import { buildLearningRoom, normalizeRoomSnapshot } from "../domain/room";
import {
  createLearnerLibraryRepository,
  mergeLearnerLibrary,
  toggleSavedTopic,
  toggleVocabularyBookmark,
  writeTopicNote,
} from "../learnerData/library";
import { browserStorage } from "../platform/storage";
import { RoomServiceError, roomService } from "../platform/roomService";
import { secureRandomInt } from "../platform/secureRandom";
import { useTopicLibrary } from "../packs/libraryContext";
import { addressOf, startingRoute } from "./address";
import { LearningWorkspaceContext } from "./context";
import { startingGoal, startingProfile } from "./firstVisit";
import {
  type LearningWorkspaceValue,
  type WorkspaceRoute,
} from "./contracts";

const PROFILE_KEY = "linguaflow-profile-v2";
const ACTIVE_ROOM_KEY = "linguaflow-active-room";
const learnerLibraryRepository = createLearnerLibraryRepository(browserStorage);

function createRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const letters = Array.from(
    { length: 3 },
    () => alphabet[secureRandomInt(alphabet.length)],
  ).join("");
  // Four digits make 124 million codes, too many to find a class by guessing.
  const digits = 1_000 + secureRandomInt(9_000);
  return `${letters}-${digits}`;
}

function initialProfile() {
  const stored = browserStorage.get<WorkspaceProfile | null>(PROFILE_KEY, null);
  const profile = startingProfile(stored, window.location.search, navigator.language);
  // The address changes as people move around, so keep what the first link said.
  if (profile && profile !== stored && !stored?.setupComplete) browserStorage.set(PROFILE_KEY, profile);
  return profile;
}

function initialActiveRoom() {
  return normalizeRoomSnapshot(browserStorage.get<unknown>(ACTIVE_ROOM_KEY, null));
}

function routeFor(profile: WorkspaceProfile | null, room: LearningRoom | null) {
  return startingRoute(profile, room, window.location.search, Boolean(room && roomService.canControl(room.code)));
}

export function LearningWorkspaceProvider({ children }: { children: ReactNode }) {
  const { catalog } = useTopicLibrary();
  const [profile, setProfile] = useState<WorkspaceProfile | null>(initialProfile);
  const [route, setRoute] = useState<WorkspaceRoute>(() => routeFor(profile, initialActiveRoom()));
  const [learnerLibrary, setLearnerLibrary] = useState(() =>
    learnerLibraryRepository.load(),
  );
  const [activeRoom, setActiveRoom] = useState<LearningRoom | null>(() =>
    initialActiveRoom(),
  );

  /** Moves to a screen and gives it a place in the browser history. */
  const go = useCallback((next: WorkspaceRoute, replace = false) => {
    const address = addressOf(next);
    if (replace) window.history.replaceState(null, "", address);
    else if (address !== window.location.pathname + window.location.search) window.history.pushState(null, "", address);
    // Keeps the current screen until the next one has loaded.
    startTransition(() => setRoute(next));
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onBack = () => startTransition(() => setRoute(routeFor(profile, activeRoom)));
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [activeRoom, profile]);

  useEffect(() => {
    document.documentElement.lang =
      profile?.goal.interfaceLocale.toLowerCase() ?? "en";
  }, [profile?.goal.interfaceLocale]);

  const value = useMemo<LearningWorkspaceValue>(
    () => ({
      profile,
      route,
      savedIds: learnerLibrary.savedIds,
      topicNotes: learnerLibrary.topicNotes,
      vocabularyBookmarks: learnerLibrary.vocabularyBookmarks,
      activeRoom,
      canControlActiveRoom: Boolean(
        activeRoom && roomService.canControl(activeRoom.code),
      ),
      completeSetup(nextProfile) {
        setProfile(nextProfile);
        browserStorage.set(PROFILE_KEY, nextProfile);
        go(nextProfile.role === "teacher" ? "teacher" : "talk", true);
      },
      updateGoal(goal) {
        // A shared link may name a level. Keep it true, or a reload would undo the change.
        const address = new URL(window.location.href);
        if (goal.level && address.searchParams.has("level")) {
          address.searchParams.set("level", goal.level);
          window.history.replaceState(window.history.state, "", address);
        }
        setProfile((current) => {
          if (!current) return current;
          const next = { ...current, goal: { ...current.goal, ...goal } };
          browserStorage.set(PROFILE_KEY, next);
          return next;
        });
      },
      switchRole(role) {
        setProfile((current) => {
          const base =
            current ??
            ({
              name: "",
              role,
              goal: startingGoal(navigator.language),
              setupComplete: false,
            } satisfies WorkspaceProfile);
          const next = { ...base, role };
          browserStorage.set(PROFILE_KEY, next);
          return next;
        });
        go(role === "student" ? "join" : role === "teacher" ? "teacher" : "talk");
      },
      navigate: go,
      toggleSaved(topicId) {
        const next = learnerLibraryRepository.save(
          toggleSavedTopic(learnerLibrary, topicId),
        );
        setLearnerLibrary(next);
      },
      setTopicNote(topicId, note) {
        const next = learnerLibraryRepository.save(
          writeTopicNote(learnerLibrary, topicId, note),
        );
        setLearnerLibrary(next);
      },
      toggleVocabularyBookmark(key) {
        const next = learnerLibraryRepository.save(
          toggleVocabularyBookmark(learnerLibrary, key),
        );
        setLearnerLibrary(next);
      },
      importLearnerLibrary(input) {
        const next = learnerLibraryRepository.save(
          mergeLearnerLibrary(
            learnerLibrary,
            {
              savedTopicIds: input.savedIds,
              topicNotes: input.topicNotes,
              vocabularyBookmarks: input.vocabularyBookmarks,
            },
            input.replaceConflicts,
          ),
        );
        setLearnerLibrary(next);
        if (input.replaceProfile && input.profile) {
          const next = { ...input.profile, role: profile?.role ?? input.profile.role };
          setProfile(next);
          browserStorage.set(PROFILE_KEY, next);
        }
      },
      async createRoom(input) {
        if (!navigator.onLine && !import.meta.env.DEV) {
          throw new RoomServiceError("Live rooms require an internet connection.");
        }
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const selectedTopic = catalog.get(input.topicId);
          if (!selectedTopic) {
            throw new Error("The selected topic is no longer available.");
          }
          const room = buildLearningRoom({
            code: createRoomCode(),
            name: input.name,
            topic: selectedTopic,
            teacherName: profile?.name || "Teacher",
            targetLanguage: input.targetLanguage,
            supportLanguage: input.supportLanguage,
            level: input.level,
            sessionMode: input.sessionMode,
          });
          try {
            const created = await roomService.create(room, crypto.randomUUID());
            browserStorage.set(ACTIVE_ROOM_KEY, created);
            setActiveRoom(created);
            go("teacher-room");
            return created;
          } catch (error) {
            if (!(error instanceof RoomServiceError) || error.status !== 409) {
              throw error;
            }
          }
        }
        throw new Error("Could not reserve a unique room code. Please try again.");
      },
      async joinRoom(code, studentName) {
        const normalized = code.trim().toUpperCase();
        const participant = {
          id: roomService.participantId(normalized),
          name: studentName.trim() || profile?.name || "Student",
          status: "ready" as const,
        };
        try {
          const joined = await roomService.join(normalized, participant);
          browserStorage.set(ACTIVE_ROOM_KEY, joined);
          setActiveRoom(joined);
          go("student-room", true);
          return { room: joined };
        } catch (error) {
          return {
            error:
              error instanceof Error
                ? error.message
                : "We could not find that room.",
            status: error instanceof RoomServiceError ? error.status : 0,
          };
        }
      },
      async refreshRoom(snapshot) {
        if (!activeRoom) return null;
        try {
          const refreshed = snapshot ?? (await roomService.get(activeRoom.code));
          browserStorage.set(ACTIVE_ROOM_KEY, refreshed);
          setActiveRoom((current) =>
            current && JSON.stringify(current) === JSON.stringify(refreshed)
              ? current
              : refreshed,
          );
          return refreshed;
        } catch (error) {
          if (error instanceof RoomServiceError && error.status === 404) {
            browserStorage.remove(ACTIVE_ROOM_KEY);
            setActiveRoom(null);
          }
          return null;
        }
      },
      async updateRoomQuestion(index) {
        if (!activeRoom) return;
        const next = await roomService.setQuestion(activeRoom.code, index);
        browserStorage.set(ACTIVE_ROOM_KEY, next);
        setActiveRoom(next);
      },
      async leaveRoom(endForEveryone = false) {
        if (endForEveryone && activeRoom) {
          await roomService.end(activeRoom.code);
        } else if (activeRoom && !roomService.canControl(activeRoom.code)) {
          await roomService.leave(activeRoom.code);
        }
        setActiveRoom(null);
        browserStorage.remove(ACTIVE_ROOM_KEY);
        go(endForEveryone ? "teacher" : "join", true);
      },
      async removeParticipant(participantId) {
        if (!activeRoom) return;
        await roomService.removeParticipant(activeRoom.code, participantId);
        setActiveRoom((current) => current && {
          ...current,
          participants: current.participants.filter(({ id }) => id !== participantId),
        });
      },
    }),
    [activeRoom, catalog, go, learnerLibrary, profile, route],
  );

  return (
    <LearningWorkspaceContext.Provider value={value}>
      {children}
    </LearningWorkspaceContext.Provider>
  );
}
