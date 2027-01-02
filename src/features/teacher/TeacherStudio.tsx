import {
  ArrowRight,
  Check,
  Clock3,
  Languages,
  Presentation,
  Search,
  LoaderCircle,
  Link2,
  MessageCircle,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { categoryCopy, uiCopy } from "../../content/topics";
import { localeNames } from "../../i18n/localeNames";
import type { LanguageCode, Level, RoomSessionMode } from "../../domain/types";
import { workspaceCopy } from "../../i18n/workspaceCopy";
import { buildPracticeUrl } from "../../platform/shareLinks";
import { copyText } from "../../platform/clipboard";
import { soundEffects } from "../../platform/soundEffects";
import { ClassSwitch } from "../../ui/ClassSwitch";
import { TopicArtwork } from "../../ui/TopicArtwork";
import { useLearningWorkspace } from "../../workspace/context";
import { useTopicLibrary } from "../../packs/libraryContext";

export default function TeacherStudio() {
  const { catalog } = useTopicLibrary();
  const {
    profile,
    createRoom,
  } = useLearningWorkspace();
  const goal = profile!.goal;
  const copy = workspaceCopy[goal.interfaceLocale];
  const notes = {
    EN: ["Teacher facilitation notes", "Learning objectives", "Preparation", "Warm-up", "Make it easier", "Make it harder", "Print lesson notes", "learners", "Unreviewed", "Reviews"],
    PL: ["Notatki dla nauczyciela", "Cele zajęć", "Przygotowanie", "Rozgrzewka", "Łatwiejszy wariant", "Trudniejszy wariant", "Drukuj notatki", "os.", "Bez recenzji", "Recenzje"],
    JA: ["授業の進め方", "学習目標", "準備", "ウォームアップ", "やさしくするには", "難しくするには", "授業メモを印刷", "人", "未確認", "レビュー数"],
  }[goal.interfaceLocale];
  const [query, setQuery] = useState("");
  const recommended = useMemo(() => catalog.recommend(goal), [catalog, goal]);
  const found = useMemo(() => {
    const matches = new Set(catalog.browse({ search: query }).map(({ id }) => id));
    return recommended.filter(({ id }) => matches.has(id));
  }, [catalog, query, recommended]);
  const [selectedTopicId, setSelectedTopicId] = useState(
    recommended[0]?.id ?? catalog.all()[0].id,
  );
  const [roomName, setRoomName] = useState("");
  const [targetLanguage, setTargetLanguage] = useState<LanguageCode>(
    goal.targetLanguage,
  );
  const [supportLanguage, setSupportLanguage] = useState<LanguageCode>(
    goal.nativeLanguage,
  );
  const [level, setLevel] = useState<Level>(goal.level);
  const [sessionMode, setSessionMode] = useState<RoomSessionMode>(
    "guided-training",
  );
  // Settings can change while this screen is open, and the room should follow them.
  const [knownGoal, setKnownGoal] = useState(goal);
  if (knownGoal !== goal) {
    setKnownGoal(goal);
    if (knownGoal.targetLanguage !== goal.targetLanguage || knownGoal.nativeLanguage !== goal.nativeLanguage) {
      setTargetLanguage(goal.targetLanguage);
      setSupportLanguage(goal.nativeLanguage);
    }
    if (knownGoal.level !== goal.level) setLevel(goal.level);
  }
  const [creating, setCreating] = useState(false);
  const [roomError, setRoomError] = useState("");
  const [practiceCopied, setPracticeCopied] = useState(false);
  const topic = catalog.get(selectedTopicId) ?? recommended[0] ?? catalog.all()[0];

  async function handleCreateRoom() {
    setCreating(true);
    setRoomError("");
    try {
      await createRoom({
        name: roomName.trim() || topic.title[goal.interfaceLocale],
        topicId: selectedTopicId,
        targetLanguage,
        supportLanguage,
        level,
        sessionMode,
      });
      soundEffects.play("action-success");
    } catch {
      setRoomError(copy.roomServiceError);
    } finally {
      setCreating(false);
    }
  }

  async function copyPracticeLink() {
    const copied = await copyText(
      buildPracticeUrl({
        topicId: selectedTopicId,
        targetLanguage,
        supportLanguage,
        level,
      }),
    );
    if (!copied) return;
    soundEffects.play("action-success");
    setPracticeCopied(true);
    window.setTimeout(() => setPracticeCopied(false), 1_500);
  }

  return (
    <div className="workspace-page">
      <ClassSwitch side="teacher" />
      <main className="teacher-studio">
        <header className="studio-heading">
          <div>
            <h1>{copy.teacherStudio}</h1>
            <p>{copy.teacherIntro}</p>
          </div>
        </header>

        <div className="teacher-layout">
          <section className="teacher-topic-picker">
            <div className="section-heading-row">
              <div>
                <h2>{copy.chooseTopic}</h2>
                <p>{copy.recommended}</p>
              </div>
            </div>
            <label className="search-field">
              <Search size={19} aria-hidden="true" />
              <span className="sr-only">{uiCopy[goal.interfaceLocale].search}</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={uiCopy[goal.interfaceLocale].search} />
            </label>
            <div className="teacher-topic-list">
              {found.length === 0 && <p>{uiCopy[goal.interfaceLocale].noResults}</p>}
              {found.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={selectedTopicId === item.id ? "selected" : ""}
                  aria-pressed={selectedTopicId === item.id}
                  onClick={() => setSelectedTopicId(item.id)}
                >
                  <TopicArtwork topic={item} locale={goal.interfaceLocale} />
                  <span>
                    <strong>{item.title[goal.interfaceLocale]}</strong>
                    <small>{categoryCopy[item.category][goal.interfaceLocale]}</small>
                  </span>
                  <span className="level-tag">{item.level}</span>
                  {selectedTopicId === item.id ? <Check size={18} /> : null}
                </button>
              ))}
            </div>
          </section>

          <aside className="room-builder">
            <div className="room-preview">
              <TopicArtwork topic={topic} locale={goal.interfaceLocale} />
              <div>
                <span>{categoryCopy[topic.category][goal.interfaceLocale]}</span>
                <h2>{topic.title[goal.interfaceLocale]}</h2>
                <p>{topic.mainPrompt[targetLanguage]}</p>
              </div>
            </div>
            <div className="room-form">
              <button
                className="primary-button"
                type="button"
                onClick={handleCreateRoom}
                disabled={creating}
              >
                {creating ? (
                  <LoaderCircle className="spin-icon" size={18} />
                ) : null}
                {creating ? copy.creatingRoom : copy.createRoom}
                {!creating ? <ArrowRight size={18} /> : null}
              </button>
              {roomError ? <p className="form-error" role="alert">{roomError}</p> : null}
              <div className="room-facts">
                <span>
                  <Languages size={15} />
                  {supportLanguage} → {targetLanguage} · {level}
                </span>
                <span>
                  <Clock3 size={15} /> 15–25 min
                </span>
                <span>
                  <Users size={15} /> 2–12
                </span>
              </div>
              <details className="room-options">
                <summary>{copy.roomOptions}</summary>
                <label>
                  <span>{copy.roomName}</span>
                  <input
                    value={roomName}
                    maxLength={60}
                    placeholder={topic.title[goal.interfaceLocale]}
                    onChange={(event) => setRoomName(event.target.value)}
                  />
                </label>
                <div className="room-form-grid">
                  <label>
                    <span>{copy.roomTarget}</span>
                    <select
                      value={targetLanguage}
                      onChange={(event) => {
                        const next = event.target.value as LanguageCode;
                        setTargetLanguage(next);
                        if (next === supportLanguage) setSupportLanguage(targetLanguage);
                      }}
                    >
                      {topic.languages.map((language) => (
                        <option key={language} value={language}>
                          {localeNames[language]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>{copy.roomSupport}</span>
                    <select
                      value={supportLanguage}
                      onChange={(event) =>
                        setSupportLanguage(event.target.value as LanguageCode)
                      }
                    >
                      {topic.languages
                        .filter((language) => language !== targetLanguage)
                        .map((language) => (
                          <option key={language} value={language}>
                            {localeNames[language]}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    <span>{copy.roomLevel}</span>
                    <select
                      value={level}
                      onChange={(event) => setLevel(event.target.value as Level)}
                    >
                      {["A1", "A2", "B1", "B2", "C1"].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <fieldset className="session-mode-picker">
                  <legend>{copy.sessionMode}</legend>
                  <div className="session-mode-options">
                    <label
                      className={
                        sessionMode === "guided-training" ? "selected" : ""
                      }
                    >
                      <input
                        type="radio"
                        name="session-mode"
                        value="guided-training"
                        checked={sessionMode === "guided-training"}
                        onChange={() => setSessionMode("guided-training")}
                      />
                      <span className="session-mode-icon">
                        <Presentation size={17} />
                      </span>
                      <span>
                        <strong>{copy.guidedTraining}</strong>
                        <small>{copy.guidedTrainingHint}</small>
                      </span>
                    </label>
                    <label
                      className={
                        sessionMode === "shared-question" ? "selected" : ""
                      }
                    >
                      <input
                        type="radio"
                        name="session-mode"
                        value="shared-question"
                        checked={sessionMode === "shared-question"}
                        onChange={() => setSessionMode("shared-question")}
                      />
                      <span className="session-mode-icon is-neutral">
                        <MessageCircle size={17} />
                      </span>
                      <span>
                        <strong>{copy.sharedQuestion}</strong>
                        <small>{copy.sharedQuestionHint}</small>
                      </span>
                    </label>
                  </div>
                </fieldset>
              </details>
              {topic.facilitation ? <details className="facilitation-notes">
                <summary>{notes[0]}</summary>
                <div className="lesson-sheet">
                  <h3>{topic.title[goal.interfaceLocale]}</h3>
                  <p><strong>{topic.facilitation.durationMinutes.min}–{topic.facilitation.durationMinutes.max} {goal.interfaceLocale === "JA" ? "分" : "min"} · {topic.facilitation.groupSize.min}–{topic.facilitation.groupSize.max} {notes[7]}</strong></p>
                  <h4>{notes[1]}</h4><ul>{topic.facilitation.objectives[goal.interfaceLocale].map((item) => <li key={item}>{item}</li>)}</ul>
                  <h4>{notes[2]}</h4><p>{topic.facilitation.preparation[goal.interfaceLocale]}</p>
                  <h4>{notes[3]}</h4><p>{topic.facilitation.warmUp[goal.interfaceLocale]}</p>
                  <h4>{notes[4]}</h4><p>{topic.facilitation.easier[goal.interfaceLocale]}</p>
                  <h4>{notes[5]}</h4><p>{topic.facilitation.harder[goal.interfaceLocale]}</p>
                  <p className="provenance-line">{topic.provenance?.authors.map((author) => author.displayName).join(", ")} · {topic.provenance?.license} · {topic.provenance?.reviews.length ? `${notes[9]}: ${topic.provenance.reviews.length}` : notes[8]}</p>
                  <button className="secondary-button no-print" type="button" onClick={() => window.print()}>{notes[6]}</button>
                </div>
              </details> : null}
              <div className="self-paced">
                <strong>{copy.selfPaced}</strong>
                <span>{copy.selfPacedHint}</span>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => void copyPracticeLink()}
                >
                  {practiceCopied ? <Check size={17} /> : <Link2 size={17} />}
                  {practiceCopied ? copy.practiceLinkCopied : copy.copyPracticeLink}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
