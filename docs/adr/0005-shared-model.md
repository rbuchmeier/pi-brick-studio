# 0005 · Render the game and inspector from one browser-local model

**Status** Accepted in the prototype.

The player builds the sculpture one digit at a time. The designer needs to inspect that same object at any angle, including directly above. Both pages therefore use one piece catalog, one ordered layout, and one SVG renderer. The game supplies a prefix length to render a partial assembly. The inspector renders the complete assembly and changes the camera angles.

The inspector pairs the adjustable view with a fixed front view. This gives the designer a reference for readability while checking the depth of a letter or its connection to the stand.

The implementation is plain HTML, CSS, and JavaScript served from `dist/`. Opening the local HTML files runs the same renderer used by the static site.
