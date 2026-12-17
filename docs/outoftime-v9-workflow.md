# OutOfTime V9.0 candidate
The series starts with a person waking up in a specific role. Stay with that role through one goal, an irreversible choice, and a payoff. The app assembles the production; it does not choose the story or judge whether the read sounds human.

1. Load the episode JSON. Confirm the audience learns who they are and what they must do in the first beats.
2. Reuse a setting across beats. Change camera only when it helps viewers notice the identity, a decision, or its consequence. Crowd reacting and the survival display are opt-in.
3. Listen to one familiar line before generating the whole episode. Per-project and local voices are not shared across preview and production hostnames.
4. Run preflight and inspect the flagged beats. Some checks require explicit continuity data; a clean list is not a substitute for a playback.
5. Set the beginning and payoff for each intended Short. Choose opening, turning point and consequence only if each can stand on its own. Existing Short drafts are not overwritten.
6. Check export in Chrome/Edge. The reference sample is an original short pilot, not a finished upload. Music, final voice quality, and trademark/copyright choices are not automated by the pipeline.

Source schema examples: optional `meta.story.protagonist`, optional `beat.continuity` ({protagonist,expectedSpeaker,props,visibleProps,pointOfViewChange,costumeChange,timeJump,keepShot,noVoice}), and `meta.shortCuts` rows with 1-based inclusive `from`, `to`, `title`, `hook` and `payoff`. See `survival-v86.md` for inventory and timing. Suggested ranges do not automatically rewrite narration.
