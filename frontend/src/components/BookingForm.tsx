import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Calendar, ArrowLeft } from "lucide-react";

interface Meeting {
  id?: string;
  candidateName: string;
  position: string;
  date: string;
  time?: string;
  startTime?: string;
  endTime?: string;
  status?: "Confirmed" | "Pending";
  meetingType: string;
  meetingLink?: string;
  notes?: string;
}

interface BookingFormProps {
  onBack: () => void;
  onSubmit: (meeting: any) => void;
  editingMeeting?: Meeting | null;
}

export function BookingForm({ onBack, onSubmit, editingMeeting }: BookingFormProps) {
  const [formData, setFormData] = useState({
    candidateName: "",
    position: "",
    date: "",
    startTime: "",
    endTime: "",
    meetingType: "",
    meetingLink: "",
    notes: "",
    status: "Pending" as "Confirmed" | "Pending"
  });

  // Pre-fill form data when editing
  useEffect(() => {
    if (editingMeeting) {
      // Parse time if it's in the format "10:00 AM – 11:00 AM"
      let startTime = "";
      let endTime = "";
      let dateValue = "";

      if (editingMeeting.time) {
        const timeMatch = editingMeeting.time.match(/(\d{1,2}:\d{2}\s*[AP]M)\s*–\s*(\d{1,2}:\d{2}\s*[AP]M)/);
        if (timeMatch) {
          startTime = convertTo24Hour(timeMatch[1].trim());
          endTime = convertTo24Hour(timeMatch[2].trim());
        }
      } else {
        startTime = editingMeeting.startTime || "";
        endTime = editingMeeting.endTime || "";
      }

      // Parse date if it's in format "Oct 28, 2025"
      if (editingMeeting.date) {
        const parsedDate = new Date(editingMeeting.date);
        if (!isNaN(parsedDate.getTime())) {
          dateValue = parsedDate.toISOString().split('T')[0];
        }
      }

      setFormData({
        candidateName: editingMeeting.candidateName || "",
        position: editingMeeting.position || "",
        date: dateValue,
        startTime: startTime,
        endTime: endTime,
        meetingType: editingMeeting.meetingType || "",
        meetingLink: editingMeeting.meetingLink || "",
        notes: editingMeeting.notes || "",
        status: editingMeeting.status || "Pending"
      });
    }
  }, [editingMeeting]);

  // Helper function to convert 12-hour to 24-hour format
  const convertTo24Hour = (time12h: string): string => {
    const [time, modifier] = time12h.split(/\s+/);
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier?.toUpperCase() === 'PM') {
      hours = String(parseInt(hours, 10) + 12);
    }
    
    return `${hours.padStart(2, '0')}:${minutes}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      id: editingMeeting?.id
    };
    onSubmit(submitData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h1>{editingMeeting ? "Edit Meeting" : "Schedule a New Meeting"}</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Form Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Meeting Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Candidate Name */}
              <div className="space-y-2">
                <Label htmlFor="candidateName">Candidate Name</Label>
                <Input
                  id="candidateName"
                  placeholder="Enter candidate name"
                  value={formData.candidateName}
                  onChange={(e) => handleChange("candidateName", e.target.value)}
                  required
                />
              </div>

              {/* Position */}
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Select
                  value={formData.position}
                  onValueChange={(value: any) => handleChange("position", value)}
                  required
                >
                  <SelectTrigger id="position">
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Software Engineer">Software Engineer</SelectItem>
                    <SelectItem value="Frontend Developer">Frontend Developer</SelectItem>
                    <SelectItem value="Backend Developer">Backend Developer</SelectItem>
                    <SelectItem value="Full Stack Developer">Full Stack Developer</SelectItem>
                    <SelectItem value="DevOps Engineer">DevOps Engineer</SelectItem>
                    <SelectItem value="Product Manager">Product Manager</SelectItem>
                    <SelectItem value="UI/UX Designer">UI/UX Designer</SelectItem>
                    <SelectItem value="Data Scientist">Data Scientist</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => handleChange("startTime", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => handleChange("endTime", e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Meeting Type */}
              <div className="space-y-2">
                <Label htmlFor="meetingType">Meeting Type</Label>
                <Select
                  value={formData.meetingType}
                  onValueChange={(value: any) => handleChange("meetingType", value)}
                  required
                >
                  <SelectTrigger id="meetingType">
                    <SelectValue placeholder="Select meeting type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Onsite">Onsite</SelectItem>
                    <SelectItem value="Zoom">Online - Zoom</SelectItem>
                    <SelectItem value="Google Meet">Online - Google Meet</SelectItem>
                    <SelectItem value="Microsoft Teams">Online - Microsoft Teams</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Meeting Link (conditional) */}
              {formData.meetingType && formData.meetingType !== "Onsite" && (
                <div className="space-y-2">
                  <Label htmlFor="meetingLink">Meeting Link</Label>
                  <Input
                    id="meetingLink"
                    type="url"
                    placeholder="https://..."
                    value={formData.meetingLink}
                    onChange={(e) => handleChange("meetingLink", e.target.value)}
                  />
                </div>
              )}

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any additional notes or requirements..."
                  rows={4}
                  value={formData.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                />
              </div>

              {/* Status (only show when editing) */}
              {editingMeeting && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) => handleChange("status", value)}
                  >
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Confirmed">Confirmed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onBack} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  {editingMeeting ? "Update Meeting" : "Book Meeting"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
