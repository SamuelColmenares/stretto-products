"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  FileSpreadsheet,
  LogOut,
  Lock,
  User,
  Tags,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  Info,
  Maximize2,
  CheckCircle,
  AlertTriangle,
  FolderOpen,
  Eye,
  Edit3,
  Sliders,
  Sparkles
} from "lucide-react";
import { collection, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Components
import PriceInput from "@/components/PriceInput";
import TagInput from "@/components/TagInput";
import ImageManager from "@/components/ImageManager";
import WysiwygEditor from "@/components/WysiwygEditor";
import ExcelUploader from "@/components/ExcelUploader";

// Types
interface CustomMeasures {
  length: number;
  width: number;
  height: number;
}

interface Variant {
  sku: string;
  variantCompareAtPrice: number;
  precio: number;
  inventario: number;
  nombre_opcion_producto_1: string;
  tipo_opcion_producto_1: string;
  descripcion_opcion_producto_1: string;
  nombre_opcion_producto_2: string;
  tipo_opcion_producto_2: string;
  descripcion_opcion_producto_2: string;
  titulo_info_adicional_1: string;
  descripcion_info_adicional_1: string;
  titulo_info_adicional_2: string;
  descripcion_info_adicional_2: string;
  titulo_info_adicional_3: string;
  descripcion_info_adicional_3: string;
  titulo_info_adicional_4: string;
  descripcion_info_adicional_4: string;
}

interface Product {
  handle: string;
  sku: string;
  productCategory: string;
  type: string;
  nombre: string;
  vendor: string;
  published: boolean;
  variantTaxable: boolean;
  variantGrams: number;
  variantCompareAtPrice: number;
  codigoGrupo: number;
  descripcion: string;
  precio: number;
  url_imagen_producto: string[];
  inventario: number;
  nombre_opcion_producto_1: string;
  tipo_opcion_producto_1: string;
  descripcion_opcion_producto_1: string;
  nombre_opcion_producto_2: string;
  tipo_opcion_producto_2: string;
  descripcion_opcion_producto_2: string;
  titulo_info_adicional_1: string;
  descripcion_info_adicional_1: string;
  titulo_info_adicional_2: string;
  descripcion_info_adicional_2: string;
  titulo_info_adicional_3: string;
  descripcion_info_adicional_3: string;
  titulo_info_adicional_4: string;
  descripcion_info_adicional_4: string;
  custom: CustomMeasures;
  cantidad_estiba_min: number;
  cantidad_estiba_max: number;
  tags: string[];
  variants: Variant[];
}

// Initial Stretto Demo Data
const DUMMY_PRODUCTS: Product[] = [
  {
    handle: "griferia-lavamanos-verona-cromo",
    sku: "STR-VER-CR-001",
    productCategory: "Grifería de Baño",
    type: "Monocontrol",
    nombre: "Grifería Monocontrol Lavamanos Verona Cromo",
    vendor: "Stretto",
    published: true,
    variantTaxable: true,
    variantGrams: 1450,
    variantCompareAtPrice: 429900,
    codigoGrupo: 10420,
    descripcion: `<h1>Grifería Monocontrol Verona</h1><p>La línea Verona destaca por sus acabados vanguardistas y diseño ergonómico. Ideal para baños modernos.</p><ul><li>Ahorro integrado de agua de hasta 35%</li><li>Acabado cromado espejo de alta durabilidad</li><li>Cierre cerámico suave monocontrol</li></ul>`,
    precio: 349900,
    url_imagen_producto: [
      "https://falabella.scene7.com/is/image/FalabellaCO/41018991_1?wid=800&hei=800&qlt=70",
      "https://falabella.scene7.com/is/image/FalabellaCO/41018991_2?wid=800&hei=800&qlt=70"
    ],
    inventario: 85,
    nombre_opcion_producto_1: "Acabado Cromo",
    tipo_opcion_producto_1: "Color",
    descripcion_opcion_producto_1: "Brillo espejo clásico cromado",
    nombre_opcion_producto_2: "Tamaño Estándar",
    tipo_opcion_producto_2: "Medida",
    descripcion_opcion_producto_2: "Altura de grifería de 15.5 cm",
    titulo_info_adicional_1: "Garantía",
    descripcion_info_adicional_1: "Garantía de 5 años por defectos de fabricación.",
    titulo_info_adicional_2: "Instalación",
    descripcion_info_adicional_2: "Fácil instalación con acoples flexibles incluidos.",
    titulo_info_adicional_3: "",
    descripcion_info_adicional_3: "",
    titulo_info_adicional_4: "",
    descripcion_info_adicional_4: "",
    custom: { length: 15.5, width: 5.2, height: 16.8 },
    cantidad_estiba_min: 5,
    cantidad_estiba_max: 20,
    tags: ["Outlet", "Coleccion-Verona", "Mas-Vendido"],
    variants: [
      {
        sku: "STR-VER-CR-002",
        variantCompareAtPrice: 499900,
        precio: 399900,
        inventario: 24,
        nombre_opcion_producto_1: "Acabado Cromo Alto",
        tipo_opcion_producto_1: "Color",
        descripcion_opcion_producto_1: "Brillo espejo clásico para lavamanos tipo bowl",
        nombre_opcion_producto_2: "Tamaño Alto",
        tipo_opcion_producto_2: "Medida",
        descripcion_opcion_producto_2: "Altura de grifería de 28 cm",
        titulo_info_adicional_1: "Garantía",
        descripcion_info_adicional_1: "Garantía de 5 años.",
        titulo_info_adicional_2: "Uso",
        descripcion_info_adicional_2: "Adecuado para lavamanos de sobreponer.",
        titulo_info_adicional_3: "",
        descripcion_info_adicional_3: "",
        titulo_info_adicional_4: "",
        descripcion_info_adicional_4: ""
      }
    ]
  },
  {
    handle: "sanitario-one-piece-hebe-negro-mate",
    sku: "STR-HEB-NM-102",
    productCategory: "Sanitarios",
    type: "One Piece",
    nombre: "Sanitario One Piece Hebe Negro Mate",
    vendor: "Stretto",
    published: true,
    variantTaxable: true,
    variantGrams: 42000,
    variantCompareAtPrice: 1199900,
    codigoGrupo: 30110,
    descripcion: `<h1>Sanitario One Piece Hebe</h1><p>Estilo moderno de una sola pieza en acabado negro mate satinado. Innovación y máximo diseño para tu baño.</p><ul><li>Doble descarga para ahorro de agua (dual flush)</li><li>Asiento de cierre suave desmontable</li><li>Diseño alongado moderno</li></ul>`,
    precio: 989900,
    url_imagen_producto: [
      "https://falabella.scene7.com/is/image/FalabellaCO/123018221_1?wid=800&hei=800&qlt=70"
    ],
    inventario: 14,
    nombre_opcion_producto_1: "Negro Mate",
    tipo_opcion_producto_1: "Acabado",
    descripcion_opcion_producto_1: "Negro satinado elegante",
    nombre_opcion_producto_2: "Alongado",
    tipo_opcion_producto_2: "Tipo Taza",
    descripcion_opcion_producto_2: "Taza alongada confort premium",
    titulo_info_adicional_1: "Eficiencia Hídrica",
    descripcion_info_adicional_1: "Descargas eficientes de 4.8 L para líquidos y 6 L para sólidos.",
    titulo_info_adicional_2: "Material",
    descripcion_info_adicional_2: "Porcelana vitrificada de alta densidad.",
    titulo_info_adicional_3: "",
    descripcion_info_adicional_3: "",
    titulo_info_adicional_4: "",
    descripcion_info_adicional_4: "",
    custom: { length: 72.0, width: 38.5, height: 68.0 },
    cantidad_estiba_min: 1,
    cantidad_estiba_max: 6,
    tags: ["Diseno-Premium", "Negro-Mate", "Ahorro-Agua"],
    variants: []
  },
  {
    handle: "mueble-lavamanos-lenga-natural",
    sku: "STR-LEN-NAT-080",
    productCategory: "Muebles de Baño",
    type: "Suspendido",
    nombre: "Mueble de Baño Lenga Natural Suspendido 80cm",
    vendor: "Stretto",
    published: false,
    variantTaxable: true,
    variantGrams: 28000,
    variantCompareAtPrice: 1599900,
    codigoGrupo: 50400,
    descripcion: `<h1>Mueble Flotante Lenga</h1><p>Mueble de baño flotante suspendido. Elaborado con chapa de madera lenga patagónica protegida contra la humedad.</p>`,
    precio: 1349900,
    url_imagen_producto: [],
    inventario: 6,
    nombre_opcion_producto_1: "Lenga Natural",
    tipo_opcion_producto_1: "Tono Madera",
    descripcion_opcion_producto_1: "Madera clara natural de lenga",
    nombre_opcion_producto_2: "Ancho 80cm",
    tipo_opcion_producto_2: "Dimensiones",
    descripcion_opcion_producto_2: "Largo 80 cm, Profundidad 46 cm",
    titulo_info_adicional_1: "Cajones",
    descripcion_info_adicional_1: "Cajones metálicos con correderas de extracción total y cierre lento telescópico.",
    titulo_info_adicional_2: "",
    descripcion_info_adicional_2: "",
    titulo_info_adicional_3: "",
    descripcion_info_adicional_3: "",
    titulo_info_adicional_4: "",
    descripcion_info_adicional_4: "",
    custom: { length: 46.0, width: 80.0, height: 50.0 },
    cantidad_estiba_min: 1,
    cantidad_estiba_max: 4,
    tags: ["Madera-Natural", "Mueble-Flotante"],
    variants: [
      {
        sku: "STR-LEN-NAT-100",
        variantCompareAtPrice: 1899900,
        precio: 1649900,
        inventario: 3,
        nombre_opcion_producto_1: "Lenga Natural Amplio",
        tipo_opcion_producto_1: "Tono Madera",
        descripcion_opcion_producto_1: "Madera clara natural de lenga",
        nombre_opcion_producto_2: "Ancho 100cm",
        tipo_opcion_producto_2: "Dimensiones",
        descripcion_opcion_producto_2: "Largo 100 cm, Profundidad 46 cm",
        titulo_info_adicional_1: "Cajones",
        descripcion_info_adicional_1: "Cajones con correderas telescópicas.",
        titulo_info_adicional_2: "",
        descripcion_info_adicional_2: "",
        titulo_info_adicional_3: "",
        descripcion_info_adicional_3: "",
        titulo_info_adicional_4: "",
        descripcion_info_adicional_4: ""
      }
    ]
  }
];

const EMPTY_PRODUCT = (): Product => ({
  handle: "",
  sku: "",
  productCategory: "",
  type: "",
  nombre: "",
  vendor: "Stretto",
  published: true,
  variantTaxable: true,
  variantGrams: 100,
  variantCompareAtPrice: 0,
  codigoGrupo: 0,
  descripcion: "",
  precio: 0,
  url_imagen_producto: [],
  inventario: 0,
  nombre_opcion_producto_1: "",
  tipo_opcion_producto_1: "",
  descripcion_opcion_producto_1: "",
  nombre_opcion_producto_2: "",
  tipo_opcion_producto_2: "",
  descripcion_opcion_producto_2: "",
  titulo_info_adicional_1: "",
  descripcion_info_adicional_1: "",
  titulo_info_adicional_2: "",
  descripcion_info_adicional_2: "",
  titulo_info_adicional_3: "",
  descripcion_info_adicional_3: "",
  titulo_info_adicional_4: "",
  descripcion_info_adicional_4: "",
  custom: { length: 1, width: 1, height: 1 },
  cantidad_estiba_min: 0,
  cantidad_estiba_max: 0,
  tags: [],
  variants: []
});

const EMPTY_VARIANT = (): Variant => ({
  sku: "",
  variantCompareAtPrice: 0,
  precio: 0,
  inventario: 0,
  nombre_opcion_producto_1: "",
  tipo_opcion_producto_1: "",
  descripcion_opcion_producto_1: "",
  nombre_opcion_producto_2: "",
  tipo_opcion_producto_2: "",
  descripcion_opcion_producto_2: "",
  titulo_info_adicional_1: "",
  descripcion_info_adicional_1: "",
  titulo_info_adicional_2: "",
  descripcion_info_adicional_2: "",
  titulo_info_adicional_3: "",
  descripcion_info_adicional_3: "",
  titulo_info_adicional_4: "",
  descripcion_info_adicional_4: ""
});

export default function Home() {
  // Navigation & User State
  const [currentView, setCurrentView] = useState<"login" | "list" | "edit" | "excel">("login");
  const [userRole, setUserRole] = useState<"admin" | "editor" | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Fallback storage state indicator
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Products Database
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Editing state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);
  const [variantForm, setVariantForm] = useState<Variant | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);

  // Lists & Tables dynamic state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchField, setSearchField] = useState<keyof Product>("nombre");
  const [sortField, setSortField] = useState<keyof Product>("nombre");
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const defaultPageSize = process.env.NEXT_PUBLIC_DEFAULT_PAGE_SIZE ? parseInt(process.env.NEXT_PUBLIC_DEFAULT_PAGE_SIZE, 10) : 20;
  const [itemsPerPage, setItemsPerPage] = useState(isNaN(defaultPageSize) || defaultPageSize <= 0 ? 20 : defaultPageSize);

  // Shopify sync interaction
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "done" | "error">("idle");
  const [syncLogs, setSyncLogs] = useState<Array<{ message: string; type: "info" | "success" | "error" }>>([]);
  const [syncError, setSyncError] = useState("");

  // Check login on load
  useEffect(() => {
    const savedUser = localStorage.getItem("stretto_user");
    const savedRole = localStorage.getItem("stretto_role");
    if (savedUser && savedRole) {
      setUsername(savedUser);
      setUserRole(savedRole as "admin" | "editor");
      setCurrentView("list");
    }
  }, []);

  // Fetch products from Firebase (with LocalStorage Fallback)
  const fetchProducts = async () => {
    setLoadingProducts(true);
    const isFirebaseConfigured =
      !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== "your_firebase_api_key_here";

    if (!isFirebaseConfigured) {
      setIsDemoMode(true);
      // Load from LocalStorage or initialize with Dummy Data
      const local = localStorage.getItem("stretto_products");
      if (local) {
        setProducts(JSON.parse(local));
      } else {
        localStorage.setItem("stretto_products", JSON.stringify(DUMMY_PRODUCTS));
        setProducts(DUMMY_PRODUCTS);
      }
      setLoadingProducts(false);
      return;
    }

    try {
      setIsDemoMode(false);
      const querySnapshot = await getDocs(collection(db, "products"));
      const list: Product[] = [];
      querySnapshot.forEach((doc) => {
        list.push(doc.data() as Product);
      });

      if (list.length === 0) {
        // Initialize Firebase with dummy products if completely empty for demonstration
        for (const item of DUMMY_PRODUCTS) {
          await setDoc(doc(db, "products", item.handle), item);
        }
        setProducts(DUMMY_PRODUCTS);
      } else {
        setProducts(list);
      }
    } catch (error) {
      console.error("Firebase read error, falling back to LocalStorage:", error);
      setIsDemoMode(true);
      const local = localStorage.getItem("stretto_products");
      if (local) {
        setProducts(JSON.parse(local));
      } else {
        localStorage.setItem("stretto_products", JSON.stringify(DUMMY_PRODUCTS));
        setProducts(DUMMY_PRODUCTS);
      }
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (userRole) {
      fetchProducts();
    }
  }, [userRole]);

  // Auth Action
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setAuthLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setUsername(data.user.username);
        setUserRole(data.user.role);
        localStorage.setItem("stretto_user", data.user.username);
        localStorage.setItem("stretto_role", data.user.role);
        setCurrentView("list");
        setLoginUser("");
        setLoginPass("");
      } else {
        setLoginError(data.error || "Error de inicio de sesión.");
      }
    } catch (err: any) {
      setLoginError("No se pudo conectar con el servidor de autenticación.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("stretto_user");
    localStorage.removeItem("stretto_role");
    setUsername(null);
    setUserRole(null);
    setCurrentView("login");
  };

  // Sorting & Filtering logic
  const handleSort = (field: keyof Product) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedAndFilteredProducts = useMemo(() => {
    let result = [...products];

    // Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((p) => {
        const val = p[searchField];
        if (val === undefined || val === null) return false;
        if (Array.isArray(val)) {
          return val.some((v) => String(v).toLowerCase().includes(query));
        }
        if (typeof val === "object") {
          return JSON.stringify(val).toLowerCase().includes(query);
        }
        return String(val).toLowerCase().includes(query);
      });
    }

    // Sort
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle nulls
      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      // Handle boolean
      if (typeof aVal === "boolean") {
        return sortAsc
          ? (aVal === bVal ? 0 : aVal ? -1 : 1)
          : (aVal === bVal ? 0 : aVal ? 1 : -1);
      }

      // Handle number
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortAsc ? aVal - bVal : bVal - aVal;
      }

      // Strings
      const strA = String(aVal).toLowerCase();
      const strB = String(bVal).toLowerCase();
      return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });

    return result;
  }, [products, searchQuery, searchField, sortField, sortAsc]);

  // Pagination calculations
  const totalItems = sortedAndFilteredProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedAndFilteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedAndFilteredProducts, currentPage, itemsPerPage]);

  // Adjust page number if it goes out of bounds due to filters
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Save Product to Firestore or LocalStorage fallback
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    // Basic Validation
    if (!editingProduct.handle.trim()) {
      alert("El handle del producto es obligatorio.");
      return;
    }
    if (!editingProduct.nombre.trim()) {
      alert("El nombre del producto es obligatorio.");
      return;
    }

    setSaveLoading(true);

    try {
      if (isDemoMode) {
        // Save in LocalStorage list
        let updatedList = [...products];
        if (isCreatingNew) {
          // Check if handle already exists
          if (products.some((p) => p.handle === editingProduct.handle)) {
            alert("Ya existe un producto con este handle.");
            setSaveLoading(false);
            return;
          }
          updatedList.push(editingProduct);
        } else {
          updatedList = updatedList.map((p) =>
            p.handle === editingProduct.handle ? editingProduct : p
          );
        }
        localStorage.setItem("stretto_products", JSON.stringify(updatedList));
        setProducts(updatedList);
      } else {
        // Firebase write
        if (isCreatingNew) {
          // Verify uniqueness of handle
          const exists = products.some((p) => p.handle === editingProduct.handle);
          if (exists) {
            alert("Ya existe un producto con este handle en Firebase.");
            setSaveLoading(false);
            return;
          }
        }
        await setDoc(doc(db, "products", editingProduct.handle), editingProduct);
        
        // Refresh products list
        await fetchProducts();
      }

      alert("Producto guardado exitosamente.");
      setCurrentView("list");
      setEditingProduct(null);
    } catch (err: any) {
      alert(`Error al guardar el producto: ${err.message}`);
    } finally {
      setSaveLoading(false);
    }
  };

  // Delete product action
  const handleDeleteProduct = async (handle: string) => {
    if (!window.confirm("¿Está seguro de que desea eliminar este producto y todas sus variantes?")) {
      return;
    }

    try {
      if (isDemoMode) {
        const updatedList = products.filter((p) => p.handle !== handle);
        localStorage.setItem("stretto_products", JSON.stringify(updatedList));
        setProducts(updatedList);
      } else {
        await deleteDoc(doc(db, "products", handle));
        await fetchProducts();
      }
      alert("Producto eliminado correctamente.");
    } catch (err: any) {
      alert(`Error al eliminar: ${err.message}`);
    }
  };

  // Edit Variant handler (expand modal / editor)
  const openEditVariant = (index: number) => {
    if (!editingProduct) return;
    setSelectedVariantIndex(index);
    setVariantForm({ ...editingProduct.variants[index] });
  };

  const openAddVariant = () => {
    setSelectedVariantIndex(-1); // -1 signifies a new variant
    setVariantForm(EMPTY_VARIANT());
  };

  const handleSaveVariant = () => {
    if (!editingProduct || !variantForm) return;

    const updatedVariants = [...editingProduct.variants];
    if (selectedVariantIndex === -1) {
      // Add new
      updatedVariants.push(variantForm);
    } else if (selectedVariantIndex !== null) {
      // Edit existing
      updatedVariants[selectedVariantIndex] = variantForm;
    }

    setEditingProduct({
      ...editingProduct,
      variants: updatedVariants
    });
    setSelectedVariantIndex(null);
    setVariantForm(null);
  };

  const handleDeleteVariant = (index: number) => {
    if (!editingProduct) return;
    if (!window.confirm("¿Eliminar esta variante?")) return;

    setEditingProduct({
      ...editingProduct,
      variants: editingProduct.variants.filter((_, idx) => idx !== index)
    });
  };

  // Shopify Synchronization Action (Admin Only)
  const handleShopifySync = async (productToSync: Product) => {
    setSyncStatus("syncing");
    setSyncLogs([]);
    setSyncError("");

    const addLocalLog = (message: string, type: "info" | "success" | "error" = "info") => {
      setSyncLogs((prev) => [...prev, { message, type }]);
    };

    try {
      addLocalLog("Conectando con la API del sitio de sincronización...", "info");
      
      const response = await fetch("/api/shopify/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: productToSync })
      });

      const data = await response.json();
      
      if (data.logs && data.logs.length > 0) {
        // Stream logs with a minor visual delay to look premium
        for (let i = 0; i < data.logs.length; i++) {
          await new Promise((res) => setTimeout(res, 300));
          setSyncLogs((prev) => [...prev, data.logs[i]]);
        }
      }

      if (response.ok && data.success) {
        setSyncStatus("done");
      } else {
        setSyncStatus("error");
        setSyncError(data.error || "Ocurrió un error al sincronizar con Shopify.");
      }
    } catch (err: any) {
      setSyncStatus("error");
      setSyncError("Error de comunicación de red al intentar sincronizar.");
    }
  };

  // Excel complete handler
  const handleExcelImportComplete = () => {
    fetchProducts();
    setCurrentView("list");
  };

  // Format COP Currency helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F9FAFB] text-slate-800 font-sans min-h-screen">
      {/* -------------------- LOGIN SCREEN -------------------- */}
      {currentView === "login" && (
        <div className="flex-1 flex items-center justify-center min-h-screen bg-slate-950 px-4 relative overflow-hidden">
          {/* Decorative glowing backdrops */}
          <div className="absolute top-0 -left-40 w-96 h-96 bg-slate-800 rounded-full blur-[120px] opacity-35" />
          <div className="absolute bottom-0 -right-40 w-96 h-96 bg-slate-800 rounded-full blur-[120px] opacity-35" />

          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 transition-all duration-500 scale-100 hover:border-slate-700">
            {/* Logo area */}
            <div className="flex flex-col items-center mb-8">
              <div className="px-4 py-2 border-2 border-white rounded mb-3 flex items-center justify-center">
                <span className="text-white font-black text-2xl tracking-[0.25em] lowercase">stretto</span>
              </div>
              <h2 className="text-sm font-semibold tracking-widest text-slate-400 uppercase mt-2">
                Products Manager
              </h2>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2 tracking-wider">
                  Usuario
                </label>
                <div className="relative flex items-center rounded-xl bg-slate-950 border border-slate-800 focus-within:border-white transition-all overflow-hidden">
                  <span className="pl-3 pr-2 text-slate-500">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    required
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder="editor / admin"
                    className="w-full py-3 pr-3 border-none focus:outline-none focus:ring-0 text-white bg-transparent text-sm placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2 tracking-wider">
                  Contraseña
                </label>
                <div className="relative flex items-center rounded-xl bg-slate-950 border border-slate-800 focus-within:border-white transition-all overflow-hidden">
                  <span className="pl-3 pr-2 text-slate-500">
                    <Lock size={16} />
                  </span>
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-3 pr-3 border-none focus:outline-none focus:ring-0 text-white bg-transparent text-sm placeholder:text-slate-600"
                  />
                </div>
              </div>

              {loginError && (
                <div className="p-3 bg-red-950/50 border border-red-900 rounded-xl text-red-400 text-xs font-medium flex items-center gap-2">
                  <AlertTriangle size={14} className="flex-shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-950 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm mt-6 cursor-pointer"
              >
                {authLoading ? (
                  <>
                    <RefreshCw className="animate-spin" size={16} />
                    <span>Verificando...</span>
                  </>
                ) : (
                  <span>Iniciar Sesión</span>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-800 text-center text-[10px] text-slate-500 font-medium tracking-wide">
              Módulo de Administración Interno Stretto Colombia
            </div>
          </div>
        </div>
      )}

      {/* -------------------- HEADER (DASHBOARD) -------------------- */}
      {currentView !== "login" && (
        <>
          <header className="bg-slate-950 text-white shadow-md border-b border-slate-900 sticky top-0 z-40 transition-all">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
              {/* Brand logo */}
              <div
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => {
                  setEditingProduct(null);
                  setCurrentView("list");
                }}
              >
                <div className="px-2.5 py-0.5 border border-white rounded flex items-center justify-center">
                  <span className="text-white font-bold text-lg tracking-[0.2em] lowercase">stretto</span>
                </div>
                <div className="h-4 w-px bg-slate-800" />
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 hidden sm:inline">
                  Products Portal
                </span>
              </div>

              {/* User details & logout */}
              <div className="flex items-center gap-4">
                {isDemoMode && (
                  <span className="px-2.5 py-1 bg-amber-950 text-amber-400 border border-amber-900 rounded-full text-[10px] font-bold tracking-wide flex items-center gap-1.5 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Modo Local (Demo)
                  </span>
                )}

                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-xs font-bold text-slate-200">{username}</span>
                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">
                    {userRole === "admin" ? "Administrador" : "Editor"}
                  </span>
                </div>

                <div className="h-6 w-px bg-slate-800 hidden sm:block" />

                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-slate-900 hover:text-red-400 rounded-xl transition text-slate-400 flex items-center gap-1.5 cursor-pointer text-xs font-bold"
                  title="Cerrar sesión"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* -------------------- PRODUCT LIST VIEW -------------------- */}
            {currentView === "list" && (
              <div className="space-y-6">
                {/* Dashboard summary / Quick actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Catálogo de Productos</h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Gestiona la información y variantes de productos en Firebase
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setCurrentView("excel")}
                      className="px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold rounded-xl flex items-center gap-2 shadow-sm transition cursor-pointer"
                    >
                      <FileSpreadsheet size={16} className="text-emerald-600" />
                      <span>Cargar Excel</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsCreatingNew(true);
                        setEditingProduct(EMPTY_PRODUCT());
                        setCurrentView("edit");
                      }}
                      className="px-4 py-2.5 bg-slate-950 hover:bg-slate-900 text-white text-sm font-semibold rounded-xl flex items-center gap-2 shadow-sm hover:shadow transition cursor-pointer"
                    >
                      <Plus size={16} />
                      <span>Nuevo Producto</span>
                    </button>
                  </div>
                </div>

                {/* Filters, search, entries-per-page Bento-style Row */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 flex flex-col sm:flex-row gap-3">
                    {/* Search Field Dropdown */}
                    <div className="relative">
                      <select
                        value={searchField}
                        onChange={(e) => setSearchField(e.target.value as keyof Product)}
                        className="w-full sm:w-44 pl-3 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition appearance-none"
                      >
                        <option value="nombre">Buscar por: Nombre</option>
                        <option value="handle">Buscar por: Handle</option>
                        <option value="sku">Buscar por: SKU</option>
                        <option value="productCategory">Buscar por: Categoría</option>
                        <option value="type">Buscar por: Tipo</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-3.5 pointer-events-none text-slate-500" />
                    </div>

                    {/* Search input */}
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="Buscar producto..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                        className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white text-slate-800"
                      />
                      <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-2">
                      <span>Ver:</span>
                      <select
                        value={itemsPerPage}
                        onChange={(e) => {
                          setItemsPerPage(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                        className="px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-black"
                      >
                        <option value={5}>5 filas</option>
                        <option value={10}>10 filas</option>
                        <option value={20}>20 filas</option>
                        <option value={50}>50 filas</option>
                      </select>
                    </div>

                    <div>
                      Mostrando {Math.min(totalItems, (currentPage - 1) * itemsPerPage + 1)} -{" "}
                      {Math.min(totalItems, currentPage * itemsPerPage)} de {totalItems}
                    </div>
                  </div>
                </div>

                {/* Table Bento Container */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  {loadingProducts ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-3">
                      <RefreshCw className="animate-spin text-slate-400" size={32} />
                      <span className="text-sm font-medium text-slate-500">Cargando catálogo...</span>
                    </div>
                  ) : paginatedProducts.length === 0 ? (
                    <div className="py-20 text-center flex flex-col items-center justify-center max-w-md mx-auto">
                      <div className="p-3 bg-slate-100 text-slate-500 rounded-full mb-3">
                        <FolderOpen size={24} />
                      </div>
                      <h3 className="text-base font-bold text-slate-900">Catálogo Vacío</h3>
                      <p className="text-xs text-slate-500 mt-1 mb-6">
                        No se encontraron productos en la base de datos que coincidan con la búsqueda. Puedes añadir productos manualmente o importar un archivo Excel.
                      </p>
                      <button
                        onClick={() => setCurrentView("excel")}
                        className="px-4 py-2 bg-slate-950 text-white font-semibold text-xs rounded-lg hover:bg-slate-900 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileSpreadsheet size={14} />
                        <span>Cargar desde Excel</span>
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold select-none">
                            <th
                              onClick={() => handleSort("handle")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Handle</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th
                              onClick={() => handleSort("nombre")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Nombre</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th
                              onClick={() => handleSort("productCategory")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Categoría</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th
                              onClick={() => handleSort("type")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <div className="flex items-center gap-1">
                                <span>Tipo</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th
                              onClick={() => handleSort("published")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors text-center"
                            >
                              <div className="flex items-center justify-center gap-1">
                                <span>Publicado</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th
                              onClick={() => handleSort("precio")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors text-right"
                            >
                              <div className="flex items-center justify-end gap-1">
                                <span>Precio</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th
                              onClick={() => handleSort("inventario")}
                              className="px-6 py-3.5 cursor-pointer hover:bg-slate-100 hover:text-slate-900 transition-colors text-center"
                            >
                              <div className="flex items-center justify-center gap-1">
                                <span>Inventario</span>
                                <ArrowUpDown size={13} className="opacity-70" />
                              </div>
                            </th>
                            <th className="px-6 py-3.5 text-center">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {paginatedProducts.map((product) => (
                            <tr
                              key={product.handle}
                              onClick={() => {
                                setIsCreatingNew(false);
                                setEditingProduct({ ...product });
                                setCurrentView("edit");
                              }}
                              className="hover:bg-slate-50/70 transition cursor-pointer group"
                            >
                              <td className="px-6 py-4 font-mono text-xs text-slate-500 max-w-[150px] truncate">
                                {product.handle}
                              </td>
                              <td className="px-6 py-4">
                                <div className="font-semibold text-slate-900 group-hover:text-black">
                                  {product.nombre}
                                </div>
                                {product.variants && product.variants.length > 0 && (
                                  <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-slate-100 border border-slate-200 text-[10px] text-slate-500 font-bold rounded">
                                    +{product.variants.length} variantes
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-slate-600 font-medium">
                                {product.productCategory || "—"}
                              </td>
                              <td className="px-6 py-4 text-slate-600">{product.type || "—"}</td>
                              <td className="px-6 py-4 text-center">
                                {product.published ? (
                                  <span className="inline-flex px-2 py-0.5 text-xs font-semibold leading-5 text-emerald-800 bg-emerald-100 border border-emerald-200 rounded-full">
                                    Activo
                                  </span>
                                ) : (
                                  <span className="inline-flex px-2 py-0.5 text-xs font-semibold leading-5 text-slate-800 bg-slate-100 border border-slate-200 rounded-full">
                                    Borrador
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-slate-900">
                                {formatCurrency(product.precio)}
                              </td>
                              <td className="px-6 py-4 text-center font-medium">
                                <span
                                  className={
                                    product.inventario === 0
                                      ? "text-red-600 font-bold"
                                      : product.inventario <= 5
                                      ? "text-amber-600 font-bold"
                                      : "text-slate-900"
                                  }
                                >
                                  {product.inventario}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => {
                                      setIsCreatingNew(false);
                                      setEditingProduct({ ...product });
                                      setCurrentView("edit");
                                    }}
                                    className="p-1.5 hover:bg-slate-100 hover:text-black rounded text-slate-500 transition"
                                    title="Editar producto"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(product.handle)}
                                    className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded text-slate-400 transition"
                                    title="Eliminar producto"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Pagination footer */}
                  {totalPages > 1 && (
                    <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
                      <button
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-xs font-bold text-slate-700 rounded-lg flex items-center gap-1 transition cursor-pointer"
                      >
                        <ChevronLeft size={14} />
                        <span>Anterior</span>
                      </button>
                      <span className="text-xs text-slate-500 font-semibold">
                        Página {currentPage} de {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 text-xs font-bold text-slate-700 rounded-lg flex items-center gap-1 transition cursor-pointer"
                      >
                        <span>Siguiente</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* -------------------- EXCEL UPLOAD VIEW -------------------- */}
            {currentView === "excel" && (
              <div className="space-y-6 max-w-4xl mx-auto">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setCurrentView("list")}
                    className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-100 bg-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition text-slate-700 cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                    <span>Volver a la Lista</span>
                  </button>
                </div>
                <ExcelUploader onImportComplete={handleExcelImportComplete} isDemoMode={isDemoMode} />
              </div>
            )}

            {/* -------------------- PRODUCT EDIT VIEW -------------------- */}
            {currentView === "edit" && editingProduct && (
              <form onSubmit={handleSaveProduct} className="space-y-8 animate-fade-in">
                {/* Sticky Sub-Header with Back / Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(null);
                        setCurrentView("list");
                      }}
                      className="p-2 border border-slate-200 bg-white hover:bg-slate-100 rounded-xl transition text-slate-700 cursor-pointer"
                      title="Volver"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <div>
                      <h1 className="text-xl font-black text-slate-900 tracking-tight">
                        {isCreatingNew ? "Crear Nuevo Producto" : "Editar Producto"}
                      </h1>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono">
                        {isCreatingNew ? "Nuevo registro" : `ID / Handle: ${editingProduct.handle}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Shopify Sync Button: Only visible to Administrator */}
                    {userRole === "admin" && !isCreatingNew && (
                      <button
                        type="button"
                        onClick={() => handleShopifySync(editingProduct)}
                        className="px-4 py-2.5 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 font-bold text-sm rounded-xl flex items-center gap-2 transition cursor-pointer"
                      >
                        <RefreshCw size={16} />
                        <span>Sincronizar Shopify</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={saveLoading}
                      className="px-5 py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-bold text-sm rounded-xl shadow hover:shadow-md transition flex items-center gap-2 cursor-pointer"
                    >
                      {saveLoading ? (
                        <>
                          <RefreshCw className="animate-spin" size={16} />
                          <span>Guardando...</span>
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          <span>Guardar Datos</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Bento Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* LEFT / MAIN COLUMN (2 spans on desktop) */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* CARD 1: Datos Generales */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Sliders size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Datos Generales
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">Handle / Identificador</label>
                          <input
                            type="text"
                            required
                            disabled={!isCreatingNew}
                            value={editingProduct.handle}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                handle: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "-")
                              })
                            }
                            placeholder="ej: griferia-lavamanos-verona-cromo"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 disabled:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                          />
                          {isCreatingNew && (
                            <span className="text-[10px] text-slate-400">
                              El handle se autolimpia a minúsculas y guiones. Es único y no modificable tras guardar.
                            </span>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">Nombre del Producto</label>
                          <input
                            type="text"
                            required
                            value={editingProduct.nombre}
                            onChange={(e) => setEditingProduct({ ...editingProduct, nombre: e.target.value })}
                            placeholder="Nombre del producto"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">SKU Principal</label>
                          <input
                            type="text"
                            value={editingProduct.sku}
                            onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                            placeholder="SKU"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">Categoría (Product Category)</label>
                          <input
                            type="text"
                            value={editingProduct.productCategory}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, productCategory: e.target.value })
                            }
                            placeholder="Ej: Grifería de Baño"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">Tipo de Producto (Type)</label>
                          <input
                            type="text"
                            value={editingProduct.type}
                            onChange={(e) => setEditingProduct({ ...editingProduct, type: e.target.value })}
                            placeholder="Ej: Monocontrol"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">Proveedor (Vendor)</label>
                          <input
                            type="text"
                            value={editingProduct.vendor}
                            onChange={(e) => setEditingProduct({ ...editingProduct, vendor: e.target.value })}
                            placeholder="Stretto"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-slate-500">Código Grupo (CodigoGrupo)</label>
                          <input
                            type="number"
                            min="0"
                            max="99999"
                            value={editingProduct.codigoGrupo || 0}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                codigoGrupo: Math.min(99999, Math.max(0, parseInt(e.target.value, 10) || 0))
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* CARD 2: Descripción (Visual Editor WYSIWYG) */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Eye size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Descripción Detallada
                        </h3>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-500">Descripción HTML</label>
                        <WysiwygEditor
                          value={editingProduct.descripcion}
                          onChange={(html) => setEditingProduct({ ...editingProduct, descripcion: html })}
                        />
                      </div>
                    </div>

                    {/* CARD 3: Variantes Accordion & List */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <div className="p-1 bg-slate-100 rounded text-slate-700">
                            <Sparkles size={16} />
                          </div>
                          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                            Variantes del Producto
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={openAddVariant}
                          className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 rounded-lg flex items-center gap-1 transition"
                        >
                          <Plus size={14} />
                          <span>Añadir Variante</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {editingProduct.variants.length === 0 ? (
                          <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50 text-slate-400">
                            <span className="text-xs">
                              Este producto no cuenta con variantes adicionales. Toda la venta se realiza con la variante raíz.
                            </span>
                          </div>
                        ) : (
                          editingProduct.variants.map((v, index) => (
                            <div
                              key={index}
                              className="border border-slate-200 rounded-xl p-3 bg-white hover:border-slate-300 transition flex items-center justify-between"
                            >
                              <div className="space-y-1 min-w-0 flex-1 pr-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold font-mono text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                                    SKU: {v.sku || "N/A"}
                                  </span>
                                  {v.nombre_opcion_producto_1 && (
                                    <span className="text-xs font-medium text-slate-500">
                                      {v.nombre_opcion_producto_1}
                                    </span>
                                  )}
                                  {v.nombre_opcion_producto_2 && (
                                    <span className="text-xs font-medium text-slate-500">
                                      / {v.nombre_opcion_producto_2}
                                    </span>
                                  )}
                                </div>
                                <div className="flex gap-4 text-xs mt-1">
                                  <span>
                                    Precio: <strong className="text-slate-900">{formatCurrency(v.precio)}</strong>
                                  </span>
                                  <span>
                                    Inventario:{" "}
                                    <strong
                                      className={v.inventario === 0 ? "text-red-600" : "text-slate-950"}
                                    >
                                      {v.inventario}
                                    </strong>
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditVariant(index)}
                                  className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-black rounded transition text-xs font-bold flex items-center gap-1"
                                >
                                  <Edit3 size={14} />
                                  <span>Editar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVariant(index)}
                                  className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition"
                                  title="Eliminar"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN (1 span on desktop) */}
                  <div className="space-y-6">
                    {/* CARD 4: Precios */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Tags size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Precios y Stock
                        </h3>
                      </div>

                      <div className="space-y-3.5">
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-500">Precio de Venta</label>
                          <PriceInput
                            value={editingProduct.precio}
                            onChange={(val) => setEditingProduct({ ...editingProduct, precio: val })}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-500">Precio Comparación (Antes)</label>
                          <PriceInput
                            value={editingProduct.variantCompareAtPrice}
                            onChange={(val) =>
                              setEditingProduct({ ...editingProduct, variantCompareAtPrice: val })
                            }
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-500">Inventario Inicial</label>
                          <input
                            type="number"
                            min="0"
                            max="99999"
                            value={editingProduct.inventario || 0}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                inventario: Math.min(99999, Math.max(0, parseInt(e.target.value, 10) || 0))
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    {/* CARD 5: Configuración de Impuestos y Publicación */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Info size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Visibilidad y Cobro
                        </h3>
                      </div>

                      <div className="space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={editingProduct.published}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, published: e.target.checked })
                            }
                            className="w-4 h-4 rounded text-black border-slate-300 focus:ring-black focus:ring-2 accent-slate-900 cursor-pointer"
                          />
                          <div>
                            <span className="text-sm font-semibold text-slate-900 group-hover:text-black">
                              Publicado en Tienda
                            </span>
                            <p className="text-[10px] text-slate-500">Disponible para clientes finales</p>
                          </div>
                        </label>

                        <label className="flex items-center gap-3 cursor-pointer group pt-2 border-t border-slate-50">
                          <input
                            type="checkbox"
                            checked={editingProduct.variantTaxable}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, variantTaxable: e.target.checked })
                            }
                            className="w-4 h-4 rounded text-black border-slate-300 focus:ring-black focus:ring-2 accent-slate-900 cursor-pointer"
                          />
                          <div>
                            <span className="text-sm font-semibold text-slate-900 group-hover:text-black">
                              Variante con Impuestos (Taxable)
                            </span>
                            <p className="text-[10px] text-slate-500">Aplica impuestos según país de origen</p>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* CARD 6: Dimensiones y Logística */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Maximize2 size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Logística y Envío
                        </h3>
                      </div>

                      <div className="space-y-3.5">
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-500">Peso en Gramos (10 - 1.000.000)</label>
                          <input
                            type="number"
                            min="10"
                            max="1000000"
                            value={editingProduct.variantGrams || 10}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                variantGrams: Math.min(1000000, Math.max(10, parseInt(e.target.value, 10) || 10))
                              })
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                          />
                        </div>

                        {/* Custom Measures */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500">Largo (cm)</label>
                            <input
                              type="number"
                              step="0.1"
                              min="1"
                              max="99999"
                              value={editingProduct.custom.length}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  custom: {
                                    ...editingProduct.custom,
                                    length: Math.min(99999, Math.max(1, parseFloat(e.target.value) || 1))
                                  }
                                })
                              }
                              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500">Ancho (cm)</label>
                            <input
                              type="number"
                              step="0.1"
                              min="1"
                              max="99999"
                              value={editingProduct.custom.width}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  custom: {
                                    ...editingProduct.custom,
                                    width: Math.min(99999, Math.max(1, parseFloat(e.target.value) || 1))
                                  }
                                })
                              }
                              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500">Alto (cm)</label>
                            <input
                              type="number"
                              step="0.1"
                              min="1"
                              max="99999"
                              value={editingProduct.custom.height}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  custom: {
                                    ...editingProduct.custom,
                                    height: Math.min(99999, Math.max(1, parseFloat(e.target.value) || 1))
                                  }
                                })
                              }
                              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                            />
                          </div>
                        </div>

                        {/* Estibas */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500">Estiba Mín (0-99)</label>
                            <input
                              type="number"
                              min="0"
                              max="99"
                              value={editingProduct.cantidad_estiba_min || 0}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  cantidad_estiba_min: Math.min(99, Math.max(0, parseInt(e.target.value, 10) || 0))
                                })
                              }
                              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-xs font-bold text-slate-500">Estiba Máx (0-99)</label>
                            <input
                              type="number"
                              min="0"
                              max="99"
                              value={editingProduct.cantidad_estiba_max || 0}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  cantidad_estiba_max: Math.min(99, Math.max(0, parseInt(e.target.value, 10) || 0))
                                })
                              }
                              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CARD 7: Imágenes */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <ImageIcon size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Galería de Imágenes
                        </h3>
                      </div>
                      <ImageManager
                        urls={editingProduct.url_imagen_producto || []}
                        onChange={(urls) => setEditingProduct({ ...editingProduct, url_imagen_producto: urls })}
                      />
                    </div>

                    {/* CARD 8: Etiquetas */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Tags size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Etiquetas / Tags
                        </h3>
                      </div>
                      <TagInput
                        tags={editingProduct.tags || []}
                        onChange={(tags) => setEditingProduct({ ...editingProduct, tags })}
                      />
                    </div>

                    {/* CARD 9: Opciones del Producto */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Sliders size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Atributos / Opciones Raíz
                        </h3>
                      </div>

                      <div className="space-y-4">
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                          <h4 className="font-bold text-slate-800">Opción del Producto #1</h4>
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="Nombre de la opción (ej: Cromo)"
                                value={editingProduct.nombre_opcion_producto_1}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    nombre_opcion_producto_1: e.target.value
                                  })
                                }
                                className="px-2 py-1.5 border border-slate-200 rounded bg-white"
                              />
                              <input
                                type="text"
                                placeholder="Tipo de opción (ej: Color)"
                                value={editingProduct.tipo_opcion_producto_1}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    tipo_opcion_producto_1: e.target.value
                                  })
                                }
                                className="px-2 py-1.5 border border-slate-200 rounded bg-white"
                              />
                            </div>
                            <textarea
                              placeholder="Descripción detallada de la opción"
                              value={editingProduct.descripcion_opcion_producto_1}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  descripcion_opcion_producto_1: e.target.value
                                })
                              }
                              className="w-full px-2 py-1.5 border border-slate-200 rounded bg-white h-12"
                            />
                          </div>
                        </div>

                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
                          <h4 className="font-bold text-slate-800">Opción del Producto #2</h4>
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="Nombre de la opción (ej: Mediana)"
                                value={editingProduct.nombre_opcion_producto_2}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    nombre_opcion_producto_2: e.target.value
                                  })
                                }
                                className="px-2 py-1.5 border border-slate-200 rounded bg-white"
                              />
                              <input
                                type="text"
                                placeholder="Tipo de opción (ej: Medida)"
                                value={editingProduct.tipo_opcion_producto_2}
                                onChange={(e) =>
                                  setEditingProduct({
                                    ...editingProduct,
                                    tipo_opcion_producto_2: e.target.value
                                  })
                                }
                                className="px-2 py-1.5 border border-slate-200 rounded bg-white"
                              />
                            </div>
                            <textarea
                              placeholder="Descripción detallada de la opción"
                              value={editingProduct.descripcion_opcion_producto_2}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  descripcion_opcion_producto_2: e.target.value
                                })
                              }
                              className="w-full px-2 py-1.5 border border-slate-200 rounded bg-white h-12"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CARD 10: Información Adicional */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <div className="p-1 bg-slate-100 rounded text-slate-700">
                          <Info size={16} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Información Adicional (1 a 4)
                        </h3>
                      </div>

                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                        {[1, 2, 3, 4].map((num) => {
                          const titleKey = `titulo_info_adicional_${num}` as keyof Product;
                          const descKey = `descripcion_info_adicional_${num}` as keyof Product;

                          return (
                            <div key={num} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                              <span className="font-bold text-slate-600 uppercase tracking-wider text-[10px]">
                                Info Adicional #{num}
                              </span>
                              <input
                                type="text"
                                placeholder={`Título info adicional ${num}`}
                                value={(editingProduct[titleKey] as string) || ""}
                                onChange={(e) =>
                                  setEditingProduct({ ...editingProduct, [titleKey]: e.target.value })
                                }
                                className="w-full px-2 py-1.5 border border-slate-200 rounded bg-white"
                              />
                              <textarea
                                placeholder={`Descripción info adicional ${num}`}
                                value={(editingProduct[descKey] as string) || ""}
                                onChange={(e) =>
                                  setEditingProduct({ ...editingProduct, [descKey]: e.target.value })
                                }
                                className="w-full px-2 py-1.5 border border-slate-200 rounded bg-white h-12"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </main>

          {/* -------------------- FOOTER -------------------- */}
          <footer className="bg-slate-950 text-slate-400 py-6 border-t border-slate-900 text-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-white font-bold tracking-widest lowercase">stretto</span>
                <span>• © {new Date().getFullYear()} Todos los derechos reservados.</span>
              </div>
              <div className="flex gap-4">
                <a
                  href="https://www.strettocolombia.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  Sitio Oficial
                </a>
                <span>|</span>
                <span className="text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                  Powered by Firebase & Shopify API
                </span>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* -------------------- VARIANT MODAL EDITOR -------------------- */}
      {variantForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="bg-slate-950 text-white p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider">
                  {selectedVariantIndex === -1 ? "Crear Variante" : "Editar Variante"}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Campos y características asociadas a la variante del producto
                </p>
              </div>
              <button
                onClick={() => {
                  setVariantForm(null);
                  setSelectedVariantIndex(null);
                }}
                className="p-1 hover:bg-slate-800 rounded transition text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500">SKU de la Variante</label>
                  <input
                    type="text"
                    required
                    value={variantForm.sku}
                    onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
                    placeholder="ej: STR-VER-CR-ALTO"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500">Inventario / Stock</label>
                  <input
                    type="number"
                    min="0"
                    max="99999"
                    value={variantForm.inventario}
                    onChange={(e) =>
                      setVariantForm({
                        ...variantForm,
                        inventario: Math.min(99999, Math.max(0, parseInt(e.target.value, 10) || 0))
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500">Precio Variante</label>
                  <PriceInput value={variantForm.precio} onChange={(val) => setVariantForm({ ...variantForm, precio: val })} />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500">Precio Comparación (Antes)</label>
                  <PriceInput
                    value={variantForm.variantCompareAtPrice}
                    onChange={(val) => setVariantForm({ ...variantForm, variantCompareAtPrice: val })}
                  />
                </div>
              </div>

              {/* Variant options */}
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Opciones Específicas</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="space-y-2 col-span-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Opción Variante #1
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Nombre de la opción (ej: Cromo Alto)"
                        value={variantForm.nombre_opcion_producto_1}
                        onChange={(e) => setVariantForm({ ...variantForm, nombre_opcion_producto_1: e.target.value })}
                        className="px-2 py-1.5 text-xs border border-slate-200 rounded bg-white"
                      />
                      <input
                        type="text"
                        placeholder="Tipo de opción (ej: Color)"
                        value={variantForm.tipo_opcion_producto_1}
                        onChange={(e) => setVariantForm({ ...variantForm, tipo_opcion_producto_1: e.target.value })}
                        className="px-2 py-1.5 text-xs border border-slate-200 rounded bg-white"
                      />
                    </div>
                    <textarea
                      placeholder="Descripción de la opción"
                      value={variantForm.descripcion_opcion_producto_1}
                      onChange={(e) => setVariantForm({ ...variantForm, descripcion_opcion_producto_1: e.target.value })}
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded bg-white h-12"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="space-y-2 col-span-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Opción Variante #2
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Nombre de la opción (ej: Grande)"
                        value={variantForm.nombre_opcion_producto_2}
                        onChange={(e) => setVariantForm({ ...variantForm, nombre_opcion_producto_2: e.target.value })}
                        className="px-2 py-1.5 text-xs border border-slate-200 rounded bg-white"
                      />
                      <input
                        type="text"
                        placeholder="Tipo de opción (ej: Tamaño)"
                        value={variantForm.tipo_opcion_producto_2}
                        onChange={(e) => setVariantForm({ ...variantForm, tipo_opcion_producto_2: e.target.value })}
                        className="px-2 py-1.5 text-xs border border-slate-200 rounded bg-white"
                      />
                    </div>
                    <textarea
                      placeholder="Descripción de la opción"
                      value={variantForm.descripcion_opcion_producto_2}
                      onChange={(e) => setVariantForm({ ...variantForm, descripcion_opcion_producto_2: e.target.value })}
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded bg-white h-12"
                    />
                  </div>
                </div>
              </div>

              {/* Variant info adicional */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Información Adicional Específica</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((num) => {
                    const titleKey = `titulo_info_adicional_${num}` as keyof Variant;
                    const descKey = `descripcion_info_adicional_${num}` as keyof Variant;

                    return (
                      <div key={num} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                        <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">
                          Info Adicional #{num}
                        </span>
                        <input
                          type="text"
                          placeholder="Título de información"
                          value={variantForm[titleKey] || ""}
                          onChange={(e) => setVariantForm({ ...variantForm, [titleKey]: e.target.value })}
                          className="w-full px-2 py-1 border border-slate-200 rounded bg-white"
                        />
                        <textarea
                          placeholder="Contenido descriptivo"
                          value={variantForm[descKey] || ""}
                          onChange={(e) => setVariantForm({ ...variantForm, [descKey]: e.target.value })}
                          className="w-full px-2 py-1 border border-slate-200 rounded bg-white h-10"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setVariantForm(null);
                  setSelectedVariantIndex(null);
                }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveVariant}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white text-sm font-semibold rounded-xl shadow transition"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- SHOPIFY SYNC LOG MODAL -------------------- */}
      {syncStatus !== "idle" && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-white flex flex-col max-h-[480px]">
            {/* Header */}
            <div className="p-4 border-b border-slate-900 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <RefreshCw className={syncStatus === "syncing" ? "animate-spin text-sky-400" : "text-emerald-400"} size={18} />
                <span className="font-bold text-sm uppercase tracking-wider">
                  Sincronización con Shopify
                </span>
              </div>
              {syncStatus !== "syncing" && (
                <button
                  onClick={() => setSyncStatus("idle")}
                  className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Logs Area */}
            <div className="p-4 flex-1 overflow-y-auto font-mono text-xs space-y-2 bg-slate-900/50">
              {syncLogs.length === 0 && (
                <span className="text-slate-500 italic">Iniciando protocolo de sincronización...</span>
              )}
              {syncLogs.map((log, index) => (
                <div
                  key={index}
                  className={`flex gap-2 leading-relaxed animate-fade-in ${
                    log.type === "success"
                      ? "text-emerald-400"
                      : log.type === "error"
                      ? "text-red-400"
                      : "text-slate-300"
                  }`}
                >
                  <span className="text-slate-600 select-none">[{new Date().toLocaleTimeString()}]</span>
                  <span>{log.message}</span>
                </div>
              ))}
            </div>

            {/* Action footer */}
            <div className="p-4 border-t border-slate-900 bg-slate-950 flex items-center justify-between flex-shrink-0 text-xs">
              <div>
                {syncStatus === "syncing" && (
                  <span className="text-sky-400 font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-sky-400 rounded-full animate-ping" />
                    Enviando cambios...
                  </span>
                )}
                {syncStatus === "done" && (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle size={14} />
                    Completado
                  </span>
                )}
                {syncStatus === "error" && (
                  <span className="text-red-400 font-bold flex items-center gap-1">
                    <AlertTriangle size={14} />
                    Error: {syncError}
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={syncStatus === "syncing"}
                onClick={() => setSyncStatus("idle")}
                className="px-4 py-2 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-950 font-bold rounded-xl transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
