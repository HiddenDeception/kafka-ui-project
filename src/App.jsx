import React, { useState, useEffect } from 'react';
import { Server, Settings, Plus, Trash2, ChevronRight, Hash, Users, Layers, AlertTriangle, CheckCircle, XCircle, Power } from 'lucide-react';

// Mock Data - In a real app, this would come from an API
const initialTopics = [
  { name: 'user-signups', partitions: 3, replicationFactor: 3, size: '1.2 GB' },
  { name: 'payment-transactions', partitions: 5, replicationFactor: 3, size: '5.8 GB' },
  { name: 'order-events', partitions: 10, replicationFactor: 3, size: '12.1 GB' },
  { name: 'inventory-updates', partitions: 2, replicationFactor: 2, size: '300 MB' },
];

const initialBrokers = [
  { id: 1, host: 'my-kafka-kafka-cluster-0.my-kafka-kafka-cluster-headless.kafka.svc.cluster.local', port: 9092, status: 'Online', isController: true },
  { id: 2, host: 'my-kafka-kafka-cluster-1.my-kafka-kafka-cluster-headless.kafka.svc.cluster.local', port: 9092, status: 'Online', isController: false },
  { id: 3, host: 'my-kafka-kafka-cluster-2.my-kafka-kafka-cluster-headless.kafka.svc.cluster.local', port: 9092, status: 'Online', isController: false },
];

const initialConsumerGroups = [
    { name: 'notification-service', members: 3, lag: 1024, state: 'Stable' },
    { name: 'analytics-pipeline', members: 5, lag: 0, state: 'Stable' },
    { name: 'fraud-detection-system', members: 2, lag: 87, state: 'Stable' },
    { name: 'reporting-dashboard', members: 1, lag: 5000, state: 'Lagging' },
];


// Main App Component
export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [topics, setTopics] = useState(initialTopics);
  const [brokers, setBrokers] = useState(initialBrokers);
  const [consumerGroups, setConsumerGroups] = useState(initialConsumerGroups);
  const [showModal, setShowModal] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicPartitions, setNewTopicPartitions] = useState(3);
  const [newTopicReplication, setNewTopicReplication] = useState(3);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCreateTopic = (e) => {
    e.preventDefault();
    if (newTopicName.trim() === '') return;
    const newTopic = {
      name: newTopicName,
      partitions: parseInt(newTopicPartitions, 10),
      replicationFactor: parseInt(newTopicReplication, 10),
      size: '1 KB',
    };
    setTopics([newTopic, ...topics]);
    setShowModal(false);
    setNewTopicName('');
    setNewTopicPartitions(3);
    setNewTopicReplication(3);
  };

  const handleDeleteTopic = (topicName) => {
    if (window.confirm(`Are you sure you want to delete the topic "${topicName}"?`)) {
        setTopics(topics.filter(t => t.name !== topicName));
    }
  };
  
  const filteredTopics = topics.filter(topic => topic.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredConsumerGroups = consumerGroups.filter(group => group.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView topics={topics} brokers={brokers} consumerGroups={consumerGroups} />;
      case 'topics':
        return <TopicsView topics={filteredTopics} onDelete={handleDeleteTopic} onSearch={setSearchTerm} onCreate={() => setShowModal(true)} />;
      case 'brokers':
        return <BrokersView brokers={brokers} />;
      case 'consumers':
        return <ConsumerGroupsView consumerGroups={filteredConsumerGroups} onSearch={setSearchTerm} />;
      default:
        return <DashboardView topics={topics} brokers={brokers} consumerGroups={consumerGroups} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-200 font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header view={activeView} />
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {renderView()}
        </div>
      </main>
      {showModal && (
        <CreateTopicModal
          onClose={() => setShowModal(false)}
          onCreate={handleCreateTopic}
          name={newTopicName}
          setName={setNewTopicName}
          partitions={newTopicPartitions}
          setPartitions={setNewTopicPartitions}
          replication={newTopicReplication}
          setReplication={setNewTopicReplication}
        />
      )}
    </div>
  );
}

// Sidebar Navigation
const Sidebar = ({ activeView, setActiveView }) => {
  const navItems = [
    { id: 'dashboard', icon: Layers, label: 'Dashboard' },
    { id: 'topics', icon: Hash, label: 'Topics' },
    { id: 'brokers', icon: Server, label: 'Brokers' },
    { id: 'consumers', icon: Users, label: 'Consumer Groups' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col">
      <div className="flex items-center justify-center h-20 border-b border-gray-700">
        <Power className="h-8 w-8 text-indigo-400" />
        <h1 className="text-2xl font-bold ml-2 text-white">Kafka UI</h1>
      </div>
      <ul className="flex-1 px-4 py-6">
        {navItems.map(item => (
          <li key={item.id}>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); setActiveView(item.id); }}
              className={`flex items-center px-4 py-3 my-1 rounded-lg transition-colors duration-200 ${
                activeView === item.id 
                ? 'bg-indigo-600 text-white font-semibold shadow-lg' 
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <item.icon className="h-5 w-5 mr-3" />
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="p-4 border-t border-gray-700 text-center text-xs text-gray-500">
        <p>Kafka Cluster Manager</p>
        <p>v1.0.0</p>
      </div>
    </nav>
  );
};

// Header Component
const Header = ({ view }) => {
    const title = view.charAt(0).toUpperCase() + view.slice(1);
    return (
        <header className="bg-gray-900 border-b border-gray-700 p-4 flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-white">{title}</h2>
            <div className="flex items-center">
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <svg className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none">
                            <path d="M21 21L15.803 15.803M15.803 15.803C17.2236 14.3824 18 12.4776 18 10.5C18 6.91015 15.0899 4 11.5 4C7.91015 4 5 6.91015 5 10.5C5 14.0899 7.91015 17 11.5 17C13.4776 17 15.3824 16.2236 16.803 14.803L15.803 15.803Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                        </svg>
                    </span>
                    <input type="text" className="w-full py-2 pl-10 pr-4 text-gray-300 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Search..." />
                </div>
            </div>
        </header>
    );
};

// Dashboard View
const DashboardView = ({ topics, brokers, consumerGroups }) => {
  const totalPartitions = topics.reduce((sum, t) => sum + t.partitions, 0);
  const laggingGroups = consumerGroups.filter(g => g.state === 'Lagging').length;
  const clusterHealth = brokers.every(b => b.status === 'Online') ? 'Healthy' : 'Unhealthy';

  const StatCard = ({ icon, title, value, color }) => (
    <div className="bg-gray-800 rounded-xl p-6 flex items-center shadow-lg border border-gray-700">
      <div className={`p-3 rounded-full mr-4 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Layers className="h-6 w-6 text-white"/>} title="Total Topics" value={topics.length} color="bg-blue-500"/>
        <StatCard icon={<Server className="h-6 w-6 text-white"/>} title="Brokers Online" value={`${brokers.filter(b => b.status === 'Online').length} / ${brokers.length}`} color="bg-green-500"/>
        <StatCard icon={<Users className="h-6 w-6 text-white"/>} title="Consumer Groups" value={consumerGroups.length} color="bg-purple-500"/>
        <StatCard icon={<AlertTriangle className="h-6 w-6 text-white"/>} title="Lagging Groups" value={laggingGroups} color={laggingGroups > 0 ? "bg-yellow-500" : "bg-green-500"}/>
      </div>
      
      <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
        <h3 className="text-xl font-semibold mb-4 text-white">Cluster Health Overview</h3>
        <div className="flex items-center">
          {clusterHealth === 'Healthy' ? 
            <CheckCircle className="h-8 w-8 text-green-400 mr-3"/> : 
            <XCircle className="h-8 w-8 text-red-400 mr-3"/>
          }
          <span className={`text-lg font-medium ${clusterHealth === 'Healthy' ? 'text-green-400' : 'text-red-400'}`}>
            Cluster is {clusterHealth}
          </span>
        </div>
        <p className="text-gray-400 mt-2">All systems are operational. {totalPartitions} partitions distributed across {brokers.length} brokers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
            <h3 className="text-xl font-semibold mb-4 text-white">Top 5 Topics by Size</h3>
            <ul className="space-y-3">
                {[...topics].sort((a, b) => parseFloat(b.size) - parseFloat(a.size)).slice(0, 5).map(topic => (
                    <li key={topic.name} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-md">
                        <span className="font-medium text-gray-300">{topic.name}</span>
                        <span className="text-indigo-400 font-mono">{topic.size}</span>
                    </li>
                ))}
            </ul>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
            <h3 className="text-xl font-semibold mb-4 text-white">Consumer Group Status</h3>
            <ul className="space-y-3">
                {consumerGroups.slice(0, 5).map(group => (
                    <li key={group.name} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-md">
                        <span className="font-medium text-gray-300">{group.name}</span>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${group.state === 'Stable' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{group.state}</span>
                    </li>
                ))}
            </ul>
        </div>
      </div>
    </div>
  );
};

// Topics View
const TopicsView = ({ topics, onDelete, onSearch, onCreate }) => (
    <div>
        <div className="flex justify-between items-center mb-6">
            <div className="relative w-1/3">
                <input 
                    type="text"
                    placeholder="Search topics..."
                    onChange={(e) => onSearch(e.target.value)}
                    className="w-full py-2 pl-4 pr-4 text-gray-300 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
            <button onClick={onCreate} className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-lg">
                <Plus className="h-5 w-5 mr-2" />
                Create Topic
            </button>
        </div>
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
            <table className="min-w-full">
                <thead className="bg-gray-700/50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Topic Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Partitions</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Replication</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Size</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {topics.map(topic => (
                        <tr key={topic.name} className="hover:bg-gray-700/30 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{topic.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{topic.partitions}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{topic.replicationFactor}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{topic.size}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button onClick={() => onDelete(topic.name)} className="text-red-500 hover:text-red-400">
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

// Brokers View
const BrokersView = ({ brokers }) => (
    <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
        <table className="min-w-full">
            <thead className="bg-gray-700/50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Broker ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Host</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Port</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Controller</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
                {brokers.map(broker => (
                    <tr key={broker.id} className="hover:bg-gray-700/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{broker.id}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{broker.host}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{broker.port}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                broker.status === 'Online' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                                {broker.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            {broker.isController ? <CheckCircle className="h-5 w-5 text-green-400" /> : ''}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

// Consumer Groups View
const ConsumerGroupsView = ({ consumerGroups, onSearch }) => (
    <div>
        <div className="flex justify-between items-center mb-6">
            <div className="relative w-1/3">
                <input 
                    type="text"
                    placeholder="Search consumer groups..."
                    onChange={(e) => onSearch(e.target.value)}
                    className="w-full py-2 pl-4 pr-4 text-gray-300 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
        </div>
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
            <table className="min-w-full">
                <thead className="bg-gray-700/50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Group Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Members</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total Lag</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">State</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {consumerGroups.map(group => (
                        <tr key={group.name} className="hover:bg-gray-700/30 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{group.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{group.members}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{group.lag.toLocaleString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    group.state === 'Stable' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                    {group.state}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);


// Modal for Creating a Topic
const CreateTopicModal = ({ onClose, onCreate, name, setName, partitions, setPartitions, replication, setReplication }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
            <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md m-4 border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-6">Create New Topic</h2>
                <form onSubmit={onCreate}>
                    <div className="mb-4">
                        <label htmlFor="topic-name" className="block text-sm font-medium text-gray-300 mb-2">Topic Name</label>
                        <input
                            type="text"
                            id="topic-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            placeholder="e.g., user-activity-stream"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="partitions" className="block text-sm font-medium text-gray-300 mb-2">Partitions</label>
                        <input
                            type="number"
                            id="partitions"
                            value={partitions}
                            onChange={(e) => setPartitions(e.target.value)}
                            min="1"
                            className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="replication" className="block text-sm font-medium text-gray-300 mb-2">Replication Factor</label>
                        <input
                            type="number"
                            id="replication"
                            value={replication}
                            onChange={(e) => setReplication(e.target.value)}
                            min="1"
                            max="3" // Based on our 3-broker setup
                            className="w-full p-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            required
                        />
                    </div>
                    <div className="flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-600 hover:bg-gray-500 text-white font-semibold rounded-lg transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors shadow-lg">
                            Create
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
