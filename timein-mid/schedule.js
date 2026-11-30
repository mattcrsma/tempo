// Shared schedule helpers for Tempo. Identical in every shift folder.
//
// Scheduled requests never use the laptop's clock or date. Tempo only sends
// times of day, as seconds after midnight Philippine time, and the flow adds
// them to today's midnight using Power Automate's own clock.
(() => {
  const SHIFT = globalThis.TEMPO_SHIFT;
  const MEAL = SHIFT.meal;
  const MEAL_TEXT = MEAL.label.toLowerCase();

  const DURATIONS = Object.freeze({
    snack: 30,
    meal: 60
  });

  // Learning Time lengths offered in Settings, in minutes (30 min to 4 h).
  // Scheduled Learning Time is capped at 4 hours.
  const LEARNING_LENGTHS = Object.freeze(
    Array.from({ length: 8 }, (_, i) => (i + 1) * 30)
  );

  const DEFAULT_LEARNING_MINUTES = 240;

  const LABELS = Object.freeze({
    snack: "Snack Break",
    meal: MEAL.label,
    learning: "Learning Time",
    timeIn: "Time in",
    timeOut: "Time out"
  });

  const TIME_KEYS = ["snack", "meal", "learning", "timeIn", "timeOut"];

  // Shortest and longest day Scheduled Time In accepts, in minutes.
  const MIN_DAY = 30;
  const MAX_DAY = 16 * 60;

  // Gaps between messages that share the same minute, in seconds.
  const GAP_AFTER_TRAINING = 3;
  const GAP_DEFAULT = 2;

  function parseTime(value) {
    if (typeof value !== "string") {
      return null;
    }

    const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());

    return match
      ? Number(match[1]) * 60 + Number(match[2])
      : null;
  }

  function splitClock(minutes) {
    const dayMinutes = ((Math.floor(minutes) % 1440) + 1440) % 1440;
    const hours = Math.floor(dayMinutes / 60);
    const mins = String(dayMinutes % 60).padStart(2, "0");

    return {
      clock: `${hours % 12 || 12}:${mins}`,
      period: hours < 12 ? "AM" : "PM"
    };
  }

  // 600 -> "10:00 AM"
  function formatClock(minutes) {
    const { clock, period } = splitClock(minutes);

    return `${clock} ${period}`;
  }

  // 600, 630 -> "10:00–10:30 AM"; 705, 765 -> "11:45 AM–12:45 PM"
  function formatRange(start, end) {
    const a = splitClock(start);
    const b = splitClock(end);

    return a.period === b.period
      ? `${a.clock}–${b.clock} ${b.period}`
      : `${a.clock} ${a.period}–${b.clock} ${b.period}`;
  }

  // 240 -> "4 hours", 90 -> "1 hour 30 min", 30 -> "30 min"
  function formatLength(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const parts = [];

    if (hours) {
      parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
    }

    if (mins) {
      parts.push(`${mins} min`);
    }

    return parts.join(" ");
  }

  // Saved settings merged over this shift's defaults. Invalid entries are
  // replaced by the default for that entry.
  function resolveTimes(saved) {
    const times = {
      ...SHIFT.defaultTimes,
      learningMinutes: DEFAULT_LEARNING_MINUTES
    };

    if (saved && typeof saved === "object") {
      for (const key of TIME_KEYS) {
        if (parseTime(saved[key]) !== null) {
          times[key] = saved[key].trim();
        }
      }

      const length = Number(saved.learningMinutes);

      if (LEARNING_LENGTHS.includes(length)) {
        times.learningMinutes = length;
      }
    }

    return times;
  }

  // Returns an error message, or "" when the settings are usable.
  // Today's hours from Settings, in minutes after midnight. A Time out at or
  // before Time in is the next day (mid shift ends at 12:00 AM).
  function shiftSpan(times) {
    const start = parseTime(times.timeIn);
    let end = parseTime(times.timeOut);

    if (end <= start) {
      end += 1440;
    }

    return { start, end, length: end - start, buffer: end - 15 };
  }

  function validateTimes(times) {
    for (const key of TIME_KEYS) {
      if (parseTime(times?.[key]) === null) {
        return `Enter a valid time for ${LABELS[key]}.`;
      }
    }

    const span = shiftSpan(times);

    if (span.length < MIN_DAY || span.length > MAX_DAY) {
      return `Time out must be between ${formatLength(MIN_DAY)} and ${formatLength(MAX_DAY)} after Time in.`;
    }

    if (!LEARNING_LENGTHS.includes(Number(times.learningMinutes))) {
      return "Choose how long Learning Time lasts.";
    }

    for (const key of ["snack", "meal"]) {
      const range = breakWindow(key);
      const start = parseTime(times[key]);

      if (range && (start < range[0] || start > range[1])) {
        return `${LABELS[key]} must start between ${formatClock(range[0])} and ${formatClock(range[1])}.`;
      }
    }

    return "";
  }

  // [earliest, latest] start in minutes for a break, or null for any time.
  function breakWindow(key) {
    const range = SHIFT.breakWindows?.[key];

    if (!range) {
      return null;
    }

    const from = parseTime(range[0]);
    const to = parseTime(range[1]);

    return from === null || to === null ? null : [from, to];
  }

  // Which breaks belong with a scheduled Learning Time: those inside it, or
  // starting right as it ends, or ending right as it starts. A break inside
  // learning pushes the end back, which can bring the other break in too.
  // Returns { snack: boolean, meal: boolean }.
  function relevantBreaks(times) {
    const start = parseTime(times.learning);
    const length = Number(times.learningMinutes);
    const breaks = {
      snack: breakInfo("snack", times),
      meal: breakInfo("meal", times)
    };

    const touches = (item, extra) =>
      item.end === start ||
      (item.start > start && item.start <= start + length + extra);

    const result = {
      snack: touches(breaks.snack, 0),
      meal: touches(breaks.meal, 0)
    };

    // One break inside learning extends it; check the other again.
    if (result.snack && !result.meal && breaks.snack.start > start) {
      result.meal = touches(breaks.meal, DURATIONS.snack);
    } else if (result.meal && !result.snack && breaks.meal.start > start) {
      result.snack = touches(breaks.snack, DURATIONS.meal);
    }

    return result;
  }

  function breakInfo(kind, times) {
    if (kind === "snack") {
      const start = parseTime(times.snack);

      return {
        kind,
        label: LABELS.snack,
        text: "snack break",
        start,
        end: start + DURATIONS.snack
      };
    }

    const start = parseTime(times.meal);

    return {
      kind,
      label: MEAL.label,
      text: MEAL_TEXT,
      start,
      end: start + DURATIONS.meal
    };
  }

  // Message order when several fall in the same minute.
  const PRIORITY = {
    shift: 0,
    back: 0,
    break: 1,
    training: 2,
    learning: 3
  };

  function event(minute, text, type) {
    return { minute, text, type };
  }

  // Turns minute-level events into the ordered, second-level list the flow
  // posts. Messages in the same minute are spaced a few seconds apart.
  function finalize(events) {
    const sorted = events
      .map((item, index) => ({ ...item, index }))
      .sort((a, b) =>
        a.minute - b.minute ||
        PRIORITY[a.type] - PRIORITY[b.type] ||
        a.index - b.index
      );

    const messages = [];

    for (const item of sorted) {
      let sec = item.minute * 60 + (item.offsetSec || 0);
      const previous = messages[messages.length - 1];

      if (previous && sec <= previous.sec) {
        sec = previous.sec +
          (item.type === "learning" ? GAP_AFTER_TRAINING : GAP_DEFAULT);
      }

      const message = { sec, text: item.text, minute: item.minute, type: item.type };

      if (item.chat) {
        message.chat = item.chat;
      }

      if (item.optional) {
        message.optional = true;
      }

      // Posted as soon as the flow receives the plan. Its "sec" is still the
      // time after which it's skipped (Time in).
      if (item.now) {
        message.now = true;
      }

      messages.push(message);
    }

    return messages;
  }

  function learningEvents(times, options) {
    const start = parseTime(times.learning);
    const length = Number(times.learningMinutes);

    const breaks = [];

    if (options?.includeSnack) {
      breaks.push(breakInfo("snack", times));
    }

    if (options?.includeMeal) {
      breaks.push(breakInfo("meal", times));
    }

    breaks.sort((a, b) => a.start - b.start);

    for (let i = 1; i < breaks.length; i++) {
      if (breaks[i].start < breaks[i - 1].end) {
        return {
          error: `${breaks[i - 1].label} (${formatRange(breaks[i - 1].start, breaks[i - 1].end)}) and ${breaks[i].label} (${formatRange(breaks[i].start, breaks[i].end)}) overlap. Untick one, or change a time in Settings.`
        };
      }
    }

    for (const item of breaks) {
      if (item.start <= start && start < item.end) {
        return {
          error: `Learning Time starts at ${formatClock(start)}, during ${item.label} (${formatRange(item.start, item.end)}). Untick ${item.label}, or change a time in Settings.`
        };
      }
    }

    const events = [
      event(start, "training", "training"),
      event(start, "(learning time)", "learning")
    ];

    let current = start;
    let remaining = length;

    for (const item of breaks) {
      const learningEnd = current + remaining;

      if (item.end <= start || remaining <= 0 || item.start > learningEnd) {
        // Before learning starts, or after it has finished: a normal break.
        events.push(event(item.start, item.text, "break"));
        events.push(event(item.end, "back", "back"));
        continue;
      }

      if (item.start === learningEnd) {
        // Learning finishes exactly when the break starts. The break message
        // replaces "back", and learning doesn't resume afterwards.
        events.push(event(item.start, item.text, "break"));
        events.push(event(item.end, "back", "back"));
        remaining = 0;
        continue;
      }

      // The break interrupts learning. Learning resumes afterwards for the
      // time that is left.
      remaining -= item.start - current;
      events.push(event(item.start, item.text, "break"));
      events.push(event(item.end, "back", "back"));
      events.push(event(item.end, "training", "training"));
      events.push(event(item.end, "(learning time)", "learning"));
      current = item.end;
    }

    if (remaining > 0) {
      events.push(event(current + remaining, "back", "back"));
    }

    return { events };
  }

  // Groups messages by minute for display: [{ minute, texts: [...] }]
  function groupByMinute(messages) {
    const lines = [];

    for (const message of messages) {
      const last = lines[lines.length - 1];

      if (last && last.minute === message.minute && !last.now === !message.now) {
        last.texts.push(message.text);
        last.items.push(message);
      } else {
        lines.push({ minute: message.minute, texts: [message.text], items: [message], now: message.now === true });
      }
    }

    return lines;
  }

  // Builds a scheduled plan.
  //   kind: "snack" | "meal" | "learning"
  //   options (learning only): { includeSnack, includeMeal }
  // Returns { error } or a plan with the messages to send.
  function buildPlan(kind, times, options = {}) {
    const timesError = validateTimes(times);

    if (timesError) {
      return { error: `${timesError} Open ⚙ Settings to fix your break schedule.` };
    }

    let events;
    let label;
    let icon;
    let summary;

    if (kind === "learning") {
      const buffer = shiftSpan(times).buffer;

      if (parseTime(times.learning) >= buffer) {
        return {
          error: `Learning Time must start before ${formatClock(buffer)}, when Time In posts buffer. Change it in ⚙ Settings.`
        };
      }

      const result = learningEvents(times, options);

      if (result.error) {
        return { error: result.error };
      }

      events = result.events;
      label = LABELS.learning;
      icon = "📚";
      summary = `${formatClock(parseTime(times.learning))}, ${formatLength(Number(times.learningMinutes))}`;
    } else if (kind === "timein") {
      // The whole day: start messages at Time in, then buffer, out and
      // byebye at Time out.
      const span = shiftSpan(times);

      events = SHIFT.timeInStart.map(item => ({
        minute: span.start + item.offset,
        text: item.text,
        type: "shift",
        chat: item.chat,
        optional: true,
        now: item.now === true
      }));

      events.push(
        { minute: span.buffer, text: "buffer", type: "shift" },
        { minute: span.end, text: "out", type: "shift" },
        {
          minute: span.end,
          offsetSec: options.byebyeDelaySec ?? 15,
          text: options.byebyeText || "byebye",
          type: "shift",
          chat: "team"
        }
      );

      label = "Time In";
      icon = "▶";
      summary = formatRange(span.start, span.end);
    } else if (kind === "snack" || kind === "meal") {
      const item = breakInfo(kind, times);

      events = [
        event(item.start, item.text, "break"),
        event(item.end, "back", "back")
      ];
      label = item.label;
      icon = kind === "snack" ? "☕" : MEAL.icon;
      summary = formatRange(item.start, item.end);
    } else {
      return { error: "Unknown scheduled action." };
    }

    // Time In posts "buffer" and "out" at the end of the shift, so nothing
    // scheduled posts at or after buffer time (minutes past midnight count
    // as later than buffer too).
    // Time In's own plan is the one that posts buffer and out.
    const buffer = shiftSpan(times).buffer;
    const all = finalize(events);
    const messages = kind === "timein"
      ? all
      : all.filter(message => message.minute < buffer);

    if (!messages.length) {
      return {
        error: `Nothing to post before ${formatClock(buffer)}, when Time In posts buffer. Pick an earlier time in Settings.`
      };
    }

    return {
      kind,
      label,
      icon,
      summary,
      messages,
      lines: groupByMinute(messages),
      // The flow skips the whole plan when this time has passed. Messages
      // marked optional (Time In's start) are skipped on their own instead.
      startSec: (messages.find(message => !message.optional) || messages[0]).sec,
      firstSec: messages[0].sec,
      // Set when something was left out because Time In takes over.
      endsAtBuffer: messages.length < all.length ? buffer : null
    };
  }

  // "10:00 AM: training, (learning time)" lines for previews.
  function describeLines(plan) {
    return plan.lines.map(line =>
      `${formatClock(line.minute)}: ${line.texts.join(", ")}`
    );
  }

  // Seconds after midnight, Philippine time, for a server Date header.
  // Returns null when the header is missing or unreadable.
  function phSecondsFromHttpDate(header) {
    const ms = Date.parse(header || "");

    if (!Number.isFinite(ms)) {
      return null;
    }

    const phMs = ms + 8 * 60 * 60 * 1000;

    return Math.floor((phMs % 86400000 + 86400000) % 86400000 / 1000);
  }

  globalThis.TempoSchedule = Object.freeze({
    DURATIONS,
    LABELS,
    LEARNING_LENGTHS,
    parseTime,
    formatClock,
    formatRange,
    formatLength,
    resolveTimes,
    validateTimes,
    shiftSpan,
    breakWindow,
    relevantBreaks,
    buildPlan,
    describeLines,
    phSecondsFromHttpDate
  });
})();
