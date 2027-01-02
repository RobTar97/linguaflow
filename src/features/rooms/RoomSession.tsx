import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clipboard,
  Link2,
  LogOut,
  MessageCircle,
  Pause,
  Radio,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { TurnCue } from "../../ui/TurnCue";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { categoryCopy } from "../../content/topics";
import {
  encodeTrainingCursor,
  guidedTrainingView,
  nextTrainingCursor,
  previousTrainingCursor,
  type GuidedTrainingStepKind,
} from "../../domain/trainingSession";
import { createConversationSession } from "../../domain/conversationSession";
import { workspaceCopy, type WorkspaceCopy } from "../../i18n/workspaceCopy";
import { motionEaseInOut, questionVariants } from "../../motion/presets";
import { MotionFeatures } from "../../motion/MotionFeatures";
import { buildJoinUrl } from "../../platform/shareLinks";
import { roomService, type RoomConnectionStatus } from "../../platform/roomService";
import { copyText } from "../../platform/clipboard";
import { soundEffects } from "../../platform/soundEffects";
import { JapaneseText } from "../../ui/JapaneseText";
import { useLearningWorkspace } from "../../workspace/context";
import { useTopicLibrary } from "../../packs/libraryContext";

export default function RoomPage(props: { mode: "teacher" | "student" }) {
  return <MotionFeatures><RoomSession {...props} /></MotionFeatures>;
}

function RoomSession({ mode }: { mode: "teacher" | "student" }) {
  const { catalog } = useTopicLibrary();
  const {
    profile,
    activeRoom,
    updateRoomQuestion,
    refreshRoom,
    leaveRoom,
    removeParticipant,
  } = useLearningWorkspace();
  const reduceMotion = useReducedMotion();
  const copy = workspaceCopy[profile!.goal.interfaceLocale];
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [controlError, setControlError] = useState("");
  const [connectionStatus, setConnectionStatus] =
    useState<RoomConnectionStatus>("connecting");
  const refreshRoomRef = useRef(refreshRoom);
  const activeTrainingView = activeRoom ? guidedTrainingView(activeRoom) : null;
  const activeQuestionIndex = activeTrainingView
    ? activeTrainingView.questionIndex
    : activeRoom?.questionIndex ?? null;
  const activeTrainingStatus = activeTrainingView?.status;
  const roomCode = activeRoom?.code;
  const lastSoundedQuestionRef = useRef({
    code: roomCode,
    questionIndex: activeQuestionIndex,
    status: activeTrainingStatus,
  });

  useEffect(() => {
    refreshRoomRef.current = refreshRoom;
  }, [refreshRoom]);

  useLayoutEffect(() => {
    const previous = lastSoundedQuestionRef.current;
    if (!roomCode) return;
    if (
      previous.code === roomCode &&
      activeQuestionIndex !== null &&
      previous.questionIndex !== activeQuestionIndex
    ) {
      soundEffects.play("question-step");
    }
    if (
      previous.code === roomCode &&
      activeTrainingStatus === "complete" &&
      previous.status !== "complete"
    ) {
      soundEffects.play("action-success");
    }
    lastSoundedQuestionRef.current = {
      code: roomCode,
      questionIndex: activeQuestionIndex,
      status: activeTrainingStatus,
    };
  }, [roomCode, activeQuestionIndex, activeTrainingStatus]);

  useEffect(() => {
    if (!roomCode) return;
    const stop = roomService.subscribe(
      roomCode,
      (room) => void refreshRoomRef.current(room),
      setConnectionStatus,
      () => void refreshRoomRef.current(),
    );
    return stop;
  }, [roomCode]);

  if (!activeRoom) return null;
  const topic = catalog.get(activeRoom.topicId);
  const snapshot = activeRoom.topicSnapshot;
  if (!topic && !snapshot) {
    return (
      <div className="workspace-page">
        <main className="empty-state" role="alert">
          <h1>{copy.topicMissing}</h1>
          <p>{copy.topicMissingHint}</p>
          <button className="secondary-button" type="button" onClick={() => void leaveRoom()}>
            <ArrowLeft size={18} /> {copy.leaveRoom}
          </button>
        </main>
      </div>
    );
  }
  const mainPrompt = topic?.mainPrompt ?? snapshot!.mainPrompt;
  const followUps = topic?.followUps ?? snapshot!.followUps;
  const vocabulary = topic?.vocabulary ?? snapshot!.vocabulary;
  const title = topic?.title ?? snapshot!.title;
  const category = topic?.category ?? snapshot!.category;
  const conversation = createConversationSession(
    { mainPrompt, followUps, vocabulary, languages: topic?.languages },
    activeRoom.targetLanguage,
    activeRoom.supportLanguage,
  );
  const guided = guidedTrainingView(activeRoom);
  const sharedView = conversation.view(activeRoom.questionIndex);
  const sharedQuestionIndex = sharedView.index;
  const questionIndex = guided?.questionIndex ?? sharedQuestionIndex;
  const isLast = guided
    ? guided.status === "complete"
    : sharedView.isLast;
  const questionView = questionIndex === null ? null : conversation.view(questionIndex);
  const question = questionView?.question.target ?? null;
  const supportQuestion = questionView?.question.support ?? null;
  const displayedQuestion = guided
    ? guided.status === "active" || guided.status === "paused"
      ? question
      : null
    : question;
  const displayedSupportQuestion = guided
    ? guided.status === "active" || guided.status === "paused"
      ? supportQuestion
      : null
    : supportQuestion;
  const phaseLabel = guided
    ? trainingPhaseLabel(guided.step.kind, copy)
    : copy.currentQuestion;
  const sessionLabel = guided
    ? copy.guidedTrainingLabel
    : copy.sharedQuestionLabel;

  async function moveQuestion(index: number) {
    setControlError("");
    try {
      await updateRoomQuestion(index);
    } catch {
      setControlError(copy.roomServiceError);
    }
  }

  async function moveTrainingCursor(cursor: number) {
    await moveQuestion(cursor);
  }

  async function handleTrainingAdvance() {
    if (!guided) return;
    if (guided.status === "lobby") {
      await moveTrainingCursor(encodeTrainingCursor(1, false, guided.stepCount));
      return;
    }
    if (guided.status === "paused") {
      await moveTrainingCursor(encodeTrainingCursor(guided.stepIndex, false, guided.stepCount));
      return;
    }
    await moveTrainingCursor(nextTrainingCursor(guided));
  }

  async function handleTrainingPause() {
    if (!guided || guided.status === "complete" || guided.status === "lobby") {
      return;
    }
    await moveTrainingCursor(encodeTrainingCursor(guided.stepIndex, !guided.paused, guided.stepCount));
  }

  async function handleLeave() {
    setControlError("");
    try {
      await leaveRoom(mode === "teacher");
    } catch {
      setControlError(copy.roomServiceError);
    }
  }

  async function handleRemove(participantId: string) {
    setControlError("");
    try {
      await removeParticipant(participantId);
    } catch {
      setControlError(copy.roomServiceError);
    }
  }

  async function copyCode() {
    if (!(await copyText(activeRoom!.code))) return;
    setCopied("code");
    soundEffects.play("action-success");
    window.setTimeout(() => setCopied(null), 1200);
  }

  async function copyInviteLink() {
    if (!(await copyText(buildJoinUrl(activeRoom!.code)))) return;
    setCopied("link");
    soundEffects.play("action-success");
    window.setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div className="workspace-page">
      <main className="room-session-page">
        <header className="room-session-header">
          <div>
            <p className="eyebrow">
              <Radio size={15} />
              {mode === "teacher" ? copy.liveSync : copy.waitingTeacher}
              <span
                className={`sync-state is-${connectionStatus}`}
                role="status"
              >
                {connectionStatus === "live"
                  ? copy.syncedLive
                  : connectionStatus === "fallback"
                    ? copy.syncFallback
                    : copy.syncReconnecting}
              </span>
            </p>
            <h1>{activeRoom.name}</h1>
            <p>
              {activeRoom.supportLanguage} →{" "}
              <strong>{activeRoom.targetLanguage}</strong> · {activeRoom.level}
              <span className="session-mode-badge">{sessionLabel}</span>
            </p>
          </div>
          {mode === "teacher" && <div className="room-code-card">
            <span>{copy.roomCode}</span>
            <strong>{activeRoom.code}</strong>
            <div>
              <button type="button" onClick={copyInviteLink}>
                {copied === "link" ? <Check size={17} /> : <Link2 size={17} />}
                {copied === "link" ? copy.inviteCopied : copy.copyInviteLink}
              </button>
              <button type="button" onClick={copyCode}>
                {copied === "code" ? <Check size={17} /> : <Clipboard size={17} />}
                {copied === "code" ? copy.copied : copy.copyCode}
              </button>
            </div>
          </div>}
        </header>

        <div className="room-session-layout">
          <section className="presentation-board">
            <div className="presentation-topic">
              <span>{categoryCopy[category][profile!.goal.interfaceLocale]}</span>
              <strong><JapaneseText text={title[profile!.goal.interfaceLocale]} language={profile!.goal.interfaceLocale} /></strong>
              <small>
                {guided
                  ? `${copy.trainingStep} ${guided.stepIndex + 1} ${copy.trainingOf} ${guided.stepCount}`
                  : `${sharedQuestionIndex + 1}/${sharedView.total}`}
              </small>
            </div>
            {guided ? (
              <div className="training-phase-list" aria-label={copy.sessionMode}>
                {(["warm-up", "practice", "reflect", "complete"] as const).map(
                  (kind) => (
                    <span
                      className={
                        guided.step.kind === kind
                          ? "is-current"
                          : guided.stepIndex > trainingPhaseEnd(kind, guided.stepCount)
                            ? "is-done"
                            : ""
                      }
                      key={kind}
                    >
                      {trainingPhaseLabel(kind, copy)}
                    </span>
                  ),
                )}
              </div>
            ) : null}
            <div
              className="presentation-progress"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={guided?.stepCount ?? sharedView.total}
              aria-valuenow={(guided?.stepIndex ?? sharedQuestionIndex) + 1}
              aria-label={
                guided
                  ? `${copy.trainingStep} ${guided.stepIndex + 1} ${copy.trainingOf} ${guided.stepCount}`
                  : copy.currentQuestion
              }
            >
              <m.span
                style={{ transformOrigin: "left center" }}
                animate={{
                  transform: `scaleX(${guided?.progress ?? sharedView.progress})`,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.24,
                  ease: motionEaseInOut,
                }}
              />
            </div>
            <div className="presentation-question">
              <span>
                <MessageCircle size={18} />
                {phaseLabel}
              </span>
              {displayedQuestion && questionIndex !== null && (!guided || (guided.status === "active" && guided.step.kind === "practice")) &&
                <TurnCue turn={questionIndex} locale={profile!.goal.interfaceLocale} />}
              <div aria-live="polite" aria-atomic="true">
                <m.p
                  key={`${questionIndex}-${guided?.status ?? "shared"}`}
                  variants={questionVariants(Boolean(reduceMotion))}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {displayedQuestion ? (
                    <JapaneseText text={displayedQuestion} language={activeRoom.targetLanguage} />
                  ) : guided?.status === "complete" ? (
                    copy.trainingComplete
                  ) : (
                    copy.trainingLobby
                  )}
                </m.p>
              </div>
              {guided ? (
                <p className="training-state-hint">
                  {guided.status === "lobby"
                    ? copy.trainingLobbyHint
                    : guided.status === "paused"
                      ? copy.trainingPausedHint
                      : guided.status === "complete"
                        ? copy.trainingCompleteHint
                        : copy.trainingActiveHint}
                </p>
              ) : null}
              {displayedSupportQuestion ? (
                <details key={questionIndex}>
                  <summary>{copy.supportTranslation}</summary>
                  <p><JapaneseText text={displayedSupportQuestion} language={activeRoom.supportLanguage} /></p>
                </details>
              ) : null}
            </div>
            {guided && guided.status !== "lobby" ? (
              <div className={`training-support-card is-${guided.status}`} role="status">
                <span className="training-support-icon">
                  {guided.status === "complete" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Sparkles size={18} />
                  )}
                </span>
                <div>
                  <strong>
                    {guided.status === "complete"
                      ? copy.trainingComplete
                      : guided.status === "paused"
                        ? copy.trainingPaused
                        : copy.trainingSupport}
                  </strong>
                  <p>
                    {guided.status === "complete"
                      ? copy.trainingCompleteHint
                      : copy.trainingSupportHint}
                  </p>
                </div>
              </div>
            ) : null}
            <div className="presentation-vocabulary">
              {conversation.vocabulary.slice(0, 6).map((item) => (
                <span key={item.word}>
                  <strong><JapaneseText text={item.word} language={activeRoom.targetLanguage} /></strong>
                  {item.translation}
                </span>
              ))}
            </div>
            {mode === "teacher" ? (
              guided ? (
                <div className="presentation-controls is-guided">
                  <button
                    className="secondary-button"
                    type="button"
                    disabled={guided.stepIndex === 0}
                    onClick={() =>
                      void moveTrainingCursor(previousTrainingCursor(guided))
                    }
                  >
                    <ArrowLeft size={18} />
                    {copy.trainingPrevious}
                  </button>
                  {guided.status === "active" ? (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => void handleTrainingPause()}
                    >
                      <Pause size={18} />
                      {copy.trainingPause}
                    </button>
                  ) : null}
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() =>
                      guided.status === "complete"
                        ? void moveTrainingCursor(encodeTrainingCursor(0, false, guided.stepCount))
                        : void handleTrainingAdvance()
                    }
                  >
                    {guided.status === "complete"
                      ? copy.trainingRestart
                      : guided.status === "lobby"
                        ? copy.trainingStart
                        : guided.status === "paused"
                          ? copy.trainingResume
                          : guided.stepIndex === guided.stepCount - 2
                            ? copy.trainingFinish
                            : copy.trainingNext}
                    {guided.status === "complete" ? (
                      <RotateCcw size={18} />
                    ) : (
                      <ArrowRight size={18} />
                    )}
                  </button>
                </div>
              ) : (
                <div className="presentation-controls">
                  <button
                    className="secondary-button"
                    type="button"
                    disabled={sharedQuestionIndex === 0}
                    onClick={() => void moveQuestion(sharedQuestionIndex - 1)}
                  >
                    <ArrowLeft size={18} />
                    {copy.previous}
                  </button>
                  <button
                    className="primary-button"
                    type="button"
                    disabled={isLast}
                    onClick={() => void moveQuestion(sharedQuestionIndex + 1)}
                  >
                    {copy.nextQuestion}
                    <ArrowRight size={18} />
                  </button>
                </div>
              )
            ) : null}
            {controlError ? <p className="form-error" role="alert">{controlError}</p> : null}
          </section>

          <aside className="participant-panel">
            <div className="participant-heading">
              <span>
                <Users size={18} />
                {copy.participants}
              </span>
              <strong>{activeRoom.participants.length}</strong>
            </div>
            {activeRoom.participants.length ? (
              <ul>
                {activeRoom.participants.map((participant) => (
                  <li key={participant.id}>
                    <span>{participant.name.slice(0, 1).toUpperCase()}</span>
                    <strong>{participant.name}</strong>
                    {mode === "teacher" ? (
                      <button
                        type="button"
                        aria-label={copy.removeParticipant.replace("{name}", participant.name)}
                        onClick={() => void handleRemove(participant.id)}
                      >
                        <X size={18} />
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="participant-empty">{copy.noParticipants}</p>
            )}
            <button
              className="secondary-button"
              type="button"
              onClick={() => void handleLeave()}
            >
              <LogOut size={17} />
              {mode === "teacher" ? copy.endRoom : copy.leaveRoom}
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}

function trainingPhaseLabel(
  kind: GuidedTrainingStepKind,
  copy: WorkspaceCopy,
): string {
  switch (kind) {
    case "welcome":
      return copy.trainingLobby;
    case "warm-up":
      return copy.trainingWarmUp;
    case "practice":
      return copy.trainingPractice;
    case "reflect":
      return copy.trainingReflect;
    case "complete":
      return copy.trainingComplete;
  }
}

function trainingPhaseEnd(
  kind: Exclude<GuidedTrainingStepKind, "welcome">,
  stepCount: number,
): number {
  switch (kind) {
    case "warm-up":
      return 1;
    case "practice":
      return stepCount - 3;
    case "reflect":
      return stepCount - 2;
    case "complete":
      return stepCount - 1;
  }
}
