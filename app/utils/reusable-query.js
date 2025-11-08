import prisma from "../db.server";

// Metaobject type definitions
const VENDOR_DEFINITION = {
  type: 'vendors',
  name: 'Vendors',
  fieldDefinitions: [
    {
      "name": "Name",
      "key": "name",
      "type": "single_line_text_field",
      "required": true
    },
    {
      "name": "Unique Code",
      "key": "unique_code",
      "type": "single_line_text_field",
      "required": true
    }
  ]
};

const SUPPLIER_DEFINITION = {
  type: 'suppliers',
  name: 'Suppliers',
  fieldDefinitions: [
    {
      "name": "Name",
      "key": "name",
      "type": "single_line_text_field",
      "required": true
    },
    {
      "name": "Unique Code",
      "key": "unique_code",
      "type": "single_line_text_field",
      "required": true
    }
  ]
};

const PURCHASE_ORDER_DEFINITION = {
  type: 'purchase_orders',
  name: 'Purchase Orders',
  fieldDefinitions: [
    {
      "name": "PO Number",
      "key": "po_number",
      "type": "single_line_text_field",
      "required": true
    },
    {
      "name": "Supplier",
      "key": "supplier",
      "type": "single_line_text_field",
      "required": true
    },
    {
      "name": "Manufacturer",
      "key": "manufacturer",
      "type": "single_line_text_field",
      "required": true
    },
    {
      "name": "Vendor Unique Code",
      "key": "vendor_unique_code",
      "type": "single_line_text_field",
      "required": true
    },
    {
      "name": "Order Date",
      "key": "order_date",
      "type": "date",
      "required": true
    },
    {
      "name": "Request Date",
      "key": "request_date",
      "type": "date",
      "required": true
    },
    {
      "name": "Ship Date",
      "key": "ship_date",
      "type": "date",
      "required": true
    },
    {
      "name": "Order Total",
      "key": "order_total",
      "type": "number_decimal",
      "required": true,
      "validations": [
        {
          "name": "min",
          "value": "0"
        }
      ]
    },
    {
      "name": "Created By",
      "key": "created_by",
      "type": "single_line_text_field",
      "required": false
    }
  ]
};
  
  /**
   * Read metaobject data
   * @param {Object} admin - Shopify Admin API client
   * @param {string} type - The type of metaobject to read
   * @param {number} first - The number of metaobjects to read
   * @returns {Promise<Array>} Array of metaobjects
   */

  export const readMetaobjectData = async (admin, { type, first }) => {
      try {
        const response = await admin.graphql(`
          query GetMetaobjects($type: String!, $first: Int!) {
            metaobjects(type: $type, first: $first) {
              edges {
                node {
                  handle
                  type
                  fields {
                    key
                    value
                  }
                }
              }
            }
          }
        `, { variables: { type, first } });
    
        const { data } = await response.json ? await response.json() : response;
        return data.metaobjects.edges.map(edge => edge.node);
      } catch (error) {
        console.error('Error reading metaobject data:', error);
        throw error;
      }
  };
    
  
  /**
   * Create a metaobject definition
   * @param {Object} admin - Shopify Admin API client
   * @returns {Promise<Object>} The created metaobject definition
   */
  export const createMetaobjectDefinition = async (admin) => {
    console.log('Creating metaobject definitions');
    
    try {
      // Create Vendor metaobject definition
      const vendorDefinition = {
        name: VENDOR_DEFINITION.name,
        type: VENDOR_DEFINITION.type,
        fieldDefinitions: VENDOR_DEFINITION.fieldDefinitions
      };

      let vendorData;
      try {
        const vendorResponse = await admin.graphql(`
          mutation CreateVendorMetaobjectDefinition($definition: MetaobjectDefinitionCreateInput!) {
            metaobjectDefinitionCreate(definition: $definition) {
              metaobjectDefinition {
                id
                name
                type
                fieldDefinitions {
                  key
                  name
                  type {
                    name
                  }
                }
              }
              userErrors {
                field
                message
                code
              }
            }
          }
        `, { variables: { definition: vendorDefinition } });

        vendorData = await vendorResponse.json ? await vendorResponse.json() : vendorResponse;
        console.log('Vendor metaobject definition created', vendorData);

        if (vendorData.data.metaobjectDefinitionCreate.userErrors.length) {
          console.warn('Vendor definition creation warnings:', vendorData.data.metaobjectDefinitionCreate.userErrors);
        }
      } catch (error) {
        console.warn('Vendor definition might already exist or failed to create:', error.message);
        vendorData = { data: { metaobjectDefinitionCreate: { metaobjectDefinition: null, userErrors: [] } } };
      }

      // Create Supplier metaobject definition
      const supplierDefinition = {
        name: SUPPLIER_DEFINITION.name,
        type: SUPPLIER_DEFINITION.type,
        fieldDefinitions: SUPPLIER_DEFINITION.fieldDefinitions
      };

      let supplierData;
      try {
        const supplierResponse = await admin.graphql(`
          mutation CreateSupplierMetaobjectDefinition($definition: MetaobjectDefinitionCreateInput!) {
            metaobjectDefinitionCreate(definition: $definition) {
              metaobjectDefinition {
                id
                name
                type
                fieldDefinitions {
                  key
                  name
                  type {
                    name
                  }
                }
              }
              userErrors {
                field
                message
                code
              }
            }
          }
        `, { variables: { definition: supplierDefinition } });

        supplierData = await supplierResponse.json ? await supplierResponse.json() : supplierResponse;
        console.log('Supplier metaobject definition created', supplierData);

        if (supplierData.data.metaobjectDefinitionCreate.userErrors.length) {
          console.warn('Supplier definition creation warnings:', supplierData.data.metaobjectDefinitionCreate.userErrors);
        }
      } catch (error) {
        console.warn('Supplier definition might already exist or failed to create:', error.message);
        supplierData = { data: { metaobjectDefinitionCreate: { metaobjectDefinition: null, userErrors: [] } } };
      }

      // Create Purchase Order metaobject definition
      const purchaseOrderDefinition = {
        name: PURCHASE_ORDER_DEFINITION.name,
        type: PURCHASE_ORDER_DEFINITION.type,
        fieldDefinitions: PURCHASE_ORDER_DEFINITION.fieldDefinitions
      };

      let purchaseOrderData;
      try {
        const purchaseOrderResponse = await admin.graphql(`
          mutation CreatePurchaseOrderMetaobjectDefinition($definition: MetaobjectDefinitionCreateInput!) {
            metaobjectDefinitionCreate(definition: $definition) {
              metaobjectDefinition {
                id
                name
                type
                fieldDefinitions {
                  key
                  name
                  type {
                    name
                  }
                }
              }
              userErrors {
                field
                message
                code
              }
            }
          }
        `, { variables: { definition: purchaseOrderDefinition } });

        purchaseOrderData = await purchaseOrderResponse.json ? await purchaseOrderResponse.json() : purchaseOrderResponse;
        console.log('Purchase Order metaobject definition created', purchaseOrderData);

        if (purchaseOrderData.data.metaobjectDefinitionCreate.userErrors.length) {
          console.warn('Purchase Order definition creation warnings:', purchaseOrderData.data.metaobjectDefinitionCreate.userErrors);
        }
      } catch (error) {
        console.warn('Purchase Order definition might already exist or failed to create:', error.message);
        purchaseOrderData = { data: { metaobjectDefinitionCreate: { metaobjectDefinition: null, userErrors: [] } } };
      }

      return {
        vendor: vendorData.data.metaobjectDefinitionCreate.metaobjectDefinition,
        supplier: supplierData.data.metaobjectDefinitionCreate.metaobjectDefinition,
        purchaseOrder: purchaseOrderData.data.metaobjectDefinitionCreate.metaobjectDefinition
      };
    } catch (error) {
      console.error('Error creating metaobject definitions:', error);
      throw error;
    }
  };
    
  
  /**
   * Add entry to metaobject
   * @param {Object} admin - Shopify Admin API client
   * @param {Object} data - The data to add to the metaobject
   * @returns {Promise<Object>} The created metaobject entry
   */
  
  // await addDataToMetaobject(admin, {
  //     data: {
  //       vendor: "Acme Corp",
  //       vendor_code: "ACM123",
  //       po_number: "PO-456",
  //       order_date: "2025-08-12",
  //       request_date: "2025-08-15",
  //       ship_date: "2025-08-20",
  //       order_total: 1200.50
  //     }
  //   });
    
  export const addDataToMetaobject = async (admin, { poData }) => {
      try {
        const metaobjectInput = {
          type: PURCHASE_ORDER_DEFINITION.type,
          handle: poData.po_number, // auto-generate unique handle
          fields: Object.entries(poData).map(([key, value]) => ({
            key: key.toLowerCase(),
            value: value?.toString() || ''
          }))
        };
    
        const response = await admin.graphql(`
          mutation CreateMetaobject($metaobject: MetaobjectCreateInput!) {
            metaobjectCreate(metaobject: $metaobject) {
              metaobject {
                id
                handle
                type
                fields {
                  key
                  value
                }
              }
              userErrors {
                field
                message
                code
              }
            }
          }
        `, { variables: { metaobject: metaobjectInput } });
    
        const { data } = await response.json ? await response.json() : response;
    
        if (data.metaobjectCreate.userErrors.length) {
          throw new Error(
            `Metaobject creation failed: ${data.metaobjectCreate.userErrors.map(e => e.message).join(', ')}`
          );
        }
    
        return data.metaobjectCreate.metaobject;
      } catch (error) {
        console.error('Error creating metaobject entry:', error);
        throw error;
      }
  };

  // Create a metaobject entry using explicit input (keeps route API stable)
  export const createMetaobject = async (admin, { type, handle, fields, userEmail }) => {
      try {
        const metaobjectInput = {
          type,
          handle,
          fields,
        };

        // If user email is provided, add it as a custom field to track who created it
        if (userEmail) {
          metaobjectInput.fields = [
            ...fields,
            { key: 'created_by', value: userEmail }
          ];
        }

        const response = await admin.graphql(`
          mutation CreateMetaobject($metaobject: MetaobjectCreateInput!) {
            metaobjectCreate(metaobject: $metaobject) {
              metaobject {
                id
                handle
                type
                fields {
                  key
                  value
                }
              }
              userErrors {
                field
                message
                code
              }
            }
          }
        `, { variables: { metaobject: metaobjectInput } });

        const { data } = await response.json ? await response.json() : response;

        if (data.metaobjectCreate.userErrors.length) {
          throw new Error(
            `Metaobject creation failed: ${data.metaobjectCreate.userErrors.map(e => e.message).join(', ')}`
          );
        }

        return data.metaobjectCreate.metaobject;
      } catch (error) {
        console.error('Error creating metaobject entry:', error);
        throw error;
      }
  };
    


// purchase order entry
// Normalize manufacturer name for stable comparisons
export const normalizeManufacturerName = (name) => {
    return (name || '')
      .toUpperCase()
      .normalize('NFKD')
      .replace(/[^A-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };
  
  // Tokenize and remove common suffixes/stop words
export  const tokenizeCoreWords = (normalizedName) => {
    const STOP_WORDS = new Set(['INC', 'LLC', 'LTD', 'CO', 'COMPANY', 'THE', 'AND']);
    return normalizedName
      .split(' ')
      .filter(Boolean)
      .filter((w) => !STOP_WORDS.has(w));
  };
  
  // Generate a 4-letter code from tokens and avoid collisions using variants
export  const generateNameBasedCode = (tokens, usedCodes) => {
    const padToFour = (s) => (s + 'XXXX').slice(0, 4);
    const firstN = (w, n) => (w || '').slice(0, n);
  
    const t = tokens;
    const t0 = t[0] || '';
    const t1 = t[1] || '';
    const t2 = t[2] || '';
    const t3 = t[3] || '';
  
    const candidates = [];
  
    // 1) 3+1: first 3 of first word + first of second word
    if (t0) candidates.push(padToFour(firstN(t0, 3) + firstN(t1, 1)));
  
    // 2) 2+2: first 2 of first + first 2 of second
    if (t0) candidates.push(padToFour(firstN(t0, 2) + firstN(t1, 2)));
  
    // 3) 1+1+1+1 from up to first 4 tokens
    candidates.push(padToFour(firstN(t0, 1) + firstN(t1, 1) + firstN(t2, 1) + firstN(t3, 1)));
  
    // 4) First 4 of first word
    if (t0) candidates.push(padToFour(firstN(t0, 4)));
  
    // 5) 2+1+1: first 2 of first + first of second + first of third
    candidates.push(padToFour(firstN(t0, 2) + firstN(t1, 1) + firstN(t2, 1)));
  
    // 6) 3 + rotational suffix over A..Z
    if (t0) {
      const base3 = padToFour(firstN(t0, 3)).slice(0, 3);
      for (let i = 0; i < 26; i++) {
        candidates.push(base3 + String.fromCharCode(65 + i));
      }
    }
  
    for (const c of candidates) {
      if (c && !usedCodes.has(c)) return c;
    }
  
    // Fallback: derive deterministic 4 letters from a simple hash
    let h = 0;
    const s = (t.join(' ') || 'XXXX');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const fallback = [
      alphabet[(h >>> 0) % 26],
      alphabet[(h >>> 5) % 26],
      alphabet[(h >>> 10) % 26],
      alphabet[(h >>> 15) % 26],
    ].join('');
    if (!usedCodes.has(fallback)) return fallback;
  
    // As last resort, iterate variants
    for (let i = 0; i < 26 * 26; i++) {
      const c = fallback.slice(0, 2) + alphabet[(i / 26) | 0] + alphabet[i % 26];
      if (!usedCodes.has(c)) return c;
    }
    throw new Error('Unable to generate unique 4-letter code');
  };

// Generate a unique code for suppliers (can vary in length)
export const generateSupplierCode = (supplierName, usedCodes) => {
  const normalized = supplierName
    .toUpperCase()
    .normalize('NFKD')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  const tokens = normalized.split(' ').filter(Boolean);
  let code = '';
  
  // Try different combinations
  if (tokens.length >= 2) {
    code = (tokens[0].slice(0, 2) + tokens[1].slice(0, 2)).toUpperCase();
  } else if (tokens.length === 1) {
    code = tokens[0].slice(0, 4).toUpperCase();
  }
  
  // If code exists, add numbers
  let counter = 1;
  let finalCode = code;
  while (usedCodes.has(finalCode)) {
    finalCode = `${code}${counter}`;
    counter++;
  }
  
  return finalCode;
};

// Find or create vendor
export const findOrCreateVendor = async (existingVendors, vendorName) => {
  try {
    const existingVendor = existingVendors.find(v => {
      const fields = v.fields.reduce((acc, f) => { acc[f.key] = f.value; return acc; }, {});
      return normalizeManufacturerName(fields.name) === normalizeManufacturerName(vendorName);
    });
    
    if (existingVendor) {
      const fields = existingVendor.fields.reduce((acc, f) => { acc[f.key] = f.value; return acc; }, {});
      return {
        unique_code: fields.unique_code,
        exists: true
      };
    }
    
    // Create new vendor
    const usedCodes = new Set(existingVendors.map(v => {
      const fields = v.fields.reduce((acc, f) => { acc[f.key] = f.value; return acc; }, {});
      return fields.unique_code;
    }).filter(Boolean));
    
    const tokens = tokenizeCoreWords(normalizeManufacturerName(vendorName));
    const uniqueCode = generateNameBasedCode(tokens, usedCodes);
    
    const fields = [
      { key: 'name', value: vendorName },
      { key: 'unique_code', value: uniqueCode }
    ];
    
    return {
      unique_code: uniqueCode,
      exists: false,
      fields
    };
  } catch (error) {
    console.error('Error finding/creating vendor:', error);
    throw error;
  }
};

// Find or create supplier
export const findOrCreateSupplier = async (existingSuppliers, supplierName) => {
  try {
    const existingSupplier = existingSuppliers.find(s => {
      const fields = s.fields.reduce((acc, f) => { acc[f.key] = f.value; return acc; }, {});
      return normalizeManufacturerName(fields.name) === normalizeManufacturerName(supplierName);
    });
    
    if (existingSupplier) {
      const fields = existingSupplier.fields.reduce((acc, f) => { acc[f.key] = f.value; return acc; }, {});
      return {
        unique_code: fields.unique_code,
        exists: true
      };
    }
    
    // Create new supplier
    const usedCodes = new Set(existingSuppliers.map(s => {
      const fields = s.fields.reduce((acc, f) => { acc[f.key] = f.value; return acc; }, {});
      return fields.unique_code;
    }).filter(Boolean));
    
    const uniqueCode = generateSupplierCode(supplierName, usedCodes);
    
    const fields = [
      { key: 'name', value: supplierName },
      { key: 'unique_code', value: uniqueCode }
    ];
    
    return {
      unique_code: uniqueCode,
      exists: false,
      fields
    };
  } catch (error) {
    console.error('Error finding/creating supplier:', error);
    throw error;
  }
};

// Find or create purchase order
export const findOrCreatePurchaseOrder = async (admin, poData, supplierCode, userEmail) => {
  try {
    const handle = `${supplierCode}-${poData.po_number}`;
    
    // Search existing purchase orders
    const existingPOs = await readMetaobjectData(admin, { type: 'purchase_order', first: 250 });
    const existingPO = existingPOs.find(po => po.handle === handle);
    
    if (existingPO) {
      return {
        id: existingPO.id,
        handle: existingPO.handle,
        exists: true
      };
    }
    
    // Create new purchase order
    const fields = [
      { key: 'po_number', value: poData.po_number },
      { key: 'supplier', value: poData.supplier },
      { key: 'manufacturer', value: poData.manufacturer },
      { key: 'vendor_unique_code', value: poData.vendor_unique_code },
      { key: 'order_date', value: poData.order_date },
      { key: 'request_date', value: poData.request_date },
      { key: 'ship_date', value: poData.ship_date },
      { key: 'order_total', value: poData.order_total }
    ];
    
    const created = await createMetaobject(admin, { 
      type: 'purchase_order', 
      handle, 
      fields,
      userEmail 
    });
    
    return {
      id: created.id,
      handle: created.handle,
      exists: false
    };
  } catch (error) {
    console.error('Error finding/creating purchase order:', error);
    throw error;
  }
};

export const shopifyFetch = async (shop, query, variables={}) => {
  const session = await prisma.session.findFirst({
    where: {
      shop: shop
    }
  })
  if (!session) {
    throw new Error('Session not found');
  }
  const accessToken = session.accessToken;
  const response = await fetch(`https://${shop}/admin/api/2025-01/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken
    },
    body: JSON.stringify({ query })
  });
  return response.json();
}


// find  vendor metaobject data
export const findVendorMetaobjectData = async (admin) => {
  const vendorData = await readMetaobjectData(admin, { type: 'vendors', first: 250 });
  return vendorData;
}

// find  supplier metaobject data
export const findSupplierMetaobjectData = async (admin) => {
  const supplierData = await readMetaobjectData(admin, { type: 'suppliers', first: 250 });
  return supplierData;
}

// find  purchase order metaobject data
export const findPurchaseOrderMetaobjectData = async (admin) => {
  const purchaseOrderData = await readMetaobjectData(admin, { type: 'purchase_orders', first: 250 });
  return purchaseOrderData;
}