ROOM PROTOTYPE - quick guide

OPEN: VS Code -> open this folder -> right-click index.html -> "Open with Live Server" (or double-click index.html).

WHERE TO EDIT
  Wording ............ index.html  (search for the text)
  Folder text lines .. index.html  <span class="ln"> items inside id="folderText"
  Memos .............. index.html  <div class="note"> blocks (copy one to add more)
  Images ............. index.html  data-img="assets/name.png" on any element that has data-img
  Positions .......... inline style left/top % in index.html; cabinet/door: top of css/style.css
  Colors/sizes/fonts . css/style.css  (numbered sections)
  Behaviour .......... js/script.js   (numbered sections, commented)

FIGMA: use a 1000 x 712 frame. left% = x/1000, top% = y/712, width% = w/1000, height% = h/712.
Export each image at 2x with no text baked in, save to assets/.
