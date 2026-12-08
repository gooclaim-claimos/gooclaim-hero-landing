import { lazy, Suspense, useState } from "react";
import { useMotionOk, useOnScreen } from "./useMotionOk";

const ParticleLogo = lazy(() => import("./ParticleLogo"));

/**
 * The particle shield, fetched only when it is about to scroll into view and
 * only for a wide screen with a mouse and motion allowed. Everyone else, and
 * everyone until the code arrives, sees the plain logo in the same box.
 */
export default function LazyParticleLogo({ size = 200 }: { size?: number }) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const ok = useMotionOk({ finePointer: true, minWidth: 900 });
  const near = useOnScreen(box, "300px");
  const [armed, setArmed] = useState(false);
  if (ok && near && !armed) setArmed(true);

  const still = <img src="/logo-gooclaim.svg" alt="" width={size * 0.42} height={size * 0.42} style={{ opacity: 0.95 }} />;
  return (
    <div ref={setBox} aria-hidden="true" style={{ width: size, height: size, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {armed ? (
        <Suspense fallback={still}>
          <ParticleLogo size={size} />
        </Suspense>
      ) : (
        still
      )}
    </div>
  );
}
