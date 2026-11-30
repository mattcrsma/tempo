# Tempo

A lightweight browser extension for **Google Chrome** and **Microsoft Edge** that triggers work time-entry actions through Microsoft Power Automate.

Tempo sends your selected action to your own Power Automate HTTP endpoint. Each user connects their own flow through a Settings tab—no code changes required.

This repository holds one extension per shift. Install the one for your shift:

| Folder | Extension name | Shift | Time In schedule |
| --- | --- | --- | --- |
| `timein-morning/` | Tempo Morning | Morning shift | in 6:00 AM · buffer 2:45 PM · out 3:00 PM |
| `timein-mid/` | Tempo Mid | Mid shift | buffer 3:00 PM · in 3:15 PM · buffer 11:45 PM · out 12:00 AM |

Both work the same way. The differences are the meal break (Lunch for morning, Dinner for mid), the default break times, and the Time In schedule in your flow.

## Features

- ▶ Time In
- ☕ Snack Break with automatic Back after 30 minutes
- 🍱 Lunch (morning) or 🍽️ Dinner (mid) with automatic Back after 1 hour
- 📚 Learning Time: sends “training”, then “(learning time)”
- 🕒 **Now / Scheduled** toggle for Time In, Snack Break, Lunch/Dinner and Learning Time
  - **Scheduled Time In** uses your own hours from Settings: a full day, a half day (e.g. 6:00–10:00 AM or 10:00 AM–3:00 PM), or any length from 30 minutes. On morning shift it posts good morning as soon as you Time In and in at your Time in; then buffer, out and byebye at Time out
  - Scheduled Learning Time has a start time and a length. When you confirm it, tick which breaks to include that day and preview every message.
  - A break during Learning Time pauses it; learning continues afterwards for the time left
  - Only works if sent before the start time, judged by Power Automate's clock (a wrong laptop time or date doesn't matter)
- ⏰ **Break schedule** in Settings: choose your own Snack Break, Lunch/Dinner and Learning Time start times, and how long Learning Time lasts
- ☕ Snack Break (RTO) and 🍱/🍽️ Lunch/Dinner (RTO), without automatic Back
- ↩ Standalone Back
- ⚙ Settings tab for your Power Automate HTTP URL
- 💬 Custom “byebye” messages for Time In, one picked at random
- Masked URL field with Show/Hide
- Local settings storage with save confirmation
- Dark and light modes
- Confirmation before sending an action

Default break times (you can change them in Settings):

| Break | Morning shift | Mid shift |
| --- | --- | --- |
| Snack Break | 10:00–10:30 AM | 6:00–6:30 PM |
| Lunch / Dinner | 1:00–2:00 PM | 8:00–9:00 PM |
| Learning Time | starts 10:00 AM | starts 6:00 PM |

Automatic messages and delays are handled by your Power Automate flow.

## Requirements

- Google Chrome or Microsoft Edge (a recent version)
- A Microsoft work account with access to Power Automate and Microsoft Teams
- Permission to create and run the flow
- Licensing that covers the HTTP request trigger and the connectors you use
- A Teams group chat where you can post messages

A Microsoft 365 subscription alone may not cover the premium HTTP request trigger. Check your available Power Automate licensing with your administrator.

## 1. Install Tempo

Tempo isn't in the Chrome Web Store or Edge Add-ons store. You download it from this page and load it into your browser yourself. It takes about 5 minutes.

### Step 1: Download Tempo

1. At the top of this GitHub page, click the green **Code** button.
2. Click **Download ZIP**. A file named `tempo-main.zip` downloads.
3. Open your **Downloads** folder, right-click `tempo-main.zip`, and choose **Extract All…** → **Extract**.
4. Move the extracted `tempo-main` folder somewhere permanent, for example `Documents\Tempo`.

**Keep this folder where it is.** The browser runs Tempo straight from it. If you move, rename or delete the folder, Tempo stops working and its saved settings are lost.

Inside `tempo-main` you'll find two extension folders. You'll load the one for your shift:

| Your shift | Folder to load |
| --- | --- |
| Morning | `timein-morning` |
| Mid | `timein-mid` |

### Step 2: Load Tempo into your browser

Follow the steps for the browser you use.

#### Google Chrome

1. Open Chrome. In the address bar, type this and press **Enter**:

   ```text
   chrome://extensions
   ```

2. Turn on **Developer mode** with the switch at the **top right**.
3. Click **Load unpacked** (top left).
4. Open your `tempo-main` folder, click once on `timein-morning` or `timein-mid`, and click **Select Folder**.

   Pick the shift folder itself, the one that contains `manifest.json`. Don't pick `tempo-main`. If Chrome says "Manifest file is missing or unreadable", you picked the wrong folder.

5. **Tempo Morning** or **Tempo Mid** now appears in the list.

#### Microsoft Edge

1. Open Edge. In the address bar, type this and press **Enter**:

   ```text
   edge://extensions
   ```

2. Turn on **Developer mode** with the switch in the **left sidebar** (at the bottom; in some versions it's at the top right).
3. Click **Load unpacked**.
4. Open your `tempo-main` folder, click once on `timein-morning` or `timein-mid`, and click **Select Folder**.

   Pick the shift folder itself, the one that contains `manifest.json`. Don't pick `tempo-main`.

5. **Tempo Morning** or **Tempo Mid** now appears under **Installed extensions**.

Edge may show a note about extensions from outside the store, or about Developer mode, when it starts. That's expected for extensions loaded this way. Leave Developer mode on.

### Step 3: Pin Tempo to the toolbar

1. Click the **puzzle-piece** icon (Extensions) at the top right of the browser.
2. Find **Tempo Morning** or **Tempo Mid**.
3. Click the **pin** icon next to it (in Edge, the **eye** icon: **Show in toolbar**).

The Tempo icon now sits in your toolbar: dark yellow for morning, purple for mid. Click it to open the popup.

### Step 4: Set up Tempo

Tempo needs your own Power Automate flow to post messages. Do these in order:

1. **Set up your flow**: import the ready-made flow for your shift (about 10 minutes, see [Option A](#option-a-import-a-ready-made-flow-about-10-minutes)), or build it with the guide for your shift: [morning](docs/flow-setup-morning.md) or [mid](docs/flow-setup-mid.md) (about 45 minutes).
2. **Connect Tempo to the flow.** Click the Tempo icon → **⚙**, paste your flow's **HTTP URL**, and click **Save changes**. See [Save the URL in Tempo](#4-save-the-url-in-tempo).
3. **Set your break schedule.** In the same Settings tab, under **Break schedule**:
   1. Set your Snack Break, Lunch/Dinner and Learning Time times.
   2. Tick **My flow has the SCHEDULE case**.
   3. Click **Save schedule**.
4. **Optional:** add byebye messages under **Time In messages**, then click **Save messages**.
5. **Test it:** click **Back** → **Confirm**. `back` should appear in your Teams chat within a few seconds.

Settings are saved separately in each browser. If you use Tempo in both Chrome and Edge, set it up in each one. Both can use the same flow URL.

### Updating Tempo to a new version

1. Download the new ZIP and extract it, as in Step 1.
2. Copy the new `timein-morning` and `timein-mid` folders over the old ones in your permanent `tempo-main` folder. Choose **Replace the files in the destination** when asked.
3. Go to `chrome://extensions` or `edge://extensions` and click the **Reload** (circular arrow) icon on Tempo.
4. Close and reopen the Tempo popup.

Your saved settings are kept, as long as the folder stays in the same place.

**Coming from a very old version?** The extension folder used to be called `msteams-extension`. Remove the old Tempo from `chrome://extensions` or `edge://extensions`, load `timein-morning` with **Load unpacked**, and enter your HTTP URL and byebye messages again. Then update your flow, following [Updating a flow built with an older version of this guide](docs/flow-setup-morning.md#updating-a-flow-built-with-an-older-version-of-this-guide).

## 2. Build your Power Automate flow

### Option A: import a ready-made flow (about 10 minutes)

This repository has a ready-made flow for each shift. It's a complete, tested flow with every case, Time In and the Scheduled case already built. You import it and pick your own chats.

| Shift | Download | File in this repository |
| --- | --- | --- |
| Morning | [**Download tempo-flow-morning.zip**](https://github.com/mattcrsma/tempo/raw/main/templates/tempo-flow-morning.zip) | [`templates/tempo-flow-morning.zip`](templates/tempo-flow-morning.zip) |
| Mid | [**Download tempo-flow-mid.zip**](https://github.com/mattcrsma/tempo/raw/main/templates/tempo-flow-mid.zip) | [`templates/tempo-flow-mid.zip`](templates/tempo-flow-mid.zip) |

1. **Download the file** for your shift: click its **Download** link above, and it saves to your **Downloads** folder. Don't unzip it. (Or open the file in this repository and click **Download raw file**, the downward arrow at the top right.)
2. Go to [make.powerautomate.com](https://make.powerautomate.com/) and click **My flows** in the left menu.
3. Click **Import** → **Import Package (Legacy)**.
4. Click **Upload**, choose the `.zip` you downloaded, and wait for it to load.
5. Under **Review Package Content**:
   1. Next to the flow (**Tempo Morning** or **Tempo Mid**), click the **Action** column (it may say **Update**). Choose **Create as new** and click **Save**.
   2. Next to **Microsoft Teams account (pick yours)**, click **Select during import**. Click your Teams account (your work email) so it shows a tick, then click **Save**. If your email isn't listed, click **+ Create new**, sign in to Teams, click **Refresh list**, then pick it.
   3. Back on the **Import package** page, click the blue **Import** button at the bottom. Clicking **Save** in the panel only saves your choice; it doesn't import.
6. Wait for "All package resources were successfully imported".
7. Click **Open flow**. You can also find it later in **My flows → Cloud flows** as **Tempo Morning** or **Tempo Mid** (press **F5** if it isn't listed yet).
8. **Pick your chats.** Do this for every Teams step (the ones with the Teams icon):
   1. Click the step. In its panel, **Body/recipient** shows **PICK YOUR TEAM CHAT** or **PICK YOUR ATTENDANCE CHAT**. Note which one.
   2. Click the **X** next to **Body/recipient**. A **Group chat** dropdown appears, and the **Message** stays as it is.
   3. Click **Group chat** and choose the matching chat by name:

      | Body/recipient said | Choose | Morning | Mid |
      | --- | --- | --- | --- |
      | PICK YOUR TEAM CHAT | Your team chat (good morning, byebye) | 3 steps | 2 steps |
      | PICK YOUR ATTENDANCE CHAT | Your attendance chat (in, out, buffer, breaks, back, learning) | 13 steps | 14 steps |

   **Don't change Post in** to fix the chat. Switching it away and back also clears the Message, and you'd have to retype it.

   The Teams steps are inside each Switch case, inside **Default** (Time In), and inside the **Scheduled** case (**Apply to each → Post it → Team chat**: **Post to team chat** and **Post to attendance chat**). Expand each box to find them. If you post everything in one chat, pick that chat everywhere.
9. Click **Save**. If Power Automate shows an error, it names a Teams step you missed.
10. Make sure the flow is **On**, then continue with [Copy your HTTP POST URL](#3-copy-your-http-post-url).

If **Import** is greyed out or the import is blocked, your organization doesn't allow importing flows. Use Option B instead.

The template uses the standard times: morning Time In posts good morning and in at 6:00 AM, buffer at 2:45 PM and out at 3:00 PM; mid posts buffer at 3:00 PM, in at 3:15 PM, buffer at 11:45 PM and out at 12:00 AM. Scheduled Time In uses your own hours from Tempo's Settings instead.

### Option B: build it step by step (about 45 minutes)

Follow the step-by-step guide for your shift:

| Shift | Guide |
| --- | --- |
| Morning | [docs/flow-setup-morning.md](docs/flow-setup-morning.md) |
| Mid | [docs/flow-setup-mid.md](docs/flow-setup-mid.md) |

The guides cover creating the HTTP trigger, every Switch case, the scheduled cases that follow your **Break schedule**, and the Time In schedule for your shift.

Already have a morning flow from an older version of Tempo? See [Updating a flow built before custom break times](docs/flow-setup-morning.md#updating-a-flow-built-before-custom-break-times).

### What Tempo sends

Tempo sends a small JSON body to your flow. The guides already handle every field.

| Field | Sent with | Meaning |
| --- | --- | --- |
| `action` | every request | Which button was clicked, for example `SNACK`, `DINNER` or `SCHEDULE` |
| `byebyeMessage` | `TIME_IN` | One of your saved byebye messages. Left out if none are saved. |
| `label` | `SCHEDULE` | What was scheduled, for example `Learning Time` |
| `startSec` | `SCHEDULE` | When the first message posts, in seconds after midnight Philippine time |
| `messages` | `SCHEDULE` | Every message to post, in order, each with its `sec` and `text`. `chat: "team"` sends it to the team chat; `optional: true` marks Time In's start messages, skipped if you scheduled after Time in. `now: true` posts right away. |

Every **Scheduled** button sends `SCHEDULE`. Tempo works out the full plan; the flow just waits for each time and posts each message. Times are seconds after midnight, Philippine time. The flow adds them to today's midnight using Power Automate's clock, so the laptop's clock and date are never used.

Example: Learning Time at 10:00 AM for 4 hours, with Lunch at 1:00 PM ticked:

```json
{
  "action": "SCHEDULE",
  "label": "Learning Time",
  "startSec": 36000,
  "messages": [
    { "sec": 36000, "text": "training" },
    { "sec": 36003, "text": "(learning time)" },
    { "sec": 46800, "text": "lunch" },
    { "sec": 50400, "text": "back" },
    { "sec": 50402, "text": "training" },
    { "sec": 50405, "text": "(learning time)" },
    { "sec": 54000, "text": "back" }
  ]
}
```

`36000` seconds is 10:00 AM; `54000` is 3:00 PM.

## 3. Copy your HTTP POST URL

1. Save the flow and make sure it is turned on.
2. Open the **When an HTTP request is received** trigger.
3. Copy the complete **HTTP POST URL**, including all query parameters.

Use the trigger’s HTTP POST URL—not the flow’s `make.powerautomate.com/.../details` link.

Keep this URL private. Its signature allows requests to trigger your flow.

## 4. Save the URL in Tempo

1. Open the Tempo popup.
2. Click **⚙**, beside the dark/light button.
3. A **Tempo Settings** tab opens.
4. Paste your HTTP POST URL.
5. Click **Save changes**.
6. Wait for:

   ```text
   ✓ Settings saved successfully on this browser.
   ```

The URL is stored in the browser's extension storage for your current browser profile, in Chrome or Edge.

### Settings controls

- **Show / Hide:** reveal or mask the URL.
- **Save changes:** save the URL and verify the stored value.
- **Reload saved settings:** reload the stored values and discard unsaved edits, including unsaved byebye messages and break times.
- **Clear the field and save:** remove the saved URL.

If saving cannot be confirmed, Tempo displays an error.

Saving validates the URL format and local storage. It does not send a request to your flow.

### Break schedule

**Settings → Break schedule** sets the times used by **Scheduled** mode, in Philippine time:

| Field | What it sets |
| --- | --- |
| Snack Break | Start of the 30-minute snack break. Morning shift: between 7:00 and 10:00 AM. |
| Lunch / Dinner | Start of the 1-hour meal break. Morning shift: Lunch between 12:00 and 1:00 PM. |
| Learning Time starts | When scheduled Learning Time starts |
| Learning Time length | How much learning time you need, from 30 minutes up to 4 hours. Breaks don't count towards it. |
| Time in / Time out | Your hours for **Scheduled Time In**, e.g. 6:00 AM–10:00 AM for a half day. Buffer is 15 minutes before Time out, and scheduled breaks and Learning Time stop there. Defaults: morning 6:00 AM–3:00 PM, mid 3:15 PM–12:00 AM. |
| My flow has the SCHEDULE case | Turns Scheduled mode on. Tick it only after adding the SCHEDULE case from the flow guide. |

1. Change the times.
2. Check the note under each field, e.g. “Back at 10:30 AM”.
3. Click **Save schedule**.

**Reset to defaults** fills in your shift’s default times. Click **Save schedule** to keep them.

Scheduled mode stays off until **My flow has the SCHEDULE case** is ticked. This protects older flows, which would treat a scheduled request as Time In.

### How scheduled Learning Time works

When you confirm a scheduled Learning Time, the popup shows a timeline of every message before you send. It only offers breaks that fall inside your learning time or right next to it; those start ticked, and you can untick one to skip it that day. Other breaks aren't shown — schedule them with their own button.

| Example (Settings) | Ticked | Messages posted |
| --- | --- | --- |
| Learning 9:00, 4 hours | Lunch 1:00 | 9:00 training, (learning time) · 1:00 lunch · 2:00 back |
| Learning 6:00, 4 hours | Snack 10:00 | 6:00 training, (learning time) · 10:00 snack break · 10:30 back |
| Learning 1:00 PM, 2 hours; Lunch 12:00 | Lunch 12:00 | 12:00 lunch · 1:00 back, training, (learning time) · 3:00 back |
| Learning 10:00, 1 hour | nothing | 10:00 training, (learning time) · 11:00 back |
| Learning 10:00, 4 hours | Lunch 1:00 | 10:00 training, (learning time) · 1:00 lunch · 2:00 back, training, (learning time) · then Time In's buffer at 2:45 (no back at 3:00) |

The rules:

- A break during Learning Time pauses it. Learning continues after the break for the time left.
- If learning finishes exactly when a break starts, the break message replaces `back`, and learning doesn't restart.
- A break before or after Learning Time is posted as a normal break.
- Nothing scheduled posts at or after buffer time (morning 2:45 PM, mid 11:45 PM). Time In posts `buffer` and `out`, so a plan that would end later simply stops there, and the preview ends with "buffer · from Time In" and "out · from Time In" (2:45 and 3:00 PM for morning, 11:45 PM and 12:00 AM for mid). Learning Time must start before buffer time.
- Tempo refuses a plan where learning starts during a ticked break, or two ticked breaks overlap.

## 5. Use Tempo

1. Open the extension.
2. Select an action.
3. Review the confirmation.
4. Click **Confirm**.

Scheduled actions use your **Break schedule** times.

| Button | Sent action (morning / mid) | Flow behavior |
| --- | --- | --- |
| ▶ Time In | `TIME_IN` | Runs the Default branch’s standard full day |
| ▶ Time In (Scheduled mode) | `SCHEDULE` | Your hours from Settings: start messages (morning: good morning to the team chat as soon as you Time In, then in at your Time in; mid: buffer 15 minutes before Time in, then in), buffer 15 minutes before Time out, out at Time out, byebye to the team chat 10–24 seconds later. If you schedule it after Time in, the start messages are skipped. |
| ☕ Snack Break | `SNACK` | Posts snack break, waits 30 minutes, then posts back |
| 🍱 Lunch / 🍽️ Dinner | `LUNCH` / `DINNER` | Posts lunch or dinner, waits 60 minutes, then posts back |
| ☕ Snack Break (Scheduled mode) | `SCHEDULE` | At the snack time posts snack break, then back 30 minutes later |
| 🍱 Lunch / 🍽️ Dinner (Scheduled mode) | `SCHEDULE` | At the meal time posts lunch or dinner, then back 1 hour later |
| 📚 Learning Time | `LEARNING` | Posts training, waits 5 seconds, then posts (learning time) |
| 📚 Learning Time (Scheduled mode) | `SCHEDULE` | Posts the plan you previewed: training and (learning time), any ticked breaks, and back when learning ends |
| ☕ Snack Break (RTO) | `SNACKK` | Posts snack break only |
| 🍱 Lunch / 🍽️ Dinner (RTO) | `LUNCHH` / `DINNERR` | Posts lunch or dinner only |
| ↩ Back | `BACKK` | Posts back only |

### Now / Scheduled toggle

The toggle beside **Choose an action below** switches the main **Snack Break**, **Lunch/Dinner** and **Learning Time** buttons between:

- **Now:** starts the break immediately.
- **Scheduled:** books the break for its time from **Settings → Break schedule**. The card descriptions change to show the times.

The toggle also switches **Time In**: Now runs your standard full day, Scheduled uses your hours from Settings. It doesn't affect the RTO and Back buttons, and it resets to **Now** every time the popup opens.

Scheduled times use Philippine time (UTC+8). They only work if sent **before** the start time. Power Automate decides this with its own clock, so a wrong laptop time or date doesn't matter. If the start time has passed, the flow skips the plan and Tempo shows a “Too late” message.

A successful HTTP response means the request was accepted. Check Power Automate **Run history** to confirm the later Teams actions completed.

The extension does not need to remain open for a flow that has already started. Power Automate handles the delays and scheduled messages.

Each confirmed click starts another request. Standalone Back does not cancel a pending automatic Back.

## 6. Custom byebye messages

In **Settings → Time In messages**, you can save one or more messages for the final “byebye” post.

1. Open the Settings tab.
2. Type a message in the field. Click **+ Add message** to add more.
3. Click **Remove** beside any message you no longer want.
4. Click **Save messages**.

When you press Time In, Tempo picks one saved message at random and sends it with the request. The flow posts it at the end of the schedule.

- With one message, that message is always used.
- With none saved, the flow posts its default `byebye`.
- Limits: up to 20 messages, 200 characters each, plain text only.
- The message is picked when you press Time In, not when the flow posts it.

## Testing

Use a test group chat when checking the flow for the first time.

1. Select an action in Tempo and confirm it.
2. Open the flow’s **Run history**.
3. Check the incoming `action` value and the branch that ran.
4. Confirm the expected Teams message arrived.

You can temporarily shorten delays to test automatic messages. Restore your intended times afterward.

To test custom byebye messages, send a Time In and open the **ByeMsg** step in run history. Its output should be one of your saved messages.

To test Scheduled mode, set a Snack Break time a few minutes ahead in **Settings → Break schedule**, send it, and confirm the flow waits and posts at that time. In run history, the **Apply to each** box shows each message Tempo sent. Then try after the start time and confirm Tempo shows the “Too late” message and the run ends as Cancelled.

To test **Scheduled Time In**, set **Time in** 3 minutes from now and **Time out** about 35 minutes later in Settings, save, then click **Scheduled → Time In → Confirm**. On morning shift, `good morning` should reach your team chat within a few seconds and `in` should post at Time in. Cancel the run in run history afterwards. To check the late case, schedule it again after Time in: `good morning` and `in` should be skipped.

The normal Time In (Now) starts your full standard day, including later buffer, out, and byebye messages.

If delivery cannot be confirmed, inspect run history before retrying. The flow may already have started.

## Troubleshooting

| Problem | What to check |
| --- | --- |
| Imported flow: a step says PICK YOUR TEAM CHAT or PICK YOUR ATTENDANCE CHAT | You missed that Teams step. Click it, click the **X** next to **Body/recipient**, then pick your chat in **Group chat**. |
| Imported flow: Message is empty after changing a step | **Post in** was switched away and back, which clears the Message. Retype it: the step's name shows what it posts. For **Post to team chat** / **Post to attendance chat**, use the expression `item()?['text']`; for **BYEBYE**, use `outputs('ByeMsg')`. |
| “Manifest file is missing or unreadable” | You picked the wrong folder in **Load unpacked**. Pick `timein-morning` or `timein-mid` (the folder with `manifest.json` inside), not `tempo-main`. |
| Settings will not open | Confirm `options.html` and `options.js` are present, then reload Tempo. |
| Could not load settings | Reload Tempo at `chrome://extensions` or `edge://extensions`, close old Settings tabs, and reopen Settings. |
| Save cannot be confirmed | Click **Reload saved settings** to check the stored value, then retry if needed. |
| URL rejected | Copy the full signed HTTP POST URL from the trigger. Supported hosts end in `.environment.api.powerplatform.com` or `.logic.azure.com`. |
| HTTP 401 or 403 | Check the current URL and trigger authentication. This version does not provide OAuth sign-in. |
| HTTP 400 | Check the request schema and action values. |
| Delivery cannot be confirmed | Check your connection and Power Automate run history before retrying. |
| Request accepted but no Teams message | Inspect the selected branch, Teams connection, destination chat, and run errors. |
| “Too late to schedule…” | The start time has already passed by Power Automate's clock. Switch to **Now**, or pick a later time. |
| Scheduled mode won't switch on | In Settings, tick **My flow has the SCHEDULE case** and click **Save schedule**. Add the SCHEDULE case to your flow first. |
| Scheduled Time In: good morning or byebye goes to the attendance chat | In the flow's **Team chat** Condition, the **True** Teams step must post to your team chat and the **False** step to your attendance chat. |
| Scheduled Time In: no good morning or in | Expected if you scheduled it after your **Time in**; only buffer, out and byebye post. Otherwise check the **Post it** Condition and the **RunStart** Compose in the flow's Scheduled case. |
| "Time out must be between 30 min and 16 hours after Time in" | Fix **Time in** / **Time out** in Settings. For mid shift, a Time out of 12:00 AM means midnight at the end of your shift. |
| “Learning Time starts … during …” | Learning would start during a ticked break. Untick that break, or change a time in Settings. |
| “… overlap” | Two ticked breaks overlap. Untick one, or change a time in Settings. |
| A button runs Time In | Its case is missing from the Switch, so the request fell into Default. Check the case names for your shift, including `SCHEDULE`. |
| Flow built with an older guide | Follow [Updating a flow built with an older version of this guide](docs/flow-setup-morning.md#updating-a-flow-built-with-an-older-version-of-this-guide). |
| Byebye always says “byebye” | Check that messages are saved in Settings, that the **ByeMsg** Compose exists, and that the final Teams message uses its **Outputs**. |
| Missing icon | Confirm `images/` contains `icon.png`, `icon16.png`, `icon32.png`, `icon48.png` and `icon128.png`. |
| Old icon or old buttons still show | The browser may be loading a different copy of the extension. In `chrome://extensions` or `edge://extensions`, click **Details** on Tempo and check that **Source** points to your `timein-morning` or `timein-mid` folder. |
| Error mentions `url-validation.js` | You have mixed old and new files. The current version does not use that file. Replace the outdated code and reload. |
| Error mentions `shift.js` or `schedule.js` | One of these files is missing from the extension folder. Copy the whole `timein-morning` or `timein-mid` folder again and reload. |
| Old errors still appear | Clear existing errors, reload Tempo, and check whether a new error appears. |
| Licensing error | Check that your license covers the HTTP trigger and the connectors used by your flow. |

To reload:

1. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge).
2. Find **Tempo Morning** or **Tempo Mid**.
3. Click the **Reload** (circular arrow) icon.
4. Close and reopen the popup and Settings tab.

Keep the same installation folder when updating. Uninstalling the extension removes its saved local settings.

## Privacy and security

- Each user supplies their own Power Automate HTTP URL.
- No personal HTTP URL is included in the source code.
- The URL, theme preference, saved byebye messages, break schedule, and last request result are stored locally using `chrome.storage.local`.
- Tempo does not use browser sync storage, analytics, or its own server.
- When an action is confirmed, Tempo sends a JSON body containing the selected action to the saved endpoint. For Time In, the body also includes one randomly chosen byebye message, if you saved any. Scheduled actions also include their start and back times.
- Your flow controls any subsequent Teams messages or other processing.
- The extension does not read your tabs or inject scripts into websites.
- Local storage is not encrypted. Masking the URL only hides it on screen.

Do not publish your HTTP URL in source code, screenshots, issues, or flow exports.

If a signed URL is exposed, revoke or regenerate it through Power Automate and update Tempo. Deleting it from a GitHub file does not remove it from Git history.

## Project files

```text
tempo/
├── README.md
├── templates/
│   ├── tempo-flow-morning.zip  Ready-made flow to import (morning)
│   └── tempo-flow-mid.zip      Ready-made flow to import (mid)
├── docs/
│   ├── flow-setup-morning.md   Flow guide for morning shift
│   └── flow-setup-mid.md       Flow guide for mid shift
├── timein-morning/      Morning-shift extension (Tempo Morning)
└── timein-mid/          Mid-shift extension (Tempo Mid)
```

Both folders contain the same files. Only `shift.js`, `manifest.json` and the icons differ. When you change shared code, copy it to both folders.

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension name, permissions, icons, and Settings page |
| `shift.js` | Shift settings: shift name, meal break (Lunch or Dinner), action names, and default break times |
| `schedule.js` | Shared time helpers: formats times, checks the break schedule, and builds the timestamps sent to the flow |
| `index.html` | Popup layout and styles |
| `script.js` | Popup buttons, Now/Scheduled toggle, confirmations, theme, and Settings navigation |
| `background.js` | Sends requests to the locally saved endpoint, checks scheduled start times, and picks the byebye message |
| `options.html` | Full Settings tab layout and styles |
| `options.js` | URL validation, break schedule, byebye message list, local saving, and save confirmation |
| `images/icon.png` | Tempo icon used in the popup and Settings page (dark yellow for morning, purple for mid) |
| `images/icon16.png` … `icon128.png` | Toolbar and Extensions page icons at each size |

No build command or npm installation is required.

The Power Automate workflow is configured separately by each user. A private flow export, Teams connection, or destination chat is not included in this repository.

## License

See `LICENSE` if one has been added to this repository.

Before distributing the project for reuse, the repository owner should choose and include an appropriate license.

## References

- [Power Automate](https://make.powerautomate.com/)
- [HTTP trigger authentication](https://learn.microsoft.com/en-us/power-automate/oauth-authentication)
- [HTTP request trigger licensing note](https://learn.microsoft.com/en-us/sharepoint/dev/declarative-customization/site-design-trigger-flow-tutorial)
- [Workflow expression functions](https://learn.microsoft.com/en-us/azure/logic-apps/expression-functions-reference)
- [Chrome extension local storage](https://developer.chrome.com/docs/extensions/reference/api/storage)
