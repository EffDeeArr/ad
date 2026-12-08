# Arberia Deathmatch

A procedurally generated first-person shooter that runs as a desktop app (Electron) or in a browser.
Rendered on the graphics card (WebGL 2, with an optional native Vulkan renderer). Campaign floors with bosses, shops, powers, and online/LAN
multiplayer.

## Play

- **Windows:** download `ArberiaDeathmatchInstaller.exe` from the [latest release](https://github.com/EffDeeArr/ad/releases/latest) and run it
  (it can also add the game to Steam). Or download `ArberiaDeathmatch-Desktop-vX.XX.zip`, unpack it and run it, or build it with `BUILD.bat`.
- **Mac:** download `ArberiaDeathmatchInstaller-Mac.zip` from the [latest release](https://github.com/EffDeeArr/ad/releases/latest), unzip it and open
  *Arberia Deathmatch Installer* (it can also add the game to Steam). The app isn't signed yet, so macOS blocks it the first time: go to **System Settings → Privacy & Security** and click **Open Anyway** (on older macOS, right-click it and choose **Open**).
- **Linux:** `./BUILD.sh` makes a folder build in `dist/linux-unpacked` that updates itself from GitHub; start it with `./PLAY-LINUX.sh`. (`./BUILD.sh appimage` makes a single AppImage, which cannot self-update.)

## Updating

Run `Updater.exe` from the [latest release](https://github.com/EffDeeArr/ad/releases/latest) next to the game (or give it
the game folder as an argument). It downloads the newest game files from this repository's latest release, checks
them, backs up the files it replaces, and installs them. It works from any earlier version.

## Building from source

```
npm install
npm start          # run it
npm run dist       # Windows portable build (see BUILD.bat / BUILD.sh)
```

## License and credits

The game's own code and art are MIT licensed, see [LICENSE](LICENSE). Third-party components, fonts and sound samples
(including CC BY-SA 3.0 orchestral samples) and trademark notes are in [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).
