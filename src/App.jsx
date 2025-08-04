import React, { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Access the uploaded CSV file
const CSV_FILE_URL = 'cleaned_transcripts.csv';

// Define the specific messages to track
const YES_MESSAGE = "That’s great! 😊To continue, please log in to your member account here: Click here to log in.";
const NO_MESSAGE = "Tap the button below, complete the form, and our team will contact you promptly.";

// Inline SVG Icons to replace external libraries
const SearchIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon icon-tabler icons-tabler-outline icon-tabler-search">
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
    <path d="M21 21l-6 -6" />
  </svg>
);

const App = () => {
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for filter inputs
  const [pendingSearchQuery, setPendingSearchQuery] = useState('');
  const [pendingStartDate, setPendingStartDate] = useState('');
  const [pendingEndDate, setPendingEndDate] = useState('');

  // State for applied filters
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const applyFilters = () => {
    setSearchQuery(pendingSearchQuery);
    setStartDate(pendingStartDate);
    setEndDate(pendingEndDate);
  };
  
  const filteredData = useMemo(() => {
    let tempFilteredData = [...allData];

    // Filter by search query (transcript ID)
    if (searchQuery) {
      tempFilteredData = tempFilteredData.filter(item =>
        item.transcript_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filter by date range
    if (startDate) {
      const start = new Date(startDate);
      tempFilteredData = tempFilteredData.filter(item => new Date(item.start_time) >= start);
    }
    if (endDate) {
      const end = new Date(endDate);
      // We add one day to the end date to include all data for that day
      end.setDate(end.getDate() + 1);
      tempFilteredData = tempFilteredData.filter(item => new Date(item.start_time) < end);
    }
    
    return tempFilteredData;
  }, [allData, searchQuery, startDate, endDate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(CSV_FILE_URL);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const csvText = await response.text();
        const parsedData = processCsvData(csvText);
        setAllData(parsedData);
      } catch (e) {
        console.error("Error fetching or processing CSV:", e);
        setError("Failed to load or process data. Please ensure the file is a valid CSV.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const summary = useMemo(() => {
    const conversations = [...new Set(filteredData.map(item => item.transcript_id))];
    const yesConversations = filteredData
      .filter(item => item.text && item.text.includes(YES_MESSAGE))
      .map(item => item.transcript_id);
    const noConversations = filteredData
      .filter(item => item.text && item.text.includes(NO_MESSAGE))
      .map(item => item.transcript_id);

    return {
      total: conversations.length,
      yes: [...new Set(yesConversations)].length,
      no: [...new Set(noConversations)].length,
    };
  }, [filteredData]);

  const processCsvData = (csvText) => {
    const rows = csvText.split('\n').filter(row => row.trim() !== '');
    if (rows.length === 0) return [];
    
    const headers = rows[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(h => h.trim().replace(/^"|"$/g, ''));
    
    return rows.slice(1).map(row => {
      const values = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(v => v.trim().replace(/^"|"$/g, ''));
      const obj = {};
      headers.forEach((header, i) => {
        obj[header] = values[i] || '';
      });
      return obj;
    }).filter(obj => obj.transcript_id);
  };
  
  const yesNoData = [
    { name: 'Yes', value: summary.yes },
    { name: 'No', value: summary.no },
  ];
  
  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-100 p-8 font-inter text-gray-800 antialiased">
      <div className="w-full max-w-7xl bg-white p-10 rounded-3xl shadow-2xl border border-gray-200">
        <h1 className="text-4xl font-extrabold mb-2 text-center text-gray-900 tracking-tight">
          Chat Transcripts Dashboard
        </h1>
        <p className="text-center text-gray-500 mb-10 text-lg">
            An interactive dashboard to explore and filter chat transcripts.
        </p>

        {loading && (
          <div className="flex justify-center items-center h-64">
            <p className="text-gray-500 text-lg animate-pulse">Loading data...</p>
          </div>
        )}
        {error && (
          <div className="flex justify-center items-center h-64">
            <p className="text-red-500 text-lg font-semibold">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
              <div className="bg-blue-50 p-6 rounded-2xl shadow-md border-b-4 border-blue-400 transform transition-all duration-300 hover:scale-[1.02] cursor-default">
                <h3 className="text-lg font-semibold text-blue-700">Total Conversations</h3>
                <p className="text-5xl font-extrabold text-blue-900 mt-2">{summary.total}</p>
              </div>
              <div className="bg-green-50 p-6 rounded-2xl shadow-md border-b-4 border-green-400 transform transition-all duration-300 hover:scale-[1.02] cursor-default">
                <h3 className="text-lg font-semibold text-green-700">Yes Conversations</h3>
                <p className="text-5xl font-extrabold text-green-900 mt-2">{summary.yes}</p>
              </div>
              <div className="bg-red-50 p-6 rounded-2xl shadow-md border-b-4 border-red-400 transform transition-all duration-300 hover:scale-[1.02] cursor-default">
                <h3 className="text-lg font-semibold text-red-700">No Conversations</h3>
                <p className="text-5xl font-extrabold text-red-900 mt-2">{summary.no}</p>
              </div>
            </div>
            
            {/* Advanced Filters */}
            <div className="bg-gray-50 p-8 rounded-2xl shadow-inner border border-gray-200 mb-10">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Advanced Search & Filters</h3>
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <input
                      type="date"
                      value={pendingStartDate}
                      onChange={(e) => setPendingStartDate(e.target.value)}
                      className="px-4 py-3 w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm outline-none"
                      title="Start Date"
                    />
                    <input
                      type="date"
                      value={pendingEndDate}
                      onChange={(e) => setPendingEndDate(e.target.value)}
                      className="px-4 py-3 w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm outline-none"
                      title="End Date"
                    />
                </div>
                <div className="w-full md:w-auto">
                    <button
                        onClick={applyFilters}
                        className="w-full md:w-auto px-8 py-3 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-colors duration-200"
                    >
                        Apply
                    </button>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 gap-8 mb-10">
                {/* Yes/No Pie Chart */}
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 flex flex-col items-center justify-center">
                    <h3 className="text-xl font-bold text-gray-800 mb-6">Yes/No Conversation Split</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={yesNoData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                innerRadius={50}
                                fill="#8884d8"
                                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                            >
                                <Cell fill="#22C55E" /> {/* Green for Yes */}
                                <Cell fill="#EF4444" /> {/* Red for No */}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default App;
