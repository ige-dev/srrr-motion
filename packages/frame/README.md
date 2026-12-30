# [<img src="https://cdn.jsdelivr.net/npm/srrr-motion@0.7.1/brand/srrr-npm.svg" width="200" height="60" alt="srrr-motion">](https://srrr-motion.vercel.app/)

[Documentation](https://srrr-motion.vercel.app/) · [Playground](https://srrr-motion.vercel.app/playground) · [API reference](https://srrr-motion.vercel.app/api) · [한국어](https://github.com/ige-dev/srrr-motion/blob/main/README.ko.md) · [Issues](https://github.com/ige-dev/srrr-motion/issues)

**srrr-motion** brings familiar iOS and Android interactions to the web. Drag a bottom sheet between heights, swipe a row to reveal actions or build a custom animation with the same springs and gestures.

[![A draggable trip sheet, a swipe action and a spring response in srrr-motion](https://raw.githubusercontent.com/ige-dev/srrr-motion/main/assets/interactions.png)](https://srrr-motion.vercel.app/playground)

**Try it before installing.** Drag the sheet in the [playground](https://srrr-motion.vercel.app/playground), then adjust **Damping** and release it again. Select **Code** to see and copy the TSX for your settings.

Explore the [official documentation](https://srrr-motion.vercel.app/) for step-by-step guides, [working examples](https://srrr-motion.vercel.app/examples) and a [style studio](https://srrr-motion.vercel.app/styling) where you can change colors, corners and handles.

## Install

```sh
npm i srrr-motion
```

Use matching versions of React and React DOM (18.3.1 or 19.x). npm installs the Motion peer by default. If automatic peers are disabled, add `motion` (≥12.23 and <16). Styles are automatic. Standalone components work without a provider or a CSS import.

**Testing a local build?** Place `srrr-motion.tgz` next to your app’s `package.json` and run `npm i ./srrr-motion.tgz`. Both installations use the same imports.

## Your first bottom sheet

Paste this into `app/page.tsx` in Next.js or use it as a regular React component.

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Trip() {
  return (
    <BottomSheet
      label="Day trip"
      trigger="Show itinerary"
      snapPoints={[0.4, 0.9]}
      handleLabel="Sheet height"
      footer={<FrameClose>Done</FrameClose>}
    >
      <h2>Seoul</h2>
      <p>09:00 · Coffee in Seongsu</p>
      <p>11:00 · Seoul Forest</p>
    </BottomSheet>
  );
}
```

Select **Show itinerary** to open the sheet at 40% of the available height. Drag the handle up to reach 90% or focus it and press ↑. **Done** closes the sheet and returns focus to the trigger.

In the Next.js App Router, this page stays a Server Component. srrr handles gestures, scrolling and focus inside a client boundary. For state, callbacks or hooks, add `"use client"` to the interactive component.

## Pick an import

| Import               | Use it for                                     | In Next.js                                             |
| -------------------- | ---------------------------------------------- | ------------------------------------------------------ |
| `srrr-motion`        | Ready-made panels, controls and scrolling      | Render from a Server Component with serializable props |
| `srrr-motion/motion` | Springs, gestures and transitions you control  | Call hooks inside a Client Component                   |
| `srrr-motion/core`   | Values, curves and geometry without DOM access | Run calculations on the server or in the browser       |

## Choose your starting point

| What you’re building                            | What to use                                         |
| ----------------------------------------------- | --------------------------------------------------- |
| A panel or dialog                               | `BottomSheet`, `Modal`, `Drawer` or `Frame`         |
| A reply above the on-screen keyboard            | `footer` and `keyboardBehavior`                     |
| A thumbnail that becomes a detail view          | `useHero`                                           |
| A hint, notification or popover                 | `useFade`, `useFadeUp` or `useZoomUpDown`           |
| An inbox or playlist                            | `SwipeActions`, `ReorderList` and `PullToRefresh`   |
| A filter or scrolling list                      | `SegmentedControl` and `ScrollArea`                 |
| A custom dialog with your own layout            | `MotionFrame` or `useMotionFrame`                   |
| A draggable carousel or a surface with momentum | `useSnapMotion` or `usePanMotion`                   |
| A custom renderer or a server-side calculation  | `createSpring`, `createInertia` and `releaseTarget` |

## Feedback and time selection

**Requires 0.7.0 or later.** If your installed version is older, try the [local archive](https://srrr-motion.vercel.app/installation#local). Set `trigger` to a button label to use a component directly from a server page. To call the hooks from different screens, wrap their shared layout in [`SrrrMotionProvider`](https://srrr-motion.vercel.app/srrr-motion-provider) once. Select a component below for its live demo and code.

| Interaction | Component | Hook |
| --- | --- | --- |
| Text-only message at the top | [`Toast`](https://srrr-motion.vercel.app/toast) | `useToast` |
| Bottom message with an Undo button | [`Snackbar`](https://srrr-motion.vercel.app/snackbar) | `useSnackbar` |
| Floating question, retry or success check | [`Confirm`](https://srrr-motion.vercel.app/confirm) | `useConfirm` |
| Validate text and time fields | [`Dialog`](https://srrr-motion.vercel.app/dialog) | `useDialog` |
| Choose a time in a sheet or inline | [`TimePicker`](https://srrr-motion.vercel.app/time-picker) · `TimeWheel` | `useTimePicker` |

Custom toast icons align with the first line of text. Long messages wrap without a visible scrollbar. If a toast or snackbar runs out of room, scroll the text to read the rest. Use `duration: 0` to keep it open until dismissed.

This example saves a time in this browser after you confirm. Cancel to keep the previous time or choose Undo to restore it. The example uses browser storage only.

```tsx
"use client";

import { SrrrMotionProvider, useFeedback } from "srrr-motion";

function Reminder() {
  const { pickTime, confirm, snackbar } = useFeedback();

  async function edit() {
    const time = await pickTime({ defaultValue: "08:30" });
    if (!time) return;

    const previous = localStorage.getItem("reminder");
    const saved = await confirm({
      title: "Save this time?",
      description: time,
      onConfirm: () => localStorage.setItem("reminder", time),
      successMessage: "Time saved",
    });
    if (!saved) return;

    snackbar("Reminder time saved", {
      duration: 6000,
      action: {
        label: "Undo",
        onClick() {
          if (localStorage.getItem("reminder") !== time) return;
          if (previous === null) localStorage.removeItem("reminder");
          else localStorage.setItem("reminder", previous);
        },
      },
    });
  }

  return <button onClick={edit}>Set a reminder</button>;
}

export default function App() {
  return (
    <SrrrMotionProvider
      lang="en"
      sound={{ volume: 0.28 }}
      haptics
      theme={{ fontFamily: "inherit", buttonRadius: 999, fieldRadius: 20 }}
      themes={{
        confirm: { accent: "#20784e", radius: 32, successSize: 86 },
        snackbar: { surface: "#18231f", color: "white", radius: 28 },
      }}
    >
      <Reminder />
    </SrrrMotionProvider>
  );
}
```

The time wheel offers every minute from `00:00` to `23:59`. Pass `hourCycle={12}` for AM/PM. Add `time` to a `Dialog` to include the same wheel. Read the submitted value with `form?.get("time")`. Both displays return `HH:mm`. Use `theme.selection` to change the selected row from its default `#eee`.

`pickTime()` returns an `HH:mm` string on Done and `null` on cancel. An inline `TimeWheel` applies the new value as you scroll.

`Confirm` floats above the bottom edge by default. Tap the check to save. Return `false` or throw from `onConfirm` to offer a retry. Use `placement="center"` or `placement="bottom"` to block interaction with the page.

Use `theme` for shared settings and `themes.confirm` or `themes.snackbar` for one component. A request overrides only the theme keys it supplies. With the settings above, `snackbar("Reminder time saved", { theme: { radius: 18 } })` keeps the dark surface and white text while changing the corners to 18px.

[Provider defaults](https://srrr-motion.vercel.app/srrr-motion-provider#options) · [Hook results and cancellation](https://srrr-motion.vercel.app/srrr-motion-provider#calls) · [Theme examples](https://srrr-motion.vercel.app/srrr-motion-provider#theme)

Only `Toast`, `Snackbar` and `Confirm` play a sound when you explicitly set `status="success"` or `status="error"`. A toast has no default icon. Messages without a status, `info`, `loading`, confirmation questions, forms and refreshes stay silent. Use `sound={false}` to mute result sounds and `haptics={false}` to disable error vibration separately. Safari on iOS has no web vibration API. See the [feedback guide](https://github.com/ige-dev/srrr-motion/blob/main/packages/frame/GUIDE.md) for queues, form values, clock limits and themes.

## Tune the look and feel

Start with `theme`. Set `headerPadding`, `bodyPadding` and `footerPadding` separately. The bottom sheet handle defaults to `#ccc`. Change it with `theme.handleColor` and adjust its size with `handleLength` and `handleThickness`. Use `styles` or `classNames` only for additional overrides.

Spread `{...motionPresets.ios}` or `{...motionPresets.android}` onto a sheet. The iOS profile projects the release velocity to choose a stop. Android moves one stop at a time. Choose either on any device. These are web presets with no OS detection.

```tsx
import { BottomSheet, FrameClose, motionPresets } from "srrr-motion";

export default function Places() {
  return (
    <BottomSheet
      {...motionPresets.ios}
      label="Saved places"
      trigger="Saved places"
      variant="floating"
      handle={{ size: 44 }}
      handleLabel="Close saved places"
      theme={{ radius: 28, surface: "#fff", color: "#18231e" }}
    >
      <h2>Seoul Forest</h2>
      <FrameClose>Close</FrameClose>
    </BottomSheet>
  );
}
```

- `handle={false}` removes the grip and its space. `handle={{ indicator: false }}` keeps the drag area.
- Click or tap the backdrop to close a `Modal`, `BottomSheet` or `Drawer` by default. Set `closeOnBackdrop={false}` to keep it open and still allow Escape.
- Scrollbars use a neutral system color. Preset panels use a black overlay at 40% opacity. Change them independently with `theme.scrollbarColor` and `theme.backdrop`. `MotionFrame` keeps the native backdrop unless you set `theme.backdrop`.
- SimpleBar loads when content overflows. Use `scrollbar="native"` to keep the browser scrollbar. Keyboard controls and the system’s reduced-motion setting are supported.

When you dismiss a sheet or drawer, the backdrop starts fading with the panel. Use `exitSpring={{ stiffness: 480, damping: 40 }}` to tune just the exit. Let the panel finish closing before replacing the page.

## Close before following a link

```tsx
import { Drawer, FrameClose } from "srrr-motion";

export default function Menu() {
  return (
    <Drawer
      label="My menu"
      trigger="Open menu"
      side="left"
      handleLabel="Close menu"
      theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360 }}
      footer={<FrameClose>Close</FrameClose>}
    >
      <a href="/profile">Profile</a>
    </Drawer>
  );
}
```

A regular same-tab link waits for exit and focus restoration. New tabs, downloads and cancelled clicks keep their usual behavior. Use `closeOnNavigate={false}` to opt out. For Next.js `Link`, see the [navigation example](https://srrr-motion.vercel.app/drawer#links) for `onNavigate` and `closeThen`.

## Build your own animation

Try the [shared element transition](https://srrr-motion.vercel.app/hero) or [fade and zoom demos](https://srrr-motion.vercel.app/fade-zoom). With `useHero`, `useFade`, `useFadeUp` and `useZoom`, pass `show` into the hook and render while `effect.present` is true. `fromOpacity` sets the entry value. An exit fades from the current opacity down to zero. `useZoom` and `useZoomUpDown` are the same hook.

The hooks in `srrr-motion/motion` work with your own markup. Move this dot, then reverse it before it settles. The animated value goes straight to Motion without setting React state on every frame.

```tsx
"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function SpringDot() {
  const { value, start } = useNativeMotion(0);

  return (
    <div>
      <motion.div
        aria-hidden
        style={{ x: value, width: 20, height: 20, borderRadius: 10, background: "#288858" }}
      />
      <button onClick={() => start(120)}>Move</button>
      <button onClick={() => start(0)}>Return</button>
    </div>
  );
}
```

For a custom rendering loop, import `createSpring` from `srrr-motion/core`. Calling `createSpring({ from: 0, to: 1 }).sample(120)` returns the position and completion state after 120 ms. The core works without React or a browser.

[Explore all examples](https://github.com/ige-dev/srrr-motion/blob/main/packages/frame/GUIDE.md) for controlled state, custom handles, keyboard reordering, motion sequences and compatibility notes.

## Typing in a panel

Place a reply input in `footer` and keep the messages in the scrolling body. The default `keyboardBehavior="auto"` raises a sheet within the visible screen. Use `"expand"` for a full-height conversation or `"resize"` to preserve the snap ratio. `"none"` leaves keyboard adjustments to your app. The selected snap index stays intact.

Forms wait for a tap or Tab by default. Use `initialFocus="input"` for a search dialog or `initialFocus="dialog"` to focus the panel. On close, the library restores the page position and briefly corrects late keyboard scrolling. Your next tap, wheel event or key press ends recovery. In a custom `MotionFrame`, wrap long fields in a bounded `ScrollArea` and put the action buttons after it.

The panels follow the visible viewport and any keyboard rectangle the browser reports. Keep the browser’s keyboard policy and avoid a second bottom offset. In a custom renderer, pass `screenWidth: window.screen.width` to `resolveKeyboardViewport` along with the keyboard rectangle to account for a screen cutout in landscape.

On a phone, open the [keyboard demo](https://srrr-motion.vercel.app/keyboard#device) and tap a reply or address field. Close the panel to check peak shift, panel dip and minimum gap. Expand **Keyboard movement details** to compare the measured article and header coordinates with the estimated on-screen movement. A short flash may fall between frames. Check a screen recording as well. Closing restores focus to the trigger. Tab and arrow keys work without a default focus outline.

For the full implementation, see the [keyboard guide](https://srrr-motion.vercel.app/keyboard).

## Common questions

| What happened?                            | What to check                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| The fade ends abruptly.                   | Render while `effect.present` is true, attach `effect.ref` and pass visibility into the hook. For `useHero`, keep the source mounted. |
| A fixed gap appears above the keyboard.   | Use a single keyboard offset. Remove any extra app-level lift or set `keyboardBehavior="none"` if the app handles it.                 |
| A Next.js route replaces the open drawer. | For a router link, cancel `onNavigate` and use `closeThen(() => router.push(href))` inside the panel.                                 |
| A gesture is hard to use.                 | Provide a labeled close button and a keyboard or tap alternative. Test with reduced motion enabled.                                   |

For an issue, include the OS, browser, package version, panel type and a minimal example with sample data. Never paste passwords, tokens or personal form values.

## Run the docs locally

From the repository root with Node.js 22.18 or later, run the following commands.

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:3210` for English or `/ko` for Korean. Start with the playground, then try the style studio and the spring explorer. Run `npm run pack:local` to build the local archive separately.

### Test over Wi-Fi

```sh
npm run build
npm run start:lan
```

On a phone connected to the same trusted network, open the printed address and go to `/keyboard#device`. Check the space below a field and the page offset while opening and closing the keyboard. If multiple adapters are available, run `npm run start:lan -- <computer Wi-Fi IPv4 address>`. Use sample data on this HTTP preview. Press Ctrl+C to stop sharing.

**Maintainer** · [MehMeh](https://www.npmjs.com/~mehmeh-moontaera)  
**License** · UNLICENSED
