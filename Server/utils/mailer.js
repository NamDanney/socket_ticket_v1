const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

const sendOtpEmail = async (to, otp) => {
  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: to,
    subject: 'Mã xác thực OTP cho tài khoản của bạn',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Xác thực tài khoản của bạn</h2>
        <p>Cảm ơn bạn đã đăng ký. Vui lòng sử dụng mã OTP dưới đây để hoàn tất quá trình đăng ký.</p>
        <p style="font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #0d6efd;">${otp}</p>
        <p>Mã OTP này sẽ hết hạn sau 5 phút.</p>
        <p>Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email này.</p>
        <hr/>
        <p>Trân trọng,<br/>Đội ngũ Hỗ trợ Kỹ thuật</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpEmail };