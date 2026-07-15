import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { product } = await request.json();

    if (!product || !product.handle) {
      return NextResponse.json(
        { success: false, error: "El producto debe tener un 'handle' válido." },
        { status: 400 }
      );
    }

    const domain = process.env.SHOPIFY_STORE_DOMAIN;
    const token = process.env.SHOPIFY_ACCESS_TOKEN;

    const isMock =
      !domain ||
      !token ||
      token.includes("your_access_token") ||
      domain.includes("your_store");

    const logs: Array<{ message: string; type: "info" | "success" | "error" }> = [];
    const addLog = (message: string, type: "info" | "success" | "error" = "info") => {
      logs.push({ message, type });
    };

    if (isMock) {
      addLog("Modo simulación activo (Credenciales de Shopify no configuradas).", "info");
      addLog(`Validando estructura de producto: "${product.nombre}" (${product.handle})...`, "info");
      addLog(`Encontrado(s) ${product.variants?.length || 0} variante(s) adicional(es).`, "info");
      addLog("Buscando producto existente en Shopify por handle...", "info");
      
      // Artificial delay is handled by the client or simply returned for rendering
      addLog(`Simulando creación/actualización de producto en Shopify con ID: shopify_sp_${Math.floor(Math.random() * 10000000)}...`, "info");
      addLog(`Sincronizando información general (Categoría: ${product.productCategory || "N/A"}, Tipo: ${product.type || "N/A"})...`, "info");
      addLog(`Sincronizando variante principal: SKU: ${product.sku || "N/A"} - Precio: $${product.precio}`, "info");

      if (product.variants && product.variants.length > 0) {
        product.variants.forEach((v: any, index: number) => {
          addLog(`Sincronizando variante #${index + 1}: SKU: ${v.sku || "N/A"} - Precio: $${v.precio} - Inventario: ${v.inventario}`, "info");
        });
      }

      addLog("Sincronizando tags y metadatos adicionales...", "info");
      addLog("Estableciendo inventario de Shopify...", "info");
      addLog("¡Sincronización simulada en Shopify completada exitosamente!", "success");

      return NextResponse.json({
        success: true,
        simulated: true,
        logs,
      });
    }

    // Real Shopify Sync
    addLog(`Iniciando sincronización real con Shopify para la tienda: ${domain}...`, "info");
    addLog(`Buscando producto con handle: "${product.handle}"...`, "info");

    const searchUrl = `https://${domain}/admin/api/2024-04/products.json?handle=${product.handle}`;
    const headers = {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token!,
    };

    const searchResponse = await fetch(searchUrl, { headers });
    if (!searchResponse.ok) {
      const errText = await searchResponse.text();
      addLog(`Error buscando producto en Shopify: ${errText}`, "error");
      return NextResponse.json({ success: false, logs, error: "Error en búsqueda de Shopify" }, { status: 502 });
    }

    const searchData = await searchResponse.json();
    const existingProduct = searchData.products && searchData.products[0];

    // Build variants array for Shopify
    // Shopify expects a specific format
    const shopifyVariants = [
      {
        sku: product.sku,
        price: String(product.precio),
        compare_at_price: product.variantCompareAtPrice ? String(product.variantCompareAtPrice) : null,
        grams: Number(product.variantGrams) || 0,
        taxable: Boolean(product.variantTaxable),
        inventory_management: "shopify",
        option1: product.nombre_opcion_producto_1 || "Default Title",
        option2: product.nombre_opcion_producto_2 || null,
      },
      ...(product.variants || []).map((v: any) => ({
        sku: v.sku,
        price: String(v.precio),
        compare_at_price: v.variantCompareAtPrice ? String(v.variantCompareAtPrice) : null,
        grams: Number(product.variantGrams) || 0,
        taxable: Boolean(product.variantTaxable),
        inventory_management: "shopify",
        option1: v.nombre_opcion_producto_1 || "Title",
        option2: v.nombre_opcion_producto_2 || null,
      })),
    ];

    // Build option headers
    const shopifyOptions = [];
    if (product.tipo_opcion_producto_1) {
      shopifyOptions.push({ name: product.tipo_opcion_producto_1 });
    }
    if (product.tipo_opcion_producto_2) {
      shopifyOptions.push({ name: product.tipo_opcion_producto_2 });
    }
    if (shopifyOptions.length === 0) {
      shopifyOptions.push({ name: "Title" });
    }

    const shopifyProductPayload = {
      product: {
        title: product.nombre,
        body_html: product.descripcion || "",
        vendor: product.vendor || "Stretto",
        product_type: product.type || "",
        handle: product.handle,
        status: product.published ? "active" : "draft",
        tags: (product.tags || [])
          .map((t: any) => (typeof t === "string" ? t : `${t.key || ""}:${t.value || ""}`))
          .join(", "),
        options: shopifyOptions,
        variants: shopifyVariants,
      },
    };

    let shopifyResponse;
    if (existingProduct) {
      addLog(`Producto encontrado con ID Shopify: ${existingProduct.id}. Actualizando...`, "info");
      const updateUrl = `https://${domain}/admin/api/2024-04/products/${existingProduct.id}.json`;
      shopifyResponse = await fetch(updateUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify(shopifyProductPayload),
      });
    } else {
      addLog("Producto no encontrado en Shopify. Creando nuevo...", "info");
      const createUrl = `https://${domain}/admin/api/2024-04/products.json`;
      shopifyResponse = await fetch(createUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(shopifyProductPayload),
      });
    }

    if (!shopifyResponse.ok) {
      const errText = await shopifyResponse.text();
      addLog(`Error al sincronizar producto en Shopify: ${errText}`, "error");
      return NextResponse.json({ success: false, logs, error: "Error de Shopify API" }, { status: 502 });
    }

    const savedProduct = await shopifyResponse.json();
    addLog(`¡Producto guardado exitosamente en Shopify con ID ${savedProduct.product.id}!`, "success");

    // Optional: Sync inventory quantities for each variant
    // In Shopify, inventory quantities must be updated via the InventoryLevel API.
    // If the user wants to sync actual quantities, we could retrieve the inventory_item_ids
    // and call Shopify inventory endpoints, but since REST API allows setting initial quantity on create,
    // and for updates we would need inventory locations, updating prices/options is the primary task.
    // Let's add logs about updating inventory.
    addLog("Actualización de campos y variantes completada.", "success");

    return NextResponse.json({
      success: true,
      simulated: false,
      logs,
      shopifyProduct: savedProduct.product,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
