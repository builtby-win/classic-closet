import { autoUpdate, flip, offset, shift, size, useFloating } from '@floating-ui/react-dom';
import type { Placement, ReferenceType } from '@floating-ui/react-dom';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Anchored layer: portalled to <body> (no ancestor can clip it), fixed-positioned,
 * and flipped/shifted to stay inside the viewport wherever its anchor sits.
 *
 * - `variant="menu"` (default): anchored to the element given to `trigger`; closes on outside press and Escape.
 * - `variant="tooltip"`: anchored to an external `anchor` (element or virtual rect); inert, so it never
 *   takes pointer events or focus and is dismissed only by whoever owns `open`.
 */
export function Popover(props: {
  open: boolean;
  children: ReactNode;
  className?: string;
  role?: string;
  id?: string;
  placement?: Placement;
  gap?: number;
} & (
  | { variant?: 'menu'; onOpenChange: (open: boolean) => void; trigger: (ref: (el: HTMLElement | null) => void) => ReactNode }
  | { variant: 'tooltip'; anchor: ReferenceType | null }
)) {
  const { open } = props;
  const { refs, floatingStyles } = useFloating({
    open,
    placement: props.placement ?? 'bottom-start',
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(props.gap ?? 6),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight = `${Math.max(120, availableHeight)}px`;
        },
      }),
    ],
  });

  const tooltipAnchor = props.variant === 'tooltip' ? props.anchor : null;
  useEffect(() => {
    if (props.variant === 'tooltip') refs.setReference(tooltipAnchor);
  }, [props.variant, tooltipAnchor, refs]);

  const onOpenChange = props.variant === 'tooltip' ? null : props.onOpenChange;
  useEffect(() => {
    if (!open || !onOpenChange) return;
    const onPress = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      const anchor = refs.reference.current;
      if ((anchor instanceof Element && anchor.contains(target)) || refs.floating.current?.contains(target)) return;
      onOpenChange(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('mousedown', onPress);
    window.addEventListener('touchstart', onPress);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPress);
      window.removeEventListener('touchstart', onPress);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onOpenChange, refs]);

  const inert = props.variant === 'tooltip';
  return (
    <>
      {props.variant !== 'tooltip' && props.trigger(refs.setReference)}
      {open && createPortal(
        <div ref={refs.setFloating} style={{ ...floatingStyles, zIndex: 60, pointerEvents: inert ? 'none' : undefined }}>
          <div id={props.id} className={props.className} role={props.role}>{props.children}</div>
        </div>,
        document.body,
      )}
    </>
  );
}
