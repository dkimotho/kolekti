"use client";

import { motion } from "framer-motion";
import React from "react";

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
}

export function TabBar({ tabs, activeTab, onTabChange }: TabBarProps) {
  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/90 backdrop-blur-lg border-t border-cream-300 z-50">
      <div className="flex items-center justify-around py-2 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="relative flex flex-col items-center gap-0.5 px-4 py-1"
          >
            <div
              className={`transition-colors duration-200 ${
                activeTab === tab.id ? "text-forest-900" : "text-forest-400"
              }`}
            >
              {tab.icon}
            </div>
            <span
              className={`text-[10px] font-medium transition-colors duration-200 ${
                activeTab === tab.id ? "text-forest-900" : "text-forest-400"
              }`}
            >
              {tab.label}
            </span>
            {activeTab === tab.id && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-forest-900 rounded-full"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
