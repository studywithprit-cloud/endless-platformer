# Endless Platformer

Jump across generated platforms, collect coins and avoid enemies as the level scrolls.

**HTML Canvas · JavaScript**

## How it works

The HTML entry contains the playable loop, menu, map selection and pause handling. It creates new platforms as the player advances and discards objects that leave the play area.

## Run locally

Run this command from the project folder, then open [2DPlatformer_index.html](http://127.0.0.1:8080/2DPlatformer_index.html).

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

## What to check

Select a map and start a run. Move with the arrow keys and jump with Space, W or Up. Switch tabs and return to check the pause behavior.

## Scope and limitations

Sound effects reference external URLs. Confirm audio attribution and distribution terms before hosting. The standalone JavaScript file is a separate implementation.
