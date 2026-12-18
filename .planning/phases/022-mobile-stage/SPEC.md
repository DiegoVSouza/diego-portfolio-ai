# Specification

Rework the phone layout of the home 3D city. Owner, 2026-12-18, after the phase 021 publish: "ta com os cards na frente do 3d no mobile, ta estranho, tem que pensar em algo diferente". Owner's choice among four options: "Palco + painel" (stage and panel).

## Current behavior (phase 021)

- Below 1200 px the canvas fills the viewport behind the page; the cards stay in the flow at full width, opaque, so most of the time a card covers the city.
- From the second stop a 62svh gap opens a window onto the city; in portrait the camera often frames a building wall rather than the sign.

## Goal

On a narrow screen the city is a stage over the top of the screen and the cards scroll in a panel under it: text never sits on the scene and the scene is never behind a card.

## Acceptance

1. Below 1200 px with the scene running (`html[data-stage="3d"]`), the canvas is a fixed stage of `--stage-h` (46svh) at the top, above the content and under the header and the HUD, with a red edge. Content starts under it.
2. The scene renders at the stage's size (aspect from the canvas, not the viewport), so the sign at a stop is framed on the stage.
3. A stop's station is the scroll position at which its section's top meets the stage's edge; the menus, arrows and hash links that scroll to a station land there unchanged.
4. The camera rests on a stop while its card scrolls through the panel and flies to the next only after the card has passed (at least a quarter of the gap is left for the flight).
5. The motion switch sits on the stage's bottom corner, never over card text.
6. Wide screens (>= 1200 px) are unchanged: cards hang on the signs.
7. e2e: at every station the card's top is at or below the stage's edge; the stage is between 200 px and 60% of an 800 px screen; full gate passes.
