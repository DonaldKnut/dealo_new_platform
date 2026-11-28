import { Fragment, type ReactNode } from 'react';

const SECTION_HEADING =
  /^(about the (?:role|company|job|opportunity)|about us|who we are(?: looking for)?|what (?:you.?ll|you will|we) (?:do|offer|need)|the role|job description|key responsibilities|responsibilities|requirements|qualifications|must[- ]?haves?|nice to haves?|your profile|benefits|what we offer|how to apply|to apply|compensation|salary|location)$/i;

/**
 * Job descriptions are plain text or light HTML from any company, so they are
 * never rendered as raw HTML. Supported formatting: blank line = new paragraph,
 * lines starting with "- " or "* " = bullet list, **text** = bold,
 * short title-case section labels = headings.
 */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={index} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

function tidy(text: string) {
  return text
    .replace(/\u00a0/g, ' ')
    .replace(/[.]{3,}|…+/g, '…')
    .replace(/\s*[~]{2,}\s*/g, ' — ')
    .replace(/\s+/g, ' ')
    .trim();
}

function looksLikeHeading(block: string) {
  const cleaned = block.replace(/:$/, '').trim();
  if (SECTION_HEADING.test(cleaned)) return true;
  if (cleaned.length > 48 || /[.!?]$/.test(cleaned)) return false;
  const words = cleaned.split(/\s+/);
  return words.length <= 6 && /^[A-Z]/.test(cleaned) && !/^(and|or|the|with)\b/i.test(cleaned);
}

export function JobDescription({ text, className = '' }: { text: string; className?: string }) {
  const plain = tidy(
    text
      .replace(/<\/(p|li|h\d|ul|ol)>/gi, '\n\n')
      .replace(/<(?:h[1-6])[^>]*>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<li[^>]*>/gi, '\n- ')
      .replace(/<[^>]+>/g, ''),
  );
  const blocks = plain
    .split(/\n{2,}/)
    .map((block) => tidy(block))
    .filter(Boolean);

  return (
    <div className={`space-y-3 text-sm leading-relaxed text-muted sm:text-base ${className}`}>
      {blocks.map((block, index) => {
        if (looksLikeHeading(block)) {
          return (
            <h3 key={index} className="pt-1 font-display text-base font-semibold text-foreground sm:text-lg">
              {block.replace(/:$/, '')}
            </h3>
          );
        }
        const lines = block.split('\n').map((line) => tidy(line)).filter(Boolean);
        if (lines.length && lines.every((line) => /^\s*[-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, i) => (
                <li key={i}>{inline(line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ''))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="break-words">
            {lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 ? <br /> : null}
                {inline(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function plainSummary(text: string, max = 200) {
  const plain = text.replace(/<[^>]+>/g, ' ').replace(/\*\*/g, '').replace(/^\s*[-*•]\s+/gm, '').replace(/\s+/g, ' ').trim();
  return plain.length > max ? `${plain.slice(0, max - 1)}…` : plain;
}
