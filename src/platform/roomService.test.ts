import { afterEach, describe, expect, it, vi } from "vitest";
import { topicCatalog } from "../catalog/topicCatalog";
import { buildLearningRoom } from "../domain/room";
import type { KeyValueStorage } from "./storage";
import {
  createLocalRoomAdapter,
  createRoomClient,
  createWorkerRoomAdapter,
  RoomServiceError,
  type RoomAdapter,
} from "./roomService";

function memoryStorage(): KeyValueStorage {
  const values = new Map<string, unknown>();
  return {
    get: (key, fallback) => values.has(key) ? values.get(key) as typeof fallback : fallback,
    set: (key, value) => { values.set(key, value); },
    remove: (key) => { values.delete(key); },
  };
}

function room(mode: "shared-question" | "guided-training" = "shared-question") {
  return buildLearningRoom({
    code: "ABC-123",
    name: "Practice",
    topic: topicCatalog.all()[0],
    teacherName: "Ada",
    targetLanguage: "EN",
    supportLanguage: "PL",
    level: "B1",
    sessionMode: mode,
    createdAt: "2026-08-23T00:00:00.000Z",
  });
}

const teacherToken = "t".repeat(32);
const participantToken = "p".repeat(32);

describe("local Room adapter", () => {
  it("runs an authorized Room lifecycle", async () => {
    const adapter = createLocalRoomAdapter(memoryStorage(), () => Date.parse("2026-08-23T01:00:00.000Z"));
    await adapter.create(room(), teacherToken);
    await adapter.join("ABC-123", { id: "12345678-1234-1234-1234-123456789abc", name: " Student ", status: "ready" }, participantToken);
    expect((await adapter.get("ABC-123")).participants[0].name).toBe("Student");
    await adapter.setQuestion("ABC-123", 2, teacherToken);
    expect((await adapter.get("ABC-123")).questionIndex).toBe(2);
    await adapter.leave("ABC-123", "12345678-1234-1234-1234-123456789abc", participantToken);
    expect((await adapter.get("ABC-123")).participants).toEqual([]);
    await adapter.join("ABC-123", { id: "12345678-1234-1234-1234-123456789abd", name: "Guest", status: "ready" }, participantToken);
    await expect(adapter.leave("ABC-123", "12345678-1234-1234-1234-123456789abd", "wrong".repeat(7))).rejects.toMatchObject({ status: 403 });
    await adapter.leave("ABC-123", "12345678-1234-1234-1234-123456789abd", teacherToken);
    expect((await adapter.get("ABC-123")).participants).toEqual([]);
    await adapter.end("ABC-123", teacherToken);
    await expect(adapter.get("ABC-123")).rejects.toMatchObject({ status: 404 });
  });

  it("matches guided cursor and authorization rules", async () => {
    const adapter = createLocalRoomAdapter(memoryStorage(), () => Date.parse("2026-08-23T01:00:00.000Z"));
    await adapter.create(room("guided-training"), teacherToken);
    await expect(adapter.setQuestion("ABC-123", 1, teacherToken)).rejects.toBeInstanceOf(RoomServiceError);
    await expect(adapter.setQuestion("ABC-123", 3, "wrong".repeat(7))).rejects.toMatchObject({ status: 403 });
  });

  it("expires Rooms after eight hours", async () => {
    let now = Date.parse("2026-08-23T01:00:00.000Z");
    const adapter = createLocalRoomAdapter(memoryStorage(), () => now);
    await adapter.create(room(), teacherToken);
    now += ROOM_LIFETIME_MS_FOR_TEST;
    await expect(adapter.get("ABC-123")).rejects.toMatchObject({ status: 404 });
  });
});

const ROOM_LIFETIME_MS_FOR_TEST = 8 * 60 * 60 * 1000;

describe("Room client", () => {
  function failing(status: number) {
    const fail = async () => { throw new RoomServiceError("No.", status); };
    return { ...createLocalRoomAdapter(memoryStorage()), leave: fail, end: fail } as RoomAdapter;
  }

  it("lets a student leave whatever the connection or the room is doing", async () => {
    const storage = memoryStorage();
    const offline = createRoomClient(failing(0), storage);
    const before = offline.participantId("ABC-123");
    await offline.leave("ABC-123");
    expect(offline.participantId("ABC-123")).toBe(before);
    const expired = createRoomClient(failing(404), storage);
    await expired.leave("ABC-123");
    expect(expired.participantId("ABC-123")).not.toBe(before);
  });

  it("counts an expired room as ended, but not one it could not reach", async () => {
    const storage = memoryStorage();
    storage.set("linguaflow-teacher-token-ABC-123", teacherToken);
    await expect(createRoomClient(failing(503), storage).end("ABC-123")).rejects.toMatchObject({ status: 503 });
    const expired = createRoomClient(failing(404), storage);
    await expired.end("ABC-123");
    expect(expired.canControl("ABC-123")).toBe(false);
  });
});

describe("live connection", () => {
  class FakeSocket extends EventTarget {
    static OPEN = 1;
    static all: FakeSocket[] = [];
    readyState = 0;
    sent: string[] = [];
    constructor() { super(); FakeSocket.all.push(this); }
    send(data: string) { this.sent.push(data); }
    close() { this.readyState = 3; }
    open() { this.readyState = 1; this.dispatchEvent(new Event("open")); }
    say(data: unknown) {
      this.dispatchEvent(Object.assign(new Event("message"), { data: typeof data === "string" ? data : JSON.stringify(data) }));
    }
  }

  function start() {
    vi.useFakeTimers();
    FakeSocket.all = [];
    const page = Object.assign(new EventTarget(), { visibilityState: "visible" });
    const requests = vi.fn(async () => Response.json({ room: room() }));
    vi.stubGlobal("WebSocket", FakeSocket);
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", {
      location: new URL("https://example.test/app/"),
      setTimeout, clearTimeout, setInterval, clearInterval,
    });
    vi.stubGlobal("fetch", requests);
    const rooms: number[] = [];
    const states: string[] = [];
    const stop = createRoomClient(createWorkerRoomAdapter(), memoryStorage())
      .subscribe("ABC-123", (next) => rooms.push(next.questionIndex), (state) => states.push(state));
    return { page, requests, rooms, states, stop };
  }

  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("does not ask again while live, and does when the connection is gone", async () => {
    const { requests, stop } = start();
    FakeSocket.all[0].open();
    for (let i = 0; i < 4; i += 1) {
      await vi.advanceTimersByTimeAsync(20_000);
      FakeSocket.all[0].say("pong");
    }
    expect(requests).not.toHaveBeenCalled();
    expect(FakeSocket.all).toHaveLength(1);
    FakeSocket.all[0].dispatchEvent(new Event("close"));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(requests).toHaveBeenCalled();
    expect(FakeSocket.all.length).toBeGreaterThan(1);
    stop();
    const asked = requests.mock.calls.length;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(requests).toHaveBeenCalledTimes(asked);
  });

  it("replaces a connection that stopped answering", async () => {
    const { states, stop } = start();
    FakeSocket.all[0].open();
    await vi.advanceTimersByTimeAsync(25_000);
    expect(FakeSocket.all[0].sent).toEqual(["ping"]);
    await vi.advanceTimersByTimeAsync(27_000);
    expect(FakeSocket.all).toHaveLength(2);
    FakeSocket.all[1].open();
    expect(states.at(-1)).toBe("live");
    stop();
  });

  it("checks the connection, not the server, when someone returns to the tab", async () => {
    const { page, requests, states, stop } = start();
    FakeSocket.all[0].open();
    page.dispatchEvent(new Event("visibilitychange"));
    expect(FakeSocket.all[0].sent).toEqual(["ping"]);
    FakeSocket.all[0].say("pong");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(states.at(-1)).toBe("live");
    page.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(4_000);
    expect(states.at(-1)).toBe("reconnecting");
    expect(requests).not.toHaveBeenCalled();
    stop();
  });

  it("drops an older answer that arrives after a live update", async () => {
    const { page, requests, rooms, stop } = start();
    page.dispatchEvent(new Event("visibilitychange"));
    expect(requests).toHaveBeenCalledTimes(1);
    FakeSocket.all[0].open();
    FakeSocket.all[0].say({ type: "room", room: { ...room(), questionIndex: 3 } });
    await vi.advanceTimersByTimeAsync(100);
    expect(rooms).toEqual([3]);
    stop();
  });
});
