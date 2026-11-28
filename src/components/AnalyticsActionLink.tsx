"use client";

import React from "react";
import { trackAnalyticsEvent, type AnalyticsEventName } from "@/lib/analytics";

interface AnalyticsActionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  eventName: AnalyticsEventName;
  eventParams?: Record<string, string>;
  children: React.ReactNode;
}

export function AnalyticsActionLink({
  eventName,
  eventParams,
  onClick,
  children,
  ...rest
}: AnalyticsActionLinkProps) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        trackAnalyticsEvent(eventName, eventParams);
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
