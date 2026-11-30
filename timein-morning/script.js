const $ = id => document.getElementById(id);

const statusBox = $("status");
const confirmationDialog = $("confirmationDialog");

const SHIFT = globalThis.TEMPO_SHIFT;
const MEAL = SHIFT.meal;
const {
  DURATIONS,
  resolveTimes,
  buildPlan,
  formatClock,
  formatRange,
  formatLength,
  parseTime,
  relevantBreaks
} = globalThis.TempoSchedule;

let busy = false;
let selectedAction = null;
let themeChanged = false;
let scheduledMode = false;
let scheduleReady = false;
let scheduleTimes = resolveTimes(null);

const buttonActions = {
  timeInButton: "TIME_IN",
  snackButton: "SNACK",
  mealButton: MEAL.nowAction,
  learningButton: "LEARNING",
  snack2Button: "SNACKK",
  meal2Button: MEAL.rtoAction,
  back2Button: "BACKK"
};

const actionInfo = {
  TIME_IN: {
    title: "Time In?",
    text: "Send your Time In.",
    icon: "▶"
  },

  SNACK: {
    title: "Snack Break?",
    text: `Snack break now. Back after ${DURATIONS.snack} minutes.`,
    icon: "☕"
  },

  [MEAL.nowAction]: {
    title: `${MEAL.label}?`,
    text: `${MEAL.label} now. Back after 1 hour.`,
    icon: MEAL.icon
  },

  SNACKK: {
    title: "Snack Break (RTO)?",
    text: "Snack break only. No automatic Back.",
    icon: "☕"
  },

  [MEAL.rtoAction]: {
    title: `${MEAL.label} (RTO)?`,
    text: `${MEAL.label} only. No automatic Back.`,
    icon: MEAL.icon
  },

  BACKK: {
    title: "Back?",
    text: "Send Back.",
    icon: "↩"
  },

  LEARNING: {
    title: "Learning Time?",
    text: "Send \"training\", then \"(learning time)\".",
    icon: "📚"
  }
};

// In "Scheduled" mode these buttons become scheduled plans.
const scheduledVariants = {
  TIME_IN: "TIME_IN_SCHED",
  SNACK: "SNACK_SCHED",
  [MEAL.nowAction]: MEAL.scheduledAction,
  LEARNING: "LEARNING_SCHED"
};

const scheduledKinds = {
  TIME_IN_SCHED: "timein",
  SNACK_SCHED: "snack",
  [MEAL.scheduledAction]: "meal",
  LEARNING_SCHED: "learning"
};

const kindInfo = {
  timein: { label: "Time In", icon: "▶" },
  snack: { label: "Snack Break", icon: "☕" },
  meal: { label: MEAL.label, icon: MEAL.icon },
  learning: { label: "Learning Time", icon: "📚" }
};

const nowText = {
  timeInDescription: "Start your time in",
  snackDescription: `${DURATIONS.snack} minute break`,
  mealDescription: "1 hour break",
  learningDescription: "Training, then (learning time)"
};

const descriptionKinds = {
  timeInDescription: "timein",
  snackDescription: "snack",
  mealDescription: "meal",
  learningDescription: "learning"
};

function renderDescriptions() {
  for (const [id, kind] of Object.entries(descriptionKinds)) {
    if (!scheduledMode) {
      $(id).textContent = nowText[id];
      continue;
    }

    const plan = buildPlan(kind, scheduleTimes);

    $(id).textContent = plan.error
      ? "Check ⚙ Settings → Break schedule"
      : `Scheduled ${plan.summary}`;
  }
}

function setMode(scheduled) {
  scheduledMode = scheduled;

  renderDescriptions();

  $("modeNow").classList.toggle("active", !scheduled);
  $("modeScheduled").classList.toggle("active", scheduled);
  $("modeNow").setAttribute("aria-pressed", String(!scheduled));
  $("modeScheduled").setAttribute("aria-pressed", String(scheduled));
}

function applyShiftLabels() {
  const toggleText =
    `Applies to Snack Break, ${MEAL.label} and Learning Time`;

  document.title = `Tempo · ${SHIFT.name}`;
  $("shiftBadge").textContent = SHIFT.name;
  $("mealIcon").textContent = MEAL.icon;
  $("mealTitle").textContent = MEAL.label;
  $("meal2Icon").textContent = MEAL.icon;
  $("meal2Title").textContent = `${MEAL.label} (RTO)`;
  $("modeToggle").title = toggleText;
  $("modeToggle").setAttribute("aria-label", toggleText);
}

$("modeNow").addEventListener("click", () => setMode(false));

$("modeScheduled").addEventListener("click", () => {
  if (!scheduleReady) {
    showStatus(
      "Scheduled mode is off. Add the SCHEDULE case to your flow (see the flow guide), then tick “My flow has the SCHEDULE case” in ⚙ Settings → Break schedule.",
      "error"
    );
    return;
  }

  setMode(true);
});

function withTimeout(promise, milliseconds = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Operation timed out."));
    }, milliseconds);

    Promise.resolve(promise).then(
      value => {
        clearTimeout(timer);
        resolve(value);
      },
      error => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function showStatus(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = `status show ${type}`;
}

function setBusy(value) {
  busy = value;

  for (const id of Object.keys(buttonActions)) {
    $(id).disabled = value;
  }

  $("confirmButton").disabled = value;
  $("modeNow").disabled = value;
  $("modeScheduled").disabled = value;

  // These controls never depend on the worker being ready.
  $("settingsButton").disabled = false;
  $("themeToggle").disabled = false;
}

function applyTheme(theme) {
  const dark = theme === "dark";

  document.body.classList.toggle("dark", dark);
  $("themeToggle").textContent = dark ? "☀" : "☾";
}

/* OPEN SETTINGS TAB */

$("settingsButton").addEventListener("click", async () => {
  try {
    await withTimeout(
      chrome.runtime.openOptionsPage()
    );
  } catch {
    showStatus(
      "Could not open Settings. Reload Tempo at chrome://extensions.",
      "error"
    );
  }
});

/* THEME */

$("themeToggle").addEventListener("click", async () => {
  themeChanged = true;

  const theme = document.body.classList.contains("dark")
    ? "light"
    : "dark";

  applyTheme(theme);

  try {
    await withTimeout(
      chrome.storage.local.set({
        tempoTheme: theme
      })
    );
  } catch {
    showStatus(
      "Theme changed, but could not be saved.",
      "error"
    );
  }
});

/* SCHEDULED PLAN PREVIEW */

// Hidden tick boxes (breaks not near Learning Time) are never included.
function currentOptions() {
  return {
    includeSnack: !$("includeSnack").closest("label").hidden && $("includeSnack").checked,
    includeMeal: !$("includeMeal").closest("label").hidden && $("includeMeal").checked
  };
}

/* PLAN TIMELINE */

// Colour group for a message: learning, break, back or shift (Time In).
function messageKind(item) {
  if (item.type === "training" || item.type === "learning") {
    return "learning";
  }

  return item.type || "break";
}

// What's happening between two rows, e.g. "Learning · 1 hour".
function gapText(items, minutes) {
  const last = items[items.length - 1];
  const kind = messageKind(last);
  let label;

  if (kind === "learning") {
    label = "Learning";
  } else if (kind === "back" || last.text === "in") {
    label = "Working";
  } else if (last.text === "buffer") {
    label = "Buffer";
  } else {
    label = last.text.charAt(0).toUpperCase() + last.text.slice(1);
  }

  return `${label} · ${formatLength(minutes)}`;
}

function chipText(item) {
  return item.chat === "team" ? `${item.text} · team chat` : item.text;
}

function element(tag, className, text) {
  const node = document.createElement(tag);

  if (className) {
    node.className = className;
  }

  if (text !== undefined) {
    node.textContent = text;
  }

  return node;
}

// A muted row for messages Time In posts by itself (buffer, out).
function timeInRow(minute, text) {
  const [clock, period] = formatClock(minute).split(" ");
  const row = element("div", "tl-row tl-end");
  row.setAttribute("role", "listitem");

  const time = element("span", "tl-time", clock);
  time.append(element("small", "", period));

  const chips = element("div", "tl-chips");
  chips.append(element("span", "tl-chip tl-end", text));

  row.append(time, element("span", "tl-dot"), chips);
  return row;
}

function buildTimeline(plan) {
  const nodes = [];

  plan.lines.forEach((line, index) => {
    const lastKind = messageKind(line.items[line.items.length - 1]);
    const [clock, period] = line.now ? ["Now", ""] : formatClock(line.minute).split(" ");

    const row = element("div", `tl-row tl-${lastKind}`);
    row.setAttribute("role", "listitem");

    const time = element("span", "tl-time", clock);

    if (period) {
      time.append(element("small", "", period));
    }

    const chips = element("div", "tl-chips");

    for (const item of line.items) {
      chips.append(element("span", `tl-chip tl-${messageKind(item)}`, chipText(item)));
    }

    row.append(time, element("span", "tl-dot"), chips);
    nodes.push(row);

    const next = plan.lines[index + 1];

    if (next) {
      const gap = element("div", `tl-gap tl-${lastKind}`);
      gap.setAttribute("aria-hidden", "true");
      gap.append(element("span", "", line.now
        ? `Waiting for Time in · ${formatClock(next.minute)}`
        : gapText(line.items, next.minute - line.minute)));
      nodes.push(gap);
    }
  });

  // Show where Time In takes over, when the plan stops at buffer time.
  if (plan.endsAtBuffer !== null && plan.endsAtBuffer !== undefined) {
    const last = plan.lines[plan.lines.length - 1];
    const lastKind = messageKind(last.items[last.items.length - 1]);

    const gap = element("div", `tl-gap tl-${lastKind}`);
    gap.setAttribute("aria-hidden", "true");
    gap.append(element("span", "", gapText(last.items, plan.endsAtBuffer - last.minute)));

    // Time In posts "out" 15 minutes after "buffer".
    const outMinute = plan.endsAtBuffer + 15;
    const handoff = element("div", "tl-gap tl-end");
    handoff.setAttribute("aria-hidden", "true");
    handoff.append(element("span", "", "Buffer · 15 min"));

    nodes.push(
      gap,
      timeInRow(plan.endsAtBuffer, "buffer · from Time In"),
      handoff,
      timeInRow(outMinute, "out · from Time In")
    );
  }

  return nodes;
}

function renderPlanPreview() {
  const kind = scheduledKinds[selectedAction];
  const preview = $("planPreview");
  const error = $("planError");

  if (!kind) {
    preview.hidden = true;
    error.hidden = true;
    $("confirmButton").disabled = busy;
    return;
  }

  const plan = buildPlan(kind, scheduleTimes, {
    ...currentOptions(),
    byebyeText: "byebye message"
  });

  if (plan.error) {
    preview.hidden = true;
    error.hidden = false;
    error.textContent = plan.error;
    $("confirmButton").disabled = true;
    return;
  }

  preview.replaceChildren(...buildTimeline(plan));

  preview.hidden = false;
  error.hidden = true;
  $("confirmButton").disabled = busy;
}

function preparePlanOptions(action) {
  const learning = action === "LEARNING_SCHED";

  $("planOptions").hidden = !learning;

  if (!learning) {
    return;
  }

  const snackStart = parseTime(scheduleTimes.snack);
  const mealStart = parseTime(scheduleTimes.meal);
  const snackEnd = snackStart + DURATIONS.snack;
  const mealEnd = mealStart + DURATIONS.meal;

  $("includeSnackText").textContent =
    `Include Snack Break (${formatRange(snackStart, snackEnd)})`;
  $("includeMealText").textContent =
    `Include ${MEAL.label} (${formatRange(mealStart, mealEnd)})`;

  // Only offer breaks that fall inside or right next to Learning Time.
  // They start ticked; untick one to skip it today.
  const relevant = relevantBreaks(scheduleTimes);

  $("includeSnack").closest("label").hidden = !relevant.snack;
  $("includeMeal").closest("label").hidden = !relevant.meal;
  $("includeSnack").checked = relevant.snack;
  $("includeMeal").checked = relevant.meal;
  $("planOptions").hidden = !relevant.snack && !relevant.meal;

  return relevant.snack || relevant.meal;
}

$("includeSnack").addEventListener("change", renderPlanPreview);
$("includeMeal").addEventListener("change", renderPlanPreview);

/* CONFIRM ACTION */

for (const [id, action] of Object.entries(buttonActions)) {
  $(id).addEventListener("click", () => {
    if (busy) {
      return;
    }

    selectedAction =
      scheduledMode && scheduledVariants[action]
        ? scheduledVariants[action]
        : action;

    const kind = scheduledKinds[selectedAction];

    if (kind) {
      const learningStart = parseTime(scheduleTimes.learning);

      // Title and icon come from the button, so they stay right even when
      // the saved times have a problem.
      $("modalTitle").textContent = `Schedule ${kindInfo[kind].label}?`;
      $("modalIcon").textContent = kindInfo[kind].icon;
      $("modalText").textContent = kind === "learning"
        ? `Starts ${formatClock(learningStart)}.`
        : kind === "timein"
          ? "Your hours from ⚙ Settings. If you schedule this after Time in, the start messages are skipped and the rest still posts:"
          : "These messages will be posted:";
    } else {
      const info = actionInfo[selectedAction];

      $("modalTitle").textContent = info.title;
      $("modalText").textContent = info.text;
      $("modalIcon").textContent = info.icon;
    }

    const hasBreakChoice = preparePlanOptions(selectedAction);

    if (hasBreakChoice) {
      $("modalText").textContent += " Untick a break to skip it today:";
    }

    renderPlanPreview();

    confirmationDialog.showModal();
    $("cancelButton").focus();
  });
}

$("cancelButton").addEventListener("click", () => {
  selectedAction = null;
  confirmationDialog.close();
});

confirmationDialog.addEventListener("cancel", () => {
  selectedAction = null;
});

/* SEND ACTION */

$("confirmButton").addEventListener("click", async () => {
  if (!selectedAction || busy) {
    return;
  }

  const action = selectedAction;
  const options = currentOptions();
  selectedAction = null;

  confirmationDialog.close();
  setBusy(true);

  showStatus("Sending…");

  try {
    const result = await withTimeout(
      chrome.runtime.sendMessage({
        type: "sendAction",
        action,
        options
      }),
      35000
    );

    if (!result || typeof result.message !== "string") {
      throw new Error("No response.");
    }

    showStatus(result.message, result.type);
  } catch {
    showStatus(
      "Could not confirm delivery. Check Power Automate run history before retrying. If there is no run, check Tempo's errors at chrome://extensions.",
      "error"
    );
  } finally {
    setBusy(false);
  }
});

/* CHANGES FROM SETTINGS */

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") {
    return;
  }

  if (changes.tempoTheme) {
    themeChanged = true;
    applyTheme(changes.tempoTheme.newValue || "light");
  }

  if (changes.scheduleTimes) {
    scheduleTimes = resolveTimes(changes.scheduleTimes.newValue);
    renderDescriptions();
  }

  if (changes.scheduleReady) {
    scheduleReady = changes.scheduleReady.newValue === true;

    if (!scheduleReady && scheduledMode) {
      setMode(false);
    }
  }

  if (changes.flowUrl && !busy) {
    showStatus(
      changes.flowUrl.newValue
        ? "✓ HTTP URL updated."
        : "Open ⚙ Settings to connect your Power Automate flow.",
      changes.flowUrl.newValue ? "success" : ""
    );
  }

  if (changes.lastResult?.newValue && !busy) {
    const result = changes.lastResult.newValue;

    showStatus(result.message, result.type);
  }
});

/* STARTUP */

async function initialize() {
  applyShiftLabels();
  setMode(false);
  setBusy(false);

  try {
    applyTheme(
      localStorage.getItem("tempoTheme") || "light"
    );
  } catch {
    applyTheme("light");
  }

  try {
    const data = await withTimeout(
      chrome.storage.local.get([
        "tempoTheme",
        "flowUrl",
        "lastResult",
        "scheduleTimes",
        "scheduleReady"
      ])
    );

    scheduleTimes = resolveTimes(data.scheduleTimes);
    scheduleReady = data.scheduleReady === true;
    renderDescriptions();

    if (data.tempoTheme && !themeChanged) {
      applyTheme(data.tempoTheme);
    }

    if (
      busy ||
      confirmationDialog.open ||
      statusBox.textContent
    ) {
      return;
    }

    if (!data.flowUrl) {
      showStatus(
        "Open ⚙ Settings to connect your Power Automate flow."
      );
    } else if (data.lastResult) {
      showStatus(
        `Last request: ${data.lastResult.message}`,
        data.lastResult.type
      );
    }
  } catch {
    if (!busy && !statusBox.textContent) {
      showStatus(
        "Could not load settings. Reload Tempo at chrome://extensions.",
        "error"
      );
    }
  }
}

initialize();
