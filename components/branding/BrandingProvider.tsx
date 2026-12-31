"use client";

import React, { createContext, useContext, useState } from "react";
import type { BrandingConfig } from "@/lib/branding";
import { DEFAULT_BRANDING } from "@/lib/branding";

interface BrandingContextValue {
  branding: BrandingConfig;
  setBranding: React.Dispatch<React.SetStateAction<BrandingConfig>>;
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: DEFAULT_BRANDING,
  setBranding: () => {},
});

export function BrandingProvider({
  initialBranding,
  children,
}: {
  initialBranding: BrandingConfig;
  children: React.ReactNode;
}) {
  const [branding, setBranding] = useState<BrandingConfig>(initialBranding);

  return (
    <BrandingContext.Provider value={{ branding, setBranding }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  return useContext(BrandingContext);
}
