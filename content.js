/* ==========================================================
   content.js  -  the file you will edit most.

   TEXT:   change the words inside the quotes.  "\n" = new line.
   IMAGES: save files in the /assets folder and type the path,
           e.g.  door: "assets/door.png"
           Leave "" to keep the grey placeholder shape.
   ========================================================== */
const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. ";

const CONTENT = {
  disclaimer: {
    title: "DISCLAIMERS\nOptimized for desktop devices",
    body: "This experience is optimized for Desktop use, experience may vary on mobile devices. \n This site is a prototype and uses placeholder content.",
    button: "AGREE"
  },
  tutorial: {
    rooms: "Navigate the rooms by clicking the arrows left and right.",
    button: "click to continue",
    drag: "NAVIGATE BY DRAGGING"
  },
  // one entry per memoa on the corkboard, in the order they appear in index.html
  // body: [] shows lorem ipsum. Or write paragraphs: body: ["First paragraph", "Second"]
  notes: [
    { title: "Unfinished Contracts",      body: ["Unfinished Contracts is an IP project set in modern Indonesia centering around Clara Wibisono, a private investor too curious to let discrepancies in the dealings she finds alone. This penchant for curiosity leads her to explore the hidden world beneath all the incidents around her– that seem to be connected to something more-than-real"] },
    { title: "Mysterious Shutdown...", body: [] },
    { title: "A Mysterious Consultant",          body: ["There’s a name that appears quite often in these incidents. ‘M’... sometimes ‘M. Consulting’. Never a full name, just the initial, if that’s even tied to a name. Could be a throwaway, who knows? Either way, they always seem to be involved in these cases somehow."] }
  ],
  cabinetLabel: "clickable \u201cfile cabinet\u201d",
  doorLabel: "OFFICE",
  doorConfirm: "Confirm?\nYou will leave this page and go to the game page.",
  doorSign: "SIGN HERE",
  gameUrl: "#"            // put the real game link here
};

/* Image paths. Sizes are for 2x export of a 1000 x 712 Figma frame. */
const IMAGES = {
  room1: "",          // folder room background        2000 x 1424
  room2: "",          // corkboard (the large pannable board) 3400 x 2420
  room3: "",          // file cabinet room background  2000 x 1424
  room4: "",          // door room background          2000 x 1424
  folder: "",         // the folder on the first page
  memo: "",           // each small memo on the corkboard
  memoLarge: "",      // the enlarged memo popup
  cabinet: "",        // the cabinet in room 3 (drawer click area stays invisible on top)
  door: "",           // the door in room 4
  cabinetView: "",    // background after opening the cabinet
  cabinetShelf: "",   // the cabinet inside that view
  file: "",           // each file folder in that view
  documentView: "",   // background of the opened document page
  document: "",       // the grey panel holding the papers
  documentCard: ""    // each paper on that panel
};
