"use client";

import {
  createContext,
  Fragment,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useBrowserLayout } from "./browser.js";
import { Toast, Snackbar, type ToastProps, type SnackbarProps } from "./Notice.js";
import { Confirm, Dialog, type ConfirmProps, type DialogProps } from "./Decision.js";
import { TimePicker, type TimePickerProps } from "./TimePicker.js";
import { prepareSound } from "./sound.js";
import {
  FeedbackSettings,
  type FeedbackDefaults,
  type RequestOptions,
} from "./feedback-theme.js";

export type ToastOptions = Omit<RequestOptions<ToastProps>, "message">;
export type SnackbarOptions = Omit<RequestOptions<SnackbarProps>, "message">;
export type ConfirmOptions = RequestOptions<ConfirmProps>;
export type DialogOptions = RequestOptions<DialogProps>;
export type TimePickerOptions = Omit<RequestOptions<TimePickerProps>, "name">;
export type NoticeHandle<T = ToastOptions> = {
  /** Replace the text and supplied options. Keeps the other settings of this notice. */
  update: (message: string, options?: T) => void;
  /** Close this notice or remove it from the queue before it appears. */
  dismiss: () => void;
};
export type FeedbackApi = {
  /** Show one message at the top. A new toast replaces the previous one. */
  toast: (message: string, options?: ToastOptions) => NoticeHandle;
  /** Queue a message with an optional action. Its timer begins when it becomes visible. */
  snackbar: (message: string, options?: SnackbarOptions) => NoticeHandle<SnackbarOptions>;
  /** Resolve after the exit. Accepting returns true. Canceling returns false. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Read named form fields after submit. Canceling returns null. */
  dialog: (options: DialogOptions) => Promise<FormData | null>;
  /** Return a 24-hour HH:mm string even with hourCycle 12. Canceling returns null. */
  pickTime: (options?: TimePickerOptions) => Promise<string | null>;
};

/** Shared defaults for notices, prompts and time pickers within this subtree. */
export type SrrrMotionProviderProps = FeedbackDefaults & { children: ReactNode };

type NoticeItem = { id: number; open: boolean; message: string; options: SnackbarOptions };
type PromptItem = {
  id: number;
  render: () => ReactNode;
};
const FeedbackContext = createContext<FeedbackApi | null>(null);

function useMessages(replace: boolean) {
  const [queue, setQueue] = useState<NoticeItem[]>([]);
  const next = useRef(0);
  const active = useRef<number | undefined>(undefined);
  const current = queue[0];
  useBrowserLayout(() => {
    active.current = current?.id;
  });
  useBrowserLayout(() => {
    return () => {
      // Strict Mode can replay mount effects while keeping the queue state.
      if (next.current) setQueue([]);
    };
  }, []);
  const show = useMemo(
    () =>
      (message: string, options: SnackbarOptions = {}) => {
        const id = ++next.current;
        const item = { id, open: true, message, options };
        setQueue((items) => (replace ? [item] : [...items, item]));
        return {
          update(message: string, patch: SnackbarOptions = {}) {
            setQueue((items) =>
              items.map((entry) =>
                entry.id === id && entry.open
                  ? {
                      ...entry,
                      message,
                      options: {
                        ...entry.options,
                        ...patch,
                        theme: { ...entry.options.theme, ...patch.theme },
                      },
                    }
                  : entry,
              ),
            );
          },
          dismiss() {
            // A message cancelled while waiting never mounts or starts a timer.
            const displayed = active.current === id;
            setQueue((items) =>
              displayed
                ? items.map((entry) => (entry.id === id ? { ...entry, open: false } : entry))
                : items.filter((entry) => entry.id !== id),
            );
          },
        };
      },
    [replace],
  );
  return {
    show,
    props: current && {
      key: current.id,
      options: current.options,
      message: current.message,
      open: current.open,
      onOpenChange: () =>
        setQueue((items) =>
          items.map((entry) => (entry.id === current.id ? { ...entry, open: false } : entry)),
        ),
      onAfterClose: () => {
        setQueue((items) => items.filter((entry) => entry.id !== current.id));
        current.options.onAfterClose?.();
      },
    },
  };
}

/**
 * Supplies feedback settings and queues to client hooks and standalone components.
 * A Next.js layout can stay on the server when its settings are serializable.
 * @example
 * <SrrrMotionProvider lang="ko" sound={{ volume: 0.28 }}>
 *   {children}
 * </SrrrMotionProvider>
 */
export function SrrrMotionProvider(props: SrrrMotionProviderProps) {
  const toast = useMessages(true);
  const snack = useMessages(false);
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const pending = useRef(new Set<() => void>());
  const disposed = useRef(false);
  const sequence = useRef(0);
  const sound = useRef(props.sound);
  useBrowserLayout(() => {
    sound.current = props.sound;
  });
  useBrowserLayout(() => {
    disposed.current = false;
    return () => {
      disposed.current = true;
      if (!pending.current.size) return;
      for (const cancel of pending.current) cancel();
      pending.current.clear();
      setPrompts([]);
    };
  }, []);

  const api = useMemo<FeedbackApi>(() => {
    function enqueue<T>(cancelled: T, render: (finish: (value: T) => void) => ReactNode) {
      return new Promise<T>((resolve) => {
        const id = ++sequence.current;
        const cancel = () => resolve(cancelled);
        pending.current.add(cancel);
        function finish(value: T) {
          if (!pending.current.delete(cancel)) return;
          setPrompts((items) => items.filter((item) => item.id !== id));
          resolve(value);
        }
        setPrompts((items) => [...items, { id, render: () => render(finish) }]);
        // A child's layout effect runs before the provider reconnects. Keep its
        // place in the queue and cancel only if the provider stayed unmounted.
        if (disposed.current) {
          queueMicrotask(() => {
            if (disposed.current) finish(cancelled);
          });
        }
      });
    }
    function showNotice(show: typeof toast.show, message: string, options?: SnackbarOptions) {
      prepareSound(options?.status, options?.sound ?? sound.current);
      return show(message, options);
    }
    return {
      toast: (message, options) => showNotice(toast.show, message, options),
      snackbar: (message, options) => showNotice(snack.show, message, options),
      confirm(options) {
        prepareSound(options.status, options.sound ?? sound.current);
        return enqueue<boolean>(false, (finish) => (
          <Confirm {...options} defaultOpen onResult={finish} />
        ));
      },
      dialog: (options) =>
        enqueue<FormData | null>(null, (finish) => (
          <Dialog {...options} defaultOpen onResult={finish} />
        )),
      pickTime: (options = {}) =>
        enqueue<string | null>(null, (finish) => (
          <TimePicker {...options} defaultOpen onResult={finish} />
        )),
    };
  }, [toast.show, snack.show]);

  const first = prompts[0];
  return (
    <FeedbackSettings.Provider value={props}>
      <FeedbackContext.Provider value={api}>
        {props.children}
        {first && <Fragment key={"prompt-" + first.id}>{first.render()}</Fragment>}
        {toast.props && (
          <Toast
            {...toast.props.options}
            key={"toast-" + toast.props.key}
            message={toast.props.message}
            open={toast.props.open}
            onOpenChange={toast.props.onOpenChange}
            onAfterClose={toast.props.onAfterClose}
          />
        )}
        {snack.props && (
          <Snackbar
            {...snack.props.options}
            key={"snack-" + snack.props.key}
            message={snack.props.message}
            open={snack.props.open}
            onOpenChange={snack.props.onOpenChange}
            onAfterClose={snack.props.onAfterClose}
          />
        )}
      </FeedbackContext.Provider>
    </FeedbackSettings.Provider>
  );
}

/** Call inside a client child of SrrrMotionProvider to access all five methods. */
export function useFeedback() {
  const api = useContext(FeedbackContext);
  if (!api)
    throw new Error(
      "Render <SrrrMotionProvider> above the component that calls a feedback hook.",
    );
  return api;
}
/** Get the toast function from the nearest SrrrMotionProvider. */
export const useToast = () => useFeedback().toast;
/** Get the snackbar function from the nearest SrrrMotionProvider. */
export const useSnackbar = () => useFeedback().snackbar;
/** Ask a question or report an outcome. Await a boolean result. */
export const useConfirm = () => useFeedback().confirm;
/** Request a form. Await FormData or null if the form was canceled. */
export const useDialog = () => useFeedback().dialog;
/** Ask for a local time. Await an HH:mm string or null on cancellation. */
export const useTimePicker = () => useFeedback().pickTime;
