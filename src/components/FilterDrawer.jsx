import React from "react";
import { X, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";

export default function FilterDrawer({ 
  children, 
  title = "Filter Options",
  description = "Refine your search with advanced filters",
  onApply,
  onReset,
  triggerButton
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        {triggerButton || (
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-[#FFB703]" />
            {title}
          </SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        
        <div className="py-6 space-y-6">
          {children}
        </div>

        <SheetFooter className="flex gap-2 sm:gap-0">
          <Button variant="outline" onClick={onReset} className="flex-1">
            Reset
          </Button>
          <Button onClick={onApply} className="flex-1 bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
            Apply Filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}