# srrr-motion guide

[Quick start](./README.md) · [한국어](./GUIDE.ko.md)

Install with `npm i srrr-motion` and pick an example. Server Components can render panels and call the functions from `srrr-motion/core`. Examples that use state, browser events or motion hooks include `"use client"`.

## Choose a starting point

| I want to… | Use |
| --- | --- |
| Drag a panel up from the bottom or show a list of actions | `BottomSheet` |
| Ask for a decision in a centered dialog | `Modal` |
| Slide a menu in from the left or right | `Drawer` |
| Close a menu before navigation | `closeOnNavigate` · `closeThen` |
| Choose a placement and assemble pinned sections | `Frame` |
| Keep a reply field above the on-screen keyboard | `footer` · `keyboardBehavior` |
| Expand an image from a thumbnail and return it | `useHero` |
| Fade, lift or scale a notification | `useFade` · `useFadeUp` · `useZoomUpDown` |
| Design a custom spring dialog in a server page | `MotionFrame` |
| Bring my own markup and control the motion in React | `useMotionFrame` |
| Animate a number for a completely custom effect | `useNativeMotion` |
| Swipe between cards or reveal a fixed action | `useSnapMotion` |
| Pan a scene or a timeline with momentum | `usePanMotion` |
| Run multiple steps with delays | `useNativeMotion` → `sequence` |
| Add a scroll region inside a custom screen | `ScrollArea` |
| Reorder a playlist by touch or keyboard | `ReorderList` · `useReorder` |
| Reveal row actions without blocking vertical scroll | `SwipeActions` |
| Fetch fresh data at the top of a list | `PullToRefresh` · `usePullToRefresh` |
| Animate one choice among a short list | `SegmentedControl` |
| Use the same math with my own rendering loop | `srrr-motion/core` |

## First sheet in Next.js

Paste this into `app/page.tsx`. The trigger opens the sheet at 40% of the available height. Drag the grip upward to reach 90%. The body scrolls independently.

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <BottomSheet
      label="Track info"
      trigger="Open bottom sheet"
      snapPoints={[0.4, 0.9]}
      handleLabel="Sheet height"
    >
      <h2>Violet Horizon</h2>
      <p>srrr Studio</p>
      <FrameClose>Close</FrameClose>
    </BottomSheet>
  );
}
```

Standalone components work without a stylesheet import or a provider. The main package entry resolves layout and theme in Server Components. An internal Client Component handles browser interactions. Pass JSX through `children`, `header` and `footer`. Put state, event callbacks and hooks in a file beginning with `"use client"`.

Closed panels emit only their trigger during server rendering. `defaultOpen` includes the panel markup. The browser displays the native dialog and moves focus during hydration. Avoid choosing initial values from `window`.

## Theme and handle

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function FloatingCard() {
  return (
    <BottomSheet
      label="Listening session"
      trigger="Open card"
      variant="floating"
      inset={14}
      handle={{ size: 36, placement: "overlay" }}
      theme={{
        surface: "#17152a", color: "white", radius: 28,
        handleColor: "#b8aaff", backdrop: "rgb(16 12 32 / 55%)",
        handleLength: 52, handleThickness: 5,
        bodyPadding: "40px 24px 24px",
      }}
    >
      <h2>Violet Horizon</h2>
      <FrameClose>Close</FrameClose>
    </BottomSheet>
  );
}
```

Use `variant="attached"` for a sheet at the screen edge. `floating` leaves a gap and rounds all four corners. `actions` separates the footer and hides the handle by default. Only bottom placement supports actions. The default insets are 0, 16 and 10 CSS pixels. Setting a positive `inset` alone chooses floating.

| `handle` | Result |
| --- | --- |
| `false` | Remove both the handle and its reserved space. |
| `true` | Show the default bar when dragging is enabled. |
| `{{ size: 44 }}` | Set a 44px touch target. The visible bar keeps its size. |
| `{{ indicator: false }}` | Keep the hit area and keyboard access. Hide only the bar. |
| `{{ placement: "overlay" }}` | Overlap the content. Keep controls clear of the touch target. |
| `{{ indicator: <span>•••</span> }}` | Replace the bar with a decorative node. |

Drawer grips always sit on the side and `size` controls their width. Set `draggable={false}` to turn off gestures entirely. With the grip removed, a draggable header still works. When using multiple heights, supply alternative resize buttons if the grip is hidden.

### Share one theme

Start with `theme`. Pass a plain object from a Server Component, or share a typed preset across a sheet, drawer and modal. A number is a CSS pixel length unless the option says otherwise. Use a CSS length such as `"24rem"` for a relative size.

| Option | What changes |
| --- | --- |
| `surface`, `color`, `accent`, `backdrop` | Panel, text, controls and the layer behind the panel. |
| `width`, `radius`, `border`, `shadow` | Shape and elevation. Keep the width inside the viewport. |
| `padding`, `lineHeight` | Default spacing and text rhythm. A numeric line height is a unitless multiplier. |
| `headerPadding`, `bodyPadding`, `footerPadding` | Change one section without changing the others. |
| `handleColor`, `handleLength`, `handleThickness`, `handleRadius` | Style the visible indicator. The bottom sheet bar defaults to `#ccc`. Set `handle.size` separately for touch. |
| `safeBottom`, `actionGap`, `divider` | Minimum bottom clearance, action group spacing and divider color. |
| `scrollbarColor` | Custom scroll thumb color. The default is neutral. |

```tsx
import { BottomSheet, FrameClose, type FrameTheme } from "srrr-motion";

const menu = {
  surface: "#1b1930",
  color: "white",
  width: 360,
  radius: 16,
  safeBottom: 8,
  actionGap: 12,
  divider: "#ffffff36",
  lineHeight: 1.6,
  footerPadding: 4,
} satisfies FrameTheme;

export default function TrackMenu() {
  return (
    <BottomSheet label="Track menu" trigger="Open menu"
      variant="actions" theme={menu}
      footer={<FrameClose>Cancel</FrameClose>}>
      <FrameClose>Play next</FrameClose>
      <FrameClose>Save track</FrameClose>
    </BottomSheet>
  );
}
```

**Optional CSS.** Pass inline overrides with `styles` or target parts with `classNames`. Keys are `trigger`, `layer`, `backdrop`, `panel`, `handle`, `indicator`, `header`, `body` and `footer`. The panel shortcuts are `style` and `className`. The default rules live in the `srrr` CSS layer, so regular app classes can override them. Reserve panel transforms and backdrop opacity for the animation.

### Separate action groups

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Actions() {
  return (
    <BottomSheet
      label="Track actions"
      trigger="Open actions"
      variant="actions"
      theme={{ color: "#165acf", radius: 18 }}
      footer={<FrameClose>Cancel</FrameClose>}
    >
      <FrameClose>Play next</FrameClose>
      <FrameClose>Add to queue</FrameClose>
    </BottomSheet>
  );
}
```

These buttons dismiss the demo. In a Client Component, add an `onClick` handler to a `FrameClose` to perform a task. Calling `preventDefault()` keeps the frame open.

## Close before following a link

```tsx
import { Drawer, FrameClose } from "srrr-motion";

export default function Menu() {
  return (
    <Drawer label="My menu" trigger="Open menu" side="left"
      theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360 }}
      footer={<FrameClose>Close</FrameClose>}>
      <a href="/profile">Profile</a>
    </Drawer>
  );
}
```

A regular same-tab link waits for exit and focus restoration. New tabs, downloads and cancelled clicks keep their usual behavior. Use `closeOnNavigate={false}` to opt out.

For Next.js App Router, use `onNavigate` to delay the router call until the exit completes. Place the link component inside the panel so `useFrame()` can reach it. For a custom `useMotionFrame` dialog, use the `closeThen` returned by the hook. Keep a controlled panel mounted until `onAfterClose`.

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Drawer, FrameClose, useFrame } from "srrr-motion";

function ProfileLink() {
  const router = useRouter();
  const { closeThen } = useFrame();
  const href = "/profile";
  return (
    <Link href={href} onNavigate={(event) => {
      event.preventDefault();
      closeThen(() => router.push(href));
    }}>
      My profile
    </Link>
  );
}

export default function AccountMenu() {
  return (
    <Drawer label="Account" trigger="Open account" side="left"
      footer={<FrameClose>Close</FrameClose>}>
      <ProfileLink />
    </Drawer>
  );
}
```

## On-screen keyboard

Use `footer` for a reply field, keep the conversation in the body and choose a snap point for the initial height. The input stays mounted while the available space changes.

```tsx
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Comments() {
  return (
    <BottomSheet
      label="Comments"
      trigger="Open comments"
      snapPoints={[0.62, 0.96]}
      keyboardBehavior="auto"
      header={<FrameClose>Done</FrameClose>}
      footer={
        <input
          aria-label="Your reply"
          placeholder="Write a reply…"
          style={{ width: "100%", boxSizing: "border-box", fontSize: 16 }}
        />
      }
    >
      {Array.from({ length: 24 }, (_, index) => (
        <p key={index}>Comment {index + 1}</p>
      ))}
    </BottomSheet>
  );
}
```

| keyboardBehavior | Result |
| --- | --- |
| `auto` (default) | Lift the sheet and preserve its resting height where possible. |
| `expand` | Fill the available height of a bottom sheet during editing. |
| `resize` | Apply the snap ratio to the remaining height, keeping room for the field. |
| `none` | Opt out of viewport measurement and automatic scroll correction. |

### Choose when the keyboard opens

The default `initialFocus="auto"` focuses the dialog itself when it contains a text editor. A tap or Tab moves into the form. Use `initialFocus="input"` in a search panel to request the first enabled editor, or `initialFocus="dialog"` for a reading panel. The browser controls whether it can show a software keyboard. Container-scoped panels leave page focus alone.

Place chat history in the body and the message field in `footer`. The layer remembers the page position before opening. It protects that position while the browser pans the field into view and while the keyboard settles after close. A subsequent tap, wheel or key input hands scrolling back to the reader. When routing from a panel, use `closeThen` to start navigation after cleanup.

**Editing several lines.** If a landscape keyboard leaves less space than a textarea needs, the field can scroll internally. Typing at the end follows the last line. Editing in the middle keeps the caret in place. The original size constraints return when space is available. Keep a single input mounted and wait for composition to finish before submitting with Enter.

**Test on a phone.** In the repository run `npm run build`, then `npm run start:lan`. Connect both devices to the same trusted Wi-Fi. Open the printed address with `/keyboard#device`. Type, switch fields, rotate, hide the keyboard and close the panel. Check that the gap below the focused field stays nonnegative and page shift returns to 0 px at the original orientation. The example reads geometry locally. Use test text.

**On iPhone.** When an iOS dialog has an editor, the library temporarily pins the page when possible. Compare the first tap with a second tap on the same field. After closing, expand **Keyboard movement details**. The document scroll or visual viewport offset can change while the article and header stay in place. Check the screen as well. A short movement can finish before the browser reports new coordinates.

For a separate page header with `position: fixed`, set `style={{ top: "var(--vf-viewport-top, 0px)" }}` to follow the page when iOS pans the visible window. Ordinary content and sticky headers move with the page automatically.

`Frame`, `Modal`, `Drawer`, `MotionFrame` and `useMotionFrame` also support keyboard avoidance. Snap sizing applies to bottom sheets only. The selected stop stays unchanged when the keyboard appears. A container stays within its parent. In a long form the active editor is revealed inside its scrollable ancestors. For a custom dialog, allow vertical scrolling and avoid oversized fixed minimum heights.

The input area follows the visual viewport, window resizes and available virtual keyboard rectangles. If the browser reports no change and exposes no rectangle, the library cannot locate a floating keyboard. Test rotation, switching fields, dismissal and text composition on target hardware. Try `/keyboard` locally.

Some phones report a new height only after the keyboard has moved. Compare the first tap with the next one. When a text keyboard arrives in one late step, the next touch in the same window size can use its measured height for up to one minute. New browser measurements take precedence. The size stays in memory on this page. No text is recorded. This early movement is skipped for keyboard navigation, numeric fields, reduced motion and zoom.

Keep the form mounted as the keyboard moves. Use `footer` for the composer and let the body scroll. When the fixed sections are taller than the space left in landscape, the stack becomes scrollable too. On touch screens, the built-in panels give text fields a default size of at least 16 CSS pixels. Your own CSS can override it. With `useMotionFrame`, you provide the field styles.

For a custom renderer, pass the measurements in CSS pixels to `resolveKeyboardViewport`. The result is relative to the layout viewport. Use its height directly, even when the browser reports both a smaller viewport and the keyboard's rectangle.

```tsx
import { resolveKeyboardViewport } from "srrr-motion/core";

const view = resolveKeyboardViewport({
  width: 390,
  height: 844,
  screenWidth: 390,
  scrollY: 600,
  visual: { width: 390, height: 520, offsetTop: 24, pageTop: 624 },
  keyboard: { x: 0, y: 544, width: 390, height: 300 },
});
// { top: 24, left: 0, width: 390, height: 520 }
```

In a browser, read `visual: window.visualViewport` and `scrollY: window.scrollY` together. In this example the visible top is 624px down the page and the page has scrolled 600px, so the panel moves 24px. These optional coordinates guard against an early `offsetTop` update while the keyboard opens. Built-in panels do this automatically.

If the page uses an overlay keyboard, include `screenWidth: window.screen.width`. For a keyboard spanning the layout, the helper uses its measured height when the reported top is too high. It accounts for a landscape cutout and keeps the reported coordinates for narrower floating keyboards and when zoomed in.

## Scroll a panel or a standalone list

Add enough content to overflow a `BottomSheet`, `Modal`, `Drawer`, `Frame` or `MotionFrame`. The browser owns scrolling, momentum and focus. The default `scrollbar="auto"` loads [SimpleBar Core](https://github.com/Grsmto/simplebar) on the first overflow. There is no extra CSS import. Your children stay mounted when a thumb appears.

| Mode | What happens |
| --- | --- |
| `auto` | Show the thumb during interaction, then fade it out. |
| `always` | Keep the thumb visible as long as there is overflow. |
| `native` | Keep the browser scrollbar and skip SimpleBar. |

Forced colors and failed chunk downloads keep native scrolling available. The thumb uses the system foreground at 38% opacity and the backdrop is black at 40%. Neither follows your accent color. Override either explicitly with `theme.scrollbarColor` or `theme.backdrop`. For your own container, use `--vf-scrollbar` and `--vf-scrollbar-opacity`. Give the scroll region a height or a maximum height so that it can overflow.

```tsx
import { ScrollArea } from "srrr-motion";

export default function Notes() {
  return (
    <ScrollArea label="Notes" scrollbar="always"
      style={{ maxHeight: 180 }}>
      {Array.from({ length: 24 }, (_, i) => (
        <p key={i}>Note {i + 1}</p>
      ))}
    </ScrollArea>
  );
}
```

Use `viewportRef` to read the inner element’s `scrollTop`. Set `scrollBehavior="expand-first"` on a sheet when you want the sheet to grow before its body starts moving. For a custom `MotionFrame`, give `styles.panel` an appropriate size and `overflow: "auto"`.

## Reorder with a handle

In a Client Component, give each item a stable key, a spoken label and a callback that saves the new array. A unique song title works here. For duplicate titles, use a persistent record ID.

```tsx
"use client";

import { useState } from "react";
import { ReorderList } from "srrr-motion";

export default function Playlist() {
  const [songs, setSongs] = useState(["Dawn", "Sunrise", "Noon"]);
  return (
    <ReorderList
      label="Play next" locale="en"
      items={songs}
      getKey={song => song}
      getLabel={song => song}
      onReorder={setSongs}
    />
  );
}
```

- Drag the handle near an edge to scroll the containing list. You can also tap a handle and then the destination.
- Press Space or Enter to lift. Arrow keys, Home and End move the preview. Press again to drop or Escape to cancel. Leaving the list cancels the move.
- `onReorder(next, { item, from, to })` runs once for a changed drop. The indices are zero-based. The original array is preserved.
- Use `axis="x"` for a horizontal list. `isDisabled` blocks lifting an item while allowing other rows to pass it. `locale="ko"` selects Korean announcements.

For custom rows, import `useReorder` from `srrr-motion/motion`. Spread `getItemProps` on each row, `getHandleProps` on a button and render `accessibility` once. Keep all items mounted in visual order.

```tsx
"use client";

import { useState } from "react";
import { useReorder } from "srrr-motion/motion";

export default function Stops() {
  const [items, setItems] = useState([
    { id: "park", name: "Park" },
    { id: "pier", name: "Pier" },
    { id: "hill", name: "Hill" },
  ]);
  const sort = useReorder({
    items, locale: "en",
    getKey: item => item.id,
    getLabel: item => item.name,
    onReorder: setItems,
  });

  return (
    <>
      <ul aria-label="Route">
        {items.map((item, i) => (
          <li key={item.id} {...sort.getItemProps(i)}>
            {item.name}
            <button {...sort.getHandleProps(i)}>Move</button>
          </li>
        ))}
      </ul>
      {sort.accessibility}
    </>
  );
}
```

## Feedback and time selection

A standalone component owns its trigger. Import it in a server page and pass plain values. The browser opens the panel on demand. Set `lang="ko"` for Korean labels. The English labels are the default.

```tsx
import { TimePicker, Toast } from "srrr-motion";

export default function Page() {
  return (
    <form>
      <TimePicker
        lang="en"
        name="start"
        trigger="Start time"
        defaultValue="09:30"
        min="08:00"
        max="20:00"
        step={5}
        minuteOptions={{ 12: [], 14: [0, 30] }}
        theme={{ radius: 24, selection: "#e0f3e9" }}
      />
      <Toast lang="en" trigger="Show toast" message="Saved" status="success" />
    </form>
  );
}
```

By default you can select any minute from `00:00` to `23:59`. The picker commits a 24-hour `HH:mm` string only on Done. Switch the display with `hourCycle={12}`. Use `TimeWheel` to apply changes immediately. Each hour starts at minute 0. The example disables noon and restricts 14:00 to two choices. An overnight range such as 22:00–02:00 works too. The server-safe `createTimeSlots` and `nearestTime` helpers in `srrr-motion/core` use the same rules. Invalid input and empty schedules throw a RangeError.

The selected row uses `#eee` by default. Set `theme.selection` to match your palette. Check the contrast with `theme.color` on a dark surface.

Drag either column, tap a nearby row or scroll with a mouse or trackpad. Fast wheel steps are combined for each frame. At an end stop, reversing moves back immediately. Tab switches columns, the arrow keys change the value, Home and End jump to the limits and Page Up and Page Down move five choices. [Try the time picker](https://srrr-motion.vercel.app/time-picker).

A floating `Confirm` uses a 28 px check inside a 44 px button. The error icon is 32 px and the success icon is 48 px. `theme.successSize` controls the size of the compact card.

### Add time to a dialog

Use `<Dialog time ... />` for the 24-hour wheel. Add `hourCycle={12}` to show AM/PM. Pass an object to `time` for the same options as `TimeWheel`. A field defaults to the name `time`. When using the hook, call `await dialog({ title: "Reminder", time: true })`. Both modes return local time without converting time zones. Midnight is `00:00` and noon is `12:00`.

```tsx
"use client";

import { Dialog } from "srrr-motion";

export default function Alarm({ save }: { save: (time: string) => void }) {
  return (
    <Dialog
      title="Reminder"
      trigger="Pick a time"
      time={{ name: "alarm", defaultValue: "18:30" }}
      hourCycle={12}
      onResult={form => {
        if (form) save(String(form.get("alarm")));
      }}
    />
  );
}
```

### Set up SrrrMotionProvider

Keep `app/layout.tsx` as a Next.js Server Component. Wrap the part of the app that shares notifications and prompts. Spread the same settings into other layouts if needed. Supply function props from a Client Component.

```tsx
import type { ReactNode } from "react";
import { SrrrMotionProvider, type SrrrMotionProviderProps } from "srrr-motion";

const settings: Omit<SrrrMotionProviderProps, "children"> = {
  lang: "en",
  sound: { volume: 0.28 },
  haptics: true,
  theme: { fontFamily: "inherit", buttonRadius: 999, fieldRadius: 20 },
  themes: {
    confirm: { accent: "#20784e", radius: 32, successSize: 86 },
    snackbar: { surface: "#18231f", color: "white", radius: 28 },
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SrrrMotionProvider {...settings}>{children}</SrrrMotionProvider>
      </body>
    </html>
  );
}
```

| Setting | Default | Example and effect |
| --- | --- | --- |
| `children` | Required | Wrap the components that call the hooks. The nearest provider owns their settings and queues. |
| `lang` | `"en"` | Use `"ko"` for Korean controls and time labels. Supply your own titles and messages. |
| `theme` | Component defaults | `{ buttonRadius: 16 }` sets the radius of feedback actions. Set the themes of sheets, modals and drawers on those components. |
| `themes` | Unset | Override `toast`, `snackbar`, `confirm`, `dialog` or `timePicker`. TimeWheel uses the timePicker settings. |
| `sound` | `true`, volume `0.34` | `{ success: false, volume: 0.2 }` plays only quiet error cues. A per-call sound replaces the full sound object. |
| `haptics` | `true` | Choose `false` to disable error vibration independently. A native bridge can take a callback that receives `"error"`. |
| `motion` | `"system"` | Respect reduced motion, or choose `"instant"` to skip transitions. |
| `spring`, `exitSpring` | Component defaults | Use `spring: { damping: 38 }` on entry and `exitSpring: { stiffness: 520 }` on exit. |

Use `theme` for shared settings and `themes.confirm` or `themes.snackbar` for one component. A request overrides only the theme keys it supplies. With the settings above, `snackbar("Archived", { theme: { radius: 18 } })` keeps the dark surface and white text while changing the corners to 18px.

[Provider defaults](https://srrr-motion.vercel.app/srrr-motion-provider#options) · [Hook results and cancellation](https://srrr-motion.vercel.app/srrr-motion-provider#calls) · [Theme examples](https://srrr-motion.vercel.app/srrr-motion-provider#theme)

`toast` and `snackbar` return handles to update or dismiss the message. `confirm` resolves to `true` for approval or `false` for cancellation. `dialog` returns `FormData` and `pickTime` returns an `HH:mm` string. Both return `null` for cancellation. With hooks, use the return value and omit `trigger`, `open` and `onResult`.

### Ask from any component

Place `<SrrrMotionProvider>{children}</SrrrMotionProvider>` inside your layout’s body. You can keep the layout on the server. In a client child, read all five methods with `useFeedback`, or import only `useToast`, `useSnackbar`, `useConfirm`, `useDialog` or `useTimePicker`. Each hook returns the corresponding function. Set the provider’s `lang` to match your application.

```tsx
"use client";

import { useFeedback } from "srrr-motion";

export default function Edit() {
  const { dialog, confirm, snackbar } = useFeedback();

  async function rename() {
    const previous = localStorage.getItem("name") ?? "";
    const data = await dialog({
      title: "Edit name",
      children: <label>Name<input name="name" defaultValue={previous} required /></label>,
      validate: form => String(form.get("name")).trim().length < 2
        ? "Enter at least two characters." : null,
    });
    if (!data) return;
    const name = String(data.get("name")).trim();
    const saved = await confirm({
      title: "Save this name?",
      description: name,
      onConfirm: () => localStorage.setItem("name", name),
      theme: { accent: "#20784e", onAccent: "white", buttonRadius: 14 },
    });
    if (saved) {
      snackbar("Name saved", {
        status: "success",
        sound: { volume: 0.25 },
        action: { label: "Undo", onClick: () => localStorage.setItem("name", previous) },
        duration: 8000,
      });
    }
  }

  return <button onClick={rename}>Rename</button>;
}
```

- A new Toast replaces the previous one. Call `const job = toast("Saving", { status: "loading" })`, then `job.update("Saved", { status: "success" })` or `job.dismiss()`. A Snackbar waits until the previous one exits. Hold or focus it to pause the timer. Set `duration: 0` for a persistent action.
- Toast shows text by default. Pass `icon` to add a decorative icon beside the first line. SVG and image icons default to 18px with an 8px gap. The alignment adjusts when a web font loads.
- Long notifications wrap and scroll without a visible bar. Drag the text to read more, or swipe from the edge to dismiss. A floating Confirm also hides its scrollbar.
- Dialog, TimePicker and modal Confirm panels hide scrollbars by default. To show one, pass `scrollbar="auto"` while scrolling, `scrollbar="always"` for overflowing content or `scrollbar="native"` for the browser default.
- Confirm, Dialog and TimePicker wait their turn. Cancellation returns `false` for a decision and `null` for a form or time. Results arrive after the exit. A standalone component can use `onResult` to receive the same values.
- Return `false` or reject in `onConfirm(signal)` or `onSubmit(data, signal)` to offer a retry. Pass the signal to your request. Cancelling a pending panel aborts the signal. Also validate inputs on your server.
- The default `Confirm` is a non-blocking bottom card. Tap its check or press Enter to accept. Outside taps close a question. An error remains available for retry. Pass `cancelLabel` for a dedicated cancel button, or use `placement="center"` or `"bottom"` to require a modal decision.
- For an existing outcome, use `confirm({ status: "success" })` or `confirm({ status: "error", title: "Could not save" })`. The check stays for 1200 ms. Set `successDuration: 0` to keep a titled result until closed. Use `successIcon` and `errorIcon` to replace the marks.
- A Toast is text-only unless you set `icon`. Set `status` for sounds and screen reader announcements. Snackbar also uses a status icon by default. Set `icon={null}` to remove it.
- The nearest provider supplies defaults to JSX and hook calls. `themes.timePicker` also applies to `TimeWheel`. Individual components and requests can override the feedback settings they support. Set `theme.fontFamily` to `"inherit"` for the app font.
- Use `theme` for shared colors or `themes={{ toast: {...}, confirm: {...} }}` on the provider. Per-call overrides win. `accent`, `onAccent`, `danger`, `onDanger`, `success`, `subtle`, `muted`, `selection`, `offset`, `fontFamily`, `buttonRadius`, `fieldRadius` and `successSize` complement the panel theme. Default panels have a 32 px radius, snackbars 28 px and input fields 20 px. By default, text uses the operating system’s UI font.
- Try the demos under **Feedback** in the docs. On a phone, test changing focus while typing, rotating with a panel open, releasing a swipe and closing with reduced motion enabled.

### Sounds and vibration

Only `Toast`, `Snackbar` and `Confirm` play a sound when you explicitly set `status="success"` or `status="error"`. A missing status, `info` and `loading` are silent. Updating a loading message to a result plays one cue. Repeating the same status on that message does not replay it.

A question with `onConfirm` stays silent during submission, failure and retry. To announce a result, use `confirm({ status: "success" })` or `toast("Saved", { status: "success" })`. `Dialog`, `TimePicker` and `PullToRefresh` do not play sounds. Set `sound={false}` to mute cues or `sound={{ error: false }}` to allow only success. Use `haptics={false}` to disable error vibration independently.

Use a tap or click to start a request. Browser policy, device settings and background tabs can prevent playback. Keep the visual message. Safari on iOS does not expose the [Vibration API](https://caniuse.com/vibration). An embedded app can supply its own bridge from a Client Component.

```tsx
"use client";

import { SrrrMotionProvider } from "srrr-motion";
import type { ReactNode } from "react";

export default function AppFeedback({ children, pulse }: {
  children: ReactNode;
  pulse?: (event: "error") => void;
}) {
  return (
    <SrrrMotionProvider
      sound={{ volume: 0.25 }}
      haptics={pulse ?? true}
      theme={{ radius: 32, buttonRadius: 999, fieldRadius: 20 }}
      themes={{ snackbar: { radius: 28 }, confirm: { successSize: 86 } }}
    >
      {children}
    </SrrrMotionProvider>
  );
}
```

## Common mobile interactions

### Swipe actions

Swipe left or press the visible button to reveal the action. A button or link inside `actions` closes the row when activated. Escape closes the actions first. Use `side="left"` to reveal them from the opposite edge. `width` is measured in CSS pixels. To keep a single row open, hold its ID in the parent and pass `open` and `onOpenChange`.

```tsx
"use client";

import { useState } from "react";
import { SwipeActions } from "srrr-motion";

export default function Message() {
  const [saved, setSaved] = useState(false);
  return (
    <SwipeActions label="Message actions" width={96}
      actions={
        <button style={{ flex: 1 }} onClick={() => setSaved(!saved)}>
          {saved ? "Undo" : "Save"}
        </button>
      }>
      {saved ? "Saved" : "A new message"}
    </SwipeActions>
  );
}
```

### Pull to refresh

Pull down at the top of the scroll region and release after 80 px, or press the refresh button. Give the region a bounded height. While a request is in flight, the control ignores additional refreshes. Throw on failure to show retry and use `onError` for logging.

```tsx
"use client";

import { useState } from "react";
import { PullToRefresh } from "srrr-motion";

export default function Feed() {
  const [version, setVersion] = useState(1);

  async function load(signal: AbortSignal) {
    await new Promise(resolve => setTimeout(resolve, 700));
    if (!signal.aborted) setVersion(v => v + 1);
  }

  return (
    <PullToRefresh label="Activity" locale="en"
      style={{ height: 260 }} onRefresh={load}>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>Update {version} · {i + 1}</p>
      ))}
    </PullToRefresh>
  );
}
```

Use `threshold` for the distance in CSS pixels. Forward the `AbortSignal` to `fetch` to stop work on cancellation or unmount. For custom feedback, `usePullToRefresh` returns `viewportRef`, `progress`, `state`, `refresh` and `cancel`. Connect the ref to the actual scrolling element. The states are `idle`, `pulling`, `ready`, `refreshing` and `error`.

### Segmented choice

Use a short list of distinct string values. The selected option is announced as a radio button. Arrow keys skip disabled options. Use `dir="rtl"` for right-to-left order. Supply `defaultValue` to let the control keep its own state.

```tsx
"use client";

import { useState } from "react";
import { SegmentedControl } from "srrr-motion";

export default function Period() {
  const [period, setPeriod] = useState("week");
  return (
    <>
      <SegmentedControl label="Period" value={period}
        onValueChange={setPeriod}
        items={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <p>{period}</p>
    </>
  );
}
```

## Shared elements, fades and zooms

In a Client Component, pass the visibility boolean to a hook and render the element while `present` is true. This keeps it mounted during exit. Reversing the boolean retargets the running spring.

```tsx
"use client";

import { useState } from "react";
import { useFadeUp } from "srrr-motion/motion";

export default function Saved() {
  const [show, setShow] = useState(false);
  const note = useFadeUp(show, { distance: 24 });

  return (
    <>
      <button onClick={() => setShow(!show)} aria-expanded={show}>
        {show ? "Hide" : "Show"}
      </button>
      {note.present && (
        <div ref={note.ref}>Saved to your trip.</div>
      )}
    </>
  );
}
```

| Hook | Options |
| --- | --- |
| `useFade` | `fromOpacity` from 0 to 1, default 0 |
| `useFadeUp` | Add `distance` in CSS pixels, default 20. A negative value starts above the destination. |
| `useZoomUpDown` | Add `fromScale`, a positive number. The default is 0.92. Start above 1 to shrink into place. |
| `useHero` | Connect two nodes with `sourceRef` and `targetRef`. Set `hideSource: false` to leave the original visible. |

Each returns a MotionValue named `progress`. Options include `spring`, `exitSpring`, `onUpdate`, `onRest` and `motion` (`system` or `instant`). The system setting respects reduced motion. Set `initial: false` to keep initially visible SSR content still during hydration. Use a dedicated wrapper when an existing transform is important.

`useZoom` is a short name for `useZoomUpDown`. The `fromOpacity` value starts the entry. On exit the element fades from its current opacity to zero. Keep the thumbnail mounted so `useHero` can hand the image back to the source as it lands.

### A thumbnail that expands

Keep the source in layout. Attach the ref to the image inside a button so the button can keep focus. Place the destination in an unclipped, unscaled coordinate space. A missing source falls back to a fade.

```tsx
"use client";

import { useState } from "react";
import { useHero } from "srrr-motion/motion";

export default function Gallery() {
  const [open, setOpen] = useState(false);
  const hero = useHero(open);
  const art = {
    background: "linear-gradient(120deg, #9185e4, #ffc4ac)",
    display: "block",
  };

  return (
    <div style={{ position: "relative", minHeight: 240 }}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Collapse" : "Expand"}
      </button>
      <span ref={hero.sourceRef} style={{
        ...art, width: 60, height: 60, borderRadius: 14,
      }} />
      {hero.present && (
        <div ref={hero.targetRef} style={{
          ...art, position: "absolute", inset: "44px 0 0",
          borderRadius: 24,
        }} />
      )}
    </div>
  );
}
```

### Server-safe styles

Use CSS pixels for box positions and dimensions, and progress from 0 to 1. Apply each returned style to a separate element. The functions need no browser globals.

```tsx
import {
  heroStyle, fadeStyle, fadeUpStyle, zoomUpDownStyle,
} from "srrr-motion/core";

const thumb = { x: 16, y: 40, width: 72, height: 72, radius: 12 };
const detail = { x: 8, y: 80, width: 320, height: 240, radius: 24 };
const p = 0.5;

export const frames = {
  photo: heroStyle(thumb, detail, p),
  backdrop: fadeStyle(p),
  title: fadeUpStyle(p, { distance: 24 }),
  badge: zoomUpDownStyle(p, { fromScale: 0.8 }),
};
```

Explore the controls at `/hero` and `/fade-zoom`.

## Work directly with the motion core

Use `srrr-motion/core` in a Server Component, Node.js, a canvas loop or a browser event handler. It has no React runtime dependency. The spring and inertia generators come from Motion. Time in `sample` is elapsed milliseconds. Velocity uses units per second. Use `unit: "px"` for pixel-based spring rest thresholds.

```tsx
import { createSpring, createMotionPath, pathStyle, motionPresets } from "srrr-motion/core";

export default function Page() {
  const curve = createSpring({ from: 0, to: 1, spring: motionPresets.ios.spring });
  const path = createMotionPath({
    from: { y: 80, opacity: 0 },
    via: [{ at: 0.6, opacity: 1 }],
    to: { y: 0 },
  });
  const { value } = curve.sample(120);
  return <div style={pathStyle(path, value)}>At 120 ms</div>;
}
```

A sample describes a single point in time. To animate, create a curve once, sample it on each `requestAnimationFrame`, apply the returned value, and stop when `done` is true. Stop the previous loop when starting a new one. For reduced motion, draw the target immediately. React users can delegate that lifecycle to `useNativeMotion`.

| Task | Exports |
| --- | --- |
| Find the visible region for a form | `resolveKeyboardViewport` |
| Compute a shared transition or an entrance effect | `heroStyle`, `fadeStyle`, `fadeUpStyle`, `zoomUpDownStyle` |
| Tune and sample a curve | `createSpring`, `createInertia`, `springOptions`, `springFromResponse`, `motionPresets` |
| Map progress to CSS | `createMotionPath`, `pathStyle` |
| Track a gesture | `createVelocityTracker`, `beginGesture`, `gestureSettings`, `DRAG_THRESHOLD` |
| Choose a target or soften an edge | `snapStops`, `pixelStops`, `nearestStop`, `releaseTarget`, `resistedPosition`, `clamp` |
| Build your own sortable layout | `moveItem`, `reorderIndex`, `reorderOffsets`, `edgeVelocity` |

Here a drag moves 136 px upward. `snapStops([0.4, 0.8])` scales the two stops to `[0.5, 1]`. A positive distance means dragging down decreases progress. `finish` proposes index 1. A dismissible gesture can also report −1. Use the result to start your own spring.

```tsx
import { beginGesture, snapStops } from "srrr-motion/core";

export function sampleDrag() {
  let progress = 0.5;
  let target = 0;
  const session = beginGesture(360, 0, {
    progress: {
      get: () => progress,
      set: next => { progress = next; },
    },
    distance: 320,
    stops: snapStops([0.4, 0.8]),
    dismissible: false,
    start: () => {},
    release: index => { target = index; },
  });
  session.move(224, 100);
  session.finish(120);
  return { progress, target };
}
```

The local `/core` explorer shows each sample on a graph. See `/core-api` for signatures and units.

## Compose your own motion

### MotionFrame

Define the closed and open poses without client code on your page. Specify x and y in pixels, rotate in degrees, scale as a factor, and opacity between 0 and 1. Drag distance is signed. Negative closes upward or left. The timer below is illustrative only.

```tsx
import { MotionFrame, FrameClose } from "srrr-motion";

export default function Page() {
  return (
    <MotionFrame
      label="Sleep timer"
      trigger="Open timer card"
      from={{ y: -120, scale: 0.92, rotate: -5, opacity: 0 }}
      to={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
      spring={{ stiffness: 330, damping: 29 }}
      drag={{
        axis: "y", distance: -120,
        handle: <div style={{ padding: 16 }}>Swipe up to close ↑</div>
      }}
      theme={{ surface: "#201c37", color: "#fff",
        radius: 28, width: "min(340px, 86vw)" }}
    >
      <div style={{ padding: 24 }}>
        <h2>Sleep timer</h2>
        <p>Playback ends in 30 minutes.</p>
        <FrameClose>Close</FrameClose>
      </div>
    </MotionFrame>
  );
}
```

Pass `theme` for the surface, text, width, corners and native backdrop. For example, use `theme={{ surface: "#1b1930", color: "white", radius: 16, width: 360, backdrop: "rgb(0 0 0 / 40%)" }}`. Add a `FrameClose` control. If you need per-part overrides, `styles` and `classNames` accept `trigger`, `layer`, `panel` and `handle`.

### useMotionFrame

For full control over the markup, import from `srrr-motion/motion`. This entry excludes the preset UI and stylesheet. Render while `present` is true so the exit animation can finish.

```tsx
"use client";

import { useState } from "react";
import { motion, useTransform } from "motion/react";
import { useMotionFrame } from "srrr-motion/motion";

export default function CustomDialog() {
  const [open, setOpen] = useState(false);
  const { present, progress, dialogProps, dragProps } = useMotionFrame({
    open,
    onDismiss: () => setOpen(false),
    onBackdropClick: () => setOpen(false),
    axis: "x",
    distance: 240,
    spring: { stiffness: 360, damping: 32 }
  });
  const x = useTransform(progress, [0, 1], [240, 0]);
  const rotate = useTransform(progress, [0, 1], [8, 0]);

  return (
    <>
      <button aria-haspopup="dialog" aria-expanded={open} onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        setOpen(true);
      }}>Open card</button>
      {present && (
        <dialog {...dialogProps} aria-label="Now playing"
          style={{ background: "transparent", border: 0, padding: 0, overflow: "visible" }}>
          <motion.section style={{ x, rotate, opacity: progress,
            background: "#201b40", color: "white", padding: 28, borderRadius: 24 }}>
            <div {...dragProps}>Drag right to close →</div>
            <h2>Violet Horizon</h2>
            <button onClick={() => setOpen(false)}>Close</button>
          </motion.section>
        </dialog>
      )}
    </>
  );
}
```

Pass `open` and update it in `onDismiss` for drag, escape and native form-close requests. Spread `dialogProps` on a dialog for focus, Escape and scroll management. Do not also set the native open attribute. Without those props, supply your own accessibility behavior. Put `dragProps` on a dedicated area. Keep `touchAction` intact.

The backdrop disappears as soon as `open` becomes false. The card completes its exit before srrr unlocks scrolling, returns focus and runs `onAfterClose`. Reopening during the exit restores your original backdrop and cancels that completion callback. If a controlled parent declines to close, the backdrop stays in place.

`onBackdropClick` is optional. Use it to close on a click that begins and ends on the dialog background. Omit it to keep outside clicks from dismissing a hook-based dialog. `MotionFrame` supports this interaction by default. Set `closeOnBackdrop={false}` to disable it.

### useNativeMotion

```tsx
"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function Slider() {
  const { value, start, jump, stop } = useNativeMotion(0, {
    spring: { stiffness: 200, damping: 20 }
  });

  return (
    <div>
      <motion.div style={{ x: value, width: 32, height: 32,
        background: "#288858", borderRadius: 16 }} />
      <button onClick={() => start(160)}>Move</button>
      <button onClick={() => start(0)}>Return</button>
      <button onClick={stop}>Stop</button>
      <button onClick={() => jump(0)}>Reset</button>
    </div>
  );
}
```

`start(target, { spring, velocity, onComplete })` can interrupt a running spring. Velocity is in units per second. `stop()` holds the current value. `jump(value)` cancels movement and changes the value immediately. Subscribe via `onUpdate` or `value.on('change', callback)`. `onRest` and `onComplete` run for completed targets. Apply values directly to Motion elements or refs to avoid React updates on every frame.

## Advanced motion

### Presets and custom stops in a Server Component

Compare both profiles in the local Motion lab (`/motion-lab`). These are srrr’s own tunings. You choose a profile explicitly, independently of the device.

| Profile | Velocity projection | Dismiss threshold | Stops per drag |
| --- | --- | --- | --- |
| Default | 160 ms | 48% | `projected` |
| `motionPresets.ios` | 180 ms | 46% | `projected` |
| `motionPresets.android` | 120 ms | 50% | `adjacent` |

```tsx
import { MotionFrame, FrameSnap, FrameClose, motionPresets } from "srrr-motion";

export default function Page() {
  return (
    <MotionFrame
      {...motionPresets.ios}
      trigger="View pass"
      label="Boarding pass"
      from={{ y: 140, scale: 0.9 }}
      via={[{ at: 0.4, y: 62, scale: 0.96, opacity: 1 }]}
      snapPoints={[0.4, 0.7, 1]}
      defaultSnapIndex={1}
      drag={{ distance: 140, handle: "━", label: "Pass height" }}
      theme={{ padding: 24, radius: 24, color: "#1b1b24", surface: "#fff" }}
      styles={{
        handle: { textAlign: "center", minHeight: 44 }
      }}
    >
      <h2>ICN → HND</h2>
      <FrameSnap index={0}>Compact</FrameSnap>
      <FrameSnap index={2}>Full pass</FrameSnap>
      <FrameClose>Close</FrameClose>
    </MotionFrame>
  );
}
```

MotionFrame interpolates from the closed pose through each `via` entry to the open pose. Set `at` in strictly increasing order between 0 and 1. Omitted channels follow the straight path. Use `snapPoints` to choose resting positions. The last position maps to progress 1. Both `MotionFrame` and `useMotionFrame` support controlled stops and the same gesture options as the sheet.

- `gesture.projection` is a time in seconds from 0 to 0.5. Zero selects by distance. Set `gesture.snapMode` to `adjacent` to move one step per swipe, including dismissal.
- `gesture.dismissThreshold` is the fraction of the smallest open position to pull toward closed, including release velocity. Use a number from 0 to 1.
- With no spring props, a panel opens at stiffness 380, damping 36 and mass 1. It closes at 620, 44 and 1. The sheet and drawer backdrops start fading with the closing panel.
- Pass `spring` to share one base across both directions. `snapSpring` and `exitSpring` override individual base values for changes of stop and dismissal. To preserve the earlier exit curve, pass `exitSpring={{ stiffness: 380, damping: 36, mass: 1 }}`.
- Use `springFromResponse(0.45, 0.9)` for a 0.45 second undamped period and 0.9 damping ratio. The period differs from the settling time. The optional third argument sets mass.

### Drag in pixels

For fixed stops use `useSnapMotion`. For free movement use `usePanMotion`. Both return a MotionValue and dragProps. Preserve touchAction when combining styles. Keep keyboard controls available.

```tsx
"use client";

import { motion } from "motion/react";
import { useSnapMotion, usePanMotion } from "srrr-motion/motion";

export default function Tracks() {
  const snap = useSnapMotion({
    snapPoints: [0, 80, 160], rubberBand: 12,
    gesture: { snapMode: "adjacent" }
  });
  const pan = usePanMotion({ min: 0, max: 160, timeConstant: 280 });
  return (
    <>
      <div {...snap.dragProps} {...snap.sliderProps} aria-label="Step">
        <motion.div style={{ x: snap.value, width: 24 }}>●</motion.div>
      </div>
      <div {...pan.dragProps}>
        <motion.div style={{ x: pan.value, width: 24 }}>◆</motion.div>
      </div>
      <button onClick={() => pan.start(0)}>Left</button>
      <button onClick={() => pan.start(160)}>Right</button>
    </>
  );
}
```

Pixel stops must include at least two finite increasing numbers. Negative offsets and 0 are allowed. Use `snapTo(index)` or add `sliderProps` with an accessible name for keyboard support. `axis` defaults to x. Set `reverse` for leftward or upward increases. `rubberBand` limits stretch during a drag and defaults to 0 px.

For free motion use `pan.start(px)`, `pan.jump(px)`, `pan.stop()` or `pan.fling(pxPerSecond)`. Velocity decays over a time constant in milliseconds. Set `timeConstant: 0` to skip the glide. A new press interrupts momentum. Reduced motion also skips momentum and stretch.

### Play a sequence

```tsx
"use client";

import { motion } from "motion/react";
import { useNativeMotion } from "srrr-motion/motion";

export default function Flight() {
  const { value, sequence, jump, stop } = useNativeMotion(0);
  function play() {
    jump(0);
    sequence([{ to: 80 }, { to: 160, delay: 0.25, spring: { damping: 32 } }]);
  }
  return (
    <>
      <motion.div style={{ x: value, width: 24 }}>✈</motion.div>
      <button onClick={play}>Play</button>
      <button onClick={stop}>Stop</button>
    </>
  );
}
```

Each step waits for the previous spring and then its own delay in seconds. Only the final rest fires onRest and the optional sequence completion callback. Starting a new plan, calling start, jump or stop, or unmounting cancels pending steps and timers. Reduced motion goes directly to the end.

## State and interaction

```tsx
"use client";

import { useState } from "react";
import { BottomSheet, FrameClose } from "srrr-motion";

export default function Filter() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <>
      <button onClick={() => setOpen(true)}>Filters</button>
      <BottomSheet
        label="Search filters"
        open={open}
        onOpenChange={setOpen}
        snapPoints={[0.35, 0.65, 0.95]}
        snapIndex={step}
        onSnapChange={setStep}
        header={<h2>Search filters</h2>}
        footer={<FrameClose>Apply</FrameClose>}
      >
        <button onClick={() => setStep(2)}>Show all filters</button>
      </BottomSheet>
    </>
  );
}
```

| API | Contract |
| --- | --- |
| `label` · `trigger` · `triggerProps` | Set the accessible name, launch button contents and native button props. Avoid nesting buttons. |
| `open` · `defaultOpen` | Control visibility from the parent or set an initial value. Keep the component mounted during exit. |
| `onOpenChange(open, reason)` | `trigger` · `close` · `backdrop` · `escape` · `drag` |
| `onAfterOpen` · `onAfterClose` | Run when entry or exit completes. |
| `header` · `footer` | Pin sections around the scrollable body. |
| `snapPoints` | Increasing fractions in (0, 1] for a bottom sheet. Omit to fit the content. |
| `snapIndex` · `defaultSnapIndex` · `onSnapChange` | Use a zero-based stop index. Keep the index in the parent to preserve it after closing. |
| `onSnapComplete(index)` | Called once on initial settlement and for each new settled index. |
| `scrollBehavior` | On touch, an upward pull at the top scrolls the body by default. With `expand-first` it first expands the sheet and transfers excess travel to scrolling. |
| `side` · `placement` | Drawer opens from right or left. Frame also accepts center and bottom. |
| `dismissible` · `closeOnBackdrop` | Both default to `true`. Click or tap outside a Modal, BottomSheet or Drawer to close it. Set `closeOnBackdrop={false}` to ignore only the backdrop. Set `dismissible={false}` to also block Escape and swipe dismissal. Always include a close button. |
| `backdrop={false}` | Remove the backdrop. Container scope also passes pointer events through to uncovered controls. |
| `initialFocus` | `auto` protects forms from accidental keyboard activation. `dialog` focuses the panel. `input` requests its first enabled text editor. |
| `closeOnNavigate` | Wait for exit before following a regular same-tab link. Defaults to true. |
| `keyboardBehavior` | Fit panels to the visible screen while editing. `auto` · `expand` · `resize` · `none` |
| `scope` | `viewport` uses a modal dialog. `container` renders a non-modal region inside a positioned parent with a height. |
| `spring` · `motion` | Positive stiffness, damping and mass default to 380, 36 and 1. System reduced motion is respected. Use `instant` to skip interpolation. |

Call `useFrame()` inside a panel for `close`, `closeThen(run)`, `snapTo(index)`, `snapIndex` and read-only `progress`. Progress is normalized to the largest stop. Arrow keys resize the sheet, Home and End choose the extremes, and Escape closes the top dismissible dialog. A downward swipe scrolls a nested list first. The sheet can move when both the list and the body are at the top. Interactive controls and `data-vf-no-drag` regions retain their normal behavior.

## Upgrade and compatibility

**Older Motion types.** In an app using React 18.3.1, Motion 12.23.0, framer-motion 12.43.0 and csstype 3.2.4, a direct `motion/react` import can report TS2320 for `pathLength` during strict type checking. We reproduced this with Motion alone. The srrr APIs passed on that combination. When importing `motion/react` directly, Motion 15.0.3 passed with React 18.3.1 and 19.3.1.

In 0.7.0 the default exit is shorter for panels, notices and visibility transitions. Explicit springs and the iOS and Android presets keep their tuning. Use `onAfterClose` on a panel or `present` on a transition hook to coordinate cleanup instead of guessing a duration.

The `--vf-*` CSS variables, `data-vf-*` selectors, snap points and import paths remain compatible. The stylesheet import is optional. For the original browser scrollbar, pass `scrollbar="native"`. Existing `showHandle` props still work. Use `handle={false}` to remove the grip and its space.

The preset UI uses native modal dialogs, Pointer Events, ResizeObserver and CSS cascade layers. The iOS and Android presets are tunable web motion profiles. Check safe areas, virtual keyboards, screen readers and scrolling on your target devices.

For live examples, run `npm ci` and `npm run dev` from the [source workspace](https://github.com/ige-dev/srrr-motion#readme). Open `/styling`, `/api` or `/nextjs` on the local server.
