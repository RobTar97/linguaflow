import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Clipboard,
  MessageCircle,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import {
  startTransition,
  useMemo,
  useState,
} from "react";
import { topicCategories, cefrLevels } from "../../catalog/topicCatalog";
import {
  categoryCopy,
  uiCopy,
} from "../../content/topics";
import type { Category, Level, Locale, Topic } from "../../domain/types";
import { createConversationSession, vocabularyFor } from "../../domain/conversationSession";
import { workspaceCopy } from "../../i18n/workspaceCopy";
import {
  contentItemVariants,
  contentListVariants,
  motionEase,
  motionEaseInOut,
  questionVariants,
} from "../../motion/presets";
import { MotionFeatures } from "../../motion/MotionFeatures";
import { readShareIntent } from "../../platform/shareLinks";
import { soundEffects } from "../../platform/soundEffects";
import { Modal } from "../../ui/Modal";
import { JapaneseText } from "../../ui/JapaneseText";
import { CategoryArtwork, TopicArtwork } from "../../ui/TopicArtwork";
import { AnswerHelp } from "../../ui/AnswerHelp";
import { addressOf } from "../../workspace/address";
import { useLearningWorkspace } from "../../workspace/context";
import { useTopicLibrary } from "../../packs/libraryContext";

const categories = topicCategories;
const levels = cefrLevels;

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;

function levelGap(a: Level, b: Level) {
  return Math.abs(levels.indexOf(a) - levels.indexOf(b));
}

function topicUnit(n: number, locale: Locale) {
  if (locale === "JA") return "件";
  if (locale === "EN") return n === 1 ? "topic" : "topics";
  return n === 1 ? "temat" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "tematy" : "tematów";
}

function ExploreExperience() {
  const { catalog } = useTopicLibrary();
  const topics = catalog.all();
  const {
    profile,
    route,
    navigate,
    savedIds,
    toggleSaved,
    topicNotes,
    setTopicNote,
    vocabularyBookmarks,
    toggleVocabularyBookmark,
  } = useLearningWorkspace();
  const goal = profile!.goal;
  const locale = goal.interfaceLocale;
  const view = route === "saved" ? "saved" : "browse";
  const practiceIntent = useMemo(() => {
    const intent = readShareIntent();
    if (intent?.kind !== "practice") return null;
    const topic = catalog.get(intent.topicId);
    return topic &&
      topic.languages.includes(intent.targetLanguage) &&
      topic.languages.includes(intent.supportLanguage)
      ? intent
      : null;
  }, [catalog]);
  const activeTargetLanguage =
    practiceIntent?.targetLanguage ?? goal.targetLanguage;
  const activeSupportLanguage =
    practiceIntent?.supportLanguage ?? goal.nativeLanguage;
  const [selectedId, setSelectedId] = useState(
    practiceIntent?.topicId ?? "",
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(Boolean(practiceIntent));
  const copy = uiCopy[locale];

  const goalTopics = useMemo(() => catalog.browse({
    nativeLanguage: activeSupportLanguage,
    targetLanguage: activeTargetLanguage,
  }), [activeSupportLanguage, activeTargetLanguage, catalog]);

  const visibleTopics = useMemo(() => {
    return catalog.browse({
      search: query,
      category,
      level,
      nativeLanguage: activeSupportLanguage,
      targetLanguage: activeTargetLanguage,
      savedIds: new Set(savedIds),
      savedOnly: view === "saved",
    // Topics at the learner's level come first, then the nearest levels.
    }).sort((a, b) => levelGap(a.level, goal.level) - levelGap(b.level, goal.level));
  }, [activeSupportLanguage, activeTargetLanguage, catalog, category, goal.level, level, query, savedIds, view]);

  const selected =
    visibleTopics.find((topic) => topic.id === selectedId) ??
    visibleTopics[0] ??
    topics.find((topic) => topic.id === selectedId) ??
    topics[0];

  function selectTopic(topic: Topic) {
    startTransition(() => setSelectedId(topic.id));
    if (window.matchMedia("(max-width: 880px)").matches) setMobileDetailOpen(true);
  }

  function choose(next: Category | "all") {
    setCategory(next);
    if (view === "saved") navigate("explore");
  }

  function clearFilters() {
    setCategory("all");
    setLevel("all");
    setQuery("");
  }

  function closeSession() {
    setSessionOpen(false);
    if (practiceIntent && typeof window !== "undefined") {
      window.history.replaceState(null, "", addressOf("explore"));
    }
  }

  const topicDetail = (
    <TopicDetail
      topic={selected}
      locale={locale}
      saved={savedIds.includes(selected.id)}
      onSave={() => toggleSaved(selected.id)}
      onStart={() => setSessionOpen(true)}
      onCloseMobile={() => setMobileDetailOpen(false)}
      copy={copy}
      questionLocale={activeTargetLanguage}
      supportLocale={activeSupportLanguage}
      note={topicNotes[selected.id] ?? ""}
      onNoteChange={(note) => setTopicNote(selected.id, note)}
      vocabularyBookmarks={vocabularyBookmarks}
      onToggleVocabulary={toggleVocabularyBookmark}
    />
  );

  return (
    <>
      {/* A practice link opens its conversation first. The pictures wait behind it. */}
      {!(practiceIntent && sessionOpen) && <main className="workspace">
        <section className="browse-column" aria-labelledby="browse-heading">
          <h1 id="browse-heading">{view === "browse" ? copy.heading : copy.saved}</h1>
          <div className="topic-search">
            <label className="search-field">
              <Search size={19} aria-hidden="true" />
              <span className="sr-only">{copy.search}</span>
              <input type="search" enterKeyHint="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.search} />
            </label>
            <label className="level-select">
              <span className="sr-only">{copy.allLevels}</span>
              <select value={level} onChange={(event) => setLevel(event.target.value as Level | "all")}>
                <option value="all">A1–C1</option>
                {levels.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <div className="chips is-topics" role="group" aria-label={copy.allCategories}>
            <button type="button" aria-pressed={view === "browse" && category === "all"} onClick={() => choose("all")}>{copy.all}</button>
            <button type="button" aria-pressed={view === "saved"} onClick={() => { setCategory("all"); navigate("saved"); }}>
              <Bookmark size={17} aria-hidden="true" />{copy.saved}{savedIds.length > 0 && ` ${savedIds.length}`}
            </button>
            {categories.map((item) => goalTopics.some((topic) => topic.category === item) && (
              <button key={item} type="button" aria-pressed={view === "browse" && category === item} onClick={() => choose(item)}>
                <CategoryArtwork category={item} />{categoryCopy[item][locale]}
              </button>
            ))}
          </div>

          <div className="results-meta" aria-live="polite">
            <span>
              <strong>{visibleTopics.length}</strong> {topicUnit(visibleTopics.length, locale)}{level !== "all" && ` · ${level}`}
            </span>
          </div>

          <AnimatePresence mode="sync" initial={false}>
            {visibleTopics.length ? (
              <m.div
                key="topic-results"
                className="topic-grid"
                variants={contentListVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
              >
                <AnimatePresence initial={false}>
                  {visibleTopics.map((topic, index) => (
                    <TopicCard
                      key={topic.id}
                      topic={topic}
                      locale={locale}
                      selected={topic.id === selected.id}
                      saved={savedIds.includes(topic.id)}
                      onSelect={() => selectTopic(topic)}
                      onSave={() => toggleSaved(topic.id)}
                      savedLabel={copy.savedLabel}
                      saveLabel={copy.save}
                      motionIndex={index}
                      matchingQuestion={findMatchingQuestion(
                        topic,
                        query,
                        locale,
                      )}
                    />
                  ))}
                </AnimatePresence>
              </m.div>
            ) : (
              <EmptyState
                key="empty-results"
                saved={view === "saved" && savedIds.length === 0}
                copy={copy}
                onAction={() => {
                  clearFilters();
                  navigate("explore");
                }}
              />
            )}
          </AnimatePresence>
        </section>

        <aside className="detail-column" aria-label={selected.title[locale]}>
          {!mobileDetailOpen && topicDetail}
        </aside>
        {mobileDetailOpen ? (
          <Modal className="topic-dialog" label={selected.title[locale]} onClose={() => setMobileDetailOpen(false)}>
            {topicDetail}
          </Modal>
        ) : null}
      </main>}

      {/* From a link the question is there at once. It doesn't wait for the animation code. */}
      <AnimatePresence initial={false}>
        {sessionOpen ? (
          <ConversationMode
            topic={selected}
            locale={locale}
            questionLocale={activeTargetLanguage}
            supportLocale={activeSupportLanguage}
            copy={copy}
            onClose={closeSession}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}

function findMatchingQuestion(topic: Topic, query: string, locale: Locale) {
  const normalized = query.trim().toLocaleLowerCase();
  if (normalized.length < 2) return undefined;
  const localeOrder = [
    locale,
    ...(["EN", "PL", "JA"] as Locale[]).filter((item) => item !== locale),
  ];
  for (const questionLocale of localeOrder) {
    const questions = [
      topic.mainPrompt[questionLocale],
      ...topic.followUps[questionLocale],
    ];
    const match = questions.find((question) =>
      question.toLocaleLowerCase().includes(normalized),
    );
    if (match) return match;
  }
  return undefined;
}

function TopicCard({
  topic,
  locale,
  selected,
  saved,
  onSelect,
  onSave,
  saveLabel,
  savedLabel,
  motionIndex,
  matchingQuestion,
}: {
  topic: Topic;
  locale: Locale;
  selected: boolean;
  saved: boolean;
  onSelect: () => void;
  onSave: () => void;
  saveLabel: string;
  savedLabel: string;
  motionIndex: number;
  matchingQuestion?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <m.article
      variants={contentItemVariants(Boolean(reduceMotion), motionIndex)}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={`topic-card ${selected ? "is-selected" : ""}`}
    >
      <button className="topic-card-hitbox" type="button" onClick={onSelect}>
        <TopicArtwork topic={topic} locale={locale} />
        <span className="topic-card-content">
          <strong><JapaneseText text={topic.title[locale]} language={locale} /></strong>
          <span className="topic-description"><JapaneseText text={topic.description[locale]} language={locale} /></span>
          {matchingQuestion ? (
            <span className="matching-question">
              <MessageCircle size={13} aria-hidden="true" />
              {matchingQuestion}
            </span>
          ) : null}
          <span className="topic-card-tags">
            <span className="category-tag">
              {categoryCopy[topic.category][locale]}
            </span>
            <span
              className={`level-tag ${topic.level.startsWith("A") ? "beginner" : ""}`}
            >
              {topic.level}
            </span>
          </span>
        </span>
      </button>
      <button
        className={`save-icon ${saved ? "is-saved" : ""}`}
        type="button"
        onClick={onSave}
        aria-label={saved ? savedLabel : saveLabel}
        aria-pressed={saved}
      >
        <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
      </button>
    </m.article>
  );
}

function TopicDetail({
  topic,
  locale,
  saved,
  onSave,
  onStart,
  onCloseMobile,
  copy,
  questionLocale,
  supportLocale,
  note,
  onNoteChange,
  vocabularyBookmarks,
  onToggleVocabulary,
}: {
  topic: Topic;
  locale: Locale;
  saved: boolean;
  onSave: () => void;
  onStart: () => void;
  onCloseMobile: () => void;
  copy: (typeof uiCopy)[Locale];
  questionLocale: Locale;
  supportLocale: Locale;
  note: string;
  onNoteChange: (note: string) => void;
  vocabularyBookmarks: string[];
  onToggleVocabulary: (key: string) => void;
}) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  async function copyQuestion(question: string, index: number) {
    await navigator.clipboard?.writeText(question);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 1200);
  }

  return (
    <AnimatePresence mode="sync">
      <m.div
        key={topic.id}
        className="detail-panel"
        initial={{
          opacity: 0,
          transform: reduceMotion ? "none" : "translateX(12px)",
        }}
        animate={{
          opacity: 1,
          transform: "none",
          transition: { duration: 0.16, ease: motionEase },
        }}
        exit={{
          opacity: 0,
          transform: "none",
          transition: { duration: 0.1, ease: motionEase },
        }}
      >
        <button
          className="mobile-back"
          type="button"
          onClick={onCloseMobile}
        >
          <ArrowLeft size={18} />
          {copy.browse}
        </button>

        <div className="detail-hero">
          <TopicArtwork topic={topic} locale={locale} large />
          <button
            className={`detail-save-icon ${saved ? "is-saved" : ""}`}
            type="button"
            onClick={onSave}
            aria-label={saved ? copy.savedLabel : copy.save}
            aria-pressed={saved}
          >
            <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="detail-heading">
          <div>
            <div className="detail-meta">
              <span className="category-tag">
                {categoryCopy[topic.category][locale]}
              </span>
              <span
                className={`level-tag ${topic.level.startsWith("A") ? "beginner" : ""}`}
              >
                {topic.level}
              </span>
            </div>
            <h2><JapaneseText text={topic.title[locale]} language={locale} /></h2>
            <p><JapaneseText text={topic.description[locale]} language={locale} /></p>
          </div>
        </div>

        <section className="prompt-block">
          <p className="section-label">
            <MessageCircle size={17} />
            {copy.mainPrompt}
          </p>
          <p className="main-question"><JapaneseText text={topic.mainPrompt[questionLocale]} language={questionLocale} /></p>
        </section>

        <section className="detail-section">
          <p className="section-label">
            <SlidersHorizontal size={17} />
            {copy.followUps}
          </p>
          <ol className="question-list">
            {topic.followUps[questionLocale].map((question, index) => (
              <li key={question}>
                <span className="question-number">{index + 1}</span>
                <span><JapaneseText text={question} language={questionLocale} /></span>
                <button
                  type="button"
                  onClick={() => copyQuestion(question, index)}
                  aria-label={copy.copy}
                >
                  {copiedIndex === index ? (
                    <Check size={16} />
                  ) : (
                    <Clipboard size={16} />
                  )}
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section className="detail-section">
          <p className="section-label vocabulary-heading">
            <BookOpen size={17} />
            {copy.vocabulary}
          </p>
          <div className="vocabulary-grid">
            {vocabularyFor(topic, questionLocale, supportLocale).map((item) => (
              <div className="vocabulary-item" key={`${item.word}-${item.translation}`}>
                <span>
                  <strong><JapaneseText text={item.word} language={questionLocale} /></strong>
                  <small><JapaneseText text={item.part} language={questionLocale} /></small>
                </span>
                <span>{item.translation}</span>
                <button
                  type="button"
                  className={vocabularyBookmarks.includes(`${topic.id}:${questionLocale}:${item.word}`) ? "is-saved" : ""}
                  onClick={() => onToggleVocabulary(`${topic.id}:${questionLocale}:${item.word}`)}
                  aria-label={`${workspaceCopy[locale].saveWord}: ${item.word}`}
                  aria-pressed={vocabularyBookmarks.includes(`${topic.id}:${questionLocale}:${item.word}`)}
                ><Bookmark size={15} /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="detail-section learner-note">
          <p className="section-label">{workspaceCopy[locale].privateNote}</p>
          <textarea aria-label={workspaceCopy[locale].privateNote} value={note} maxLength={2000} placeholder={workspaceCopy[locale].notePlaceholder} onChange={(event) => onNoteChange(event.target.value)} />
          <small>{workspaceCopy[locale].notePrivacy}</small>
        </section>

        {topic.provenance ? <details className="provenance-panel"><summary>Authorship and provenance</summary><p>{topic.provenance.authors.map((author) => author.displayName).join(", ")} · {topic.provenance.license} · {topic.provenance.packId}@{topic.provenance.packVersion}</p><p>{topic.provenance.reviews.length ? `${topic.provenance.reviews.length} factual review assertions` : "No review assertions have been recorded."}</p></details> : null}

        <div className="detail-actions">
          <button className="primary-button" type="button" onClick={onStart}>
            <MessageCircle size={18} fill="currentColor" />
            {copy.start}
            <ArrowRight size={18} />
          </button>
          <button
            className={`secondary-button ${saved ? "is-saved" : ""}`}
            type="button"
            onClick={onSave}
          >
            <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
            {saved ? copy.savedLabel : copy.save}
          </button>
        </div>
      </m.div>
    </AnimatePresence>
  );
}

function EmptyState({
  saved,
  copy,
  onAction,
}: {
  saved: boolean;
  copy: (typeof uiCopy)[Locale];
  onAction: () => void;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <m.div
      className="empty-state"
      initial={{ opacity: 0, transform: reduceMotion ? "none" : "scale(0.99)" }}
      animate={{
        opacity: 1,
        transform: "none",
        transition: { duration: reduceMotion ? 0.1 : 0.16, ease: motionEase },
      }}
      exit={{ opacity: 0, transition: { duration: 0.1, ease: motionEase } }}
    >
      <span>
        {saved ? <Bookmark size={28} /> : <Search size={28} />}
      </span>
      <h2>{saved ? copy.noSaved : copy.noResults}</h2>
      <p>{saved ? copy.noSavedBody : copy.noResultsBody}</p>
      <button className="secondary-button" type="button" onClick={onAction}>
        {saved ? copy.browseAction : copy.clear}
      </button>
    </m.div>
  );
}

function ConversationMode({
  topic,
  locale,
  questionLocale,
  supportLocale,
  copy,
  onClose,
}: {
  topic: Topic;
  locale: Locale;
  questionLocale: Locale;
  supportLocale: Locale;
  copy: (typeof uiCopy)[Locale];
  onClose: () => void;
}) {
  const session = createConversationSession(topic, questionLocale, supportLocale);
  const [questionIndex, setQuestionIndex] = useState(0);
  const sessionView = session.view(questionIndex);
  const reduceMotion = useReducedMotion();

  return (
    <Modal className="session-backdrop" label={topic.title[locale]} onClose={onClose}>
      <m.section
        className="session-panel"
        initial={{
          opacity: 0,
          y: reduceMotion ? 0 : 24,
          scale: reduceMotion ? 1 : 0.98,
        }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{
          opacity: 0,
          y: reduceMotion ? 0 : 16,
          scale: reduceMotion ? 1 : 0.99,
        }}
        transition={reduceMotion ? { duration: 0.12 } : spring}
      >
        <div className="session-topbar">
          <div className="session-status">
            <span className="live-dot" />
            {copy.sessionReady}
          </div>
          <button type="button" onClick={onClose} aria-label={copy.close}>
            <X size={20} />
          </button>
        </div>

        <div className="session-topic">
          <TopicArtwork topic={topic} locale={locale} />
          <div>
            <span>{categoryCopy[topic.category][locale]}</span>
            <h2 id="session-title"><JapaneseText text={topic.title[locale]} language={locale} /></h2>
            <p>{topic.level}</p>
          </div>
        </div>

        <div className="session-progress">
          <div>
            <span>{copy.progress}</span>
            <strong>
              {sessionView.index + 1}/{sessionView.total}
            </strong>
          </div>
          <div className="progress-track">
            <m.span
              style={{ transformOrigin: "left center" }}
              animate={{
                transform: `scaleX(${sessionView.progress})`,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.24,
                ease: motionEaseInOut,
              }}
              role="progressbar"
              aria-label={copy.progress}
              aria-valuemin={1}
              aria-valuemax={sessionView.total}
              aria-valuenow={sessionView.index + 1}
            />
          </div>
        </div>

        <div className="session-question-wrap" aria-live="polite" aria-atomic="true">
          <span>
            {copy.question} {sessionView.index + 1}
          </span>
            <m.p
              key={questionIndex}
              variants={questionVariants(Boolean(reduceMotion))}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <JapaneseText text={sessionView.question.target} language={questionLocale} />
            </m.p>
          <small>{copy.sessionHint}</small>
        </div>
        <AnswerHelp
          key={questionIndex}
          language={questionLocale}
          locale={locale}
          level={topic.level}
          translations={sessionView.question.support ? [[supportLocale, sessionView.question.support]] : []}
        />

        <div className="session-vocab">
          {session.vocabulary.slice(0, 4).map((item) => (
            <span key={item.word}>
              <strong><JapaneseText text={item.word} language={questionLocale} /></strong>
              {item.translation}
            </span>
          ))}
        </div>

        <div className="session-actions">
          <button
            className="secondary-button"
            type="button"
            aria-label={workspaceCopy[locale].previous}
            disabled={sessionView.isFirst}
            onClick={() => {
              setQuestionIndex((index) => session.previous(index));
              soundEffects.play("question-step");
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              if (sessionView.isLast) {
                onClose();
                soundEffects.play("action-success");
              } else {
                setQuestionIndex((index) => session.next(index));
                soundEffects.play("question-step");
              }
            }}
          >
            {sessionView.isLast ? copy.finish : copy.next}
            {sessionView.isLast ? <Check size={18} /> : <ArrowRight size={18} />}
          </button>
        </div>
      </m.section>
    </Modal>
  );
}

export default function ExplorePage() {
  return <MotionFeatures><ExploreExperience /></MotionFeatures>;
}
