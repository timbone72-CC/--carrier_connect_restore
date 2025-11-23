import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Keyboard } from "lucide-react";

export default function KeyboardShortcuts() {
  const [showHelp, setShowHelp] = useState(false);
  const navigate = useNavigate();

  const shortcuts = [
    { keys: ["?"], description: "Show keyboard shortcuts", action: () => setShowHelp(true) },
    { keys: ["g", "h"], description: "Go to Dashboard", action: () => navigate(createPageUrl("DriverDashboard")) },
    { keys: ["g", "j"], description: "Go to Jobs", action: () => navigate(createPageUrl("JobBoard")) },
    { keys: ["g", "a"], description: "Go to Applications", action: () => navigate(createPageUrl("MyApplications")) },
    { keys: ["g", "p"], description: "Go to Profile", action: () => navigate(createPageUrl("DriverProfile")) },
    { keys: ["g", "m"], description: "Go to Messages", action: () => navigate(createPageUrl("Messages")) },
    { keys: ["g", "c"], description: "Go to Calendar", action: () => navigate(createPageUrl("Calendar")) },
    { keys: ["g", "s"], description: "Go to Settings", action: () => navigate(createPageUrl("Settings")) },
    { keys: ["/"], description: "Focus search", action: () => {
      const searchInput = document.querySelector('input[type="search"], input[placeholder*="Search"]');
      if (searchInput) searchInput.focus();
    }},
    { keys: ["Escape"], description: "Close dialogs", action: () => setShowHelp(false) },
  ];

  useEffect(() => {
    const handleKeyPress = (e) => {
      // Don't trigger if user is typing in an input
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }

      const key = e.key.toLowerCase();

      // Show help
      if (key === "?") {
        e.preventDefault();
        setShowHelp(true);
        return;
      }

      // Close help
      if (key === "escape" && showHelp) {
        setShowHelp(false);
        return;
      }

      // Two-key shortcuts (g + letter)
      if (key === "g") {
        e.preventDefault();
        const secondKeyListener = (e2) => {
          const secondKey = e2.key.toLowerCase();
          const shortcut = shortcuts.find(s => 
            s.keys.length === 2 && s.keys[0] === "g" && s.keys[1] === secondKey
          );
          
          if (shortcut) {
            e2.preventDefault();
            shortcut.action();
          }
          
          document.removeEventListener("keydown", secondKeyListener);
        };
        
        document.addEventListener("keydown", secondKeyListener);
        
        // Remove listener after 2 seconds if no second key pressed
        setTimeout(() => {
          document.removeEventListener("keydown", secondKeyListener);
        }, 2000);
        return;
      }

      // Single key shortcuts
      const shortcut = shortcuts.find(s => 
        s.keys.length === 1 && s.keys[0].toLowerCase() === key
      );
      
      if (shortcut) {
        e.preventDefault();
        shortcut.action();
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [showHelp, navigate]);

  return (
    <Dialog open={showHelp} onOpenChange={setShowHelp}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[#FFB703]" />
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-4">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
              <span className="text-sm text-gray-700">{shortcut.description}</span>
              <div className="flex gap-1">
                {shortcut.keys.map((key, i) => (
                  <React.Fragment key={i}>
                    <Badge variant="outline" className="font-mono text-xs">
                      {key === " " ? "Space" : key}
                    </Badge>
                    {i < shortcut.keys.length - 1 && (
                      <span className="text-gray-400 text-xs mx-1">then</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-500 text-center mt-4">
          Press <Badge variant="outline" className="font-mono">?</Badge> anytime to show this dialog
        </div>
      </DialogContent>
    </Dialog>
  );
}