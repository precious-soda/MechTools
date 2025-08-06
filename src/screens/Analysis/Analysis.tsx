import { useEffect } from 'react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useOptionsStore } from '../../store/optionsStore';

const parameterOptions = ["Chamber Temperature", "Battery Status", "Fuel consumption"];

const generateMonthOptions = (currentDate: Date, numPastMonths: number): string[] => {
  const options: string[] = [];
  const date = new Date(currentDate);

  for (let i = 0; i <= numPastMonths; i++) {
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    options.push(`${month} ${year}`);
    date.setMonth(date.getMonth() - 1);
  }

  return options;
};

export const Analysis = (): JSX.Element => {
  const currentDate = new Date('2025-08-02');
  const monthOptions = generateMonthOptions(currentDate, 10);
  const {
    plantOptions,
    modelOptions,
    fetchOptions,
    selectedMonth,
    selectedPlant,
    selectedModel,
    selectedParameter,
    setSelectedMonth,
    setSelectedPlant,
    setSelectedModel,
    setSelectedParameter,
    loading,
    error
  } = useOptionsStore();

  useEffect(() => {
    const loadOptions = async () => {
      try {
        await fetchOptions();
      } catch (err) {
        console.error('Error fetching options:', err);
      }
    };
    loadOptions();
  }, [fetchOptions]);

  // Handle dropdown changes
  const handleMonthChange = (value: string) => {
    setSelectedMonth(value);
    setSelectedPlant(null); // Reset downstream selections
    setSelectedModel(null);
    setSelectedParameter(null);
  };

  const handlePlantChange = (value: string) => {
    setSelectedPlant(value);
    setSelectedModel(null); // Reset downstream selections
    setSelectedParameter(null);
  };

  const handleModelChange = (value: string) => {
    setSelectedModel(value);
    setSelectedParameter(null); // Reset downstream selection
  };

  const handleParameterChange = (value: string) => {
    setSelectedParameter(value);
  };

  if (loading) {
    return <div className="px-6 pt-4 pb-2">Loading...</div>;
  }

  if (error) {
    return <div className="px-6 pt-4 pb-2 text-red-700">{error}</div>;
  }

  const monthLabel = selectedMonth ? selectedMonth.split(' ')[0] : '';
  const monthIndex = selectedMonth ? monthOptions.indexOf(selectedMonth) : 0;
  const actualMonthIndex = (currentDate.getMonth() - monthIndex) % 12; // Adjust for current month
  const actualYear = currentDate.getFullYear() - Math.floor((currentDate.getMonth() - monthIndex) / 12);

  const daysInMonth = selectedMonth ? new Date(actualYear, actualMonthIndex + 1, 0).getDate() : 30;
  const data = selectedMonth
    ? Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      value: 40 + Math.random() * 30,
    }))
    : [];

  const getYAxisLabel = () => {
    switch (selectedParameter) {
      case 'chamber-temperature':
        return 'Temperature °C';
      case 'battery-status':
        return 'Battery %';
      case 'fuel-consumption':
        return 'Fuel (L)';
      default:
        return 'Value';
    }
  };

  // Check if all dropdowns have valid selections
  const allSelectionsMade = selectedMonth && selectedPlant && selectedModel && selectedParameter;

  return (
    <div className="w-full bg-white">
      <div className="px-6 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#92d050]">Analysis</h1>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mt-2 px-6">
        <div className="w-[200px]">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Month
          </label>
          <Select onValueChange={handleMonthChange} value={selectedMonth || ''}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent className="max-h-48 overflow-y-auto">
              {monthOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-[200px]">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Plant
          </label>
          <Select onValueChange={handlePlantChange} value={selectedPlant || ''} disabled={!selectedMonth}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Plant" />
            </SelectTrigger>
            <SelectContent>
              {plantOptions.map((option) => (
                <SelectItem key={option} value={option.toLowerCase()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-[200px]">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Model
          </label>
          <Select onValueChange={handleModelChange} value={selectedModel || ''} disabled={!selectedPlant}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Model" />
            </SelectTrigger>
            <SelectContent>
              {modelOptions.map((option) => (
                <SelectItem key={option} value={option.toLowerCase()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-[200px]">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Parameter
          </label>
          <Select onValueChange={handleParameterChange} value={selectedParameter || ''} disabled={!selectedModel}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Parameter" />
            </SelectTrigger>
            <SelectContent>
              {parameterOptions.map((option) => (
                <SelectItem key={option} value={option.toLowerCase().replace(/\s+/g, '-')}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="p-6 h-[500px]">
        {allSelectionsMade ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 50, bottom: 30 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="day"
                label={{ value: monthLabel, position: 'insideBottom', offset: -10 }}
              />
              <YAxis
                label={{ value: getYAxisLabel(), angle: -90, position: 'insideLeft', offset: -30 }}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#92d050"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Please select all options to view the chart.
          </div>
        )}
      </div>
    </div>
  );
};