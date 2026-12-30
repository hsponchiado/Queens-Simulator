# Daily "Where on campus?" and earned clothes

## Goal
Give people a reason to come back each day: a short daily hunt, a streak, and clothes that show it off.
It suits current students, incoming students, alumni and visitors.

## The daily hunt
- Every day has three levels, Easy, Medium and Hard, the same for everyone. They change at midnight in Kingston.
- Each level shows a picture taken from the live campus, always in clear afternoon light and the current season. Easy also has a written hint.
- Levels can be played in any order, once each per day. A level starts from the first stop of Main Campus, so everyone sets off from the same place.
- During a level, map travel, tour travel, place names, tour markers and minimap pins are off. The minimap itself, walking and cycling stay on. A button moves between campuses, arriving at that campus's first stop.
- The player presses **I'm here** to guess. There are three guesses. A wrong guess gives the distance and compass direction, or says the place is on the other campus.
- A guess is right within `near` metres of the camera spot or of the thing photographed.
- Time is shown but not scored. Closing the picture never ends a level; giving up does, after a confirmation.
- At the end: the place's name, a short fact, and the result.
- An unfinished level survives a reload, including the guesses already used.

## Result to share
First guess green, second yellow, third orange, not found red, not played white. Copied as text or through the phone's share sheet:

    Queen's Daily #12 🔥 5
    Easy 🟩 Medium 🟨 Hard 🟥
    https://queens-simulator.vercel.app

## Streak
Finishing any one level counts for the day, found or not. One missed day in any seven is forgiven as a snow day.
Changing the device clock backwards must not break or inflate it.

## Earned clothes
Everything available today stays free. New items stay locked in the editor, with how to earn them, until earned. Earned items are never taken away.

| Item | Slot | Earned by |
| --- | --- | --- |
| Queen's toque | hat | first finished level |
| Tricolour scarf | scarf | 3-day streak |
| Gold bike | bike | 7-day streak |
| Gaels jersey | jacket | 10 Hard places found |
| Purple jacket | jacket | both campus tours completed |
| Tricolour jacket | jacket | 30-day streak |

Other players see these items.

## Storage and limits
Everything lives in the existing `queensWalkV1` browser save. Clearing the browser erases it. There is no leaderboard, so there is no protection against cheating.

## Code contract
**Places**: `src/daily/easy.js`, `src/daily/medium.js`, `src/daily/hard.js`, each `export default [...]` of at least 60 entries:

    { name, west: false, eye: [x, h, z], to: [x, h, z], fov: 50, near: 25, hint, fact }

`eye` is the camera and `to` the point it looks at. Heights `h` are metres above the local ground. `hint` is for Easy only.
The entry for a day is `list[(day - 1) % list.length]`.

**Save** (`cfg` in game.js):

    cfg.daily = { day, levels: { easy, medium, hard }, lastDay, streak, best, snowDay, finished, hardFound }
    cfg.earned = ['Queen’s toque', ...]

`best` is the longest streak, `finished` and `hardFound` are lifetime counts, `day` is the day `levels` belongs to.

**Rewards**: `src/rewards.js`

    export const rewards = [{ name, key, value, how, done: cfg => boolean }]
    export function award(cfg)      // records newly earned items in cfg.earned and returns those rewards
    export function locked(cfg, key, value) // the reward still to be earned, or undefined

The hunt calls `award(cfg)` after a level ends. The tours call it when a stop is visited. Missing or damaged save data must not throw.
