"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowLeft02Icon, ArrowRight01Icon, FireIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { cn } from "@/lib/utils";

export interface CourseLesson { id: string; title: string; /** In minutes. */ minutes: number }
export interface CourseChapter { title: string; lessons: CourseLesson[] }

export interface CourseNavbarProps {
  course: string;
  /** Where the back arrow leads. */
  backHref?: string;
  chapters: CourseChapter[];
  lesson: string;
  onLessonChange: (id: string) => void;
  /** Ids of the finished lessons. */
  done: string[];
  onDoneChange: (ids: string[]) => void;
  /** Days in a row. */
  streak?: number;
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const iconBtn = cn("grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35", ring);

/** The bar over a lesson: every lesson of the course is a segment of the line below it, the outline opens from the title, and finishing one moves you to the next. */
export function CourseNavbar({ course, backHref = "/", chapters, lesson, onLessonChange, done, onDoneChange, streak, className }: CourseNavbarProps) {
  const reduced = useReducedMotion();
  const all = chapters.flatMap((c) => c.lessons);
  const index = Math.max(0, all.findIndex((l) => l.id === lesson));
  const now = all[index];
  const finished = done.includes(now.id);
  const count = all.filter((l) => done.includes(l.id)).length;
  const left = all.filter((l) => !done.includes(l.id)).reduce((n, l) => n + l.minutes, 0);
  const finish = () => {
    if (finished) return onDoneChange(done.filter((id) => id !== now.id));
    onDoneChange([...done, now.id]);
    const next = all.slice(index + 1).find((l) => !done.includes(l.id));
    if (next) onLessonChange(next.id);
  };

  return (
    <header className={cn("w-full bg-background text-[13px] text-foreground", className)}>
      <div className="flex h-14 items-center gap-1 px-2 sm:gap-2 sm:px-4">
        <a href={backHref} aria-label="All courses" className={iconBtn}><HugeiconsIcon icon={ArrowLeft02Icon} size={17} aria-hidden /></a>
        <Popover>
          <PopoverTrigger aria-label={`Lesson ${index + 1} of ${all.length}: ${now.title}. Open the outline`} className={cn("group flex h-11 min-w-0 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-muted data-[state=open]:bg-muted", ring)}>
            <span className="min-w-0">
              <span className="block truncate text-xs leading-4 text-muted-foreground">{course}</span>
              <span className="flex items-center gap-1 font-medium"><span className="truncate">{now.title}</span><HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className="shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" /></span>
            </span>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[min(360px,94vw)] p-0">
            <p className="flex items-baseline justify-between border-b border-border px-4 py-3"><span className="font-medium"><AnimatedCounter value={count} /> of {all.length} lessons done</span><span className="text-xs text-muted-foreground">{left ? `${left} min left` : "All done"}</span></p>
            <div className="max-h-80 overflow-y-auto p-1.5">
              {chapters.map((c) => (
                <section key={c.title} aria-label={c.title} className="pb-2 last:pb-0">
                  <p className="px-2.5 pb-1 pt-2 text-xs text-muted-foreground">{c.title}</p>
                  <ol>
                    {c.lessons.map((l) => {
                      const ok = done.includes(l.id);
                      return (
                        <li key={l.id}><PopoverClose onClick={() => onLessonChange(l.id)} aria-current={l.id === lesson ? "step" : undefined} className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted", l.id === lesson && "bg-muted font-medium")}>
                          <span role="img" aria-label={ok ? "Done" : "To do"} className={cn("grid size-4 shrink-0 place-items-center rounded-full border", ok ? "border-emerald-600 bg-emerald-600 text-white" : "border-foreground/25")}>{ok && <HugeiconsIcon icon={Tick02Icon} size={10} strokeWidth={3} aria-hidden />}</span>
                          <span className="min-w-0 flex-1 truncate">{l.title}</span><span className="text-xs font-normal tabular-nums text-muted-foreground">{l.minutes} min</span>
                        </PopoverClose></li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {streak !== undefined && <span aria-label={`${streak} days in a row`} className="mr-2 flex items-center gap-1 font-medium max-sm:hidden"><HugeiconsIcon icon={FireIcon} size={16} aria-hidden className="text-orange-500" /><AnimatedCounter value={streak} /></span>}
          <button type="button" aria-label="Previous lesson" disabled={index === 0} onClick={() => onLessonChange(all[index - 1].id)} className={cn(iconBtn, "max-sm:hidden")}><HugeiconsIcon icon={ArrowLeft01Icon} size={17} aria-hidden /></button>
          <span className="w-12 text-center tabular-nums text-muted-foreground max-md:hidden">{index + 1} / {all.length}</span>
          <button type="button" aria-label="Next lesson" disabled={index === all.length - 1} onClick={() => onLessonChange(all[index + 1].id)} className={cn(iconBtn, "max-sm:hidden")}><HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden /></button>
          <button type="button" aria-pressed={finished} aria-label={finished ? "Lesson done. Mark it as not done" : "Finish this lesson"} onClick={finish}
            className={cn("ml-1 flex h-9 items-center overflow-hidden rounded-full px-4 font-medium transition-colors focus-visible:ring-offset-2 focus-visible:ring-offset-background", ring, finished ? "bg-muted text-foreground" : "bg-foreground text-background hover:opacity-90")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={String(finished)} initial={reduced ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduced ? undefined : { y: -12, opacity: 0 }} transition={{ duration: 0.13 }} className="flex items-center gap-1.5">
                {finished ? <><HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} aria-hidden />Done</> : <span>Finish<span className="max-sm:hidden"> lesson</span></span>}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
      <div role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={count} className="flex gap-[3px] px-px">
        {chapters.map((c) => (
          <span key={c.title} className="flex gap-px [&:not(:last-child)]:mr-1" style={{ flex: c.lessons.reduce((n, l) => n + l.minutes, 0) }}>
            {c.lessons.map((l) => (
              <span key={l.id} className={cn("relative h-[3px] overflow-hidden transition-colors", l.id === lesson ? "bg-foreground/35" : "bg-foreground/10")} style={{ flex: l.minutes }}>
                <motion.span className="absolute inset-0 origin-left bg-foreground" initial={false} animate={{ scaleX: done.includes(l.id) ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }} />
              </span>
            ))}
          </span>
        ))}
      </div>
    </header>
  );
}
