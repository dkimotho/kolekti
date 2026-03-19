"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";

interface OnboardingScreenProps {
  onComplete: () => void;
  onConnect: () => void;
}

const slides = [
  {
    title: "Grow your wealth,\nautomatically",
    subtitle:
      "Invest into Gold, Bitcoin, and Ethereum with automatic dollar-cost averaging from your MiniPay wallet.",
    illustration: (
      <div className="relative w-48 h-48 mx-auto">
        {/* Animated gold coins */}
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: `${20 + i * 20}%`,
              top: "0%",
            }}
            animate={{
              y: [0, 160],
              opacity: [0, 1, 1, 0],
              rotate: [0, 15, -10, 5],
            }}
            transition={{
              duration: 3,
              delay: i * 0.4,
              repeat: Infinity,
              ease: "easeIn",
            }}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 shadow-lg flex items-center justify-center">
              <span className="text-xs font-bold text-gold-900">Au</span>
            </div>
          </motion.div>
        ))}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-16 bg-gradient-to-t from-gold-200/50 to-transparent rounded-full blur-xl" />
      </div>
    ),
  },
  {
    title: "Pick your mix",
    subtitle:
      "Choose how to split your investment across Gold, Bitcoin, and Ethereum. Adjust anytime.",
    illustration: (
      <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
        <svg width="160" height="160" viewBox="0 0 160 160">
          {/* Gold segment */}
          <motion.circle
            cx="80" cy="80" r="60"
            fill="none"
            stroke="#C9A84C"
            strokeWidth="20"
            strokeDasharray="188.5 188.5"
            strokeDashoffset="0"
            initial={{ strokeDashoffset: 377 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="-rotate-90 origin-center"
          />
          {/* BTC segment */}
          <motion.circle
            cx="80" cy="80" r="60"
            fill="none"
            stroke="#F7931A"
            strokeWidth="20"
            strokeDasharray="113.1 264"
            strokeDashoffset="0"
            initial={{ strokeDashoffset: 377 }}
            animate={{ strokeDashoffset: -188.5 }}
            transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
            className="-rotate-90 origin-center"
          />
          {/* ETH segment */}
          <motion.circle
            cx="80" cy="80" r="60"
            fill="none"
            stroke="#627EEA"
            strokeWidth="20"
            strokeDasharray="75.4 301.6"
            strokeDashoffset="0"
            initial={{ strokeDashoffset: 377 }}
            animate={{ strokeDashoffset: -301.6 }}
            transition={{ duration: 1.5, delay: 0.6, ease: "easeOut" }}
            className="-rotate-90 origin-center"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-2xl font-serif text-forest-900">50/30/20</span>
          <span className="text-xs text-forest-500">Your mix</span>
        </div>
      </div>
    ),
  },
  {
    title: "Set it. Forget it.\nWatch it grow.",
    subtitle:
      "Your investments run on autopilot. Check in anytime to see your wealth growing steadily.",
    illustration: (
      <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
        <svg width="200" height="120" viewBox="0 0 200 120">
          <motion.path
            d="M 10 100 Q 40 90 60 80 T 100 50 T 150 25 T 190 10"
            fill="none"
            stroke="#0D3D2B"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
          />
          <motion.path
            d="M 10 100 Q 40 90 60 80 T 100 50 T 150 25 T 190 10 V 120 H 10 Z"
            fill="url(#onboardGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            transition={{ duration: 2, delay: 0.5 }}
          />
          <defs>
            <linearGradient id="onboardGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D3D2B" />
              <stop offset="100%" stopColor="#0D3D2B" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    ),
  },
];

export function OnboardingScreen({ onComplete, onConnect }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const isLast = currentSlide === slides.length - 1;

  return (
    <div className="min-h-screen bg-cream-200 bg-african-pattern flex flex-col">
      {/* Skip */}
      <div className="flex justify-end p-4">
        <button
          onClick={onComplete}
          className="text-sm text-forest-500 hover:text-forest-700 font-medium"
        >
          Skip
        </button>
      </div>

      {/* Slide content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            {/* Illustration */}
            <div className="mb-12">{slides[currentSlide].illustration}</div>

            {/* Text */}
            <h1 className="font-serif text-3xl text-forest-900 whitespace-pre-line mb-4 leading-tight">
              {slides[currentSlide].title}
            </h1>
            <p className="text-forest-600 text-base leading-relaxed max-w-[280px] mx-auto">
              {slides[currentSlide].subtitle}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom */}
      <div className="px-8 pb-12">
        {/* Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <motion.div
              key={i}
              className={`h-2 rounded-full ${
                i === currentSlide ? "bg-forest-900" : "bg-forest-200"
              }`}
              animate={{ width: i === currentSlide ? 24 : 8 }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>

        {/* CTA */}
        {isLast ? (
          <Button
            fullWidth
            size="lg"
            onClick={() => {
              onConnect();
              onComplete();
            }}
          >
            Connect MiniPay Wallet
          </Button>
        ) : (
          <Button
            fullWidth
            size="lg"
            onClick={() => setCurrentSlide((s) => s + 1)}
          >
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
