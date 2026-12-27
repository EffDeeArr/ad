# Arberia Deathmatch

A first-person roguelike on the Quake 3 engine. Every floor is new.

- **Windows:** run `ArberiaDeathmatchInstaller.exe` from the [latest release](https://github.com/EffDeeArr/ad/releases/latest).
- **Mac:** unzip `ArberiaDeathmatch-Mac.zip` and open the app. It isn't signed by Apple; if macOS blocks it, use System Settings > Privacy & Security > Open Anyway.
- **Linux:** unzip `ArberiaDeathmatch-Linux.zip` and run `./arberia.x86_64` (needs SDL2).

The game updates itself. Invites work without opening ports.

## Building

`ioq3` is the engine (CMake), `src` the game's code (`mk.sh`), `helper` finds players and brings updates (Go), `setup` the Windows setup program,
`mac/macbuild.py` the Mac version. `tools/pack.sh` puts a release together. The game's data is in the release's pak files.

Built on [ioquake3](https://ioquake3.org), GPL v2, see `LICENSE`.
