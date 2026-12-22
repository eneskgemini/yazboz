// Masadaki eşyalar
const yaprak = Array.from({ length: 14 }, (_, i) =>
  `<path transform="rotate(${(i * 360 / 14).toFixed(2)} 60 60)" d="M60 8.500C65.500 12 66 18.500 60 23.500C54 18.500 54.500 12 60 8.500Z"/>`).join('');

// Üstten: tabağıyla çay
export const cayUst = ({ kasik = true, seker = false, aci = 0 } = {}) => `
<svg class="cayust" viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="63" cy="66" r="55" fill="#0c3d2a" opacity=".45"/>
  <circle cx="60" cy="60" r="56" fill="#fff"/>
  <circle cx="60" cy="60" r="54.200" fill="none" stroke="#c4202b" stroke-width="1.600"/>
  <g fill="#c4202b">${yaprak}</g>
  <circle cx="60" cy="60" r="33.500" fill="#eef0ee"/>
  <circle cx="60" cy="60" r="33.500" fill="none" stroke="#c4202b" stroke-width="1.200"/>
  ${seker ? '<g transform="rotate(24 88 44)"><rect x="80" y="38" width="13" height="13" rx="1.500" fill="#fff" stroke="#cfd6d2"/><rect x="82" y="40" width="9" height="9" rx="1" fill="#f3f6f4"/></g>' : ''}
  <g transform="rotate(${aci} 60 60)">
    <ellipse cx="62.500" cy="63" rx="23.500" ry="23.500" fill="#b9c3bd" opacity=".7"/>
    <circle cx="60" cy="60" r="23" fill="#dfe8e4"/>
    <circle cx="60" cy="60" r="20.500" fill="#8c1c10"/>
    <circle cx="60" cy="60" r="20.500" fill="none" stroke="#c8411f" stroke-width="2.600"/>
    <path d="M46.500 52A16 16 0 0 1 58 44.200" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".85"/>
    <circle cx="60" cy="60" r="23" fill="none" stroke="#fff" stroke-width="1.400"/>
    ${kasik ? '<path d="M63 64L104 97" stroke="#6f7c77" stroke-width="4.600" stroke-linecap="round" opacity=".5" transform="translate(1.500 2.500)"/><path d="M63 64L104 97" stroke="#d5dcda" stroke-width="4" stroke-linecap="round"/><path d="M74 72L103 95.500" stroke="#fff" stroke-width="1.200" stroke-linecap="round"/><ellipse cx="60.500" cy="62" rx="6" ry="4.400" transform="rotate(39 60 62)" fill="#a5331c"/>' : ''}
  </g>
</svg>`;

const bardak = 'M27 9C29.500 31 38 37 37 51C36 65 25.500 70 25.500 86C25.500 99 33 107 39 110L61 110C67 107 74.500 99 74.500 86C74.500 70 64 65 63 51C62 37 70.500 31 73 9Z';
// Yandan: süre bardağı. #cay-ic aşağı kaydıkça çay biter
export const cayYan = () => `
<svg class="cayyan" viewBox="0 0 100 132" aria-hidden="true">
  <defs>
    <clipPath id="bk"><path d="${bardak}"/></clipPath>
    <linearGradient id="cr" x1="0" x2="1"><stop offset="0" stop-color="#7a1409"/><stop offset=".45" stop-color="#c23a17"/><stop offset="1" stop-color="#8a190c"/></linearGradient>
  </defs>
  <ellipse cx="52" cy="122" rx="47" ry="8" fill="#0c3d2a" opacity=".5"/>
  <ellipse cx="50" cy="116.500" rx="47" ry="8.500" fill="#d8dedb"/>
  <ellipse cx="50" cy="114.500" rx="47" ry="8.500" fill="#fff"/>
  <ellipse cx="50" cy="114.500" rx="42" ry="7" fill="none" stroke="#c4202b" stroke-width="2.400" stroke-dasharray="5 4"/>
  <ellipse cx="50" cy="113" rx="24" ry="4" fill="#cfd6d2"/>
  <path d="${bardak}" fill="#fff" opacity=".2"/>
  <g clip-path="url(#bk)"><g id="cay-ic"><rect x="20" y="20" width="60" height="100" fill="url(#cr)"/><ellipse cx="50" cy="20" rx="26" ry="3.600" fill="#df5a2a"/></g></g>
  <path d="${bardak}" fill="none" stroke="#fff" stroke-width="2.400" stroke-linejoin="round" opacity=".95"/>
  <ellipse cx="50" cy="9" rx="23" ry="3.600" fill="none" stroke="#fff" stroke-width="2"/>
  <path d="M33 17C34.500 31 42 38 41.500 50M31.500 84C31.500 91 34 96 37 99.500" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".75"/>
</svg>`;

export const kalemResmi = `
<svg class="kalem" viewBox="0 0 300 40" aria-hidden="true">
  <path d="M14 27L262 27Q284 27 292 24L292 34Q284 36 262 36L14 36Z" fill="#0c3d2a" opacity=".45"/>
  <path d="M0 17L26 9L26 25Z" fill="#d9c27a"/><path d="M0 17L7 14.800L7 19.200Z" fill="#7c6a34"/>
  <rect x="26" y="8" width="176" height="18" fill="#2446d8"/><rect x="26" y="11" width="176" height="3.600" fill="#6f88f0"/><rect x="26" y="21" width="176" height="5" fill="#1a35ab"/>
  <path d="M202 6L282 6Q292 6 292 17Q292 28 282 28L202 28Z" fill="#1a35ab"/><path d="M202 9.500L284 9.500" stroke="#5a75ea" stroke-width="3"/>
  <path d="M214 3L276 3L276 8L214 8Z" fill="#12257c"/>
</svg>`;

export const okeyTasi = (n, i) => {
  const r = ['#c4202b', '#1a35ab', '#141414', '#d98a00'][i % 4];
  return `<b class="tas" style="--r:${r}"><i>${n}</i><s></s></b>`;
};
