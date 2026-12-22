export function extractLinkBase(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./i, "");
    const [base] = hostname.split(".");
    return base.toLowerCase();
  } catch {
    return "other";
  }
}
