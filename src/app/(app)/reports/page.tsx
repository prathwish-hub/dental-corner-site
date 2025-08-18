
'use client';

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, FileDown, LoaderCircle, CheckCircle, XCircle, Clock } from "lucide-react";
import { format, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import * as XLSX from 'xlsx';
import { collection, getDocs, query, Timestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Appointment, AppointmentStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

interface AppointmentStats {
    confirmed: number;
    pending: number;
    canceled: number;
    total: number;
}

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AppointmentStats | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (dateRange?.from && dateRange?.to) {
        fetchReportData();
    } else {
        setAppointments([]);
        setStats(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange])

  const fetchReportData = async () => {
    if (!dateRange || !dateRange.from || !dateRange.to) {
      toast({
        variant: "destructive",
        title: "Date Range Required",
        description: "Please select both a 'from' and 'to' date.",
      });
      return;
    }
    
    setLoading(true);
    setStats(null);
    setAppointments([]);

    try {
      const start = startOfDay(dateRange.from);
      const end = endOfDay(dateRange.to);

      const appointmentsQuery = query(
        collection(db, 'appointments'),
        where('preferredDate', '>=', Timestamp.fromDate(start)),
        where('preferredDate', '<=', Timestamp.fromDate(end))
      );

      const querySnapshot = await getDocs(appointmentsQuery);
      const fetchedAppointments: Appointment[] = [];
      querySnapshot.forEach((doc) => {
        fetchedAppointments.push({ id: doc.id, ...doc.data() } as Appointment);
      });
      
      setAppointments(fetchedAppointments);

      if (fetchedAppointments.length === 0) {
        toast({
          title: "No Data",
          description: "There are no appointments within the selected date range.",
        });
        setStats({ confirmed: 0, pending: 0, canceled: 0, total: 0 });
      } else {
        const newStats: AppointmentStats = { confirmed: 0, pending: 0, canceled: 0, total: 0 };
        for (const appt of fetchedAppointments) {
            if (newStats[appt.status] !== undefined) {
                newStats[appt.status]++;
            }
        }
        newStats.total = fetchedAppointments.length;
        setStats(newStats);
      }

    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Error Fetching Data",
            description: error.message || "An unexpected error occurred."
        })
    } finally {
        setLoading(false);
    }
  }

  const handleExport = async () => {
    if (appointments.length === 0) {
        toast({
            title: "No Data to Export",
            description: "There is no data for the selected range to export.",
        });
        return;
    }

    const dataToExport = appointments.map(a => ({
        Name: a.name,
        Email: a.email,
        Phone: a.phone,
        Service: a.service,
        Date: a.preferredDate instanceof Timestamp ? format(a.preferredDate.toDate(), 'PPP') : format(new Date(a.preferredDate), 'PPP'),
        Time: a.preferredTime,
        Status: a.status,
        Message: a.message || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Appointments");
    const fromDateStr = format(dateRange!.from!, 'yyyy-MM-dd');
    const toDateStr = format(dateRange!.to!, 'yyyy-MM-dd');
    XLSX.writeFile(workbook, `Appointments_Report_${fromDateStr}_to_${toDateStr}.xlsx`);
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">
          Generate and view reports for your clinic.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Appointment Report</CardTitle>
          <CardDescription>
            Select a date range to generate an appointment report.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
               <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="date"
                      variant={"outline"}
                      className={cn(
                        "w-full sm:w-[300px] justify-start text-left font-normal",
                        !dateRange && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} -{" "}
                            {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
                <Button onClick={handleExport} disabled={loading || appointments.length === 0} className="w-full sm:w-auto">
                    {loading ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
                    Export Report
                </Button>
            </div>
        </CardContent>
      </Card>
      {loading && (
          <div className="flex items-center justify-center p-8">
              <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
          </div>
      )}
      {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{stats.confirmed}</div>
                      <p className="text-xs text-muted-foreground">out of {stats.total} total appointments</p>
                  </CardContent>
              </Card>
               <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending</CardTitle>
                    <Clock className="h-4 w-4 text-yellow-500" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{stats.pending}</div>
                       <p className="text-xs text-muted-foreground">awaiting confirmation</p>
                  </CardContent>
              </Card>
               <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Canceled</CardTitle>
                    <XCircle className="h-4 w-4 text-red-500" />
                  </CardHeader>
                  <CardContent>
                      <div className="text-2xl font-bold">{stats.canceled}</div>
                       <p className="text-xs text-muted-foreground">have been canceled</p>
                  </CardContent>
              </Card>
          </div>
      )}
    </div>
  );
}
