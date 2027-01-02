import type {
  LanguageCode,
  LearningGoal,
  LearningRoom,
  Level,
  RoomSessionMode,
  WorkspaceProfile,
  WorkspaceRole,
} from "../domain/types";

export type WorkspaceRoute =
  | "setup"
  | "talk"
  | "pairs"
  | "explore"
  | "saved"
  | "teacher"
  | "teacher-room"
  | "join"
  | "student-room"
  | "data";

export interface CreateRoomInput {
  name: string;
  topicId: string;
  targetLanguage: LanguageCode;
  supportLanguage: LanguageCode;
  level: Level;
  sessionMode: RoomSessionMode;
}

export interface LearningWorkspaceValue {
  profile: WorkspaceProfile | null;
  route: WorkspaceRoute;
  savedIds: string[];
  topicNotes: Record<string, string>;
  vocabularyBookmarks: string[];
  activeRoom: LearningRoom | null;
  canControlActiveRoom: boolean;
  completeSetup(profile: WorkspaceProfile): void;
  updateGoal(goal: Partial<LearningGoal>): void;
  switchRole(role: WorkspaceRole): void;
  navigate(route: WorkspaceRoute): void;
  toggleSaved(topicId: string): void;
  setTopicNote(topicId: string, note: string): void;
  toggleVocabularyBookmark(key: string): void;
  importLearnerLibrary(input: {
    savedIds: string[];
    topicNotes: Record<string, string>;
    vocabularyBookmarks: string[];
    profile?: WorkspaceProfile;
    replaceProfile?: boolean;
    replaceConflicts?: boolean;
  }): void;
  createRoom(input: CreateRoomInput): Promise<LearningRoom>;
  joinRoom(
    code: string,
    studentName: string,
  ): Promise<{ room?: LearningRoom; error?: string; status?: number }>;
  refreshRoom(snapshot?: LearningRoom): Promise<LearningRoom | null>;
  updateRoomQuestion(index: number): Promise<void>;
  leaveRoom(endForEveryone?: boolean): Promise<void>;
  removeParticipant(participantId: string): Promise<void>;
}

export const workspaceDefaults: { goal: LearningGoal } = {
  goal: {
    interfaceLocale: "EN",
    nativeLanguage: "PL",
    targetLanguage: "EN",
    level: "B1",
  },
};
