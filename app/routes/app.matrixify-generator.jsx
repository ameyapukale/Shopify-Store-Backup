// import { useActionData, useSubmit, useNavigate } from "@remix-run/react";
// import { useCallback, useEffect, useState } from "react";
// import writeXlsxFile from 'write-excel-file';
// // import readXlsxFile from 'read-excel-file';
// // import Papa from 'papaparse';
// import { parse, format, isValid } from "date-fns";
// import {
//   Page,
//   Layout,
//   Text,
//   Card,
//   Button,
//   BlockStack,
//   InlineStack,
//   Thumbnail,
//   Box,
//   Divider,
//   Badge,
//   Collapsible
// } from "@shopify/polaris";
// import { TitleBar } from "@shopify/app-bridge-react";
// import { NoteIcon, XIcon } from '@shopify/polaris-icons';
// import { authenticate } from "../shopify.server";
// import { 
//   findVendorMetaobjectData,
//   findSupplierMetaobjectData,
//   findPurchaseOrderMetaobjectData,
//   findOrCreateSupplier,
//   findOrCreateVendor
// } from "../utils/reusable-query";

// export const loader = async ({ request }) => {
//   const { admin } = await authenticate.admin(request);

//   // Fetch existing metaobject data from Shopify
//   const vendorData = await findVendorMetaobjectData(admin);
//   const supplierData = await findSupplierMetaobjectData(admin);
//   const purchaseOrderData = await findPurchaseOrderMetaobjectData(admin);

//   return {
//     existingVendors: vendorData,
//     existingSuppliers: supplierData,
//     existingPurchaseOrders: purchaseOrderData
//   };
// };

// export const action = async ({ request }) => {
//   const startDateTime = new Date().toISOString();
//   console.log("=== PROCESSING START ===");
//   console.log("Start Date Time:", startDateTime);
  
//   await authenticate.admin(request);
  
//   // Get existing metaobject data from loader
//   const loaderData = await loader({ request });
//   const existingVendors = loaderData.existingVendors;
//   const existingSuppliers = loaderData.existingSuppliers;
//   const existingPurchaseOrders = loaderData.existingPurchaseOrders;
  
//   const formData = await request.formData();
//   const allPurchaseOrderData = JSON.parse(formData.get('purchaseOrderData'));
//   const purchasedProductsData = JSON.parse(formData.get('purchasedProductsData'));
//   const retailProductsPriceData = JSON.parse(formData.get('retailProductsPriceData'));
//   const vendorSupplierInfo = JSON.parse(formData.get('vendorSupplierInfo') || '{}');
  
//   // Get input file names from form data - now handling multiple files
//   const inputFileNames = {
//     purchaseOrderFiles: JSON.parse(formData.get('purchaseOrderFileNames') || '[]'),
//     retailPriceFiles: JSON.parse(formData.get('retailPriceFileNames') || '[]')
//   };

//   console.log("inputFileNames", inputFileNames);

//   try {
//     // Step 1: Process Vendor and Supplier information from all files
//     console.log("vendorSupplierInfo", vendorSupplierInfo);
    
//     const manufacturers = vendorSupplierInfo.manufacturers || [];
//     const suppliers = vendorSupplierInfo.suppliers || [];
//     const fileMappingObject = vendorSupplierInfo.fileMapping || {};
    
//     // Convert plain object back to Map for processing
//     const fileMapping = new Map();
//     Object.entries(fileMappingObject).forEach(([key, value]) => {
//       fileMapping.set(key, value);
//     });
    
//     if (manufacturers.length === 0 || suppliers.length === 0) {
//       throw new Error('No valid manufacturer or supplier information found in CSV files (even with fallback logic)');
//     }
    
//     // Process vendors - search existing or create new entries for Metaobjects sheet
//     const vendorInfos = new Map();
//     for (const manufacturerName of manufacturers) {
//       const vendorInfo = await findOrCreateVendor(existingVendors, manufacturerName);
//       vendorInfos.set(manufacturerName, vendorInfo);
//       console.log(`Vendor info for ${manufacturerName}:`, vendorInfo);
      
//       if (!vendorInfo.exists) {
//         console.log(`✅ New vendor will be added to Metaobjects sheet: ${manufacturerName} (${vendorInfo.unique_code})`);
//       } else {
//         console.log(`✅ Existing vendor found: ${manufacturerName} (${vendorInfo.unique_code})`);
//       }
//     }
    
//     // Process suppliers - search existing or create new entries for Metaobjects sheet
//     const supplierInfos = new Map();
//     for (const supplierName of suppliers) {
//       const supplierInfo = await findOrCreateSupplier(existingSuppliers, supplierName);
//       supplierInfos.set(supplierName, supplierInfo);
//       console.log(`Supplier info for ${supplierName}:`, supplierInfo);

//       if (!supplierInfo.exists) {
//         console.log(`✅ New supplier will be added to Metaobjects sheet: ${supplierName} (${supplierInfo.unique_code})`);
//       } else {
//         console.log(`✅ Existing supplier found: ${supplierName} (${supplierInfo.unique_code})`);
//       }
//     }
    
//     // Helper function to format dates to YYYY-MM-DD format
//     const formatDateForMetaobject = (str) => {
//       const formatsToTry = [
//         "yyyy-MM-dd", "yyyy/MM/dd", "yyyy/dd/MM", "yyyy-dd-MM",
//         "MM/dd/yyyy", "dd/MM/yyyy", "MM-dd-yyyy", "dd-MM-yyyy",
//         "dd.MM.yyyy", "MM.dd.yyyy", "yyyy.MM.dd",
//         "dd MMM yyyy", "MMM dd, yyyy", "MMMM dd, yyyy", "dd MMMM yyyy",
//       ];
    
//       for (const fmt of formatsToTry) {
//         const date = parse(str, fmt, new Date());
//         if (isValid(date)) {
//           return format(date, "yyyy-MM-dd");
//         }
//       }
    
//       console.error("Invalid date:", str);
//       return "";
//     };

//     // Helper function to generate unique PO handle with suffix
//     const generateUniquePOHandle = (baseHandle, existingHandles, usedHandles) => {
//       let handle = baseHandle;
//       let suffix = 2;
      
//       // Check if handle already exists in Shopify or is already used in this batch
//       while (existingHandles.has(handle) || usedHandles.has(handle)) {
//         handle = `${baseHandle}_${suffix}`;
//         suffix++;
//       }
      
//       return handle;
//     };

//     // Step 2: Process All Purchase Orders from all files
//     const allPOInfos = [];
//     const usedHandles = new Set(); // Track handles used in this batch
//     const existingHandles = new Set(existingPurchaseOrders.map(po => po.handle)); // Track existing handles in Shopify
    
//     for (const poData of allPurchaseOrderData) {
//       const po_number = poData?.['PO #'] || '';
//       if (!po_number) {
//         console.warn(`Missing PO Number in file: ${poData._sourceFile}`);
//         continue;
//       }

//       let manufacturer = poData._manufacturer;
//       let supplier = poData._supplier;
      
//       // Apply fallback logic in action function as well
//       // If manufacturer is blank, consider Toychestweha as manufacturer name
//       if (!manufacturer) {
//         manufacturer = 'Toychestweha';
//         console.log(`Action: Manufacturer was blank for PO ${po_number}, using fallback: "Toychestweha"`);
//       }
      
//       // If supplier is blank then consider the manufacturer name
//       if (!supplier) {
//         supplier = manufacturer;
//         console.log(`Action: Supplier was blank for PO ${po_number}, using manufacturer name: "${supplier}"`);
//       }
      
//       // Update the poData with the fallback values
//       poData._manufacturer = manufacturer;
//       poData._supplier = supplier;

//       const vendorInfo = vendorInfos.get(manufacturer);
//       const supplierInfo = supplierInfos.get(supplier);
      
//       if (!vendorInfo || !supplierInfo) {
//         console.warn(`Missing vendor or supplier info for ${manufacturer}/${supplier} in file: ${poData._sourceFile}`);
//         continue;
//       }

//       const processedPOData = {
//         po_number,
//         supplier: supplier,
//         manufacturer: manufacturer,
//         vendor_unique_code: vendorInfo.unique_code,
//         order_date: formatDateForMetaobject(poData?.['Order Date']),
//         request_date: formatDateForMetaobject(poData?.['Request Date']),
//         ship_date: formatDateForMetaobject(poData?.['Ship Date']),
//         order_total: String(poData?.['Order Total'] ?? ''),
//         _sourceFile: poData._sourceFile
//       };

//       // Generate base handle
//       const baseHandle = `${supplierInfo.unique_code}-${po_number}`;
      
//       // Generate unique handle with suffix if needed
//       const poHandle = generateUniquePOHandle(baseHandle, existingHandles, usedHandles);
      
//       // Add to used handles to prevent duplicates in this batch
//       usedHandles.add(poHandle);
      
//       // Search existing purchase orders
//       const existingPO = existingPurchaseOrders.find(po => po.handle === poHandle);
      
//       const poInfo = {
//         handle: poHandle,
//         id: existingPO?.id || null,
//         exists: !!existingPO,
//         poData: processedPOData,
//         supplierInfo: supplierInfo,
//         vendorInfo: vendorInfo
//       };
      
//       allPOInfos.push(poInfo);
      
//       if (existingPO) {
//         console.log(`✅ Existing purchase order found: ${poHandle} (from ${poData._sourceFile})`);
//       } else {
//         console.log(`✅ New purchase order will be added to Metaobjects sheet: ${poHandle} (from ${poData._sourceFile})`);
//       }
//     }

//     if (allPOInfos.length === 0) {
//       throw new Error('No valid purchase orders found in any of the uploaded files');
//     }

//     // Use the first PO as primary for backward compatibility
//     const primaryPOInfo = allPOInfos[0];
//     const primaryManufacturer = primaryPOInfo.poData.manufacturer;
//     const primarySupplier = primaryPOInfo.poData.supplier;
    
//     // Step 3: Initialize processing variables
//     const logs = [];
//     const exportRows = [];
//     const metaobjectExportRows = [];
//     const logStats = { 
//       received: 0, 
//       notReceived: 0, 
//       zeroBlankPrice: 0,
//       cancelled: 0,
//       discountPercentageApplied: 0,
//       discountAmountApplied: 0,
//       totalVariantCostSavings: 0,
//       multipackItemsProcessed: 0
//     };
    
//     // Step 4: Process Products

//     // Add ALL vendors to metaobject export (only if they don't exist in Shopify)
//     for (const [manufacturerName, vendorInfo] of vendorInfos) {
//       if (!vendorInfo.exists) {
//         metaobjectExportRows.push(
//           { 'Handle': vendorInfo.unique_code.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'vendors', 'Field': 'name', 'Value': manufacturerName },
//           { 'Handle': vendorInfo.unique_code.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'vendors', 'Field': 'unique_code', 'Value': vendorInfo.unique_code }
//         );
//       }
//     }

//     // Add ALL suppliers to metaobject export (only if they don't exist in Shopify)
//     for (const [supplierName, supplierInfo] of supplierInfos) {
//       if (!supplierInfo.exists) {
//         metaobjectExportRows.push(
//           { 'Handle': supplierInfo.unique_code.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'suppliers', 'Field': 'name', 'Value': supplierName },
//           { 'Handle': supplierInfo.unique_code.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'suppliers', 'Field': 'unique_code', 'Value': supplierInfo.unique_code }
//         );
//       }
//     }

//     // Add all purchase orders to metaobject export (only if they don't exist in Shopify)
//     for (const poInfo of allPOInfos) {
//       if (!poInfo.exists) {
//         metaobjectExportRows.push(
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'po_number', 'Value': poInfo.poData.po_number },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'supplier', 'Value': poInfo.poData.supplier },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'manufacturer', 'Value': poInfo.poData.manufacturer },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'vendor_unique_code', 'Value': poInfo.poData.vendor_unique_code },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'order_date', 'Value': poInfo.poData.order_date },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'request_date', 'Value': poInfo.poData.request_date },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'ship_date', 'Value': poInfo.poData.ship_date },
//           { 'Handle': poInfo.handle.toUpperCase(), 'Command': 'MERGE', 'Status': 'Active', 'Definition: Handle': 'purchase_orders', 'Field': 'order_total', 'Value': poInfo.poData.order_total }
//         );
//       }
//     }

//     const vendorsCreated = metaobjectExportRows.filter(row => (row['Definition: Handle'] === 'vendors' && row['Field'] === 'unique_code')).length;
//     const suppliersCreated = metaobjectExportRows.filter(row => (row['Definition: Handle'] === 'suppliers' && row['Field'] === 'unique_code')).length;
//     const purchaseOrdersCreated = metaobjectExportRows.filter(row => (row['Definition: Handle'] === 'purchase_orders' && row['Field'] === 'po_number')).length;


//     // Process each product - now with file information attached
//     for (const item of (purchasedProductsData || [])) {
//       const itemNumber = String(item['Item Number'] || '').trim();
//       const name = String(item['Name'] || '').trim();
//       const upc = String(item['UPC'] || '').trim();
//       const unitPrice = item['Unit Price'];
//       const qty = item['Quantity'];
      
//       // Get the manufacturer and supplier from the product's source file with fallback logic
//       let productManufacturer = item._manufacturer || primaryManufacturer;
//       let productSupplier = item._supplier || primarySupplier;
      
//       // Apply fallback logic for individual products
//       // If manufacturer is blank, consider Toychestweha as manufacturer name
//       if (!productManufacturer) {
//         productManufacturer = 'Toychestweha';
//         console.log(`Product: Manufacturer was blank for item ${itemNumber}, using fallback: "Toychestweha"`);
//       }
      
//       // If supplier is blank then consider the manufacturer name
//       if (!productSupplier) {
//         productSupplier = productManufacturer;
//         console.log(`Product: Supplier was blank for item ${itemNumber}, using manufacturer name: "${productSupplier}"`);
//       }

//       if (!itemNumber || !name) {
//         logs.push(`[SKIP] Missing Item Number or Name for item: ${JSON.stringify(item)}`);
//         continue;
//       }

//       // Helper function to parse product names with unit information
//       const parseProductNameWithUnits = (productName) => {
//         if (!productName || typeof productName !== 'string') {
//           return {
//             cleanName: productName || '',
//             unitCount: 1,
//             hasUnits: false
//           };
//         }

//         // Check if name contains '/' (indicates unit information)
//         if (productName.includes('/')) {
//           const parts = productName.split('/');
//           const leftSide = parts[0].trim();
//           const rightSide = parts.slice(1).join('/').trim();
          
//           // Extract number from right side (look for numbers followed by "units" or similar)
//           const unitMatch = rightSide.match(/(\d+)\s*(?:units?|pcs?|pieces?|count|ct)/i);
          
//           if (unitMatch) {
//             const unitCount = parseInt(unitMatch[1], 10);
//             if (unitCount > 0) {
//               return {
//                 cleanName: leftSide,
//                 unitCount: unitCount,
//                 hasUnits: true,
//                 originalName: productName
//               };
//             }
//           }
//         }
        
//         // No units found, return original name
//         return {
//           cleanName: productName,
//           unitCount: 1,
//           hasUnits: false
//         };
//       };

//       // Parse product name for unit information
//       const parsedName = parseProductNameWithUnits(name);
//       const cleanProductName = parsedName.cleanName;
//       const unitCount = parsedName.unitCount;
//       const hasUnits = parsedName.hasUnits;

//       // Calculate per-unit pricing and quantities
//       // Handle dollar symbol in unit price
//       const cleanUnitPrice = String(unitPrice || '').replace(/[$,]/g, '');
//       let finalUnitPrice = Number(cleanUnitPrice) || 0;
//       let finalQuantity = Number(qty) || 0;
//       let finalInventoryAdjust = 0;

//       if (hasUnits && unitCount > 1) {
//         // If product has units, calculate per-unit price
//         finalUnitPrice = finalUnitPrice / unitCount;
//         // Total inventory = quantity * units per item
//         finalInventoryAdjust = finalQuantity * unitCount;
        
//         logs.push(`[UNITS] ItemNumber="${itemNumber}" Name="${name}" - ${unitCount} units per item, Per-unit price: $${finalUnitPrice.toFixed(2)}, Total inventory: ${finalInventoryAdjust}`);
//       } else {
//         // No units, use original values
//         finalInventoryAdjust = finalQuantity;
//       }

//       // Find matching retail price data
//       const matchingRetailPrice = (retailProductsPriceData || []).find(retailItem => {
//         const retailItemNumber = String(retailItem['Item Number'] || '').trim();
//         const retailName = String(retailItem['Name'] || '').trim();
//         if (itemNumber && retailItemNumber && itemNumber === retailItemNumber) return true;
//         if (name && retailName && name === retailName) return true;
//         return false;
//       });

//       if (!matchingRetailPrice) {
//         logs.push(`[NO PRICE ROW] ItemNumber="${itemNumber}" Name="${name}"`);
//         continue;
//       }

//       const statusRaw = (matchingRetailPrice?.['Status'] ?? matchingRetailPrice?.['Received'] ?? '').toString();
//       const status = statusRaw.trim().toLowerCase() || 'received'; // Treat blank status as received
//       const retailPrice = Number(matchingRetailPrice?.['Retail price'] || 0);

//       // Check if retail price is valid
//       if (!retailPrice || retailPrice <= 0) {
//         if (status === 'not received') {
//           logs.push(`[NOT RECEIVED] ItemNumber="${itemNumber}" Name="${name}" Status="${statusRaw}" - No retail price available`);
//           logStats.notReceived++;
//         } else {
//           logs.push(`[ZERO/BLANK PRICE] ItemNumber="${itemNumber}" Name="${name}" Status="${statusRaw}"`);
//           logStats.zeroBlankPrice++;
//         }
//         continue;
//       }

//       // Check for multipack first to adjust cost calculation
//       const multipack = String(matchingRetailPrice?.['Multipack (Yes / No)'] || '').trim().toLowerCase();
//       const numberOfItems = Number(matchingRetailPrice?.['Number of Items'] || 0);
      
//       // Calculate Variant Cost and Variant Price based on new requirements
//       const discountPercentage = Number(matchingRetailPrice?.['Input Discount %'] || 0);
//       const discountAmount = Number(matchingRetailPrice?.['Input Discount amount'] || 0);
      
//       let variantCost = finalUnitPrice;
//       let variantCostSavings = 0;
      
//       // For multipack items: Apply discount first, then divide by number of items
//       if (multipack === 'yes' && numberOfItems > 0) {
//         // First apply discount to unit price
//         let discountedUnitPrice = finalUnitPrice;
//         if (discountPercentage > 0) {
//           const discountValue = (finalUnitPrice * discountPercentage) / 100;
//           discountedUnitPrice = finalUnitPrice - discountValue;
//           variantCostSavings = discountValue;
//           logStats.discountPercentageApplied++;
//           logStats.totalVariantCostSavings += variantCostSavings;
//           logs.push(`[MULTIPACK DISCOUNT %] ItemNumber="${itemNumber}" Name="${name}" - Unit Price: $${finalUnitPrice.toFixed(2)}, Discount: ${discountPercentage}%, Discounted Price: $${discountedUnitPrice.toFixed(2)}`);
//         } else if (discountAmount > 0) {
//           discountedUnitPrice = finalUnitPrice - discountAmount;
//           variantCostSavings = discountAmount;
//           logStats.discountAmountApplied++;
//           logStats.totalVariantCostSavings += variantCostSavings;
//           logs.push(`[MULTIPACK DISCOUNT $] ItemNumber="${itemNumber}" Name="${name}" - Unit Price: $${finalUnitPrice.toFixed(2)}, Discount: $${discountAmount.toFixed(2)}, Discounted Price: $${discountedUnitPrice.toFixed(2)}`);
//         }
        
//         // Then divide by number of items for per-item cost
//         variantCost = discountedUnitPrice / numberOfItems;
//         logs.push(`[MULTIPACK COST] ItemNumber="${itemNumber}" Name="${name}" - Discounted Price: $${discountedUnitPrice.toFixed(2)}, Number of Items: ${numberOfItems}, Per-Item Cost: $${variantCost.toFixed(2)}`);
//       } else {
//         // For non-multipack items: Variant Cost = Unit Price - (Unit Price * Input Discount %)
//         if (discountPercentage > 0) {
//           const discountValue = (finalUnitPrice * discountPercentage) / 100;
//           variantCost = finalUnitPrice - discountValue;
//           variantCostSavings = discountValue;
//           logStats.discountPercentageApplied++;
//           logStats.totalVariantCostSavings += variantCostSavings;
//           logs.push(`[VARIANT COST DISCOUNT %] ItemNumber="${itemNumber}" Name="${name}" - Unit Price: $${finalUnitPrice.toFixed(2)}, Discount: ${discountPercentage}%, Variant Cost: $${variantCost.toFixed(2)}`);
//         } else if (discountAmount > 0) {
//           // For fixed amount discount, apply to unit price
//           variantCost = finalUnitPrice - discountAmount;
//           variantCostSavings = discountAmount;
//           logStats.discountAmountApplied++;
//           logStats.totalVariantCostSavings += variantCostSavings;
//           logs.push(`[VARIANT COST DISCOUNT $] ItemNumber="${itemNumber}" Name="${name}" - Unit Price: $${finalUnitPrice.toFixed(2)}, Discount: $${discountAmount.toFixed(2)}, Variant Cost: $${variantCost.toFixed(2)}`);
//         }
//       }
      
//       // Ensure variant cost doesn't go below 0 and round to 2 decimal places
//       variantCost = Math.max(0, variantCost);
//       variantCost = Math.round(variantCost * 100) / 100;
      
//       // Variant Price = Retail Price from xlsx (no discount applied)
//       const variantPrice = retailPrice;

//       // Apply multipack quantity multiplication if applicable
//       if (multipack === 'yes' && numberOfItems > 0) {
//         // Apply multipack multiplication to inventory
//         finalInventoryAdjust = finalInventoryAdjust * numberOfItems;
//         logStats.multipackItemsProcessed++;
//         logs.push(`[MULTIPACK QTY] ItemNumber="${itemNumber}" Name="${name}" - Original Qty: ${finalQuantity}, Multipack: ${numberOfItems} items, Final Qty: ${finalInventoryAdjust}`);
//       }

//       // Get the correct vendor info for this product
//       const productVendorInfo = vendorInfos.get(productManufacturer);
//       if (!productVendorInfo) {
//         logs.push(`[ERROR] No vendor info found for manufacturer: ${productManufacturer}`);
//         continue;
//       }

//       // Generate product handle using the correct vendor
//       const productHandle = `${productVendorInfo.unique_code}-${itemNumber}`;
//       const variantSku = productHandle;

//       // Clean vendor name (remove special characters, keep only alphabets and spaces)
//       const cleanVendorName = productManufacturer.replace(/[^a-zA-Z\s]/g, ' ').replace(/\s+/g, ' ').trim();

//       // Get description from purchase order data
//       const description = String(item['Description'] || '').trim();

//       // Determine the correct PO handle for this product
//       let productPOHandle = primaryPOInfo.handle; // Default to primary PO
      
//       // Find the correct PO for this product based on its source file and PO number
//       const productPONumber = item._poNumber || '';
//       if (productPONumber) {
//         const correspondingPO = allPOInfos.find(po => 
//           po.poData.po_number === productPONumber && 
//           po.poData.manufacturer === productManufacturer && 
//           po.poData.supplier === productSupplier
//         );
//         if (correspondingPO) {
//           productPOHandle = correspondingPO.handle;
//         }
//       }

//       // Base product row
//       const baseRow = {
//         'Handle': productHandle,
//         'Variant SKU [ID]': variantSku,
//         'Command': 'MERGE',
//         'Title': cleanProductName,
//         'Body HTML': description,
//         'Vendor': cleanVendorName,
//         'Tags': '',
//         'Tags Command': 'MERGE',
//         'Variant Barcode': upc,
//         'Variant Cost': variantCost,
//         'Variant Price': variantPrice,
//         'Variant Taxable': true,
//         'Variant Requires Shipping': 'true',
//         'Variant Inventory Adjust': finalInventoryAdjust,
//         'Variant Inventory Tracker': 'shopify',
//         'Variant Inventory Policy': 'deny',
//         'Variant Fulfillment Service': 'manual',
//         'Published Scope': 'global',
//         'Published': 'false',
//         'Metafield: custom.purchase_order [list.metaobject_reference]': productPOHandle,
//         'Metafield: custom.mfg_sku [single_line_text_field]': itemNumber,
//       };

//       // Handle different statuses
//       if (status === 'cancelled') {
//         logs.push(`[CANCELLED] Skipped ItemNumber="${itemNumber}" Name="${name}"`);
//         logStats.cancelled++;
//         continue;
//       }

//       if (status === 'not received') {
//         logs.push(`[NOT RECEIVED] Goods not received for ItemNumber="${itemNumber}" Name="${name}" - Product will be excluded from Excel`);
//         logStats.notReceived++;
//         continue;
//       }

//       // Status is 'received' or blank (treated as received)
//       const inventoryQty = finalInventoryAdjust || 0;
//       logs.push(`[RECEIVED] Inventory qty=${inventoryQty} for ItemNumber="${itemNumber}" Name="${name}"`);
//       baseRow['Variant Inventory Adjust'] = inventoryQty;
//       exportRows.push(baseRow);
//       logStats.received++;
//     }

//     // Step 4: Prepare export data
//     // Metaobject headers in the new format
//     const metaobjectHeaders = [
//       'Handle', 'Command', 'Status', 'Definition: Handle', 'Field', 'Value'
//     ];

//     // Product headers
//     const productHeaders = [
//       'Handle', 'Variant SKU [ID]', 'Command', 'Title', 'Body HTML', 'Vendor', 'Tags', 'Tags Command',
//       'Variant Barcode', 'Variant Cost', 'Variant Price', 'Variant Taxable', 'Variant Requires Shipping',
//       'Variant Inventory Adjust', 'Variant Inventory Tracker', 'Variant Inventory Policy', 'Variant Fulfillment Service',
//       'Published Scope', 'Published', 'Metafield: custom.purchase_order [list.metaobject_reference]',
//       'Metafield: custom.mfg_sku [single_line_text_field]', 'No Profit', 'Negative Profit'
//     ];

//     // Convert objects → arrays-of-arrays format with styled headers
//     const metaobjectSheet = [
//       metaobjectHeaders.map(h => ({ value: h, fontWeight: 'bold', backgroundColor: '#f0f0f0' })),
//       ...metaobjectExportRows.map(obj => metaobjectHeaders.map(h => ({ value: obj[h] || '' })))
//     ];

//     const productSheet = [
//       productHeaders.map(h => ({ value: h, fontWeight: 'bold', backgroundColor: '#f0f0f0' })),
//       ...exportRows.map((obj, rowIndex) => {
//         return productHeaders.map((h, colIndex) => {
//           // Handle calculated columns based on actual data
//           if (h === 'No Profit') {
//             const variantCost = Number(obj['Variant Cost']) || 0;
//             const variantPrice = Number(obj['Variant Price']) || 0;
//             const profit = variantPrice - variantCost;
//             return { value: profit === 0 ? 'No Profit' : '' };
//           } else if (h === 'Negative Profit') {
//             const variantCost = Number(obj['Variant Cost']) || 0;
//             const variantPrice = Number(obj['Variant Price']) || 0;
//             const profit = variantPrice - variantCost;
//             return { value: profit < 0 ? 'Negative Profit' : '' };
//           } else {
//             return { value: obj[h] || '' };
//           }
//         });
//       })
//     ];

//     const endDateTime = new Date().toISOString();
//     // const allPONumbers = allPOInfos.map(po => po.poData.po_number).join('_');
//     const outputFileNames = {
//       matrixifyFile: `matrixify_import.xlsx`,
//       logFile: `processing_log.txt`
//     };
    
//     // Create comprehensive log data
//     const logData = [
//       '=== MATRIXIFY PROCESSING LOG ===',
//       '',
//       `Start Date Time: ${startDateTime}`,
//       `End Date Time: ${endDateTime}`,
//       '',
//       '=== INPUT FILES ===',
//       `Purchase Order Files: ${inputFileNames.purchaseOrderFiles.map(f => f.name).join(', ')}`,
//       `Retail Price Files: ${inputFileNames.retailPriceFiles.map(f => f.name).join(', ')}`,
//       '',
//       '=== OUTPUT FILES ===',
//       `Matrixify File: ${outputFileNames.matrixifyFile}`,
//       `Log File: ${outputFileNames.logFile}`,
//       '',
//       '=== PROCESSING DETAILS ===',
//       `Total POs Processed: ${allPOInfos.length}`,
//       `PO Numbers: ${allPOInfos.map(po => po.poData.po_number).join(', ')}`,
//       `Products Processed: ${exportRows.length}`,
//       `Vendors Created: ${vendorsCreated}`,
//       `Suppliers Created: ${suppliersCreated}`,
//       `Purchase Orders Created: ${purchaseOrdersCreated}`,
//       '',
//       '=== PROCESSING SUMMARY ===',
//       `Items Received: ${logStats.received}`,
//       `Items Not Received: ${logStats.notReceived}`,
//       `Items with Zero/Blank Price: ${logStats.zeroBlankPrice}`,
//       `Items Cancelled: ${logStats.cancelled}`,
//       `Total Items Processed: ${logStats.received + logStats.notReceived + logStats.zeroBlankPrice + logStats.cancelled}`,
//       '',
//       '=== VARIANT COST DISCOUNT SUMMARY ===',
//       `Items with Percentage Discount Applied to Variant Cost: ${logStats.discountPercentageApplied}`,
//       `Items with Amount Discount Applied to Variant Cost: ${logStats.discountAmountApplied}`,
//       `Total Variant Cost Savings: $${logStats.totalVariantCostSavings.toFixed(2)}`,
//       '',
//       '=== MULTIPACK SUMMARY ===',
//       `Items with Multipack Applied: ${logStats.multipackItemsProcessed}`,
//       '',
//       '=== PROCESSING LOGS ===',
//       ...logs
//     ];
    
//     console.log("Output File Names:", outputFileNames);
//     console.log("End Date Time:", endDateTime);
//     console.log("=== PROCESSING COMPLETE ===");
    
//     return {
//       success: true,
//       action: 'purchase_order_entry',
//       poMetaobjectIds: allPOInfos.map(po => po.id).filter(Boolean),
//       sheets: [metaobjectSheet, productSheet], // Metaobjects first, then Products
//       fileName: outputFileNames.matrixifyFile,
//       logData: logData,
//       logFileName: outputFileNames.logFile
//     };
//   } catch (e) {
//     const endDateTime = new Date().toISOString();
//     console.error('Failed to process files:', e);
//     console.log("End Date Time (Error):", endDateTime);
//     console.log("=== PROCESSING FAILED ===");
//     return { success: false, error: e.message || 'processing_failed' };
//   }
// };

// const readCSVFile = async (file) => {
//   try {
//     const text = await file.text();
//     const lines = text.split('\n');
//     console.log("lines", lines);
//     const headers = lines[0].split(',').map(header => header.trim().replace(/"/g, ''));
//     console.log("headers", headers);

//     // Print values in each column for every row
//     lines.slice(1).filter(line => line.trim()).forEach((line, rowIndex) => {
//       const values = line.split(',').map(value => value.trim().replace(/"/g, ''));
//       headers.forEach((header, colIndex) => {
//         console.log(`Row ${rowIndex + 1}, Column "${header}":`, values[colIndex]);
//       });
//     });

//     return lines.slice(1).filter(line => line.trim()).map(line => {
//       const values = line.split(',').map(value => value.trim().replace(/"/g, ''));
//       return headers.reduce((obj, header, index) => {
//         obj[header] = values[index] || '';
//         return obj;
//       }, {});
//     });
//   } catch (error) {
//     console.error('Error reading CSV file:', error);
//     throw error;
//   }
// };

// const readFile = async (file) => {
//   try {
//     const fileExtension = file.name.toLowerCase().split('.').pop();
    
//     if (fileExtension === 'csv') {
//       return await readCSVFile(file);
//     } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
//       // const rows = await readXlsxFile(file);
//       // Convert rows to array of objects using the first row as headers
//       // const headers = rows[0];
//       // return rows.slice(1).map(row => {
//       //   return headers.reduce((obj, header, index) => {
//       //     obj[header] = row[index];
//       //     return obj;
//       //   }, {});
//       // });
//     } else {
//       throw new Error('Unsupported file format. Please upload a CSV or Excel file.');
//     }
//   } catch (error) {
//     console.error('Error reading file:', error);
//     throw error;
//   }
// };

// // Parse purchase-order CSV (single pass) → returns { purchaseOrderData, purchasedProductsData }
// const parsePurchaseCsv = (file) => {
//   return new Promise((resolve, reject) => {
//     // Papa.parse(file, {
//     //   header: false,
//     //   skipEmptyLines: true,
//     //   complete: function(results) {
//     //     try {
//     //       const rows = results?.data || [];
//     //       if (rows.length < 3) {
//     //         resolve({ purchaseOrderData: null, purchasedProductsData: [] });
//     //         return;
//     //       }

//     //       // Row 0: PO header, Row 1: PO values
//     //       const poHeader = rows[0] || [];
//     //       const poValues = rows[1] || [];
//     //       const purchaseOrderData = poHeader.reduce((obj, key, idx) => {
//     //         obj[key] = poValues[idx] ?? '';
//     //         return obj;
//     //       }, {});

//     //       // Row 2: product header, Rows 3..: product values
//     //       const productHeader = rows[2] || [];
//     //       const productRows = rows.slice(3);
//     //       const purchasedProductsData = productRows.map(r => {
//     //         return productHeader.reduce((obj, key, idx) => {
//     //           obj[key] = r[idx] ?? '';
//     //           return obj;
//     //         }, {});
//     //       });

//     //       resolve({ purchaseOrderData, purchasedProductsData });
//     //     } catch (e) {
//     //       reject(e);
//     //     }
//     //   },
//     //   error: reject,
//     // });
//   });
// };

// export default function Index() {
//   const [purchaseOrderFiles, setPurchaseOrderFiles] = useState([]);
//   const [retailPriceFiles, setRetailPriceFiles] = useState([]);
//   const actionData = useActionData()
//   const submit = useSubmit()
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [error, setError] = useState(null);
//   const [downloadLocationOpen, setDownloadLocationOpen] = useState(false);
//   const navigate = useNavigate();
//   const handleMetaobject=useCallback((po, products, retailPrice, vendorSupplierInfo)=>{
//     console.log("handleMetaobject", po, products, retailPrice, vendorSupplierInfo);
//     setIsProcessing(true)
//     const formData = new FormData();
//     formData.append('purchaseOrderData', JSON.stringify(po));
//     formData.append('purchasedProductsData', JSON.stringify(products));
//     formData.append("retailProductsPriceData", JSON.stringify(retailPrice))
//     formData.append('purchaseOrderFileNames', JSON.stringify(purchaseOrderFiles.map(f => ({ name: f.name, size: f.size }))));
//     formData.append('retailPriceFileNames', JSON.stringify(retailPriceFiles.map(f => ({ name: f.name, size: f.size }))));
//     formData.append('vendorSupplierInfo', JSON.stringify(vendorSupplierInfo));
//     submit(formData, { method: "post" });
//   },[submit, purchaseOrderFiles, retailPriceFiles])

//   useEffect(()=>{
//     console.log("actionData", actionData);
//     setIsProcessing(false)
    
//     // Handle errors from action data
//     if (actionData?.success === false) {
//       setError(actionData.error || 'An error occurred while processing the files');
//     } else if (actionData?.success === true) {
//       setError(null); // Clear any previous errors
//     }
//   },[actionData])

//   const handleReadFileData = useCallback(async () => {
//     if (purchaseOrderFiles.length === 0 || retailPriceFiles.length === 0) return;

//     try {
//       setError(null); // Clear any previous errors
      
//       // Process all purchase order files
//       let allPurchaseOrderData = [];
//       let allPurchasedProductsData = [];
//       let vendorSupplierValidation = { isConsistent: true, errors: [], manufacturers: new Set(), suppliers: new Set() };
//       let fileVendorSupplierMap = new Map(); // Track vendor/supplier per file
      
//       for (const file of purchaseOrderFiles) {
//         const { purchaseOrderData: po, purchasedProductsData: products } = await parsePurchaseCsv(file);
//         // console.log(`Processing file: ${file.name}`);
//         // console.log("po", po);
//         // console.log("products", products);
        
//         let manufacturerName = '';
//         let supplierName = '';
        
//         if (po) {
//           // Extract vendor/supplier from this file
//           let rawManufacturerName = (po['Manufacturer'] || '').trim();
//           let rawSupplierName = (po['RepGroup'] || '').trim();
          
//           // Apply fallback logic
//           // If manufacturer is blank, consider Toychestweha as manufacturer name
//           if (!rawManufacturerName) {
//             manufacturerName = 'Toychestweha';
//             console.log(`File ${file.name}: Manufacturer was blank, using fallback: "Toychestweha"`);
//           } else {
//             manufacturerName = rawManufacturerName;
//           }
          
//           // If supplier is blank then consider the manufacturer name
//           if (!rawSupplierName) {
//             supplierName = manufacturerName;
//             console.log(`File ${file.name}: Supplier was blank, using manufacturer name: "${supplierName}"`);
//           } else {
//             supplierName = rawSupplierName;
//           }
          
//           // Always add to validation sets since we now have fallback values
//           vendorSupplierValidation.manufacturers.add(manufacturerName);
//           vendorSupplierValidation.suppliers.add(supplierName);
          
//           // Store vendor/supplier info for this file along with PO data
//           fileVendorSupplierMap.set(file.name, { 
//             manufacturer: manufacturerName, 
//             supplier: supplierName,
//             poData: po
//           });
          
//           console.log(`File ${file.name}: Manufacturer="${manufacturerName}", Supplier="${supplierName}", PO="${po['PO #']}"`);
          
//           // Store all PO data from all files
//           allPurchaseOrderData.push({
//             ...po,
//             _sourceFile: file.name,
//             _manufacturer: manufacturerName,
//             _supplier: supplierName
//           });
//         }
        
//         if (products && products.length > 0) {
//           console.log(`File ${file.name} - Added ${products.length} products`);
//           // Add file information to each product
//           const productsWithFileInfo = products.map(product => ({
//             ...product,
//             _sourceFile: file.name,
//             _manufacturer: manufacturerName,
//             _supplier: supplierName,
//             _poNumber: po?.['PO #'] || ''
//           }));
//           allPurchasedProductsData = [...allPurchasedProductsData, ...productsWithFileInfo];
//         }
//       }
      
//       // Check if vendor/supplier data is consistent across all files
//       if (!vendorSupplierValidation.isConsistent) {
//         const errorMessage = `Vendor/Supplier validation errors:\n${vendorSupplierValidation.errors.join('\n')}`;
//         setError(errorMessage);
//         return;
//       }
      
//       // Validate that we have vendor and supplier data (now with fallback logic, this should always pass)
//       if (vendorSupplierValidation.manufacturers.size === 0 || vendorSupplierValidation.suppliers.size === 0) {
//         setError('Missing Manufacturer or Supplier information in CSV files');
//         return;
//       }
      
//       // console.log('✅ Vendor/Supplier validation passed:');
//       // console.log('📋 Manufacturers found:', Array.from(vendorSupplierValidation.manufacturers));
//       // console.log('📋 Suppliers found:', Array.from(vendorSupplierValidation.suppliers));
//       // console.log('📊 Total products across all files:', allPurchasedProductsData.length);
//       // console.log('🗂️ Files processed:', Array.from(fileVendorSupplierMap.keys()));
      
//       // Process all retail price files
//       let allRetailProductsPriceData = [];
//       for (const file of retailPriceFiles) {
//         const retailData = await readFile(file);
//         if (retailData && retailData.length > 0) {
//           allRetailProductsPriceData = [...allRetailProductsPriceData, ...retailData];
//         }
//       }
      
//       // Convert Map to plain object for JSON serialization
//       const fileMappingObject = {};
//       fileVendorSupplierMap.forEach((value, key) => {
//         fileMappingObject[key] = value;
//       });

//       // Pass the vendor/supplier mapping to handleMetaobject for processing
//       const vendorSupplierInfo = {
//         manufacturers: Array.from(vendorSupplierValidation.manufacturers),
//         suppliers: Array.from(vendorSupplierValidation.suppliers),
//         fileMapping: fileMappingObject
//       };
//       console.log("vendorSupplierInfo", vendorSupplierInfo);
//       // console.log("allPurchaseOrderData", allPurchaseOrderData);
//       // console.log("allPurchasedProductsData", allPurchasedProductsData);
//       // console.log("allRetailProductsPriceData", allRetailProductsPriceData);

//       console.log("fileMappingObject", vendorSupplierInfo.fileMapping);
//       Object.entries(vendorSupplierInfo.fileMapping).forEach(([key, value]) => {
//         console.log("File Name:", key);
//         console.log("Manufacturer:", value.manufacturer);
//         console.log("Supplier:", value.supplier);
//       });
      
//       handleMetaobject(allPurchaseOrderData, allPurchasedProductsData, allRetailProductsPriceData, vendorSupplierInfo);
//     } catch (error) {
//       console.error('Error parsing files:', error);
//       setError(`Error reading files: ${error.message}`);
//     }
//   }, [purchaseOrderFiles, retailPriceFiles, handleMetaobject]);

//   const bothFilesUploaded = purchaseOrderFiles.length > 0 && retailPriceFiles.length > 0;
  
//   const handleDownloadMatrixifyFile = useCallback(async () => {
//     if (actionData?.success && actionData.action === 'purchase_order_entry') {
//       try {
//         const { sheets } = actionData;
//         console.log('sheets', sheets)
//         // Create Excel file with both Metaobjects and Products sheets
//         await writeXlsxFile(sheets, { 
//           sheets: ['Metaobjects', 'Products'], 
//           fileName: actionData.fileName 
//         });
//       } catch (error) {
//         console.error('Error downloading Matrixify file:', error);
//         setError(`Error downloading Matrixify file: ${error.message}`);
//       }
//     }
//   }, [actionData]);
  
//   const handleDownloadLogFile = useCallback(async () => {
//     if (actionData?.success && actionData.action === 'purchase_order_entry') {
//       try {
//         const { logData } = actionData;
//         // Create log file with header information
//         const logContent = logData.join('\n');
//         const blob = new Blob([logContent], { type: 'text/plain' });
//         const url = URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = actionData.logFileName;
//         document.body.appendChild(a);
//         a.click();
//         document.body.removeChild(a);
//         URL.revokeObjectURL(url);
//       } catch (error) {
//         console.error('Error downloading log file:', error);
//         setError(`Error downloading log file: ${error.message}`);
//       }
//     }
//   }, [actionData]);

//   return (
//     <Page backAction={{onAction: () => navigate('/app'), content: "Back to Home"}} title="Back to Home">
//       <TitleBar title="Matrixify Excel Generator" />
//       <BlockStack gap="500">
//         <Layout>
//           <Layout.Section>
//             <Card padding="500">
//               <BlockStack gap="500">
//                 <Box paddingBlockEnd="300">
//                   <Text as="h2" variant="headingXl" alignment="center">Matrixify Excel Generator</Text>
//                   <Text as="p" variant="bodyMd" alignment="center" tone="subdued">
//                     Upload vendor CSV files (with PO details and items) and retail price Excel files to generate Matrixify-compatible Excel files with Vendors, Suppliers, Purchase Orders, and Products
//                   </Text>
//                 </Box>
                
//                 <Divider />
                
//                 <BlockStack gap="500">
//                   <Box paddingBlockStart="200">
//                     <Text as="h3" variant="headingMd">Step 1: Upload Required Files</Text>
//                     <Text as="p" variant="bodyMd" tone="subdued">
//                       Please upload at least one vendor CSV file (with PO details and items) and one retail price file to proceed
//                     </Text>
//                   </Box>

//                   <InlineStack align="space-between" gap="100" blockAlign="start">
//                     <Box width="48%" paddingInlineEnd="100">
//                       <Card background="bg-surface" padding="400">
//                         <BlockStack gap="300">
//                           <Box>
//                             <Text as="h4" variant="headingSm" fontWeight="semibold">Vendor CSV Files</Text>
//                             <Text as="p" variant="bodySm" tone="subdued">CSV files from vendors containing PO details and item information (multiple files supported)</Text>
//                           </Box>
//                           <input
//                             type="file"
//                             id="file1"
//                             accept=".csv"
//                             multiple
//                             onChange={(e) => {
//                               const files = Array.from(e.target.files || []);
//                               setPurchaseOrderFiles(files);
//                             }}
//                             style={{ display: 'none' }}
//                             disabled={isProcessing}
//                           />
//                             <Button 
//                               onClick={() => document.getElementById('file1').click()}
//                               fullWidth
//                               disabled={isProcessing}
//                               variant={purchaseOrderFiles.length > 0 ? 'secondary' : 'primary'}
//                             >
//                               {purchaseOrderFiles.length > 0 ? `Change Vendor Files (${purchaseOrderFiles.length})` : 'Select Vendor Files'}
//                             </Button>
//                           {purchaseOrderFiles.length > 0 && (
//                             <Box paddingBlockStart="200">
//                               <BlockStack gap="200">
//                                 {purchaseOrderFiles.map((file, index) => (
//                                   <Box key={index} background="bg-surface-hover" padding="300" borderRadius="200">
//                                     <InlineStack align="space-between" blockAlign="center">
//                                       <InlineStack gap="200" blockAlign="center">
//                                         <Box>
//                                           <Thumbnail
//                                             source={NoteIcon}
//                                             size="small"
//                                             alt="CSV file"
//                                           />
//                                         </Box>
//                                         <Text as="span" variant="bodyMd" fontWeight="medium">
//                                           {file.name}
//                                         </Text>
//                                         <Badge tone="info">{index + 1}</Badge>
//                                       </InlineStack>
//                                       <InlineStack gap="200" blockAlign="center">
//                                         <Text as="span" variant="bodySm" tone="subdued">
//                                           {(file.size / 1024).toFixed(1)} KB
//                                         </Text>
//                                         <Button
//                                           variant="plain"
//                                           icon={XIcon}
//                                           onClick={() => {
//                                             const newFiles = purchaseOrderFiles.filter((_, i) => i !== index);
//                                             setPurchaseOrderFiles(newFiles);
//                                           }}
//                                           disabled={isProcessing}
//                                           size="small"
//                                         />
//                                       </InlineStack>
//                                     </InlineStack>
//                                   </Box>
//                                 ))}
//                               </BlockStack>
//                             </Box>
//                           )}
//                         </BlockStack>
//                       </Card>
//                     </Box>

//                     <Box width="48%" paddingInlineStart="400">
//                       <Card background="bg-surface" padding="400">
//                         <BlockStack gap="300">
//                           <Box>
//                             <Text as="h4" variant="headingSm" fontWeight="semibold">Retail Price Files</Text>
//                             <Text as="p" variant="bodySm" tone="subdued">Excel or CSV files with retail prices (multiple files supported)</Text>
//                           </Box>
//                           <input
//                             type="file"
//                             id="file2"
//                             accept=".xlsx, .xls"
//                             multiple
//                             onChange={(e) => {
//                               const files = Array.from(e.target.files || []);
//                               setRetailPriceFiles(files);
//                             }}
//                             style={{ display: 'none' }}
//                             disabled={isProcessing}
//                           />
//                           <Button 
//                             onClick={() => document.getElementById('file2').click()}
//                             fullWidth
//                             disabled={isProcessing}
//                             variant={retailPriceFiles.length > 0 ? 'secondary' : 'primary'}
//                           >
//                             {retailPriceFiles.length > 0 ? `Change Price Files (${retailPriceFiles.length})` : 'Select Price Files'}
//                           </Button>
//                           {retailPriceFiles.length > 0 && (
//                             <Box paddingBlockStart="200">
//                               <BlockStack gap="200">
//                                 {retailPriceFiles.map((file, index) => (
//                                   <Box key={index} background="bg-surface-hover" padding="300" borderRadius="200">
//                                     <InlineStack align="space-between" blockAlign="center">
//                                       <InlineStack gap="200" blockAlign="center">
//                                         <Box>
//                                           <Thumbnail
//                                             source={NoteIcon}
//                                             size="small"
//                                             alt="Excel file"
//                                           />
//                                         </Box>
//                                         <Text as="span" variant="bodyMd" fontWeight="medium">
//                                           {file.name}
//                                         </Text>
//                                         <Badge tone="info">{index + 1}</Badge>
//                                       </InlineStack>
//                                       <InlineStack gap="200" blockAlign="center">
//                                         <Text as="span" variant="bodySm" tone="subdued">
//                                           {(file.size / 1024).toFixed(1)} KB
//                                         </Text>
//                                         <Button
//                                           variant="plain"
//                                           icon={XIcon}
//                                           onClick={() => {
//                                             const newFiles = retailPriceFiles.filter((_, i) => i !== index);
//                                             setRetailPriceFiles(newFiles);
//                                           }}
//                                           disabled={isProcessing}
//                                           size="small"
//                                         />
//                                       </InlineStack>
//                                     </InlineStack>
//                                   </Box>
//                                 ))}
//                               </BlockStack>
//                             </Box>
//                           )}
//                         </BlockStack>
//                       </Card>
//                     </Box>
//                   </InlineStack>

//                   <Box paddingBlockStart="400">
//                     <Divider />
//                     <Box paddingBlockStart="400">
//                       {bothFilesUploaded ? (
//                         <BlockStack gap="400">
//                           <Box>
//                             <Text as="h3" variant="headingMd">Step 2: Generate Files</Text>
//                             <Text as="p" variant="bodyMd" tone="subdued">
//                               Process the files to generate Matrixify-compatible Excel files with Vendors, Suppliers, Purchase Orders, and Products
//                             </Text>
//                           </Box>
//                           <div style={{maxWidth: "400px"}}>
//                             <Button 
//                               onClick={handleReadFileData}
//                               primary
//                               variant="primary"
//                               size="large"
//                               disabled={isProcessing}
//                               loading={isProcessing}
//                               fullWidth
//                             >
//                               {isProcessing ? 'Processing...' : 'Generate Excel Files'}
//                             </Button>
//                           </div>
                          
//                           {/* Error Display */}
//                           {error && (
//                             <Box paddingBlockStart="400">
//                               <Card background="bg-critical-subdued" padding="400">
//                                 <BlockStack gap="300">
//                                   <Text as="h4" variant="headingSm" fontWeight="semibold" tone="critical">
//                                     Error Generating Files
//                                   </Text>
//                                   <Text as="p" variant="bodyMd" tone="critical">
//                                     {error}
//                                   </Text>
//                                   <Button 
//                                     onClick={() => setError(null)}
//                                     variant="plain"
//                                     tone="critical"
//                                     size="small"
//                                   >
//                                     Dismiss Error
//                                   </Button>
//                                 </BlockStack>
//                               </Card>
//                             </Box>
//                           )}
//                         </BlockStack>
//                       ) : (
//                         <Box background="bg-surface" padding="400" borderRadius="200" border="divider">
//                           <Text as="p" variant="bodyMd" alignment="center" tone="subdued">
//                             Please upload at least one vendor CSV file and one retail price file to continue
//                           </Text>
//                         </Box>
//                       )}
//                     </Box>
//                   </Box>
                  
//                   {/* Step 3: Download Files */}
//                   {actionData?.success && actionData.action === 'purchase_order_entry' && (
//                     <Box paddingBlockStart="400">
//                       <Divider />
//                       <Box paddingBlockStart="400">
//                         <BlockStack gap="400">
//                           <Box>
//                             <Text as="h3" variant="headingMd">Step 3: Download Generated Files</Text>
//                             <Text as="p" variant="bodyMd" tone="subdued">
//                               Download the Matrixify Excel file and processing log file
//                             </Text>
//                           </Box>

//                           <Card background="bg-surface" padding="300" border="divider">
//                             <BlockStack gap="200">
//                               <Button
//                                 variant="plain"
//                                 onClick={() => setDownloadLocationOpen(!downloadLocationOpen)}
//                                 textAlign="left"
//                                 fullWidth
//                               >
//                                 <InlineStack gap="200" blockAlign="center">
//                                   <Text as="span" variant="headingSm" fontWeight="medium" tone="subdued">
//                                     📁 Choose Download Location
//                                   </Text>
//                                   <Text as="span" variant="bodySm" tone="subdued">
//                                     {downloadLocationOpen ? '▼' : '▶'}
//                                   </Text>
//                                 </InlineStack>
//                               </Button>
//                               <Collapsible
//                                 open={downloadLocationOpen}
//                                 id="download-location-collapsible"
//                                 transition={{ duration: '200ms', timingFunction: 'ease-in-out' }}
//                               >
//                                 <BlockStack gap="200">
//                                   <Text as="p" variant="bodySm" tone="subdued">
//                                     To choose where to save your files, make sure "Ask where to save each file before downloading" is enabled in your browser settings.
//                                   </Text>
//                                   <Text as="p" variant="bodySm" tone="subdued">
//                                     <strong>Quick Setup:</strong> Open Brwoser Settings → Downloads → Toggle "Ask where to save each file before downloading" to ON
//                                   </Text>
//                                 </BlockStack>
//                               </Collapsible>
//                             </BlockStack>
//                           </Card>
//                           <InlineStack gap="400" blockAlign="start">
//                             <Box width="48%">
//                               <Card background="bg-surface" padding="400">
//                                 <BlockStack gap="300">
//                                   <Box>
//                                     <Text as="h4" variant="headingSm" fontWeight="semibold">Matrixify Excel File</Text>
//                                     <Text as="p" variant="bodySm" tone="subdued">
//                                       Contains Vendors, Suppliers, Purchase Orders (Metaobjects) and Products sheets for Matrixify import
//                                     </Text>
//                                   </Box>
//                                   <Button 
//                                     onClick={handleDownloadMatrixifyFile}
//                                     variant="secondary"
//                                     fullWidth
//                                   >
//                                     Download Matrixify File
//                                   </Button>
//                                   <Text as="p" variant="bodySm" tone="subdued" alignment="center">
//                                     {actionData.fileName}
//                                   </Text>
//                                 </BlockStack>
//                               </Card>
//                             </Box>
                            
//                             <Box width="48%">
//                               <Card background="bg-surface" padding="400">
//                                 <BlockStack gap="300">
//                                   <Box>
//                                     <Text as="h4" variant="headingSm" fontWeight="semibold">Log File</Text>
//                                     <Text as="p" variant="bodySm" tone="subdued">
//                                       Contains processing details and header information
//                                     </Text>
//                                   </Box>
//                                   <Button 
//                                     onClick={handleDownloadLogFile}
//                                     variant="secondary"
//                                     fullWidth
//                                   >
//                                     Download Log File
//                                   </Button>
//                                   <Text as="p" variant="bodySm" tone="subdued" alignment="center">
//                                     {actionData.logFileName}
//                                   </Text>
//                                 </BlockStack>
//                               </Card>
//                             </Box>
//                           </InlineStack>
//                         </BlockStack>
//                       </Box>
//                     </Box>
//                   )}
//                 </BlockStack>
//               </BlockStack>
//             </Card>
//           </Layout.Section>
//         </Layout>
//       </BlockStack>
//     </Page>
//   );
// }
