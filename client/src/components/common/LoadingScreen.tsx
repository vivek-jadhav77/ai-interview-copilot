import { motion } from 'framer-motion';

export const LoadingScreen = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background z-50">
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4"
    >
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin" />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold gradient-text">InterviewAI</span>
      </div>
      <p className="text-sm text-muted-foreground animate-pulse">Loading your workspace...</p>
    </motion.div>
  </div>
);
