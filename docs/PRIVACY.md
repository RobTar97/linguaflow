# Privacy and classroom data

Ask and Talk is designed to collect very little data.

## Stored in the user’s browser

- display name;
- interface, support, and target languages;
- CEFR level and saved topic IDs;
- IDs of pair activities you finished (`linguaflow:pairs-done`);
- the current room reference;
- a teacher authorization token when that browser creates a room.

This information uses browser `localStorage`. Users can remove it through
browser site-data controls, or with **Your data → Delete my data** in the app. That is
worth doing on a shared or school computer.

## Stored by the Cloudflare room service

- room code, room name, and teacher display name;
- selected topic, languages, level, live format, versioned training plan, and
  current synchronized cursor;
- participating students’ display names and generated session IDs.

Rooms automatically expire after eight hours. Ending a room deletes its state
immediately. Ask and Talk does not provide attendance records or permanent
conversation history.

The API derives a short SHA-256 value from the connecting network address to
count requests for one minute. The raw address is not written to
Ask and Talk application storage. Cloudflare still processes ordinary network
metadata as the hosting provider.

## Not collected by this repository

- email addresses or account passwords;
- audio, video, or conversation transcripts;
- precise location, advertising identifiers, or analytics cookies;
- what you listen to: questions are read aloud only by voices installed on the device;
- third-party web fonts or browser-side AI/API requests;
- payment information.

The default build does not configure an AI provider. The proposed optional
contributor authoring flow is separate from learner practice and must never send
profiles, goals, saves, notes, vocabulary, rooms, or participant data. A
self-hosted deployment that enables it must identify the provider, data sent,
retention, and deletion behavior; see [AI_AUTHORING.md](AI_AUTHORING.md).

Deployers are responsible for publishing contact details and any additional
notice required by their jurisdiction or institution. Teachers should use
first names, initials, or classroom nicknames and must not place sensitive
student information in room names.
