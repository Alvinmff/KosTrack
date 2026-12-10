"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

/**
 * Tombol pengalih mode terang dan mode gelap.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
      className={className}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-kt-accent" />
      ) : (
        <Moon className="h-4 w-4 text-kt-primary" />
      )}
    </Button>
  );
}
