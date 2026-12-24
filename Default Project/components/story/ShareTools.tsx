"use client";

import { useState } from "react";
import { CheckIcon, LinkIcon, ShareIcon } from "../ui/icons";

export default function ShareTools({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      input.setAttribute("readonly", "true");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
      } catch {
        // clipboard unavailable
      }
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function sharePage() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {
        // reader dismissed the share sheet — fall through to copying
      }
    }
    await copyLink();
  }

  return (
    <div className="share-tools" aria-label="Share this story">
      <span className="share-tools__label">Share</span>
      <button type="button" className="share-btn" onClick={copyLink}>
        {copied ? <CheckIcon /> : <LinkIcon />}
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
      <button type="button" className="share-btn" onClick={sharePage}>
        <ShareIcon />
        Share
      </button>
    </div>
  );
}
