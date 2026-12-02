# Notes for Claude

- **After every change to the app, update `GEMINI_BRIEF.md`** in the same commit: the date, section 4 (scene list: picker vs hidden, from `core/validate.mjs`) whenever scenes change, section 3 if the scene contract changes, and add one line to section 5 (changelog, Vietnamese). Then send the file to the user so they can pass it to Gemini.
- New scenes from Gemini should follow the scene pack contract (`GEMINI_BRIEF.md` section 3) and go into `engine/scenes/packs/`, registered in `engine/scenes/packs/index.mjs`. Keep Gemini's drawing code unchanged; only fix real bugs.
- The user writes in Vietnamese; answer in Vietnamese.
