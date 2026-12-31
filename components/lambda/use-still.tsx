"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

const never = () => () => {};

/**
 * True when people ask for less motion, for the parts that are shown or hidden because of it. The server cannot know the
 * setting, so the first render on a page made there says false, and the real answer comes right after. With useReducedMotion
 * alone the two renders differ, and React throws the page away. Transitions and starting styles can keep useReducedMotion.
 */
export function useStill() {
  const reduced = useReducedMotion();
  const here = React.useSyncExternalStore(never, () => true, () => false);
  return here && !!reduced;
}
