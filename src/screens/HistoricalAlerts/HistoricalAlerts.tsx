import { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import { useOptionsStore } from '../../store/optionsStore';
import 'react-datepicker/dist/react-datepicker.css';

interface Alert {
  id: string;
  alertCategory: string;
  asset: string;
  parameterName: string;
  currentValue: string;
  unit: string;
  raisedOn: string;
}

export const HistoricalAlerts = (): JSX.Element => {
  const { fromDate, toDate, setFromDate, setToDate, clearSelections } = useOptionsStore();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistoricalAlerts = async () => {
      // Only fetch data if both fromDate and toDate are selected
      if (!fromDate || !toDate) {
        setAlerts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      const fromDateStr = fromDate.toISOString().split('T')[0];
      const toDateStr = toDate.toISOString().split('T')[0];
      console.log('Fetching with fromDate:', fromDateStr, 'toDate:', toDateStr);
      try {
        const response = await axios.get('http://localhost:5000/api/historical-alerts', {
          params: { fromDate: fromDateStr, toDate: toDateStr },
        });
        console.log('API response:', response.data);
        setAlerts(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching historical alerts:', err);
        setError('Failed to fetch historical alerts. Please try again later.');
        setLoading(false);
      }
    };

    fetchHistoricalAlerts();
  }, [fromDate, toDate]);

  const handleResetDates = () => {
    setFromDate(null);
    setToDate(null);
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}:${hours}:${minutes}:${seconds}:964`;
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
        <h1 className="text-xl font-bold text-[#92d050]">Historical Alerts</h1>
      </div>

      <div className="flex gap-4 mt-2 px-6 items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">From Date</span>
          <DatePicker
            selected={fromDate}
            onChange={(date: Date | null) => setFromDate(date)}
            dateFormat="dd/MM/yyyy"
            maxDate={toDate ?? undefined}
            placeholderText="dd/mm/yyyy"
            className="w-[200px] p-2 border border-[#e9ecef] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#92d050]"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">To Date</span>
          <DatePicker
            selected={toDate}
            onChange={(date: Date | null) => setToDate(date)}
            dateFormat="dd/MM/yyyy"
            minDate={fromDate ?? undefined}
            placeholderText="dd/mm/yyyy"
            className="w-[200px] p-2 border border-[#e9ecef] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#92d050]"
          />
        </div>

        <button
          onClick={handleResetDates}
          className="px-4 py-2 bg-[#92d050] text-white rounded-md hover:bg-[#83bb48]"
        >
          Reset Dates
        </button>
      </div>

      <div className="px-6 mt-6">
        {fromDate && toDate ? (
          <div className="bg-[#f8f9fa] rounded-lg overflow-hidden max-h-[500px] overflow-y-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f1f3f5] text-[#202224] text-sm font-semibold sticky top-0">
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
                      No alerts found for the selected date range.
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
        ) : (
          <div className="flex items-center justify-center h-[500px] text-gray-500">
            Please select both From and To dates to view alerts.
          </div>
        )}
      </div>
    </div>
  );
};