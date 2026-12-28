export type EncodeMode = "component" | "url" | "form";

export function encodeUrl(text: string, mode: EncodeMode): string {
  // Half of a surrogate pair has no UTF-8 form, and `encodeURI` throws on it.
  const wellFormed = text.replace(/\p{Surrogate}/gu, "\uFFFD");
  switch (mode) {
    case "component":
      return encodeURIComponent(wellFormed);
    case "url":
      return (
        encodeURI(wellFormed)
          // Keep what is already encoded, rather than encoding its % again.
          .replace(/%25([\da-f]{2})/gi, "%$1")
          // Keep the brackets around an IPv6 host, which are part of the syntax.
          .replace(
            /^([a-z][a-z\d+.-]*:\/\/(?:[^/?#]*@)?)%5B([\da-f:.]+)%5D/i,
            "$1[$2]",
          )
      );
    case "form":
      return new URLSearchParams([["", wellFormed]]).toString().slice(1);
  }
}

/** One percent-encoded UTF-8 character, or a % that does not start one. */
const ENCODED_CHARACTER =
  /%[0-7][\da-f]|%[cd][\da-f]%[89ab][\da-f]|%e[\da-f](?:%[89ab][\da-f]){2}|%f[0-7](?:%[89ab][\da-f]){3}|%/gi;

/**
 * Decodes everything it can. Unlike `decodeURIComponent`, which throws on the
 * first invalid sequence, this leaves those as they are and counts them.
 */
export function decodeUrl(
  text: string,
  { plusAsSpace }: { plusAsSpace: boolean },
): { text: string; invalidCount: number } {
  let invalidCount = 0;
  const input = plusAsSpace ? text.replaceAll("+", " ") : text;
  const decoded = input.replace(ENCODED_CHARACTER, (sequence) => {
    try {
      return decodeURIComponent(sequence);
    } catch {
      invalidCount++;
      return sequence;
    }
  });
  return { text: decoded, invalidCount };
}
