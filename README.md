# Scorio EPG

One combined XMLTV guide, filtered to the Scorio TV playlist channels only.
It is rebuilt automatically every 6 hours by GitHub Actions (`build.mjs`)
from the modified guides (teams-usa, teams-ca-au, morocco-epg, alkass-epg),
free-epg.de, and EPGShare01. The finished guide is published to the
`gh-pages` branch.

## Guide link for the player

Replace `<username>` and `<repo>` with yours:

```
https://raw.githubusercontent.com/<username>/<repo>/gh-pages/guide.xml
```

Compressed version (if the player accepts it):

```
https://raw.githubusercontent.com/<username>/<repo>/gh-pages/guide.xml.gz
```

## First run (manual)

1. Open the **Actions** tab of the repository.
2. If GitHub asks, enable workflows.
3. Click **Build EPG** on the left.
4. Click **Run workflow**, then the green **Run workflow** button.
5. Wait for the green check, then use the guide link above in the player.

## Notes

- Scheduled runs only work from the default branch, and GitHub may delay
  them by some minutes (sometimes more). The guide is still fresh enough
  because it covers several days.
- If a source fails during a run, it is skipped and the guide is built
  from the remaining sources.
