"use client";

import { MapPin, Camera, Mic, Bell } from "lucide-react";
import type { PermissionKey } from "@/lib/types";

interface PermissionIconProps {
  permission: PermissionKey;
  className?: string;
}

export function PermissionIcon({ permission, className = "h-5 w-5" }: PermissionIconProps) {
  switch (permission) {
    case "location":
      return <MapPin className={className} />;
    case "camera":
      return <Camera className={className} />;
    case "microphone":
      return <Mic className={className} />;
    case "notifications":
      return <Bell className={className} />;
  }
}
