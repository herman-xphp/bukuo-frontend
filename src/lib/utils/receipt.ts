export function formatCurrency(amount: number) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

export function formatDate(dateStr: string) {
    if (!dateStr) return '-';
    try {
        return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(dateStr));
    } catch {
        return dateStr;
    }
}

export function generateReceiptHtml(invoice: any) {
    const lines = invoice.lines || [];
    const subtotal = invoice.subtotal || 0;
    const tax = invoice.tax_amount || 0;
    const discount = invoice.discount_amount || 0;
    const total = invoice.total || 0;
    const customerName = invoice.customer?.name || 'Walk-in Customer';
    const invoiceNo = invoice.invoice_no || '-';
    const date = formatDate(invoice.created_at || invoice.invoice_date);

    return `
    <html>
    <head>
        <title>Receipt ${invoiceNo}</title>
        <style>
            body { font-family: 'Courier New', monospace; padding: 10px; width: 300px; margin: 0 auto; color: #000; font-size: 12px; }
            .header { text-align: center; margin-bottom: 15px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
            .store-name { font-size: 1.4em; font-weight: bold; text-transform: uppercase; margin-bottom: 5px; }
            .address { font-size: 0.9em; margin-bottom: 2px; }
            .meta { font-size: 0.9em; margin-bottom: 10px; }
            .meta div { display: flex; justify-content: space-between; margin-bottom: 2px; }
            .lines { width: 100%; border-collapse: collapse; font-size: 0.9em; margin-bottom: 10px; }
            .lines th { text-align: left; border-bottom: 1px dashed #000; font-weight: normal; padding: 4px 0; }
            .lines td { padding: 4px 0; vertical-align: top; }
            .text-right { text-align: right; }
            .totals { margin-top: 10px; border-top: 1px dashed #000; padding-top: 5px; font-size: 1em; }
            .row { display: flex; justify-content: space-between; margin-bottom: 4px; }
            .grand-total { font-weight: bold; font-size: 1.2em; margin-top: 8px; border-top: 1px double #000; padding-top: 8px; }
            .footer { text-align: center; margin-top: 20px; font-size: 0.85em; border-top: 1px dashed #000; padding-top: 10px; color: #555; }
        </style>
    </head>
    <body onload="setTimeout(function(){ window.print(); window.close(); }, 500)">
        <div class="header">
            <div class="store-name">BUKUO STORE</div>
            <div class="address">Jalan Teknologi Digital No. 1</div>
            <div class="address">Jakarta Selatan</div>
        </div>
        <div class="meta">
            <div><span>Date:</span> <span>${date}</span></div>
            <div><span>No:</span> <span>${invoiceNo}</span></div>
            <div><span>Cashier:</span> <span>Admin</span></div>
            <div><span>Cust:</span> <span>${customerName}</span></div>
        </div>
        
        <table class="lines">
            <thead>
                <tr>
                    <th style="width: 45%">Item</th>
                    <th class="text-right" style="width: 15%">Qty</th>
                    <th class="text-right" style="width: 20%">Price</th>
                    <th class="text-right" style="width: 20%">Total</th>
                </tr>
            </thead>
            <tbody>
                ${lines.map((line: any) => `
                    <tr>
                        <td>
                            ${line.description || 'Item'}
                            ${line.discount_pct > 0 ? `<br><small>Disc ${line.discount_pct}%</small>` : ''}
                        </td>
                        <td class="text-right">${parseFloat(line.quantity)}</td>
                        <td class="text-right">${parseInt(line.unit_price).toLocaleString('id-ID')}</td>
                        <td class="text-right">${parseInt(line.line_total || (line.quantity * line.unit_price)).toLocaleString('id-ID')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="totals">
            <div class="row">
                <span>Subtotal</span>
                <span>${formatCurrency(subtotal)}</span>
            </div>
            ${discount > 0 ? `
            <div class="row">
                <span>Discount</span>
                <span>-${formatCurrency(discount)}</span>
            </div>` : ''}
            ${tax > 0 ? `
            <div class="row">
                <span>Tax (PPN)</span>
                <span>${formatCurrency(tax)}</span>
            </div>` : ''}
            <div class="row grand-total">
                <span>TOTAL</span>
                <span>${formatCurrency(total)}</span>
            </div>
             ${invoice.paid_amount > 0 ? `
            <div class="row" style="margin-top: 5px; font-size: 0.9em;">
                <span>Cash/Paid</span>
                <span>${formatCurrency(invoice.paid_amount)}</span>
            </div>
            <div class="row" style="font-size: 0.9em;">
                <span>Change</span>
                <span>${formatCurrency(Math.max(0, invoice.paid_amount - total))}</span>
            </div>` : ''}
        </div>

        <div class="footer">
            Thank you for your visit!<br>
            Barang yang sudah dibeli tidak dapat ditukar/dikembalikan.<br>
            Follow us @bukuo.id
        </div>
    </body>
    </html>
    `;
}

export function printReceipt(invoice: any) {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (printWindow) {
        printWindow.document.write(generateReceiptHtml(invoice));
        printWindow.document.close();
    }
}

export function generateWhatsAppLink(invoice: any) {
    const total = invoice.total || 0;
    const invoiceNo = invoice.invoice_no || '-';
    // const date = formatDate(invoice.created_at || invoice.invoice_date);
    
    let message = `*Struk Pembelian BUKUO STORE*\n`;
    message += `No: ${invoiceNo}\n`;
    message += `Total: ${formatCurrency(total)}\n\n`;
    message += `Terima kasih telah berbelanja di BUKUO STORE!`;

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
