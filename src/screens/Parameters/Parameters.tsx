import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../../components/ui/button';

interface Parameter {
  id: string;
  parameterId: string;
  description: string;
  currentValue: string;
  parameter: string;
  asset: string;
}

export const Parameters = (): JSX.Element => {
  const [activeTab, setActiveTab] = useState<'dm30' | 't45'>('dm30');
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchParameters = async () => {
      try {
        const asset = activeTab === 'dm30' ? 'DM30' : 'T45';
        const response = await axios.get(`http://localhost:5000/api/parameters?asset=${asset}`);
        setParameters(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch parameters. Please try again later.');
        setLoading(false);
      }
    };

    fetchParameters();
  }, [activeTab]);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-700">{error}</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-[#92d050] mb-6">Parameters</h1>


      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'dm30' ? 'default' : 'outline'}
          className={activeTab === 'dm30'
            ? 'bg-[#92d050] text-white hover:bg-[#7bb33d]'
            : 'bg-white text-[#202224] hover:bg-[#7bb33d] hover:text-white'}
          onClick={() => setActiveTab('dm30')}
        >
          DM30
        </Button>
        <Button
          variant={activeTab === 't45' ? 'default' : 'outline'}
          className={activeTab === 't45'
            ? 'bg-[#92d050] text-white hover:bg-[#7bb33d]'
            : 'bg-white text-[#202224] hover:bg-[#7bb33d] hover:text-white'}
          onClick={() => setActiveTab('t45')}
        >
          T45
        </Button>
      </div>


      <div className="bg-[#f8f9fa] rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#f1f3f5] text-[#202224] text-sm font-semibold">
              <th className="py-4 px-6 text-left">Parameter ID</th>
              <th className="py-4 px-6 text-left">Description</th>
              <th className="py-4 px-6 text-left">Current Value</th>
              <th className="py-4 px-6 text-left">Parameter</th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((param) => (
              <tr
                key={param.id}
                className="border-t border-[#e9ecef] text-sm hover:bg-[#f1f3f5] transition-colors"
              >
                <td className="py-4 px-6">{param.parameterId}</td>
                <td className="py-4 px-6">{param.description}</td>
                <td className="py-4 px-6">{param.currentValue}</td>
                <td className="py-4 px-6">{param.parameter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};