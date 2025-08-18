
'use client';

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, FileDown, LoaderCircle } from "lucide-react";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import * as XLSX from 'xlsx';
import { collection, getDocs, query, Timestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Appointment } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    if (!dateRange || !dateRange.from || !dateRange.to) {
      toast({
        variant: "destructive",
        title: "Date Range Required",
        description: "Please select both a 'from' and 'to' date.",
      });
      return;
    }
    
    setLoading(true);

    try {
      const start = startOfDay(dateRange.from);
      const end = endOfDay(dateRange.to);

      const appointmentsQuery = query(
        collection(db, 'appointments'),
        where('preferredDate', '>=', Timestamp.fromDate(start)),
        where('preferredDate', '<=', Timestamp.fromDate(end))
      );

      const querySnapshot = await getDocs(appointmentsQuery);
      const appointments: Appointment[] = [];
      querySnapshot.forEach((doc) => {
        appointments.push({ id: doc.id, ...doc.data() } as Appointment);
      });

      if (appointments.length === 0) {
        toast({
          title: "No Data",
          description: "There are no appointments within the selected date range.",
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
      const fromDateStr = format(start, 'yyyy-MM-dd');
      const toDateStr = format(end, 'yyyy-MM-dd');
      XLSX.writeFile(workbook, `Appointments_Report_${fromDateStr}_to_${toDateStr}.xlsx`);

    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Error Generating Report",
            description: error.message || "An unexpected error occurred."
        })
    } finally {
        setLoading(false);
    }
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
            Select a date range to generate an appointment report and export it to Excel.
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
                <Button onClick={handleExport} disabled={loading} className="w-full sm:w-auto">
                    {loading ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
                    Generate Report
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
