importScripts("shift.js", "schedule.js");

const SHIFT = globalThis.TEMPO_SHIFT;
const {
  resolveTimes,
  buildPlan,
  formatClock,
  phSecondsFromHttpDate
} = globalThis.TempoSchedule;

// Popup actions that become one "SCHEDULE" request with timed messages.
const scheduledKinds = {
  TIME_IN_SCHED: "timein",
  SNACK_SCHED: "snack",
  [SHIFT.meal.scheduledAction]: "meal",
  LEARNING_SCHED: "learning"
};

const allowedActions = new Set([
  "TIME_IN",
  "TIME_IN_SCHED",
  "SNACK",
  SHIFT.meal.nowAction,
  "SNACK_SCHED",
  SHIFT.meal.scheduledAction,
  "LEARNING",
  "LEARNING_SCHED",
  "SNACKK",
  SHIFT.meal.rtoAction,
  "BACKK"
]);

const MAX_BYEBYE_MESSAGES = 20;
const MAX_BYEBYE_LENGTH = 200;

let sending = false;

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Picks one saved byebye message at random. Returns "" when none are saved,
// so the flow falls back to its default text.
function pickByebyeMessage(saved) {
  if (!Array.isArray(saved)) {
    return "";
  }

  const options = saved
    .filter(text => typeof text === "string")
    .map(text => text.trim().slice(0, MAX_BYEBYE_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_BYEBYE_MESSAGES);

  if (!options.length) {
    return "";
  }

  const choice = options[Math.floor(Math.random() * options.length)];

  // The flow posts this inside an HTML paragraph.
  return escapeHtml(choice);
}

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

// Power Automate explains a rejected request in its reply, for example
// "did not match its schema definition". Show that reason, shortened.
async function readErrorDetail(response) {
  try {
    const text = (await response.text()).slice(0, 2000);
    let code = "";
    let message = "";

    try {
      const error = JSON.parse(text)?.error;

      code = typeof error?.code === "string" ? error.code : "";
      message = typeof error?.message === "string" ? error.message : "";
    } catch {
      // Not JSON. Fall back to the raw text.
    }

    return ([code, message].filter(Boolean).join(": ") || text)
      .replace(/sig=[^&\s"']+/gi, "sig=…")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 220);
  } catch {
    return "";
  }
}

function validateFlowUrl(value) {
  if (typeof value !== "string") {
    throw new Error("Invalid saved URL.");
  }

  const raw = value.trim();

  if (!raw) {
    return "";
  }

  const url = new URL(raw);

  const allowedHost = [
    ".environment.api.powerplatform.com",
    ".logic.azure.com"
  ].some(suffix => url.hostname.endsWith(suffix));

  const validPath =
    /\/workflows\/[^/]+\/triggers\/[^/]+\/paths\/invoke\/?$/.test(
      url.pathname
    );

  if (
    url.protocol !== "https:" ||
    !allowedHost ||
    url.username ||
    url.password ||
    url.port ||
    url.hash ||
    !validPath ||
    !url.searchParams.get("sig")
  ) {
    throw new Error("Invalid saved URL.");
  }

  return raw;
}

async function sendAction(action, options) {
  if (!allowedActions.has(action)) {
    return {
      type: "error",
      message: "Unknown action."
    };
  }

  if (sending) {
    return {
      type: "error",
      message: "Another request is still being sent. Please wait."
    };
  }

  sending = true;

  let result;

  try {
    const data = await withTimeout(
      chrome.storage.local.get([
        "flowUrl",
        "byebyeMessages",
        "scheduleTimes",
        "scheduleReady"
      ])
    );

    let url;

    try {
      url = validateFlowUrl(data.flowUrl || "");
    } catch {
      result = {
        type: "error",
        message: "Your saved HTTP URL is invalid. Open Settings and save the complete trigger URL again."
      };
    }

    if (!result && !url) {
      result = {
        type: "error",
        message: "Open ⚙ Settings and save your HTTP URL first."
      };
    }

    let payload = { action };
    let plan = null;
    const kind = scheduledKinds[action];

    if (!result && kind) {
      if (data.scheduleReady !== true) {
        result = {
          type: "error",
          message: "Scheduled mode is off. Add the SCHEDULE case to your flow (see the flow guide), then tick “My flow has the SCHEDULE case” in ⚙ Settings → Break schedule."
        };
      } else {
        plan = buildPlan(kind, resolveTimes(data.scheduleTimes), {
          includeSnack: options?.includeSnack === true,
          includeMeal: options?.includeMeal === true,
          // Scheduled Time In posts a saved byebye message 10-24 s after out.
          byebyeText: pickByebyeMessage(data.byebyeMessages),
          byebyeDelaySec: 10 + Math.floor(Math.random() * 15)
        });

        if (plan.error) {
          result = { type: "error", message: plan.error };
          plan = null;
        } else {
          // Times are seconds after midnight, Philippine time. The flow adds
          // them to today's midnight using Power Automate's clock, so the
          // laptop's clock and date are never used.
          payload = {
            action: "SCHEDULE",
            label: plan.label,
            startSec: plan.startSec,
            messages: plan.messages.map(({ sec, text, chat, optional, now }) => ({ sec, text, chat, optional, now }))
          };
        }
      }
    }

    if (!result) {
      if (action === "TIME_IN") {
        const byebyeMessage = pickByebyeMessage(data.byebyeMessages);

        if (byebyeMessage) {
          payload.byebyeMessage = byebyeMessage;
        }
      }

      const controller = new AbortController();

      const timer = setTimeout(() => {
        controller.abort();
      }, 25000);

      let response;

      try {
        response = await fetch(url, {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(payload),
          signal: controller.signal,
          credentials: "omit",
          redirect: "error",
          referrerPolicy: "no-referrer"
        });
      } finally {
        clearTimeout(timer);
      }

      if (response.ok && plan) {
        // Power Automate's clock, from its reply. The flow skips the plan
        // when its start time has already passed.
        const serverSec = phSecondsFromHttpDate(response.headers.get("date"));

        if (serverSec !== null && serverSec >= plan.startSec && kind === "timein") {
          result = {
            type: "error",
            message: `Too late to schedule Time In. Your day's end buffer was at ${formatClock(plan.startSec / 60)}, and it's already ${formatClock(serverSec / 60)} by Power Automate's clock, so the flow skipped it. Check Time out in ⚙ Settings.`
          };
        } else if (serverSec !== null && serverSec >= plan.startSec) {
          result = {
            type: "error",
            message: `Too late to schedule ${plan.label}. It starts at ${formatClock(plan.startSec / 60)}, but it's already ${formatClock(serverSec / 60)} by Power Automate's clock, so the flow skipped it. Switch to "Now", or change the time in ⚙ Settings.`
          };
        } else if (serverSec !== null && serverSec >= plan.firstSec) {
          result = {
            type: "success",
            message: `✓ ${plan.label} scheduled for ${plan.summary}. Its start time has already passed, so the start messages were skipped.`
          };
        } else {
          result = {
            type: "success",
            message: serverSec === null
              ? `✓ ${plan.label} sent for ${plan.summary}. Check Power Automate run history to confirm it was scheduled.`
              : `✓ ${plan.label} scheduled for ${plan.summary}.`
          };
        }
      } else if (response.ok) {
        result = {
          type: "success",
          message: "✓ Request accepted. Check Power Automate run history for completion."
        };
      } else {
        const advice = [401, 403].includes(response.status)
          ? "Check the trigger authentication and saved URL."
          : "Check Power Automate run history before retrying.";

        const detail = await readErrorDetail(response);

        result = {
          type: "error",
          message: `HTTP ${response.status}${detail ? ` (${detail})` : ""}. ${advice}`
        };
      }
    }
  } catch {
    result = {
      type: "error",
      message: "Could not confirm delivery. Check your saved URL, connection, and Power Automate run history before retrying."
    };
  }

  try {
    await withTimeout(
      chrome.storage.local.set({
        lastResult: result
      }),
      2000
    );
  } catch {
    // Saving the display status does not change the request outcome.
  } finally {
    sending = false;
  }

  return result;
}

chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id) {
      return;
    }

    if (message?.type !== "sendAction") {
      return;
    }

    sendAction(message.action, message.options).then(
      sendResponse,
      () => {
        sending = false;

        sendResponse({
          type: "error",
          message: "Could not confirm delivery. Check flow run history before retrying."
        });
      }
    );

    return true;
  }
);

// Restrict stored settings to trusted extension contexts.
chrome.storage.local.setAccessLevel({
  accessLevel: "TRUSTED_CONTEXTS"
}).catch(() => {});