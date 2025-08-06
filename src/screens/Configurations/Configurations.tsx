import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { AssetConfiguration } from './AssetConfiguration';
import { useOptionsStore } from '../../store/optionsStore';

interface AlertConfig {
  id: string;
  parameter: string;
  unit: string;
  enableAlert: boolean;
  testCondition: string;
  lowerLimit: number;
  upperLimit: number;
}

interface Plant {
  country: string;
  state: string;
  plant: string;
}

interface Asset {
  id: number;
  model: string;
  machine: string;
  plant: string;
}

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

export const Configurations = (): JSX.Element => {
  const [activeTab, setActiveTab] = useState<'alerts' | 'asset'>('alerts');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialPlants, setInitialPlants] = useState<Plant[]>([]);
  const [initialAssets, setInitialAssets] = useState<Asset[]>([]);
  const [showNotification, setShowNotification] = useState(false);
  const [isDeleteAlertDialogOpen, setIsDeleteAlertDialogOpen] = useState(false);
  const [isUpdateAlertDialogOpen, setIsUpdateAlertDialogOpen] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState<string | null>(null);
  const [alertToUpdate, setAlertToUpdate] = useState<{ id: string; config: AlertConfig } | null>(null);

  const { modelOptions, machineOptions, plantOptions, fetchOptions, addModel, addMachine, addPlant } = useOptionsStore();

  const [alertConfigs, setAlertConfigs] = useState<AlertConfig[]>([
    {
      id: '1',
      parameter: 'T45_1_Overload',
      unit: '%',
      enableAlert: true,
      testCondition: '<=',
      lowerLimit: 5,
      upperLimit: 5,
    },
    {
      id: '2',
      parameter: 'T45_1_Chamber_Temp',
      unit: '%',
      enableAlert: true,
      testCondition: '>',
      lowerLimit: 4,
      upperLimit: 5,
    },
    {
      id: '3',
      parameter: 'T45_1_Battery_Low',
      unit: '%',
      enableAlert: true,
      testCondition: '<',
      lowerLimit: 3,
      upperLimit: 3,
    },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        await fetchOptions();
        const [plantsRes, assetsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/plants'),
          axios.get('http://localhost:5000/api/assets'),
        ]);

        const plantsData = plantsRes.data.map((p: any) => ({
          country: p.country,
          state: p.state,
          plant: p.name,
        }));
        setInitialPlants(plantsData);
        setInitialAssets(assetsRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch configurations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [fetchOptions]);

  const handleUpdate = (id: string, updatedConfig: AlertConfig) => {
    setAlertToUpdate({ id, config: updatedConfig });
    setIsUpdateAlertDialogOpen(true);
  };

  const confirmUpdateAlert = () => {
    if (alertToUpdate) {
      setAlertConfigs(prev =>
        prev.map(config => (config.id === alertToUpdate.id ? alertToUpdate.config : config))
      );
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
      setIsUpdateAlertDialogOpen(false);
      setAlertToUpdate(null);
    }
  };

  const handleDelete = (id: string) => {
    setAlertToDelete(id);
    setIsDeleteAlertDialogOpen(true);
  };

  const confirmDeleteAlert = () => {
    if (alertToDelete) {
      setAlertConfigs(prev => prev.filter(config => config.id !== alertToDelete));
      setIsDeleteAlertDialogOpen(false);
      setAlertToDelete(null);
    }
  };

  const handleCheckboxChange = (id: string, enableAlert: boolean) => {
    const updatedConfig = alertConfigs.find(config => config.id === id);
    if (updatedConfig) {
      setAlertConfigs(prev =>
        prev.map(config => (config.id === id ? { ...config, enableAlert } : config))
      );
    }
  };

  const handleTestConditionChange = (id: string, testCondition: string) => {
    const updatedConfig = alertConfigs.find(config => config.id === id);
    if (updatedConfig) {
      setAlertConfigs(prev =>
        prev.map(config => (config.id === id ? { ...config, testCondition } : config))
      );
    }
  };

  const handleLimitChange = (id: string, field: 'lowerLimit' | 'upperLimit', value: number) => {
    const updatedConfig = alertConfigs.find(config => config.id === id);
    if (updatedConfig) {
      setAlertConfigs(prev =>
        prev.map(config => (config.id === id ? { ...config, [field]: value } : config))
      );
    }
  };

  if (loading) {
    return <div className="px-6 pt-4 pb-2">Loading configurations...</div>;
  }

  if (error) {
    return <div className="px-6 pt-4 pb-2 text-red-700">{error}</div>;
  }

  return (
    <div className="w-full bg-white relative">
      {/* Notification Card */}
      {showNotification && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl border border-gray-200 animate-fade-in max-w-sm w-full">
            <p className="text-lg font-semibold text-[#92d050] text-center">Parameter Updated</p>
          </div>
        </div>
      )}

      <div className="px-6 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#92d050]">Configurations</h1>
      </div>

      <div className="flex gap-2 mt-2 px-6">
        <Button
          variant={activeTab === 'alerts' ? 'default' : 'outline'}
          className={activeTab === 'alerts'
            ? 'bg-[#92d050] text-white hover:bg-[#7bb33d]'
            : 'bg-white text-[#202224] hover:bg-[#7bb33d] hover:text-white'}
          onClick={() => setActiveTab('alerts')}
        >
          Configuration Alerts
        </Button>
        <Button
          variant={activeTab === 'asset' ? 'default' : 'outline'}
          className={activeTab === 'asset'
            ? 'bg-[#92d050] text-white hover:bg-[#7bb33d]'
            : 'bg-white text-[#202224] hover:bg-[#7bb33d] hover:text-white'}
          onClick={() => setActiveTab('asset')}
        >
          Asset Configuration
        </Button>
      </div>

      {activeTab === 'alerts' ? (
        <div className="p-6">
          <div className="bg-[#f8f9fa] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f1f3f5] text-[#202224] text-sm font-semibold">
                  <th className="py-4 px-6 text-left">Parameter</th>
                  <th className="py-4 px-6 text-left">Unit</th>
                  <th className="py-4 px-6 text-left">Enable Alert</th>
                  <th className="py-4 px-6 text-left">Test Condition</th>
                  <th className="py-4 px-6 text-left">Lower Limit (%)</th>
                  <th className="py-4 px-6 text-left">Upper Limit (%)</th>
                  <th className="py-4 px-6 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {alertConfigs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-4 px-6 text-center text-gray-500">
                      No alert configurations found.
                    </td>
                  </tr>
                ) : (
                  alertConfigs.map((config) => (
                    <tr
                      key={config.id}
                      className="border-t border-[#e9ecef] text-sm hover:bg-[#f1f3f5] transition-colors"
                    >
                      <td className="py-4 px-6">{config.parameter}</td>
                      <td className="py-4 px-6">{config.unit}</td>
                      <td className="py-4 px-6">
                        <input
                          type="checkbox"
                          checked={config.enableAlert}
                          onChange={(e) => handleCheckboxChange(config.id, e.target.checked)}
                          className="h-4 w-4 text-[#92d050] border-gray-300 rounded"
                        />
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={config.testCondition}
                          onChange={(e) => handleTestConditionChange(config.id, e.target.value)}
                          className="border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="<">{"<"}</option>
                          <option value=">">{">"}</option>
                          <option value="=">{"="}</option>
                          <option value="<=">{"<="}</option>
                          <option value=">=">{">="}</option>
                          <option value="<>">{"<>"}</option>
                        </select>
                      </td>
                      <td className="py-4 px-6">
                        <input
                          type="number"
                          value={config.lowerLimit}
                          onChange={(e) =>
                            handleLimitChange(config.id, 'lowerLimit', Number(e.target.value))
                          }
                          className="border border-gray-300 rounded px-2 py-1 w-16"
                        />
                      </td>
                      <td className="py-4 px-6">
                        <input
                          type="number"
                          value={config.upperLimit}
                          onChange={(e) =>
                            handleLimitChange(config.id, 'upperLimit', Number(e.target.value))
                          }
                          className="border border-gray-300 rounded px-2 py-1 w-16"
                        />
                      </td>
                      <td className="py-4 px-6 flex gap-2">
                        <Button
                          onClick={() => handleUpdate(config.id, config)}
                          className="bg-[#92d050] text-white hover:bg-[#7bb33d]"
                        >
                          Update
                        </Button>
                        <Button
                          onClick={() => handleDelete(config.id)}
                          className="bg-red-500 text-white hover:bg-red-600"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <AssetConfiguration
          modelOptions={modelOptions}
          machineOptions={machineOptions}
          plantOptions={plantOptions}
          addModel={addModel}
          addMachine={addMachine}
          addPlant={addPlant}
          initialPlants={initialPlants}
          initialAssets={initialAssets}
        />
      )}

      <ConfirmationDialog
        isOpen={isDeleteAlertDialogOpen}
        onClose={() => {
          setIsDeleteAlertDialogOpen(false);
          setAlertToDelete(null);
        }}
        onConfirm={confirmDeleteAlert}
        title="Confirm Delete Alert"
        message={`Are you sure you want to delete this alert configuration?`}
      />

      <ConfirmationDialog
        isOpen={isUpdateAlertDialogOpen}
        onClose={() => {
          setIsUpdateAlertDialogOpen(false);
          setAlertToUpdate(null);
        }}
        onConfirm={confirmUpdateAlert}
        title="Confirm Update Alert"
        message={`Are you sure you want to update this alert configuration?`}
      />
    </div>
  );
};