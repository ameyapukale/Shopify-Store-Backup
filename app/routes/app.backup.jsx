import { useEffect, useCallback } from "react";
import { useFetcher, Form, useActionData, useSubmit } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  Button,
  BlockStack,
  Box,
  List,
  Link,
  InlineStack,
} from "@shopify/polaris";

import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import writeXlsxFile from 'write-excel-file';

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  // Function to fetch all products with pagination
//   const getAllProducts = async () => {
//   let allProducts = [];
//   let hasNextPage = true;
//   let cursor = null;

//   const productQuery = `#graphql
//     query GetProducts($cursor: String) {
//       products(first: 50, after: $cursor) {
//         edges {
//           node {
//             id
//             title
//             handle
//             description
//             descriptionHtml
//             productType
//             vendor
//             tags
//             status
//             createdAt
//             updatedAt
//             metafields(first: 5) {
//               edges {
//                 node {
//                   id
//                   namespace
//                   key
//                   value
//                   type
//                   description
//                 }
//               }
//             }
//             variants(first: 10) {
//               edges {
//                 node {
//                   id
//                   title
//                   price
//                   compareAtPrice
//                   sku
//                   barcode
//                   taxable
//                   inventoryPolicy
//                   inventoryQuantity
//                   inventoryItem {
//                     id
//                     sku
//                     tracked
//                     unitCost {
//                       amount
//                       currencyCode
//                     }
//                     inventoryLevels(first: 50) {
//                       edges {
//                         node {
//                           id
//                           location {
//                             id
//                             name
//                           }
//                           quantities(names: ["available", "committed", "on_hand", "incoming"]) {
//                             id
//                             name
//                             quantity
//                             updatedAt
//                           }
//                         }
//                       }
//                     }
//                   }
//                 }
//               }
//             }
//           }
//         }
//         pageInfo {
//           hasNextPage
//           endCursor
//         }
//       }
//     }
//   `;

//   while (hasNextPage) {
//     try {
//       const response = await admin.graphql(productQuery, { variables: { cursor } });
//       const responseJson = await response.json();

//       if (responseJson.errors) {
//         console.error("GraphQL Errors:", responseJson.errors);
//         throw new Error("Failed to fetch products");
//       }

//       const products = responseJson.data.products;

//       if (products?.edges?.length) {
//         const processedProducts = products.edges.map(({ node: product }) => {
//           // ✅ Extract node properly here

//           const productMetafields = product.metafields?.edges?.map(edge => ({
//             id: edge.node.id,
//             namespace: edge.node.namespace,
//             key: edge.node.key,
//             value: edge.node.value,
//             type: edge.node.type,
//             description: edge.node.description
//           })) || [];

//           const enhancedVariants = product.variants?.edges?.map(({ node: variant }) => {
//             const inventoryData = {
//               inventoryItemId: variant.inventoryItem?.id || null,
//               tracked: variant.inventoryItem?.tracked || false,
//               unitCost: variant.inventoryItem?.unitCost
//                 ? {
//                     amount: parseFloat(variant.inventoryItem.unitCost.amount),
//                     currencyCode: variant.inventoryItem.unitCost.currencyCode
//                   }
//                 : null,
//               locations: []
//             };

//             if (variant.inventoryItem?.inventoryLevels?.edges) {
//               inventoryData.locations = variant.inventoryItem.inventoryLevels.edges.map(({ node: level }) => {
//                 const quantities = {};
//                 (level.quantities || []).forEach(qty => {
//                   quantities[qty.name] = qty.quantity;
//                 });

//                 return {
//                   locationId: level.location?.id,
//                   locationName: level.location?.name,
//                   available: quantities.available || 0,
//                   committed: quantities.committed || 0,
//                   onHand: quantities.on_hand || 0,
//                   incoming: quantities.incoming || 0
//                 };
//               });
//             }

//             return {
//               id: variant.id,
//               title: variant.title,
//               price: parseFloat(variant.price),
//               compareAtPrice: variant.compareAtPrice ? parseFloat(variant.compareAtPrice) : null,
//               sku: variant.sku,
//               barcode: variant.barcode,
//               taxable: variant.taxable,
//               inventoryPolicy: variant.inventoryPolicy,
//               inventoryQuantity: variant.inventoryQuantity,
//               inventory: inventoryData
//             };
//           }) || [];

//           return {
//             id: product.id,
//             title: product.title,
//             handle: product.handle,
//             description: product.description,
//             descriptionHtml: product.descriptionHtml,
//             productType: product.productType,
//             vendor: product.vendor,
//             tags: product.tags,
//             status: product.status,
//             createdAt: product.createdAt,
//             updatedAt: product.updatedAt,
//             metafields: productMetafields,
//             variants: enhancedVariants
//           };
//         });

//         allProducts = allProducts.concat(processedProducts);
//         hasNextPage = products.pageInfo?.hasNextPage;
//         cursor = products.pageInfo?.endCursor;

//         console.log(`Fetched ${processedProducts.length} products. Total so far: ${allProducts.length}`);
//         await new Promise(r => setTimeout(r, 3000));
//       } else {
//         hasNextPage = false;
//       }
//     } catch (error) {
//       console.error("Error fetching products:", error);
//       throw error;
//     }
//   }

//   console.log("✅ All products fetched:", allProducts.length);
//   return allProducts;
// };

// app/utils/getAllProducts.server.js
  


  function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
  }

  const getAllOrders = async () => {
    let allOrders = [];
    let hasNextPage = true;
    let cursor = null;

    while (hasNextPage) {
      const query = `
        #graphql
        query GetOrders($cursor: String) {
          orders(first: 50, after: $cursor) {
            edges {
              node {
                id
                name
                email
                createdAt
                totalPriceSet {
                  shopMoney {
                    amount
                    currencyCode
                  }
                }
                displayFinancialStatus
                displayFulfillmentStatus
                customerAcceptsMarketing
                customer {
                  firstName
                  lastName
                  email
                }
                shippingAddress {
                  firstName
                  lastName
                  address1
                  address2
                  city
                  province
                  country
                  zip
                  phone
                }
                lineItems(first: 50) {
                  edges {
                    node {
                      title
                      quantity
                      sku
                      variant {
                        price
                      }
                    }
                  }
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `;

      const response = await admin.graphql(query, { variables: { cursor } });
      const responseJson = await response.json();

      if (responseJson.errors) {
        console.error("GraphQL Errors:", responseJson.errors);
        throw new Error("Failed to fetch orders");
      }

      const orders = responseJson.data.orders;
        // console.log('orders', JSON.stringify(orders));
      allOrders = allOrders.concat(orders.edges.map(e => e.node));

      hasNextPage = orders.pageInfo?.hasNextPage;
      cursor = orders.pageInfo?.endCursor;
      sleep(3000);
    }

    return allOrders;
  };

  const getAllCustomers = async () => {
  let allCustomers = [];
  let hasNextPage = true;
  let cursor = null;

  const customerQuery = `
    #graphql
    query CustomerList($cursor: String) {
      customers(first: 50, after: $cursor) {
        nodes {
          id
          firstName
          lastName
          email
          createdAt
          updatedAt
          numberOfOrders
          state
          amountSpent {
            amount
            currencyCode
          }
          verifiedEmail
          taxExempt
          tags
          addresses {
            id
            firstName
            lastName
            address1
            city
            province
            country
            zip
            phone
            name
            provinceCode
            countryCodeV2
          }
          defaultAddress {
            id
            address1
            city
            province
            country
            zip
            phone
            provinceCode
            countryCodeV2
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }`;

  while (hasNextPage) {
    try {
      const response = await admin.graphql(customerQuery, { variables: { cursor } });
      const responseJson = await response.json();

      if (responseJson.errors) {
        console.error("GraphQL Errors:", responseJson.errors);
        throw new Error("Failed to fetch customers");
      }

      const customers = responseJson.data.customers;
      if (customers?.nodes?.length) {
        allCustomers = allCustomers.concat(customers.nodes);
        hasNextPage = customers.pageInfo.hasNextPage;
        cursor = customers.pageInfo.endCursor;
        console.log(`Fetched ${customers.nodes.length} customers. Total so far: ${allCustomers.length}`);
        await new Promise(r => setTimeout(r, 1000)); // gentle rate limit
      } else {
        hasNextPage = false;
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
      throw error;
    }
  }

  console.log("✅ All customers fetched:", allCustomers.length);
  return allCustomers;
};

  const getAllMetaobjects = async () => {
    // Prepare containers for each metaobject type
    let supplierRows = [];
    let purchaseOrderRows = [];
    let vendorRows = [];

    // Helper to fetch metaobjects of a given type
    const fetchMetaobjectsByType = async (metaType) => {
      let allRecords = [];
      let hasNextPage = true;
      let cursor = null;

      while (hasNextPage) {
        const query = `
          #graphql
          query GetMetaobjects($type: String!, $cursor: String) {
            metaobjects(type: $type, first: 50, after: $cursor) {
              edges {
                node {
                  id
                  type
                  handle
                  fields {
                    key
                    value
                  }
                }
              }
              pageInfo {
                hasNextPage
                endCursor
              }
            }
          }
        `;

        try {
          const response = await admin.graphql(query, { variables: { type: metaType, cursor } });
          const responseJson = await response.json();

          if (responseJson.errors) {
            console.error(`GraphQL Errors for ${metaType}:`, responseJson.errors);
            throw new Error(`Failed to fetch metaobjects of type ${metaType}`);
          }

          const edges = responseJson.data?.metaobjects?.edges || [];
          const formatted = edges.map(({ node }) => {
            const row = {
              id: node.id,
              type: node.type,
              handle: node.handle,
            };
            if (Array.isArray(node.fields)) {
              node.fields.forEach((field) => {
                row[field.key] = field.value;
              });
            }
            return row;
          });

          allRecords = allRecords.concat(formatted);
          hasNextPage = responseJson.data.metaobjects.pageInfo.hasNextPage;
          cursor = responseJson.data.metaobjects.pageInfo.endCursor;

          console.log(`Fetched ${formatted.length} records for type ${metaType}. Total: ${allRecords.length}`);
          await new Promise((r) => setTimeout(r, 1000)); // throttle
        } catch (error) {
          console.error(`Error fetching metaobjects for ${metaType}:`, error);
          hasNextPage = false;
        }
      }

      return allRecords;
    };

    // Fetch each metaobject type separately
    
    // Flatten and clean each for Excel or JSON export
    supplierRows = suppliers.map((mo) => ({
      id: mo.id || "",
      handle: mo.handle || "",
      ...Object.fromEntries(Object.entries(mo).filter(([key]) => !["id", "type", "handle"].includes(key))),
    }));

    purchaseOrderRows = purchaseOrders.map((mo) => ({
      id: mo.id || "",
      handle: mo.handle || "",
      ...Object.fromEntries(Object.entries(mo).filter(([key]) => !["id", "type", "handle"].includes(key))),
    }));

    vendorRows = vendors.map((mo) => ({
      id: mo.id || "",
      handle: mo.handle || "",
      ...Object.fromEntries(Object.entries(mo).filter(([key]) => !["id", "type", "handle"].includes(key))),
    }));

    // Return them as individual arrays
    console.log(`✅ Metaobjects fetched — Suppliers: ${supplierRows.length}, Purchase Orders: ${purchaseOrderRows.length}, Vendors: ${vendorRows.length}`);

    return {
      suppliers: supplierRows,
      purchaseOrders: purchaseOrderRows,
      vendors: vendorRows,
    };
  };

  const fetchMetaobjectsByType = async (metaType) => {
    let allRecords = [];
    let hasNextPage = true;
    let cursor = null;
    while (hasNextPage) {
      const query = `
        #graphql
        query GetMetaobjects($type: String!, $cursor: String) {
          metaobjects(type: $type, first: 50, after: $cursor) {
            edges {
              node {
                id
                type
                handle
                fields {
                  key
                  value
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      `;

      try {
        const response = await admin.graphql(query, { variables: { type: metaType, cursor } });
        const responseJson = await response.json();

        if (responseJson.errors) {
          console.error(`GraphQL Errors for ${metaType}:`, responseJson.errors);
          throw new Error(`Failed to fetch metaobjects of type ${metaType}`);
        }

        const edges = responseJson.data?.metaobjects?.edges || [];
        const formatted = edges.map(({ node }) => {
          const row = {
            id: node.id,
            type: node.type,
            handle: node.handle,
          };
          if (Array.isArray(node.fields)) {
            node.fields.forEach((field) => {
              row[field.key] = field.value;
            });
          }
          return row;
        });

        allRecords = allRecords.concat(formatted);
        hasNextPage = responseJson.data.metaobjects.pageInfo.hasNextPage;
        cursor = responseJson.data.metaobjects.pageInfo.endCursor;

        console.log(`Fetched ${formatted.length} records for type ${metaType}. Total: ${allRecords.length}`);
        await new Promise((r) => setTimeout(r, 1000)); // throttle
      } catch (error) {
        console.error(`Error fetching metaobjects for ${metaType}:`, error);
        hasNextPage = false;
      }
    }

    return allRecords;
  };

  const getAllProducts = async () => {
    let allProducts = [];
    let hasNextPage = true;
    let cursor = null;

    const productQuery = `
      #graphql
      query GetProducts($cursor: String) {
        products(first: 50, after: $cursor, reverse: true) {
          edges {
            node {
              id
              title
              handle
              description
              descriptionHtml
              productType
              vendor
              tags
              status
              createdAt
              updatedAt
              images(first: 10) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
              metafields(first: 5) {
                edges {
                  node {
                    id
                    namespace
                    key
                    value
                    type
                    description
                  }
                }
              }
              variants(first: 10) {
                edges {
                  node {
                    id
                    title
                    sku
                    price
                    compareAtPrice
                    barcode
                    taxable
                    inventoryPolicy
                    inventoryQuantity
                    inventoryItem {
                      id
                      tracked
                      unitCost {
                        amount
                        currencyCode
                      }
                      inventoryLevels(first: 10) {
                        edges {
                          node {
                            location {
                              id
                              name
                            }
                            quantities(names: ["available", "committed", "on_hand", "incoming"]) {
                              name
                              quantity
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    while (hasNextPage) {
      try {
        const response = await admin.graphql(productQuery, { variables: { cursor } });
        const responseJson = await response.json();

        if (responseJson.errors) {
          console.error("GraphQL Errors:", responseJson.errors);
          throw new Error("Failed to fetch products");
        }

        const products = responseJson.data.products;
        // if (!products?.edges?.length) break;

        const processed = products.edges.map(({ node }) => node);
        allProducts = allProducts.concat(processed);

        hasNextPage = products.pageInfo?.hasNextPage;
        cursor = products.pageInfo?.endCursor;

        console.log(`Fetched ${processed.length} products (Total ${allProducts.length})`);
        await new Promise(r => setTimeout(r, 3000)); // throttle for API cost
      } catch (error) {
        console.error("Error fetching products:", error);
        throw error;
      }
    }
    // allProducts.map((products) =>{
    //   products.variants.edges.map((edges) => {
    //     console.log("inventoryItem", edges.node.inventoryItem.unitCost);
    //     edges.node.inventoryItem.inventoryLevels.edges.map((inventoryLevEdgs)=>{
    //       console.log("inventoryLevEdgs", inventoryLevEdgs.node);
    //     });
    //   });
    // });
    // console.log("✅ All products fetched:", allProducts);
    return allProducts;
  };



  try {
    // const bulkOperation = await getbulkOperation();
    const allProducts = await getAllProducts();
    console.log('Total products fetched: ', allProducts.length);
    const allOrders = await getAllOrders();
    console.log(`Total orders fetched: ${allOrders.length}`);
    const allCustomers= await getAllCustomers();
    console.log('Total customers fetched:', allCustomers.length);
    const suppliers = await fetchMetaobjectsByType("supplier");
     console.log('Total suppliers fetched:', suppliers.length);
    const purchaseOrders = await fetchMetaobjectsByType("purchare_orders");
     console.log('Total purchaseOrders fetched:', purchaseOrders.length);
    const vendors = await fetchMetaobjectsByType("vendors");
     console.log('Total vendors fetched:', vendors.length);

    // Create rows with Shopify CSV format
    const productRows = [];   
    // console.log("all products", allProducts);
    allProducts.forEach((product) => {
      // ✅ Safe guards for missing arrays
      const options = product.options || [];
      const variants = product.variants?.edges ? product.variants.edges : [];
      const images = product.images?.edges || []; // only if you query images

      const option1Name = options[0]?.name || "";
      const option2Name = options[1]?.name || "";
      const option3Name = options[2]?.name || "";

      const firstVariant = variants.length > 0 ? variants[0].node : null;
      const firstImage = images.length > 0 ? images[0].node : null;

      const inventoryLocationQuantites = firstVariant.inventoryItem.inventoryLevels.edges.map((item) => {
        const row = {
        LocationID: item.node.location.id,
        LocationName: item.node.location.name,
      };
      item.node.quantities.forEach((q) => {
        row[q.name] = q.quantity;
      });
        return row;
      }); 
      const productMetafields = product.metafields?.edges?.filter(edge => edge.node.namespace === "custom")
      ?.map(edge => ({
        id: edge.node.id,
        namespace: edge.node.namespace,
        key: edge.node.key,
        value: edge.node.value,
        type: edge.node.type,
        description: edge.node.description
      })) || [];
       
      const getOptionValue = (variant, optionName) => {
        if (!variant?.selectedOptions) return "";
        const opt = variant.selectedOptions.find(o => o.name === optionName);
        return opt ? opt.value : "";
      };

      // ✅ Push first variant/product row
      const baseProductData = {
        handle: product.handle,
        title: product.title,
        bodyHtml: product.descriptionHtml || product.description || "",
        vendor: product.vendor || "",
        productCategory: "",
        type: product.productType || "",
        tags: product.tags ? product.tags.join(", ") : "",
        published: product.publishedAt ? "TRUE" : "FALSE",

        // Options
        option1Name,
        option1Value: firstVariant ? getOptionValue(firstVariant, option1Name) : "",
        option2Name,
        option2Value: firstVariant ? getOptionValue(firstVariant, option2Name) : "",
        option3Name,
        option3Value: firstVariant ? getOptionValue(firstVariant, option3Name) : "",

        // Variant details
        variantSku: firstVariant?.sku || "",
        variantInventoryTracker: "shopify",
        variantInventoryQty: firstVariant?.inventoryQuantity || 0,
        variantInventoryPolicy: firstVariant?.inventoryPolicy || "deny",
        variantFulfillmentService: "manual",
        variantPrice: firstVariant?.price || "",
        variantCompareAtPrice: firstVariant?.compareAtPrice || "",
        variantTaxable: firstVariant?.taxable ? "TRUE" : "FALSE",
        variantBarcode: firstVariant?.barcode || "",

        // Images (only if images are fetched)
        imageSrc: firstImage?.originalSrc || "",
        imagePosition: firstImage ? "1" : "",
        imageAltText: firstImage?.altText || "",

        // Additional
        giftCard: "FALSE",
        seoTitle: product.seo?.title || "",
        seoDescription: product.seo?.description || "",
        googleProductCategory: "",
        googleGender: "",
        googleAgeGroup: "",
        googleMpn: "",
        googleCondition: "new",
        googleCustomProduct: "FALSE",
        variantImage: "",
        variantTaxCode: "",
        costPerItem: firstVariant?.inventoryItem?.unitCost?.amount,
        availableQuantites: firstVariant?.inventoryItem,
        includedUS: "TRUE",
        priceUS: firstVariant?.price || "",
        compareAtPriceUS: firstVariant?.compareAtPrice || "",
        includedIntl: "TRUE",
        priceIntl: firstVariant?.price || "",
        compareAtPriceIntl: firstVariant?.compareAtPrice || "",
        status: product.status?.toLowerCase() || "active",
        inventoryLocationQuantites,
        productMetafields,
      };

      productRows.push(baseProductData);

      // ✅ Push remaining variants (if more than 1)
      if (variants.length > 1) {
        variants.slice(1).forEach((variant) => {
          productRows.push({
            ...baseProductData,
            handle: product.handle,
            title: "",
            bodyHtml: "",
            vendor: "",
            productCategory: "",
            type: "",
            tags: "",
            published: "",

            option1Name: "",
            option1Value: getOptionValue(variant, option1Name),
            option2Name: "",
            option2Value: getOptionValue(variant, option2Name),
            option3Name: "",
            option3Value: getOptionValue(variant, option3Name),

            variantSku: variant.sku || "",
            variantInventoryTracker: "",
            variantInventoryQty: variant.inventoryQuantity || 0,
            variantInventoryPolicy: variant.inventoryPolicy || "deny",
            variantFulfillmentService: "manual",
            variantPrice: variant.price || "",
            variantCompareAtPrice: variant.compareAtPrice || "",
            variantTaxable: variant.taxable ? "TRUE" : "FALSE",
            variantBarcode: variant.barcode || "",
            
            imageSrc: "",
            imagePosition: "",
            imageAltText: "",

            giftCard: "",
            seoTitle: "",
            seoDescription: "",
            googleProductCategory: "",
            googleGender: "",
            googleAgeGroup: "",
            googleMpn: "",
            googleCondition: "",
            googleCustomProduct: "",
            variantImage: "",
            variantTaxCode: "",
            costPerItem: "",
            includedUS: "",
            priceUS: "",
            compareAtPriceUS: "",
            includedIntl: "",
            priceIntl: "",
            compareAtPriceIntl: "",
            status: ""
          });
        });
      }
      // if(inventoryLocationQuantites.length){
      //   productRows.push({
      //     inventoryLocationQuantites
      //    })
      // }
      // if(productMetafields.length){
      //   productRows.push({
      //     productMetafields
      //   })        
      // }
    });

  console.log("done with products");
    const orderRows = [];
    allOrders.forEach(order => {
      order.lineItems.edges.forEach(item => {
        orderRows.push({
          name: order.name,
          email: order.email,
          financialStatus: order.displayFinancialStatus, // Fixed field name
          paidAt: order.createdAt,
          displayFulfillmentStatus: order.displayFulfillmentStatus, // Fixed field name
          fulfilledAt: "", // You can map fulfillment events if needed
          acceptsMarketing: order.customer?.acceptsMarketing ? "Yes" : "No",
          currency: order.totalPriceSet.shopMoney.currencyCode,
          subtotal: item.node.quantity * parseFloat(item.node.variant?.price || 0),
          shipping: "", // If you query shipping lines, you can map them
          taxes: "",
          total: parseFloat(order.totalPriceSet?.shopMoney?.amount),
          discountCode: "",
          discountAmount: "",
          shippingMethod: "",
          createdAt: order.createdAt,
          lineitemQuantity: item.node.quantity,
          lineitemName: item.node.title,
          lineitemPrice: parseFloat(item.node.variant?.price || 0),
          lineitemSku: item.node.sku || "",
          lineitemTaxable: true,
          lineitemFulfillmentStatus: order.displayFulfillmentStatus,
          shippingName: order.shippingAddress
            ? `${order.shippingAddress.firstName || ""} ${order.shippingAddress.lastName || ""}`.trim()
            : "",
          shippingStreet: order.shippingAddress?.address1 || "",
          shippingCity: order.shippingAddress?.city || "",
          shippingProvince: order.shippingAddress?.province || "",
          shippingCountry: order.shippingAddress?.country || "",
          shippingZip: order.shippingAddress?.zip || "",
          shippingPhone: order.shippingAddress?.phone || ""
        });
      });
    });
    console.log("done with orders");
    const customerRows = (allCustomers || []).map((c) => {
      const address = c.defaultAddress || {};
      const amountSpent = c.amountSpent?.amount
        ? `${c.amountSpent.amount} ${c.amountSpent.currencyCode}`
        : "";

      return {
        id: c.id || "",
        firstName: c.firstName || "",
        lastName: c.lastName || "",
        email: c.email || "",
        createdAt: c.createdAt || "",
        updatedAt: c.updatedAt || "",
        numberOfOrders: c.numberOfOrders || 0,
        state: c.state || "",
        amountSpent,
        verifiedEmail: c.verifiedEmail ? "TRUE" : "FALSE",
        taxExempt: c.taxExempt ? "TRUE" : "FALSE",
        tags: Array.isArray(c.tags) ? c.tags.join(", ") : c.tags || "",
        address1: address.address1 || "",
        city: address.city || "",
        province: address.province || "",
        country: address.country || "",
        zip: address.zip || "",
        phone: address.phone || ""
      };
    });

    console.log("done with customers");
    let supplierRows = [];
    let purchaseOrderRows = [];
    let vendorRows = [];
    supplierRows = suppliers.map((mo) => ({
      id: mo.id || "",
      handle: mo.handle || "",
      ...Object.fromEntries(Object.entries(mo).filter(([key]) => !["id", "type", "handle"].includes(key))),
    }));

    purchaseOrderRows = purchaseOrders.map((mo) => ({
      id: mo.id || "",
      handle: mo.handle || "",
      ...Object.fromEntries(Object.entries(mo).filter(([key]) => !["id", "type", "handle"].includes(key))),
    }));

    vendorRows = vendors.map((mo) => ({
      id: mo.id || "",
      handle: mo.handle || "",
      ...Object.fromEntries(Object.entries(mo).filter(([key]) => !["id", "type", "handle"].includes(key))),
    }));

  // Return them as individual arrays
  // console.log(`✅ Metaobjects fetched — Suppliers: ${supplierRows.length}, Purchase Orders: ${purchaseOrderRows.length}, Vendors: ${vendorRows.length}`);

    // const convert = (arr) => {
    //   const obj = {};
    //   arr.map(({ key, value }) => {
    //     obj[key] = value;
    //   });
    //   return obj;
    // };

    // const suppliers = allMetaobjects.supplier.map(inner => convert(inner[0]));
    // const purchaseOrders = allMetaobjects.purchare_orders.map(inner => convert(inner[0]));

    return {
      success: true,
      products: productRows,
      orders: orderRows,
      customers: customerRows,
      metaobjectsSupplier: supplierRows,
      metaobjectsPO: purchaseOrderRows,
      totalOrders: allOrders.length,
      totalProducts: allProducts.length,
      totalCustomers: allCustomers.length,
      totalSuppliers: supplierRows.length,
      totalPOs: purchaseOrderRows.length,
    };

  } catch (error) {
    console.error("Error fetching data:", error);
    return {
      success: false,
      error: error.message,
      products: [],
      orders: []
    };
  }
};

export default function Backup() {
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const generateProduct = useCallback(async () => {
    console.log("Fetching products...");
    fetcher.submit({}, { method: "POST" });
  }, [fetcher]);

  // Handle the response and download Excel file
  useEffect(() => {
    const generateExcel = async () => {
      if (fetcher.data?.success && (fetcher.data?.products || fetcher.data?.orders)) {
        console.log("Generating Shopify-format Excel file...");
        console.log("Products:", fetcher.data.products?.length || 0);
        console.log("Orders:", fetcher.data.orders);
        // console.log("Metaobjects:", fetcher.data.metaobjects?.length || 0);
        
        // Define schema matching Shopify CSV import format
        const productSchema = [
          { column: 'Handle', type: String, value: row => row?.handle || "" },
          { column: 'Title', type: String, value: row => row?.title || "" },
          { column: 'Body (HTML)', type: String, value: row => row?.bodyHtml || "" },
          { column: 'Vendor', type: String, value: row => row?.vendor || "" },
          { column: 'Product Category', type: String, value: row => row?.productCategory || "" },
          { column: 'Type', type: String, value: row => row?.type || "" },
          { column: 'Tags', type: String, value: row => row?.tags || "" },
          { column: 'Published', type: String, value: row => row?.published || "" },
          { column: 'Option1 Name', type: String, value: row => row?.option1Name || "" },
          { column: 'Option1 Value', type: String, value: row => String(row?.option1Value || "") },
          { column: 'Option2 Name', type: String, value: row => row?.option2Name || "" },
          { column: 'Option2 Value', type: String, value: row =>  String(row?.option2Value || "") },
          { column: 'Option3 Name', type: String, value: row => row?.option3Name || "" },
          { column: 'Option3 Value', type: String, value: row =>  String(row?.option3Value || "") },
          { column: 'Variant SKU', type: String, value: row => String(row?.variantSku || "") },
          { column: 'Variant Grams', type: String, value: row =>  String(row?.variantGrams || "") },
          { column: 'Variant Inventory Tracker', type: String, value: row =>  String(row?.variantInventoryTracker || "") },
          { column: 'Variant Inventory Qty', type: String, value: row =>  String(row?.variantInventoryQty || "") },
          { column: 'Variant Inventory Policy', type: String, value: row => String(row?.variantInventoryPolicy || "") },
          { column: 'Variant Fulfillment Service', type: String, value: row => String(row?.variantFulfillmentService || "") },
          { column: 'Variant Price', type: String, value: row =>  String(row?.variantPrice || "") },
          { column: 'Variant Compare At Price', type: String, value: row =>  String(row?.variantCompareAtPrice || "") },
          { column: 'Variant Taxable', type: String, value: row =>  String(row?.variantTaxable || "") },
          { column: 'Variant Barcode', type: String, value: row =>  String(row?.variantBarcode || "") },
          { column: 'Image Src', type: String, value: row => String(row?.imageSrc || "") },
          { column: 'Image Position', type: String, value: row => String(row?.imagePosition || "") },
          { column: 'Image Alt Text', type: String, value: row => String(row?.imageAltText || "") },
          { column: 'Gift Card', type: String, value: row => String(row?.giftCard || "") },
          { column: 'SEO Title', type: String, value: row => String(row?.seoTitle || "") },
          { column: 'SEO Description', type: String, value: row => String(row?.seoDescription || "") },
          { column: 'Google Shopping / Google Product Category', type: String, value: row => String(row?.googleProductCategory || "") },
          { column: 'Google Shopping / Gender', type: String, value: row => String(row?.googleGender || "") },
          { column: 'Google Shopping / Age Group', type: String, value: row => String(row?.googleAgeGroup || "") },
          { column: 'Google Shopping / MPN', type: String, value: row => String(row?.googleMpn || "") },
          { column: 'Google Shopping / Condition', type: String, value: row => String(row?.googleCondition || "") },
          { column: 'Google Shopping / Custom Product', type: String, value: row => String(row?.googleCustomProduct || "") },
          { column: 'Variant Image', type: String, value: row => String(row?.variantImage || "") },
          { column: 'Variant Tax Code', type: String, value: row =>  String(row?.variantTaxCode || "") },
          { column: 'Cost per item', type: String, value: row =>  String(row?.costPerItem || "") },
          { column: 'Included / United States', type: String, value: row => String(row?.includedUS || "") },
          { column: 'Price / United States', type: String, value: row =>  String(row?.priceUS || "") },
          { column: 'Compare At Price / United States', type: String, value: row => String(row?.compareAtPriceUS || "") },
          { column: 'Included / International', type: String, value: row => String(row?.includedIntl || "") },
          { column: 'Price / International', type: String, value: row =>  String(row?.priceIntl || "")  },
          { column: 'Compare At Price / International', type: String, value: row => String(row?.compareAtPriceIntl || "") },
          { column: 'Status', type: String, value: row => String(row?.status || "") },
        ];

        // Extract all metafields from all products
        const allMetafields = fetcher.data.products.flatMap(
          product => product.productMetafields?.filter(mf => mf.namespace === "custom") || []
        );

        // Get unique metafield keys (namespace + key)
        const uniqueMetafieldKeys = [
          ...new Map(
            allMetafields.map(mf => [`${mf.namespace}:${mf.key}`, mf])
          ).values()
        ];

        // Build metafield columns dynamically
        const metafieldColumns = uniqueMetafieldKeys.map(mf => ({
          column: `${mf.namespace}.${mf.key}`,
          type: String,
          value: row => {
            const found = row.productMetafields?.find(
              i => i.namespace === "custom" && i.key === mf.key
            );
            return found ? String(found.value ?? "") : "";
          }
        }));

        // --- Build unique list of locations across all products ---
        const allInventoryData = fetcher.data.products.flatMap(
          product => product.inventoryLocationQuantites || []
        );

        const uniqueLocations = [
          ...new Set(allInventoryData.map(inv => inv.LocationName))
        ];

        // --- Dynamically create columns for each location ---
        const inventoryColumns = [];

        uniqueLocations.forEach(location => {
          inventoryColumns.push(
            {
              column: `${location} Available`,
              type: String,
              value: row => {
                const inv = row.inventoryLocationQuantites?.find(i => i.LocationName === location);
                return inv ? String(inv.available ?? "") : "";
              }
            },
            {
              column: `${location} On Hand`,
              type: String,
              value: row => {
                const inv = row.inventoryLocationQuantites?.find(i => i.LocationName === location);
                return inv ? String(inv.on_hand ?? "") : "";
              }
            },
            {
              column: `${location} Committed`,
              type: String,
              value: row => {
                const inv = row.inventoryLocationQuantites?.find(i => i.LocationName === location);
                return inv ? String(inv.committed ?? "") : "";
              }
            },
            {
              column: `${location} Incoming`,
              type: String,
              value: row => {
                const inv = row.inventoryLocationQuantites?.find(i => i.LocationName === location);
                return inv ? String(inv.incoming ?? "") : "";
              }
            }
          );
        });

        // --- Merge everything together ---
        const fullSchema = [...productSchema, ...metafieldColumns, ...inventoryColumns];
// console.log("fullSchema", fullSchema);
// console.log("fetcher.data.products", fetcher.data.products);
        const orderSchema = [
          { column: 'Name', type: String, value: row => row?.name || "" },
          { column: 'Email', type: String, value: row => row?.email || "" },
          { column: 'Financial Status', type: String, value: row => row?.financialStatus || "" },
          { column: 'Paid at', type: String, value: row =>String( row?.paidAt || "") },
          { column: 'Fulfillment Status', type: String, value: row => String(row?.displayFulfillmentStatus || "") },
          { column: 'Fulfilled at', type: String, value: row => String(row?.fulfilledAt || "") },
          { column: 'Accepts Marketing', type: String, value: row => String(row?.acceptsMarketing || "") },
          { column: 'Currency', type: String, value: row => String(row?.currency || "") },
          { column: 'Subtotal', type: String, value: row =>  String(row?.subtotal || "") },
          { column: 'Shipping', type: String, value: row => String(row?.shipping || "") },
          { column: 'Taxes', type: String, value: row =>  String(row?.taxes || "") },
          { column: 'Total', type: String, value: row =>  String(row?.total || "") },
          { column: 'Discount Code', type: String, value: row =>  String(row?.discountCode || "") },
          { column: 'Discount Amount', type: String, value: row =>  String(row?.discountAmount || "") },
          { column: 'Shipping Method', type: String, value: row => String(row?.shippingMethod || "") },
          { column: 'Created at', type: String, value: row => String(row?.createdAt || "") },
          { column: 'Lineitem quantity', type: String, value: row =>  String(row?.lineitemQuantity) || "" },
          { column: 'Lineitem name', type: String, value: row => String(row?.lineitemName || "") },
          { column: 'Lineitem price', type: String, value: row =>  String(row?.lineitemPrice || "") },
          { column: 'Lineitem sku', type: String, value: row => String(row?.lineitemSku || "") },
          { column: 'Lineitem taxable', type: Boolean, value: row =>  Boolean(row?.lineitemTaxable ?? "") },
          { column: 'Lineitem fulfillment status', type: String, value: row => String(row?.lineitemFulfillmentStatus || "") },
          { column: 'Shipping Name', type: String, value: row => String(row?.shippingName || "") },
          { column: 'Shipping Street', type: String, value: row =>  String(row?.shippingStreet || "") },
          { column: 'Shipping City', type: String, value: row => String(row?.shippingCity || "") },
          { column: 'Shipping Province', type: String, value: row => String(row?.shippingProvince || "") },
          { column: 'Shipping Country', type: String, value: row => String(row?.shippingCountry || "") },
          { column: 'Shipping Zip', type: String, value: row =>  String(row?.shippingZip || "") },
          { column: 'Shipping Phone', type: String, value: row =>  String(row?.shippingPhone || "") }
        ];

        const customerSchema = [
          { column: 'First Name', type: String, value: row => row?.firstName || "" },
          { column: 'Last Name', type: String, value: row => row?.lastName || "" },
          { column: 'Email', type: String, value: row => row?.email || "" },
          { column: 'Created At', type: String, value: row => row?.createdAt || "" },
          { column: 'Updated At', type: String, value: row => row?.updatedAt || "" },
          { column: 'Number of Orders', type: String, value: row =>  String(row?.numberOfOrders || "") },
          { column: 'State', type: String, value: row => row?.state || "" },
          { column: 'Amount Spent', type: String, value: row =>  String(row?.amountSpent?.amount || "") },
          { column: 'Verified Email', type: String, value: row => row?.verifiedEmail || "" },
          { column: 'Tax Exempt', type: String, value: row =>  String(row?.taxExempt || "") },
          { column: 'Tags', type: String, value: row => row?.tags || "" },
          { column: 'Address1', type: String, value: row => row?.address1 || "" },
          { column: 'City', type: String, value: row => row?.city || "" },
          { column: 'Province', type: String, value: row => row?.province || "" },
          { column: 'Country', type: String, value: row => row?.country || "" },
          { column: 'Zip', type: String, value: row =>  String(row?.zip || "") },
          { column: 'Phone', type: String, value: row =>  String(row?.phone || "") }
        ];

        const supplierSchema = [
          { column: 'Name', type: String, value: row => row?.name || "" },
          { column: 'Unique Code', type: String, value: row =>  String(row?.unique_code || "") },
        ];

        const purchaseOrderSchema = [
          { column: 'Purchase Order', type: String, value: row =>  String(row?.po_number || "") },
          { column: 'Supplier', type: String, value: row => row?.supplier || "" },
          { column: 'Manufacturer', type: String, value: row => row?.manufacturer || "" },
          { column: 'Order Date', type: String, value: row => row?.order_date || "" },
          { column: 'Request Date', type: String, value: row => row?.request_date || "" },
          { column: 'Ship Date', type: String, value: row => row?.ship_date || "" },
          { column: 'Order Total', type: String, value: row =>  String(row?.order_total || "") },
        ];


        const finalProducts = fetcher.data.products || [];
        const finalOrders = fetcher.data.orders || [];
        const finalCustomers = fetcher.data.customers || [];
        const finalSupplierMetaobjects = fetcher.data.metaobjectsSupplier || [];
        const finalPOMetaobjects = fetcher.data.metaobjectsPO || [];
        
        if (finalProducts.length > 0) {
          // console.log("Sample product row:", finalProducts[0]);
        }
        if (finalOrders.length > 0) {
          // console.log("Sample order row:", finalOrders[0]);
        }
        try {
           // Check if we have both products and orders
          const hasProducts = finalProducts.length > 0;
          const hasOrders = finalOrders.length > 0;
          // console.log("hasProducts && hasOrders", hasProducts && hasOrders);
          // if (hasProducts && hasOrders ) {
          if (1) {
            // Multiple worksheets
            await writeXlsxFile([finalProducts, finalOrders, finalCustomers, finalPOMetaobjects, finalSupplierMetaobjects], {
              schema: [fullSchema, orderSchema, customerSchema, purchaseOrderSchema, supplierSchema],
              sheets: ['Products', 'Orders', 'Customer', 'Metaobject-Purchase Orders', 'Metaobject-Supplier'],
              fileName: 'shopify_export.xlsx'
            });
          } else if (hasProducts) {
            // Only products
            await writeXlsxFile(finalProducts, {
              schema: productSchema,
              fileName: 'shopify_products_export.xlsx'
            });
          } else if (hasOrders) {
            // Only orders
            await writeXlsxFile(finalOrders, {
              schema: orderSchema,
              fileName: 'shopify_orders_export.xlsx'
            });
          } else {
            console.error("No data to export");
            return;
          }
          
          console.log("Shopify-format Excel file downloaded successfully!");
        } catch (error) {
          console.error("Error generating Excel file:", error);
        }
      }
    };

    // Only generate Excel if we have successful data
    if (fetcher.data?.success) {
      generateExcel();
    }
  }, [fetcher.data]);

  return (
    <Page>
      <TitleBar title="Shopify Store Backup">
        <button 
          variant="primary" 
          onClick={generateProduct}
          disabled={fetcher.state === "submitting"}
        >
          {fetcher.state === "submitting" ? "Generating..." : "Export Data"}
        </button>
      </TitleBar>
      
      {fetcher.data?.success && (
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd">Export Status</Text>
                <Text>
                  Successfully exported {fetcher.data.products?.length || 0} product with variants rows from {fetcher.data.totalProducts || 0} Products
                  <br />
                  Successfully exported {fetcher.data.orders?.length || 0} order rows from {fetcher.data.totalOrders || 0} Orders
                  <br />
                  Successfully exported {fetcher.data.customers?.length || 0} order rows from {fetcher.data.totalCustomers || 0} Customers
                  <br />
                  Successfully exported {fetcher.data.metaobjectsSupplier ?.length || 0} order rows from {fetcher.data.totalSuppliers || 0} Supplier Metaobjects
                  <br />
                  Successfully exported {fetcher.data.metaobjectsPO?.length || 0} order rows from {fetcher.data.totalPOs || 0}  Purchase Orders Metaobjects
                  <br />
                  File includes separate worksheets for Products, Orders, Customers and Metaobjects.
                </Text>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      )}
      
      {fetcher.data?.error && (
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd" tone="critical">Export Error</Text>
                <Text tone="critical">{fetcher.data.error}</Text>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      )}
      
      {fetcher.state === "submitting" && (
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd">Processing...</Text>
                <Text>Fetching data from shopify store. This may take a few moments...</Text>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      )}
    </Page>
  );
}