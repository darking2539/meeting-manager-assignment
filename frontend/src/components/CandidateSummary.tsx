import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import { apiService } from "../services/api";
import { Meeting, Interview, CreateInterviewRequest, INTERVIEW_ROUNDS } from "../types/api";
import { Alert, AlertDescription } from "./ui/alert";
import { useAuth } from "../contexts/AuthContext";

interface CandidateSummaryProps {
  meeting: Meeting;
}

export function CandidateSummary({ meeting }: CandidateSummaryProps) {
  const navigate = useNavigate();
  const { isGuest } = useAuth();
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showAddHistoryDialog, setShowAddHistoryDialog] = useState(false);
  const [interviewHistory, setInterviewHistory] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submittingHistory, setSubmittingHistory] = useState(false);

  // Form state for adding interview history
  const [newHistory, setNewHistory] = useState({
    date: "",
    interviewer: "",
    round: "",
    result: "Pass" as "Pass" | "Fail",
    feedback: ""
  });

  useEffect(() => {
    if (meeting.id) {
      loadInterviewHistory(meeting.id);
    }
  }, [meeting.id]);

  const loadInterviewHistory = async (meetingId: string) => {
    try {
      setLoading(true);
      setError("");
      const history = await apiService.getInterviewHistory(meetingId);
      setInterviewHistory(history);
    } catch (err: any) {
      setError(err.message || "Failed to load interview history");
      console.error("Failed to load interview history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelMeeting = async () => {
    try {
      await apiService.deleteMeeting(meeting.id);
      navigate('/dashboard');
      setShowCancelDialog(false);
    } catch (err: any) {
      setError(err.message || "Failed to cancel meeting");
      console.error("Failed to cancel meeting:", err);
    }
  };

  const handleAddHistory = async () => {
    if (!newHistory.date || !newHistory.interviewer || !newHistory.round || !newHistory.feedback) {
      return;
    }

    setSubmittingHistory(true);
    setError("");

    try {
      let dateValue = "";
      if (newHistory.date) {
        const parsedDate = new Date(newHistory.date);
        console.log("Parsed date:", parsedDate);
        if (!isNaN(parsedDate.getTime())) {
          dateValue = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(parsedDate);
          console.log("Formatted date value:", dateValue);
        }
      }

      const interviewData: CreateInterviewRequest = {
        date: dateValue,
        interviewer: newHistory.interviewer,
        round: newHistory.round,
        result: newHistory.result,
        feedback: newHistory.feedback
      };

      // call api to add interview history
      await apiService.addInterviewHistory(meeting.id, interviewData);
      
      // call new interview to the list
      loadInterviewHistory(meeting.id);

      // Reset form
      setNewHistory({
        date: "",
        interviewer: "",
        round: "",
        result: "Pass",
        feedback: ""
      });
      setShowAddHistoryDialog(false);
    } catch (err: any) {
      setError(err.message || "Failed to add interview history");
      console.error("Failed to add interview history:", err);
    } finally {
      setSubmittingHistory(false);
    }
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
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1>Candidate Details</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert className="mb-6" variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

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
                <Button disabled={isGuest} onClick={() => navigate(`/edit-meeting/${meeting.id}`)} className="flex-1">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Meeting
                </Button>
                <Button
                  variant="destructive"
                  disabled={isGuest} 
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
                <Button disabled={isGuest} size="sm" onClick={() => setShowAddHistoryDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Feedback
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading interview history...</p>
                </div>
              ) : interviewHistory.length > 0 ? (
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
                  disabled={submittingHistory}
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
                  disabled={submittingHistory}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="history-round">Interview Round</Label>
                <Select
                  value={newHistory.round}
                  onValueChange={(value: any) => handleHistoryChange("round", value)}
                  disabled={submittingHistory}
                >
                  <SelectTrigger id="history-round">
                    <SelectValue placeholder="Select interview round" />
                  </SelectTrigger>
                  <SelectContent>
                    {INTERVIEW_ROUNDS.map((round) => (
                      <SelectItem key={round} value={round}>
                        {round}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="history-result">Result</Label>
                <Select
                  value={newHistory.result}
                  onValueChange={(value: any) => handleHistoryChange("result", value)}
                  disabled={submittingHistory}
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
                disabled={submittingHistory}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowAddHistoryDialog(false)}
              disabled={submittingHistory}
            >
              Cancel
            </Button>
            <Button onClick={handleAddHistory} disabled={submittingHistory}>
              {submittingHistory ? "Adding..." : "Add Feedback"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
