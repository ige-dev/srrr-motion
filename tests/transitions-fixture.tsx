import { StrictMode, useEffect, useState } from "react";
import {
  useHero,
  useFade,
  useFadeUp,
  useZoom,
  type TransitionOptions,
} from "srrr-motion/motion";

function Transitions() {
  const [shown, setShown] = useState(false);
  const [initial, setInitial] = useState(true);
  const [source, setSource] = useState(true);
  const [instant, setInstant] = useState(false);
  const [restyled, setRestyled] = useState(false);
  const options: TransitionOptions = {
    motion: instant ? "instant" : "system",
    spring: { stiffness: 105, damping: 19 },
    exitSpring: { stiffness: 172, damping: 24 },
    onRest(value) {
      window.changes.push(String(value));
    },
  };
  const hero = useHero(shown, options);
  const fade = useFade(shown, { ...options, fromOpacity: restyled ? 0.8 : 0 });
  const fadeUp = useFadeUp(shown, { ...options, distance: 36 });
  const zoom = useZoom(shown, {
    ...options,
    fromScale: 0.8,
    fromOpacity: restyled ? 0.65 : 0,
  });
  const fixed = useFadeUp(initial, { initial: false, motion: "instant" });
  useEffect(() => {
    window.renders++;
    window.openPanel = setShown;
    window.setInstant = setInstant;
  });
  return (
    <>
      <button onClick={() => setShown(!shown)}>Toggle</button>
      <button onClick={() => setInitial(!initial)}>Static</button>
      <button onClick={() => setSource(!source)}>Source</button>
      <button onClick={() => setRestyled(!restyled)}>Restyle</button>
      {source && (
        <span
          data-testid="thumb"
          ref={hero.sourceRef}
          style={{
            position: "absolute",
            top: 60,
            left: "10%",
            width: 80,
            height: 60,
            borderRadius: 12,
            background: "teal",
          }}
        />
      )}
      {hero.present && (
        <div
          data-testid="hero"
          ref={hero.targetRef}
          style={{
            position: "absolute",
            top: 200,
            left: 40,
            width: "60%",
            height: 180,
            borderRadius: restyled ? 42 : 26,
            background: "teal",
          }}
        />
      )}
      {fade.present && (
        <aside
          ref={fade.ref}
          style={restyled ? { opacity: 0.75, transition: "opacity 700ms ease" } : undefined}
          data-testid="fade"
        >
          Fade
        </aside>
      )}
      {fadeUp.present && (
        <aside ref={fadeUp.ref} data-testid="lift">
          Lift
        </aside>
      )}
      {zoom.present && (
        <aside ref={zoom.ref} data-testid="zoom">
          Zoom
        </aside>
      )}
      <p
        ref={fixed.ref}
        data-testid="static"
        style={{ transform: "translateX(3px)", opacity: 0.95 }}
      >
        Always mounted
      </p>
    </>
  );
}
export const transitionFixture = (
  <StrictMode>
    <Transitions />
  </StrictMode>
);
