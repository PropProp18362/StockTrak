"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "./button";
import { cn } from "../lib/cn";

interface CarouselProps {
  children: React.ReactNode[];
  className?: string;
  autoPlay?: boolean;
  interval?: number;
  showDots?: boolean;
  showArrows?: boolean;
}

export const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  ({ children, className, autoPlay = false, interval = 5000, showDots = true, showArrows = true }, ref) => {
    const [currentIndex, setCurrentIndex] = React.useState(0);
    const [direction, setDirection] = React.useState(0);

    const slideVariants = {
      enterRight: { x: "100%", opacity: 0 },
      enterLeft: { x: "-100%", opacity: 0 },
      center: { x: 0, opacity: 1 },
      exitRight: { x: "-100%", opacity: 0 },
      exitLeft: { x: "100%", opacity: 0 }
    };

    const swipeConfidenceThreshold = 10000;
    const swipePower = (offset: number, velocity: number) => {
      return Math.abs(offset) * velocity;
    };

    const paginate = (newDirection: number) => {
      setDirection(newDirection);
      if (newDirection > 0) {
        setCurrentIndex((prev) => (prev === children.length - 1 ? 0 : prev + 1));
      } else {
        setCurrentIndex((prev) => (prev === 0 ? children.length - 1 : prev - 1));
      }
    };

    const goToSlide = (index: number) => {
      setDirection(index > currentIndex ? 1 : -1);
      setCurrentIndex(index);
    };

    React.useEffect(() => {
      if (!autoPlay) return;
      
      const timer = setInterval(() => {
        paginate(1);
      }, interval);

      return () => clearInterval(timer);
    }, [currentIndex, autoPlay, interval]);

    const handleDragEnd = (e: any, { offset, velocity }: any) => {
      const swipe = swipePower(offset.x, velocity.x);

      if (swipe < -swipeConfidenceThreshold) {
        paginate(1);
      } else if (swipe > swipeConfidenceThreshold) {
        paginate(-1);
      }
    };

    return (
      <div ref={ref} className={cn("relative w-full overflow-hidden", className)}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial={direction > 0 ? "enterRight" : "enterLeft"}
            animate="center"
            exit={direction > 0 ? "exitLeft" : "exitRight"}
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            onDragEnd={handleDragEnd}
            className="w-full"
          >
            {children[currentIndex]}
          </motion.div>
        </AnimatePresence>

        {showArrows && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-glass/80 backdrop-blur-sm border border-white/20"
              onClick={() => paginate(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-glass/80 backdrop-blur-sm border border-white/20"
              onClick={() => paginate(1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {showDots && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {children.map((_, index) => (
              <button
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  index === currentIndex
                    ? "bg-primary w-8"
                    : "bg-white/30 hover:bg-white/50"
                )}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);
Carousel.displayName = "Carousel";