"use strict";

const menu = document.getElementById("menu-button");
const nav = document.getElementById("primary-nav");
const narrowScreen = window.matchMedia("(max-width: 760px)");

function showMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.hidden = narrowScreen.matches && !open;
}

function syncMenu() {
  menu.hidden = !narrowScreen.matches;
  showMenu(false);
}

menu.addEventListener("click", () => showMenu(nav.hidden));
narrowScreen.addEventListener("change", syncMenu);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && narrowScreen.matches && !nav.hidden) {
    showMenu(false);
    menu.focus();
  }
});
syncMenu();

function normalize(value) {
  return value.toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

document.querySelectorAll("[data-filter-area]").forEach((area) => {
  const search = area.querySelector("[data-search]");
  const buttons = [...area.querySelectorAll("[data-choice]")];
  const items = [...area.querySelectorAll("[data-item]")];
  const itemText = items.map((item) => normalize([...item.children].map((part) => part.textContent).join(" ")));
  const status = area.querySelector("[data-count]");
  const empty = area.querySelector("[data-empty]");
  let choice = "all";

  function update() {
    const terms = normalize(search?.value || "").split(" ").filter(Boolean);
    let visible = 0;
    items.forEach((item, index) => {
      const matchesChoice = choice === "all" || item.dataset.item === choice;
      const text = itemText[index];
      const matchesText = terms.every((term) => /^\d+$/.test(term)
        ? text.split(" ").includes(term)
        : text.includes(term));
      item.hidden = !matchesChoice || !matchesText;
      if (!item.hidden) visible += 1;
    });
    status.textContent = `Показано ${visible} из ${items.length}`;
    if (empty) empty.hidden = visible !== 0;
  }

  buttons.forEach((button) => button.addEventListener("click", () => {
    choice = button.dataset.choice;
    buttons.forEach((entry) => entry.setAttribute("aria-pressed", String(entry === button)));
    update();
  }));
  search?.addEventListener("input", update);
  area.querySelectorAll("[data-controls], [data-count]").forEach((element) => { element.hidden = false; });
  update();
});
