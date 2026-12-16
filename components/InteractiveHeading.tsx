'use client';

import React from 'react';

interface InteractiveHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'span';
  text: string;
  className?: string;
}

/**
 * Splits heading text into space-preserved word spans so only the word
 * directly under the cursor highlights in `--accent-watermelon` without
 * shifting layout, breaking RTL ligatures, or altering screen-reader output.
 */
export default function InteractiveHeading({
  as: Tag = 'h2',
  text,
  className = '',
}: InteractiveHeadingProps) {
  const lines = text.split('\n');

  return (
    <Tag className={className} aria-label={text}>
      {lines.map((line, lineIdx) => {
        const tokens = line.split(/(\s+)/);
        const content = tokens.map((token, idx) =>
          /^\s+$/.test(token) ? (
            <React.Fragment key={`ws-${lineIdx}-${idx}`}>
              {token}
            </React.Fragment>
          ) : (
            <span
              key={`w-${lineIdx}-${idx}`}
              aria-hidden="true"
              className="heading-hover-word"
            >
              {token}
            </span>
          )
        );

        if (lines.length === 1) {
          return (
            <React.Fragment key={`l-${lineIdx}`}>{content}</React.Fragment>
          );
        }

        return (
          <span key={`l-${lineIdx}`} className="block">
            {content}
          </span>
        );
      })}
    </Tag>
  );
}
