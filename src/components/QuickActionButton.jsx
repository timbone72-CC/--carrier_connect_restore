import React, { useState } from "react";
import { Plus, Briefcase, UserPlus, FileText, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function QuickActionButton({ userRole = "driver" }) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const driverActions = [
    {
      icon: Briefcase,
      label: "Find Jobs",
      color: "bg-blue-500 hover:bg-blue-600",
      action: () => navigate(createPageUrl("JobBoard")),
    },
    {
      icon: FileText,
      label: "My Applications",
      color: "bg-purple-500 hover:bg-purple-600",
      action: () => navigate(createPageUrl("MyApplications")),
    },
  ];

  const fleetActions = [
    {
      icon: Briefcase,
      label: "Post Job",
      color: "bg-blue-500 hover:bg-blue-600",
      action: () => navigate(createPageUrl("JobManagement")),
    },
    {
      icon: UserPlus,
      label: "Find Drivers",
      color: "bg-green-500 hover:bg-green-600",
      action: () => navigate(createPageUrl("DriverDiscovery")),
    },
  ];

  const actions = userRole === "fleet_manager" ? fleetActions : driverActions;

  const handleAction = (actionFn) => {
    actionFn();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-16 right-0 space-y-3 mb-3"
          >
            {actions.map((action, index) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Button
                  onClick={() => handleAction(action.action)}
                  className={`${action.color} text-white shadow-lg flex items-center gap-2 min-w-[160px]`}
                >
                  <action.icon className="w-4 h-4" />
                  {action.label}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all ${
          isOpen 
            ? "bg-gray-800 rotate-45" 
            : "bg-[#FFB703] hover:bg-[#E5A503]"
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <Plus className="w-6 h-6 text-[#0D1B2A]" />
        )}
      </motion.button>
    </div>
  );
}