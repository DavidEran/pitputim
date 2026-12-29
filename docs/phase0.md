# Phase 0: iPad check results

**Status: closed, with a go.** A word recorded on the iPad is heard loud and clear. Its ending was slightly cut, and that was fixed in Phase 1.

- Plan: [2026-12-21-phase0-ipad-check.md](superpowers/plans/2026-12-21-phase0-ipad-check.md).
- Spec: [SPEC.md](SPEC.md), §16 lists what the app does if a check fails.

## Round 1

2026-12-21, build `c1d41e3`, opened from the home screen. iPad with a 1024×1366 point screen, Safari 27.0.1. The exact model and iPadOS version are still to be filled in.

| Check | Result | What the report showed |
|---|---|---|
| a. Hebrew TTS | Works, with a problem | One Hebrew voice, Carmit (local). Pointed text sounds better than unpointed, which sounds robotic or wrong. Some words were not heard. |
| b. Record and play back | Marked failed, reason unknown | The recording (AAC in mp4, 2.3 s) was decoded and played to the end with no error. Whether the recording or the output was silent is not known. |
| c. Camera and photo library | Passed | A 1200×1600 JPEG was scaled to 768×1024 and stood upright. |
| d. Data survives closing and restarting | No result | The app was not closed or restarted between the steps. The wording of the first button was unclear. |
| e. Persistent storage | Not tested | Not persistent by default. Quota about 39 GB. |
| f. Share a large file | Not tested | |
| g. Restore from a file | Not tested | |
| h. Print | Not tested | |
| i. Sound after returning from the background | Not tested | |
| j. Home-screen detection, separate storage | Passed | Standalone detected. The app does not see launches made in Safari. |

## Changed after round 1

- **Speech (a), `e907438`.** The code canceled speech before every word. On iOS, `speak()` right after `cancel()` can drop the new word or give it the old word's events. Now it cancels only when something is playing, and then waits 400 ms. This is the likely cause, not a proven one: round 2 decides. If words still drop, first try a longer wait (`INTERRUPT_GAP_MS` in `src/audio/speech.ts`).
- **Check a** numbers every attempt and can play all the words in a row.
- **Check b** reports the recording's peak level and has a second play button that uses a regular audio player. A normal peak with silent playback points at the output. A `silent` peak points at the recording.
- **Check d** explains that the app writes the test data itself.
- **Update button, `f602fe2`.** On a first launch it did nothing, because no service worker controlled the page and the reload never came. It now always reloads. Verified in desktop Edge, not yet on an iPad.

## Round 2

2026-12-23, build `f602fe2`, opened from the home screen. iPad Pro 12.9-inch (6th generation), 27.0.1.

| Check | Result | What the report showed |
|---|---|---|
| a. Hebrew TTS | Passed | On this build, 21 attempts: 17 ended normally and 4 were interrupted by the next tap, as intended. None failed. The "play all" sequence played 9 of 9. The `canceled` errors in the report are left over from round 1. |
| b. Record and play back | Half works | The recording is good: loud (peak 0.0 dB), and audible in the regular player. The same clip through the audio context was silent, although the context decoded it and played it to the end. |
| d. Data survives closing and restarting | Closing: works. Restarting: not tested | Data written on 2026-12-21 was intact on 2026-12-23, both as a Blob and as an ArrayBuffer. |
| e–i | Not tested | |

c and j passed in round 1.

Also seen: after a word ends, a quick tap on the next one sometimes still waited the 400 ms gap, as if speech were still playing. Games that chain phrases should allow for it.

## Changed after round 2

- **Recording (b).** The recorder now drops the audio context when it releases the microphone, and the next tap makes a fresh one. The likely cause is that the old context stays tied to the audio route used while recording. This is not proven: no tone was tested before and after a recording. Check i, run once before recording and once after, tells the cases apart. If a fresh context is still silent, play recordings through the regular player, which works, but first check that it can start without a tap.
- **Check b** reports the context's state, sample rate and session type.

## Round 3

2026-12-23, build `0b19d5c`, same iPad.

- **a.** 13 more attempts, none failed. The voice works technically, but the family found it too poor to use. **Decision: no text-to-speech.** The app's only voice is the parents' recordings (spec v5).
- **b.** A new recording was good (peak 0.0 dB), and both engines played it to the end. Whether the fresh-context fix made it audible is not known: the verdict and the note may be left over from round 2.
- **d.** The data from 2026-12-21 was still intact. The restart step is not tested yet.
- **e–i.** Not tested.

## Changed after round 3

- **Text-to-speech is gone** from the code and from the checks. The other checks keep their letters.
- **Check b** plays four sounds after a single tap: the recording and a tone through the audio context (1, 2), then the same two through one shared audio element (3, 4). The last two start more than 6 seconds after the tap, because games have to play words without a tap of their own. The tester marks what they heard, and that sets the verdict.

| Heard | Means |
|---|---|
| 1–4 | Everything works. Keep the context for sounds and recordings. |
| 3 and 4 only | The context is silent. Play everything through the element. |
| 2, 3 and 4 | Only recordings fail in the context. Play recordings through the element. |
| 1 and 2 only | The element needs a tap each time. Use the context. |
| None | Blocker for recorded words: investigate before Phase 1. |

- **Check i** plays a low tone through the context and a high one through the element.

## Round 4

2026-12-29, reported in words, without the text report. The build was probably `356c640`, which was live at the time.

- **b.** The recording is heard, but very quietly. Which of the four sounds were heard was not reported.
- The list of checks was too long. **Decision: keep only what is necessary.**

## Changed after round 4

- **Loudness.** Recordings peaked at 0.0 dB in rounds 2 and 3 and were still quiet, so raising them to their peak can't help. The likely cause is a short loud click, such as the tap on the screen, next to quiet speech. This is not proven. Every recording is now trimmed, its speech is brought to a fixed level, and a limiter holds the peaks. Echo cancellation and noise suppression are off.
- **Playback.** Everything plays through the shared audio element, which was heard in round 2. The audio context is only a fallback.
- **One check.** Record a word and hear it twice: after a tap, and again more than 6 seconds later without one. The report shows the level before the boost and the boost itself. A normal boost with a quiet result points at the output, and `speech none` points at the microphone.
- **Dropped checks.** c and j passed. d held over two days of closing the app; restarting the iPad was not tested on its own. e, f, g, h and i were never run: they are tested with the features that need them (spec §16). Their code is in the git history, up to `356c640`.
- **Cleanup.** The first start of the new version deletes the old results, the old captured errors and the 4 MB of generated test data from the iPad.

## Round 5

2026-12-29, reported in words, on the build after round 4.

- **b.** The recording sounds good, but the end of the word is slightly cut. **Phase 0 is closed with a go.**

## Changed after round 5

- **The cut ending.** The cause was not proven, so all three likely ones were handled: recording goes on for 0.3 s after the button is let go, a short burst right after the word is kept as its last consonant, and more quiet is left after the word. It waits for a listen on the iPad in Phase 1.
- **The check screen is gone.** Recording a word in the app is the check. The error report is in Settings.
- **Left for the Phase 1 test on the iPad:** e (persistent storage), f (sharing a file), g (restore) and i (sound after coming back to the app). h (print) waits for the report in Phase 2.

## Decisions made while building

Some of these belong to checks that are gone now. These went beyond the plan or settled something it left open. Each one says what it costs if it turns out wrong.

- Work happens on `main`, which is also what deploys. Cost: commits move to a branch later.
- The final code review was done by the author of the code, not by a fresh reviewer. Cost: a weaker review.
- Icons are built by `npm run icons` with a full-bleed background. Cost: one extra dev dependency.
- The status bar color is the cream background, not the theme green. Cost: cosmetic.
- A long press is canceled when the finger moves more than 12 px. Cost: a shaky finger has to try again.
- "איפוס תוצאות" also clears captured errors. Cost: older errors disappear from the report.
- While recording, the audio session switches to `play-and-record`, and back afterwards. Cost: a bad switch would show up in checks b and i.
- Letting go before the microphone is ready discards the clip and shows a hint. Cost: the first press after the permission prompt records nothing.
- Deleting the test data empties the test database but keeps it. Cost: an empty database stays on the device.
- Printing hides everything else with `:has()`, which needs iPadOS 15.4. Cost: an older iPad prints the whole page.
- The real microphone, share sheet, download and print dialog were replaced by stand-ins on the computer. Cost: only the iPad run tests them.
- The update button reloads by itself, after at most 3 seconds. Cost: a slow update can load the old version once more and show the banner again.
- `npm audit` reports 4 moderate advisories in build-only packages. Left as they are, because nothing from them ships.
- Hold controls have no keyboard path, and pinch zoom is off, as the spec asks.

## Known small issues, not fixed

- With Safari's "Block All Cookies" on, the app shows its error screen, because `sessionStorage` is not guarded.
- `PortraitOverlay` keeps `role="alert"` while hidden.
- `audio.unlock` waits for the audio context to resume with no time limit. Playback does not wait for it.
