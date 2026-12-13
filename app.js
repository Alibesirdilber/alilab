const demoFiles = {
  "smart-file-organizer.py": {name:"smart-file-organizer.py",type:"text/x-python",body:'# Sort files in a folder by extension\nfrom pathlib import Path\nimport shutil\n\nfolder = Path(".")\nfor file in folder.iterdir():\n    if file.is_file() and file.suffix:\n        target = folder / file.suffix[1:].lower()\n        target.mkdir(exist_ok=True)\n        shutil.move(str(file), str(target / file.name))\n'},
  "led-blink-starter.ino": {name:"led-blink-starter.ino",type:"text/plain",body:'// Basic Arduino LED blink\nconst int ledPin = LED_BUILTIN;\n\nvoid setup() {\n  pinMode(ledPin, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(ledPin, HIGH);\n  delay(1000);\n  digitalWrite(ledPin, LOW);\n  delay(1000);\n}\n'},
  "terminal-calculator.c": {name:"terminal-calculator.c",type:"text/plain",body:'#include <stdio.h>\n\nint main(void) {\n    double a, b;\n    char op;\n    printf("Enter: number operator number: ");\n    if (scanf("%lf %c %lf", &a, &op, &b) != 3) return 1;\n    switch (op) {\n      case \'+\': printf("%.2f\\n", a + b); break;\n      case \'-\': printf("%.2f\\n", a - b); break;\n      case \'*\': printf("%.2f\\n", a * b); break;\n      case \'/\': if (b != 0) printf("%.2f\\n", a / b); else puts("Cannot divide by zero."); break;\n      default: puts("Unknown operator.");\n    }\n    return 0;\n}\n'},
  "csv-data-cleaner.py": {name:"csv-data-cleaner.py",type:"text/x-python",body:'import csv\nfrom pathlib import Path\n\nsource = Path("input.csv")\noutput = Path("cleaned.csv")\nseen = set()\nwith source.open(newline="", encoding="utf-8") as src, output.open("w", newline="", encoding="utf-8") as dst:\n    reader = csv.reader(src)\n    writer = csv.writer(dst)\n    for row in reader:\n        if not row or not any(cell.strip() for cell in row):\n            continue\n        key = tuple(cell.strip() for cell in row)\n        if key not in seen:\n            seen.add(key)\n            writer.writerow(key)\n'}
};
const grid = document.getElementById("codeGrid");
const cards = [...document.querySelectorAll(".code-card")];
const filters = [...document.querySelectorAll(".filter-chip")];
const search = document.getElementById("searchInput");
const empty = document.getElementById("emptyState");
let activeFilter = "All";
function renderCards() {
  const term = (search?.value || "").trim().toLowerCase();
  let shown = 0;
  cards.forEach(card => {
    const languageMatch = activeFilter === "All" || card.dataset.language === activeFilter;
    const textMatch = !term || (card.dataset.search + " " + card.innerText).toLowerCase().includes(term);
    card.hidden = !(languageMatch && textMatch);
    if (!card.hidden) shown++;
  });
  empty.hidden = shown !== 0;
}
filters.forEach(button => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  filters.forEach(item => item.classList.toggle("selected", item === button));
  renderCards();
}));
document.getElementById("searchForm")?.addEventListener("submit", event => { event.preventDefault(); renderCards(); document.getElementById("library").scrollIntoView({behavior:"smooth"}); });
search?.addEventListener("input", renderCards);
function showInfo(title, message) {
  const dialog = document.getElementById("infoDialog");
  document.getElementById("dialogTitle").textContent = title;
  document.getElementById("dialogText").textContent = message;
  if (dialog.showModal) dialog.showModal(); else alert(title + "\n" + message);
}
document.querySelectorAll("[data-download]").forEach(button => button.addEventListener("click", () => {
  const file = demoFiles[button.dataset.download];
  if (!file) { showInfo("Project preview", "This ZIP project is a sample listing. Real project downloads will be connected when the code library backend is added."); return; }
  const blob = new Blob([file.body], {type:file.type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = file.name; document.body.appendChild(link); link.click(); link.remove();
  URL.revokeObjectURL(url);
}));
document.getElementById("shareButton")?.addEventListener("click", () => showInfo("Creator uploads are next", "The upload flow will support individual source files and ZIP projects. Account sign-in, secure file storage, and database setup are required before public submissions can go live."));
document.getElementById("accountButton")?.addEventListener("click", () => showInfo("Accounts are coming next", "The next backend stage will add secure sign-in and developer profiles. You can still explore the free sample library without an account."));
document.getElementById("dialogClose")?.addEventListener("click", () => document.getElementById("infoDialog").close());
document.getElementById("dialogOk")?.addEventListener("click", () => document.getElementById("infoDialog").close());
document.getElementById("mobileMenu")?.addEventListener("click", () => showInfo("Navigation", "Use the page sections: Explore, Code Library, Marketplace, and Share your code."));
