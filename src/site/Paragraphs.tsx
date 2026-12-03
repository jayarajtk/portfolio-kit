import { toParagraphs } from './text';

export function Paragraphs({ body, className }: { body: string; className?: string }) {
  return (
    <>
      {toParagraphs(body).map((paragraph, index) => (
        <p key={index} className={`whitespace-pre-line ${className ?? ''}`}>
          {paragraph}
        </p>
      ))}
    </>
  );
}
