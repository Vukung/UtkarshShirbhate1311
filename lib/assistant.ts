// "Ask Utkarsh" AI assistant. The embed page only allows framing from the
// portfolio's own domains (and http://localhost:3001 in its local dev setup).
// The URL is absolute, so it is not affected by NEXT_PUBLIC_BASE_PATH.
export const ASSISTANT_EMBED_URL =
  process.env.NEXT_PUBLIC_ASSISTANT_URL || "https://ask-utkarsh.vercel.app/embed";
