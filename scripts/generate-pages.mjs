/**
 * Generates the feature pages that are mostly "here is the command and what it
 * does", from the bot's own command manifest.
 *
 * The prose is written here by hand; the command tables are generated, so a
 * renamed subcommand shows up as a docs diff rather than as a page that quietly
 * lies. Run it again after adding a command:
 *
 *   node scripts/generate-pages.mjs <path-to-commands.json>
 *
 * Pages that need real explanation — panels, duty, quotas, infractions, plans —
 * are written by hand and deliberately not listed here.
 *
 * The manifest is every command braven-bot registers, in its own order:
 *
 *   [{ name, description, module, subcommands: [
 *      { name, description } | { group, subs: [{ name, description }] } ] }]
 *
 * Build it from `commandPayloads()` and `commands` in braven-bot's
 * src/commands/index.ts (run it with tsx; it needs no Discord login). In a
 * payload's options, type 1 is a subcommand and type 2 a group. `module` is
 * the command's own, or null.
 */
import { readFileSync, writeFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(process.argv[2], "utf8"));
const byName = new Map(manifest.map((command) => [command.name, command]));

/** `plan` marks the tier a feature needs; omit it for free features. */
const PAGES = [
  {
    path: "getting-started/permissions.mdx",
    title: "Permissions",
    description: "What Braven asks for, why, and what breaks without each one.",
    commands: [],
    body: `Braven does not need Administrator. If an invite link is offering it, it is the
wrong link — use the button on [bravenbot.com](https://bravenbot.com).

## What it asks for

| Permission | Used for |
| --- | --- |
| **Manage Channels** | Creating ticket threads and renaming them. |
| **Manage Roles** | The On Duty role, reward roles, self-assignable roles, LOA roles. |
| **Manage Threads** | Working tickets: archiving, adding and removing people. |
| **Create Private Threads** | Tickets are private threads, so only the opener and staff see them. |
| **Send Messages in Threads** | Posting inside tickets. |
| **Embed Links** | Nearly every message Braven sends is an embed. |
| **Attach Files** | Posting transcripts when a ticket closes. |
| **Read Message History** | Building transcripts, and measuring first reply time. |
| **Add Reactions** | Suggestion voting and the FiveM sits tracker. |
| **Kick / Ban Members** | \`/mod kick\` and \`/mod ban\`, [warnings that add up](/docs/moderation/warnings) and [Anti-nuke](/docs/moderation/anti-nuke). |
| **Moderate Members** | Timeouts, and automod. |
| **View Audit Log** | Knowing who did something, for the [server log](/docs/moderation/server-log) and [Anti-nuke](/docs/moderation/anti-nuke). |
| **Manage Nicknames** | Changing a member's nickname with \`/mod nick\`. |
| **Connect, Mute, Deafen and Move Members** | Only used by the voice commands and \`/lockdown\`. |

## If you added Braven a while ago

View Audit Log, Manage Nicknames and the voice permissions are newer than the rest, so
an older Braven may not have them. Turn them on for Braven's role in **Server Settings
→ Roles**. You do not need to remove Braven and add it again.

## The role hierarchy catch

Discord will not let any bot manage a role that sits **above its own** in your
server settings, no matter what permissions it has.

If reward roles, the On Duty role or LOA roles are not being applied, this is
almost always why. Drag Braven's role above the roles it needs to hand out.

<Callout title="Braven tells you what is missing">
  When a permission is missing, Braven names the exact permission and the exact
  channel rather than failing silently. If something is not working and you have
  seen no message, permissions are probably not the cause.
</Callout>

## Privileged intents

Two features need privileged intents enabled on the bot, which is already done on
the hosted version:

- **Server Members** — the join gate, raid protection, sticky roles and welcomes.
- **Presence** — vanity role rewards and the status blacklist.

Without Presence, those two features are simply inert; nothing else is affected.`,
  },
  {
    path: "getting-started/modules.mdx",
    title: "Modules",
    description: "Switch any Braven feature on or off for your server.",
    commands: ["modules"],
    body: `Braven ships with a lot. Modules are how you turn off the parts you do not want.

\`\`\`
/modules view
/modules disable module:levelling
/modules enable module:levelling
\`\`\`

## Modules are not a plan

They are two separate ideas, and Braven keeps them separate on purpose:

- A **switched-off module** is your choice. The feature stays silent — no refusal,
  no upgrade prompt, no nagging.
- A **missing entitlement** is your plan. The feature refuses cleanly and names
  \`/subscribe\`.

Switching a module on never grants something your plan does not include, and a
paid feature never quietly substitutes for a module you turned off.

## What defaults to on

Everything that shipped before the module system defaults on — tickets, duty,
applications, records and the rest. Anything that **hands out roles** defaults
**off**: levelling, auto roles, sticky roles, verification, birthdays and
scheduled posts.

A bot that starts assigning roles the moment it joins is a bot that gets removed,
so those wait until you ask.

## Switching one off keeps the data

Disable levelling and nobody loses their XP. Disable duty and existing sessions
stay. The feature stops acting; nothing is deleted. Turn it back on and it picks
up where it left off — though nothing is recorded while it is off, so reports for
that period will read as zero.`,
  },
  {
    path: "tickets/overview.mdx",
    title: "How tickets work",
    description:
      "Panels, categories, threads and transcripts — the whole flow in one page.",
    commands: [],
    body: `A member clicks a panel, a private thread opens, staff work it, and a transcript
is saved when it closes. Four pieces:

**[Panels](/docs/tickets/panels)** are the message members click. One panel holds up
to 25 options.

**[Categories](/docs/tickets/categories)** are the options on it. Each one decides
where the ticket opens, who can see it, and whether the member fills in a
[form](/docs/tickets/forms) first.

**Tickets** are private threads. Only the opener and your staff roles can see one,
so you are not managing channel permissions per ticket, and your channel list does
not fill up with dead \`ticket-0042\` channels.

**[Transcripts](/docs/tickets/transcripts)** are saved when a ticket closes and
posted to your transcript channel.

## The numbering

Tickets are numbered per server, starting at 1. Numbers are never reused, so
"ticket 46" means one thing forever.

## Claiming

On Pro and above, staff claim a ticket before working it, which stops two people
answering the same person. Claiming is recorded, so [activity
reports](/docs/staff/activity) can tell you who handled what.

## Closing

Closing archives the thread, saves the transcript, and — if you have switched it on
with \`/setup close-dm\` — sends the opener a copy along with a rating prompt.

Reopening is possible for 7 days. After that the thread stays archived and the
transcript is the record.`,
  },
  {
    path: "tickets/categories.mdx",
    title: "Categories",
    description: "The options on a panel, and what each one controls.",
    commands: ["ticketconfig"],
    body: `A category is one option on a [panel](/docs/tickets/panels). It decides everything
about the tickets opened from it.

| Setting | What it does |
| --- | --- |
| **Label** | What members see. Up to 80 characters. |
| **Description** | The line under the label in a dropdown. |
| **Emoji** | Shown beside the label. |
| **Button colour** | Only used when the panel is styled as buttons. |
| **Parent channel** | Open these tickets somewhere other than the server default. |
| **Support roles** | Who can see these tickets, on top of the panel's roles. |
| **Opening message** | The first thing posted inside the ticket. |
| **Intake form** | A [form](/docs/tickets/forms) the member fills in first. |
| **Open tickets per member** | \`0\` inherits the panel's limit. Set it to cap this one option on its own. |

## Editing one

Open the panel in the builder, go to **Options**, and click the option you want.
Everything above is editable in place, and the arrows beside each one change the
order members see them in.

Editing never changes an option's ID, which is what the buttons on an already-posted
panel point at — so renaming an option does not break a panel you posted last year.
Deleting and re-adding one *would*, which is why editing exists.

## How support roles stack

Category roles, then the panel's roles, then your server's staff roles. The most
specific wins, which is what lets one category be handled by a different team
without reconfiguring the whole server.

## Category types

Beyond a standard ticket, a category can be an **enquiry**, **bug report**,
**appeal** or **player report**. The type decides which preset intake form it
starts from — a report asks who you are reporting and for what; an appeal asks
which ban you are appealing.

Set \`custom\` if you built the form yourself.

## Limits

Free servers get 3 categories, Pro 15, Elite unlimited. Discord caps any single
panel at 25 regardless.

Removing a category **archives** it. Tickets already opened under it keep working
and keep their history — the option just disappears from the panel.`,
  },
  {
    path: "tickets/working-a-ticket.mdx",
    title: "Working a ticket",
    description: "Claim, add people, rename, hand over, close and reopen.",
    commands: ["ticket", "tickets"],
    body: `Everything here runs **inside the ticket thread**.

## The usual flow

Claim it, answer, close it. The buttons on the first message cover all three, and
the commands below do the same thing when you need more control.

## Close requests

\`/tickets close-request\` asks the opener to confirm rather than closing on them
mid-sentence. They get Yes and No buttons; either way the thread does not sit open
for a week waiting.

## Reopening

A closed ticket can be reopened by staff for **7 days**. After that the thread stays
archived and the [transcript](/docs/tickets/transcripts) is the record.

## Deleting

\`/tickets delete\` removes the thread entirely. The row and its transcript are kept,
so it still appears in reports and dashboard search — but the conversation in Discord
is gone and cannot be brought back.`,
  },
  {
    path: "tickets/transcripts.mdx",
    title: "Transcripts",
    description:
      "What is saved when a ticket closes, where it goes, and how long it is kept.",
    plan: "Pro",
    commands: [],
    body: `When a ticket closes, Braven saves the whole conversation as an HTML page —
messages, authors, timestamps and attachment links — and posts it to your transcript
channel:

\`\`\`
/setup transcripts channel:#ticket-logs
\`\`\`

## Searching them

The dashboard's **Transcripts** page searches across every closed ticket by content,
subject or the member who opened it. That is usually faster than scrolling a log
channel.

## The close DM

Off by default. Switched on, the person who opened the ticket gets a message when it
closes, with a link to their transcript and a one-click rating:

\`\`\`
/setup close-dm enabled:true rating:true
\`\`\`

Ratings show up on the dashboard under **Staff**, credited to whoever claimed the
ticket. Anyone with DMs from server members switched off simply does not receive it —
the ticket still closes normally.

## Retention

| Plan | Kept for |
| --- | --- |
| Free | Transcripts are not saved |
| Pro | 90 days |
| Elite | 1 year |

Transcripts past the window are deleted automatically. If your plan lapses, existing
transcripts are **not** deleted — the sweep only runs for plans that include
retention.

<Callout title="Transcripts contain real personal data">
  They hold other people's messages. Braven escapes everything before rendering, so
  a transcript cannot run scripts in your browser, but treat the files themselves as
  sensitive — a transcript channel should not be public.
</Callout>`,
  },
  {
    path: "tickets/forms.mdx",
    title: "Intake forms",
    description:
      "Ask questions before the ticket opens, so staff start with the details.",
    plan: "Pro",
    commands: ["form"],
    body: `A form attached to a category runs before the ticket opens. The member fills in a
modal, and their answers are the first thing in the thread — so nobody starts with
"what is your character name?"

The same engine powers [applications](/docs/staff/applications), whitelist forms,
ban appeals and player reports. There is one form builder, not four.

## Question types

Short text, paragraph, and a required flag on each. Discord allows 5 questions per
modal; longer forms run as several pages.

## Where the answers go

Into the ticket thread when it opens, and into the dashboard where they stay
searchable after the thread is archived.`,
  },
  {
    path: "staff/activity.mdx",
    title: "Activity reports",
    description:
      "Hours on duty, tickets handled, and how quickly staff respond.",
    plan: "Pro",
    commands: ["activity", "leaderboard"],
    body: `Everything here is computed from [duty sessions](/docs/staff/duty) and ticket
history. If nobody clocks in, these read as zero.

## What is measured

| Metric | Meaning |
| --- | --- |
| **Duty hours** | Time clocked on. |
| **Tickets claimed** | How many they picked up. |
| **Tickets closed** | How many they finished. |
| **Median first reply** | How long a member waits for a staff answer. |
| **Median close time** | How long a ticket stays open. |

Medians, not averages, deliberately — one ticket left open over a holiday weekend
would wreck an average and tell you nothing about a normal day.

## Reading it

\`/activity member:@Alex days:30\` for one person, \`/leaderboard days:7\` to rank the
team. The dashboard shows the same data as charts over time.

<Callout title="These are conversation starters">
  A low number can mean somebody is slacking, or that they work a quiet timezone, or
  that they spent the week on one enormous case. The numbers tell you where to look,
  not what to conclude.
</Callout>`,
  },
  {
    path: "staff/loa.mdx",
    title: "Leave of absence",
    description:
      "Staff request time off, management approves, and quotas skip them while they are away.",
    plan: "Pro",
    commands: ["loa"],
    body: `A staff member requests leave, management approves it, and Braven applies a role for
the dates and removes it afterwards. Anyone on approved LOA is skipped by the weekly
[quota report](/docs/staff/quotas) — which is the entire point.

## Setting it up

\`\`\`
/setup loa role:@On Leave
/setup management channel:#management
\`\`\`

Requests go to the management channel with Approve and Deny buttons.

## Approving stays in Discord

It grants a Discord role, so it happens where the bot can carry it out. The dashboard
shows LOA as a record but does not approve it.

## What happens on the dates

The role is applied when the leave starts and removed when it ends, automatically. If
somebody comes back early, cancelling the LOA removes the role immediately.`,
  },
  {
    path: "staff/applications.mdx",
    title: "Applications",
    description:
      "Staff, whitelist and custom applications, with a review flow.",
    plan: "Pro",
    commands: ["application"],
    body: `Applications use the same [form engine](/docs/tickets/forms) as everything else.
Braven ships presets for Staff, EMS, Police and Mechanic that you can copy and edit
rather than starting from a blank page.

## The review flow

Submissions land in your results channel with a **View application** button.
Accepting or denying asks for a **front-facing reason** shown to the applicant — so
"denied" is never just "denied".

Accepting can grant a role automatically and DM the applicant.

## Limits

Free servers get no application forms, Pro gets 2, Elite unlimited. Existing forms
keep working if you downgrade; you just cannot create another.`,
  },
  {
    path: "staff/feedback.mdx",
    title: "Staff feedback",
    description: "Let members rate the staff who helped them.",
    plan: "Pro",
    commands: ["feedback", "staff"],
    body: `Members rate a staff member directly with \`/staff upvote\` and \`/staff downvote\`.
It is separate from [ticket ratings](/docs/tickets/transcripts), which are tied to a
specific closed ticket.

Use ticket ratings to measure how support is going. Use this for the member who was
helped in a voice channel at 2am where no ticket existed.`,
  },
  {
    path: "members/roles.mdx",
    title: "Roles",
    description:
      "Auto roles on join, sticky roles, self-assignable panels, and delegated granting.",
    commands: ["autoroles", "stickyroles", "selfroles", "rolemanager", "role"],
    body: `Four different ways of deciding who holds which role.

**Auto roles** are given when somebody joins. Free.

**Sticky roles** come back if a member leaves and rejoins — so leaving does not shed
a mute or a blacklist. Pro.

**Self-assignable roles** are panels members use to pick their own roles, with
buttons or a dropdown. Free.

**Delegated granting** lets a role hand out specific other roles without giving
anyone Manage Roles. Pro.

<Callout title="Braven's role must sit above the roles it grants">
  Discord will not let any bot manage a role above its own, whatever its permissions.
  If roles are not being applied, check the hierarchy first.
</Callout>`,
  },
  {
    path: "members/welcome.mdx",
    title: "Welcome messages",
    description: "Greet new members, and thank the ones who boost.",
    commands: ["welcome", "booster"],
    body: `Welcome messages are free. Booster replies are Pro.

Both support placeholders like \`{user}\`, \`{server}\` and \`{count}\`, so a message can
name the person and the server it is in.

Members held by [raid protection](/docs/moderation/raid) are not welcomed until they
are let through — otherwise a raid produces a wall of greetings for accounts you are
about to remove.`,
  },
  {
    path: "members/verification.mdx",
    title: "Verification",
    description:
      "Gate the server behind a button, a captcha, or a minimum account age.",
    commands: ["verification"],
    body: `Members verify before they can see the rest of the server, and get a role when they
do.

| Mode | What it asks |
| --- | --- |
| **Button** | One click. Stops the laziest bots. Free. |
| **Captcha** | An emoji challenge. Pro. |
| **Account age** | Refuses accounts newer than the age you set. |

The captcha is emoji-based rather than an image — an image captcha would mean a
rendering dependency, and it stops the same bots either way.`,
  },
  {
    path: "members/levelling.mdx",
    title: "Levelling and XP",
    description: "Members earn XP for talking, and roles as they level up.",
    plan: "Pro",
    commands: ["level", "rank", "xp"],
    body: `Off by default — it hands out roles, so it waits until you ask.

\`\`\`
/level setup enabled:true
/level reward level:5 role:@Regular
\`\`\`

## The curve

Level *n* costs \`5n² + 50n + 100\` XP more than the level before it. That is the same
curve MEE6 and Arcane use, deliberately: members compare the numbers, and a curve
that made level 10 arrive twice as fast would read as broken rather than generous.

## The cooldown

By default a member earns XP at most once every 60 seconds. Without it, levelling
ranks whoever spams "." in a quiet channel rather than who actually shows up.

## Tuning it

| Setting | Default |
| --- | --- |
| XP per message | 15 |
| Cooldown | 60s |
| Level-up announcement | In the channel they were talking in |
| Reward roles | Stack as you pass each level |

Channels can be excluded entirely or given a multiplier — \`0\` earns nothing, \`2\`
earns double. Roles can be excluded too, which is how you keep staff off a public
leaderboard.

## Migrating from another bot

\`/level set member:@Alex xp:12500\` sets someone's total outright, so you can carry
levels over rather than resetting everybody to zero.`,
  },
  {
    path: "members/suggestions.mdx",
    title: "Suggestions",
    description:
      "Members suggest things, everyone votes, staff mark the outcome.",
    commands: ["suggest", "suggestion"],
    body: `\`/suggest\` posts a suggestion with voting buttons. One vote per member — changing
your mind updates your vote rather than stacking another one, so the count is always
the real count.

Staff mark each one accepted, denied or implemented, with a reason.

Free servers get a limited number of open suggestions; Pro is unlimited.`,
  },
  {
    path: "moderation/actions.mdx",
    title: "Moderation actions",
    description:
      "Warn, time out, kick, ban, voice tools, channel tools and locking the whole server.",
    commands: ["mod", "voice", "lockdown", "mass-ban", "mass-unban"],
    body: `The actions themselves are **free on every plan**. A server that cannot remove a
spammer will not stay installed long enough to upgrade.

Every action writes a numbered case to the [record log](/docs/moderation/records),
on every tier — so a server that upgrades later finds its history already there.

## Who can act on whom

A staff member cannot warn, time out, kick or ban someone whose highest role is the
same as theirs or above it. Nobody can do it to the server owner. Braven's own role has
to be above the person too, for anything but a warning.

Changing nicknames, giving roles and the voice commands need the matching Discord
permission as well, such as Manage Nicknames or Move Members. With \`/mod role-add\` and
\`/mod role-remove\`, everyone but the server owner has to rank above the role itself,
Administrators included.

## Removing someone and their messages

\`/mod softban\` bans someone and lifts the ban straight away. Their recent messages go
and so do they, but they can join again with an invite. It is recorded as a kick.

## Warnings

\`/mod warnings\` shows how many active warnings someone has and what they were for.
\`/mod clearwarnings\` voids all of them; they stay on the record, marked void. On Pro,
[warnings can add up](/docs/moderation/warnings) to a timeout, kick or ban.

## Channel tools

Purge, slowmode and lock are Pro. \`/mod purge\` can filter to one member's messages
rather than clearing everything.

\`/mod unlock\` works on every plan, and even with the Moderation module off, so a locked
channel can always be opened again.

## Locking the whole server

\`/lockdown start\` stops members talking in every channel at once. \`/lockdown end\` puts
every channel back the way it was. Both are free and need Administrator.

- **Set your staff roles first** with \`/setup staff-add\`. Braven refuses to start
  without one that somebody holds, because your moderators would be locked out too.
- **Tickets stay open**, so members can still reach you.
- Channels only staff can see, or where nobody could talk anyway, are left alone.
- If Braven could not change a channel, it says which. Fix its permissions there and
  run the command again.
- \`/lockdown end\` works even with the Moderation module off.

## Banning a list of people

\`/mass-ban\` takes up to 100 user IDs and needs Administrator. It shows who will be
skipped, such as people with a protected role, and asks before it starts. The people it
bans are not messaged. If [Anti-nuke](/docs/moderation/anti-nuke) is on, it will not
take you past the ban limit unless the owner trusts you.

<Callout title="/mass-unban cannot be undone">
  It unbans everybody. There is no list of who was unbanned afterwards, because they
  are no longer banned. Braven asks for confirmation, and that is the only safeguard
  there is.
</Callout>`,
  },
  {
    path: "moderation/records.mdx",
    title: "Player records",
    description:
      "A numbered, searchable punishment log tied to Discord IDs and in-game identifiers.",
    plan: "Pro",
    commands: ["record"],
    body: `Every moderation action writes a case. Cases are numbered per server and never
reused.

## Searching

Look a player up by Discord ID, in-game name, or licence identifier — which matters
in FiveM, where the same person has a Discord account and a game identity that need
tying together.

## Editing

Cases can be edited, and every edit is recorded with who made it and when. A log
somebody can quietly rewrite is not a log.

## Expiry

Temporary punishments expire on their own. The case stays in the history marked as
expired rather than disappearing.

<Callout title="This is not the same as staff infractions">
  Player records are about players and are visible to staff. [Staff
  infractions](/docs/staff/infractions) are about your own team and are
  management-only. Keeping them apart is why a demotion note never turns up in a
  public punishment lookup.
</Callout>`,
  },
  {
    path: "moderation/automod.mdx",
    title: "Automod",
    description: "Invites, mass mentions, spam, caps, banned words and links.",
    plan: "Pro",
    commands: ["automod"],
    body: `Six independent rules, each with its own action and its own exemptions:

| Rule | Catches |
| --- | --- |
| **Invites** | Discord invite links to other servers. |
| **Mass mention** | More than N mentions in one message. |
| **Spam** | The same message repeated, or messages too fast. |
| **Caps** | Messages over a percentage of capitals. |
| **Words** | A list you set. |
| **Links** | URLs, with an allowlist. |

Each rule deletes, warns, or times the member out. Roles and channels can be exempt
per rule, so staff and your bot-commands channel are not caught by the same net.`,
  },
  {
    path: "moderation/raid.mdx",
    title: "Raid protection",
    description:
      "Lock the door when joins spike, and hold new accounts for review.",
    plan: "Pro",
    commands: ["raid"],
    body: `Two defences, both needing the Server Members intent.

**Join-rate lockdown** watches how many accounts join in a window. Cross the
threshold and new members are held for review for 30 minutes. Lift it early with
\`/raid off\`.

**The account-age gate** holds accounts newer than the age you set, which is the
single most effective filter against throwaway raid accounts.

Held members get no [welcome message](/docs/members/welcome) and no auto roles until
they are let through — a raid should not produce a wall of greetings for accounts you
are about to ban.

Everything is announced in your modlog channel so you know it happened.`,
  },
  {
    path: "moderation/warnings.mdx",
    title: "When warnings add up",
    description:
      "Time out, kick or ban repeat rule breakers without waiting for staff.",
    plan: "Pro",
    commands: [],
    body: `One warning is a reminder. Three in a month is a pattern. Set what happens at each
number, and Braven does it the moment someone reaches it, day or night.

Warnings themselves are **free on every plan**. Acting on them automatically is Pro.

## Setting it up

Open **Moderation** on the [dashboard](https://bravenbot.com/dashboard) and find
**Warnings add up**. Each step reads as a sentence:

> At **3** active warnings in **30** days: **time out** for **1 hour**

You can have up to five steps. A good place to start:

| Active warnings | In | Braven |
| --- | --- | --- |
| 3 | 30 days | Times them out for 1 hour |
| 5 | 30 days | Times them out for 1 day |
| 7 | 30 days | Bans them |

Each step needs its own number of warnings, and a later step has to be the same as
the one before it or stricter.

## What counts

**Only warnings given from now on count.** The ones already on record when this feature
arrived never do.

Warnings given with \`/mod warn\`, from the dashboard, or by
[automod](/docs/moderation/automod) all count. These do not:

- Warnings you cleared or voided.
- Warnings that have expired.
- Warnings typed in later with **Add record**, such as old ones from another bot.

## Making warnings expire

Set **Warnings expire after** to a number of days, and a warning stops counting once
it is that old. It stays on the person's record. Leave it empty and warnings count
for as long as the step looks back.

This applies to new warnings only. Changing it does not touch the ones already given.

## Good to know

- **Saving never punishes anyone.** Only a new warning can set off a step.
- **Protected roles are never punished.** Set them on the same page. Give one to your
  staff if you do not want automod to time them out.
- **Each step happens once** as they reach it. Going from 3 warnings to 4 does not
  repeat the step at 3.
- **Every action is a normal case**, with "Automatic" as the moderator and the last
  warning named in the reason. Undo it the way you would undo any other.
- **Never late.** If Braven was offline and more than an hour has passed, or you have
  changed the step since, it is skipped.

<Callout title="Braven needs to be able to do it">
  A timeout needs Moderate Members, a kick needs Kick Members and a ban needs Ban
  Members. Braven's role also has to sit above the person's highest role. If Discord
  refuses, the case says so.
</Callout>`,
  },
  {
    path: "moderation/server-log.mdx",
    title: "Server log",
    description:
      "Post deleted messages, joins, role changes and more to a staff channel.",
    commands: ["logging"],
    body: `Someone deletes a message and claims they never sent it. A channel vanishes overnight.
A role changes and nobody owns up. The server log posts these to a channel as they
happen, so you do not have to guess.

It is **free on every plan**, and off until you turn it on.

## Setting it up

The quickest way is one command, which sends everything to one channel:

\`\`\`
/logging all channel:#server-log
\`\`\`

Or pick a channel for each kind of event with \`/logging set\`, or on the **Server log**
page of the [dashboard](https://bravenbot.com/dashboard).

| Category | What it posts |
| --- | --- |
| **Messages** | Edited and deleted messages, including what they said. |
| **Members** | Joining, leaving, nicknames and role changes. |
| **Moderation** | Bans, unbans, kicks and timeouts done by hand or by other bots. |
| **Channels** | Channels created, changed or deleted. |
| **Roles** | Roles created, changed or deleted. |
| **Voice** | Joining, leaving and moving between voice channels. |
| **Server** | Settings, emoji, webhooks and invites. |

What Braven's own moderation commands do is in your moderation log instead, so
nothing is posted twice.

<Callout title="Use a channel only staff can see" type="warn">
  The Messages category shows what people deleted and edited, **including in private
  channels**. Anyone who can read the log channel can read that. Ignore a private channel
  to keep it out.
</Callout>

## Give Braven View Audit Log

Discord tells Braven *what* happened. Its audit log says *who* did it. Without the
**View Audit Log** permission, the log cannot name who deleted a channel or changed a
role.

If you added Braven before this feature existed, it probably does not have it yet:
**Server Settings → Roles → Braven → View Audit Log**. \`/logging status\` tells you.

Now and then Discord does not say who did something, even with the permission. Those
entries say so.

## Tickets are left out

What people write in a ticket is never posted, whether they edit it or delete it. A
ticket is private, and more people can usually read a log channel. You do not have to
set anything up.

## Keeping it quiet

- **Ignore a channel** and nothing in it is logged. Ignore a category and that covers
  every channel inside.
- **Ignore a role** and nothing its members do in messages, in voice or to their
  profile is logged.
- **Bots are ignored** unless you say otherwise, for the same three.

Bans, role changes and server settings are always logged. Ignoring someone does not
hide those.

<Callout title="Messages Braven had not seen">
  Discord does not say who wrote a deleted message, only that it is gone. If Braven had
  not seen it, for example because it is older than Braven's last restart, the log shows
  that something was deleted but not the text or the author. Braven then cannot tell that
  the author was a bot or had an ignored role, so it is posted anyway. Ignored channels
  still work.
</Callout>

## History

On Pro and Elite, the dashboard also keeps a searchable history of the last **30
days**: who, what, where and when. Filter it by person, by what it happened to, or by
date.

**What people wrote is never stored.** Deleted and edited messages go to your Discord
channel and nowhere else, so they are not in the history. It starts from the day you
have both the plan and the log on; earlier events are not filled in.

## Nothing is being posted

1. \`/logging status\` shows each category, its channel and its last error.
2. Braven needs View Channel, Send Messages and Embed Links in that channel.
3. The channel may have been deleted. Pick another one.
4. The channel or role may be on the ignore list, or it happened in a ticket.
5. After Discord refuses a post, Braven leaves that channel alone for 5 minutes. Saving
   the setting again makes it try straight away.`,
  },
  {
    path: "moderation/anti-nuke.mdx",
    title: "Anti-nuke",
    description:
      "Stop one person or bot from tearing your server down in a few minutes.",
    plan: "Pro",
    commands: ["antinuke"],
    body: `A staff member's account gets stolen, or someone leaves angry, and within a minute
the channels are gone and half the server is banned. Anti-nuke watches for one person
doing too much too fast, and stops them.

It is off until the **server owner** turns it on.

## Setting it up

1. Give Braven **View Audit Log** in **Server Settings → Roles**. Without it, Anti-nuke
   only sees bans and kicks made through Braven.
2. Drag Braven's role **above your staff roles**. Discord will not let a bot act on
   anyone whose role is above its own.
3. Turn it on with \`/antinuke on\`, or on the **Anti-nuke** page of the
   [dashboard](https://bravenbot.com/dashboard).
4. Choose what happens when someone goes too far. It starts on **Tell me**, which
   changes nothing in your server.

## What Braven does

| Choice | What happens |
| --- | --- |
| **Tell me** | Braven posts an alert and messages you. Nothing else. |
| **Remove their roles** | Braven takes every role it can. You can give them back in one click. |
| **Kick them** | They are removed, and can join again with an invite. |
| **Ban them** | They are removed until you unban them. |

**Remove their roles** is the one to pick if you are unsure. It stops the damage, and a
false alarm costs you one click. It does not always leave someone powerless:

- They keep whatever **@everyone** is allowed, and whatever a channel's own permissions
  allow **them by name**.
- Someone with no role Braven can take is kicked instead.
- Bots are kicked too, because Discord does not let anyone remove a bot's own role.

The alert goes to your moderation log, or to another channel you pick. Braven also
messages the server owner **when their DMs allow it**. If yours are closed, make sure an
alert channel is set.

If Braven cannot stop someone, the alert says why. While they keep going, it tries again
about every 30 seconds, so moving its role up helps at once.

## Limits

Each limit is how many times one person can do something in 5 minutes before Braven
acts. The defaults suit most servers.

| What | Limit |
| --- | --- |
| Channels deleted | 3 |
| Channels created | 10 |
| Roles deleted | 3 |
| Roles created | 10 |
| Members banned | 10 |
| Members kicked | 10 |
| Webhooks created | 5 |
| Bots added | 1, so every new bot |
| Powerful permissions given | 3 |

Set a limit to **0** to turn that check off. You can also change the 5 minutes, to
anything from 1 to 60.

Rebuilding your channel list? Do it yourself, trust whoever is doing it first, or turn
Anti-nuke off until they are done.

## Trusted people and bots

Trusted people are never stopped. You and Braven always are, so you do not need to add
yourself.

**Trust your other bots before you choose anything but Tell me.** A ticket bot or a
temporary voice channel bot creates and deletes channels all day, and would be kicked for
doing its job. The dashboard lists the bots that can manage channels, roles or bans, and
trusts them in one click. On a very large server Braven may not know every bot, so check
those two kinds yourself.

Trust people rather than roles where you can. Anyone who can hand out a trusted role
could try to use it. Braven never gives a trusted role by itself: not on join, not as a
reward, not from a role panel.

## Going through Braven does not get around it

Bans, kicks and roles given through Braven count for the person who asked for them.

If automod or [warnings that add up](/docs/moderation/warnings) kick or ban as many people
as your limit allows, you get an alert too. Nobody is stopped, because it was Braven, but
someone may have changed those rules.

## Only the owner can change it

Every setting, including turning it off, belongs to the server owner. Administrators can
look, but not touch: otherwise the first thing a stolen admin account would do is switch
it off.

## Giving roles back

If it was a mistake, press **Give their roles back** in the message Braven sent you, or
**Give roles back** next to the incident on the dashboard. They get back the roles Braven
took and can do what they did before. This keeps working if Anti-nuke is off or your plan
has ended: the dashboard then shows you just the incidents with roles to give back.

Until you do, leaving and joining again does not bring back their
[sticky roles](/docs/members/roles).

<Callout title="What it cannot do" type="warn">
  Braven can stop the person. It cannot bring back what they deleted. It acts seconds
  after a limit is reached, so a few channels may be gone before it does.
</Callout>`,
  },
  {
    path: "fivem/server-status.mdx",
    title: "FiveM server status",
    description:
      "A live player count and queue in Discord, updated automatically.",
    plan: "Pro",
    commands: ["fivem"],
    body: `Braven polls your server's own public endpoints — \`/info.json\`, \`/players.json\`
and \`/dynamic.json\` — and keeps an embed updated with player count, queue length and
uptime.

\`\`\`
/fivem setup address:play.yourserver.com:30120
\`\`\`

## Read-only, always

Braven **never** issues a command to your game server. No RCON, no txAdmin control,
no in-game bans, no writes of any kind. It reads public endpoints and receives
webhooks. Anything that would write to your server is deliberately out of scope.

## The players token

\`sv_playersToken\` exposes player identifiers, which lets Braven tie a Discord
account to an in-game licence. It is optional, stored **encrypted**, and never
returned by the dashboard — not even to you. Status polling works fine without it.`,
  },
  {
    path: "fivem/stats-channels.mdx",
    title: "Statistic channels",
    description: "Voice channels whose name is a live number.",
    plan: "Pro",
    commands: ["statschannel"],
    body: `A channel named \`Players: 64/128\` that updates itself. Members read it from the
channel list without opening anything.

Available statistics include player count, queue length, server status, member count
and open tickets.

<Callout title="Discord rate-limits channel renames hard">
  Two renames per ten minutes, per channel. Braven respects that, so a stats channel
  updates every few minutes rather than every few seconds. This is a Discord limit,
  not a Braven one.
</Callout>`,
  },
  {
    path: "fivem/restarts.mdx",
    title: "Restart announcements",
    description: "Announce scheduled restarts from txAdmin in Discord.",
    plan: "Pro",
    commands: ["restarts"],
    body: `txAdmin sends a webhook when a restart is scheduled, and Braven announces it in the
channel you pick.

The webhook goes to Braven's API, which forwards it to the bot — the bot itself opens
no inbound port. \`/restarts setup\` shows you the exact URL to paste into txAdmin.`,
  },
  {
    path: "fivem/tebex.mdx",
    title: "Tebex payments",
    description: "Verify donations and grant roles automatically.",
    plan: "Pro",
    commands: ["tebex"],
    body: `Tebex sends a webhook on payment, and Braven records the transaction and can grant a
role for it.

\`/tebex lookup\` checks a transaction ID, which is how you answer "I paid and did not
get my perks" without leaving Discord.

Chargebacks are recorded too, so a refunded donation does not leave someone holding a
role they no longer paid for.`,
  },
  {
    path: "fivem/sits.mdx",
    title: "Sits tracker",
    description: "Count which staff actually answer player reports.",
    plan: "Pro",
    commands: ["sitstracker", "checksits", "checkall", "wipesits"],
    body: `A staff member reacting to a report message counts as a sit. It is a low-friction way
of measuring who is answering reports in-game, where no ticket exists.

\`/checksits\` shows your own count — members can run it. \`/checkall\` is the
management leaderboard.`,
  },
  {
    path: "fivem/gangs.mdx",
    title: "Gangs and priority",
    description:
      "Delegated gang membership with a hard slot ceiling, and strikes.",
    plan: "Pro",
    commands: ["gangpriority", "gang", "prio", "strike"],
    body: `Gang owners manage their own members within a slot limit you set, so you are not
adding and removing roles for thirty gangs by hand.

Gang priority is a Discord role and a list of members. Braven never sends anything
to your FiveM server; if your server reads priority, it reads it from Discord roles.

## Priority tiers

A gang's role must be one of your **priority tiers** (up to 10, highest first),
set with \`/gangpriority tier add\` or on the dashboard's Gang settings page. Only
someone who could hand a role out themselves may list it, and a role with
Administrator or Manage Roles can never be a tier. Managers then create gangs on
listed tiers only.

## Slots and members

**Slots are a hard ceiling**, owner included. A gang cannot exceed the slots it has
been given, and slots only go up: cutting them would mean choosing who to throw
out. One person belongs to one gang. Owners add and remove their own members with
\`/prio\`; managers can do it for any gang with the \`gang:\` option.

The owner cannot be removed. Hand the gang to another member with
\`/gang transfer\` first. When a member leaves the Discord server, their slot is
freed. If the owner leaves, the gang stays and is flagged so you can hand it over.

## Strikes

A strike needs a reason, which is sent to the gang owner. Strikes expire after the
days you choose, or your server's default expiry, or never. When a gang reaches
your strike threshold, Braven posts one alert in the gang log (mentioning your
alert role, if set). It never acts on its own: what happens next is your call.

## The gang log

Every gang change is posted to the log channel: gangs created, renamed, given
slots, moved tier, handed over and deleted; members in, out and leaving; strikes
given and voided; and threshold alerts.

## On the dashboard

Under **FiveM** in your server's dashboard: **Gangs** lists every gang and who is
in which, **Gang strikes** is the server-wide strike log, **Gang settings** holds
the tiers and rules, and **Gang activity** is the history. Open a gang to edit it,
manage members and strikes, or fix its roles.`,
  },
  {
    path: "engagement/announcements.mdx",
    title: "Scheduled announcements",
    description: "Recurring and one-off messages posted on a schedule.",
    plan: "Pro",
    commands: ["schedule"],
    body: `\`\`\`
/schedule add channel:#announcements message:Server restarts in 10 minutes cadence:daily time:17:50
\`\`\`

Four cadences: **once**, **every N minutes**, **daily** and **weekly**.

## Everything is UTC

Times are UTC and every reply says so. Braven does not guess at your local timezone,
because a schedule that silently drifts twice a year with daylight saving is worse
than one you convert once.

## After downtime

If the bot is down when an announcement was due, it does **not** fire a burst of
catch-up posts when it comes back. It moves to the next real occurrence. Missing one
announcement is much cheaper than sending twenty at once.`,
  },
  {
    path: "engagement/birthdays.mdx",
    title: "Birthdays and anniversaries",
    description:
      "Birthday greetings, a role for the day, and staff anniversaries.",
    plan: "Elite",
    commands: ["birthday"],
    body: `Members add their own birthday with \`/birthday set\`. Admins configure where
greetings post with \`/birthday setup\`.

<Callout title="No year is ever stored">
  A month and a day is all a greeting needs. A full date of birth is personal data
  with a real cost to holding, and Braven has no reason to hold it. If you want
  "turns 21 today", the answer is no.
</Callout>

## Staff anniversaries

Counted from the first day Braven saw somebody holding a staff role. That means your
first anniversaries land a year after installing Braven, not a year after the person
was actually promoted — which is honest, rather than inventing a date.

## The birthday role

Applied for the day and removed the next, so nobody is still wearing it a week later.`,
  },
  {
    path: "engagement/giveaways-polls.mdx",
    title: "Giveaways and polls",
    description: "Run a giveaway with role requirements, or ask the community.",
    commands: ["giveaway", "poll"],
    body: `**Polls** are free. \`/poll\` asks a question with up to 25 options and live results.
One vote per member, changeable.

**Giveaways** are Pro. Set a duration, a number of winners, and optionally require a
role to enter or give boosters bonus entries. Braven draws automatically when it
ends, and can reroll if a winner does not claim.`,
  },
  {
    path: "engagement/messages.mdx",
    title: "Sticky messages and keywords",
    description:
      "Keep a message at the bottom of a channel, or reply when a keyword appears.",
    plan: "Pro",
    commands: ["stickymessage", "keyword"],
    body: `**Sticky messages** stay at the bottom of a channel as people talk. Braven reposts
and deletes the old copy — posting before deleting, so there is never a moment where
the sticky does not exist.

**Keyword responses** reply automatically when a message matches. Match on a whole
word, anywhere in the message, or exactly. Each keyword has its own cooldown so a
busy channel does not turn into a bot conversation.`,
  },
  {
    path: "account/billing.mdx",
    title: "Billing",
    description: "Subscribing, changing plan, invoices and cancelling.",
    commands: ["subscribe", "plan", "referral"],
    body: `\`/subscribe\` gives you a checkout link for this server. Billing is **per server** —
each one is subscribed separately.

## Prices

| Plan | Price |
| --- | --- |
| Free | Free forever, no card |
| Pro | $10 a month per server |
| Elite | $25 a month per server |

Both paid plans are billed monthly and can be cancelled any time. There is no
yearly plan.

## Managing an existing subscription

\`/subscribe\` again opens the Stripe billing portal, where you can change plan, update
your card, download invoices and cancel. Braven never sees your card details.

## Cancelling

Your plan runs to the end of the period you have paid for, then drops to free.
Nothing is deleted — see [plans](/docs/account/plans).

## Failed payments

Paid features keep working for three days after a failed payment, so a declined card
does not take down your ticket system mid-shift.

## Referrals

\`/referral\` creates a code. FiveM runs on community recommendations, and the credit
goes to whoever referred the server.`,
  },
  {
    path: "account/branding.mdx",
    title: "Branding",
    description: "Match Braven to your server: colour, footer and nickname.",
    plan: "Elite",
    commands: ["branding", "embed"],
    body: `Set an accent colour and footer used across every embed Braven sends, so it looks
like part of your server rather than a third-party bot.

Individual [panels](/docs/tickets/panels) can override the colour, which is how one
panel can look different without losing branding everywhere else.

\`/embed\` builds a standalone embed — announcements, rules, anything — using the same
builder. That one is free on every plan.`,
  },
  {
    path: "account/api.mdx",
    title: "API and custom instances",
    description:
      "A read API for your server, and running Braven under your own bot application.",
    plan: "Elite",
    commands: ["api-key", "instance"],
    body: `## The API

\`/api-key create\` issues a token scoped to your server. The token decides the server
— there is no way to read another server's data with it.

Read-only, covering tickets, duty sessions and player records. Useful for a website
that shows staff activity, or for tying Braven's records to your own systems.

Keys are stored hashed. If you lose one, revoke it and make another; it cannot be
shown to you a second time.

## Custom instances

\`/instance\` runs Braven under **your own** Discord application — your name, your
avatar, your bot tag. Members never see the word Braven.

The token is encrypted at rest and never returned by the dashboard. The instance
serves exactly one server: anything arriving from elsewhere is ignored.`,
  },
];

/** The heading and table for each command, or nothing for a name not in the manifest. */
function commandReference(names) {
  const parts = [];
  for (const command of names.map((name) => byName.get(name)).filter(Boolean)) {
    parts.push(`### \`/${command.name}\``, "", command.description, "");
    if (command.subcommands.length === 0) continue;
    parts.push("| Subcommand | What it does |", "| --- | --- |");
    for (const sub of command.subcommands) {
      const rows = sub.subs
        ? sub.subs.map((inner) => [`${sub.group} ${inner.name}`, inner])
        : [[sub.name, sub]];
      for (const [name, { description }] of rows) {
        parts.push(`| \`/${command.name} ${name}\` | ${description} |`);
      }
    }
    parts.push("");
  }
  return parts;
}

/** The sections of getting-started/commands.mdx, which lists every command. */
const COMMAND_SECTIONS = [
  [
    "Setup and configuration",
    [
      "setup",
      "modules",
      "branding",
      "embed",
      "plan",
      "subscribe",
      "referral",
      "api-key",
      "instance",
    ],
  ],
  ["Tickets", ["panel", "ticket", "tickets", "ticketconfig"]],
  [
    "Staff management",
    [
      "duty",
      "activity",
      "leaderboard",
      "quota",
      "infraction",
      "loa",
      "form",
      "application",
      "feedback",
      "staff",
    ],
  ],
  [
    "Members and roles",
    [
      "autoroles",
      "stickyroles",
      "rolemanager",
      "role",
      "selfroles",
      "welcome",
      "booster",
      "verification",
      "suggest",
      "suggestion",
    ],
  ],
  [
    "Moderation",
    [
      "mod",
      "voice",
      "lockdown",
      "mass-ban",
      "automod",
      "raid",
      "record",
      "mass-unban",
      "antinuke",
      "logging",
    ],
  ],
  [
    "FiveM",
    [
      "fivem",
      "statschannel",
      "restarts",
      "tebex",
      "banevidence",
      "sitstracker",
      "checksits",
      "checkall",
      "wipesits",
      "gangpriority",
      "gang",
      "prio",
      "strike",
    ],
  ],
  [
    "Engagement",
    [
      "stickymessage",
      "keyword",
      "poll",
      "giveaway",
      "level",
      "rank",
      "xp",
      "schedule",
      "birthday",
      "vanityroles",
      "guildtagrewards",
      "statusblacklist",
    ],
  ],
];

const COMMANDS_INTRO = `Braven has ${manifest.length} commands. You will use about six of them.

This page is generated from the bot's own command definitions, so it is always
exactly what is registered in your server — not a list somebody forgot to update.

<Callout title="Not seeing a command?">
  Three reasons, in order of likelihood: the **module is switched off**
  (\`/modules view\`), your **plan does not include it** (\`/plan\`), or Discord has
  not finished syncing — new commands can take up to an hour to appear globally.
</Callout>

Most commands need **Manage Server**. The exceptions are the ones members are
meant to use: \`/suggest\`, \`/rank\`, \`/xp\`, \`/birthday set\`, \`/checksits\`,
\`/staff upvote\` and the ticket buttons themselves.`;

let written = 0;
for (const page of PAGES) {
  const parts = [
    "---",
    `title: ${page.title}`,
    // Quoted: a description containing a colon is invalid YAML unquoted.
    `description: ${JSON.stringify(page.description)}`,
    "---",
    "",
  ];

  if (page.plan) {
    parts.push(
      `<Callout>This is a **${page.plan}** feature. \`/subscribe\` to enable it.</Callout>`,
      "",
    );
  }

  parts.push(page.body, "");

  // The command tables are generated so a renamed subcommand shows up as a docs
  // diff rather than a page that quietly lies.
  const reference = commandReference(page.commands);
  if (reference.length > 0) parts.push("## Commands", "", ...reference);

  writeFileSync(`content/docs/${page.path}`, parts.join("\n"));
  written += 1;
}

writeFileSync(
  "content/docs/getting-started/commands.mdx",
  [
    "---",
    "title: Commands",
    "description: Every Braven command, grouped by what it does. Generated from the bot itself, so it cannot drift.",
    "---",
    "",
    COMMANDS_INTRO,
    "",
    ...COMMAND_SECTIONS.flatMap(([title, names]) => [
      `## ${title}`,
      "",
      ...commandReference(names),
    ]),
  ].join("\n"),
);
written += 1;

// A command nobody documented is a command nobody can find.
const placed = new Set(COMMAND_SECTIONS.flatMap(([, names]) => names));
const unplaced = manifest.filter(({ name }) => !placed.has(name));
if (unplaced.length > 0) {
  console.error(
    `UNPLACED COMMANDS: ${unplaced.map(({ name }) => name).join(", ")}. Add them to COMMAND_SECTIONS.`,
  );
  process.exitCode = 1;
}

console.log(`wrote ${written} pages`);
