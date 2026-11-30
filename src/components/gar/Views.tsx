"use client";

import { useEffect, useRef, useState } from "react";

export default function Views() {
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = img.current;
    if (el?.complete) queueMicrotask(() => setState(el.naturalWidth > 0 ? "ok" : "fail"));
  }, []);

  return (
    <span className="gar-views">
      {state === "loading" && <span role="status">Views loading…</span>}
      {state === "fail" && <span role="status">Views unavailable</span>}
      <img
        ref={img}
        src="https://hits.sh/humaflo.github.io.svg?label=Views&labelColor=78716c&color=57534e"
        alt="Visit total for the HumaFlo homepage"
        width={60}
        height={20}
        decoding="async"
        referrerPolicy="no-referrer"
        hidden={state !== "ok"}
        onLoad={() => setState("ok")}
        onError={() => setState("fail")}
      />
    </span>
  );
}
