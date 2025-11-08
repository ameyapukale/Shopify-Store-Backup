import { authenticate } from "../shopify.server";
import ExcelJS from "exceljs";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    #graphql
    query GetProducts {
      products(first: 10) {
        nodes {
          id
          title
          handle
          status
          createdAt
          updatedAt
          vendor
          productType
          variants(first: 10) {
            edges {
              node {
                id
                price
                barcode
                createdAt
                title
                sku
              }
            }
          }
        }
      }
    }
  `);

  const responseJson = await response.json();

  const products = responseJson.data.products.nodes.map((product) => ({
    id: product.id,
    title: product.title,
    handle: product.handle,
    status: product.status,
    vendor: product.vendor,
    productType: product.productType,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    Variants: product.variants.edges
      .map((v) => `${v.node.title} (SKU: ${v.node.sku}, Price: ${v.node.price})`)
      .join(" | "),
  }));

  // ✅ Create worksheet & workbook
  // const workbook = new ExcelJS.Workbook();
  // const sheet = workbook.addWorksheet("Products");

  // // Add headers
  // sheet.columns = Object.keys(products[0]).map((key) => ({
  //   header: key,
  //   key,
  //   width: 25,
  // }));

  // // Add rows
  // products.forEach((p) => sheet.addRow(p));

  // // Write to buffer
  // const buffer = await workbook.xlsx.writeBuffer();
  // const blob = new Blob([buffer], {
  //       type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  //     });

  // return new Response(buffer, {
  //   status: 200,
  //   headers: {
  //     "Content-Type":
  //       "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //     "Content-Disposition": 'attachment; filename="products-backup.xlsx"',
  //   },
  // });
  // Convert JSON → worksheet → workbook
    const worksheet = XLSX.utils.json_to_sheet(products);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
  
    // Write workbook to buffer
    const excelBuffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xls",
    });
  
    // Return file response
    return new Response(excelBuffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=employees.xls",
      },
    });
};