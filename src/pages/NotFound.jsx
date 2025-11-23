import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Search, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0D1B2A] to-[#1B2B3A] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-2xl"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Truck className="w-32 h-32 mx-auto text-[#FFB703] mb-4" />
          <h1 className="text-9xl font-bold text-[#FFB703] mb-4">404</h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl font-bold text-white mb-4">Route Not Found</h2>
          <p className="text-gray-300 text-lg mb-8">
            Looks like this page took a wrong turn. Let's get you back on track!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            onClick={() => window.history.back()}
            variant="outline"
            className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-[#0D1B2A]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
          <Link to={createPageUrl("DriverDashboard")}>
            <Button className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A] w-full sm:w-auto">
              <Home className="w-4 h-4 mr-2" />
              Go to Dashboard
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 pt-8 border-t border-gray-700"
        >
          <p className="text-gray-400 text-sm mb-4">Popular destinations:</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to={createPageUrl("JobBoard")}>
              <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                Job Board
              </Button>
            </Link>
            <Link to={createPageUrl("DriverProfile")}>
              <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                My Profile
              </Button>
            </Link>
            <Link to={createPageUrl("MyApplications")}>
              <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                Applications
              </Button>
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}