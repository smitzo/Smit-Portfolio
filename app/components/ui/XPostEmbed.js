"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

export function XPostEmbed({ postId, children }) {
  const containerRef = useRef(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [embedded, setEmbedded] = useState(false);

  useEffect(() => {
    if (!scriptReady || !window.twttr?.widgets) return;

    const container = containerRef.current;
    let disposed = false;
    let generation = 0;

    async function renderPost() {
      const current = ++generation;
      const target = document.createElement("div");
      container.replaceChildren(target);

      try {
        const post = await window.twttr.widgets.createTweet(postId, target, {
          theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
          dnt: true,
          conversation: "none",
          align: "center",
        });
        if (!disposed && current === generation) setEmbedded(Boolean(post));
      } catch {
        if (!disposed && current === generation) setEmbedded(false);
      }
    }

    renderPost();
    const observer = new MutationObserver(renderPost);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      disposed = true;
      observer.disconnect();
      container.replaceChildren();
    };
  }, [scriptReady, postId]);

  return (
    <div className="x-post-embed" data-embedded={embedded}>
      <Script
        id="x-widgets"
        src="https://platform.twitter.com/widgets.js"
        strategy="lazyOnload"
        onReady={() => setScriptReady(true)}
      />
      <div className="x-post-fallback" hidden={embedded}>{children}</div>
      <div className="x-post-native" ref={containerRef} />
    </div>
  );
}
