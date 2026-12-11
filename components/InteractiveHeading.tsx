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
  const tokens = text.split(/(\s+)/);

  return (
    <Tag className={className} aria-label={text}>
      {tokens.map((token, idx) =>
        /^\s+$/.test(token) ? (
          <React.Fragment key={`ws-${idx}`}>{token}</React.Fragment>
        ) : (
          <span
            key={`w-${idx}`}
            aria-hidden="true"
            className="heading-hover-word"
          >
            {token}
          </span>
        )
      )}
    </Tag>
  );
}
