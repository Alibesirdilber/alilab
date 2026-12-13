// AliLab MVP — Supabase browser client. The publishable key is intended for frontend use;
// database safety is enforced by Row Level Security (RLS), not by hiding this key.
const SUPABASE_URL = "https://qcnihslfhtszuoofwqke.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x3H6HRDpNbWpq5Td2HUcQQ_0E--Pi2p";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const demoFiles = {
  "smart-file-organizer.py": {name:"smart-file-organizer.py",type:"text/x-python",body:'# Sort files in a folder by extension\nfrom pathlib import Path\nimport shutil\n\nfolder = Path(".")\nfor file in folder.iterdir():\n    if file.is_file() and file.suffix:\n        target = folder / file.suffix[1:].lower()\n        target.mkdir(exist_ok=True)\n        shutil.move(str(file), str(target / file.name))\n'},
  "led-blink-starter.ino": {name:"led-blink-starter.ino",type:"text/plain",body:'// Basic Arduino LED blink\nconst int ledPin = LED_BUILTIN;\n\nvoid setup() {\n  pinMode(ledPin, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(ledPin, HIGH);\n  delay(1000);\n  digitalWrite(ledPin, LOW);\n  delay(1000);\n}\n'},
  "terminal-calculator.c": {name:"terminal-calculator.c",type:"text/plain",body:'#include <stdio.h>\n\nint main(void) {\n    double a, b;\n    char op;\n    printf("Enter: number operator number: ");\n    if (scanf("%lf %c %lf", &a, &op, &b) != 3) return 1;\n    switch (op) {\n      case "+": printf("%.2f\\n", a + b); break;\n      case "-": printf("%.2f\\n", a - b); break;\n      case "*": printf("%.2f\\n", a * b); break;\n      case "/": if (b != 0) printf("%.2f\\n", a / b); else puts("Cannot divide by zero."); break;\n      default: puts("Unknown operator.");\n    }\n    return 0;\n}\n'},
  "csv-data-cleaner.py": {name:"csv-data-cleaner.py",type:"text/x-python",body:'import csv\nfrom pathlib import Path\n\nsource = Path("input.csv")\noutput = Path("cleaned.csv")\nseen = set()\nwith source.open(newline="", encoding="utf-8") as src, output.open("w", newline="", encoding="utf-8") as dst:\n    reader = csv.reader(src)\n    writer = csv.writer(dst)\n    for row in reader:\n        if not row or not any(cell.strip() for cell in row):\n            continue\n        key = tuple(cell.strip() for cell in row)\n        if key not in seen:\n            seen.add(key)\n            writer.writerow(key)\n'}
};
const cards = [...document.querySelectorAll(".code-card")];
const filters = [...document.querySelectorAll(".filter-chip")];
const search = document.getElementById("searchInput");
const empty = document.getElementById("emptyState");
let activeFilter = "All";
function renderCards() {
  const term = (search?.value || "").trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll(".code-card").forEach(card => {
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
function safeText(tag, className, value) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = value ?? "";
  return el;
}
function addRemoteCard(item) {
  const grid = document.getElementById("codeGrid");
  const card = safeText("article", "code-card");
  card.dataset.language = item.language || "Other";
  card.dataset.search = [item.title, item.description, item.language, item.category].join(" ").toLowerCase();
  const top = safeText("div", "card-top");
  top.append(safeText("span", "language-tag", (item.language || "OTHER").toUpperCase()), safeText("span", "free-tag", "FREE"));
  card.append(top, safeText("div", "file-icon", item.file_kind === "zip" ? "ZIP" : "CODE"), safeText("h3", "", item.title), safeText("p", "", item.description));
  const meta = safeText("div", "card-meta");
  meta.append(safeText("span", "", item.file_kind === "zip" ? "⌁ ZIP project" : "⌁ Single file"), safeText("span", "", "Community upload"));
  const bottom = safeText("div", "card-bottom");
  bottom.append(safeText("span", "author", "AliLab creator"));
  const download = safeText("a", "download-button", "Download ↓");
  download.href = supabaseClient.storage.from("alilab-free-code").getPublicUrl(item.storage_path).data.publicUrl;
  download.target = "_blank";
  download.rel = "noopener";
  bottom.append(download);
  card.append(meta, bottom);
  grid.prepend(card);
}
async function loadCommunityCode() {
  const { data, error } = await supabaseClient.from("code_items")
    .select("id,title,description,language,category,file_kind,file_name,storage_path")
    .eq("status", "published").eq("is_paid", false).order("created_at", {ascending:false}).limit(30);
  if (error) { console.error("AliLab listings:", error.message); return; }
  data.forEach(addRemoteCard);
  renderCards();
}
async function accountAction() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (user) {
    const { error } = await supabaseClient.auth.signOut();
    showInfo(error ? "Sign out failed" : "Signed out", error?.message || "You have safely signed out.");
    updateAccountLabel();
    return;
  }
  const mode = prompt("Type SIGNUP to create an account, or SIGNIN to log in:", "SIGNUP");
  if (!mode) return;
  const email = prompt("Email address:");
  if (!email) return;
  const password = prompt("Password (at least 6 characters):");
  if (!password) return;
  let result;
  if (mode.trim().toUpperCase() === "SIGNUP") {
    const display_name = prompt("Display name (optional):") || "";
    result = await supabaseClient.auth.signUp({email, password, options:{data:{display_name}}});
    if (!result.error) showInfo("Check your email", "Your account request was received. If email confirmation is enabled, confirm your email before signing in.");
  } else {
    result = await supabaseClient.auth.signInWithPassword({email, password});
    if (!result.error) showInfo("Welcome to AliLab", "You are now signed in.");
  }
  if (result.error) showInfo("Account error", result.error.message);
  updateAccountLabel();
}
async function updateAccountLabel() {
  const button = document.getElementById("accountButton");
  if (!button) return;
  const {data:{user}} = await supabaseClient.auth.getUser();
  button.innerHTML = user ? "Sign out <span>↗</span>" : "Sign in <span>↗</span>";
}
async function shareCode() {
  const {data:{user}} = await supabaseClient.auth.getUser();
  if (!user) {
    showInfo("Sign in required", "Please sign in or create a free account before uploading a code file.");
    await accountAction();
    return;
  }
  const title = prompt("Project title (3–90 characters):");
  if (!title) return;
  const description = prompt("Short description (10–1200 characters):");
  if (!description) return;
  const language = prompt("Programming language (e.g. Python, Arduino, C/C++):", "Python");
  if (!language) return;
  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = ".py,.js,.c,.cpp,.h,.hpp,.ino,.html,.css,.zip,.txt,.json,.md";
  picker.onchange = async () => {
    const file = picker.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { showInfo("File too large", "The MVP upload limit is 10 MB."); return; }
    const isZip = file.name.toLowerCase().endsWith(".zip");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = user.id + "/" + crypto.randomUUID() + "-" + safeName;
    const {error: uploadError} = await supabaseClient.storage.from("alilab-free-code").upload(path, file, {upsert:false});
    if (uploadError) { showInfo("Upload failed", uploadError.message); return; }
    const slug = (title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project") + "-" + crypto.randomUUID().slice(0,8);
    const {error: insertError} = await supabaseClient.from("code_items").insert({
      created_by:user.id, title:title.trim(), slug, description:description.trim(),
      language:language.trim(), category:language.trim(), file_kind:isZip ? "zip" : "single",
      file_name:file.name, storage_path:path, is_paid:false, price_cents:0, status:"published"
    });
    if (insertError) {
      await supabaseClient.storage.from("alilab-free-code").remove([path]);
      showInfo("Listing failed", insertError.message);
      return;
    }
    showInfo("Published!", "Your free code is now in the AliLab community library.");
    await loadCommunityCode();
  };
  picker.click();
}
document.querySelectorAll("[data-download]").forEach(button => button.addEventListener("click", () => {
  const file = demoFiles[button.dataset.download];
  if (!file) { showInfo("Project preview", "This ZIP project is a sample listing. Real ZIP downloads will be added in a later build."); return; }
  const blob = new Blob([file.body], {type:file.type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = file.name; document.body.appendChild(link); link.click(); link.remove();
  URL.revokeObjectURL(url);
}));
document.getElementById("shareButton")?.addEventListener("click", shareCode);
document.getElementById("accountButton")?.addEventListener("click", accountAction);
document.getElementById("dialogClose")?.addEventListener("click", () => document.getElementById("infoDialog").close());
document.getElementById("dialogOk")?.addEventListener("click", () => document.getElementById("infoDialog").close());
document.getElementById("mobileMenu")?.addEventListener("click", () => showInfo("Navigation", "Use the page sections: Explore, Code Library, Marketplace, and Share your code."));
supabaseClient.auth.onAuthStateChange(() => updateAccountLabel());
loadCommunityCode();
updateAccountLabel();
