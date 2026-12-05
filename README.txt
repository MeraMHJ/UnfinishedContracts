ROOM PROTOTYPE - how to edit
=============================

OPEN IT
  VS Code -> open this folder -> right-click index.html -> "Open with Live Server"
  (or just double-click index.html). The Google font needs internet; otherwise a serif fallback is used.

FILES
  index.html      structure: rooms, popups, and the position of each memo (inline left/top %)
  content.js      ALL text + image paths (edit this most)
  css/style.css   look and layout (top of the file: cabinet and door position values)
  js/script.js    behaviour (room looping, popups, dragging) - rarely needs touching
  assets/         put exported images here

FIGMA -> CODE
  1. Make your frame 1000 x 712 (same shape as the prototype stage). Everything scales from that size, so shapes never stretch.
  2. For any element: left% = x/1000, top% = y/712, width% = w/1000, height% = h/712.
     Cabinet/door: edit the --cab-* and --door-* numbers at the top of css/style.css.
     Memos: edit left/top in index.html (class="note"). Fixed-size pieces (folder 300px, memo 270px) match Figma pixels at 1000 x 712.
  3. Export each room as one PNG at 2x with no text/buttons baked in, drop it in assets/, then set its path in content.js.

WHEN IMAGES ARRIVE
  Set a path in IMAGES (content.js). The grey shape for that item turns off and the image shows instead.
  Clickable areas (drawer, door, memos, files) stay where they are, so only re-position them if you move the art a lot.
