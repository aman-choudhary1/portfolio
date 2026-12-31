import { Suspense, lazy, useEffect, useState } from "react";

/*
 * The scroll-driven computer sits behind the opaque hero, so three.js and the model
 * can wait: they load on the first scroll, or once the preloader has finished.
 * If the chunk fails to load, the page simply carries on without the 3D background.
 */
const GlobalSceneCanvas = lazy(() =>
  import("./GlobalScene").catch(() => ({ default: () => null }))
);

const LOAD_AFTER_MS = 3000;

const LazyGlobalScene = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setReady(true);
    const timer = setTimeout(load, LOAD_AFTER_MS);
    window.addEventListener("scroll", load, { once: true, passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", load);
    };
  }, []);

  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <GlobalSceneCanvas />
    </Suspense>
  );
};

export default LazyGlobalScene;
