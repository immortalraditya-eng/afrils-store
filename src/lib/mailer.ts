import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendOrderEmail = async (userEmail: string, userName: string, orderId: string, items: any[], totalAmount: number, paymentMethod: string) => {
  if (!process.env.SMTP_USER || process.env.SMTP_USER === "YOUR_GMAIL_ADDRESS@gmail.com") {
    console.warn("SMTP_USER is not configured. Skipping email sending.");
    return;
  }

  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eeeeee;">${item.name} x${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eeeeee; text-align: right;">Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</td>
    </tr>
  `).join('');

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-w-xl; margin: 0 auto; color: #333; line-height: 1.6;">
      <div style="text-align: center; padding: 20px; background-color: #0f0f0f; color: white;">
        <h1 style="margin: 0; font-size: 24px;">Afril's Store</h1>
      </div>
      <div style="padding: 20px; border: 1px solid #eeeeee;">
        <h2 style="color: #4f46e5;">Terima Kasih Atas Pesanan Anda, ${userName}!</h2>
        <p>Pesanan Anda <strong>#${orderId.split('-')[0]}</strong> telah kami terima dan sedang diproses.</p>
        
        <h3 style="border-bottom: 2px solid #4f46e5; padding-bottom: 5px; margin-top: 30px;">Rincian Pesanan</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          ${itemsHtml}
          <tr>
            <td style="padding: 10px; font-weight: bold; text-align: right;">Total Pembayaran</td>
            <td style="padding: 10px; font-weight: bold; text-align: right; color: #4f46e5;">Rp ${totalAmount.toLocaleString('id-ID')}</td>
          </tr>
        </table>

        <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin-top: 20px;">
          <p style="margin: 0; font-weight: bold;">Metode Pembayaran: <span style="text-transform: uppercase; color: #4f46e5;">${paymentMethod}</span></p>
          ${paymentMethod === 'cod' ? '<p style="margin-top: 5px; font-size: 14px; color: #64748b;">Harap siapkan uang tunai sesuai total tagihan saat kurir tiba.</p>' : ''}
          ${(paymentMethod === 'bca' || paymentMethod === 'mandiri') ? '<p style="margin-top: 5px; font-size: 14px; color: #64748b;">Silakan lakukan pembayaran sesuai nominal hingga 3 digit terakhir untuk kemudahan pengecekan.</p>' : ''}
        </div>
        
        <p style="margin-top: 30px; font-size: 14px; color: #64748b; text-align: center;">
          Jika Anda memiliki pertanyaan, silakan balas email ini atau hubungi kami melalui WhatsApp.
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Afril's Store" <${process.env.SMTP_USER}>`,
      to: userEmail,
      subject: `Invoice Pesanan #${orderId.split('-')[0]} - Afril's Store`,
      html: htmlContent,
    });
    console.log(`Order email sent to ${userEmail}`);
  } catch (error) {
    console.error("Error sending order email:", error);
  }
};
