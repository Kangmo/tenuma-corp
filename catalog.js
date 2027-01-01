// All features remain readable as native disclosures without JavaScript.
const catalog = document.querySelector("#features");
const tools = catalog.querySelector(".catalog-tools");
const search = tools.querySelector("input");
const clearButton = tools.querySelector(".clear-search");
const toggleButton = tools.querySelector(".toggle-groups");
const results = tools.querySelector(".results");
const noMatch = catalog.querySelector(".no-match");
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[\s-]+/g, " ")
    .trim();
}

const groups = [...catalog.querySelectorAll("details")].map((element) => ({
  element,
  title: normalize(element.querySelector("strong").textContent),
  counter: element.querySelector(".feature-count"),
  rows: [...element.querySelectorAll("dl > div")].map((row) => ({
    row,
    text: normalize([...row.children].map((part) => part.textContent).join(" ")),
  })),
}));
let previousState;

function allOpen() {
  return groups.every(({ element }) => element.hidden || element.open);
}

function updateToggle() {
  toggleButton.textContent = allOpen() ? "Collapse all" : "Expand all";
}

function featureCount(count) {
  return count === 1 ? "1 feature" : count + " features";
}

function filterFeatures() {
  const query = normalize(search.value);
  if (query && !previousState) {
    previousState = groups.map(({ element }) => element.open);
  }
  let total = 0;
  groups.forEach(({ element, title, counter, rows }, index) => {
    let matches = 0;
    const matchGroup = title.includes(query);
    for (const { row, text } of rows) {
      row.hidden = !matchGroup && !text.includes(query);
      if (!row.hidden) matches++;
    }
    total += matches;
    counter.textContent = featureCount(matches);
    element.hidden = matches === 0;
    if (query) element.open = !element.hidden;
    else if (previousState) element.open = previousState[index];
  });
  if (!query) previousState = undefined;
  clearButton.hidden = !search.value;
  noMatch.hidden = total > 0;
  toggleButton.hidden = !total;
  results.textContent = featureCount(total);
  updateToggle();
}

for (const { element } of groups) element.addEventListener("toggle", updateToggle);
search.addEventListener("input", filterFeatures);
clearButton.addEventListener("click", () => {
  search.value = "";
  filterFeatures();
  search.focus();
});
toggleButton.addEventListener("click", () => {
  const shouldOpen = !allOpen();
  for (const { element } of groups) {
    if (!element.hidden) element.open = shouldOpen;
  }
  updateToggle();
});
filterFeatures();
tools.hidden = false;
