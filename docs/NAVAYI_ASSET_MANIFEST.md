# NAVAYI — Original Sleep Media Asset Manifest

Source folder: Dropbox `/sleep`
Inspection date: 2026-11-30
Status: source files located and enumerated; not yet copied into the Flutter repository.

## Audio
| Source file | Size | Intended use |
|---|---:|---|
| `1000006329.mp3` | 579,476 bytes | Splash / welcome music candidate; confirm rights, listen-test and normalize before production use |

## Grok visual assets
| Source file | Size |
|---|---:|
| `grok_1795880964455.jpg` | 192,777 bytes |
| `grok_1795880898036.jpg` | 208,020 bytes |
| `grok_1795880949723.jpg` | 221,930 bytes |
| `grok_1795880919888.jpg` | 312,622 bytes |
| `grok_1795880942541.jpg` | 282,663 bytes |
| `grok_1795880913348.jpg` | 243,541 bytes |
| `grok_1795880927679.jpg` | 257,780 bytes |
| `grok_1795880935071.jpg` | 215,341 bytes |

## Integration steps
1. Download source files from the user's Dropbox folder using authenticated access.
2. Review image dimensions, aspect ratios, visual consistency and suitability for 390×844 mobile layouts.
3. Confirm music ownership/licensing and inspect audio duration, codec, loudness and fade-in/fade-out.
4. Copy approved files into `assets/images/` and `assets/audio/` using stable descriptive names.
5. Add an asset mapping file and verify all references in Flutter.
6. Test splash playback, image loading, offline availability, memory use and Android packaging.

Do not replace the original source files. Keep originals intact in Dropbox and use optimized copies in the app.
