import { lazy, Suspense } from "react";
import {
  LearningWorkspaceProvider,
} from "./workspace/LearningWorkspace";
import { useLearningWorkspace } from "./workspace/context";
import { TopicLibraryProvider } from "./packs/context";
import { useTopicLibrary } from "./packs/libraryContext";
import { AppHeader } from "./ui/AppHeader";
import { ConnectivityStatus } from "./ui/ConnectivityStatus";

const ExploreExperience = lazy(() => import("./features/explore/ExploreExperience"));
const TalkStudio = lazy(() => import("./features/talk/TalkStudio"));
const PairStudio = lazy(() => import("./features/pairs/PairStudio"));
const JoinRoom = lazy(() => import("./features/rooms/JoinRoom"));
const RoomSession = lazy(() => import("./features/rooms/RoomSession"));
const SetupFlow = lazy(() => import("./features/setup/SetupFlow"));
const TeacherStudio = lazy(() => import("./features/teacher/TeacherStudio"));
const ContributorPreview = lazy(() => import("./features/contribute/ContributorPreview"));
const LearnerDataManager = lazy(() => import("./features/data/LearnerDataManager"));

const loading = (
  <main className="route-loading" role="status" aria-label="Loading LinguaFlow">
    <span aria-hidden="true" />
    LinguaFlow
  </main>
);

function WorkspaceRouter() {
  const { ready } = useTopicLibrary();
  const { profile, route, activeRoom } = useLearningWorkspace();

  if (new URLSearchParams(window.location.search).has("contribute")) {
    return <ContributorPreview />;
  }

  if (!profile || route === "setup") {
    return <SetupFlow />;
  }

  function screen() {
    if (route === "talk") return <TalkStudio />;
    if (route === "pairs") return <PairStudio />;
    if (route === "join") return <JoinRoom />;
    // Everything above works without the topic library. The screens below need it.
    if (!ready) return loading;
    if (route === "teacher") return <TeacherStudio />;
    if (route === "data") return <LearnerDataManager />;
    if (route === "teacher-room") {
      return activeRoom ? <RoomSession mode="teacher" /> : <TeacherStudio />;
    }
    if (route === "student-room") {
      return activeRoom ? <RoomSession mode="student" /> : <JoinRoom />;
    }
    return <ExploreExperience />;
  }

  return (
    <div className="app-shell">
      <AppHeader />
      <Suspense fallback={loading}>{screen()}</Suspense>
    </div>
  );
}

export default function App() {
  return (
    <TopicLibraryProvider>
      <LearningWorkspaceProvider>
        <ConnectivityStatus />
        <Suspense
        fallback={loading}
      >
        <WorkspaceRouter />
        </Suspense>
      </LearningWorkspaceProvider>
    </TopicLibraryProvider>
  );
}
