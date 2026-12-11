# Commit Rhythm 🥁

Your GitHub contributions, written as drum sheet music.

Every note is a day, every beat is a week, and brighter notes mean more commits. A playhead loops across the bars, so your last few months of work play like a groove.

<img src="docs/example.svg" alt="A real commit rhythm: 16 weeks of contributions as a drum part on a percussion staff" width="720">

_Experimental: no four-limbed drummer could play this. It's what an octopus would play if it drummed your commit heat map._ 🐙

## How it reads

Each day of the week plays one voice, placed where standard drum notation puts it:

| Day | Voice | On the staff |
|-|-|-|
| Monday | Kick | Bottom space |
| Thursday | Floor tom | Second space |
| Tuesday | Snare | Third space |
| Friday | Tom 1 | Top space |
| Saturday | Ride | X on the top line |
| Wednesday | Hi-hat | X above the staff |
| Sunday | Crash | X on a ledger line |

- **Beats:** one per week, four to a bar. Each bar gets its own color.
- **Velocity:** brightness scales with that day's contributions, relative to your busiest day.
- **Rests:** a week with no contributions gets a quarter rest.
- **Details:** open the SVG on its own and hover a note to see its voice and contribution count.

## Add it to your profile

1. In your profile repo (the one named after your username), add `.github/workflows/commit-rhythm.yml`:

   ```yaml
   name: Commit rhythm

   on:
     schedule:
       - cron: "0 6 * * *"
     workflow_dispatch:

   permissions:
     contents: write

   jobs:
     draw:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4

         - uses: Jhm323/heat-map-widget@v1
           with:
             output: assets/commit-rhythm.svg

         - name: Commit the drawing
           run: |
             git config user.name "github-actions[bot]"
             git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
             git add assets/commit-rhythm.svg
             git diff --cached --quiet || (git commit -m "Update commit rhythm" && git push)
   ```

2. Add the image to your profile `README.md`:

   ```markdown
   <img src="assets/commit-rhythm.svg" alt="My GitHub contributions as drum sheet music" width="720">
   ```

3. Run it once from **Actions → Commit rhythm → Run workflow**. After that it redraws every day.

## Options

| Input | Default | What it does |
|-|-|-|
| `username` | The repo owner | Whose contributions to draw |
| `token` | `GITHUB_TOKEN` | Reads the contribution calendar |
| `output` | `commit-rhythm.svg` | Where to write the SVG, relative to the repo root |
| `weeks` | `16` | How many recent weeks to draw, from 4 to 52 |
| `title` | `COMMIT RHYTHM` | Title at the top of the staff, up to 40 characters |

The default `GITHUB_TOKEN` sees public contributions only. To include private ones, pass a personal access token as `token` and turn on "Private contributions" in your GitHub profile settings.

## Run it locally

Needs Node 20 or newer and no dependencies.

```bash
INPUT_USERNAME=your-username INPUT_TOKEN=$(gh auth token) node src/main.mjs
npm test
```

## License

MIT, by [J. Holden Moore](https://github.com/Jhm323).
