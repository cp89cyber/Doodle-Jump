# Doodle-Jump

A single-file Khan Academy ProcessingJS Doodle Jump clone.

## What This Repo Contains

The whole game lives in [`main.js`](./main.js). It is intentionally kept as a
single sketch so it can still be pasted directly into a Khan Academy
ProcessingJS program.

## Controls

- Left / Right arrows: move
- Up arrow: shoot
- Enter: restart

## Using It In Khan Academy

1. Create a new ProcessingJS program in Khan Academy.
2. Replace the default code with the contents of `main.js`.
3. Run the sketch.

## Cleanup Applied

- Reorganized the sketch into clearer sections.
- Added named constants and enum-like maps for game types and tuple fields.
- Wrapped global state in a small `Game` controller.
- Split large gameplay methods into smaller helpers.
- Fixed array-removal loops that could skip platforms, monsters, or powerups.

## Limitations

- This repo does not include a standalone browser wrapper or build setup.
- Runtime verification still needs to happen inside Khan Academy because the
  sketch intentionally targets that environment directly.
