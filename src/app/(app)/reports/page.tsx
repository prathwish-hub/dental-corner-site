
'use client';

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, FileDown, LoaderCircle, CheckCircle, XCircle, Clock, History } from "lucide-react";
import { format, startOfDay, endOfDay, isWithinInterval, sub, startOfYear, endOfYear, getYear } from "date-fns";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import * as XLSX from 'xlsx';
import { collection, getDocs, query, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Appointment } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

interface AppointmentStats {
    confirmed: number;
    pending: number;
    canceled: number;
    total: number;
}

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [loading, setLoading] = useState(true);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AppointmentStats | null>(null);
  const { toast } = useToast();
  
  const [isYearPopoverOpen, setIsYearPopoverOpen] = useState(false);
  const longPressTimer = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const fetchAllAppointments = async () => {
      setLoading(true);
      try {
        const appointmentsQuery = query(collection(db, 'appointments'));
        const querySnapshot = await getDocs(appointmentsQuery);
        const fetchedAppointments: Appointment[] = [];
        querySnapshot.forEach((doc) => {
          fetchedAppointments.push({ id: doc.id, ...doc.data() } as Appointment);
        });
        
        setAllAppointments(fetchedAppointments);

        const newStats: AppointmentStats = { confirmed: 0, pending: 0, canceled: 0, total: 0 };
        for (const appt of fetchedAppointments) {
             if (appt.status === 'confirmed') newStats.confirmed++;
             else if (appt.status === 'pending') newStats.pending++;
             else if (appt.status === 'canceled') newStats.canceled++;
        }
        newStats.total = fetchedAppointments.length;
        setStats(newStats);

      } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Error Fetching Data",
            description: error.message || "An unexpected error occurred."
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAllAppointments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (dateRange?.from && dateRange?.to) {
        const start = startOfDay(dateRange.from);
        const end = endOfDay(dateRange.to);

        const filtered = allAppointments.filter(appt => {
            const apptDate = appt.preferredDate instanceof Timestamp ? appt.preferredDate.toDate() : new Date(appt.preferredDate);
            return isWithinInterval(apptDate, { start, end });
        });
        setFilteredAppointments(filtered);

        if (filtered.length === 0 && dateRange.from && dateRange.to) {
          toast({
            title: "No Data",
            description: "There are no appointments within the selected date range to export.",
          });
        }
    } else {
        setFilteredAppointments([]);
    }
  }, [dateRange, allAppointments, toast]);


  const handleExport = async () => {
    if (filteredAppointments.length === 0) {
        toast({
            title: "No Data to Export",
            description: "There is no data for the selected range to export.",
        });
        return;
    }

    const dataToExport = filteredAppointments.map(a => ({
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

  const handleQuickRangeClick = () => {
      // Short click: set range to last year
      const today = new Date();
      setDateRange({ from: sub(today, { years: 1 }), to: today });
  };
  
  const handleYearSelect = (year: number) => {
    const yearDate = new Date(year, 0, 1);
    setDateRange({ from: startOfYear(yearDate), to: endOfYear(yearDate) });
    setIsYearPopoverOpen(false);
  };

  const handleMouseDown = () => {
    longPressTimer.current = setTimeout(() => {
        setIsYearPopoverOpen(true);
    }, 500); // 500ms for long press
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
    }
  };

  const handleButtonClick = () => {
      // This function ensures that if the popover is NOT opened by a long press,
      // the short-click action is fired.
      if (!isYearPopoverOpen) {
          handleQuickRangeClick();
      }
  };
  
  const availableYears = () => {
      const currentYear = getYear(new Date());
      const years = [];
      for (let i = 0; i < 5; i++) {
          years.push(currentYear - i);
      }
      return years;
  }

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
          <CardTitle>Generate Appointment Report</CardTitle>
          <CardDescription>
            Select a date range to export a report of appointments.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-2">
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

                <Popover open={isYearPopoverOpen} onOpenChange={setIsYearPopoverOpen}>
                    <PopoverTrigger asChild>
                         <Button
                            variant="outline"
                            size="icon"
                            onMouseDown={handleMouseDown}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp} // Clear timer if mouse leaves
                            onTouchStart={handleMouseDown}
                            onTouchEnd={handleMouseUp}
                            onClick={handleButtonClick}
                         >
                            <History className="h-4 w-4" />
                         </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48 p-2" align="start">
                        <div className="flex flex-col gap-1">
                            {availableYears().map(year => (
                                <Button 
                                    key={year}
                                    variant="ghost"
                                    className="w-full justify-start"
                                    onMouseUp={() => handleYearSelect(year)}
                                >
                                    {year}
                                </Button>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>

                <Button onClick={handleExport} disabled={!dateRange || !dateRange.from || !dateRange.to || filteredAppointments.length === 0} className="w-full sm:w-auto">
                    <FileDown className="mr-2 h-4 w-4" />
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

      {!loading && stats && (
        <>
            <div className="border-t pt-6">
                <h2 className="text-2xl font-bold">All-Time Statistics</h2>
                <p className="text-muted-foreground">
                    An overview of all appointments in the system.
                </p>
            </div>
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
        </>
      )}
    </div>
  );
}
