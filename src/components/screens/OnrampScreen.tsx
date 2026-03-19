"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function OnrampScreen() {
  return (
    <div className="px-4 pt-6 pb-24 space-y-5">
      <div>
        <h1 className="font-serif text-2xl text-forest-900">Fiat Onramp</h1>
        <p className="text-sm text-forest-500 mt-1">
          Fund your DCA directly from M-PESA
        </p>
      </div>

      {/* Coming Soon Hero */}
      <Card variant="elevated" padding="lg" className="text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-20 h-20 bg-forest-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="40" height="40" viewBox="0 0 40 40">
              <rect x="8" y="12" width="24" height="18" rx="3" fill="none" stroke="#0D3D2B" strokeWidth="2" />
              <circle cx="20" cy="21" r="4" fill="none" stroke="#C9A84C" strokeWidth="2" />
              <path d="M8 17 L32 17" stroke="#0D3D2B" strokeWidth="2" />
            </svg>
          </div>
          <Badge variant="gold" size="md">Coming Soon</Badge>
          <h2 className="font-serif text-xl text-forest-900 mt-3 mb-2">
            M-PESA to Crypto
          </h2>
          <p className="text-sm text-forest-500 max-w-[260px] mx-auto">
            Go from M-PESA to Gold, Bitcoin, and Ethereum in just 3 taps. Powered by Fonbnk.
          </p>
        </motion.div>
      </Card>

      {/* How it works */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-4">How it will work</h3>
        <div className="space-y-4">
          {[
            {
              step: "1",
              title: "Set your amount",
              desc: "Choose how much to invest from your M-PESA balance",
            },
            {
              step: "2",
              title: "Pay via M-PESA",
              desc: "Receive an STK push to confirm payment on your phone",
            },
            {
              step: "3",
              title: "Auto-invest",
              desc: "Your USDm arrives and is automatically invested per your strategy",
            },
          ].map((item) => (
            <div key={item.step} className="flex gap-3">
              <div className="w-8 h-8 bg-gold-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-gold-700">{item.step}</span>
              </div>
              <div>
                <p className="font-medium text-sm text-forest-900">{item.title}</p>
                <p className="text-xs text-forest-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Waitlist CTA */}
      <Card className="text-center bg-gradient-to-br from-forest-900 to-forest-800 text-cream-50">
        <h3 className="font-serif text-lg text-cream-50 mb-2">
          Be the first to know
        </h3>
        <p className="text-sm text-cream-300 mb-4">
          Join the waitlist for M-PESA onramp access
        </p>
        <Button variant="secondary" fullWidth>
          Join Waitlist
        </Button>
      </Card>

      {/* Supported markets */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">Supported Markets</h3>
        <div className="grid grid-cols-2 gap-2">
          {["Kenya", "Nigeria", "Ghana", "Tanzania"].map((country) => (
            <div
              key={country}
              className="bg-cream-200 rounded-xl px-3 py-2 text-sm text-forest-700 text-center"
            >
              {country}
            </div>
          ))}
        </div>
        <p className="text-xs text-forest-400 mt-3 text-center">
          More markets coming with Fonbnk integration
        </p>
      </Card>
    </div>
  );
}
