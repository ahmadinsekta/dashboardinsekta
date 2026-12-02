// Gaya CSS Inline untuk Email (Email client butuh inline styles)
const styles = {
  container:
    "font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;",
  header: "background-color: #093050; padding: 20px; text-align: center;",
  logo: "max-width: 200px; height: auto; display: block; margin: 0 auto;",
  content: "padding: 30px; background-color: #ffffff; color: #333333; line-height: 1.6;",
  button:
    "display: inline-block; padding: 12px 24px; background-color: #ff9900; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px;",
  footer:
    "background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 12px; color: #888888;",
  warning:
    "background-color: #fff3cd; border: 1px solid #ffeeba; padding: 10px; margin-top: 20px; font-size: 14px; color: #856404; border-radius: 4px;",
};

const wrapEmail = (content) => {
  return `
    <div style="${styles.container}">
      <div style="${styles.header}">
        <img src="https://res.cloudinary.com/dz8dtz5ki/image/upload/v1764166789/logo-insekta_wp1xiq.png" alt="INSEKTA Logo" style="${
          styles.logo
        }" />
      </div>
      <div style="${styles.content}">
        ${content}
      </div>
      <div style="${styles.footer}">
        <p>&copy; ${new Date().getFullYear()} PT Insekta Fokustama. All rights reserved.</p>
        <p>Professional Pest Control Services</p>
      </div>
    </div>
  `;
};

export const resetPasswordTemplate = (url) => {
  const content = `
    <h2>Permintaan Reset Password</h2>
    <p>Halo,</p>
    <p>Kami menerima permintaan untuk mereset password akun dashboard Insekta Anda. Klik tombol di bawah ini untuk melanjutkan:</p>
    
    <div style="text-align: center;">
      <a href="${url}" style="${styles.button}">Reset Password Sekarang</a>
    </div>

    <p style="margin-top: 20px;">Link ini hanya berlaku selama 10 menit.</p>
    <p>Jika Anda tidak merasa meminta reset password, mohon abaikan email ini. Akun Anda tetap aman.</p>
  `;
  return wrapEmail(content);
};

export const welcomeUserTemplate = (name, email, password, loginUrl, { isReinvite = false } = {}) => {
  const heading = isReinvite
    ? "Undangan Ulang Akses Dashboard Insekta"
    : "Selamat Datang di Dashboard Insekta!";
  const intro = isReinvite
    ? "Admin Insekta telah mengirimkan ulang undangan akses Dashboard Insekta - Pest &amp; Termite Control untuk akun Anda. Berikut adalah kredensial login terbaru Anda:"
    : "Kamu mendapatkan undangan dari Insekta untuk Akses Dashboard Insekta - Pest &amp; Termite Control. Berikut adalah kredensial login Anda:";

  const content = `
    <h2>${heading}</h2>
    <p>Halo <strong>${name}</strong>,</p>
    <p>${intro}</p>
    
    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
      <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
      <p style="margin: 5px 0;"><strong>Password Sementara:</strong> <span style="font-family: monospace; font-size: 16px; background: #eee; padding: 2px 5px;">${password}</span></p>
    </div>

    <div style="${styles.warning}">
      <strong>Penting:</strong> Demi keamanan, Anda diwajibkan untuk mengganti password ini saat pertama kali login.
    </div>

    <div style="text-align: center;">
      <a href="${loginUrl}" style="${styles.button}">Login ke Dashboard</a>
    </div>
  `;
  return wrapEmail(content);
};
