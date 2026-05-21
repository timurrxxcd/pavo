import React, { useEffect, useMemo, useState } from "react";

const APP_NAME = "PAVO";
const APP_LONG_NAME = "Pestrosvet Adaptive Vegetation Observatory";
const APP_TAGLINE = "variegated outcrops · edaphic adaptation · conservation genomics";

const STORAGE_KEY = "pavo-variegated-outcrops-records-v1";
const USERS_KEY = "pavo-variegated-outcrops-users-v1";
const SESSION_KEY = "pavo-variegated-outcrops-session-v1";

// CHANGE THIS before public deployment. The first email is treated as administrator in this prototype.
const ADMIN_EMAILS = ["asatulloyevtemurr@gmail.com", "jambuair@proton.me"];
const NCBI_EMAIL = "replace-with-your-email@example.org";
const NCBI_TOOL = "PAVO_VariegatedOutcropPlantDatabase";

const statusOptions = ["Unknown", "Absent", "Present", "In progress", "Planned"];
const recordStatusOptions = ["draft", "pending", "approved", "rejected"];

const outcropTypes = [
  "Gypsum variegated outcrop",
  "Colored clay / pestrosvet",
  "Marl badland",
  "Saline clay outcrop",
  "Calcareous badland",
  "Sandstone / conglomerate outcrop",
  "Serpentine / ultramafic outcrop",
  "Volcanic outcrop",
  "Dolomite / limestone outcrop",
  "Other"
];

const lifeForms = [
  "Annual herb",
  "Perennial herb",
  "Ephemeral",
  "Geophyte",
  "Dwarf shrub",
  "Shrub",
  "Tree",
  "Grass / graminoid",
  "Other"
];

const blankRecord = {
  id: "",
  createdAt: "",
  updatedAt: "",
  ownerId: "",
  ownerName: "",
  enteredBy: "",
  status: "draft",
  adminNotes: "",
  publicLocality: true,
  taxon: {
    speciesName: "",
    authorship: "",
    acceptedName: "",
    family: "",
    genus: "",
    subgenus: "",
    section: "",
    taxonomicStatus: "",
    endemicStatus: "",
    conservationStatus: "",
    powoLink: "",
    ipniLink: "",
    gbifLink: ""
  },
  collection: {
    country: "",
    province: "",
    district: "",
    locality: "",
    outcropRegion: "",
    outcropType: "",
    geologicalFormation: "",
    latitude: "",
    longitude: "",
    elevationM: "",
    collector: "",
    collectionNumber: "",
    collectionDate: "",
    herbarium: "",
    voucherBarcode: "",
    coordinateUncertaintyM: ""
  },
  habitat: {
    habitatDescription: "",
    vegetationType: "",
    associatedSpecies: "",
    lifeForm: "",
    phenology: "",
    abundance: "",
    slopeDeg: "",
    aspect: "",
    disturbance: "",
    threats: ""
  },
  soil: {
    soilType: "",
    parentMaterial: "",
    outcropColor: "",
    texture: "",
    pH: "",
    electricalConductivity: "",
    gypsumPercent: "",
    carbonatePercent: "",
    salinity: "",
    organicMatter: "",
    totalNitrogen: "",
    availablePhosphorus: "",
    potassium: "",
    heavyMetals: "",
    notes: ""
  },
  genomics: {
    wholeGenome: "Unknown",
    plastome: "Unknown",
    transcriptome: "Unknown",
    its: "Unknown",
    markers: "Unknown",
    ncbiTaxId: "",
    assemblyAccessions: "",
    nucleotideAccessions: "",
    markerNotes: "",
    lastNcbiSearch: "",
    externalLinks: ""
  },
  interpretation: {
    adaptationTraits: "",
    biogeographyNotes: "",
    evolutionNotes: "",
    taxonomicNotes: "",
    references: ""
  },
  photos: []
};

const demoRecords = [
  {
    ...blankRecord,
    id: "demo-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId: "demo-admin",
    ownerName: "PAVO admin",
    enteredBy: "admin@pavo.uz",
    status: "approved",
    taxon: {
      ...blankRecord.taxon,
      speciesName: "Onobrychis tavernierifolia",
      authorship: "Stocks ex Boiss.",
      acceptedName: "Onobrychis tavernierifolia Stocks ex Boiss.",
      family: "Fabaceae",
      genus: "Onobrychis",
      conservationStatus: "Rare / Red Data Book candidate",
      endemicStatus: "Southwestern Kyzylkum element"
    },
    collection: {
      ...blankRecord.collection,
      country: "Uzbekistan",
      province: "Bukhara / Navoi",
      locality: "Kuldzhuktau relic mountains",
      outcropRegion: "Southwestern Kyzylkum",
      outcropType: "Gypsum variegated outcrop",
      herbarium: "TASH"
    },
    habitat: {
      ...blankRecord.habitat,
      habitatDescription: "Stony and gypseous slopes of relic desert mountains.",
      lifeForm: "Annual / ephemeral",
      threats: "Overgrazing and habitat degradation"
    },
    soil: {
      ...blankRecord.soil,
      soilType: "Gypsiferous skeletal soil",
      parentMaterial: "Gypsum-bearing variegated strata",
      outcropColor: "gray, reddish and pale variegated beds"
    },
    interpretation: {
      ...blankRecord.interpretation,
      taxonomicNotes: "Demo record. Replace with verified voucher and literature data."
    }
  }
];

const fieldGroups = {
  Taxonomy: [
    ["taxon.speciesName", "Species name *", "text", "Onobrychis chorassanica"],
    ["taxon.authorship", "Authorship", "text", "Bunge"],
    ["taxon.acceptedName", "Accepted name", "text", ""],
    ["taxon.family", "Family", "text", "Fabaceae"],
    ["taxon.genus", "Genus", "text", "Onobrychis"],
    ["taxon.subgenus", "Subgenus", "text", ""],
    ["taxon.section", "Section", "text", ""],
    ["taxon.taxonomicStatus", "Taxonomic status", "text", "Accepted / synonym / unresolved"],
    ["taxon.endemicStatus", "Endemism / floristic element", "text", ""],
    ["taxon.conservationStatus", "Conservation status", "text", ""],
    ["taxon.powoLink", "POWO link", "text", ""],
    ["taxon.ipniLink", "IPNI link", "text", ""],
    ["taxon.gbifLink", "GBIF link", "text", ""]
  ],
  Collection: [
    ["collection.country", "Country", "text", "Uzbekistan"],
    ["collection.province", "Province / region", "text", ""],
    ["collection.district", "District", "text", ""],
    ["collection.locality", "Locality", "text", ""],
    ["collection.outcropRegion", "Variegated outcrop region *", "text", "Kuldzhuktau, Kopetdag-Khorasan, Tien Shan..."],
    ["collection.outcropType", "Outcrop type", "select", "", outcropTypes],
    ["collection.geologicalFormation", "Geological formation / age", "text", ""],
    ["collection.latitude", "Latitude", "text", "decimal degrees"],
    ["collection.longitude", "Longitude", "text", "decimal degrees"],
    ["collection.elevationM", "Elevation (m)", "text", ""],
    ["collection.collector", "Collector(s)", "text", ""],
    ["collection.collectionNumber", "Collection number", "text", ""],
    ["collection.collectionDate", "Collection date", "date", ""],
    ["collection.herbarium", "Herbarium", "text", "TASH, KUN, FRU..."],
    ["collection.voucherBarcode", "Voucher barcode", "text", ""],
    ["collection.coordinateUncertaintyM", "Coordinate uncertainty (m)", "text", ""]
  ],
  "Soil & habitat": [
    ["habitat.habitatDescription", "Habitat description", "textarea", ""],
    ["habitat.vegetationType", "Vegetation type / plant community", "textarea", ""],
    ["habitat.associatedSpecies", "Associated species", "textarea", ""],
    ["habitat.lifeForm", "Life form", "select", "", lifeForms],
    ["habitat.phenology", "Phenology", "text", "flowering, fruiting..."],
    ["habitat.abundance", "Abundance", "text", ""],
    ["habitat.slopeDeg", "Slope (degrees)", "text", ""],
    ["habitat.aspect", "Aspect", "text", ""],
    ["habitat.disturbance", "Disturbance", "textarea", ""],
    ["habitat.threats", "Threats", "textarea", ""],
    ["soil.soilType", "Soil type", "text", ""],
    ["soil.parentMaterial", "Parent material", "text", ""],
    ["soil.outcropColor", "Outcrop color", "text", ""],
    ["soil.texture", "Texture", "text", ""],
    ["soil.pH", "pH", "text", ""],
    ["soil.electricalConductivity", "Electrical conductivity", "text", ""],
    ["soil.gypsumPercent", "Gypsum (%)", "text", ""],
    ["soil.carbonatePercent", "Carbonate (%)", "text", ""],
    ["soil.salinity", "Salinity", "text", ""],
    ["soil.organicMatter", "Organic matter", "text", ""],
    ["soil.totalNitrogen", "Total nitrogen", "text", ""],
    ["soil.availablePhosphorus", "Available phosphorus", "text", ""],
    ["soil.potassium", "Potassium", "text", ""],
    ["soil.heavyMetals", "Heavy metals / ICP-MS / XRF data", "textarea", ""],
    ["soil.notes", "Soil notes", "textarea", ""]
  ],
  Interpretation: [
    ["interpretation.adaptationTraits", "Adaptation traits", "textarea", ""],
    ["interpretation.biogeographyNotes", "Biogeography notes", "textarea", ""],
    ["interpretation.evolutionNotes", "Evolutionary notes", "textarea", ""],
    ["interpretation.taxonomicNotes", "Taxonomic notes", "textarea", ""],
    ["interpretation.references", "References / evidence", "textarea", "Citation, DOI, page, voucher, database link..."]
  ]
};

function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
function now() { return new Date().toISOString(); }
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function normalizeEmail(email) { return String(email || "").trim().toLowerCase(); }
function isAdminEmail(email) { return ADMIN_EMAILS.map(normalizeEmail).includes(normalizeEmail(email)); }
function passwordEncode(password) { return btoa(unescape(encodeURIComponent(password))); }
function makeUser({ name, email, password, institution = "", country = "", orcid = "", specialty = "" }) {
  const cleanEmail = normalizeEmail(email);
  return {
    id: uid("user"),
    name: name?.trim() || cleanEmail.split("@")[0],
    email: cleanEmail,
    institution,
    country,
    orcid,
    specialty,
    role: isAdminEmail(cleanEmail) ? "admin" : "contributor",
    passwordHash: passwordEncode(password),
    createdAt: now(),
    updatedAt: now()
  };
}
function getByPath(obj, path) { return path.split(".").reduce((acc, key) => acc?.[key], obj); }
function setNestedValue(obj, path, value) {
  const next = clone(obj);
  const parts = path.split(".");
  let cursor = next;
  for (let i = 0; i < parts.length - 1; i += 1) cursor = cursor[parts[i]];
  cursor[parts[parts.length - 1]] = value;
  next.updatedAt = now();
  return next;
}
function escapeCsv(value) {
  const text = String(value ?? "");
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
function accessionsFromText(text) {
  const matches = String(text || "").match(/\b(?:[A-Z]{1,4}_?\d{5,}\.?\d*|GCA_\d+\.\d+|GCF_\d+\.\d+)\b/g);
  return Array.from(new Set(matches || []));
}
function downloadFile(filename, content, type = "text/plain;charset=utf-8") {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function databaseLinks(speciesName) {
  const name = speciesName.trim() || "plants";
  const q = encodeURIComponent(`"${name}"[Organism]`);
  const t = encodeURIComponent(name);
  return {
    ncbiNucleotide: `https://www.ncbi.nlm.nih.gov/nuccore/?term=${q}`,
    ncbiAssembly: `https://www.ncbi.nlm.nih.gov/assembly/?term=${q}`,
    ncbiDatasets: `https://www.ncbi.nlm.nih.gov/datasets/genome/?taxon=${t}`,
    ncbiSra: `https://www.ncbi.nlm.nih.gov/sra/?term=${q}`,
    ncbiTaxonomy: `https://www.ncbi.nlm.nih.gov/taxonomy/?term=${t}`,
    ena: `https://www.ebi.ac.uk/ena/browser/text-search?query=${t}`,
    gbif: `https://www.gbif.org/species/search?q=${t}`,
    powo: `https://powo.science.kew.org/results?q=${t}`,
    ipni: `https://www.ipni.org/?q=${t}`
  };
}
async function imageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
function makeEmptyRecord(user) {
  const r = clone(blankRecord);
  r.id = uid("rec");
  r.createdAt = now();
  r.updatedAt = now();
  r.ownerId = user?.id || "";
  r.ownerName = user?.name || "";
  r.enteredBy = user?.email || "";
  r.status = user?.role === "admin" ? "approved" : "draft";
  return r;
}
function flattenRecord(r) {
  return {
    id: r.id,
    status: r.status,
    ownerName: r.ownerName,
    enteredBy: r.enteredBy,
    speciesName: r.taxon.speciesName,
    authorship: r.taxon.authorship,
    acceptedName: r.taxon.acceptedName,
    family: r.taxon.family,
    genus: r.taxon.genus,
    taxonomicStatus: r.taxon.taxonomicStatus,
    conservationStatus: r.taxon.conservationStatus,
    country: r.collection.country,
    province: r.collection.province,
    district: r.collection.district,
    locality: r.publicLocality ? r.collection.locality : "masked",
    outcropRegion: r.collection.outcropRegion,
    outcropType: r.collection.outcropType,
    geologicalFormation: r.collection.geologicalFormation,
    latitude: r.publicLocality ? r.collection.latitude : "masked",
    longitude: r.publicLocality ? r.collection.longitude : "masked",
    elevationM: r.collection.elevationM,
    collector: r.collection.collector,
    collectionNumber: r.collection.collectionNumber,
    collectionDate: r.collection.collectionDate,
    herbarium: r.collection.herbarium,
    voucherBarcode: r.collection.voucherBarcode,
    habitatDescription: r.habitat.habitatDescription,
    vegetationType: r.habitat.vegetationType,
    associatedSpecies: r.habitat.associatedSpecies,
    lifeForm: r.habitat.lifeForm,
    phenology: r.habitat.phenology,
    soilType: r.soil.soilType,
    parentMaterial: r.soil.parentMaterial,
    outcropColor: r.soil.outcropColor,
    pH: r.soil.pH,
    electricalConductivity: r.soil.electricalConductivity,
    gypsumPercent: r.soil.gypsumPercent,
    carbonatePercent: r.soil.carbonatePercent,
    salinity: r.soil.salinity,
    wholeGenome: r.genomics.wholeGenome,
    plastome: r.genomics.plastome,
    transcriptome: r.genomics.transcriptome,
    its: r.genomics.its,
    markers: r.genomics.markers,
    ncbiTaxId: r.genomics.ncbiTaxId,
    assemblyAccessions: r.genomics.assemblyAccessions,
    nucleotideAccessions: r.genomics.nucleotideAccessions,
    adaptationTraits: r.interpretation.adaptationTraits,
    biogeographyNotes: r.interpretation.biogeographyNotes,
    references: r.interpretation.references,
    updatedAt: r.updatedAt
  };
}
function toCsv(records) {
  const rows = records.map(flattenRecord);
  const headers = Object.keys(rows[0] || flattenRecord(blankRecord));
  return [headers.join(","), ...rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(","))].join("\n");
}

export default function App() {
  const [users, setUsers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; }
  });
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
  });
  const [records, setRecords] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return Array.isArray(saved) && saved.length ? saved : demoRecords;
    } catch { return demoRecords; }
  });

  const [form, setForm] = useState(() => makeEmptyRecord(user));
  const [editingId, setEditingId] = useState("");
  const [tab, setTab] = useState("Taxonomy");
  const [query, setQuery] = useState("");
  const [outcropFilter, setOutcropFilter] = useState("All");
  const [genomeFilter, setGenomeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [authMode, setAuthMode] = useState("login");
  const [auth, setAuth] = useState({ name: "", email: "", password: "", institution: "", country: "", orcid: "", specialty: "" });
  const [profileDraft, setProfileDraft] = useState(user || null);
  const [profileMessage, setProfileMessage] = useState("");
  const [ncbi, setNcbi] = useState({ loading: false, message: "", nucleotide: [], assemblies: [] });

  const isAdmin = user?.role === "admin";

  useEffect(() => { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); }, [records]);
  useEffect(() => {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      setProfileDraft(user);
    } else {
      localStorage.removeItem(SESSION_KEY);
      setProfileDraft(null);
    }
  }, [user]);

  const stats = useMemo(() => {
    const visible = isAdmin ? records : records.filter((r) => r.status === "approved" || r.ownerId === user?.id);
    return {
      records: visible.length,
      approved: records.filter((r) => r.status === "approved").length,
      pending: records.filter((r) => r.status === "pending").length,
      species: new Set(visible.map((r) => r.taxon.speciesName).filter(Boolean)).size,
      countries: new Set(visible.map((r) => r.collection.country).filter(Boolean)).size,
      genomic: visible.filter((r) => ["wholeGenome", "plastome", "transcriptome", "its", "markers"].some((k) => r.genomics[k] === "Present")).length
    };
  }, [records, isAdmin, user?.id]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      const canSee = isAdmin || r.status === "approved" || r.ownerId === user?.id;
      if (!canSee) return false;
      const searchable = JSON.stringify(flattenRecord(r)).toLowerCase();
      const okQuery = !q || searchable.includes(q);
      const okOutcrop = outcropFilter === "All" || r.collection.outcropType === outcropFilter;
      const okStatus = statusFilter === "All" || r.status === statusFilter;
      const okGenome = genomeFilter === "All" || ["wholeGenome", "plastome", "transcriptome", "its", "markers"].some((k) => r.genomics[k] === genomeFilter);
      return okQuery && okOutcrop && okGenome && okStatus;
    });
  }, [records, query, outcropFilter, genomeFilter, statusFilter, isAdmin, user?.id]);

  const links = databaseLinks(form.taxon.speciesName);

  function update(path, value) { setForm((prev) => setNestedValue(prev, path, value)); }
  function canEdit(record) { return Boolean(user && (isAdmin || record.ownerId === user.id)); }
  function canDelete(record) { return Boolean(user && (isAdmin || (record.ownerId === user.id && record.status !== "approved"))); }

  function register() {
    const email = normalizeEmail(auth.email);
    if (!email || !auth.password) return alert("Email and password are required.");
    if (users.some((u) => u.email === email)) return alert("This email is already registered. Use login.");
    const newUser = makeUser(auth);
    setUsers((prev) => [newUser, ...prev]);
    setUser({ ...newUser, passwordHash: undefined });
    setAuth({ name: "", email: "", password: "", institution: "", country: "", orcid: "", specialty: "" });
  }

  function login() {
    const email = normalizeEmail(auth.email);
    const found = users.find((u) => u.email === email && u.passwordHash === passwordEncode(auth.password));
    if (!found) {
      if (isAdminEmail(email)) {
        const boot = makeUser({ name: "Administrator", email, password: auth.password, institution: auth.institution, country: auth.country });
        setUsers((prev) => [boot, ...prev]);
        setUser({ ...boot, passwordHash: undefined });
        return;
      }
      return alert("Login failed. Register first, or check your email/password.");
    }
    setUser({ ...found, passwordHash: undefined, role: isAdminEmail(found.email) ? "admin" : found.role });
    setAuth((p) => ({ ...p, password: "" }));
  }

  function logout() {
    setUser(null);
    setEditingId("");
    setForm(makeEmptyRecord(null));
  }

  function saveProfile() {
    if (!user) {
      alert("Please login before saving your profile.");
      return;
    }

    const email = normalizeEmail(user.email);
    const cleaned = {
      ...user,
      ...profileDraft,
      id: user.id,
      email,
      name: (profileDraft?.name || user.name || email.split("@")[0]).trim(),
      institution: (profileDraft?.institution || "").trim(),
      country: (profileDraft?.country || "").trim(),
      orcid: (profileDraft?.orcid || "").trim(),
      specialty: (profileDraft?.specialty || "").trim(),
      role: isAdminEmail(email) ? "admin" : "contributor",
      updatedAt: now()
    };

    try {
      const nextUsers = users.some((u) => u.id === cleaned.id)
        ? users.map((u) => (u.id === cleaned.id ? { ...u, ...cleaned, passwordHash: u.passwordHash } : u))
        : [{ ...cleaned, passwordHash: user.passwordHash }, ...users];

      const nextRecords = records.map((r) =>
        r.ownerId === cleaned.id
          ? { ...r, ownerName: cleaned.name, enteredBy: cleaned.email, updatedAt: r.updatedAt }
          : r
      );

      localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
      localStorage.setItem(SESSION_KEY, JSON.stringify(cleaned));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords));
      setUsers(nextUsers);
      setRecords(nextRecords);
      setUser(cleaned);
      setProfileDraft(cleaned);
      setProfileMessage("Profile saved successfully.");
      window.setTimeout(() => setProfileMessage(""), 2500);
    } catch (err) {
      console.error("Profile save failed", err);
      alert("Profile could not be saved. Browser storage may be full. Export your records, remove large photos, or clear old localStorage data.");
    }
  }

  function resetForm() {
    setForm(makeEmptyRecord(user));
    setEditingId("");
    setTab("Taxonomy");
    setNcbi({ loading: false, message: "", nucleotide: [], assemblies: [] });
  }

  function saveRecord(targetStatus = null) {
    if (!user) return alert("Please login/register before adding records.");
    if (!form.taxon.speciesName.trim()) return alert("Species name is required.");
    if (!form.collection.outcropRegion.trim()) return alert("Variegated outcrop region is required.");
    const r = clone(form);
    r.updatedAt = now();
    r.ownerId = r.ownerId || user.id;
    r.ownerName = r.ownerName || user.name;
    r.enteredBy = r.enteredBy || user.email;
    r.status = targetStatus || r.status || (isAdmin ? "approved" : "pending");
    if (!isAdmin && r.status === "approved") r.status = "pending";
    if (editingId) setRecords((prev) => prev.map((x) => (x.id === editingId ? r : x)));
    else {
      r.id = r.id || uid("rec");
      r.createdAt = r.createdAt || now();
      setRecords((prev) => [r, ...prev]);
      setEditingId(r.id);
    }
    alert(isAdmin || r.status === "draft" ? "Record saved." : "Record submitted for admin approval.");
  }

  function editRecord(record) {
    if (!canEdit(record)) return alert("Only admins or record owners can edit this record.");
    setForm(clone(record));
    setEditingId(record.id);
    setTab("Taxonomy");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteRecord(id) {
    const record = records.find((r) => r.id === id);
    if (!record || !canDelete(record)) return alert("You do not have permission to delete this record.");
    if (!confirm("Delete this record?")) return;
    setRecords((prev) => prev.filter((r) => r.id !== id));
    if (editingId === id) resetForm();
  }

  function moderateRecord(id, status) {
    if (!isAdmin) return;
    setRecords((prev) => prev.map((r) => r.id === id ? { ...r, status, updatedAt: now() } : r));
  }

  async function addPhotos(files) {
    if (!user) return alert("Login before uploading photos.");
    const picked = Array.from(files || []).slice(0, 10);
    const newPhotos = [];
    for (const file of picked) {
      if (!file.type.startsWith("image/")) continue;
      newPhotos.push({ id: uid("photo"), name: file.name, caption: "", dataUrl: await imageToDataUrl(file), uploadedBy: user.email, uploadedAt: now() });
    }
    setForm((prev) => ({ ...prev, photos: [...prev.photos, ...newPhotos], updatedAt: now() }));
  }

  function updatePhoto(photoId, caption) {
    setForm((prev) => ({ ...prev, photos: prev.photos.map((p) => p.id === photoId ? { ...p, caption } : p), updatedAt: now() }));
  }
  function removePhoto(photoId) {
    setForm((prev) => ({ ...prev, photos: prev.photos.filter((p) => p.id !== photoId), updatedAt: now() }));
  }

  function exportJson() { downloadFile("pavo_variegated_outcrops_database.json", JSON.stringify(records, null, 2), "application/json;charset=utf-8"); }
  function exportCsv() { downloadFile("pavo_variegated_outcrops_database.csv", toCsv(records), "text/csv;charset=utf-8"); }
  async function importJson(file) {
    if (!isAdmin) return alert("Only admins can import a dataset.");
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error("JSON must be an array.");
      setRecords(data);
    } catch (err) { alert("Import failed: " + err.message); }
  }

  async function searchNcbi() {
    const species = form.taxon.speciesName.trim();
    if (!species) return alert("Insert species name first.");
    setNcbi({ loading: true, message: "Searching NCBI...", nucleotide: [], assemblies: [] });
    const base = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
    const paramsBase = { tool: NCBI_TOOL, email: NCBI_EMAIL, retmode: "json" };
    const markerTerm = `("${species}"[Organism]) AND (chloroplast[Title] OR plastid[Title] OR genome[Title] OR ITS[Title] OR internal transcribed spacer[Title] OR matK[Title] OR rbcL[Title] OR trnL[Title])`;
    try {
      const searchParams = new URLSearchParams({ ...paramsBase, db: "nucleotide", term: markerTerm, retmax: "25", sort: "relevance" });
      const searchRes = await fetch(`${base}/esearch.fcgi?${searchParams}`);
      if (!searchRes.ok) throw new Error("NCBI nucleotide search failed.");
      const searchJson = await searchRes.json();
      const ids = searchJson?.esearchresult?.idlist || [];
      let nucleotide = [];
      if (ids.length) {
        const sumParams = new URLSearchParams({ ...paramsBase, db: "nucleotide", id: ids.join(",") });
        const sumRes = await fetch(`${base}/esummary.fcgi?${sumParams}`);
        if (!sumRes.ok) throw new Error("NCBI nucleotide summary failed.");
        const sumJson = await sumRes.json();
        const result = sumJson.result || {};
        nucleotide = (result.uids || []).map((id) => {
          const x = result[id] || {};
          return { uid: id, accession: x.accessionversion || x.caption || id, title: x.title || "", length: x.slen || "", organism: x.organism || "", updated: x.updatedate || "", link: `https://www.ncbi.nlm.nih.gov/nuccore/${x.accessionversion || id}` };
        });
      }
      const assParams = new URLSearchParams({ ...paramsBase, db: "assembly", term: `"${species}"[Organism]`, retmax: "15", sort: "relevance" });
      const assRes = await fetch(`${base}/esearch.fcgi?${assParams}`);
      if (!assRes.ok) throw new Error("NCBI assembly search failed.");
      const assJson = await assRes.json();
      const assIds = assJson?.esearchresult?.idlist || [];
      let assemblies = [];
      if (assIds.length) {
        const assSumParams = new URLSearchParams({ ...paramsBase, db: "assembly", id: assIds.join(",") });
        const assSumRes = await fetch(`${base}/esummary.fcgi?${assSumParams}`);
        if (!assSumRes.ok) throw new Error("NCBI assembly summary failed.");
        const assSumJson = await assSumRes.json();
        const result = assSumJson.result || {};
        assemblies = (result.uids || []).map((id) => {
          const x = result[id] || {};
          return { uid: id, accession: x.assemblyaccession || id, name: x.assemblyname || "", organism: x.organism || "", status: x.assemblystatus || "", link: `https://www.ncbi.nlm.nih.gov/assembly/${x.assemblyaccession || id}` };
        });
      }
      setNcbi({ loading: false, message: `Found ${nucleotide.length} nucleotide records and ${assemblies.length} assembly records.`, nucleotide, assemblies });
      update("genomics.externalLinks", [form.genomics.externalLinks, `NCBI Nucleotide: ${links.ncbiNucleotide}`, `NCBI Assembly: ${links.ncbiAssembly}`, `NCBI SRA: ${links.ncbiSra}`, `ENA: ${links.ena}`].filter(Boolean).join("\n"));
      update("genomics.lastNcbiSearch", now());
      if (assemblies.length) update("genomics.assemblyAccessions", assemblies.map((x) => x.accession).join("; "));
      if (nucleotide.length) update("genomics.nucleotideAccessions", nucleotide.map((x) => x.accession).join("; "));
    } catch (err) {
      setNcbi({ loading: false, message: `NCBI automatic search failed: ${err.message}. Use direct database links below.`, nucleotide: [], assemblies: [] });
    }
  }

  async function downloadFastaFromIds(ids) {
    const unique = Array.from(new Set(ids.filter(Boolean)));
    if (!unique.length) return alert("No nucleotide accessions or NCBI UIDs found.");
    const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?${new URLSearchParams({ db: "nucleotide", id: unique.join(","), rettype: "fasta", retmode: "text", tool: NCBI_TOOL, email: NCBI_EMAIL })}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      const text = await res.text();
      downloadFile(`sequences_${new Date().toISOString().slice(0, 10)}.fasta`, text, "text/plain;charset=utf-8");
    } catch (err) { downloadFile("ncbi_fasta_download_url.txt", `Open this URL manually:\n${url}\n\nError:\n${err.message}`); }
  }
  function downloadCurrentFasta() { downloadFastaFromIds([...accessionsFromText(form.genomics.nucleotideAccessions), ...ncbi.nucleotide.map((x) => x.uid)]); }
  function downloadBulkFasta() { downloadFastaFromIds(records.flatMap((r) => accessionsFromText(r.genomics.nucleotideAccessions))); }

  const tabs = ["Taxonomy", "Collection", "Soil & habitat", "Genomics", "Photos", "Interpretation", "Admin"];

  return (
    <div className="app">
      <style>{styles}</style>
      <header className="hero">
        <div className="hero-main">
          <div className="badge">{APP_TAGLINE}</div>
          <h1>{APP_NAME}: {APP_LONG_NAME}</h1>
          <p>
            A curated research database for plants of colored-clay, gypsum, marl, saline and other edaphically extreme outcrops.
            Contributors can register, create voucher-based records, add photos and discover NCBI/ENA/GBIF/POWO resources. Admins approve public records.
          </p>
          <div className="stats">
            <Stat label="visible records" value={stats.records} />
            <Stat label="approved" value={stats.approved} />
            <Stat label="pending" value={stats.pending} />
            <Stat label="species" value={stats.species} />
            <Stat label="countries" value={stats.countries} />
            <Stat label="genomic data" value={stats.genomic} />
          </div>
        </div>
        <AuthPanel
          user={user}
          auth={auth}
          setAuth={setAuth}
          authMode={authMode}
          setAuthMode={setAuthMode}
          register={register}
          login={login}
          logout={logout}
          profileDraft={profileDraft}
          setProfileDraft={setProfileDraft}
          profileMessage={profileMessage}
          saveProfile={saveProfile}
        />
      </header>

      <main className="layout">
        <section className="panel form-panel">
          <div className="panel-head">
            <div>
              <h2>{editingId ? "Edit record" : "New record"}</h2>
              <p>{user ? "Use voucher-based evidence whenever possible. Mask exact localities for threatened taxa before public release." : "Login or register to add records and upload photos."}</p>
            </div>
            <div className="row wrap">
              <button onClick={resetForm}>New</button>
              <button disabled={!user} onClick={() => saveRecord("draft")}>Save draft</button>
              <button disabled={!user} className="primary" onClick={() => saveRecord(isAdmin ? "approved" : "pending")}>{isAdmin ? "Save approved" : "Submit for review"}</button>
            </div>
          </div>
          <nav className="tabs">
            {tabs.filter((x) => x !== "Admin" || isAdmin).map((name) => (
              <button key={name} className={tab === name ? "active" : ""} onClick={() => setTab(name)}>{name}</button>
            ))}
          </nav>
          <div className="tab-body">
            {tab === "Genomics" && <GenomicsTab form={form} update={update} ncbi={ncbi} links={links} searchNcbi={searchNcbi} downloadCurrentFasta={downloadCurrentFasta} downloadBulkFasta={downloadBulkFasta} />}
            {tab === "Photos" && <PhotosTab form={form} addPhotos={addPhotos} updatePhoto={updatePhoto} removePhoto={removePhoto} />}
            {tab === "Admin" && isAdmin && <AdminTab records={records} moderateRecord={moderateRecord} setTab={setTab} editRecord={editRecord} />}
            {fieldGroups[tab] && <DynamicFields group={fieldGroups[tab]} form={form} update={update} />}
            {tab === "Collection" && (
              <label className="checkline"><input type="checkbox" checked={form.publicLocality} onChange={(e) => setForm((prev) => ({ ...prev, publicLocality: e.target.checked }))} /> Make exact locality public. Uncheck for threatened species.</label>
            )}
          </div>
        </section>

        <aside className="panel side-panel">
          <h2>Dataset tools</h2>
          <p className="muted">Admin can import/export the full dataset. Contributors can export visible records.</p>
          <button onClick={exportJson}>Export JSON</button>
          <button onClick={exportCsv}>Export CSV</button>
          {isAdmin && <label className="file-button">Import JSON<input type="file" accept=".json,application/json" onChange={(e) => importJson(e.target.files?.[0])} /></label>}
          <div className="info">
            <h3>Recommended evidence fields</h3>
            <ul>
              <li>Accepted name and synonymy</li>
              <li>Voucher barcode and herbarium</li>
              <li>Coordinates with uncertainty</li>
              <li>Outcrop type, color and geology</li>
              <li>Soil pH, gypsum, salinity and chemistry</li>
              <li>Genome, plastome, ITS and marker accessions</li>
              <li>Photos of habit, organs, habitat and soil</li>
            </ul>
          </div>
          {form.collection.latitude && form.collection.longitude && (
            <a className="maplink" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${form.collection.latitude}&mlon=${form.collection.longitude}#map=12/${form.collection.latitude}/${form.collection.longitude}`}>Open current locality in OpenStreetMap</a>
          )}
        </aside>
      </main>

      <section className="panel records">
        <div className="panel-head">
          <div>
            <h2>Database records</h2>
            <p>Approved records are public. Contributors can see their own drafts and submitted records. Admin sees everything.</p>
          </div>
          <div className="filters">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search species, outcrop, country, soil, voucher, accession..." />
            <select value={outcropFilter} onChange={(e) => setOutcropFilter(e.target.value)}><option>All</option>{outcropTypes.map((x) => <option key={x}>{x}</option>)}</select>
            <select value={genomeFilter} onChange={(e) => setGenomeFilter(e.target.value)}>{["All", ...statusOptions].map((x) => <option key={x}>{x}</option>)}</select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>{["All", ...recordStatusOptions].map((x) => <option key={x}>{x}</option>)}</select>
          </div>
        </div>
        <div className="record-grid">
          {filteredRecords.map((r) => <RecordCard key={r.id} record={r} isAdmin={isAdmin} canEdit={canEdit(r)} canDelete={canDelete(r)} editRecord={editRecord} deleteRecord={deleteRecord} moderateRecord={moderateRecord} setForm={setForm} setEditingId={setEditingId} setTab={setTab} searchNcbi={searchNcbi} />)}
        </div>
        {!filteredRecords.length && <p className="muted">No records match your filters.</p>}
      </section>
      <footer>
        Prototype warning: this single-file version uses browser localStorage. For real public use, connect it to Supabase/Firebase with server-side authentication, storage, RLS policies and audit logs.
      </footer>
    </div>
  );
}

function AuthPanel({ user, auth, setAuth, authMode, setAuthMode, register, login, logout, profileDraft, setProfileDraft, profileMessage, saveProfile }) {
  return (
    <aside className="auth">
      {user ? (
        <>
          <div className="avatar">{user.name?.slice(0, 1).toUpperCase()}</div>
          <h3>{user.name}</h3>
          <p>{user.email}</p>
          <span className={`role ${user.role}`}>{user.role}</span>
          <div className="profile-form">
            <input value={profileDraft?.name || ""} onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))} placeholder="Full name" />
            <input value={profileDraft?.institution || ""} onChange={(e) => setProfileDraft((p) => ({ ...p, institution: e.target.value }))} placeholder="Institution" />
            <input value={profileDraft?.country || ""} onChange={(e) => setProfileDraft((p) => ({ ...p, country: e.target.value }))} placeholder="Country" />
            <input value={profileDraft?.orcid || ""} onChange={(e) => setProfileDraft((p) => ({ ...p, orcid: e.target.value }))} placeholder="ORCID" />
            <input value={profileDraft?.specialty || ""} onChange={(e) => setProfileDraft((p) => ({ ...p, specialty: e.target.value }))} placeholder="Specialty: taxonomy, genomics, soil..." />
          </div>
          <div className="row"><button type="button" className="primary" onClick={saveProfile}>Save profile</button><button type="button" onClick={logout}>Sign out</button></div>
          {profileMessage && <p className="save-msg">{profileMessage}</p>}
        </>
      ) : (
        <>
          <h3>{authMode === "login" ? "Contributor login" : "Create contributor profile"}</h3>
          <p>Email login works internationally. In production you can add Google OAuth plus email/password for users where Google is unavailable.</p>
          {authMode === "register" && <input value={auth.name} onChange={(e) => setAuth((p) => ({ ...p, name: e.target.value }))} placeholder="Full name" />}
          <input value={auth.email} onChange={(e) => setAuth((p) => ({ ...p, email: e.target.value }))} placeholder="Email" />
          <input type="password" value={auth.password} onChange={(e) => setAuth((p) => ({ ...p, password: e.target.value }))} placeholder="Password" />
          {authMode === "register" && (
            <>
              <input value={auth.institution} onChange={(e) => setAuth((p) => ({ ...p, institution: e.target.value }))} placeholder="Institution" />
              <input value={auth.country} onChange={(e) => setAuth((p) => ({ ...p, country: e.target.value }))} placeholder="Country" />
            </>
          )}
          <div className="row wrap">
            <button className="primary" onClick={authMode === "login" ? login : register}>{authMode === "login" ? "Login" : "Register"}</button>
            <button onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>{authMode === "login" ? "Register" : "Back to login"}</button>
          </div>
        </>
      )}
    </aside>
  );
}

function DynamicFields({ group, form, update }) {
  return <div className="grid two">{group.map(([path, label, type, placeholder, options]) => <SmartField key={path} path={path} label={label} type={type} placeholder={placeholder} options={options} value={getByPath(form, path)} onChange={(v) => update(path, v)} />)}</div>;
}
function SmartField({ label, type, value, onChange, placeholder = "", options = [] }) {
  if (type === "textarea") return <label className="field"><span>{label}</span><textarea value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} /></label>;
  if (type === "select") return <label className="field"><span>{label}</span><select value={value || ""} onChange={(e) => onChange(e.target.value)}><option value="">— select —</option>{options.map((x) => <option key={x}>{x}</option>)}</select></label>;
  return <label className="field"><span>{label}</span><input type={type || "text"} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></label>;
}

function GenomicsTab({ form, update, ncbi, links, searchNcbi, downloadCurrentFasta, downloadBulkFasta }) {
  return (
    <div>
      <div className="grid five">
        {["wholeGenome", "plastome", "transcriptome", "its", "markers"].map((k) => <SmartField key={k} label={k === "its" ? "ITS" : k.replace(/([A-Z])/g, " $1")} type="select" options={statusOptions} value={form.genomics[k]} onChange={(v) => update(`genomics.${k}`, v)} />)}
      </div>
      <div className="grid two">
        <SmartField label="NCBI TaxID" value={form.genomics.ncbiTaxId} onChange={(v) => update("genomics.ncbiTaxId", v)} />
        <SmartField label="Assembly accession(s)" value={form.genomics.assemblyAccessions} onChange={(v) => update("genomics.assemblyAccessions", v)} placeholder="GCA_..., GCF_..." />
        <SmartField label="Nucleotide accession(s)" type="textarea" value={form.genomics.nucleotideAccessions} onChange={(v) => update("genomics.nucleotideAccessions", v)} placeholder="NC_..., OP..., OR..., ITS/matK/rbcL/plastome..." />
        <SmartField label="Marker notes" type="textarea" value={form.genomics.markerNotes} onChange={(v) => update("genomics.markerNotes", v)} />
        <SmartField label="External genomic/resource links" type="textarea" value={form.genomics.externalLinks} onChange={(v) => update("genomics.externalLinks", v)} />
      </div>
      <div className="ncbi-card">
        <h3>NCBI and external sequence discovery</h3>
        <p>Search by accepted species name. Results are saved back into the current record when found.</p>
        <div className="row wrap">
          <button className="primary" onClick={searchNcbi}>{ncbi.loading ? "Searching..." : "Find NCBI records"}</button>
          <button onClick={downloadCurrentFasta}>Download FASTA for current record</button>
          <button onClick={downloadBulkFasta}>Bulk FASTA from all saved accessions</button>
        </div>
        <div className="link-grid">{Object.entries(links).map(([key, url]) => <a key={key} href={url} target="_blank" rel="noreferrer">{key.replace(/([A-Z])/g, " $1")}</a>)}</div>
        {ncbi.message && <p className="muted">{ncbi.message}</p>}
        {ncbi.nucleotide.length > 0 && <MiniTable title="Nucleotide records" items={ncbi.nucleotide} />}
        {ncbi.assemblies.length > 0 && <MiniTable title="Assembly records" items={ncbi.assemblies} />}
      </div>
    </div>
  );
}
function MiniTable({ title, items }) {
  return <div className="mini-table"><h4>{title}</h4>{items.map((x) => <div className="mini-row" key={x.uid}><a href={x.link} target="_blank" rel="noreferrer"><strong>{x.accession}</strong></a><span>{x.title || x.name}</span><small>{x.organism} {x.length ? `· ${x.length} bp` : ""} {x.updated ? `· updated ${x.updated}` : ""}</small></div>)}</div>;
}
function PhotosTab({ form, addPhotos, updatePhoto, removePhoto }) {
  return <div><label className="dropzone"><input type="file" accept="image/*" multiple onChange={(e) => addPhotos(e.target.files)} /><strong>Upload plant, habitat, outcrop or soil photos</strong><span>Habit, flowers, fruit/pods, leaves, habitat panorama, soil profile.</span></label><div className="photo-grid">{form.photos.map((p) => <div className="photo-card" key={p.id}><img src={p.dataUrl || p.url} alt={p.caption || p.name} /><input value={p.caption} onChange={(e) => updatePhoto(p.id, e.target.value)} placeholder="Photo caption" /><button onClick={() => removePhoto(p.id)}>Remove</button></div>)}</div>{!form.photos.length && <p className="muted">No photos added yet.</p>}</div>;
}
function AdminTab({ records, moderateRecord, editRecord }) {
  const pending = records.filter((r) => r.status === "pending");
  return <div className="admin-list"><h3>Admin moderation queue</h3><p className="muted">Approve records only after checking voucher, coordinates, taxonomy and sensitive-locality masking.</p>{pending.length === 0 && <p>No pending records.</p>}{pending.map((r) => <div className="admin-row" key={r.id}><div><strong><em>{r.taxon.speciesName}</em></strong><br /><small>{r.enteredBy} · {r.collection.country} · {r.collection.outcropRegion}</small></div><div className="row"><button onClick={() => editRecord(r)}>Review</button><button className="primary" onClick={() => moderateRecord(r.id, "approved")}>Approve</button><button className="danger" onClick={() => moderateRecord(r.id, "rejected")}>Reject</button></div></div>)}</div>;
}
function RecordCard({ record: r, isAdmin, canEdit, canDelete, editRecord, deleteRecord, moderateRecord, setForm, setEditingId, setTab, searchNcbi }) {
  return <article className="record-card"><div className="card-top"><div><h3><em>{r.taxon.speciesName || "Unnamed species"}</em></h3><p>{r.taxon.authorship} · {r.taxon.family || "Family n/a"}</p></div><span className={`status ${r.status}`}>{r.status}</span></div><span className="chip">{r.collection.outcropType || "Outcrop n/a"}</span><div className="meta"><span>{r.collection.country || "Country n/a"}</span><span>{r.collection.outcropRegion || "Region n/a"}</span><span>{r.collection.herbarium || "Herbarium n/a"} {r.collection.voucherBarcode}</span><span>by {r.ownerName || r.enteredBy || "unknown"}</span></div><p>{r.habitat.habitatDescription || r.soil.soilType || r.interpretation.taxonomicNotes || "No notes yet."}</p><div className="pills"><Pill label="WGS" value={r.genomics.wholeGenome} /><Pill label="Plastome" value={r.genomics.plastome} /><Pill label="ITS" value={r.genomics.its} /></div>{r.photos?.[0] && <img className="thumb" src={r.photos[0].dataUrl || r.photos[0].url} alt={r.photos[0].caption || r.photos[0].name} />}<div className="row wrap"><button disabled={!canEdit} onClick={() => editRecord(r)}>Edit</button><button onClick={() => { setForm(clone(r)); setEditingId(r.id); setTab("Genomics"); /* open Genomics tab; click Find NCBI records when ready */ }}>NCBI</button>{isAdmin && r.status !== "approved" && <button className="primary" onClick={() => moderateRecord(r.id, "approved")}>Approve</button>}{isAdmin && r.status !== "rejected" && <button onClick={() => moderateRecord(r.id, "rejected")}>Reject</button>}<button disabled={!canDelete} className="danger" onClick={() => deleteRecord(r.id)}>Delete</button></div></article>;
}
function Stat({ label, value }) { return <div className="stat"><strong>{value}</strong><span>{label}</span></div>; }
function Pill({ label, value }) {
  const cls = value === "Present" ? "ok" : value === "Absent" ? "bad" : value === "In progress" || value === "Planned" ? "warn" : "";
  return <span className={`pill ${cls}`}>{label}: {value || "Unknown"}</span>;
}

const styles = `
:root{--bg:#06100e;--bg2:#0c1b17;--panel:rgba(255,255,255,.08);--line:rgba(255,255,255,.16);--text:#f0fff8;--muted:#a8c7bb;--accent:#79f2bb;--accent2:#80c9ff;--danger:#ff7b7b;--warn:#ffd66b;--shadow:0 24px 80px rgba(0,0,0,.36)}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 15% 0%,#194d3f 0,var(--bg) 38%,#030606 100%);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}button,input,textarea,select{font:inherit}button,.file-button{border:1px solid var(--line);background:rgba(255,255,255,.08);color:var(--text);border-radius:14px;padding:10px 14px;cursor:pointer;transition:.18s ease}button:hover:not(:disabled),.file-button:hover{background:rgba(255,255,255,.14);transform:translateY(-1px)}button:disabled{opacity:.45;cursor:not-allowed}button.primary{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#041512;border:0;font-weight:800}button.danger{color:#ffd7d7;border-color:rgba(255,123,123,.42)}input,textarea,select{width:100%;border:1px solid var(--line);background:rgba(0,0,0,.22);color:var(--text);border-radius:14px;padding:11px 12px;outline:none}textarea{resize:vertical;min-height:95px}input:focus,textarea:focus,select:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(121,242,187,.12)}a{color:var(--accent2);text-decoration:none}a:hover{text-decoration:underline}.app{padding:26px;min-height:100vh}.hero{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:24px;margin-bottom:24px}.hero-main,.auth,.panel{border:1px solid var(--line);background:linear-gradient(135deg,rgba(255,255,255,.11),rgba(255,255,255,.04));backdrop-filter:blur(18px);border-radius:30px;box-shadow:var(--shadow)}.hero-main{padding:36px;overflow:hidden;position:relative}.badge{display:inline-flex;padding:8px 12px;background:rgba(121,242,187,.12);border:1px solid rgba(121,242,187,.28);color:#d6ffec;border-radius:999px;font-size:13px;font-weight:800}h1{font-size:clamp(34px,5vw,64px);line-height:.95;letter-spacing:-.06em;margin:18px 0;max-width:1000px}h2{margin:0 0 6px;letter-spacing:-.03em}h3{margin:0 0 8px}h4{margin:12px 0 8px}p{color:var(--muted);line-height:1.65}.hero-main p{max-width:900px;font-size:17px}.stats{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}.stat{min-width:120px;padding:14px;border-radius:20px;background:rgba(0,0,0,.18);border:1px solid var(--line)}.stat strong{display:block;font-size:28px;color:var(--accent)}.stat span{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.05em}.auth{padding:24px;display:flex;flex-direction:column;gap:12px}.avatar{width:74px;height:74px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#06100e;font-size:34px;font-weight:900}.role,.status{display:inline-flex;width:max-content;border-radius:999px;padding:6px 10px;font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:.06em;border:1px solid var(--line)}.role.admin{color:#03120e;background:var(--accent)}.role.contributor{color:#dfffee;background:rgba(121,242,187,.14)}.status.approved{color:#b5ffd9;border-color:rgba(73,231,152,.45)}.status.pending{color:#ffe8a6;border-color:rgba(255,212,102,.42)}.status.rejected{color:#ffd1d1;border-color:rgba(255,123,123,.42)}.profile-form{display:grid;gap:9px}.row{display:flex;align-items:center;gap:10px}.row.wrap{flex-wrap:wrap}.layout{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:24px;align-items:start}.panel{padding:24px;margin-bottom:24px}.panel-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;margin-bottom:18px}.tabs{display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:18px}.tabs button{white-space:nowrap;border-radius:999px}.tabs .active{background:rgba(121,242,187,.16);border-color:rgba(121,242,187,.44)}.grid{display:grid;gap:14px}.grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}.grid.five{grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:14px}.field span{display:block;color:#d4eadf;font-size:12px;font-weight:800;margin-bottom:7px}.checkline{display:flex;gap:10px;align-items:center;margin-top:16px;color:var(--muted)}.checkline input{width:auto}.side-panel{position:sticky;top:20px;display:grid;gap:10px}.file-button input{display:none}.info,.ncbi-card,.mini-table,.admin-list{margin-top:16px;border:1px solid var(--line);border-radius:22px;background:rgba(0,0,0,.18);padding:16px}.info li{margin:0 0 8px;color:var(--muted)}.maplink{display:block;padding:14px;border-radius:18px;border:1px solid rgba(128,201,255,.36);background:rgba(128,201,255,.08)}.link-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:14px 0}.link-grid a{padding:10px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.06);text-align:center;font-weight:700;text-transform:capitalize}.mini-row,.admin-row{display:grid;gap:4px;padding:12px;border:1px solid var(--line);border-radius:16px;background:rgba(255,255,255,.05);margin-top:8px}.admin-row{grid-template-columns:minmax(0,1fr) auto;align-items:center}.mini-row small,.admin-row small{color:var(--muted)}.dropzone{display:grid;gap:8px;padding:26px;border:1px dashed rgba(121,242,187,.46);border-radius:24px;background:rgba(121,242,187,.08);cursor:pointer}.dropzone input{display:none}.photo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;margin-top:14px}.photo-card{display:grid;gap:10px;border:1px solid var(--line);border-radius:20px;padding:10px;background:rgba(0,0,0,.16)}.photo-card img{width:100%;height:160px;object-fit:cover;border-radius:14px}.filters{display:grid;grid-template-columns:minmax(280px,1fr) 230px 160px 160px;gap:10px}.record-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:16px}.record-card{display:grid;gap:12px;padding:16px;border-radius:24px;border:1px solid var(--line);background:rgba(255,255,255,.06)}.card-top{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}.card-top h3{font-size:20px}.card-top p{margin:0;font-size:13px}.chip,.meta span,.pill{display:inline-flex;border-radius:999px;padding:5px 8px;font-size:12px;border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--muted)}.chip{color:#dfffee;border-color:rgba(121,242,187,.30);background:rgba(121,242,187,.10);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.meta,.pills{display:flex;flex-wrap:wrap;gap:6px}.pill.ok{border-color:rgba(73,231,152,.45);color:#b5ffd9;background:rgba(73,231,152,.10)}.pill.bad{border-color:rgba(255,123,123,.42);color:#ffd1d1;background:rgba(255,123,123,.08)}.pill.warn{border-color:rgba(255,212,102,.42);color:#ffe8a6;background:rgba(255,212,102,.08)}.thumb{width:100%;height:160px;border-radius:18px;object-fit:cover}.muted{color:var(--muted)}.save-msg{color:var(--accent);font-weight:800;margin:0}.save-error{color:var(--danger);font-weight:800;margin:0}footer{color:var(--muted);padding:20px;text-align:center}@media(max-width:1100px){.hero,.layout{grid-template-columns:1fr}.side-panel{position:static}.grid.five{grid-template-columns:repeat(2,minmax(0,1fr))}.filters{grid-template-columns:1fr}}@media(max-width:720px){.app{padding:14px}.hero-main,.auth,.panel{padding:18px;border-radius:22px}.grid.two,.grid.five{grid-template-columns:1fr}.panel-head{flex-direction:column}.record-grid{grid-template-columns:1fr}.link-grid{grid-template-columns:1fr 1fr}.admin-row{grid-template-columns:1fr}}
`;
