const HTML_DOCUMENT =
    /<(?:html|body|head|style|table|div|td|tr|br|span|p|a|img)\b/i;

const NAMED_ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    hellip: "…",
    mdash: "—",
    ndash: "–",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
};

/** True when the stored body is an HTML document rather than a written message. */
export function looksLikeHtml(value: string): boolean {
    return HTML_DOCUMENT.test(value);
}

function decodeEntities(value: string): string {
    return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, token: string) => {
        const key = token.toLowerCase();
        if (key.startsWith("#x")) {
            const code = Number.parseInt(key.slice(2), 16);
            return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
        }
        if (key.startsWith("#")) {
            const code = Number.parseInt(key.slice(1), 10);
            return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
        }
        return NAMED_ENTITIES[key] ?? entity;
    });
}

/**
 * Turn an HTML email into the words a person would read.
 * Style, script, and tags are dropped. Plain text is returned unchanged.
 * Rendering the original HTML would execute newsletter CSS and tracking pixels.
 */
export function htmlToReadableText(value: string): string {
    if (!looksLikeHtml(value)) return value.trim();

    let html = value.replace(/\r\n?/g, "\n");
    html = html.replace(/<!--[\s\S]*?-->/g, " ");
    html = html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
    html = html.replace(
        /<style\b[^>]*>[\s\S]*?(?=<(?:\/head|body|table|div|td|p)\b)/gi,
        " "
    );
    html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ");
    html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, " ");
    html = html.replace(/<img\b[^>]*\balt=["']([^"']*)["'][^>]*>/gi, " $1 ");
    html = html.replace(/<img\b[^>]*>/gi, " ");
    html = html.replace(/<br\s*\/?>/gi, "\n");
    html = html.replace(/<\/(?:p|div|h[1-6]|li|tr|blockquote|section|article|table|header|footer)>/gi, "\n");
    html = html.replace(/<\/(?:td|th)>/gi, " ");
    html = html.replace(/<[^>]+>/g, " ");
    html = decodeEntities(html);
    html = html.replace(/[ \t]+\n/g, "\n");
    html = html.replace(/\n[ \t]+/g, "\n");
    html = html.replace(/[ \t]{2,}/g, " ");
    html = html.replace(/\n{3,}/g, "\n\n");
    return stripLeftoverCss(html).trim();
}

function isCssLine(line: string): boolean {
    const trimmed = line.trim();
    if (!trimmed) return false;
    return (
        /[{}]/.test(trimmed) &&
        /(?:px|em|rem|%|font|margin|padding|color|display|border|width|height)\b/i.test(
            trimmed
        )
    );
}

/** Drop CSS that survived tag removal, including rules that were not inside <style>. */
function stripLeftoverCss(value: string): string {
    const withoutRules = value.replace(
        /\{[^{}]*(?:px|em|rem|%|font|margin|padding|color|display|border)[^{}]*\}/gi,
        " "
    );
    return withoutRules
        .split("\n")
        .filter((line) => !isCssLine(line))
        .join("\n")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\n{3,}/g, "\n\n");
}

/** Plain text for a classifier. HTML, CSS, and tracking markup are removed first. */
export function textForClassification(value: string): string {
    return stripLeftoverCss(htmlToReadableText(value)).trim();
}
