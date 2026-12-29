# Thira Hub

One page to find every game, tool, song, picture and article made by Thira. Search works in Thai and English.

- Today's picks change every day and are the same for everyone.
- Each section can be filtered, and a filter has its own link, such as `#listen/thai` or `#play/puzzle`.
- A button picks something at random from what the filter shows. For music it shuffles.
- Songs play on the page, with the live [thira-music](https://github.com/thiraphat-ps-dev/thira-music) engine.
- A search typed in the wrong keyboard layout (`gd,` for `เกม`) still finds things.
- "Opened recently" is kept in the browser only.

## Preview

```
node serve.mjs
```

Then open http://localhost:4180. Pictures and songs come from the live sites, so it needs the internet.

## Update the list

```
node build.mjs
```

It reads the live repos, the public GitHub repo list and the Medium feed, then writes `hub.json`. It prints a `CHECK` list when something is missing, such as Thai words for a new game.

A GitHub Action does this every day and publishes the result. It stops without publishing if a section shrinks by more than a fifth.

| File | What it holds |
|---|---|
| `GROUPS` in `hub.js` | The filters, and which tags, moods or series belong to each |
| `data/words.json` | Thai descriptions and search words |
| `data/extra.json` | Things that are not in any of the other hubs |
| `data/articles.json` | Every article; the Medium feed only keeps the last ten |

`og.jpg`, the picture shown when the link is shared, is a 1200x630 screenshot of the front page.

The letters at the top are drawn by `crew.js`; `cast.js` and `rubber.js` are plain copies from [thira-learning](https://github.com/thiraphat-ps-dev/thira-learning).
