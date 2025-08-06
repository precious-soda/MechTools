import { create } from 'zustand';
import axios from 'axios';

interface OptionsState {
  modelOptions: string[];
  machineOptions: string[];
  plantOptions: string[];
  selectedMine: string | null;
  selectedMachine: string | null;
  selectedModel: string | null;
  lastSelectedModel: string | null;
  selectedMachineTrends: string | null;
  selectedParameter: string | null;
  fromDate: Date | null;
  toDate: Date | null;
  selectedMonth: string | null;
  selectedPlant: string | null;
  selectedAnalysisModel: string | null;
  selectedAnalysisParameter: string | null;
  loading: boolean;
  error: string | null;
  fetchOptions: () => Promise<void>;
  addModel: (newModel: string) => Promise<void>;
  addMachine: (newMachine: string) => Promise<void>;
  addPlant: (newPlant: string, country: string, state: string) => Promise<void>;
  setSelectedMine: (mine: string | null) => void;
  setSelectedMachine: (machine: string | null) => void;
  setSelectedModel: (model: string | null) => void;
  setLastSelectedModel: (model: string | null) => void;
  setSelectedMachineTrends: (machine: string | null) => void;
  setSelectedParameter: (parameter: string | null) => void;
  setFromDate: (date: Date | null) => void;
  setToDate: (date: Date | null) => void;
  setSelectedMonth: (month: string | null) => void;
  setSelectedPlant: (plant: string | null) => void;
  setSelectedAnalysisModel: (model: string | null) => void;
  setSelectedAnalysisParameter: (parameter: string | null) => void;
  clearSelections: () => void;
}

export const useOptionsStore = create<OptionsState>((set) => ({
  modelOptions: [],
  machineOptions: [],
  plantOptions: [],
  selectedMine: localStorage.getItem('selectedMine') ? JSON.parse(localStorage.getItem('selectedMine')!) : null,
  selectedMachine: localStorage.getItem('selectedMachine') ? JSON.parse(localStorage.getItem('selectedMachine')!) : null,
  selectedModel: localStorage.getItem('selectedModel') ? JSON.parse(localStorage.getItem('selectedModel')!) : null,
  lastSelectedModel: localStorage.getItem('lastSelectedModel') ? JSON.parse(localStorage.getItem('lastSelectedModel')!) : null,
  selectedMachineTrends: localStorage.getItem('selectedMachineTrends') ? JSON.parse(localStorage.getItem('selectedMachineTrends')!) : 'Drill',
  selectedParameter: localStorage.getItem('selectedParameter') ? JSON.parse(localStorage.getItem('selectedParameter')!) : 'Battery Status',
  fromDate: localStorage.getItem('fromDate') ? new Date(JSON.parse(localStorage.getItem('fromDate')!)) : null,
  toDate: localStorage.getItem('toDate') ? new Date(JSON.parse(localStorage.getItem('toDate')!)) : null,
  selectedMonth: localStorage.getItem('selectedMonth') ? JSON.parse(localStorage.getItem('selectedMonth')!) : null,
  selectedPlant: localStorage.getItem('selectedPlant') ? JSON.parse(localStorage.getItem('selectedPlant')!) : null,
  selectedAnalysisModel: localStorage.getItem('selectedAnalysisModel') ? JSON.parse(localStorage.getItem('selectedAnalysisModel')!) : null,
  selectedAnalysisParameter: localStorage.getItem('selectedAnalysisParameter') ? JSON.parse(localStorage.getItem('selectedAnalysisParameter')!) : null,
  loading: true,
  error: null,
  fetchOptions: async () => {
    try {
      set({ loading: true, error: null });
      const [modelsRes, machinesRes, plantsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/models'),
        axios.get('http://localhost:5000/api/machines'),
        axios.get('http://localhost:5000/api/plants'),
      ]);
      set({
        modelOptions: modelsRes.data,
        machineOptions: machinesRes.data,
        plantOptions: plantsRes.data.map((plant: { name: string }) => plant.name),
        loading: false,
      });
    } catch (err) {
      console.error('Error fetching options:', err);
      set({ error: 'Failed to load options. Please try again later.', loading: false });
    }
  },
  addModel: async (newModel: string) => {
    try {
      await axios.post('http://localhost:5000/api/models', { name: newModel });
      set((state) => ({
        modelOptions: state.modelOptions.includes(newModel)
          ? state.modelOptions
          : [...state.modelOptions, newModel],
      }));
    } catch (err) {
      console.error('Error adding model:', err);
    }
  },
  addMachine: async (newMachine: string) => {
    try {
      await axios.post('http://localhost:5000/api/machines', { name: newMachine });
      set((state) => ({
        machineOptions: state.machineOptions.includes(newMachine)
          ? state.machineOptions
          : [...state.machineOptions, newMachine],
      }));
    } catch (err) {
      console.error('Error adding machine:', err);
    }
  },
  addPlant: async (newPlant: string, country: string, state: string) => {
    try {
      await axios.post('http://localhost:5000/api/plants', { name: newPlant, country, state });
      set((state) => ({
        plantOptions: state.plantOptions.includes(newPlant)
          ? state.plantOptions
          : [...state.plantOptions, newPlant],
      }));
    } catch (err) {
      console.error('Error adding plant:', err);
    }
  },
  setSelectedMine: (mine) => {
    set({ selectedMine: mine });
    localStorage.setItem('selectedMine', JSON.stringify(mine));
  },
  setSelectedMachine: (machine) => {
    set({ selectedMachine: machine });
    localStorage.setItem('selectedMachine', JSON.stringify(machine));
  },
  setSelectedModel: (model) => {
    set({ selectedModel: model });
    localStorage.setItem('selectedModel', JSON.stringify(model));
  },
  setLastSelectedModel: (model) => {
    set({ lastSelectedModel: model });
    localStorage.setItem('lastSelectedModel', JSON.stringify(model));
  },
  setSelectedMachineTrends: (machine) => {
    set({ selectedMachineTrends: machine });
    localStorage.setItem('selectedMachineTrends', JSON.stringify(machine));
  },
  setSelectedParameter: (parameter) => {
    set({ selectedParameter: parameter });
    localStorage.setItem('selectedParameter', JSON.stringify(parameter));
  },
  setFromDate: (date) => {
    set({ fromDate: date });
    localStorage.setItem('fromDate', JSON.stringify(date?.toISOString()));
  },
  setToDate: (date) => {
    set({ toDate: date });
    localStorage.setItem('toDate', JSON.stringify(date?.toISOString()));
  },
  setSelectedMonth: (month) => {
    set({ selectedMonth: month });
    localStorage.setItem('selectedMonth', JSON.stringify(month));
  },
  setSelectedPlant: (plant) => {
    set({ selectedPlant: plant });
    localStorage.setItem('selectedPlant', JSON.stringify(plant));
  },
  setSelectedAnalysisModel: (model) => {
    set({ selectedAnalysisModel: model });
    localStorage.setItem('selectedAnalysisModel', JSON.stringify(model));
  },
  setSelectedAnalysisParameter: (parameter) => {
    set({ selectedAnalysisParameter: parameter });
    localStorage.setItem('selectedAnalysisParameter', JSON.stringify(parameter));
  },
  clearSelections: () => {
    set({
      selectedMine: null,
      selectedMachine: null,
      selectedModel: null,
      lastSelectedModel: null,
      selectedMachineTrends: null,
      selectedParameter: null,
      fromDate: null,
      toDate: null,
      selectedMonth: null,
      selectedPlant: null,
      selectedAnalysisModel: null,
      selectedAnalysisParameter: null,
    });
    localStorage.removeItem('selectedMine');
    localStorage.removeItem('selectedMachine');
    localStorage.removeItem('selectedModel');
    localStorage.removeItem('lastSelectedModel');
    localStorage.removeItem('selectedMachineTrends');
    localStorage.removeItem('selectedParameter');
    localStorage.removeItem('fromDate');
    localStorage.removeItem('toDate');
    localStorage.removeItem('selectedMonth');
    localStorage.removeItem('selectedPlant');
    localStorage.removeItem('selectedAnalysisModel');
    localStorage.removeItem('selectedAnalysisParameter');
  },
}));