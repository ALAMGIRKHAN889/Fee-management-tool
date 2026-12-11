'use client';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';

// Har page change par halki animation: tab pages neeche se, andar wale pages (detail/edit) side se
export default function Template({ children }) {
  const pathname = usePathname();
  const sub = pathname.split('/').filter(Boolean).length > 1;
  return (
    <motion.div
      initial={sub ? { opacity: 0, x: 28 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
