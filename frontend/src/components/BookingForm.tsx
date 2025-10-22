import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Calendar, ArrowLeft } from "lucide-react";
import { apiService } from "../services/api";
import { Meeting, CreateMeetingRequest, POSITIONS, MEETING_TYPES } from "../types/api";
import { Alert, AlertDescription } from "./ui/alert";

interface BookingFormProps {
  onBack: () => void;
  editingMeeting?: Meeting | null;
}

export function BookingForm({ onBack, editingMeeting }: BookingFormProps) {
  const navigate = useNavigate();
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
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Pre-fill form data when editing
  useEffect(() => {
    if (editingMeeting) {
      // Parse time if it's in the format "10:00 AM – 11:00 AM"
      let startTime = "";
      let endTime = "";
      let dateValue = "";
      console.log("editingMeeting.time:", editingMeeting.time);
      if (editingMeeting.time) {
        // Match formats like "10:00 AM – 11:00 AM" or "19:04 - 18:07" and support different dash characters
        const timeRegex = /(\d{1,2}:\d{2}(?:\s*(?:AM|PM|am|pm))?)\s*[–—-]\s*(\d{1,2}:\d{2}(?:\s*(?:AM|PM|am|pm))?)/;
        const timeMatch = editingMeeting.time.match(timeRegex);
        if (timeMatch) {
          startTime = convertTo24Hour(timeMatch[1].trim());
          endTime = convertTo24Hour(timeMatch[2].trim());
        }
      }

      // Parse date if it's in format "Oct 28, 2025"
      if (editingMeeting.date) {
        const parsedDate = new Date(editingMeeting.date);
        if (!isNaN(parsedDate.getTime())) {
          dateValue = parsedDate.toISOString().split('T')[0];
        }
      }

      console.log("startTime:", startTime, "endTime:", endTime, "dateValue:", dateValue);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const meetingData: CreateMeetingRequest = {
        candidateName: formData.candidateName,
        position: formData.position,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        meetingType: formData.meetingType,
        meetingLink: formData.meetingLink || undefined,
        notes: formData.notes || undefined,
        status: formData.status
      };

      if (editingMeeting) {
        // Update existing meeting
        await apiService.updateMeeting(editingMeeting.id, meetingData);
      } else {
        // Create new meeting
        await apiService.createMeeting(meetingData);
      }

      // Navigate back to dashboard on success
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || "Failed to save meeting");
      console.error("Failed to save meeting:", err);
    } finally {
      setLoading(false);
    }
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
            <Button variant="ghost" size="icon" onClick={onBack} disabled={loading}>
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
            {error && (
              <Alert className="mb-6" variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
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
                  disabled={loading}
                />
              </div>

              {/* Position */}
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Select
                  value={formData.position}
                  onValueChange={(value: any) => handleChange("position", value)}
                  required
                  disabled={loading}
                >
                  <SelectTrigger id="position">
                    <SelectValue placeholder="Select position" />
                  </SelectTrigger>
                  <SelectContent>
                    {POSITIONS.map((position) => (
                      <SelectItem key={position} value={position}>
                        {position}
                      </SelectItem>
                    ))}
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
                    disabled={loading}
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
                    disabled={loading}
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
                    disabled={loading}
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
                  disabled={loading}
                >
                  <SelectTrigger id="meetingType">
                    <SelectValue placeholder="Select meeting type" />
                  </SelectTrigger>
                  <SelectContent>
                    {MEETING_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type === "Zoom" ? "Online - Zoom" : 
                         type === "Google Meet" ? "Online - Google Meet" :
                         type === "Microsoft Teams" ? "Online - Microsoft Teams" : 
                         type}
                      </SelectItem>
                    ))}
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
                    disabled={loading}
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
                  disabled={loading}
                />
              </div>

              {/* Status (only show when editing) */}
              {editingMeeting && (
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) => handleChange("status", value)}
                    disabled={loading}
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
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onBack} 
                  className="flex-1"
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? "Saving..." : editingMeeting ? "Update Meeting" : "Book Meeting"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
