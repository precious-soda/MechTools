import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Card, CardContent } from "../../../../components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../../../components/ui/select";
import { useOptionsStore } from '../../../../store/optionsStore';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, ChartOptions } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';


ChartJS.register(ArcElement, Tooltip, Legend);

export const StatusMetricsSection = (): JSX.Element => {
  const {
    modelOptions,
    machineOptions,
    plantOptions,
    selectedMine,
    selectedMachine,
    selectedModel,
    lastSelectedModel,
    fetchOptions,
    setSelectedMine,
    setSelectedMachine,
    setSelectedModel,
    setLastSelectedModel,
  } = useOptionsStore();

  const [metrics, setMetrics] = useState<{
    availability: number;
    today_operation_hours: string;
    today_idle_hours: string;
    current_status: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch options on component mount
  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  // Fetch metrics when selectedModel changes
  useEffect(() => {
    const fetchMetrics = async () => {
      if (!selectedModel) {
        setMetrics(null);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const response = await axios.get('http://localhost:5000/api/model-metrics', {
          params: { model: selectedModel.toLowerCase() },
        });
        setMetrics(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching metrics:', err);
        setError('Failed to load metrics. Please try again later.');
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [selectedModel]);

  // Default metrics when no model is selected or data fetch fails
  const defaultMetrics = {
    availability: 0,
    metricCards: [
      { title: "Today Opr.Hrs", value: "--:--:--", color: "#999999" },
      { title: "Today Idle.Hrs", value: "--:--:--", color: "#999999" },
      { title: "Current Status", value: "N/A", color: "#999999" },
    ],
  };

  // Derive availability and metricCards
  const availability = metrics?.availability ?? defaultMetrics.availability;
  const metricCards = metrics
    ? [
      { title: "Today Opr.Hrs", value: metrics.today_operation_hours, color: "#202224" },
      { title: "Today Idle.Hrs", value: metrics.today_idle_hours, color: "#202224" },
      { title: "Current Status", value: metrics.current_status, color: "#202224" },
    ]
    : defaultMetrics.metricCards;

  // Handle Mine selection
  const handleMineChange = (value: string) => {
    setSelectedMine(value);
    setSelectedMachine(null); // Reset machine and model
    setSelectedModel(null);
    setLastSelectedModel(null);
  };

  // Handle Machine selection
  const handleMachineChange = (value: string) => {
    setSelectedMachine(value);
    setSelectedModel(null); // Reset model
    setLastSelectedModel(null);
  };

  // Handle Model selection
  const handleModelChange = (value: string) => {
    setSelectedModel(value);
    setLastSelectedModel(value);
  };

  // Determine card title and image based on last selected model
  const getModelDetails = () => {
    if (!lastSelectedModel) {
      return {
        title: 'Select Options',
        imageSrc: null,
        altText: '',
      };
    }
    const modelDisplay = lastSelectedModel.toUpperCase();
    return {
      title: `Epiroc ${modelDisplay}`,
      imageSrc: lastSelectedModel === 'dm30' ? '/dm30.png' : '/image-1-1.png',
      altText: `Epiroc ${modelDisplay} equipment`,
    };
  };

  const modelDetails = getModelDetails();


  const chartData = useMemo(() => ({
    datasets: [
      {
        data: [availability, 100 - availability],
        backgroundColor: selectedModel ? ['#92d050', '#e0e0e0'] : ['#999999', '#e0e0e0'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
      },
    ],
  }), [availability, selectedModel]);

  const chartOptions = useMemo<ChartOptions<'doughnut'>>(() => ({
    cutout: '70%',
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 500,
      easing: 'easeOutQuart',
    },
  }), []);

  return (
    <div className="w-full bg-white">
      <div className="px-6 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#92d050]">Dashboard</h1>
      </div>

      <div className="flex flex-wrap gap-4 mt-2 px-9">
        <div className="w-44">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Plant
          </label>
          <Select onValueChange={handleMineChange} value={selectedMine || ''}>
            <SelectTrigger className="w-full text-xs font-normal [font-family:'Inter',Helvetica] border-[#cbd0d5]">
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

        <div className="w-44">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Machine
          </label>
          <Select
            onValueChange={handleMachineChange}
            value={selectedMachine || ''}
            disabled={!selectedMine}
          >
            <SelectTrigger className="w-full text-xs font-normal [font-family:'Inter',Helvetica] border-[#cbd0d5]">
              <SelectValue placeholder="Select Machine" />
            </SelectTrigger>
            <SelectContent>
              {machineOptions.map((option) => (
                <SelectItem key={option} value={option.toLowerCase()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-44">
          <label className="text-sm font-medium text-[#202224] [font-family:'Inter',Helvetica] mb-1 block">
            Model
          </label>
          <Select
            onValueChange={handleModelChange}
            value={selectedModel || ''}
            disabled={!selectedMachine}
          >
            <SelectTrigger className="w-full text-xs font-normal [font-family:'Inter',Helvetica] border-[#cbd0d5]">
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
      </div>

      <div className="flex flex-wrap gap-5 mt-8 px-5">
        {loading ? (
          <div className="flex items-center justify-center w-full h-[265px] text-[#202224]">
            Loading...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center w-full h-[265px] text-red-700">
            {error}
          </div>
        ) : (
          <Card className="w-[662px] shadow-[0px_0px_6px_#00000040] rounded-[14px]">
            <CardContent className="p-6 flex flex-col md:flex-row items-start justify-between">
              <div>
                <h2 className="text-[28px] font-semibold [font-family:'Inter',Helvetica] mb-4">
                  {modelDetails.title}
                </h2>
                {modelDetails.imageSrc && (
                  <img
                    className="w-60 h-[180px] object-contain"
                    alt={modelDetails.altText}
                    src={modelDetails.imageSrc}
                  />
                )}
              </div>

              <div className="relative h-[265px] w-[265px]">
                <Doughnut
                  data={chartData}
                  options={chartOptions}
                />
                <div className="absolute top-[186px] left-[101px] text-center">
                  <div className="[font-family:'Inter',Helvetica] font-semibold text-black text-[10px]">
                    Availability: {availability}%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-5">
          {metricCards.map((card, index) => (
            <Card
              key={index}
              className="w-[258px] h-[154px] shadow-[0px_0px_6px_#00000040] rounded-[14px]"
            >
              <CardContent className="p-0">
                <div className="relative w-full h-full p-6">
                  <div className="opacity-70 [font-family:'Nunito_Sans',Helvetica] font-semibold text-[#202224] text-base mb-3">
                    {card.title}
                  </div>
                  <div
                    className="[font-family:'Nunito_Sans',Helvetica] font-bold text-[28px] tracking-[1.00px]"
                    style={{ color: card.color }}
                  >
                    {card.value}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};