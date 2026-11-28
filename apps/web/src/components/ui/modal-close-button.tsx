'use client';

import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/** Close X button that visibly rotates before invoking `onClose`. */
export function ModalCloseButton({
  onClose,
  className,
  iconClassName,
  label = 'Close',
}: {
  onClose: () => void;
  className?: string;
  iconClassName?: string;
  label?: string;
}) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const handleClick = () => {
    if (closing) return;
    setClosing(true);
    timer.current = window.setTimeout(() => {
      onClose();
      setClosing(false);
    }, 170);
  };

  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={handleClick}
      whileHover={{ rotate: 90 }}
      animate={closing ? { rotate: 180, scale: 0.9 } : { rotate: 0, scale: 1 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-brand hover:text-brand',
        className,
      )}
    >
      <X className={cn('h-4 w-4', iconClassName)} />
    </motion.button>
  );
}
