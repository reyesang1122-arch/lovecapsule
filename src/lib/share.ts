// Reusable "generate a share card PNG and one-tap share to IG Story / other apps".
// Lifted from LoveType's result page. Works on iOS Safari / Android Chrome over HTTPS.

/**
 * Generate a QR code as a PNG data URL pointing at `url`.
 * Returned inline (data URL) so html-to-image can capture it with no network.
 * High error-correction so the code still scans after IG re-compresses the story.
 */
export async function makeQrDataUrl(url: string): Promise<string> {
  try {
    const QR = (await import("qrcode")).default;
    return await QR.toDataURL(url, {
      errorCorrectionLevel: "H",
      margin: 1,
      scale: 8,
      color: { dark: "#1b1633ff", light: "#ffffffff" },
    });
  } catch {
    return "";
  }
}

/** Warm the browser cache so html-to-image can inline an image instantly. */
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
    if (img.complete) resolve();
  });
}

/**
 * Snapshot an off-screen 1080x1920 node into a PNG.
 * Returns both a data URL (for <img> preview / download) and a File (for Web Share).
 * Build the File HERE — not inside the share tap — so navigator.share() can fire
 * synchronously within the user gesture on iOS.
 */
export async function generateCardImage(
  node: HTMLElement,
  fileName = "share-card.png"
): Promise<{ dataUrl: string; file: File | null }> {
  try {
    await (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready;
  } catch {
    /* ignore */
  }
  const { toPng } = await import("html-to-image");
  const opts = { width: 1080, height: 1920, pixelRatio: 1, cacheBust: true };
  // first pass primes images/fonts; second pass is reliably complete
  await toPng(node, opts);
  const dataUrl = await toPng(node, opts);
  if (!dataUrl || dataUrl.length < 5000) throw new Error("empty render");

  let file: File | null = null;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    file = new File([blob], fileName, { type: "image/png" });
  } catch {
    file = null;
  }
  return { dataUrl, file };
}

export type ShareOutcome = "shared" | "downloaded" | "cancelled";

/** Open the native share sheet (IG Story etc.) or fall back to a download. */
export async function shareOrDownload(opts: {
  dataUrl: string;
  file: File | null;
  fileName?: string;
  title?: string;
  text?: string;
  url?: string;
}): Promise<ShareOutcome> {
  const { dataUrl, file, fileName = "share-card.png", title, text, url } = opts;

  const canShareFiles =
    !!file &&
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] });

  if (canShareFiles && file) {
    try {
      await navigator.share({ files: [file], title, text, url });
      return "shared";
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return "cancelled";
      // otherwise fall through to download
    }
  }

  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = fileName;
  a.click();
  return "downloaded";
}

/** Feature flag for labelling buttons ("分享" vs "保存"). */
export function supportsNativeShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}
