/** Strips all non-digits from a phone number for wa.me links. */
export function normalizePhone(phone) {
  return (phone || '').replace(/[^0-9]/g, '');
}

/**
 * Builds a WhatsApp chat URL with a prefilled message.
 *
 * @param {object} opts
 * @param {string} opts.whatsappNumber — recipient (e.g. +923001234567)
 * @param {string} opts.storeName
 * @param {Array<{ name: string, price: number, qty: number, variant?: string }>} opts.items
 * @param {string} opts.currency
 * @param {string} [opts.customerNote]
 */
export function buildWhatsAppUrl({ whatsappNumber, storeName, items, currency, customerNote }) {
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const lines = [
    `Hello! I'd like to place an order from *${storeName}*:`,
    '',
    ...items.map((i) => {
      const variant = i.variant ? ` (${i.variant})` : '';
      const price = ` — ${currency} ${(i.price * i.qty).toLocaleString()}`;
      return `• ${i.qty}x ${i.name}${variant}${price}`;
    }),
    '',
    `*Total: ${currency} ${total.toLocaleString()}*`,
    customerNote ? `Note: ${customerNote}` : '',
  ].filter(Boolean);

  const message = lines.join('\n');
  const phone = normalizePhone(whatsappNumber);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
