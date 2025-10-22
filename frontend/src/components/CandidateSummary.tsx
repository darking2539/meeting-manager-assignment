import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Calendar, Clock, ArrowLeft, Edit, X, Video, MapPin, Plus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

interface Meeting {
  id: string;
  candidateName: string;
  position: string;
  date: string;
  time: string;
  status: "Confirmed" | "Pending";
  meetingType: string;
  meetingLink?: string;
  notes?: string;
}

interface Interview {
  id: string;
  date: string;
  interviewer: string;
  round: string;
  result: "Pass" | "Fail";
  feedback: string;
}

interface CandidateSummaryProps {
  meeting: Meeting & { interviewHistory?: Interview[] };
  onBack: () => void;
  onEdit: (meetingId: string) => void;
  onCancel: (meetingId: string) => void;
  onAddInterviewHistory: (meetingId: string, interview: Omit<Interview, 'id'>) => void;
}

export function CandidateSummary({ meeting, onBack, onEdit, onCancel, onAddInterviewHistory }: CandidateSummaryProps) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showAddHistoryDialog, setShowAddHistoryDialog] = useState(false);

  // Form state for adding interview history
  const [newHistory, setNewHistory] = useState({
    date: "",
    interviewer: "",
    round: "",
    result: "Pass" as "Pass" | "Fail",
    feedback: ""
  });

  const interviewHistory = meeting.interviewHistory || [];

  const handleCancelMeeting = () => {
    onCancel(meeting.id);
    setShowCancelDialog(false);
  };

  const handleAddHistory = () => {
    if (!newHistory.date || !newHistory.interviewer || !newHistory.round || !newHistory.feedback) {
      return;
    }

    const formattedDate = new Date(newHistory.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    onAddInterviewHistory(meeting.id, {
      ...newHistory,
      date: formattedDate
    });

    // Reset form
    setNewHistory({
      date: "",
      interviewer: "",
      round: "",
      result: "Pass",
      feedback: ""
    });
    setShowAddHistoryDialog(false);
  };

  const handleHistoryChange = (field: string, value: string) => {
    setNewHistory(prev => ({ ...prev, [field]: value }));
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
            <h1>Candidate Details</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Candidate Profile Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl mb-2">{meeting.candidateName}</CardTitle>
                  <p className="text-muted-foreground">
                    Applied for: {meeting.position}
                  </p>
                </div>
                <Badge variant={meeting.status === "Confirmed" ? "default" : "secondary"} className="text-sm">
                  {meeting.status}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Meeting Information Card */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Meeting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p>{meeting.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p>{meeting.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    {meeting.meetingType === "Onsite" ? (
                      <MapPin className="w-5 h-5 text-indigo-600" />
                    ) : (
                      <Video className="w-5 h-5 text-indigo-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Meeting Type</p>
                    <p>{meeting.meetingType}</p>
                  </div>
                </div>
                {meeting.meetingLink && (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <Video className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm text-muted-foreground">Meeting Link</p>
                      <a
                        href={meeting.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:underline text-sm truncate block"
                      >
                        {meeting.meetingLink}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {meeting.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Meeting Notes</p>
                    <p className="text-sm">{meeting.notes}</p>
                  </div>
                </>
              )}

              <Separator />

              <div className="flex gap-3">
                <Button onClick={() => onEdit(meeting.id)} className="flex-1">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Meeting
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setShowCancelDialog(true)}
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel Meeting
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Interview History Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Interview History</CardTitle>
                <Button size="sm" onClick={() => setShowAddHistoryDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Feedback
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {interviewHistory.length > 0 ? (
                <div className="space-y-4">
                  {interviewHistory.map((interview, index) => (
                    <div key={interview.id}>
                      {index > 0 && <Separator className="mb-4" />}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <p>{interview.round}</p>
                            <p className="text-sm text-muted-foreground">
                              {interview.date} · {interview.interviewer}
                            </p>
                          </div>
                          <Badge variant={interview.result === "Pass" ? "default" : "secondary"}>
                            {interview.result}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{interview.feedback}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No interview history yet</p>
                  <Button size="sm" onClick={() => setShowAddHistoryDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Feedback
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Meeting?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this meeting with {meeting.candidateName}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Meeting</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelMeeting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Cancel Meeting
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Interview History Dialog */}
      <Dialog open={showAddHistoryDialog} onOpenChange={setShowAddHistoryDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Interview History</DialogTitle>
            <DialogDescription>
              Record the details of a past interview with {meeting.candidateName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="history-date">Interview Date</Label>
                <Input
                  id="history-date"
                  type="date"
                  value={newHistory.date}
                  onChange={(e) => handleHistoryChange("date", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="history-interviewer">Interviewer Name</Label>
                <Input
                  id="history-interviewer"
                  placeholder="Enter interviewer name"
                  value={newHistory.interviewer}
                  onChange={(e) => handleHistoryChange("interviewer", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="history-round">Interview Round</Label>
                <Input
                  id="history-round"
                  placeholder="e.g., Phone Screening, Technical Interview"
                  value={newHistory.round}
                  onChange={(e) => handleHistoryChange("round", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="history-result">Result</Label>
                <Select
                  value={newHistory.result}
                  onValueChange={(value: any) => handleHistoryChange("result", value)}
                >
                  <SelectTrigger id="history-result">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pass">Pass</SelectItem>
                    <SelectItem value="Fail">Fail</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="history-feedback">Feedback</Label>
              <Textarea
                id="history-feedback"
                placeholder="Enter interview feedback and notes..."
                rows={4}
                value={newHistory.feedback}
                onChange={(e) => handleHistoryChange("feedback", e.target.value)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddHistoryDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddHistory}>
              Add Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
