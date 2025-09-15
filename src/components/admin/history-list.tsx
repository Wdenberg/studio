
"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/data-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, History, Filter, X, Download } from "lucide-react";
import { format, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { exportToExcel } from "@/lib/excel-exporter";
import { useToast } from "@/hooks/use-toast";

export function HistoryList() {
  const { requests, drivers } = useData();
  const { toast } = useToast();
  const [selectedDriverId, setSelectedDriverId] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const isCompleted = req.status === 'Finalizado';
      if (!isCompleted) return false;

      const reqDate = new Date(req.dataInicial);
      const isWithinDate = dateRange?.from && dateRange?.to 
        ? reqDate >= dateRange.from && reqDate <= dateRange.to 
        : true;

      const isDriverMatch = selectedDriverId === 'all' || req.assignedDriver?.id === parseInt(selectedDriverId);
      
      return isWithinDate && isDriverMatch;
    });
  }, [requests, selectedDriverId, dateRange]);

  const driverTripCounts = useMemo(() => {
    const counts = new Map<string, number>();
    
    filteredRequests.forEach(req => {
      if (req.assignedDriver) {
        const driverName = req.assignedDriver.name;
        counts.set(driverName, (counts.get(driverName) || 0) + 1);
      }
    });

    const sortedCounts = Array.from(counts.entries())
      .map(([name, trips]) => ({ name, trips }))
      .sort((a, b) => b.trips - a.trips);
      
    return sortedCounts;

  }, [filteredRequests]);
  
  const chartConfig = {
    trips: {
      label: "Viagens",
      color: "hsl(var(--primary))",
    },
  };

  const handleExport = () => {
    try {
      if (filteredRequests.length === 0) {
        toast({
          variant: "destructive",
          title: "Nenhum dado para exportar",
          description: "Não há viagens finalizadas com os filtros atuais.",
        });
        return;
      }
      exportToExcel(filteredRequests);
      toast({
        title: "Exportação bem-sucedida!",
        description: "O histórico de viagens foi exportado para XLSX.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Falha na exportação",
        description: "Não foi possível exportar os dados.",
      });
    }
  };

  const clearFilters = () => {
    setSelectedDriverId("all");
    setDateRange({ from: subDays(new Date(), 30), to: new Date() });
  };

  return (
    <Card>
      <CardHeader className="flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
            <CardTitle className="flex items-center gap-2"><History />Histórico de Viagens</CardTitle>
            <CardDescription>Visualize o histórico de viagens finalizadas e filtre por motorista ou período.</CardDescription>
        </div>
         <Button onClick={handleExport} variant="outline" className="w-full md:w-auto">
          <Download className="mr-2 h-4 w-4" /> Exportar para XLSX
        </Button>
      </CardHeader>
      <CardContent>
        {/* Filter Section */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center gap-2 p-4 mb-6 border rounded-lg bg-muted/50">
           <h3 className="text-md font-semibold flex items-center gap-2 w-full sm:w-auto mb-2 sm:mb-0"><Filter size={16}/>Filtros</h3>
           <div className="w-full sm:flex-1 sm:min-w-[200px]">
                <Select value={selectedDriverId} onValueChange={setSelectedDriverId}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filtrar por motorista" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos os Motoristas</SelectItem>
                        {drivers.map(d => (
                            <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="w-full sm:flex-1 sm:min-w-[280px]">
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className="w-full justify-start text-left font-normal"
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange?.from ? (
                        dateRange.to ? (
                            <>
                            {format(dateRange.from, "dd/MM/yyyy")} - {format(dateRange.to, "dd/MM/yyyy")}
                            </>
                        ) : (
                            format(dateRange.from, "dd/MM/yyyy")
                        )
                        ) : (
                        <span>Selecione um período</span>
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
                        locale={ptBR}
                    />
                    </PopoverContent>
                </Popover>
            </div>
            <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground w-full sm:w-auto">
                <X className="mr-2 h-4 w-4"/> Limpar
            </Button>
        </div>

        {/* Chart Section */}
        <Card>
            <CardHeader>
                <CardTitle>Viagens por Motorista</CardTitle>
                <CardDescription>
                    Total de viagens finalizadas por motorista no período selecionado.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {driverTripCounts.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                        <ResponsiveContainer>
                        <BarChart data={driverTripCounts} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                            <Tooltip
                                cursor={false} 
                                content={<ChartTooltipContent indicator="dot" />} 
                            />
                            <Bar dataKey="trips" fill="var(--color-trips)" radius={4} />
                        </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                 ) : (
                    <div className="text-center py-8 text-muted-foreground">
                        <p>Nenhum dado para exibir no gráfico com os filtros atuais.</p>
                    </div>
                 )}
            </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
