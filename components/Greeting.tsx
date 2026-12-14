'use client';

import { useEffect, useState } from 'react';

function greet(h: number) {
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 21) return 'Good evening';
  return 'Good night';
}

/** Uses the visitor's own clock. Renders "Hello" on the server, then the real greeting. */
export function Greeting() {
  const [text, setText] = useState('Hello');
  useEffect(() => setText(greet(new Date().getHours())), []);
  return <span suppressHydrationWarning>{text}</span>;
}
