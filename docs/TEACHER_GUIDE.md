# Teacher guide

![Teacher Studio with the guided-training session format selected](../artifacts/linguaflow-teacher-studio-guided-v2.png)

Ask and Talk supports self-paced assignments and two live-room formats. Choose
the path before sharing anything so learners know who controls the pace and
whether the room follows a structured sequence.

## Send self-paced practice

1. Open **Class** and choose **Teach**.
2. Select a topic. Open **Room options** to change the languages or level.
3. Review its questions in the practice language.
4. Choose **Copy practice link**.
5. Send the link through your normal classroom channel.

The link contains only the topic ID, language direction, and level. It does not
create a room or identify the learner. Every learner starts at question one and
advances independently. Changing one learner’s question never changes another
learner’s session.

Use this path for homework, asynchronous preparation, station work, or a
learner who needs extra rehearsal time.

## Take a ready lesson for your level

<a href="https://linguaflow.witcherblade3.workers.dev/en/levels/a1/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="../artifacts/readme/lesson-still.webp">
    <source media="(max-width: 600px)" srcset="../artifacts/readme/lesson-tall.webp">
    <img src="../artifacts/readme/lesson.webp" alt="The A1 lesson page on a phone: a plan with minutes, questions and pair activities">
  </picture>
</a>

Open `/en/levels/a1/` and change `a1` to your level, or `en` to `pl` or `ja`. Each page has
a 30-minute plan:

| Minutes | What happens |
|---:|---|
| 5 | Pairs ask each other three questions from the page |
| 10 | One pair activity, then swap roles |
| 10 | One topic, with follow-up questions when the talk slows down |
| 5 | New partners answer the first three questions again |

Don't skip the last step. The second answer is usually longer and smoother, and learners
notice it themselves.

**Mixed group?** Give everyone the same kind of question at their own level. With
“What if…?”, an A2 learner gets “What if you lost your keys today?” while a C1 learner gets
“What if forgetting were a choice?”. Send `/app/?talk=what-if&lang=EN&level=A2` and change
the level for each learner.

## Warm up with an open question

Project **Talk** and pick a kind of question, for example `/app/?talk=rather&lang=EN`. Give
everyone ten seconds to think, have pairs answer, then ask two people what their partner
said. **Help me start** puts three sentence openings on the screen for quieter learners.

## Run pair practice in class

Pair practice needs no room or account. Project one activity for everyone, or let
each pair open it on a shared device.

1. Pick an activity and copy its address. For example,
   `/app/?pair=1&group=work&deck=first-day-at-work&lang=EN` opens the same activity
   for everyone.
2. Model the first turn with one learner, then close the example.
3. Ask the listener to tap **Ask more** in at least two turns.
4. Have pairs swap roles and repeat with different answers.
5. Finish with a report: each person tells the class one thing about their
   partner.

Example: in “Picnic for two” (A1), B says “Let’s bring apples” and A draws
“Why?”. B now has to give a reason, which the original question did not ask for.

The suggested levels are a starting point. Try an activity yourself before you
build a lesson on it.

## Prepare a live room

1. Choose a topic. Topics at your class's level come first.
2. Press **Create teaching room**. It starts as guided training, named after the topic.
3. Share **Copy invite link**. Students who open it only type their name. The short
   code works as a fallback.

Open **Room options** before step 2 to change the name, languages, level or format.

The topic preview updates to the selected target language so the primary prompt
is visible before the room starts.

### Choose a live format

<a href="https://linguaflow.witcherblade3.workers.dev/app/?role=teacher">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="../artifacts/readme/class-still.webp">
    <source media="(max-width: 600px)" srcset="../artifacts/readme/class-tall.webp">
    <img src="../artifacts/readme/class.webp" alt="The teacher opens a room, a student joins with the code, and both screens move to the next question together">
  </picture>
</a>

- **Guided training** is the default for a complete activity. Its eight
  synchronized steps are lobby, warm-up, four practice prompts, reflection,
  and completion. The teacher starts, pauses, resumes, moves backward or
  forward, finishes, and may restart the sequence.
- **Shared question** preserves the original lightweight room. The teacher
  moves through one synchronized question at a time without lobby, pause, or
  completion phases.

Use guided training when a group benefits from visible pacing and a clear
ending. Use shared question for drop-in conversation, tutoring, or when the
teacher wants to improvise timing around one prompt.

## Lead the conversation

- Introduce the topic without pre-teaching every answer.
- Give learners quiet thinking time before the first response.
- In guided training, keep the room in the lobby until everyone can see the
  same topic and language direction, then choose **Start training**.
- Use **Pause session** for thinking time, instructions, or a regroup. Pausing
  keeps the current prompt visible and synchronized.
- Use **Next step** when the current prompt has produced enough exchange. The
  final authored follow-up is the reflection step.
- Reveal the support translation only when meaning is blocking participation.
- Treat the vocabulary cards as optional scaffolding.
- End with a learner-generated follow-up when possible.

## Live room behavior

Rooms synchronize immediately through the included Cloudflare Worker. A status
badge shows whether the live connection is active; periodic refresh remains a
fallback during a temporary reconnect. Students can always leave, even without a
connection. To take out a joke name or a guest, press the cross next to it. If
someone keeps coming back, end the room and share a new code. Rooms expire after
eight hours, and
ending a room deletes its current state. Students need only the invite link or
room code. The teacher’s browser keeps a private control token, so keep that
browser profile available for the session. Do not use Ask and Talk as an
attendance system or enter sensitive student data.

Guided phase, pause state, and progress use the same room snapshot as the
prompt. A reconnecting student therefore returns to the teacher’s current phase
instead of beginning a separate local sequence. Older rooms without session
metadata continue to open as shared-question rooms.

## Adapting difficulty

- For an easier session, allow preparation time and use support translation.
- For a harder session, ask for examples, comparisons, and counterarguments.
- The room level is instructional metadata; it does not rewrite authored copy.
  Choose a topic whose authored level already fits the group.
