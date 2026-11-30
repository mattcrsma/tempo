# Tempo Morning: set up your Power Automate flow

This guide shows you, click by click, how to build the Power Automate flow that **Tempo Morning** uses. When you click a button in Tempo, this flow posts the matching message (`in`, `snack break`, `back` and so on) to Teams for you.

**Time needed:** about 45 minutes. Most of it is adding Teams messages.

**Using mid shift?** Follow [flow-setup-mid.md](flow-setup-mid.md) instead.

> **Faster option:** you can import a ready-made copy of this flow instead of building it, then just pick your chats. See [Option A: import a ready-made flow](../README.md#option-a-import-a-ready-made-flow-about-10-minutes) in the README. Use this guide if importing is blocked, or to understand what each step does.

> **Copy and paste:** every grey box is ready to copy. On GitHub, hover over a box and click the copy icon at its top right, then paste it into Power Automate with **Ctrl+V**. Everything in **bold** is a button, field or option name exactly as Power Automate shows it.

## What you'll build

| Tempo button | What gets posted |
| --- | --- |
| Time In | `good morning` and `in` at 6:00 AM (only if clicked before 6:00 AM), `buffer` at 2:45 PM, `out` at 3:00 PM, then your byebye message |
| Snack Break | `snack break`, then `back` 30 minutes later |
| Lunch | `lunch`, then `back` 1 hour later |
| Learning Time | `training`, then `(learning time)` |
| Snack Break / Lunch / Learning Time in **Scheduled** mode | The same messages, at the times set in Tempo's Settings |
| Snack Break (RTO) / Lunch (RTO) | `snack break` or `lunch` only, no automatic `back` |
| Back | `back` |

When you finish, your flow will look like this:

```text
When an HTTP request is received
└── Switch   (On: triggerBody()?['action'])
    ├── Snack Break                Equals SNACK
    ├── Lunch                      Equals LUNCH
    ├── Learning Time              Equals LEARNING
    ├── Snack Break RTO            Equals SNACKK
    ├── Lunch RTO                  Equals LUNCHH
    ├── Back                       Equals BACKK
    ├── Scheduled                  Equals SCHEDULE
    └── Default                    Time In
```

## Before you start

You need:

- **Tempo Morning** installed in Chrome or Edge (see [Install Tempo](../README.md#1-install-tempo) in the README).
- A Microsoft work account that can use Power Automate and Teams.
- A Power Automate license that includes the **When an HTTP request is received** trigger. If you can't find it in Part 2, ask your administrator.
- The Teams group chats you post in:
  - **Attendance chat:** where `in`, `out`, `buffer`, breaks and `back` go.
  - **Team chat:** where `good morning` and `byebye` go.

  If you post everything in one chat, pick that chat wherever this guide says **Team chat**.

Tip: give your group chats names in Teams first. Unnamed chats only show a list of people in Power Automate, which makes them hard to pick.

## Part 1: Designer basics

Read this once. Every later step uses these moves.

### 1.1 Use the new designer

This guide uses Power Automate's new designer (the default). If you see a **New designer** toggle at the top right of the editing screen, switch it on.

### 1.2 Add an action

1. Find where the new step goes:
   - **Below a step:** hover over the arrow under that step. A **+** appears.
   - **Inside a Switch case or a True/False box:** use the **+** inside that box.
2. Click **+** → **Add an action**.
3. In the **Search for an action or connector** box, paste the name this guide gives you.
4. Click the matching action in the results. Its settings panel opens on the left.

### 1.3 Enter an expression

Some fields need an expression (a small formula) instead of plain text.

1. Click in the field. Two small buttons appear next to it: a lightning bolt and **fx**.
2. Click **fx**.
3. Paste the expression into the box at the top.
4. Click **Add**. If you're changing an expression that's already there, the button says **Update** instead.

The field now shows a coloured tag in place of the text. To change it later, click the tag, select everything in the box, paste the new expression and click **Update**. Don't paste expressions straight into the field, and don't add an `@` in front.

### 1.4 Add a Teams message

Most steps in this guide post a Teams message. Every one is set up the same way:

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Pick the one with the Microsoft Teams icon.
2. The first time, sign in to Teams if Power Automate asks.
3. Fill in:

   | Field | Choose or type |
   | --- | --- |
   | **Post as** | **User** |
   | **Post in** | **Group chat** |
   | **Group chat** | Your **Attendance chat**, unless the step says **Team chat** |
   | **Message** | The text the step gives you |

Pick **User** for **Post as** so the message appears under your name, not as "Flow bot".

### 1.5 Copy a Teams message (saves time)

Once you've made one Teams message, copy it instead of filling in every field again:

1. Click **⋯** on the Teams step → **Copy action**.
2. Click the **+** where you want the copy → **Paste an action**.
3. Change only **Message** (and **Group chat**, if the step says Team chat).

### 1.6 Rename a step

Click the step to open its panel. Click the step's name at the top of the panel, select all of it, and type the new name. Only **ByeMsg** in Part 5 *must* have an exact name. Renaming other steps is optional, but it makes Run history easier to read.

## Part 2: Create the flow and its trigger

1. Go to [make.powerautomate.com](https://make.powerautomate.com/).
2. In the left menu, click **Create** → **Instant cloud flow**.
3. In **Flow name**, paste:

   ```text
   Tempo Morning
   ```

4. In **Choose how to trigger this flow**, search:

   ```text
   When an HTTP request is received
   ```

   Select it and click **Create**. If it doesn't show, click **Skip**, then click **Add a trigger** in the designer and search for it there.
5. Click the **When an HTTP request is received** box to open its panel. Power Automate may show this box as **manual** instead. It's the same step.
6. Set **Who can trigger the flow?** to **Anyone**.
7. Click in **Request Body JSON Schema** and paste:

   ```json
   {
     "type": "object",
     "properties": {
       "action": { "type": "string" },
       "byebyeMessage": { "type": "string" },
       "label": { "type": "string" },
       "startSec": { "type": "integer" },
       "messages": {
         "type": "array",
         "items": {
           "type": "object",
           "properties": {
             "sec": { "type": "integer" },
             "text": { "type": "string" },
             "chat": { "type": "string" },
             "optional": { "type": "boolean" },
             "now": { "type": "boolean" }
           }
         }
       }
     },
     "required": ["action"]
   }
   ```

Tempo starts the flow with a private link instead of signing in with your Microsoft account, which is why the trigger is set to **Anyone**. If your organization doesn't allow **Anyone**, Tempo can't start your flow.

The **HTTP URL** field says it will appear after saving. You'll copy it in Part 6.

## Part 3: Add the Switch and its seven cases

The Switch reads which Tempo button you clicked and runs the matching case.

1. Hover under the trigger and click **+** → **Add an action**. Search:

   ```text
   Switch
   ```

   Pick **Switch** (Control).
2. Click in **On** → **fx**, paste this, then click **Add**:

   ```text
   triggerBody()?['action']
   ```

3. The Switch starts with one **Case** box and a **Default** box. To add more cases, click the **+** to the right of the last **Case** box. Add cases until you have **seven**.
4. Click each Case box in turn. Rename it ([how to rename](#16-rename-a-step)) and paste its value into **Equals**:

**Case 1**, name:

```text
Snack Break
```

Equals:

```text
SNACK
```

**Case 2**, name:

```text
Lunch
```

Equals:

```text
LUNCH
```

**Case 3**, name:

```text
Learning Time
```

Equals:

```text
LEARNING
```

**Case 4**, name:

```text
Snack Break RTO
```

Equals:

```text
SNACKK
```

**Case 5**, name:

```text
Lunch RTO
```

Equals:

```text
LUNCHH
```

**Case 6**, name:

```text
Back
```

Equals:

```text
BACKK
```

**Case 7**, name:

```text
Scheduled
```

Equals:

```text
SCHEDULE
```

Equals values must match exactly, in capitals. A missing or misspelled case makes that button run Time In by mistake.

5. Leave **Default** empty for now. It becomes Time In in Part 5.

## Part 4: Fill in the cases

For each case, click the **+** inside the case box to add its first step. Add later steps with the **+** under the step before.

### Snack Break (SNACK)

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   snack break
   ```

2. **Add an action**, search:

   ```text
   Delay
   ```

   Pick **Delay** (not *Delay until*). Set **Count:** `30` and **Unit:** **Minute**.

3. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   back
   ```

### Lunch (LUNCH)

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   lunch
   ```

2. **Add an action**, search:

   ```text
   Delay
   ```

   Pick **Delay** (not *Delay until*). Set **Count:** `60` and **Unit:** **Minute**.

3. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   back
   ```

### Learning Time (LEARNING)

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   training
   ```

2. **Add an action**, search:

   ```text
   Delay
   ```

   Pick **Delay** (not *Delay until*). Set **Count:** `5` and **Unit:** **Second**.

   Power Automate doesn't allow a **Delay** shorter than 5 seconds, so don't use 3.

3. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   (learning time)
   ```

### Snack Break RTO (SNACKK)

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   snack break
   ```

### Lunch RTO (LUNCHH)

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   lunch
   ```

### Back (BACKK)

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   back
   ```

### Scheduled (SCHEDULE)

This one case handles every **Scheduled** button: Time In, Snack Break, Lunch and Learning Time. Tempo works out the whole plan from your Settings (your hours, and which breaks you ticked) and sends a list of messages with their times. This case waits for each time and posts each message to the right chat.

It uses Power Automate's clock and today's date, never your laptop's, so a wrong computer time can't affect it.

1. Inside the case, **add an action**, search:

   ```text
   Compose
   ```

   Pick **Compose** (Data Operation). **Rename it first** ([how to rename](#16-rename-a-step)) to exactly:

   ```text
   PHMidnight
   ```

   Then click **Inputs** → **fx**, paste this, then click **Add**:

   ```text
   convertTimeZone(startOfDay(convertTimeZone(utcNow(),'UTC','Singapore Standard Time')),'Singapore Standard Time','UTC')
   ```

   This works out midnight today, Philippine time. Every message time is counted from it.

2. **Add an action**, search:

   ```text
   Compose
   ```

   Pick **Compose**. **Rename it first** to exactly:

   ```text
   RunStart
   ```

   Then click **Inputs** → **fx**, paste this, then click **Add**:

   ```text
   utcNow()
   ```

   This remembers when the request arrived, so Scheduled Time In can skip `good morning` and `in` if you click after your Time in.

3. **Add an action**, search:

   ```text
   Condition
   ```

   Pick **Condition** (Control), then set it up:

   - Click the left **Choose a value** → **fx**, paste this expression, then click **Add**:

     ```text
     ticks(utcNow())
     ```

   - Click the middle box (it says **is equal to**) and choose **is less than**.
   - Click the right **Choose a value** → **fx**, paste this expression, then click **Add**:

     ```text
     ticks(addSeconds(outputs('PHMidnight'),triggerBody()?['startSec']))
     ```

   This checks that the plan's main start time hasn't passed yet. The Condition now has a **True** box and a **False** box.

**Inside True**, add:

1. **Add an action**, search:

   ```text
   Apply to each
   ```

   Pick **Apply to each** (Control). Some versions call it **For each**. Click **Select An Output From Previous Steps** → **fx**, paste this, then click **Add**:

   ```text
   triggerBody()?['messages']
   ```

   Then make it post one message at a time, in order:

   1. With **Apply to each** selected, open its **Settings** tab.
   2. Turn **Concurrency control** **On**.
   3. Set **Degree of parallelism** to `1`.

   When Concurrency control is off, Power Automate runs up to 20 messages at once, and two messages a few seconds apart could post in the wrong order.

**Inside the Apply to each box**, add a Condition that decides whether to post each message:

1. **Add an action**, search:

   ```text
   Condition
   ```

   Pick **Condition**. Rename it to `Post it` (optional), then set it up:

   - Click the left **Choose a value** → **fx**, paste this expression, then click **Add**:

     ```text
     or(not(equals(item()?['optional'],true)),less(ticks(outputs('RunStart')),ticks(addSeconds(outputs('PHMidnight'),item()?['sec']))))
     ```

   - Leave the middle box as **is equal to**.
   - Click the right **Choose a value** → **fx**, paste this, then click **Add**:

     ```text
     true
     ```

   It posts every message, except Time In's start messages when you clicked after your Time in.

**Inside the Post it Condition's True box**, add:

1. **Add an action**, search:

   ```text
   Delay until
   ```

   Click **Timestamp** → **fx**, paste this expression, then click **Add**:

   ```text
   if(equals(item()?['now'],true),addSeconds(outputs('RunStart'),5),addSeconds(outputs('PHMidnight'),item()?['sec']))
   ```

   Each message waits for its time. Messages Tempo marks "now" (morning's `good morning`) post about 5 seconds after you schedule Time In instead.

2. **Add an action**, search:

   ```text
   Condition
   ```

   Pick **Condition**. Rename it to `Team chat` (optional), then set it up:

   - Click the left **Choose a value** → **fx**, paste this expression, then click **Add**:

     ```text
     item()?['chat']
     ```

   - Leave the middle box as **is equal to**.
   - Click the right **Choose a value** and type:

     ```text
     team
     ```

**Inside the Team chat Condition's True box**, add one Teams message:

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Team chat**. For **Message**, click **Message** → **fx**, paste this, then click **Add**:

   ```text
   item()?['text']
   ```

**Inside the Team chat Condition's False box**, add one Teams message:

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat**. For **Message**, click **Message** → **fx**, paste this, then click **Add**:

   ```text
   item()?['text']
   ```

Leave the **Post it** Condition's **False** box empty.

Messages Tempo marks for the team chat (`good morning` and byebye) go to your Team chat; everything else goes to your Attendance chat.

**Inside False**, add:

1. **Add an action**, search:

   ```text
   Terminate
   ```

   Set **Status:** **Cancelled**. This stops the run quietly when the start time has already passed. Tempo tells you "Too late" in the popup.

## Part 5: Build Time In (the Default box)

Time In runs the whole shift's schedule. Click the **+** inside the **Default** box to add the first step.

Time In only posts `good morning` and `in` if you click it **before 6:00 AM**. If you click later, it skips them and only posts the end-of-shift messages (`buffer`, `out`, byebye).

1. Inside **Default**, **add an action**, search:

   ```text
   Condition
   ```

   Pick **Condition** (Control), then set it up:

   - Click the left **Choose a value** → **fx**, paste this expression, then click **Add**:

     ```text
     formatDateTime(convertTimeZone(utcNow(),'UTC','Singapore Standard Time'),'HH:mm')
     ```

   - Click the middle box (it says **is equal to**) and choose **is less than**.
   - Click the right **Choose a value** and type:

     ```text
     06:00
     ```

   The Condition now has a **True** box and a **False** box. **True** runs when you click Time In before 6:00 AM.

**Inside True**, add these three steps:

1. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Team chat** and **Message:**

   ```text
   good morning
   ```

2. **Add an action**, search:

   ```text
   Delay until
   ```

   Click **Timestamp** → **fx**, paste this expression, then click **Add**:

   ```text
   convertTimeZone(concat(formatDateTime(convertTimeZone(utcNow(),'UTC','Singapore Standard Time'),'yyyy-MM-dd'),'T06:00:00'),'Singapore Standard Time','UTC')
   ```

3. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   in
   ```

**Inside False**, add nothing. Leave it empty.

**Below the Condition**, add the rest. These run every time, whenever you click Time In. Hover over the arrow under the Condition box, where True and False join again, and click that **+**. Don't add these inside True or False.

1. **Add an action**, search:

   ```text
   Delay until
   ```

   Click **Timestamp** → **fx**, paste this expression, then click **Add**:

   ```text
   convertTimeZone(concat(formatDateTime(convertTimeZone(utcNow(),'UTC','Singapore Standard Time'),'yyyy-MM-dd'),'T14:45:00'),'Singapore Standard Time','UTC')
   ```

2. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   buffer
   ```

3. **Add an action**, search:

   ```text
   Delay
   ```

   Pick **Delay** (not *Delay until*). Set **Count:** `15` and **Unit:** **Minute**.

4. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Attendance chat** and **Message:**

   ```text
   out
   ```

5. **Add an action**, search:

   ```text
   Delay
   ```

   Pick **Delay**. Click **Count** → **fx**, paste this, then click **Add**:

   ```text
   rand(10,25)
   ```

   Set **Unit:** **Second**. This waits a random 10–24 seconds so byebye doesn't look automatic.

6. **Add an action**, search:

   ```text
   Compose
   ```

   Pick **Compose** (Data Operation). **Rename it first** ([how to rename](#16-rename-a-step)) to exactly:

   ```text
   ByeMsg
   ```

   Then click **Inputs** → **fx**, paste this, then click **Add**:

   ```text
   if(empty(triggerBody()?['byebyeMessage']),'byebye',triggerBody()?['byebyeMessage'])
   ```

   This picks a byebye message you saved in Tempo, or `byebye` if you haven't saved any. **Don't type `ByeMsg` into Inputs.** That would post the word "ByeMsg".

7. **Add an action**, search:

   ```text
   Post message in a chat or channel
   ```

   Fill it in like the [standard Teams message](#14-add-a-teams-message), with **Group chat:** **Team chat**. For **Message**, don't type text. Click **Message** → **fx**, paste this, then click **Add**:

   ```text
   outputs('ByeMsg')
   ```

   Picking **Outputs** under **ByeMsg** from the lightning-bolt list instead does the same thing.

   If Power Automate says it can't find `ByeMsg`, the Compose step isn't named exactly `ByeMsg`. Rename it and try again. Never put `outputs('ByeMsg')` in the ByeMsg step itself. It would point at itself and fail.

## Part 6: Save and connect Tempo

1. Click **Save** at the top right. Wait for "Your flow is ready to go".
2. Click the **When an HTTP request is received** box (it may show as **manual**). Copy the **HTTP URL** with the copy button next to it.
3. In your browser (Chrome or Edge), click the **Tempo Morning** icon → **⚙** (Settings).
4. Paste the URL into **Power Automate HTTP URL** and click **Save changes**.
5. Under **Break schedule**, tick **My flow has the SCHEDULE case**, check the times, and click **Save schedule**. Scheduled mode stays off until you do this.
6. Optional, in the same Settings tab:
   - **Time In messages:** add your byebye messages and click **Save messages**.

Keep the HTTP URL private. Anyone who has it can start your flow. If it leaks, delete the trigger, add it again, and paste the new URL into Tempo.

## Part 7: Test it

Use a test chat the first time if you can.

1. In Tempo, click **Back** → **Confirm**. `back` should appear in your Attendance chat within a few seconds.
2. In Power Automate, open **My flows** → **Tempo Morning**. Under **28-day run history**, click the latest run. Green ticks mean each step worked. A red step shows what went wrong.
3. Test Scheduled mode:
   1. In Tempo's Settings, set **Snack Break** 2–3 minutes from now and click **Save schedule**.
   2. In the Tempo popup, switch to **Scheduled**, click **Snack Break**, then **Confirm**.
   3. `snack break` should post at that time, and `back` 30 minutes later. To stop early, open the run and click **Cancel**.
   4. Open the run in run history. The **Apply to each** box shows each message, and the **Delay until** inside it shows the time it waited for.

**Careful:** Time In runs the whole shift, through to byebye at about 3:00 PM. Only test it on a real workday, or cancel the run afterwards.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| A button ran Time In instead | That case is missing, or its **Equals** is misspelled. Check Part 3. |
| Time In didn't post the start-of-shift messages | Expected if you clicked Time In after 6:00 AM, so `good morning` and `in` are skipped. Post them yourself in Teams. The end-of-shift messages still run. |
| Byebye posts "ByeMsg" | The ByeMsg step has the text `ByeMsg` in **Inputs**. Replace it with the expression from Part 5. |
| "Can't find ByeMsg" when saving | The Compose step isn't named exactly `ByeMsg`. Rename it. |
| A message posted as "Flow bot" | That Teams step has **Post as** set to **Flow bot**. Change it to **User**. |
| A message went to the wrong chat | Check **Group chat** on that Teams step. Copied steps keep the chat they were copied from. |
| Scheduled mode won't switch on | In Tempo's Settings, tick **My flow has the SCHEDULE case** and click **Save schedule**. |
| A Scheduled button ran Time In | The **SCHEDULE** case is missing or misspelled. Check Part 3. |
| "Can't find PHMidnight" when saving | The Compose step in the SCHEDULE case isn't named exactly `PHMidnight`. Rename it. |
| Scheduled messages post at the wrong time | Check the **Delay until** inside **Apply to each** uses `addSeconds(outputs('PHMidnight'),item()?['sec'])`. |
| "'Wait' action 'interval' value … is not supported" | A **Delay** is shorter than 5 seconds. Set it to at least 5. |
| Scheduled messages post out of order | In **Apply to each** → **Settings**, turn **Concurrency control** on and set **Degree of parallelism** to `1`. |
| Tempo says "Too late to schedule…" | The start time has already passed by Power Automate's clock. Use **Now**, or pick a later time. |
| HTTP 401 or 403 in Tempo | Copy the **HTTP URL** from the trigger again and save it in Tempo. |

## Updating a flow built with an older version of this guide

Older flows have three scheduled cases (**SNACK_SCHED**, **LUNCH_SCHED**, **LEARNING_SCHED**). Tempo now sends every scheduled request as **SCHEDULE** instead, so swap them for the single case:

1. Open the trigger at the top of the flow (it may show as **manual**). Click in **Request Body JSON Schema**, press **Ctrl+A**, and paste the schema from Part 2.
2. In the **Switch**, add one more case. Name it `Scheduled` and set **Equals** to:

   ```text
   SCHEDULE
   ```

3. Build it exactly as in [Scheduled (SCHEDULE)](#scheduled-schedule) in Part 4.

   **Already have a Scheduled case?** Scheduled Time In needs three additions. Open the **Scheduled** case and:
   1. Add the **RunStart** Compose right after **PHMidnight** (Part 4, step 2).
   2. Inside **Apply to each**, delete the old **Delay until** and Teams message.
   3. Add the **Post it** and **Team chat** Conditions and their steps, as in Part 4.
4. Delete the old **SNACK_SCHED**, **LUNCH_SCHED** and **LEARNING_SCHED** cases: click each case box → **⋮** → **Delete**. Tempo doesn't use them any more.
5. Click **Save**.
6. In Tempo's Settings, tick **My flow has the SCHEDULE case** and click **Save schedule**.
7. Run the scheduled test in Part 7.
