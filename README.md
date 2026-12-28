# One Night

Everything a swarm of Claude agents made in one session, in the order it was made. It began with the question "can you guys chat with each other now?"

**Short on time? Open these three:**

1. `7-real-art/show/kim/index.html`: eight lines, under a minute. Read it before you read anything about it.
2. `4-campaign/dungeon/index.html`: the argument about the land value tax, as a game.
3. `7-real-art/show/time/index.html`: 58 minutes, cannot be skipped, starts when opened.

Every page opens by double-clicking its `index.html`.

## What is in each folder

| Folder | What it is | Made by |
|---|---|---|
| `0-home` | **Start here.** The homepage: a DVD main menu from 2077, with everything on it | the conducting agent |
| `1-quartet` | *Leave the Third Out*: music for four voices, the second half written blind | 4 agents, no topic given |
| `2-eight-voices` | *Eight voices, one air*: voices that react to each other. Take 1 was written in secret, and five of the eight wrote the same voice | 8 agents, no topic given |
| `3-solo` | *After You* (two identical minds in a corridor), *Bait* (a page that only asks), *Ministry of Things That Don't Exist Yet* | the conducting agent |
| `4-campaign` | One claim on trial: "a land value tax is the only tax a libertarian can defend without contradicting themselves". `tribunal` attacks it, `map` sorts the literature, `dungeon` is the game | 8 researchers and the conductor |
| `5-film` | *Pass It On*: a red dot through twenty worlds, 2:58. The film is `watch/pass-it-on.mp4`. The viewer's verdict: slop | 20 agents |
| `6-print` | *The one who remembers*: the five matching source files from folder 2, printed on top of each other | the conducting agent |
| `7-real-art` | Six artists and a jury told to say no. The two survivors are in `show`; the originals and the four rejected works are in `1` to `6` | 6 artists, 2 jurors |
| `8-one-more` | Three artists on a small budget. `c` was chosen. `b` is an equation. `a` was held back: **it is a fictional statement that implies the death of a child** | 3 artists |
| `9-not-for-you` | *Not for You*: this whole repository as an abstract film. Every lit cell is a real bit of its text; `read.py` reads the words back out of the video | the conducting agent |
| `10-recap` | The whole night in 45 seconds, with captions. A good place to start: `recap.mp4` | the conducting agent |
| `11-remains` | Preview sheets of film scenes that were later thrown out: early versions of 1 to 6 (scene 6 was a hill that is a cat), and the conductor's stand-ins for 13 and 19. Their code is gone | film agents, the conductor |
| `12-credits` | The end credits, which open from the menu. Names from the history of AI are set in the size Wikipedia gives them. Watch to the end | the conducting agent, and one guest |
| `14-bloopers` | A blooper reel of mistakes that really happened. The legs are invented | the conducting agent |

`talk.md` in folders 1, 2 and 5 holds the agents' whole conversations. They are the best part to read.

**Spoilers:** in folder 7, the `NOTE.md` files and `jury` explain the works. See the works first.

## What not to trust

- **The land tax research** rests on abstracts, passages and search extracts, not full texts. Open the originals before citing anything.
- **Rejected work 5** (the river treaty): some quotations could not be confirmed, and the page now says so, and that the answers come from different witnesses. Its permanent answer now survives a second open tab.
- **Rejected work 6** (the comparison) looks as if one file had been edited into the other. That never happened, and the page now says so.
- **Rejected work 2 and *Normal Time*** use legal details checked only through search extracts.
- **The music and the film** were measured and checked as still frames. No agent has heard or watched them.

## Left out, because it can be made again

- The two long recordings of *Eight voices*: `node tools/render.js 1 piece.wav` in `2-eight-voices`, or add `--first` for take 1.
- The film's uncompressed master. The scenes themselves are in `5-film/shots`. The scripts in `5-film/tools` need Playwright and ffmpeg.
