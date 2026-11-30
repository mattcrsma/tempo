// Shift settings for Tempo.
// This is the only script that differs between the timein-morning and
// timein-mid folders. Every other .js and .html file is identical.
globalThis.TEMPO_SHIFT = Object.freeze({
  id: "mid",
  name: "Mid Shift",

  // The meal break for this shift and the action names sent to the flow.
  meal: Object.freeze({
    label: "Dinner",
    icon: "🍽️",
    nowAction: "DINNER",
    scheduledAction: "DINNER_SCHED",
    rtoAction: "DINNERR"
  }),

  // Default start times for Scheduled mode (24-hour, Philippine time).
  // Each user can change these in Settings.
  defaultTimes: Object.freeze({
    snack: "18:00",
    meal: "20:00",
    learning: "18:00",
    timeIn: "15:15",
    timeOut: "00:00"
  }),

  // Messages Scheduled Time In posts at the start of the day. "offset" is
  // minutes from Time in; "now" messages post as soon as you schedule it;
  // "team" messages go to the team chat. All of them are skipped when Time
  // In is scheduled after Time in has passed.
  timeInStart: Object.freeze([
    Object.freeze({ text: "buffer", offset: -15 }),
    Object.freeze({ text: "in", offset: 0 })
  ]),

  // Earliest and latest allowed start times (24-hour, Philippine time).
  // null means any time is allowed.
  breakWindows: Object.freeze({
    snack: null,
    meal: null
  })
});
