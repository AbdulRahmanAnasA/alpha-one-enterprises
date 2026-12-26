import * as XLSX from 'xlsx';
import { formatDateTime } from './formatters';

/**
 * Exports two formatted sheets (`Inventory` and `Sales & Orders`)
 * to a single `.xlsx` workbook downloaded directly in the browser.
 */
export function exportBusinessReportToExcel(products = [], orders = []) {
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Inventory
  const inventoryRows = products.map((p) => {
    const stockValRetail = Number(p.stock_qty || 0) * Number(p.retail_price || 0);
    const stockValWholesale = Number(p.stock_qty || 0) * Number(p.wholesale_price || 0);
    return {
      'Product ID': p.id,
      'Product Name': p.name,
      Category: p.category || 'General',
      Unit: p.unit || 'piece',
      'Retail Price (INR)': Number(p.retail_price || 0),
      'Wholesale Price (INR)': Number(p.wholesale_price || 0),
      'Min Wholesale Qty (MOQ)': Number(p.min_wholesale_qty || 1),
      'Stock Qty': Number(p.stock_qty || 0),
      'GST Rate (%)': Number(p.gst_rate ?? 18),
      'Stock Status':
        p.stock_qty <= 0 ? 'Out of Stock' : p.stock_qty <= 75 ? 'Low Stock' : 'In Stock',
      'Stock Value @ Retail (INR)': Math.round(stockValRetail * 100) / 100,
      'Stock Value @ Wholesale (INR)': Math.round(stockValWholesale * 100) / 100,
    };
  });

  const inventorySheet = XLSX.utils.json_to_sheet(
    inventoryRows.length > 0
      ? inventoryRows
      : [{ Note: 'No inventory records found' }]
  );
  inventorySheet['!cols'] = [
    { wch: 24 },
    { wch: 32 },
    { wch: 18 },
    { wch: 10 },
    { wch: 16 },
    { wch: 18 },
    { wch: 20 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 22 },
    { wch: 24 },
  ];
  XLSX.utils.book_append_sheet(workbook, inventorySheet, 'Inventory');

  // Sheet 2: Sales & Orders
  const salesRows = orders.map((o) => {
    const gst = Number(o.gst_amount || 0);
    const cgst = Math.round((gst / 2) * 100) / 100;
    const sgst = Math.round((gst - cgst) * 100) / 100;
    const itemsSummary = (o.order_items || [])
      .map((item) => `${item.product_name} × ${item.qty}`)
      .join('; ');

    return {
      'Invoice No': o.invoice_no,
      Source: o.source === 'online' ? 'Online Store' : 'POS Counter',
      'Date & Time': formatDateTime(o.created_at),
      'Customer Name': o.customer_name || 'Walk-in Customer',
      Phone: o.customer_phone || '-',
      'Address / Channel': o.customer_address || (o.source === 'pos_billing' ? 'Counter Sale' : '-'),
      Items: itemsSummary || '-',
      'Payment Method': o.payment_method || '-',
      Status: o.status || 'completed',
      'Subtotal (INR)': Number(o.subtotal || 0),
      'CGST (INR)': cgst,
      'SGST (INR)': sgst,
      'Total GST (INR)': gst,
      'Grand Total (INR)': Number(o.total_amount || 0),
    };
  });

  const salesSheet = XLSX.utils.json_to_sheet(
    salesRows.length > 0 ? salesRows : [{ Note: 'No orders recorded yet' }]
  );
  salesSheet['!cols'] = [
    { wch: 16 },
    { wch: 14 },
    { wch: 22 },
    { wch: 22 },
    { wch: 14 },
    { wch: 28 },
    { wch: 40 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(workbook, salesSheet, 'Sales & Orders');

  const today = new Date().toISOString().slice(0, 10);
  const fileName = `AlphaOne_Enterprises_Report_${today}.xlsx`;
  XLSX.writeFile(workbook, fileName);
  return fileName;
}
