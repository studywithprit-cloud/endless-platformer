# Endless Platformer

Choose a map, collect coins and avoid enemies. The HTML page loads one game script. The earlier standalone prototype is preserved in Git history. Short jump and pickup effects are generated locally with Web Audio.

## Run locally

Serve this folder with python -m http.server 8080 --bind 127.0.0.1 and open [the game](http://127.0.0.1:8080/2DPlatformer_index.html).

Move with the arrow keys or A and D. Jump with Space, W or Up. On a touchscreen hold a direction and tap Jump. Escape pauses and resumes a run. Leaving the window pauses play and releases held directions.

## Verify

Start a map, move right and release. Pause and resume twice. Check that returning to the menu hides movement controls. No remote audio files are required.

## Preview notes

Disable jump and pickup sounds in Settings for silent play. Your preference stays in this browser when storage is available. No system volume changes are needed.
