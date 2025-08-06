import { useState, useEffect } from 'react';
import axios from 'axios';

interface Alert {
  id: string;
  alertCategory: string;
  asset: string;
  parameterName: string;
  currentValue: string;
  unit: string;
  raisedOn: string;
}

export const ActiveAlerts = (): JSX.Element => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActiveAlerts = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get('http://localhost:5000/api/alerts');
        console.log('Fetched active alerts:', response.data);
        setAlerts(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching active alerts:', err);
        setError('Failed to fetch active alerts. Please try again later.');
        setLoading(false);
      }
    };

    fetchActiveAlerts();
  }, []);

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).replace(',', '');
  };

  if (loading) {
    return <div className="px-6 pt-4 pb-2">Loading...</div>;
  }

  if (error) {
    return <div className="px-6 pt-4 pb-2 text-red-700">{error}</div>;
  }

  return (
    <div className="w-full">

      <div className="px-6 pt-4 pb-2">
        <h1 className="text-xl font-bold text-[#92d050]">Active Alerts</h1>
      </div>


      <div className="px-6">
        <div className="bg-[#f8f9fa] rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f1f3f5] text-[#202224] text-sm font-semibold">
                <th className="py-4 px-6 text-left">Alert ID</th>
                <th className="py-4 px-6 text-left">Alert Category</th>
                <th className="py-4 px-6 text-left">Asset</th>
                <th className="py-4 px-6 text-left">Parameter</th>
                <th className="py-4 px-6 text-left">Current Value</th>
                <th className="py-4 px-6 text-left">Unit</th>
                <th className="py-4 px-6 text-left">Raised On</th>
              </tr>
            </thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-4 px-6 text-center text-gray-500">
                    No active alerts found.
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => (
                  <tr
                    key={alert.id}
                    className="border-t border-[#e9ecef] text-sm hover:bg-[#f1f3f5] transition-colors"
                  >
                    <td className="py-4 px-6">{alert.id}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${alert.alertCategory === 'Critical'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                          }`}
                      >
                        {alert.alertCategory}
                      </span>
                    </td>
                    <td className="py-4 px-6">{alert.asset}</td>
                    <td className="py-4 px-6">{alert.parameterName}</td>
                    <td className="py-4 px-6">{alert.currentValue}</td>
                    <td className="py-4 px-6">{alert.unit}</td>
                    <td className="py-4 px-6">{formatDateTime(alert.raisedOn)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};