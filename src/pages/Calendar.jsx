
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Calendar as CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  AlertCircle,
  Briefcase,
  Shield,
  Users,
  Trash2 // Added Trash2 icon
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";

export default function Calendar() {
  const [user, setUser] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    event_type: "job",
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    location: "",
    all_day: false,
    reminder_minutes: 30,
    _id: null, // Added _id for editing existing events
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: events = [] } = useQuery({
    queryKey: ["schedule", user?.id],
    queryFn: () => user ? base44.entities.Schedule.filter({ user_id: user.id }) : [],
    enabled: !!user,
  });

  const createEventMutation = useMutation({
    mutationFn: (eventData) => base44.entities.Schedule.create(eventData),
    onSuccess: () => {
      queryClient.invalidateQueries(["schedule"]);
      setIsDialogOpen(false);
      toast.success("Event created!");
      resetForm();
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Schedule.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["schedule"]);
      setIsDialogOpen(false); // Close dialog after update
      toast.success("Event updated!");
      resetForm();
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id) => base44.entities.Schedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["schedule"]);
      toast.success("Event deleted!");
    },
  });

  const resetForm = () => {
    setFormData({
      event_type: "job",
      title: "",
      description: "",
      start_date: "",
      end_date: "",
      location: "",
      all_day: false,
      reminder_minutes: 30,
      _id: null, // Reset _id
    });
  };

  // handleCreateEvent is replaced by handleSaveEvent which covers both create and update
  // The dialog trigger button now handles opening the dialog for new events.

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getEventsForDay = (day) => {
    return events.filter(event => {
      const eventDate = new Date(event.start_date);
      return isSameDay(eventDate, day);
    });
  };

  const selectedDayEvents = getEventsForDay(selectedDate);

  const getEventIcon = (type) => {
    const icons = {
      job: Briefcase,
      compliance: Shield,
      meeting: Users,
      reminder: AlertCircle,
      maintenance: Clock,
    };
    return icons[type] || Clock;
  };

  const getEventColor = (type) => {
    const colors = {
      job: "bg-blue-100 text-blue-800 border-blue-200",
      compliance: "bg-red-100 text-red-800 border-red-200",
      meeting: "bg-purple-100 text-purple-800 border-purple-200",
      reminder: "bg-yellow-100 text-yellow-800 border-yellow-200",
      maintenance: "bg-green-100 text-green-800 border-green-200",
    };
    return colors[type] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const handleEventClick = (event) => {
    // Set event for editing
    setFormData({
      event_type: event.event_type,
      title: event.title,
      description: event.description || "",
      // Format dates to datetime-local string for input type
      start_date: event.start_date ? format(new Date(event.start_date), "yyyy-MM-dd'T'HH:mm") : "",
      end_date: event.end_date ? format(new Date(event.end_date), "yyyy-MM-dd'T'HH:mm") : "",
      location: event.location || "",
      all_day: event.all_day || false,
      reminder_minutes: event.reminder_minutes || 30,
      _id: event.id,
    });
    setIsDialogOpen(true);
  };

  const handleSaveEvent = () => {
    if (!formData.title || !formData.start_date) {
      toast.error("Title and start date are required");
      return;
    }

    const eventData = {
      ...formData,
      user_id: user.id,
      status: "scheduled",
    };

    if (formData._id) {
      // Update existing event
      const { _id, ...dataToUpdate } = eventData;
      updateEventMutation.mutate({ id: _id, data: dataToUpdate });
    } else {
      // Create new event
      createEventMutation.mutate(eventData);
    }
  };

  const handleDeleteEvent = (eventId) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      deleteEventMutation.mutate(eventId);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            <CalendarIcon className="w-8 h-8 inline text-[#FFB703] mr-2" />
            Schedule & Calendar
          </h1>
          <p className="text-gray-600">Manage your jobs, meetings, and reminders</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]"
              onClick={() => {
                resetForm(); // Reset form for new event
                setIsDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{formData._id ? "Edit Event" : "Create New Event"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Event Type</Label>
                <Select
                  value={formData.event_type}
                  onValueChange={(value) => setFormData({ ...formData, event_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="job">Job</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="reminder">Reminder</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Title</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Event title"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Event description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Start Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <Label>End Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>Location</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Event location"
                />
              </div>
              <Button
                onClick={handleSaveEvent}
                className="w-full bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]"
              >
                {formData._id ? "Save Changes" : "Create Event"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <Card className="lg:col-span-2 shadow-lg border-none">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{format(currentDate, "MMMM yyyy")}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentDate(new Date())}
                >
                  Today
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}
              
              {daysInMonth.map((day) => {
                const dayEvents = getEventsForDay(day);
                const isSelected = isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                
                return (
                  <button
                    key={day.toString()}
                    onClick={() => setSelectedDate(day)}
                    className={`
                      min-h-[80px] p-2 rounded-lg border transition-all
                      ${isSelected ? "border-[#FFB703] bg-[#FFB703] bg-opacity-10" : "border-gray-200 hover:border-[#FFB703]"}
                      ${isToday ? "ring-2 ring-[#FFB703]" : ""}
                      ${!isSameMonth(day, currentDate) ? "opacity-40" : ""}
                    `}
                  >
                    <div className="text-left">
                      <span className={`text-sm font-semibold ${isToday ? "text-[#FFB703]" : ""}`}>
                        {format(day, "d")}
                      </span>
                      <div className="mt-1 space-y-1">
                        {dayEvents.slice(0, 2).map((event) => (
                          <div
                            key={event.id}
                            className={`text-xs p-1 rounded truncate ${getEventColor(event.event_type)}`}
                          >
                            {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-xs text-gray-500">+{dayEvents.length - 2} more</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Events List */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-lg">
              {format(selectedDate, "MMMM d, yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedDayEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDayEvents.map((event) => {
                  const Icon = getEventIcon(event.event_type);
                  
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-3 rounded-lg border ${getEventColor(event.event_type)} cursor-pointer group relative`}
                      onClick={() => handleEventClick(event)}
                    >
                      <div className="flex items-start gap-2 mb-2">
                        <Icon className="w-4 h-4 mt-0.5" />
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{event.title}</h3>
                          {event.description && (
                            <p className="text-xs mt-1 opacity-80">{event.description}</p>
                          )}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent opening the dialog when deleting
                            handleDeleteEvent(event.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                          aria-label="Delete event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-xs opacity-80">
                        <Clock className="w-3 h-3" />
                        <span>{format(new Date(event.start_date), "h:mm a")}</span>
                        {event.location && (
                          <>
                            <MapPin className="w-3 h-3 ml-2" />
                            <span>{event.location}</span>
                          </>
                        )}
                      </div>
                      <Badge className="mt-2 text-xs capitalize">
                        {event.status}
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No events scheduled</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
