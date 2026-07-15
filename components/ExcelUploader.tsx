"use client";

import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { doc, setDoc, collection, getDocs, query, limit, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface ExcelUploaderProps {
  onImportComplete: () => void;
  isDemoMode?: boolean;
}

export default function ExcelUploader({ onImportComplete, isDemoMode = false }: ExcelUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [parsedProducts, setParsedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [status, setStatus] = useState<"idle" | "parsed" | "uploading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [uploadLogs, setUploadLogs] = useState<Array<{ message: string; type: "info" | "success" | "error" | "verbose" }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const parseBool = (val: any): boolean => {
    if (val === undefined || val === null) return false;
    const str = String(val).toLowerCase().trim();
    return str === "true" || str === "1" || str === "si" || str === "yes" || str === "verdadero" || str === "sí";
  };

  const parseNum = (val: any, min: number, max: number, decimals: number = 0): number => {
    if (val === undefined || val === null) return min;
    const str = String(val).replace(/[^0-9.-]/g, "");
    let num = parseFloat(str);
    if (isNaN(num)) return min;
    if (decimals === 0) {
      num = Math.round(num);
    } else {
      num = parseFloat(num.toFixed(decimals));
    }
    if (num < min) num = min;
    if (num > max) num = max;
    return num;
  };

  const parseStringArray = (val: any): string[] => {
    if (!val) return [];
    if (Array.isArray(val)) return val.map(v => String(v).trim()).filter(Boolean);
    return String(val)
      .split(/[,;\n]/)
      .map(v => v.trim())
      .filter(Boolean);
  };

  const processFile = async (file: File) => {
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          if (!data) throw new Error("No se pudieron leer los datos del archivo.");

          const workbook = XLSX.read(data, { type: "array" });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonRows = XLSX.utils.sheet_to_json(worksheet);

          if (jsonRows.length === 0) {
            throw new Error("El archivo Excel está vacío.");
          }

          const productsMap: { [handle: string]: any } = {};

          jsonRows.forEach((row: any) => {
            // Find the handle column (flexible casing)
            const handleKey = Object.keys(row).find(
              (k) => k.toLowerCase().replace(/[^a-z]/g, "") === "handle"
            );
            if (!handleKey) return;

            const handle = String(row[handleKey]).trim();
            if (!handle) return;

            const getVal = (possibleNames: string[]) => {
              const key = Object.keys(row).find((k) =>
                possibleNames.includes(k.toLowerCase().trim())
              );
              return key !== undefined ? row[key] : null;
            };

            const sku = String(getVal(["sku"]) || "").trim();
            const precio = parseNum(getVal(["precio", "price"]), 0, 20000000);
            const variantCompareAtPrice = parseNum(
              getVal(["variant compare at price", "compare at price", "precio de comparacion", "precio comparacion"]),
              0,
              20000000
            );
            const inventario = parseNum(getVal(["inventario", "stock", "inventory", "cantidad"]), 0, 99999);

            const nombre_opcion_producto_1 = String(getVal(["nombre_opcion_producto_1", "nombre_opcion_1"]) || "").trim();
            const tipo_opcion_producto_1 = String(getVal(["tipo_opcion_producto_1", "tipo_opcion_1"]) || "").trim();
            const descripcion_opcion_producto_1 = String(
              getVal(["descripcion_opcion_producto_1", "descripcion_opcion_1"]) || ""
            ).trim();

            const nombre_opcion_producto_2 = String(getVal(["nombre_opcion_producto_2", "nombre_opcion_2"]) || "").trim();
            const tipo_opcion_producto_2 = String(getVal(["tipo_opcion_producto_2", "tipo_opcion_2"]) || "").trim();
            const descripcion_opcion_producto_2 = String(
              getVal(["descripcion_opcion_producto_2", "descripcion_opcion_2"]) || ""
            ).trim();

            const titulo_info_adicional_1 = String(getVal(["titulo_info_adicional_1"]) || "").trim();
            const descripcion_info_adicional_1 = String(getVal(["descripcion_info_adicional_1"]) || "").trim();

            const titulo_info_adicional_2 = String(getVal(["titulo_info_adicional_2"]) || "").trim();
            const descripcion_info_adicional_2 = String(getVal(["descripcion_info_adicional_2"]) || "").trim();

            const titulo_info_adicional_3 = String(getVal(["titulo_info_adicional_3"]) || "").trim();
            const descripcion_info_adicional_3 = String(getVal(["descripcion_info_adicional_3"]) || "").trim();

            const titulo_info_adicional_4 = String(getVal(["titulo_info_adicional_4"]) || "").trim();
            const descripcion_info_adicional_4 = String(getVal(["descripcion_info_adicional_4"]) || "").trim();

            if (!productsMap[handle]) {
              // Main product (first variant is at the root)
              const productCategory = String(
                getVal(["product category", "categoría de producto", "categoria", "categoría"]) || ""
              ).trim();
              const type = String(getVal(["type", "tipo"]) || "").trim();
              const nombre = String(getVal(["nombre", "name", "titulo", "title"]) || "").trim();
              const vendor = String(getVal(["vendor", "proveedor", "marca"]) || "").trim();
              const published = parseBool(getVal(["published", "publicado", "activo"]));
              const variantTaxable = parseBool(getVal(["variant taxable", "impuestos", "taxable", "iva"]));
              const variantGrams = parseNum(getVal(["variant grams", "gramos", "peso"]), 10, 1000000);
              const codigoGrupo = parseNum(getVal(["codigogrupo", "codigo grupo", "código de grupo"]), 0, 99999);
              const descripcion = String(getVal(["descripcion", "descripción", "description"]) || "").trim();
              const url_imagen_producto = parseStringArray(
                getVal(["url_imagen_producto", "imagenes", "imágenes", "images", "url imagen"])
              );

              // Custom measures
              const custom_length = parseNum(getVal(["custom.length", "largo", "longitud"]), 1, 99999, 1);
              const custom_width = parseNum(getVal(["custom.width", "ancho", "anchura"]), 1, 99999, 1);
              const custom_height = parseNum(getVal(["custom.height", "alto", "altura"]), 1, 99999, 1);

              const cantidad_estiba_min = parseNum(
                getVal(["cantidad estiba min", "estiba min", "estiba minima"]),
                0,
                99
              );
              const cantidad_estiba_max = parseNum(
                getVal(["cantidad estiba max", "estiba max", "estiba maxima"]),
                0,
                99
              );
              const tags = parseStringArray(getVal(["tags", "etiquetas"]));

              productsMap[handle] = {
                handle,
                sku,
                productCategory,
                type,
                nombre: nombre || handle, // Fallback if name is empty
                vendor,
                published,
                variantTaxable,
                variantGrams,
                variantCompareAtPrice,
                codigoGrupo,
                descripcion,
                precio,
                url_imagen_producto,
                inventario,
                nombre_opcion_producto_1,
                tipo_opcion_producto_1,
                descripcion_opcion_producto_1,
                nombre_opcion_producto_2,
                tipo_opcion_producto_2,
                descripcion_opcion_producto_2,
                titulo_info_adicional_1,
                descripcion_info_adicional_1,
                titulo_info_adicional_2,
                descripcion_info_adicional_2,
                titulo_info_adicional_3,
                descripcion_info_adicional_3,
                titulo_info_adicional_4,
                descripcion_info_adicional_4,
                custom: {
                  length: custom_length,
                  width: custom_width,
                  height: custom_height,
                },
                cantidad_estiba_min,
                cantidad_estiba_max,
                tags,
                variants: [],
              };
            } else {
              // Additional variants: only gather specific columns, ignore others
              productsMap[handle].variants.push({
                sku,
                variantCompareAtPrice,
                precio,
                inventario,
                nombre_opcion_producto_1,
                tipo_opcion_producto_1,
                descripcion_opcion_producto_1,
                nombre_opcion_producto_2,
                tipo_opcion_producto_2,
                descripcion_opcion_producto_2,
                titulo_info_adicional_1,
                descripcion_info_adicional_1,
                titulo_info_adicional_2,
                descripcion_info_adicional_2,
                titulo_info_adicional_3,
                descripcion_info_adicional_3,
                titulo_info_adicional_4,
                descripcion_info_adicional_4,
              });
            }
          });

          const list = Object.values(productsMap);
          setParsedProducts(list);
          setStatus("parsed");
        } catch (err: any) {
          setErrorMessage(`Error al procesar el Excel: ${err.message}`);
          setStatus("error");
        } finally {
          setLoading(false);
        }
      };

      reader.readAsArrayBuffer(file);
    } catch (err: any) {
      setErrorMessage(`Error al leer archivo: ${err.message}`);
      setStatus("error");
      setLoading(false);
    }
  };

  const handleUploadToFirebase = async () => {
    const isVerbose = process.env.NEXT_PUBLIC_VERBOSE_LOGS === "true";
    const addLog = (message: string, type: "info" | "success" | "error" | "verbose" = "info") => {
      if (type === "verbose" && !isVerbose) return;
      setUploadLogs((prev) => [...prev, { message, type }]);
    };

    setUploadLogs([]);
    setLoading(true);
    setStatus("uploading");
    setProgress({ current: 0, total: parsedProducts.length });

    try {
      addLog("Iniciando proceso de importación...", "info");

      // 1. Connection/Access Validation
      if (isDemoMode) {
        addLog("Detectado modo local (demo). Validando escritura en LocalStorage...", "info");
        try {
          localStorage.setItem("stretto_db_test", "test");
          localStorage.removeItem("stretto_db_test");
          addLog("Acceso a LocalStorage verificado con éxito.", "success");
        } catch (e: any) {
          addLog(`Fallo al acceder a LocalStorage: ${e.message}`, "error");
          throw new Error("No se pudo obtener acceso de escritura en LocalStorage.");
        }
      } else {
        addLog("Validando acceso y permisos a Firebase Firestore...", "info");
        try {
          const testRef = collection(db, "products");
          const testQuery = query(testRef, limit(1));
          await getDocs(testQuery);
          addLog("Conexión con Firebase Firestore verificada con éxito.", "success");
        } catch (e: any) {
          addLog(`Fallo de conexión a Firebase Firestore: ${e.message}`, "error");
          throw new Error(`Acceso denegado a Firebase. Verifica tus variables de entorno y conexión a internet.`);
        }
      }

      addLog(`Se procederá a subir ${parsedProducts.length} productos con sus respectivas variantes.`, "info");
      if (isVerbose) {
        addLog("Modo Verbose activo. Registrando trazabilidad de datos avanzada...", "verbose");
      }

      // 2. Loop & Write in Batches
      const batchLimit = 100; // Firebase supports up to 500 writes per batch. Let's use 100 for optimal logging.
      let currentBatch = isDemoMode ? null : writeBatch(db);
      let batchCount = 0;

      addLog(`Configurando agrupación en lotes (batches) de hasta ${batchLimit} productos...`, "info");

      for (let i = 0; i < parsedProducts.length; i++) {
        const prod = parsedProducts[i];

        addLog(`Procesando producto [${i + 1}/${parsedProducts.length}]: "${prod.nombre}" (Handle: ${prod.handle})`, "info");
        addLog(`Detalles raíz del producto: SKU: ${prod.sku || "N/A"}, Categoria: ${prod.productCategory || "N/A"}, Tipo: ${prod.type || "N/A"}, Precio: ${prod.precio}, Stock: ${prod.inventario}`, "verbose");

        if (prod.url_imagen_producto && prod.url_imagen_producto.length > 0) {
          addLog(`Imágenes detectadas (${prod.url_imagen_producto.length}): ${prod.url_imagen_producto.join(", ")}`, "verbose");
        } else {
          addLog("No se especificaron imágenes para el producto raíz.", "verbose");
        }

        if (prod.tags && prod.tags.length > 0) {
          addLog(`Etiquetas detectadas: ${prod.tags.join(", ")}`, "verbose");
        }

        if (prod.variants && prod.variants.length > 0) {
          addLog(`Mapeando ${prod.variants.length} variante(s) secundaria(s) para el handle "${prod.handle}"...`, "verbose");
          prod.variants.forEach((v: any, vIdx: number) => {
            addLog(`  -> Variante #${vIdx + 1}: SKU: ${v.sku || "N/A"}, Precio: ${v.precio}, Stock: ${v.inventario}, Opciones: [${v.nombre_opcion_producto_1 || ""}, ${v.nombre_opcion_producto_2 || ""}]`, "verbose");
          });
        } else {
          addLog("El producto no cuenta con variantes adicionales.", "verbose");
        }

        // Save
        if (isDemoMode) {
          const local = localStorage.getItem("stretto_products");
          let list = local ? JSON.parse(local) : [];
          list = list.filter((p: any) => p.handle !== prod.handle);
          list.push(prod);
          localStorage.setItem("stretto_products", JSON.stringify(list));
          addLog(`Documento "${prod.handle}" encolado localmente.`, "success");
        } else {
          const docRef = doc(db, "products", prod.handle);
          currentBatch!.set(docRef, prod);
          batchCount++;
          addLog(`Documento "${prod.handle}" encolado en el lote de subida.`, "success");

          // Commit batch if limit is reached or it's the last document
          if (batchCount >= batchLimit || i === parsedProducts.length - 1) {
            addLog(`Enviando lote (batch) de subida a Firebase Firestore con ${batchCount} producto(s)...`, "info");
            await currentBatch!.commit();
            addLog(`¡Lote enviado y confirmado por Firebase!`, "success");
            // Re-initialize a new batch for the remaining items
            if (i < parsedProducts.length - 1) {
              currentBatch = writeBatch(db);
              batchCount = 0;
            }
          }
        }

        setProgress({ current: i + 1, total: parsedProducts.length });

        // Brief sleep to make the logs readable
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      addLog("¡Subida masiva completada satisfactoriamente en base de datos!", "success");
      setStatus("success");
      setTimeout(() => {
        onImportComplete();
      }, 2000);
    } catch (err: any) {
      addLog(`Proceso abortado por error: ${err.message}`, "error");
      setErrorMessage(`Carga fallida: ${err.message}`);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
          <FileSpreadsheet size={24} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Carga de Catálogo Excel</h2>
          <p className="text-xs text-slate-500">Importa masivamente tus productos y variantes</p>
        </div>
      </div>

      {status === "idle" && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-12 px-6 text-center cursor-pointer transition-all duration-300 ${
            dragActive
              ? "border-black bg-slate-50 scale-[1.01]"
              : "border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx, .xls"
            className="hidden"
          />
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-slate-600">
              <Loader2 className="animate-spin text-black" size={32} />
              <span className="text-sm font-semibold">Procesando archivo Excel...</span>
            </div>
          ) : (
            <>
              <div className="p-3 bg-white shadow-sm border border-slate-200 rounded-full text-slate-700 mb-3 transition group-hover:scale-110">
                <Upload size={24} />
              </div>
              <p className="text-sm font-bold text-slate-800 mb-1">
                Arrastra tu archivo Excel aquí o haz clic para buscar
              </p>
              <p className="text-xs text-slate-500 max-w-sm">
                Soporta archivos .xlsx y .xls. La columna "Handle" se utilizará para agrupar las variantes del mismo producto.
              </p>
            </>
          )}
        </div>
      )}

      {status === "parsed" && (
        <div className="space-y-5 animate-fade-in">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-slate-800">Archivo procesado con éxito</span>
              <p className="text-xs text-slate-500">
                Se detectaron <strong className="text-slate-900">{parsedProducts.length} productos</strong> con un total de{" "}
                <strong className="text-slate-900">
                  {parsedProducts.reduce((acc, curr) => acc + curr.variants.length, 0)} variantes
                </strong>{" "}
                adicionales.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStatus("idle")}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 font-semibold text-sm rounded-lg text-slate-700 transition"
              >
                Cambiar Archivo
              </button>
              <button
                onClick={handleUploadToFirebase}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-lg shadow-sm transition"
              >
                Guardar en Firebase
              </button>
            </div>
          </div>

          {/* Simple Preview Grid */}
          <div className="max-h-[300px] overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white">
            {parsedProducts.map((p, idx) => (
              <div key={idx} className="p-3 text-xs flex justify-between hover:bg-slate-50 transition">
                <div>
                  <span className="font-semibold text-slate-800">{p.nombre}</span>
                  <div className="flex gap-2 text-slate-500 mt-0.5 font-mono">
                    <span>Handle: {p.handle}</span>
                    <span>•</span>
                    <span>SKU: {p.sku || "N/A"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900">
                    {new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(p.precio)}
                  </span>
                  <div className="text-slate-500 mt-0.5">
                    {p.variants.length > 0 ? `${p.variants.length} variantes` : "Sin variantes"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {status === "uploading" && (
        <div className="py-6 flex flex-col items-center justify-center gap-4 text-center">
          <Loader2 className="animate-spin text-black animate-duration-1000" size={36} />
          <div>
            <h3 className="text-sm font-bold text-slate-800">Subiendo productos a Firebase...</h3>
            <p className="text-xs text-slate-500 mt-1">
              Guardando {progress.current} de {progress.total} productos
            </p>
          </div>
          <div className="w-full max-w-md h-2 bg-slate-100 border border-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-900 rounded-full transition-all duration-300"
              style={{ width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%` }}
            />
          </div>

          {/* Trace Logger Console */}
          <div className="w-full max-w-md mt-2 bg-slate-950 border border-slate-900 rounded-xl p-3 h-48 overflow-y-auto font-mono text-[10px] text-left text-slate-300 space-y-1 shadow-inner">
            {uploadLogs.map((log, idx) => (
              <div
                key={idx}
                className={
                  log.type === "success"
                    ? "text-emerald-400 font-semibold"
                    : log.type === "error"
                    ? "text-red-400 font-bold"
                    : log.type === "verbose"
                    ? "text-slate-400 italic"
                    : "text-slate-200"
                }
              >
                <span className="text-slate-600 select-none">
                  [{log.type === "verbose" ? "VERBOSE" : "INFO"}]
                </span>{" "}
                {log.message}
              </div>
            ))}
          </div>
        </div>
      )}

      {status === "success" && (
        <div className="py-8 flex flex-col items-center justify-center text-center gap-3 animate-scale-up">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
            <CheckCircle2 size={36} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">¡Importación completada!</h3>
            <p className="text-xs text-slate-500 mt-1">
              Todos los productos y variantes se guardaron en Firebase correctamente.
            </p>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex gap-3 text-red-800 animate-shake">
          <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold">Ocurrió un error</h4>
            <p className="text-xs mt-1">{errorMessage}</p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-3 px-3 py-1.5 bg-red-100 hover:bg-red-200 font-semibold text-xs rounded transition text-red-900"
            >
              Volver a Intentar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
