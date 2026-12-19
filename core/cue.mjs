export const cueWord=w=>String(w??'').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}%']/gu,'');
