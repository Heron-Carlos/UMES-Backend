const env = require('../config/env');

const CRC16_POLYNOMIAL = 0x1021;

const crc16 = (str) => {
  let crc = 0xffff;

  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;

    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ CRC16_POLYNOMIAL : crc << 1;
    }
  }

  return (crc & 0xffff).toString(16).toUpperCase().padStart(4, '0');
};

const field = (id, value) => {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
};

const normalizePixKey = (key, keyType) => {
  const type = String(keyType || '').toUpperCase();
  if (type === 'CNPJ' || type === 'CPF' || type === 'PHONE') {
    return String(key).replace(/\D/g, '');
  }
  return String(key).trim();
};

const buildPixPayload = () => {
  const { key, keyType, merchantName, merchantCity, amount } = env.pix;

  const pixKey = field('01', normalizePixKey(key, keyType));
  const merchantAccountInfo = field('26', field('00', 'BR.GOV.BCB.PIX') + pixKey);

  const formattedAmount = parseFloat(amount).toFixed(2);

  const payload =
    field('00', '01') +
    merchantAccountInfo +
    field('52', '0000') +
    field('53', '986') +
    field('54', formattedAmount) +
    field('58', 'BR') +
    field('59', merchantName.substring(0, 25)) +
    field('60', merchantCity.substring(0, 15)) +
    field('62', field('05', '***')) +
    '6304';

  const checksum = crc16(payload);

  return payload + checksum;
};

module.exports = { buildPixPayload };
