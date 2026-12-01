import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  BookOpen, Video, FileText, Download, 
  Search, Filter, Link as LinkIcon,
  Play, File, ChevronRight
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function LearningResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const response = await api.get('/students/resources');
      setResources(response.data.data);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'video': return <Video size={18} className="text-red-500" />;
      case 'pdf': return <FileText size={18} className="text-blue-500" />;
      case 'ppt': return <FileText size={18} className="text-orange-500" />;
      case 'link': return <LinkIcon size={18} className="text-purple-500" />;
      default: return <File size={18} className="text-gray-500" />;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'video': return 'bg-red-50 border-red-200';
      case 'pdf': return 'bg-blue-50 border-blue-200';
      case 'ppt': return 'bg-orange-50 border-orange-200';
      case 'link': return 'bg-purple-50 border-purple-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || resource.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <AppLayout title="Learning Resources">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Learning Resources</h2>
          <p className="text-gray-500">Access notes, lectures, and study materials</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          >
            <option value="all">All Types</option>
            <option value="notes">Notes</option>
            <option value="video">Videos</option>
            <option value="ppt">Presentations</option>
            <option value="link">Links</option>
            <option value="pdf">PDFs</option>
          </select>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            ))
          ) : filteredResources.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-lg font-medium">No resources found</p>
              <p className="text-sm">Check back later for new materials</p>
            </div>
          ) : (
            filteredResources.map((resource) => (
              <div key={resource.id} className={`bg-white rounded-xl border ${getTypeColor(resource.type)} p-6 shadow-sm hover:shadow-md transition-shadow`}>
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                    {getTypeIcon(resource.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{resource.title}</h3>
                    <p className="text-sm text-gray-500">{resource.subject}</p>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{resource.description}</p>

                <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                  <span>Uploaded: {formatDate(resource.upload_date)}</span>
                  <span className="px-2 py-0.5 bg-white rounded-full border border-gray-200">
                    {resource.type}
                  </span>
                </div>

                <div className="flex gap-2">
                  {resource.type === 'link' ? (
                    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <LinkIcon size={16} />
                      Open Link
                    </a>
                  ) : (
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <Download size={16} />
                      Download
                    </button>
                  )}
                  {resource.type === 'video' && (
                    <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <Play size={16} className="text-gray-600" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}