// An excerpt shown as a lede ends like the authored ones do, with a full stop.
export const asSentence = (text) => (text && !/[.!?…]$/.test(text.trim()) ? `${text.trim()}.` : text);
