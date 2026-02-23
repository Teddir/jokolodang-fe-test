import React, { useMemo } from 'react';
import { useLoaderData, useSearchParams } from 'react-router-dom';

// === TYPES ===
interface Province {
  id: number;
  name: string;
}

interface Regency {
  id: number;
  name: string;
  province_id: number;
}

interface District {
  id: number;
  name: string;
  regency_id: number;
}

interface LoaderData {
  provinces: Province[];
  regencies: Regency[];
  districts: District[];
}

// === LOADER ===
// This function fetches the data required for the page from the public directory.
export async function loader(): Promise<LoaderData> {
  try {
    const response = await fetch('/data/indonesia_regions.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Could not fetch region data:", error);
    // Return empty arrays as fallback to prevent app crash
    return { provinces: [], regencies: [], districts: [] };
  }
}

// === COMPONENT ===
/**
 * FilterPage Component
 * 
 * Manages region filtering (Province -> Regency -> District) with state persistence
 * in the URL using React Router's search parameters.
 */
export default function FilterPage() {
  const { provinces, regencies, districts } = useLoaderData() as LoaderData;
  const [searchParams, setSearchParams] = useSearchParams();

  // Get current filter values from URL
  const provinceId = searchParams.get('province');
  const regencyId = searchParams.get('regency');
  const districtId = searchParams.get('district');

  // Find exact objects based on search parameters for display purposes
  const selectedProvince = useMemo(() =>
    provinces.find(p => p.id.toString() === provinceId), [provinces, provinceId]);

  const selectedRegency = useMemo(() =>
    regencies.find(r => r.id.toString() === regencyId), [regencies, regencyId]);

  const selectedDistrict = useMemo(() =>
    districts.find(d => d.id.toString() === districtId), [districts, districtId]);

  // Hierarchical filtering logic for the dropdown options
  const availableRegencies = useMemo(() =>
    regencies.filter(r => r.province_id.toString() === provinceId), [regencies, provinceId]);

  const availableDistricts = useMemo(() =>
    districts.filter(d => d.regency_id.toString() === regencyId), [districts, regencyId]);

  // Handlers
  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val) {
      // Set province and clear children
      setSearchParams({ province: val });
    } else {
      setSearchParams({});
    }
  };

  const handleRegencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val && provinceId) {
      // Set regency and clear district
      setSearchParams({ province: provinceId, regency: val });
    } else if (provinceId) {
      setSearchParams({ province: provinceId });
    }
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val && provinceId && regencyId) {
      setSearchParams({ province: provinceId, regency: regencyId, district: val });
    } else if (provinceId && regencyId) {
      setSearchParams({ province: provinceId, regency: regencyId });
    }
  };

  const handleReset = () => {
    setSearchParams({});
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-[#334155] font-sans overflow-hidden">
      {/* Sidebar Section */}
      <aside className="w-80 bg-white border-r border-[#E2E8F0] p-8 flex flex-col gap-10 shadow-sm relative z-10 transition-all">
        {/* App Logo/Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Frontend Assessment</h1>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col gap-6">
          <p className="text-[11px] font-bold text-[#94A3B8] tracking-widest uppercase mb-2">Filter Wilayah</p>

          {/* Province Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase ml-1">Provinsi</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </span>
              <select
                name="province"
                value={provinceId || ''}
                onChange={handleProvinceChange}
                className="w-full bg-white border border-[#E2E8F0] rounded-2xl py-3.5 pl-11 pr-10 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer hover:border-blue-300 shadow-sm"
              >
                <option value="">Pilih Provinsi</option>
                {provinces.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Regency Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase ml-1">Kota / Kabupaten</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-7h.01M9 16h.01" />
                </svg>
              </span>
              <select
                name="regency"
                disabled={!provinceId}
                value={regencyId || ''}
                onChange={handleRegencyChange}
                className={`w-full bg-white border border-[#E2E8F0] rounded-2xl py-3.5 pl-11 pr-10 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer hover:border-blue-300 shadow-sm ${!provinceId ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
              >
                <option value="">Pilih Kota/Kabupaten</option>
                {availableRegencies.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* District Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase ml-1">Kecamatan</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </span>
              <select
                name="district"
                disabled={!regencyId}
                value={districtId || ''}
                onChange={handleDistrictChange}
                className={`w-full bg-white border border-[#E2E8F0] rounded-2xl py-3.5 pl-11 pr-10 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer hover:border-blue-300 shadow-sm ${!regencyId ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
              >
                <option value="">Pilih Kecamatan</option>
                {availableDistricts.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <button
          onClick={handleReset}
          className="mt-auto group bg-white border-2 border-blue-600 text-blue-600 rounded-2xl py-4 font-bold text-sm hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-2 active:scale-95 shadow-md shadow-blue-500/5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:rotate-[360deg] transition-transform duration-700 ease-in-out" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          RESET SEMUA FILTER
        </button>
      </aside>

      {/* Main Perspective Section */}
      <div className="flex-1 flex flex-col relative">
        {/* Breadcrumb Navigation - Header Style */}
        <header className="bg-white/80 backdrop-blur-md px-10 py-6 border-b border-[#E2E8F0] sticky top-0 z-20">
          <nav className="breadcrumb text-[11px] font-bold tracking-widest text-[#94A3B8] inline-flex items-center gap-3 uppercase">
            <span className="text-gray-400 hover:text-blue-500 transition-colors cursor-pointer">Indonesia</span>
            <span className="text-gray-300">/</span>
            <span className={`transition-all duration-300 ${selectedProvince ? 'text-blue-600' : ''}`}>
              {selectedProvince?.name || 'Provinsi'}
            </span>
            {selectedRegency && (
              <>
                <span className="text-gray-300">/</span>
                <span className="text-blue-600 transition-all duration-300">{selectedRegency.name}</span>
              </>
            )}
            {selectedDistrict && (
              <>
                <span className="text-gray-300">/</span>
                <span className="text-blue-700 transition-all duration-300">{selectedDistrict.name}</span>
              </>
            )}
          </nav>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 flex flex-col items-center justify-center p-10 overflow-y-auto">
          {/* Subtle Background Pattern */}
          <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none select-none">
            <svg width="100%" height="100%">
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <div className="max-w-4xl w-full flex flex-col items-center gap-14 text-center z-10 animate-fade-in-up">
            {/* Stage 1: Province */}
            <div className="flex flex-col gap-4 group">
              <span className="text-[10px] font-black text-blue-500/40 tracking-[0.3em] uppercase transition-all group-hover:tracking-[0.4em]">Wilayah Provinsi</span>
              <h2 className={`text-7xl font-black tracking-tighter transition-all duration-700 ease-out ${selectedProvince ? 'text-[#0F172A] scale-100 opacity-100 blur-0' : 'text-slate-200 scale-90 opacity-20 blur-sm'}`}>
                {selectedProvince?.name || 'Provinsi Belum Dipilih'}
              </h2>
            </div>

            {/* Vertical Connector */}
            <div className={`transition-all duration-1000 transform ${selectedProvince ? 'opacity-100 translate-y-0 scale-y-100' : 'opacity-0 -translate-y-8 scale-y-0'}`}>
              <div className="w-px h-12 bg-gradient-to-b from-blue-500/50 to-transparent mx-auto relative">
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full pt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Stage 2: Regency */}
            <div className={`flex flex-col gap-4 transition-all duration-700 delay-150 ${selectedProvince ? 'opacity-100' : 'opacity-10 pointer-events-none'}`}>
              <span className="text-[10px] font-black text-blue-500/40 tracking-[0.3em] uppercase translate-y-2">Kota / Kabupaten</span>
              <h3 className={`text-6xl font-black tracking-tighter transition-all duration-700 ease-out ${selectedRegency ? 'text-[#0F172A] scale-100 opacity-100 blur-0' : 'text-slate-200 scale-90 opacity-40'}`}>
                {selectedRegency?.name || (selectedProvince ? 'Pilih Kota/Kabupaten' : '---')}
              </h3>
            </div>

            {/* Vertical Connector */}
            <div className={`transition-all duration-1000 delay-300 transform ${selectedRegency ? 'opacity-100 translate-y-0 scale-y-100' : 'opacity-0 -translate-y-8 scale-y-0'}`}>
              <div className="w-px h-12 bg-gradient-to-b from-blue-500/50 to-transparent mx-auto relative">
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full pt-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Stage 3: District */}
            <div className={`flex flex-col gap-4 transition-all duration-700 delay-300 ${selectedRegency ? 'opacity-100' : 'opacity-10 pointer-events-none'}`}>
              <span className="text-[10px] font-black text-blue-500/40 tracking-[0.3em] uppercase translate-y-4">Kecamatan Seleksi</span>
              <h4 className={`text-5xl font-black tracking-tighter transition-all duration-700 ease-out ${selectedDistrict ? 'text-[#0F172A] scale-100 opacity-100 blur-0' : 'text-slate-200 scale-90 opacity-40'}`}>
                {selectedDistrict?.name || (selectedRegency ? 'Pilih Kecamatan' : '---')}
              </h4>
            </div>
          </div>
        </main>
      </div>

      {/* Dynamic Scoped Animations */}
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(30px); filter: blur(10px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
