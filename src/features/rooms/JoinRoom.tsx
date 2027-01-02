import { ArrowRight, Hash, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { workspaceCopy } from "../../i18n/workspaceCopy";
import { readShareIntent, ROOM_CODE_PATTERN } from "../../platform/shareLinks";
import { soundEffects } from "../../platform/soundEffects";
import { ClassSwitch } from "../../ui/ClassSwitch";
import { useLearningWorkspace } from "../../workspace/context";

export default function JoinRoom() {
  const { profile, joinRoom } = useLearningWorkspace();
  const copy = workspaceCopy[profile!.goal.interfaceLocale];
  const invite = readShareIntent();
  const [name, setName] = useState(profile?.name ?? "");
  const [code, setCode] = useState(
    invite?.kind === "join" ? invite.code : "",
  );
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  function formatCode(value: string) {
    const compact = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
    return compact.length > 3
      ? `${compact.slice(0, 3)}-${compact.slice(3)}`
      : compact;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !ROOM_CODE_PATTERN.test(code)) return;
    setJoining(true);
    const result = await joinRoom(code, name);
    setError(
      result.error
        ? result.status === 404
          ? copy.roomNotFound
          : result.status === 409
            ? copy.roomFull
            : result.status === 429
              ? copy.tooManyTries
              : copy.roomServiceError
        : "",
    );
    if (!result.error) soundEffects.play("action-success");
    setJoining(false);
  }

  return (
    <div className="workspace-page">
      <ClassSwitch side="student" />
      <main className="join-room-page">
        <section className="join-room-card">
          <img className="join-room-mint" src="/images/sections/mint-cheer.webp" width="360" height="365" alt="" />
          <h1>{copy.joinTitle}</h1>
          <p>{copy.joinIntro}</p>
          <form onSubmit={submit}>
            <label>
              <span>{copy.studentName}</span>
              <input autoComplete="given-name" maxLength={50} value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>
              <span>{copy.enterCode}</span>
              <div className="room-code-input">
                <Hash size={19} />
                <input
                  value={code}
                  onChange={(event) => {
                    setCode(formatCode(event.target.value));
                    setError("");
                  }}
                  placeholder="ABC-1234"
                  autoComplete="off"
                  maxLength={8}
                  autoCapitalize="characters"
                />
              </div>
            </label>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button
              className="primary-button"
              type="submit"
              disabled={joining || !name.trim() || !ROOM_CODE_PATTERN.test(code)}
            >
              {joining ? <LoaderCircle className="spin-icon" size={18} /> : null}
              {joining ? copy.joiningRoom : copy.joinRoom}
              {!joining ? <ArrowRight size={18} /> : null}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
