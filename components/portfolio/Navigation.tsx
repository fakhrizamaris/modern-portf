"use client";
import { useEffect } from "react";
export default function Navigation({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.ready = "1";
    let previous = "";
    function sync() {
      const url = new URL(location.href);
      let hash = url.hash;
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("main section[id]"),
      );
      const current = sections
        .filter((s) => s.getBoundingClientRect().top <= 118)
        .pop();
      if (current) hash = "#" + current.id;
      if (
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2 &&
        document.getElementById("contact")
      )
        hash = "#contact";
      if (
        url.hash === "#contact" &&
        (document.getElementById("contact")?.getBoundingClientRect().top ??
          Infinity) <
          innerHeight * 0.45
      )
        hash = "#contact";
      if (previous === url.search + hash) return;
      previous = url.search + hash;
      for (const link of document.querySelectorAll<HTMLAnchorElement>(
        "a[data-lang]",
      )) {
        link.href =
          "/" + link.dataset.lang + url.pathname.slice(3) + url.search + hash;
      }
      for (const link of document.querySelectorAll<HTMLAnchorElement>(
        "aside nav a,.mobile-nav a",
      )) {
        if (link.hash === hash) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
    const back = document.querySelector<HTMLAnchorElement>("[data-back]");
    const focus = new URLSearchParams(location.search).get("focus");
    if (back && focus)
      back.href = "/" + lang + "/projects?focus=" + encodeURIComponent(focus);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    document.addEventListener("click", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      document.removeEventListener("click", sync);
    };
  }, [lang]);
  return null;
}
