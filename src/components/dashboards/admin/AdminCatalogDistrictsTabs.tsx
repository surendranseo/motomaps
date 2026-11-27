"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Upload, Plus, Trash2 } from "lucide-react";

export function AdminDistrictsTab({
  districts,
  localities,
  selectedDistrict,
  dForm,
  setSelectedDistrict,
  setDForm,
  onSaveDistrict,
  onUploadDistrictImage,
  onAddLocality,
  onToggleLocality,
  onDeleteLocality,
}: {
  districts: any[];
  localities: any[];
  selectedDistrict: any | null;
  dForm: any;
  setSelectedDistrict: (d: any) => void;
  setDForm: (f: any) => void;
  onSaveDistrict: (e: React.FormEvent) => void;
  onUploadDistrictImage: (file: File) => void;
  onAddLocality: (name: string, type: string) => Promise<boolean>;
  onToggleLocality: (id: number, currentActive: number) => void;
  onDeleteLocality: (id: number) => void;
}) {
  const [districtFilter, setDistrictFilter] = useState("");
  const [newLocalityName, setNewLocalityName] = useState("");
  const [newLocalityType, setNewLocalityType] = useState("locality");

  const filteredDistricts = districts.filter((d) => {
    const q = districtFilter.trim().toLowerCase();
    return !q || d.name.toLowerCase().includes(q) || (d.tamil_name || "").toLowerCase().includes(q) || (d.region || "").toLowerCase().includes(q);
  });

  const districtLocalities = selectedDistrict ? localities.filter((l) => l.district_id === selectedDistrict.id) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="bg-white border border-[#E4E7EC] rounded-lg p-4 space-y-2">
        <h2 className="text-sm font-bold text-[#0B2D6B]">All 38 Tamil Nadu Districts</h2>
        <input
          type="text"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          placeholder="Search district or region..."
          className="w-full px-3 py-1.5 text-xs border border-[#E4E7EC] rounded-md"
        />
        <div className="max-h-[580px] overflow-y-auto space-y-1">
          {filteredDistricts.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setSelectedDistrict(d);
                setDForm(d);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-medium cursor-pointer ${
                selectedDistrict?.id === d.id ? "bg-[#0B2D6B] text-white" : "hover:bg-[#F5F7FA] text-[#172033]"
              }`}
            >
              <span>{d.name}</span>
              <span className={selectedDistrict?.id === d.id ? "text-orange-300" : "text-[#667085]"}>{d.tamil_name}</span>
            </button>
          ))}
        </div>
      </div>

      {selectedDistrict && (
        <div className="lg:col-span-2 bg-white border border-[#E4E7EC] rounded-lg p-6 space-y-6">
          <form onSubmit={onSaveDistrict} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0B2D6B] font-heading">
                Edit District &amp; Landmark: {dForm.name}
              </h2>
              <Link href={`/districts/${selectedDistrict.slug}/`} className="text-xs font-semibold text-[#00A3FF]">
                View Page →
              </Link>
            </div>

            {dForm.file_path && (
              <div className="aspect-video w-full max-w-md rounded-lg overflow-hidden border border-[#E4E7EC]">
                <img src={dForm.file_path} alt={dForm.alt_text || dForm.name} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">English Name</label>
                <input type="text" value={dForm.name || ""} onChange={(e) => setDForm({ ...dForm, name: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tamil Name</label>
                <input type="text" value={dForm.tamil_name || ""} onChange={(e) => setDForm({ ...dForm, tamil_name: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Region</label>
                <input type="text" value={dForm.region || ""} onChange={(e) => setDForm({ ...dForm, region: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">District Description</label>
              <textarea rows={2} value={dForm.description || ""} onChange={(e) => setDForm({ ...dForm, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E4E7EC]">
              <div>
                <label className="block text-xs font-semibold mb-1">Landmark Name</label>
                <input type="text" value={dForm.landmark_name || ""} onChange={(e) => setDForm({ ...dForm, landmark_name: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Upload Replacement 16:9 Image</label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-md border bg-[#F5F7FA] text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4 text-[#FF6B00]" />
                  Upload WebP/JPG/PNG
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onUploadDistrictImage(e.target.files[0])} className="hidden" />
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Source URL</label>
                <input type="text" value={dForm.source_url || ""} onChange={(e) => setDForm({ ...dForm, source_url: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">License Information</label>
                <input type="text" value={dForm.license_info || ""} onChange={(e) => setDForm({ ...dForm, license_info: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Photographer Credit</label>
                <input type="text" value={dForm.photographer_credit || ""} onChange={(e) => setDForm({ ...dForm, photographer_credit: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SEO Alt Text</label>
                <input type="text" value={dForm.alt_text || ""} onChange={(e) => setDForm({ ...dForm, alt_text: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Image Caption</label>
              <input type="text" value={dForm.caption || ""} onChange={(e) => setDForm({ ...dForm, caption: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-md" />
            </div>

            <button type="submit" className="px-5 py-2.5 rounded-md bg-[#0B2D6B] hover:bg-[#071E4A] text-white text-sm font-semibold cursor-pointer">
              Save District &amp; Landmark Data
            </button>
          </form>

          <div className="pt-4 border-t border-[#E4E7EC] space-y-3">
            <h3 className="text-sm font-bold text-[#0B2D6B]">
              Localities &amp; Towns in {selectedDistrict.name} ({districtLocalities.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newLocalityName}
                onChange={(e) => setNewLocalityName(e.target.value)}
                placeholder="Locality or town name"
                className="px-3 py-1.5 text-xs border rounded-md"
              />
              <select value={newLocalityType} onChange={(e) => setNewLocalityType(e.target.value)} className="px-3 py-1.5 text-xs border rounded-md bg-white">
                <option value="locality">Locality</option>
                <option value="town">Town</option>
                <option value="city">City</option>
              </select>
              <button
                type="button"
                onClick={async () => {
                  if (await onAddLocality(newLocalityName, newLocalityType)) setNewLocalityName("");
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Locality
              </button>
            </div>

            {districtLocalities.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto text-xs">
                {districtLocalities.map((loc) => (
                  <div key={loc.id} className="flex items-center justify-between p-2 rounded bg-[#F5F7FA] border border-[#E4E7EC]">
                    <div>
                      <span className="font-semibold text-[#0B2D6B]">{loc.name}</span>{" "}
                      <span className="text-[11px] text-[#667085]">({loc.locality_type})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleLocality(loc.id, loc.is_active ?? 1)}
                        className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${(loc.is_active ?? 1) ? "bg-emerald-600 text-white" : "bg-white border text-[#667085]"}`}
                      >
                        {(loc.is_active ?? 1) ? "Active" : "Hidden"}
                      </button>
                      <button type="button" onClick={() => onDeleteLocality(loc.id)} className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer" aria-label="Delete locality">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminCategoriesTab({
  categories,
  bizCategories,
  brands,
  models,
  onAddCategory,
  onToggleCategory,
  onDeleteCategory,
  onAddBrand,
  onToggleBrandPopular,
  onDeleteBrand,
  onAddModel,
  onToggleModel,
  onDeleteModel,
}: {
  categories: any[];
  bizCategories: any[];
  brands: any[];
  models: any[];
  onAddCategory: (payload: { kind: "vehicle" | "business"; name: string; categoryGroup: string; description: string }) => Promise<boolean>;
  onToggleCategory: (kind: "vehicle" | "business", id: number, currentActive: number) => void;
  onDeleteCategory: (kind: "vehicle" | "business", id: number) => void;
  onAddBrand: (name: string, segment: string) => Promise<boolean>;
  onToggleBrandPopular: (id: number, currentPopular: number) => void;
  onDeleteBrand: (id: number) => void;
  onAddModel: (brandId: number, categorySlug: string, name: string) => Promise<boolean>;
  onToggleModel: (id: number, currentActive: number) => void;
  onDeleteModel: (id: number) => void;
}) {
  const [newCatKind, setNewCatKind] = useState<"vehicle" | "business">("vehicle");
  const [newCatName, setNewCatName] = useState("");
  const [newCatGroup, setNewCatGroup] = useState("Specialty");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandSegment, setNewBrandSegment] = useState("Car");
  const [newModelBrandId, setNewModelBrandId] = useState(String(brands[0]?.id || ""));
  const [newModelCategorySlug, setNewModelCategorySlug] = useState(String(categories[0]?.slug || "cars"));
  const [newModelName, setNewModelName] = useState("");
  const [modelSearch, setModelSearch] = useState("");

  const brandNameById = Object.fromEntries(brands.map((b) => [b.id, b.name]));
  const filteredModels = models.filter((m) => {
    const q = modelSearch.trim().toLowerCase();
    const bName = (brandNameById[m.brand_id] || "").toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || bName.includes(q) || (m.category_slug || "").toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await onAddCategory({ kind: newCatKind, name: newCatName, categoryGroup: newCatGroup, description: newCatDesc })) {
              setNewCatName("");
              setNewCatDesc("");
            }
          }}
          className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3"
        >
          <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Add Category</h2>
          <select value={newCatKind} onChange={(e) => setNewCatKind(e.target.value as "vehicle" | "business")} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
            <option value="vehicle">Vehicle Category</option>
            <option value="business">Business Service Category</option>
          </select>
          <input type="text" required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Category name" className="w-full px-3 py-2 text-sm border rounded-md" />
          {newCatKind === "vehicle" && (
            <input type="text" value={newCatGroup} onChange={(e) => setNewCatGroup(e.target.value)} placeholder="Group (e.g. Two-Wheelers)" className="w-full px-3 py-2 text-sm border rounded-md" />
          )}
          <input type="text" value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} placeholder="Short description" className="w-full px-3 py-2 text-sm border rounded-md" />
          <button type="submit" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer">Add Category</button>
        </form>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await onAddBrand(newBrandName, newBrandSegment)) setNewBrandName("");
          }}
          className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3"
        >
          <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Add Manufacturer / Brand</h2>
          <input type="text" required value={newBrandName} onChange={(e) => setNewBrandName(e.target.value)} placeholder="Brand name" className="w-full px-3 py-2 text-sm border rounded-md" />
          <select value={newBrandSegment} onChange={(e) => setNewBrandSegment(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
            <option value="Car">Car</option>
            <option value="Two-Wheeler">Two-Wheeler</option>
            <option value="Commercial">Commercial</option>
            <option value="Tractor">Tractor</option>
            <option value="Construction">Construction</option>
          </select>
          <button type="submit" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-xs font-semibold cursor-pointer">Add Brand</button>
        </form>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (await onAddModel(Number(newModelBrandId), newModelCategorySlug, newModelName)) setNewModelName("");
          }}
          className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3"
        >
          <h2 className="text-base font-bold text-[#0B2D6B] font-heading">Add Vehicle Model</h2>
          <select value={newModelBrandId} onChange={(e) => setNewModelBrandId(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={newModelCategorySlug} onChange={(e) => setNewModelCategorySlug(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-md bg-white">
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <input type="text" required value={newModelName} onChange={(e) => setNewModelName(e.target.value)} placeholder="Model name" className="w-full px-3 py-2 text-sm border rounded-md" />
          <button type="submit" className="px-4 py-2 rounded-md bg-[#FF6B00] text-white text-xs font-semibold cursor-pointer">Add Model</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0B2D6B]">Vehicle Categories ({categories.length})</h3>
          <div className="space-y-1.5 text-xs max-h-80 overflow-y-auto">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-2 rounded bg-[#F5F7FA] border">
                <span><strong>{c.name}</strong> ({c.category_group})</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => onToggleCategory("vehicle", c.id, c.is_active ?? 1)} className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${(c.is_active ?? 1) ? "bg-emerald-600 text-white" : "bg-white border"}`}>
                    {(c.is_active ?? 1) ? "Active" : "Hidden"}
                  </button>
                  <button type="button" onClick={() => onDeleteCategory("vehicle", c.id)} className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer" aria-label="Delete vehicle category">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0B2D6B]">Business Service Categories ({bizCategories.length})</h3>
          <div className="space-y-1.5 text-xs max-h-80 overflow-y-auto">
            {bizCategories.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-2 rounded bg-[#F5F7FA] border">
                <span><strong>{c.name}</strong></span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => onToggleCategory("business", c.id, c.is_active ?? 1)} className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${(c.is_active ?? 1) ? "bg-emerald-600 text-white" : "bg-white border"}`}>
                    {(c.is_active ?? 1) ? "Active" : "Hidden"}
                  </button>
                  <button type="button" onClick={() => onDeleteCategory("business", c.id)} className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer" aria-label="Delete business category">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0B2D6B]">Managed Brands ({brands.length})</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {brands.map((b) => (
            <div key={b.id} className="p-2.5 rounded border border-[#E4E7EC] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-[#0B2D6B] truncate">{b.name}</p>
                <p className="text-[11px] text-[#667085]">{b.segment}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleBrandPopular(b.id, b.isPopular)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${b.isPopular ? "bg-[#FF6B00] text-white" : "border"}`}
                >
                  {b.isPopular ? "Popular" : "Std"}
                </button>
                <button type="button" onClick={() => onDeleteBrand(b.id)} className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer" aria-label="Delete brand">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#0B2D6B]">Vehicle Models Catalog ({models.length})</h3>
          <input
            type="text"
            value={modelSearch}
            onChange={(e) => setModelSearch(e.target.value)}
            placeholder="Filter models by brand or name..."
            className="px-3 py-1.5 text-xs border rounded-md"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs max-h-72 overflow-y-auto">
          {filteredModels.map((m) => (
            <div key={m.id} className="p-2.5 rounded bg-[#F5F7FA] border border-[#E4E7EC] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-[#0B2D6B] truncate">{m.name}</p>
                <p className="text-[11px] text-[#667085]">{brandNameById[m.brand_id] || "Brand"} · {m.category_slug}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleModel(m.id, m.is_active ?? 1)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${(m.is_active ?? 1) ? "bg-emerald-600 text-white" : "bg-white border"}`}
                >
                  {(m.is_active ?? 1) ? "Active" : "Hidden"}
                </button>
                <button type="button" onClick={() => onDeleteModel(m.id)} className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer" aria-label="Delete model">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
