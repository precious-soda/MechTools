import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../../components/ui/select";
import { Plus } from "lucide-react";

interface AssetConfigurationProps {
  modelOptions: string[];
  machineOptions: string[];
  plantOptions: string[];
  addModel: (newModel: string) => Promise<void>;
  addMachine: (newMachine: string) => Promise<void>;
  addPlant: (newPlant: string, country: string, state: string) => Promise<void>;
  initialPlants: { country: string; state: string; plant: string }[];
  initialAssets: { id: number; model: string; machine: string; plant: string }[];
}

const Popup = ({
  isOpen,
  onClose,
  title,
  value,
  onChange,
  onSubmit,
  errorMessage,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  errorMessage: string | null;
}) => {
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        ref={popupRef}
        className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm"
      >
        <h3 className="text-lg font-medium mb-4">{title}</h3>
        <div className="space-y-2">
          <Input
            placeholder={`Enter new ${title.toLowerCase()}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="mb-2"
            autoFocus
          />
          {errorMessage && (
            <div className="text-red-700 text-sm">{errorMessage}</div>
          )}
          <div className="h-4" />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="bg-[#92d050] text-white" onClick={onSubmit}>Add</Button>
        </div>
      </div>
    </div>
  );
};

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        ref={dialogRef}
        className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm"
      >
        <h3 className="text-lg font-medium mb-4">{title}</h3>
        <p className="text-sm text-gray-600 mb-4">{message}</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="bg-red-500 text-white hover:bg-red-600" onClick={onConfirm}>
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
};

export const AssetConfiguration = ({
  modelOptions,
  machineOptions,
  plantOptions,
  addModel,
  addMachine,
  addPlant,
  initialPlants,
  initialAssets,
}: AssetConfigurationProps): JSX.Element => {
  const [selectedModel, setSelectedModel] = useState<string | undefined>(undefined);
  const [selectedMachine, setSelectedMachine] = useState<string | undefined>(undefined);
  const [selectedPlant, setSelectedPlant] = useState<string | undefined>(undefined);
  const [country, setCountry] = useState<string>('');
  const [state, setState] = useState<string>('');
  const [plant, setPlant] = useState<string>('');
  const [modelPopupOpen, setModelPopupOpen] = useState(false);
  const [machinePopupOpen, setMachinePopupOpen] = useState(false);
  const [newModelValue, setNewModelValue] = useState('');
  const [newMachineValue, setNewMachineValue] = useState('');
  const [modelError, setModelError] = useState<string | null>(null);
  const [machineError, setMachineError] = useState<string | null>(null);
  const [plantNotification, setPlantNotification] = useState<{ message: string; type: 'error' | 'success' } | null>(null);
  const [assetNotification, setAssetNotification] = useState<{ message: string; type: 'error' | 'success' } | null>(null);
  const [assets, setAssets] = useState<{ id: number; model: string; machine: string; plant: string }[]>(initialAssets);
  const [plants, setPlants] = useState<{ country: string; state: string; plant: string }[]>(initialPlants);
  const [editingAsset, setEditingAsset] = useState<number | null>(null);
  const [editingPlant, setEditingPlant] = useState<string | null>(null);
  const [isDeletePlantDialogOpen, setIsDeletePlantDialogOpen] = useState(false);
  const [isDeleteAssetDialogOpen, setIsDeleteAssetDialogOpen] = useState(false);
  const [plantToDelete, setPlantToDelete] = useState<string | null>(null);
  const [assetToDelete, setAssetToDelete] = useState<{ id: number; index: number } | null>(null);

  useEffect(() => {
    if (plantNotification) {
      const timer = setTimeout(() => {
        setPlantNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [plantNotification]);

  useEffect(() => {
    if (assetNotification) {
      const timer = setTimeout(() => {
        setAssetNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [assetNotification]);

  const handleAddPlant = async () => {
    if (country.trim() && state.trim() && plant.trim()) {
      try {
        await addPlant(plant.trim(), country.trim(), state.trim());
        setPlants(prev => [...prev, { country: country.trim(), state: state.trim(), plant: plant.trim() }]);
        setSelectedPlant(plant.trim());
        setCountry('');
        setState('');
        setPlant('');
        setPlantNotification({ message: 'Plant added successfully', type: 'success' });
      } catch (err) {
        console.error('Error adding plant:', err);
        setPlantNotification({ message: 'Failed to add plant', type: 'error' });
      }
    }
  };

  const handleEditPlant = (plantName: string) => {
    const plantToEdit = plants.find(p => p.plant === plantName);
    if (plantToEdit) {
      setEditingPlant(plantName);
      setCountry(plantToEdit.country);
      setState(plantToEdit.state);
      setPlant(plantToEdit.plant);
    }
  };

  const handleUpdatePlant = async () => {
    if (editingPlant && country.trim() && state.trim() && plant.trim()) {
      try {
        await axios.put(`http://localhost:5000/api/plants/${editingPlant}`, {
          name: plant.trim(),
          country: country.trim(),
          state: state.trim(),
        });
        setPlants(prev => prev.map(p =>
          p.plant === editingPlant
            ? { country: country.trim(), state: state.trim(), plant: plant.trim() }
            : p
        ));
        setPlantNotification({ message: 'Plant updated successfully', type: 'success' });
        handleCancelEditPlant();
      } catch (err) {
        console.error('Error updating plant:', err);
        setPlantNotification({ message: 'Plant update unsuccessful, referenced by asset', type: 'error' });
      }
    }
  };

  const handleCancelEditPlant = () => {
    setEditingPlant(null);
    setCountry('');
    setState('');
    setPlant('');
  };

  const handleDeletePlant = async (plantName: string) => {
    setPlantToDelete(plantName);
    setIsDeletePlantDialogOpen(true);
  };

  const confirmDeletePlant = async () => {
    if (plantToDelete) {
      try {
        await axios.delete(`http://localhost:5000/api/plants/${plantToDelete}`);
        setPlants(prev => prev.filter(p => p.plant !== plantToDelete));
        setPlantNotification({ message: 'Plant deleted successfully', type: 'success' });
        if (selectedPlant === plantToDelete) {
          setSelectedPlant(undefined);
        }
      } catch (err: any) {
        console.error('Error deleting plant:', err);
        if (err.response?.status === 409) {
          const errorMessage = err.response?.data?.error || 'Plant delete unsuccessful, referenced by asset';
          setPlantNotification({ message: errorMessage, type: 'error' });
        } else {
          setPlantNotification({ message: 'Failed to delete plant', type: 'error' });
        }
      } finally {
        setIsDeletePlantDialogOpen(false);
        setPlantToDelete(null);
      }
    }
  };

  const handleAddNewModel = () => {
    if (newModelValue.trim()) {
      if (modelOptions.includes(newModelValue.trim())) {
        setModelError('This model already exists!');
      } else {
        addModel(newModelValue.trim());
        setSelectedModel(newModelValue.trim());
        setNewModelValue('');
        setModelError(null);
        setModelPopupOpen(false);
      }
    }
  };

  const handleAddNewMachine = () => {
    if (newMachineValue.trim()) {
      if (machineOptions.includes(newMachineValue.trim())) {
        setMachineError('This machine already exists!');
      } else {
        addMachine(newMachineValue.trim());
        setSelectedMachine(newMachineValue.trim());
        setNewMachineValue('');
        setMachineError(null);
        setMachinePopupOpen(false);
      }
    }
  };

  const handleAddAsset = async () => {
    if (selectedModel && selectedMachine && selectedPlant) {
      try {
        const response = await axios.post('http://localhost:5000/api/assets', {
          model: selectedModel,
          machine: selectedMachine,
          plant: selectedPlant,
        });
        const newAsset = {
          id: response.data.id,
          model: selectedModel,
          machine: selectedMachine,
          plant: selectedPlant,
        };
        setAssets(prev => [...prev, newAsset]);
        setAssetNotification({ message: 'Asset added successfully', type: 'success' });
        setSelectedModel(undefined);
        setSelectedMachine(undefined);
        setSelectedPlant(undefined);
      } catch (err) {
        console.error('Error adding asset:', err);
        setAssetNotification({ message: 'Failed to add asset', type: 'error' });
      }
    }
  };

  const handleDeleteAsset = async (id: number, index: number) => {
    setAssetToDelete({ id, index });
    setIsDeleteAssetDialogOpen(true);
  };

  const confirmDeleteAsset = async () => {
    if (assetToDelete) {
      try {
        await axios.delete(`http://localhost:5000/api/assets/${assetToDelete.id}`);
        setAssets(prev => prev.filter((_, i) => i !== assetToDelete.index));
        setAssetNotification({ message: 'Asset deleted successfully', type: 'success' });
      } catch (err) {
        console.error('Error deleting asset:', err);
        setAssetNotification({ message: 'Failed to delete asset', type: 'error' });
      } finally {
        setIsDeleteAssetDialogOpen(false);
        setAssetToDelete(null);
      }
    }
  };

  const handleEditAsset = (id: number) => {
    const asset = assets.find(a => a.id === id);
    if (asset) {
      setEditingAsset(id);
      setSelectedModel(asset.model);
      setSelectedMachine(asset.machine);
      setSelectedPlant(asset.plant);
    }
  };

  const handleUpdateAsset = async () => {
    if (editingAsset && selectedModel && selectedMachine && selectedPlant) {
      try {
        await axios.put(`http://localhost:5000/api/assets/${editingAsset}`, {
          model: selectedModel,
          machine: selectedMachine,
          plant: selectedPlant,
        });
        setAssets(prev => prev.map(asset =>
          asset.id === editingAsset
            ? { ...asset, model: selectedModel, machine: selectedMachine, plant: selectedPlant }
            : asset
        ));
        setAssetNotification({ message: 'Asset updated successfully', type: 'success' });
        handleCancelEditAsset();
      } catch (err) {
        console.error('Error updating asset:', err);
        setAssetNotification({ message: 'Failed to update asset', type: 'error' });
      }
    }
  };

  const handleCancelEditAsset = () => {
    setEditingAsset(null);
    setSelectedModel(undefined);
    setSelectedMachine(undefined);
    setSelectedPlant(undefined);
  };

  return (
    <div className="px-6">
      <div className="flex gap-6">
        <div className="flex-1 bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Plant Configuration</h2>
          <div className="space-y-4">
            <Input
              placeholder="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
            <Input
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
            <Input
              placeholder="Plant"
              value={plant}
              onChange={(e) => setPlant(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                className="bg-[#92d050] text-white"
                onClick={handleAddPlant}
                disabled={!country.trim() || !state.trim() || !plant.trim()}
              >
                Add Plant
              </Button>
              {editingPlant && (
                <>
                  <Button
                    className="bg-blue-500 text-white hover:bg-blue-600"
                    onClick={handleUpdatePlant}
                    disabled={!country.trim() || !state.trim() || !plant.trim()}
                  >
                    Update
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancelEditPlant}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>
            <div className="h-6">
              {plantNotification && (
                <div className={`p-2 rounded ${plantNotification.type === 'success' ? 'bg-green-100 text-green-700 border-green-400' : 'bg-red-100 text-red-700 border-red-400'}`}>
                  {plantNotification.message}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Asset Configuration</h2>
          <div className="space-y-4">
            <Select onValueChange={setSelectedPlant} value={selectedPlant}>
              <SelectTrigger>
                <SelectValue placeholder="Select Plant" />
              </SelectTrigger>
              <SelectContent>
                {plantOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <div className="flex-1">
                <Select
                  onValueChange={setSelectedMachine}
                  value={selectedMachine}
                >
                  <SelectTrigger>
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
              <Button
                size="icon"
                variant="outline"
                onClick={() => {
                  setMachinePopupOpen(true);
                  setMachineError(null);
                }}
              >
                <Plus size={18} />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1">
                <Select
                  onValueChange={setSelectedModel}
                  value={selectedModel}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Model" />
                  </SelectTrigger>
                  <SelectContent>
                    {modelOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                size="icon"
                variant="outline"
                onClick={() => {
                  setModelPopupOpen(true);
                  setModelError(null);
                }}
              >
                <Plus size={18} />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                className="bg-[#92d050] text-white"
                onClick={handleAddAsset}
                disabled={editingAsset !== null || !selectedModel || !selectedMachine || !selectedPlant}
              >
                Add Asset
              </Button>
              {editingAsset && (
                <>
                  <Button
                    className="bg-blue-500 text-white hover:bg-blue-600"
                    onClick={handleUpdateAsset}
                    disabled={!selectedModel || !selectedMachine || !selectedPlant}
                  >
                    Update
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancelEditAsset}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </div>

            <div className="h-6">
              {assetNotification && (
                <div className={`p-2 rounded ${assetNotification.type === 'success' ? 'bg-green-100 text-green-700 border-green-400' : 'bg-red-100 text-red-700 border-red-400'}`}>
                  {assetNotification.message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-6">
        {plants.length > 0 && (
          <div className="flex-1">
            <h3 className="text-md font-semibold mb-2">Added Plants</h3>
            <div className="bg-[#f8f9fa] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#f1f3f5] text-[#202224] text-sm font-semibold">
                    <th className="py-2 px-4 text-left">Country</th>
                    <th className="py-2 px-4 text-left">State</th>
                    <th className="py-2 px-4 text-left">Plant</th>
                    <th className="py-2 px-4 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {plants.map((plant) => (
                    <tr key={plant.plant} className="border-t border-[#e9ecef] text-sm">
                      <td className="py-2 px-4">{plant.country}</td>
                      <td className="py-2 px-4">{plant.state}</td>
                      <td className="py-2 px-4">{plant.plant}</td>
                      <td className="py-2 px-4 flex gap-2">
                        <Button
                          onClick={() => handleEditPlant(plant.plant)}
                          className="bg-blue-500 text-white hover:bg-blue-600"
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDeletePlant(plant.plant)}
                          className="bg-red-500 text-white hover:bg-red-600"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {assets.length > 0 && (
          <div className="flex-1">
            <h3 className="text-md font-semibold mb-2">Added Assets</h3>
            <div className="bg-[#f8f9fa] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#f1f3f5] text-[#202224] text-sm font-semibold">
                    <th className="py-2 px-4 text-left">Model</th>
                    <th className="py-2 px-4 text-left">Machine</th>
                    <th className="py-2 px-4 text-left">Plant</th>
                    <th className="py-2 px-4 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset, index) => (
                    <tr key={asset.id} className="border-t border-[#e9ecef] text-sm">
                      <td className="py-2 px-4">{asset.model}</td>
                      <td className="py-2 px-4">{asset.machine}</td>
                      <td className="py-2 px-4">{asset.plant}</td>
                      <td className="py-2 px-4 flex gap-2">
                        <Button
                          onClick={() => handleEditAsset(asset.id)}
                          className="bg-blue-500 text-white hover:bg-blue-600"
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDeleteAsset(asset.id, index)}
                          className="bg-red-500 text-white hover:bg-red-600"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Popup
        isOpen={modelPopupOpen}
        onClose={() => {
          setModelPopupOpen(false);
          setModelError(null);
        }}
        title="Add New Model"
        value={newModelValue}
        onChange={setNewModelValue}
        onSubmit={handleAddNewModel}
        errorMessage={modelError}
      />

      <Popup
        isOpen={machinePopupOpen}
        onClose={() => {
          setMachinePopupOpen(false);
          setMachineError(null);
        }}
        title="Add New Machine"
        value={newMachineValue}
        onChange={setNewMachineValue}
        onSubmit={handleAddNewMachine}
        errorMessage={machineError}
      />

      <ConfirmationDialog
        isOpen={isDeletePlantDialogOpen}
        onClose={() => {
          setIsDeletePlantDialogOpen(false);
          setPlantToDelete(null);
        }}
        onConfirm={confirmDeletePlant}
        title="Confirm Delete Plant"
        message={`Are you sure you want to delete the plant "${plantToDelete}"?`}
      />

      <ConfirmationDialog
        isOpen={isDeleteAssetDialogOpen}
        onClose={() => {
          setIsDeleteAssetDialogOpen(false);
          setAssetToDelete(null);
        }}
        onConfirm={confirmDeleteAsset}
        title="Confirm Delete Asset"
        message={`Are you sure you want to delete this asset?`}
      />
    </div>
  );
};