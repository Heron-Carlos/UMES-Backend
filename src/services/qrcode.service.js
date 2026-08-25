const QRCode = require('qrcode');

const generateQRCodeDataUrl = async (text) => {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 300,
    color: {
      dark: '#00a5a8',
      light: '#ffffff',
    },
  });
};

module.exports = { generateQRCodeDataUrl };
