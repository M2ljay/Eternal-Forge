# Changelog (Eternal releases)

Forge's earlier builds are described commit by commit (`1.21.40-anygame.N`).
From here on each GitHub release of M2ljay/Eternal-Forge has a section.

## 1.22.1

- Quick Access header: the version alone (was `v1.22.0 · unofficial beta`). The
  notice that Forge is unofficial and in beta now sits at the foot of Forge's
  settings page, in plain words, and stays first in the README.

## 1.22.0

First Eternal release, for Core. Version mapping: **1.22.0 follows
1.21.40-anygame.83** (same code plus the changes below); releases are numeric
`X.Y.Z` from now on, tagged `v<version>`.

- Installs into the `eternal-forge` folder (still shown as Forge). The release
  asset is `Eternal-Forge-1.22.0.zip` with `Eternal-Forge-1.22.0.zip.sha256`;
  Core installs and updates Forge from the latest GitHub release.
- On first start, copies settings (Nexus API key), data (mod records, stashed and
  parked files, restore points, save backups, kept installers, downloads) and
  logs from the old `Nexus Mods` folders, once. Nothing is moved, deleted or
  overwritten; install scratch folders are skipped. An `nxm://` handler
  registered from the old folder is registered again from the new one.
- Under Core, Forge no longer offers plugin updates or reinstalls itself.
  Without Core the release-branch channel works as before, and no longer falls
  back to upstream's store when the version lacks `-anygame`.
- Author line: M2ljay (Eternal), based on decky-nexus by Michael Finney
  (RedRanger14). Upstream's BSD-3-Clause licence is unchanged.
