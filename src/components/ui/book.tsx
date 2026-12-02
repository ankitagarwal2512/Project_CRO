import { cn } from "@/lib/utils";
import React, { type ComponentProps } from "react";

/* 3D book: a cover that tilts open on hover to show its page edge.

   From the supplied shadcn-style component, adapted to this project (Vite + Tailwind v4, no
   shadcn theme):
   - `cover`: an image that fills the whole front (e.g. a report cover), under the binding
     shading. `aspect`: the cover's proportions (defaults to the original 49/60).
   - `@container` on the root, sized to the book, so the depth (in cqw) is measured against
     the book, not the viewport.
   - `[contain:inline-size]` in place of `contain-inline-size`, which Tailwind v4 lacks.
   - a hairline border colour in place of shadcn's `border-border` token.
   The custom utilities it uses (shadow-book, bg-book-bind-bg, bg-book-pages) are defined in
   src/index.css. `texture` expects a `bg-ali` texture image utility, which is not defined here.
   - `tilt` / `hoverTilt`: the turn at rest and on hover (defaults 0deg / -20deg, the original
     behaviour). A resting tilt shows the page edge and back board without a hover.
   - `backColor`: the back board, when it should read apart from the cover.
   - `tiltX`: a lean back or forward, in degrees, for pointer-following.
   - perspective scales with the width (the original 900px suits its 196px book; a fixed
     900px makes a larger book warp into a steep keystone when it turns). */

interface BookProps {
  children?: React.ReactNode;
  color?: string;
  textColor?: string;
  texture?: boolean;
  depth?: number;
  variant?: "default" | "simple";
  illustration?: React.ReactNode;
  width?: number;
  /** image filling the front cover */
  cover?: string;
  /** alt text for the cover image; empty when the book sits next to its own title */
  coverAlt?: string;
  /** cover proportions as width/height, e.g. "893/1263" for A4 */
  aspect?: string;
  /** turn at rest, in degrees (negative shows the page edge on the right) */
  tilt?: number;
  /** turn on hover, in degrees */
  hoverTilt?: number;
  /** back board colour (defaults to the cover colour) */
  backColor?: string;
  /** lean, in degrees (rotateX) */
  tiltX?: number;
}

export function Book(props: BookProps) {
  const {
    children,
    color = "#f50537",
    depth,
    texture,
    variant = "default",
    textColor,
    illustration,
    width,
    cover,
    coverAlt = "",
    aspect = "49/60",
    tilt = 0,
    hoverTilt = -20,
    backColor,
    tiltX = 0,
  } = props;
  return (
    <div
      className={cn("@container w-fit inline-block group")}
      style={
        {
          /* a size container cannot take its width from its content, so it is given the
             book's width; the depth (cqw) is then a share of the book, as intended */
          width: "var(--book-width)",
          perspective: Math.round((width || 196) * 4.6) + "px",
          "--book-color": color,
          "--text-color": textColor,
          "--book-depth": (depth || 4) + "cqw",
          "--book-width": (width || 196) + "px",
          "--book-tilt": tilt + "deg",
          "--book-tilt-x": tiltX + "deg",
          "--book-tilt-hover": hoverTilt + "deg",
          "--book-back": backColor || color,
        } as React.CSSProperties
      }
    >
      <div
        className="[contain:inline-size] w-fit relative [transform-style:preserve-3d] min-w-[calc(var(--book-width))] transition-transform duration-500 ease-out [transform:rotateX(var(--book-tilt-x))_rotateY(var(--book-tilt))] group-hover:[transform:rotateX(var(--book-tilt-x))_rotateY(var(--book-tilt-hover))_scale(1.066)_translateX(-8px)]"
        style={{ aspectRatio: aspect }}
      >
        <Stack
          align="stretch"
          className="rounded-l border border-black/10 rounded-r shadow-book bg-stone-100 dark:bg-stone-800 bg-[var(--book-color)] size-full absolute overflow-hidden"
        >
          {cover && (
            <img src={cover} alt={coverAlt} draggable={false} className="absolute inset-0 size-full object-cover" />
          )}
          {cover && (
            <div aria-hidden={true} className="absolute inset-y-0 left-0 mix-blend-overlay min-w-[8.2%] bg-book-bind-bg" />
          )}
          {!cover && variant !== "simple" && (
            <Stack
              shrink
              grow
              direction="row"
              className={cn("min-w-[calc(var(--book-width))] bg-[var(--book-color)] relative overflow-hidden")}
            >
              <div className="absolute inset-y-0 mix-blend-overlay opacity-100 min-w-[8.2%] bg-book-bind-bg" />
              {illustration && <div className="object-cover">{illustration}</div>}
            </Stack>
          )}
          {!cover && (
            <Stack grow={variant === "simple"} direction="row" className="h-fit">
              <div className="mix-blend-overlay opacity-100 min-w-[8.2%] bg-book-bind-bg h-full" />
              <div className="[contain:inline-size] w-full">{children}</div>
            </Stack>
          )}
          {texture && (
            <div aria-hidden={true} className="absolute bg-ali bg-no-repeat bg-cover inset-0 mix-blend-hard-light opacity-60" />
          )}
        </Stack>
        <div
          aria-hidden={true}
          className="absolute bg-book-pages w-[calc(var(--book-depth)-2px)] h-[calc(100%-2*6px)] top-[3px]"
          style={{
            /* the page edge faces away from the light: a light shade gives it contrast even on
               a pale ground, darker towards the spine */
            boxShadow: "inset 0 0 0 999px rgba(70,58,38,.10), inset 6px 0 8px -4px rgba(0,0,0,.18)",
            transform:
              "translateX(calc(var(--book-width) - var(--book-depth) / 2 - 3px)) rotateY(90deg) translateX(calc(var(--book-depth) / 2))",
          }}
        />
        <div
          aria-hidden={true}
          className="rounded-l-md rounded-r bg-[var(--book-back)] book-bg absolute left-0 w-full h-full"
          style={{
            transform: "translateZ(calc(-1 * var(--book-depth)))",
          }}
        />
      </div>
    </div>
  );
}

type FlexAlignItems = "stretch" | "start" | "end" | "center";
type FlexJustifyContent = "stretch" | "start" | "end" | "space-between" | "space-around" | "space-evenly" | "center";

interface StackProps extends ComponentProps<"div"> {
  children: React.ReactNode;
  direction?: "column" | "row";
  align?: FlexAlignItems;
  justify?: FlexJustifyContent;
  gap?: number;
  padding?: number;
  grow?: boolean;
  shrink?: boolean;
  wrap?: boolean;
  className?: string;
}

function Stack(props: StackProps) {
  const {
    children,
    shrink = false,
    grow = false,
    justify = "start",
    align = "start",
    wrap = false,
    padding = 0,
    gap = 0,
    direction = "column",
    className,
    ...etc
  } = props;

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flex: "initial",
        flexDirection: direction,
        alignItems: align === "start" ? "flex-start" : align === "end" ? "flex-end" : align,
        justifyContent: justify === "start" ? "flex-start" : justify === "end" ? "flex-end" : justify,
        flexWrap: wrap ? "wrap" : "nowrap",
        flexGrow: grow ? 1 : 0,
        flexShrink: shrink ? 1 : 0,
        padding: padding * 4 + "px",
        gap: gap * 4 + "px",
      }}
      {...etc}
    >
      {children}
    </div>
  );
}

export { Stack };
export default Book;
