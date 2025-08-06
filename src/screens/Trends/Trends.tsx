import { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../../components/ui/select';
import { useOptionsStore } from '../../store/optionsStore';

const parameterOptions = ["Chamber Temperature", "Battery Status", "Fuel consumption"];

export const Trends = (): JSX.Element => {
  const { machineOptions, fetchOptions, selectedMachineTrends, selectedParameter, setSelectedMachineTrends, setSelectedParameter } = useOptionsStore();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);


  useEffect(() => {
    const fetchTrendData = async () => {
      console.log('useEffect triggered with:', { selectedMachineTrends, selectedParameter });

      if (!selectedMachineTrends || !selectedParameter) {
        console.log('No machine or parameter selected, skipping fetch');
        setData([]);
        return;
      }

      console.log('Fetching trend data for:', { selectedMachineTrends, selectedParameter });
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get('http://localhost:5000/api/trends', {
          params: {
            machine: selectedMachineTrends,
            parameter: selectedParameter,
          },
        });
        console.log('Trend data fetched:', response.data);
        setData(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching trend data:', err);
        setError('Failed to load trend data. Please try again later.');
        setLoading(false);
      }
    };

    fetchTrendData();
  }, [selectedMachineTrends, selectedParameter]);

  return (
    <div className="w-full bg-white">

      <div className="px-6 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#92d050]">Trends</h1>
      </div>


      <div className="flex gap-4 mt-2 px-6">
        <div className="w-[200px]">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Machine
          </label>
          <Select
            onValueChange={(value) => {
              console.log('Selected Machine:', value);
              setSelectedMachineTrends(value);
            }}
            value={selectedMachineTrends || ''}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Machine" />
            </SelectTrigger>
            <SelectContent>
              {machineOptions.map((option) => (
                <SelectItem key={option} value={option}>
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
          <Select
            onValueChange={(value) => {
              console.log('Selected Parameter:', value);
              setSelectedParameter(value);
            }}
            value={selectedParameter || ''}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Parameter" />
            </SelectTrigger>
            <SelectContent>
              {parameterOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>


      <div className="p-6 h-[500px]">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            Loading...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-700">
            {error}
          </div>
        ) : data.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            Please select a machine and parameter to view the trend data.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                label={{ value: "Time Stamp", position: "insideBottom", offset: -10 }}
              />
              <YAxis
                label={{ value: selectedParameter || "Properties", angle: -90, position: "insideLeft", offset: 10 }}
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
        )}
      </div>
    </div>
  );
};