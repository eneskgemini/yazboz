// Sıra, ses klasöründeki dosya numaralarıyla aynı
export const LAFLAR = [
  'Hadi kardeşim, satranç mı oynuyoruz?',
  'Oynasana be, çay buz oldu!',
  'Usta, bu masaya bir çay daha! Uyudular burada.',
  'Okeye dönüyorum, haberin olsun.',
  'Elin mi titredi koçum? Bas gitsin!',
  'Abi ehliyet sınavı mı bu? Bas işte!',
  'Zar mı tutuyorsun, cevap mı veriyorsun?',
  'Hesap sana yazıyor, ona göre!',
  'Sen çayını iç, bu işi bize bırak.',
  'Şşşt! Seyirci karışmasın!',
  'Kâğıt üstünde profesör, masada çırak!',
  'Biz bunu askerde çözerdik evlat.',
  'Evladım, kahveyi kapatıyoruz, hadi artık!',
  'Bunu bizim çaycı bile bildi.',
  'Düşün düşün, sabaha kadar buradayız.',
  'Ben senin yaşındayken, bu sürede iki çay bitirirdim.',
];
// Torbadan çeker gibi: hepsi söylenmeden aynı laf tekrar gelmez
let torba = [];
export function lafSec() {
  if (!torba.length) torba = LAFLAR.map((_, i) => i + 1).sort(() => Math.random() - .5);
  return torba.pop();
}
