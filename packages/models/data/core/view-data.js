// - custom views (model "view"): examples for the To-Do List: a card of a
//   task (kind 1: One), the tasks in the order of their due dates (2: Handful),
//   a board by priority (3: Many)
export const view = [
  {
    label: "Task card",
    entity: "todo",
    kind: 1,
    saveMode: 1,
    position: 1,
    description:
      "Example of a custom view: the task as a card, w/ the days left and a button to mark it as done.",
    html: `<div class="evol-panel card">
  <div class="top">
    <span class="evol-badge priority"></span>
    <span class="evol-muted category"></span>
  </div>
  <h1 class="title"></h1>
  <div class="due">
    <span class="days"></span>
    <span class="evol-muted date"></span>
  </div>
  <p class="description"></p>
  <button type="button" class="toggle" hidden></button>
  <span class="evol-muted error"></span>
</div>`,
    css: `.card { max-width: 560px; }
.top { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
.title { font-size: 22px; }
.done .title { text-decoration: line-through; color: var(--evo-text-secondary); }
.due { display: flex; gap: 8px; align-items: baseline; margin-bottom: 12px; }
.days { font-size: 28px; font-weight: 600; color: var(--evo-brand); }
.late .days { color: var(--evo-danger-text); }
.description { white-space: pre-wrap; margin: 0 0 12px; }
.error { margin-left: 8px; color: var(--evo-danger-text); }`,
    js: `var card = document.querySelector(".card");
var set = function (sel, text) { card.querySelector(sel).textContent = text || ""; };
evol.onData(function (d) {
  var r = d.record || {};
  set(".title", r.title);
  set(".priority", evol.format("priority", r.priority));
  set(".category", evol.format("category", r.category));
  set(".date", evol.format("duedate", r.duedate));
  set(".description", r.description);
  var days = "";
  card.classList.toggle("done", !!r.complete);
  card.classList.remove("late");
  if (r.complete) {
    days = "Done";
  } else if (r.duedate) {
    var p = String(r.duedate).slice(0, 10).split("-");
    var due = new Date(+p[0], p[1] - 1, +p[2]);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var n = Math.round((due - today) / 86400000);
    days = n === 0 ? "Today" : n > 0 ? n + (n === 1 ? " day left" : " days left") : -n + (n === -1 ? " day late" : " days late");
    card.classList.toggle("late", n < 0);
  }
  set(".days", days);
  // - done / not done: saved at once (editors and up)
  var toggle = card.querySelector(".toggle");
  toggle.hidden = !d.canEdit;
  toggle.textContent = r.complete ? "Reopen" : "Mark as done";
  toggle.onclick = function () {
    toggle.disabled = true;
    set(".error", "");
    evol
      .update(r.id, { complete: !r.complete })
      .catch(function (err) { set(".error", err.message); })
      .finally(function () { toggle.disabled = false; });
  };
});`,
  },
  {
    label: "Board by priority",
    entity: "todo",
    kind: 3,
    saveMode: 1,
    position: 2,
    description:
      "Example of a custom view of many records: the tasks of the page in a column per priority (search, filters and pages by the app).",
    html: `<div class="board"></div>`,
    css: `.board { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
.col { margin: 0; }
.col h3 { font-size: 14px; }
.card { border-top: 1px solid var(--evo-border); padding: 8px 0; display: grid; gap: 4px; justify-items: start; }
.card a { font-weight: 600; text-decoration: none; }
.done a { text-decoration: line-through; color: var(--evo-text-secondary); }`,
    js: `// - the app shows the search, filters and pages (as for List and Cards),
//   the view the records of the page
var board = document.querySelector(".board");
var el = function (tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};
evol.onData(function (d) {
  var prio = d.model.fields.filter(function (f) { return f.id === "priority"; })[0];
  board.textContent = "";
  ((prio && prio.list) || []).forEach(function (c) {
    var col = el("div", "col evol-panel");
    col.appendChild(el("h3", "", c.text));
    d.records
      .filter(function (r) { return r.priority && r.priority.id == c.id; })
      .forEach(function (r) {
        var card = el("div", "card" + (r.complete ? " done" : ""));
        var title = el("a", "", r.title);
        title.href = "#";
        title.onclick = function (e) { e.preventDefault(); evol.open(r.id); };
        card.appendChild(title);
        card.appendChild(el("span", "evol-muted", evol.format("duedate", r.duedate)));
        if (d.canEdit) {
          var b = el("button", "", r.complete ? "Reopen" : "Done");
          b.type = "button";
          b.onclick = function () {
            b.disabled = true;
            evol.update(r.id, { complete: !r.complete }).catch(function (err) {
              b.disabled = false;
              b.title = err.message;
            });
          };
          card.appendChild(b);
        }
        col.appendChild(card);
      });
    board.appendChild(col);
  });
});`,
  },
  {
    label: "Due dates",
    entity: "todo",
    kind: 2,
    saveMode: 1,
    position: 3,
    description:
      "Example of a custom view of a few records (checked in the list): the tasks in the order of their due dates.",
    html: `<ol class="dates"></ol>`,
    css: `.dates { list-style: none; margin: 0; padding: 0; border-left: 2px solid var(--evo-border); }
.dates li { position: relative; padding: 0 0 16px 20px; }
.dates li::before { content: ""; position: absolute; left: -7px; top: 4px; width: 12px; height: 12px; border-radius: 50%; background: var(--evo-brand); }
.dates li.done::before { background: var(--evo-border); }
.date { font-weight: 600; }
.gap { font-size: 12px; }
.dates a { text-decoration: none; }`,
    js: `var list = document.querySelector(".dates");
var day = function (v) {
  if (!v) return null;
  var p = String(v).slice(0, 10).split("-");
  return new Date(+p[0], p[1] - 1, +p[2]);
};
evol.onData(function (d) {
  var rows = d.records.slice().sort(function (a, b) {
    return (day(a.duedate) || Infinity) - (day(b.duedate) || Infinity);
  });
  list.textContent = "";
  var prev = null;
  rows.forEach(function (r) {
    var li = document.createElement("li");
    if (r.complete) li.className = "done";
    var date = document.createElement("div");
    date.className = "date";
    date.textContent = evol.format("duedate", r.duedate) || "No due date";
    var a = document.createElement("a");
    a.href = "#";
    a.textContent = r.title;
    a.onclick = function (e) { e.preventDefault(); evol.open(r.id); };
    li.appendChild(date);
    li.appendChild(a);
    var cur = day(r.duedate);
    if (prev && cur) {
      var n = Math.round((cur - prev) / 86400000);
      var gap = document.createElement("div");
      gap.className = "gap evol-muted";
      gap.textContent = n === 0 ? "Same day" : n + (n === 1 ? " day later" : " days later");
      li.appendChild(gap);
    }
    if (cur) prev = cur;
    list.appendChild(li);
  });
});`,
  },
];
