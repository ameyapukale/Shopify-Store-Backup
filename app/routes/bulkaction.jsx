// // Bulk Operation Implementation for Product Fetching with Metafields and Inventory
// const fs = require('fs');
// const readline = require('readline');
// const https = require('https');

// /**
//  * Main function to get all products using Shopify Bulk Operations
//  */
// const getAllProductsBulk = async () => {
//   try {
//     console.log('Starting bulk operation...');
    
//     // Step 1: Start the bulk operation
//     const bulkOperation = await startBulkOperation();
    
//     if (!bulkOperation) {
//       throw new Error('Failed to start bulk operation');
//     }
    
//     console.log(`Bulk operation started with ID: ${bulkOperation.id}`);
    
//     // Step 2: Wait for completion
//     const completedOperation = await waitForBulkOperationCompletion(bulkOperation.id);
    
//     if (!completedOperation.url) {
//       console.log('No data returned from bulk operation');
//       return [];
//     }
    
//     console.log(`Bulk operation completed. Downloading data from: ${completedOperation.url}`);
    
//     // Step 3: Download and process the JSONL data
//     const products = await downloadAndProcessBulkData(completedOperation.url);
    
//     console.log(`Successfully processed ${products.length} products`);
//     return products;
    
//   } catch (error) {
//     console.error('Error in bulk operation:', error);
//     throw error;
//   }
// };

// /**
//  * Start the bulk operation query
//  */
// const startBulkOperation = async () => {
//   const bulkQuery = `#graphql
//     mutation {
//       bulkOperationRunQuery(
//         query: """
//           {
//             products {
//               edges {
//                 node {
//                   id
//                   title
//                   handle
//                   description
//                   descriptionHtml
//                   productType
//                   vendor
//                   tags
//                   status
//                   createdAt
//                   updatedAt
//                   metafields {
//                     edges {
//                       node {
//                         id
//                         namespace
//                         key
//                         value
//                         type
//                         description
//                       }
//                     }
//                   }
//                   variants {
//                     edges {
//                       node {
//                         id
//                         title
//                         price
//                         compareAtPrice
//                         sku
//                         barcode
//                         weight
//                         weightUnit
//                         requiresShipping
//                         taxable
//                         inventoryPolicy
//                         inventoryManagement
//                         inventoryQuantity
//                         metafields {
//                           edges {
//                             node {
//                               id
//                               namespace
//                               key
//                               value
//                               type
//                               description
//                             }
//                           }
//                         }
//                         inventoryItem {
//                           id
//                           sku
//                           tracked
//                           requiresShipping
//                           unitCost {
//                             amount
//                             currencyCode
//                           }
//                           inventoryLevels {
//                             edges {
//                               node {
//                                 id
//                                 location {
//                                   id
//                                   name
//                                 }
//                                 quantities(names: ["available", "committed", "on_hand", "incoming"]) {
//                                   id
//                                   name
//                                   quantity
//                                   updatedAt
//                                 }
//                               }
//                             }
//                           }
//                         }
//                       }
//                     }
//                   }
//                 }
//               }
//             }
//           }
//         """
//       ) {
//         bulkOperation {
//           id
//           status
//         }
//         userErrors {
//           field
//           message
//         }
//       }
//     }`;

//   try {
//     const response = await admin.graphql(bulkQuery);
//     const responseJson = await response.json();

//     if (responseJson.errors) {
//       console.error("GraphQL Errors:", responseJson.errors);
//       throw new Error("Failed to start bulk operation");
//     }

//     const { bulkOperation, userErrors } = responseJson.data.bulkOperationRunQuery;

//     if (userErrors && userErrors.length > 0) {
//       console.error("User Errors:", userErrors);
//       throw new Error(`Bulk operation errors: ${userErrors.map(e => e.message).join(', ')}`);
//     }

//     return bulkOperation;
//   } catch (error) {
//     console.error("Error starting bulk operation:", error);
//     throw error;
//   }
// };

// /**
//  * Wait for bulk operation to complete by polling
//  */
// const waitForBulkOperationCompletion = async (operationId, maxWaitTime = 600000) => { // 10 minutes max
//   const startTime = Date.now();
//   const pollInterval = 5000; // 5 seconds

//   while (Date.now() - startTime < maxWaitTime) {
//     try {
//       const statusQuery = `#graphql
//         query {
//           currentBulkOperation {
//             id
//             status
//             errorCode
//             createdAt
//             completedAt
//             objectCount
//             fileSize
//             url
//             partialDataUrl
//           }
//         }`;

//       const response = await admin.graphql(statusQuery);
//       const responseJson = await response.json();

//       if (responseJson.errors) {
//         console.error("Error checking bulk operation status:", responseJson.errors);
//         throw new Error("Failed to check bulk operation status");
//       }

//       const operation = responseJson.data.currentBulkOperation;
      
//       if (!operation || operation.id !== operationId) {
//         throw new Error("Bulk operation not found or ID mismatch");
//       }

//       console.log(`Bulk operation status: ${operation.status}, Objects processed: ${operation.objectCount}`);

//       if (operation.status === 'COMPLETED') {
//         return operation;
//       }

//       if (operation.status === 'FAILED') {
//         throw new Error(`Bulk operation failed with error: ${operation.errorCode}`);
//       }

//       if (operation.status === 'CANCELED') {
//         throw new Error("Bulk operation was canceled");
//       }

//       // Wait before next poll
//       await new Promise(resolve => setTimeout(resolve, pollInterval));

//     } catch (error) {
//       console.error("Error during polling:", error);
//       throw error;
//     }
//   }

//   throw new Error("Bulk operation timed out");
// };

// /**
//  * Download and process the JSONL data from bulk operation
//  */
// const downloadAndProcessBulkData = async (url) => {
//   const tempFileName = `bulk_data_${Date.now()}.jsonl`;
  
//   try {
//     // Download the file
//     await downloadFile(url, tempFileName);
    
//     // Process the JSONL file
//     const products = await processJSONLFile(tempFileName);
    
//     // Clean up temp file
//     if (fs.existsSync(tempFileName)) {
//       fs.unlinkSync(tempFileName);
//     }
    
//     return products;
    
//   } catch (error) {
//     // Clean up temp file on error
//     if (fs.existsSync(tempFileName)) {
//       fs.unlinkSync(tempFileName);
//     }
//     throw error;
//   }
// };

// /**
//  * Download file from URL
//  */
// const downloadFile = (url, filename) => {
//   return new Promise((resolve, reject) => {
//     const file = fs.createWriteStream(filename);
    
//     https.get(url, (response) => {
//       if (response.statusCode !== 200) {
//         reject(new Error(`Failed to download file: ${response.statusCode}`));
//         return;
//       }
      
//       response.pipe(file);
      
//       file.on('finish', () => {
//         file.close();
//         resolve();
//       });
      
//       file.on('error', (error) => {
//         fs.unlink(filename, () => {}); // Delete file on error
//         reject(error);
//       });
      
//     }).on('error', (error) => {
//       reject(error);
//     });
//   });
// };

// /**
//  * Process JSONL file and organize data into products structure
//  */
// const processJSONLFile = async (filename) => {
//   const products = new Map();
//   const variants = new Map();
//   const metafields = new Map();
//   const inventoryLevels = new Map();
//   const inventoryQuantities = new Map();

//   const fileStream = fs.createReadStream(filename);
//   const rl = readline.createInterface({
//     input: fileStream,
//     crlfDelay: Infinity // Handle Windows line endings
//   });

//   for await (const line of rl) {
//     try {
//       const data = JSON.parse(line);
      
//       // Organize data by type based on the __typename or id pattern
//       if (data.id && data.id.includes('Product/') && data.title) {
//         // This is a product
//         products.set(data.id, {
//           id: data.id,
//           title: data.title,
//           handle: data.handle,
//           description: data.description,
//           descriptionHtml: data.descriptionHtml,
//           productType: data.productType,
//           vendor: data.vendor,
//           tags: data.tags,
//           status: data.status,
//           createdAt: data.createdAt,
//           updatedAt: data.updatedAt,
//           metafields: [],
//           variants: []
//         });
//       } else if (data.id && data.id.includes('ProductVariant/') && data.price !== undefined) {
//         // This is a variant
//         variants.set(data.id, {
//           id: data.id,
//           title: data.title,
//           price: parseFloat(data.price),
//           compareAtPrice: data.compareAtPrice ? parseFloat(data.compareAtPrice) : null,
//           sku: data.sku,
//           barcode: data.barcode,
//           weight: data.weight,
//           weightUnit: data.weightUnit,
//           requiresShipping: data.requiresShipping,
//           taxable: data.taxable,
//           inventoryPolicy: data.inventoryPolicy,
//           inventoryManagement: data.inventoryManagement,
//           inventoryQuantity: data.inventoryQuantity,
//           parentId: data.__parentId,
//           metafields: [],
//           inventory: {
//             inventoryItemId: null,
//             unitCost: null,
//             tracked: false,
//             locations: [],
//             totals: {
//               available: 0,
//               committed: 0,
//               onHand: 0,
//               incoming: 0
//             }
//           }
//         });
//       } else if (data.id && data.id.includes('Metafield/')) {
//         // This is a metafield
//         metafields.set(data.id, {
//           id: data.id,
//           namespace: data.namespace,
//           key: data.key,
//           value: data.value,
//           type: data.type,
//           description: data.description,
//           parentId: data.__parentId
//         });
//       } else if (data.id && data.id.includes('InventoryLevel/')) {
//         // This is an inventory level
//         inventoryLevels.set(data.id, {
//           id: data.id,
//           locationId: data.location?.id,
//           locationName: data.location?.name,
//           parentId: data.__parentId,
//           quantities: []
//         });
//       } else if (data.id && data.id.includes('InventoryQuantity/')) {
//         // This is an inventory quantity
//         inventoryQuantities.set(data.id, {
//           id: data.id,
//           name: data.name,
//           quantity: data.quantity,
//           updatedAt: data.updatedAt,
//           parentId: data.__parentId
//         });
//       } else if (data.id && data.id.includes('InventoryItem/')) {
//         // This is an inventory item - update variant inventory info
//         const variant = [...variants.values()].find(v => v.parentId && 
//           variants.has(data.__parentId) // This should be the variant that owns this inventory item
//         );
//         if (variant) {
//           variant.inventory.inventoryItemId = data.id;
//           variant.inventory.tracked = data.tracked;
//           variant.inventory.unitCost = data.unitCost ? {
//             amount: parseFloat(data.unitCost.amount),
//             currencyCode: data.unitCost.currencyCode
//           } : null;
//         }
//       }
//     } catch (error) {
//       console.error('Error parsing line:', line, error);
//     }
//   }

//   // Now organize the data hierarchically
//   organizeHierarchicalData(products, variants, metafields, inventoryLevels, inventoryQuantities);

//   return Array.from(products.values());
// };

// /**
//  * Organize data into hierarchical structure
//  */
// const organizeHierarchicalData = (products, variants, metafields, inventoryLevels, inventoryQuantities) => {
//   // Attach metafields to products and variants
//   for (const metafield of metafields.values()) {
//     if (products.has(metafield.parentId)) {
//       products.get(metafield.parentId).metafields.push(metafield);
//     } else if (variants.has(metafield.parentId)) {
//       variants.get(metafield.parentId).metafields.push(metafield);
//     }
//   }

//   // Attach inventory quantities to inventory levels
//   for (const quantity of inventoryQuantities.values()) {
//     if (inventoryLevels.has(quantity.parentId)) {
//       inventoryLevels.get(quantity.parentId).quantities.push(quantity);
//     }
//   }

//   // Process inventory levels and attach to variants
//   for (const level of inventoryLevels.values()) {
//     // Find the variant this inventory level belongs to
//     for (const variant of variants.values()) {
//       if (variant.inventory.inventoryItemId && level.parentId === variant.inventory.inventoryItemId) {
//         // Process quantities for this location
//         const quantities = {};
//         level.quantities.forEach(qty => {
//           quantities[qty.name] = {
//             quantity: qty.quantity,
//             updatedAt: qty.updatedAt
//           };
//         });

//         const locationData = {
//           levelId: level.id,
//           locationId: level.locationId,
//           locationName: level.locationName,
//           quantities: quantities,
//           available: quantities.available?.quantity || 0,
//           committed: quantities.committed?.quantity || 0,
//           onHand: quantities.on_hand?.quantity || 0,
//           incoming: quantities.incoming?.quantity || 0
//         };

//         variant.inventory.locations.push(locationData);
//       }
//     }
//   }

//   // Calculate inventory totals for variants
//   for (const variant of variants.values()) {
//     variant.inventory.totals = variant.inventory.locations.reduce((totals, location) => ({
//       available: totals.available + location.available,
//       committed: totals.committed + location.committed,
//       onHand: totals.onHand + location.onHand,
//       incoming: totals.incoming + location.incoming
//     }), {
//       available: 0,
//       committed: 0,
//       onHand: 0,
//       incoming: 0
//     });
//   }

//   // Attach variants to products
//   for (const variant of variants.values()) {
//     if (products.has(variant.parentId)) {
//       products.get(variant.parentId).variants.push(variant);
//     }
//   }
// };

// /**
//  * Alternative: Use webhook approach (requires webhook setup)
//  */
// const getAllProductsBulkWithWebhook = async (webhookUrl) => {
//   try {
//     // First setup webhook subscription (if not already done)
//     await setupBulkOperationWebhook(webhookUrl);
    
//     // Start bulk operation
//     const bulkOperation = await startBulkOperation();
    
//     console.log(`Bulk operation started with ID: ${bulkOperation.id}. Waiting for webhook...`);
    
//     // Return operation ID - the webhook will handle completion
//     return {
//       operationId: bulkOperation.id,
//       status: 'RUNNING',
//       message: 'Bulk operation started. Webhook will be called when complete.'
//     };
    
//   } catch (error) {
//     console.error('Error in bulk operation with webhook:', error);
//     throw error;
//   }
// };

// /**
//  * Setup webhook for bulk operation completion
//  */
// const setupBulkOperationWebhook = async (callbackUrl) => {
//   const webhookMutation = `#graphql
//     mutation {
//       webhookSubscriptionCreate(
//         topic: BULK_OPERATIONS_FINISH
//         webhookSubscription: {
//           callbackUrl: "${callbackUrl}"
//           format: JSON
//         }
//       ) {
//         webhookSubscription {
//           id
//         }
//         userErrors {
//           field
//           message
//         }
//       }
//     }`;

//   try {
//     const response = await admin.graphql(webhookMutation);
//     const responseJson = await response.json();

//     if (responseJson.errors) {
//       console.error("Error setting up webhook:", responseJson.errors);
//       throw new Error("Failed to setup webhook");
//     }

//     const { webhookSubscription, userErrors } = responseJson.data.webhookSubscriptionCreate;

//     if (userErrors && userErrors.length > 0) {
//       console.error("Webhook setup errors:", userErrors);
//       throw new Error(`Webhook setup failed: ${userErrors.map(e => e.message).join(', ')}`);
//     }

//     console.log(`Webhook setup successful with ID: ${webhookSubscription.id}`);
//     return webhookSubscription;
//   } catch (error) {
//     console.error("Error setting up webhook:", error);
//     throw error;
//   }
// };

// /**
//  * Process webhook payload when bulk operation completes
//  */
// const processBulkOperationWebhook = async (webhookPayload) => {
//   try {
//     const operationId = webhookPayload.admin_graphql_api_id;
    
//     // Get the completed operation details
//     const operationQuery = `#graphql
//       query {
//         node(id: "${operationId}") {
//           ... on BulkOperation {
//             id
//             status
//             errorCode
//             createdAt
//             completedAt
//             objectCount
//             fileSize
//             url
//             partialDataUrl
//           }
//         }
//       }`;

//     const response = await admin.graphql(operationQuery);
//     const responseJson = await response.json();

//     if (responseJson.errors) {
//       throw new Error("Failed to get operation details");
//     }

//     const operation = responseJson.data.node;
    
//     if (operation.status === 'COMPLETED' && operation.url) {
//       console.log(`Bulk operation completed. Processing data from: ${operation.url}`);
//       const products = await downloadAndProcessBulkData(operation.url);
//       return products;
//     } else {
//       throw new Error(`Bulk operation failed with status: ${operation.status}`);
//     }
    
//   } catch (error) {
//     console.error('Error processing webhook:', error);
//     throw error;
//   }
// };

// // Helper functions (same as before)
// const getMetafieldValue = (metafields, namespace, key) => {
//   const metafield = metafields.find(mf => mf.namespace === namespace && mf.key === key);
//   return metafield ? metafield.value : null;
// };

// const getInventorySummary = (variant) => {
//   if (!variant.inventory.tracked) {
//     return {
//       tracked: false,
//       message: "Inventory not tracked for this variant"
//     };
//   }

//   return {
//     tracked: true,
//     totalAvailable: variant.inventory.totals.available,
//     totalCommitted: variant.inventory.totals.committed,
//     totalOnHand: variant.inventory.totals.onHand,
//     totalIncoming: variant.inventory.totals.incoming,
//     unitCost: variant.inventory.unitCost,
//     locationCount: variant.inventory.locations.length,
//     locations: variant.inventory.locations
//   };
// };

// // Export functions
// module.exports = {
//   getAllProductsBulk,
//   getAllProductsBulkWithWebhook,
//   processBulkOperationWebhook,
//   getMetafieldValue,
//   getInventorySummary
// };

// // Example usage:
// /*
// // Polling approach
// try {
//   const products = await getAllProductsBulk();
//   console.log(`Retrieved ${products.length} products with full data`);
  
//   // Access data same as before
//   const firstProduct = products[0];
//   const customMetafield = getMetafieldValue(firstProduct.metafields, 'custom', 'special_field');
  
//   const firstVariant = firstProduct.variants[0];
//   const inventorySummary = getInventorySummary(firstVariant);
//   console.log('Inventory Summary:', inventorySummary);
  
// } catch (error) {
//   console.error('Bulk operation failed:', error);
// }

// // Webhook approach (if you have webhook endpoint setup)
// try {
//   const result = await getAllProductsBulkWithWebhook('https://your-app.com/webhooks/bulk-complete');
//   console.log('Bulk operation started:', result);
  
//   // Your webhook endpoint should call processBulkOperationWebhook(payload)
//   // when it receives the bulk_operations/finish webhook
  
// } catch (error) {
//   console.error('Bulk operation setup failed:', error);
// }
// */