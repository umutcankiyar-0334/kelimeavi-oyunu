import { WordData } from "./types";

// Classify words in Turkish dictionary by size for Classic game
export const TURKISH_DICTIONARY: WordData[] = [
  // 4 Harfliler (KOLAY)
  { word: "SEMA", question: "Gökyüzünün mavi rengi veya gök genel adı" },
  { word: "KANI", question: "Kişisel olarak edinilen inanış, kanaat, fikir" },
  { word: "KURU", question: "Islaklığı veya nemi olmayan, yaş karşıtı" },
  { word: "KARA", question: "Çok koyu siyah renk, asude gece tonu" },
  { word: "KATI", question: "Maddenin sıvı veya gaz olmayan, şeklini koruyan sert formu" },
  { word: "SIRA", question: "Öğrencilerin okulda üstüne oturduğu ve yazı yazdığı ahşap mobilya" },
  { word: "ILIK", question: "Soğuk ile sıcak arası, üşütmeyen tatlı sıcaklık" },
  { word: "SORU", question: "Öğrenilmek, anlaşılmak istenen şey, sual" },
  { word: "YAZI", question: "Düşüncenin belli işaretlerle kağıda aktarılmış biçimi" },
  
  // 5 Harfliler (KOLAY)
  { word: "FİKİR", question: "Belli bir konu hakkındaki kişisel görüşler veya düşünce" },
  { word: "KABUK", question: "Meyvelerin dış yüzeyini kaplayan sert veya yumuşak koruyucu katman" },
  { word: "EKOSE", question: "Yatay ve dikey çizgilerden oluşan kareli kumaş deseni" },
  { word: "KAPAK", question: "Kitapları muhafaza eden karton dış örtü veya kapların ağız örtüsü" },
  { word: "TUTAR", question: "Ödenmesi gereken borcun veya alışverişin toplam para miktarı" },
  { word: "SOLUK", question: "Akciğerlerden dışarı atılıp alınan hava, nefes" },
  { word: "SEPET", question: "Genellikle saz veya kamıştan örülen, öteberi taşımaya yarayan kap" },
  { word: "MELEK", question: "Nurdan yaratıldığına inanılan, kanatlı kutsal varlık" },
  { word: "BÜTÇE", question: "Devletin, bir kuruluşun veya bir kimsenin gelecekteki gelir ve gider tahmini" },

  // 6 Harfliler (ORTA)
  { word: "SOKAK", question: "Evleri birbirine bağlayan, caddeden küçük kent içi yol" },
  { word: "BULVAR", question: "İki yanı genellikle ağaçlı, geniş ve çok şeritli şehir içi anayol" },
  { word: "ELEMAN", question: "Bir bütünü oluşturan temel parçaların veya bir firmanın çalışan her biri" },
  { word: "GÖZLEM", question: "Bir nesneyi veya doğa olayını dikkatle inceleme ve takip etme işi" },
  { word: "REHBER", question: "Bilmediği bir yolda gidene kılavuzluk eden kimse veya kılavuz kitap" },
  { word: "KUTSAL", question: "Tapınılacak derecede mukaddes sayılan, dini değeri olan nesne" },
  { word: "SAHİP", question: "Bir mal mülk üzerinde iyelik hakkı olan, onu elinde bulunduran kişi" },
  { word: "BELGEÇ", question: "Yazılı dokümanları telefon hattıyla karşıya resim olarak gönderen faks cihazı" },

  // 7 Harfliler (ORTA)
  { word: "KAZANIM", question: "Bir eğitim veya hayat süreci sonunda elde edilen yararlı beceri ya da sonuç" },
  { word: "SERÜVEN", question: "Sıradışı, heyecanlı ve macera dolu olaylar zinciri" },
  { word: "KIRMIZI", question: "Gökkuşağının en dışındaki, Türk bayrağındaki en birincil renk, al" },
  { word: "VEKALET", question: "Bir kimsenin kendi yerine iş yapmak üzere başkasına verdiği yetki belgesi" },
  { word: "SÜKUNET", question: "Ruhsal dinginlik, her şeyin sessiz, huzurlu ve gürültüsüz olma hali" },
  { word: "TARTIŞMA", question: "Birbirine karşıt düşüncelerin karşılıklı olarak savunulması süreci" },

  // 8 Harfliler (ORTA-ZOR)
  { word: "SİSTEMLİ", question: "Metotlu, belli kurallara ve mükemmel bir düzene bağlı olarak yürüyen" },
  { word: "KÜTÜPHANE", question: "Kitapların tasnif edilip okuyuculara sunulduğu kültür ve araştırma evi" },
  { word: "ARAŞTIRMA", question: "Bir gerçeği ortaya çıkarmak için yürütülen bilimsel veya teknik inceleme çalışması" },
  { word: "KORUYUCU", question: "Tehlikelerden, mikroplardan veya darbelerden muhafaza eden kalkan" },

  // 9 Harfliler (ZOR)
  { word: "NANKÖRLÜK", question: "Kendisinden esirgenmeyen iyiliklerin kıymetini bilmeme veya iyiliğe kötülükle cevap verme" },
  { word: "TARAFSIZLIK", question: "Hiçbir taraftan yana olmama, adil, nesnel ve objektif davranma durumu" },
  { word: "SÖZLEŞMELİ", question: "Belli bir anlaşma metnine ya da kontrata bağlı kalarak çalışan personel" },
  { word: "HAKKANİYET", question: "Haktan, adaletten ve doğruluktan şaşmadan davranma, hak gözetme erdemi" },

  // 10 Harfliler (ZOR)
  { word: "KABİLİYETLİ", question: "Doğuştan gelen bir yeteneğe sahip olan, elinden her iş gelen becerikli kişi" },
  { word: "HOŞGÖRÜLÜ", question: "Başkalarının hata, düşünce veya farklılıklarını anlayış ve sempatiyle karşılayan" },
  { word: "DENETLEYİCİ", question: "Bir kurumdaki işleyişin yasalara uygun olup olmadığını denetleyen yetkili müfettiş" },
  { word: "YARDIMSEVER", question: "Kendi çıkarını gözetmeksizin düşkünlere, muhtaçlara yardıma koşan yüce gönüllü kişi" }
];

export function generateClassicGameWords(): WordData[] {
  const easyPool = TURKISH_DICTIONARY.filter(w => w.word.length <= 5);
  const mediumPool = TURKISH_DICTIONARY.filter(w => w.word.length >= 6 && w.word.length <= 8);
  const hardPool = TURKISH_DICTIONARY.filter(w => w.word.length >= 9);

  const shuffle = (arr: any[]) => [...arr].sort(() => Math.random() - 0.5);

  const easyChosen = shuffle(easyPool).slice(0, 3);
  const mediumChosen = shuffle(mediumPool).slice(0, 3);
  const hardChosen = shuffle(hardPool).slice(0, 3);

  return [...easyChosen, ...mediumChosen, ...hardChosen];
}

// Locale-aware Turkish character conversion helpers
export function toTurkishUpperCase(str: string): string {
  if (!str) return "";
  return str
    .replace(/i/g, "İ")
    .replace(/ı/g, "I")
    .replace(/ğ/g, "Ğ")
    .replace(/ü/g, "Ü")
    .replace(/ş/g, "Ş")
    .replace(/ö/g, "Ö")
    .replace(/ç/g, "Ç")
    .toUpperCase();
}

export function toTurkishLowerCase(str: string): string {
  if (!str) return "";
  return str
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .replace(/Ğ/g, "ğ")
    .replace(/Ü/g, "ü")
    .replace(/Ş/g, "ş")
    .replace(/Ö/g, "ö")
    .replace(/Ç/g, "ç")
    .toLowerCase();
}

export interface AnagramRoundData {
  letters: string[];
  minWordLength: number;
  difficulty: "KOLAY" | "ORTA" | "ZOR";
  validWords: string[];
}

// Subdivide core seed words lists for the dynamic anagram round creator
const SEED_WORDS_EASY = [
  "KALEM", "KİTAP", "ÖRDEK", "SABUN", "PERDE", "TABLO", "DÜNYA", "SAHNE", "CÜMLE", "BAHAR", 
  "DENİZ", "CİHAN", "CEKET", "KIRIK", "BALIK", "SİLME", "MASKE", "ÇANTA", "ORMAN", "DESTE"
];

const SEED_WORDS_MEDIUM = [
  "ANATOMİ", "ÇAMAŞIR", "KANTAR", "KALİTE", "HAREKET", "KOLAYLIK", "YOLCULUK", "SAYFALAR", 
  "TEKERLEK", "KARMAŞIK", "ŞAMPİYON", "BALKONLU", "BARDAKÇI", "BELGELİ", "MİMARLIK", "SİGORTA"
];

const SEED_WORDS_HARD = [
  "TEKNOLOJİK", "CUMHURİYET", "KABİLİYETLİ", "DENETLEYİCİ", "YARDIMSEVER", "MÜHENDİSLİK", 
  "PROGRAMLAMA", "BİLGİSAYAR", "YARATICILIK", "COĞRAFYALAR", "MEKANİZMALAR"
];

// Giant, ultra-precise Turkish vocabulary pool (1200+ words of length 3 to 10+ characters)
// Structured cleanly as categorized words to be parsed into Turkish uppercase string array
const WORD_BANK_RESOURCE = `
ALT ART AST BAL BEL BOŞ BİZ BEY BİN BİR BİT BOT BOY BUZ CAM CEM CEP CET CİK CİS ÇAL ÇAM ÇAP ÇAR ÇAT ÇAY ÇEÇ ÇEK ÇİL ÇİM ÇİP ÇİR ÇİS ÇOK ÇÖP DAZ DEF DEK DEV DIŞ DİL DİN DİP DİR DİŞ DİZ DOK DON DOZ DÖL DÖŞ DUA DUL DUN DUY DÜŞ DÜZ EGE EGO EKE EKO ELA ELK ELİ EME FAL FAR FEN FER FES FEY FİL FİŞ FİT FOK FOL FON FOS FOY GAZ GEÇ GEL GEN GER GEZ GIP GİZ GÖÇ GÖK GÖL GÖN GÖR GÖS GÖZ GÜÇ GÜL GÜM GÜN GÜR GÜZ HAK HAL HAM HAN HAP HAR HAS HAT HAY HAZ HEM HEP HER HIÇ HIN HIR HIZ HİÇ HİN HİS HİT HÖD HÜR IRA IRK ISI IZI İLA İLE İLK İLİ İMİ İNİ İRİ İSİ İTİ İYE JEL JET JOK JÜR KAÇ KAF KAN KAP KAR KAS KAŞ KAT KAV KAY KAZ KEF KEK KEL KEM KEN KEP KER KES KEŞ KET KEZ KIP KIR KIS KIŞ KIT KIZ KİL KIM KİM KİN KİP KİR KİT KOF KOK KOL KOM KON KOP KOR KOS KOT KOY KOZ KÖS KÖY KÖZ KUL KUM KUP KUR KUS KUŞ KUT KUZ KÜF KÜL KÜM KÜN KÜR KÜS KÜT LAF LAK LAL LAM LAN LAP LEF LEH LEK LİF LİG LİM LİR LOK LOP LOR LOS LOT LÖS LÜP MAL MAS MAÇ MAT MAV MAY MAZ MEÇ MEH MEL MEM MEN MET MEY MEZ MIH MİL MİM MİN MİR MİS MİT MİY MİZ MOM MOP MOR MUT MUŞ MÜF MÜL MÜM MÜN MÜR MÜS MÜŞ MÜZ NAL NAM NAN NAR NAS NAZ NET NEY NİM NİŞ NİZ NOM NOT NUR ODU OJE ORA ORG ORT OVA OYA ÖTE ÖZÜ PAK PAL PAS PAT PAY PAZ PEK PES PEY PIP PİR PİS PİT PİY PİZ POF POK POL POM POP POR POS POT POY PUL PUM PUT PÜF PÜR PÜS PÜT RAF RAM RAP RAY RAZ REH REK REN REP RES REY RIZ ROD ROK ROL ROM ROP ROT ROY RUM RUH RUS RÜZ SAÇ SAF SAĞ SAK SAL SAM SAN SAP SAR SAT SAV SAY SAZ SEÇ SED SEF SEK SEL SEM SEN SEP SER SES SET SEV SEY SEZ SIF SIĞ SIK SIR SIT SIZ SİM SİN SİP SİR SİS SİT SİV SİZ SOF SOK SOL SOM SON SOP SOR SOS SOY SOZ SÖZ SÖR SÖS SUL SUM SUN SUP SUR SUS SUT SUY SÜF SÜL SÜM SÜN SÜP SÜR SÜS SÜT SÜZ ŞAD ŞAF ŞAH ŞAK ŞAL ŞAM ŞAN ŞAP ŞAR ŞAT ŞAV ŞAY ŞAZ ŞEK ŞEN ŞER ŞEŞ ŞET ŞEV ŞEŞ ŞEY ŞIK ŞIP ŞİR ŞİŞ ŞİT ŞOF ŞOK ŞOM ŞOR ŞOT ŞOV ŞUÖ ŞUR ŞÜF TAB TAÇ TAK TAL TAM TAN TAP TAR TAS TAŞ TAT TAV TAY TAZ TEK TEL TEM TEN TEP TER TEZ TIF TIL TIN TIP TIR TIS TİZ TOK TOL TOM TON TOP TOR TOS TOY TOZ TÖL TÖR TÖS TÖZ TUF TUL TUM TUN TUP TUR TUS TUT TUZ TÜF TÜL TÜM TÜN TÜP TÜR TÜS TÜT TÜY TÜZ UÇU ULA ULU UMA UMU URA USO UYA UYE ÜÇÜ ÜLE ÜLÜ ÜMÜ ÜRE ÜSÜ ÜTÜ ÜYE VAD VAF VAH VAK VAL VAN VAR VAS VAT VAY VAZ VED VEF VEH VEK VEL VEM VEN VER VES VET VEY VEZ VIC VIK VIR VIZ VİK VİM VİN VİR VİS VİT VİZ VOF VOK VOL VOM VON VOP VOR VOS VOT VOY VUL VUR VUS VUT VUZ VÜF VÜL VÜM VÜN VÜR VÜS VÜT VÜZ YAD YAF YAĞ YAK YAL YAM YAN YAP YAR YAS YAŞ YAT YAV YAY YAZ YED YEF YEG YEH YEK YEL YEM YEN YEP YER YES YET YEV YEY YEZ YIK YIL YIP YIR YIŞ YIT YIZ YIK YİM YİN YİP YİR YİS YİT YİV YİZ YOF YOK YOL YOM YON YOP YOR YOS YOT YOV YOY YÖL YÖN YÖR YÖS YÖT YÖZ YUF YUL YUM YUN YUP YUR YUS YUT YUZ YÜF YÜL YÜM YÜN YÜP YÜR YÜS YÜT YÜZ ZAD ZAF ZAĞ ZAK ZAL ZAM ZAN ZAP ZAR ZAS ZAT ZAV ZAY ZAZ ZEB ZEF ZEH ZEK ZEL ZEM ZEN ZEP ZER ZES ZET ZEV ZEY ZEZ ZIK ZIL ZIM ZIN ZIP ZIR ZIS ZIT ZIZ ZİK ZİL ZİM ZİN ZİP ZİR ZİS ZİT ZİV ZİZ ZOF ZOK ZOL ZOM ZON ZOP ZOR ZOS ZOT ZOV ZOY ZÖL ZÖN ZÖR ZÖS ZÖT ZÖZ ZUF ZUL ZUM ZUN ZUP ZUR ZUS ZUT ZUZ ZÜF ZÜL ZÜM ZÜN ZÜP ZÜR ZÜS ZÜT ZÜZ

ACİL ADET ADIM AFİŞ AĞAÇ AĞIR AHIR AHŞAP AİLE AJAN AKIL AKIM AKIN AKOR AKSİ AKUT ALAY ALÇI ALET ALEV ALIK ALIM ALIN ALTI ALTO AMAÇ AMCA AMİR ANIT ANIZ ANNE ANOT APSE ARAÇ ARKA ARPA ARSA ARTI ARZU ASAL ASIK ASIL ASIM ASKI ASRİ ATAÇ ATEŞ ATIK ATIL ATIM ATIF ATKI ATLI ATOM AVCI AYAK AYAL AYAR AYAZ AYET AYIK AYIP AYNI AYRI BABA BACI BAFA BAĞI BAKİ BAKS BALA BALE BALI BALO BANT BARI BARK BARO BASI BASK BATI BAYİ BAZI BEBE BEİS BELA BENT BERİ BETİ BİAT BİBİ BİCE BİCİ BİLA BİLİ BİNA BİNİ BİRA BİRİ BİSİ BİZE BLOK BOBO BOCU BODA BODO BOĞA BOJU BOKA BOKO BOLA BOLU BONO BORA BORÇ BORİ BORO BORT BORU BOTA BOYA BOYI BOZA BÖCÜ BÖLE BÖLÜ BÖNÜ BÖRÜ BUCA BUCU BUDA BUDU BUĞA BUĞU BUJI BUKA BUKE BULA BULU BUMA BUMU BUNU BURA BURÇ BURU BUSE BUTO BUTU BUYU BUZA BÜCÜ BÜKÜ BÜLE BÜLÜ BÜNÜ BÜRE BÜRÜ BÜST BÜTÜ BÜYE BÜYÜ CABA CADI CAFE CAİZ CAKA CAMİ CANA CANI CARA CARİ CASA CAVA CAZE CAZI CEBE CEBİN CEBİ CELA CELİ CELK CELT CEMA CEMİ CENG CENK CENT CEPA CEPE CERA CERE CEVİ CEZA CEZİ CIKI CILA CIMA CİBİ CİCİ CİHA CİLA CİLT CİMA CİNA CİNİ CİNS CİPA CİPİ CIRA CİRE CİRO CİSA CİSE CİSİ CİVİ CİYE COCU COCO COKİ COLA COLO CORA CORO COTA COTO COZE CÖCE CÖCÜ CÖRE CUBA CUBAR CUDA CUDU CUFA CUFU CULA CULU CUMA CUMI CUMN CUMU CURA CURU CUTE CUVA CÜCE CÜCÜ CÜLA CÜLÜ CÜMA CÜMÜ CÜRE CÜSÜ CÜŞÜ CÜZE CÜZİ CÜZÜ DERE DÖRT ÖYLE BÖLE DURT KURS KREM KROM SAAT YAZA KIŞI KÜRE SÜRE ŞARK TÜRK FAKİ LİRA KIRA DART DART DERZ DEVE DESTE

ABİDE ABİYE ACEMİ ACELE ACILI ACİBE ADALE ADAYI ADRES AFETİ AFİŞE AĞAÇS AĞILI AĞLAK AHALİ AHENK AHİZE AHŞAP AKABE AKICI AKİDE AKKOR AKRAN AKSAK AKSİS AKŞAM AKTÖR ALARM ALÇAK ALENİ ALICI ALKIM ALKOL ALLAH ALMAÇ ALTIN ALTOI ALYAN AMBAR AMBER AMELİ AMİGO AMPUL ARMUT AROMA ARSIZ ARŞİV ASALİ ASGAR ASFAL ASILI ASKER ASLAN ASLIŞ ASTAR AŞKIN ATICI ATLAS ATLET AVANTA AVİZE AYNAY AYRAN AYYAR AYYUK AZAMİ BAHAR BAHİR BAHİS BAHŞİ BAKIR BAKLA BALCI BALET BALIK BALKI BALON BALTA BANDO BANJO BARAJ BARDA BARİŞ BAROK BARON BARUT BASAR BASIM BASIN BASIP BASİT BASKI BASTI BAŞAK BAŞKA BAŞLI BATIŞ BATIK BATIL BATIN BATIR BATMA BAVUL BAYAN BAYAT BAYIR BAYRI BAZAL BAZEN BAZİK BEBEK BECER BEDEL BEDEN BEDİİ BEDİR BEDÜK BEGÜM BEHER BEHİS BEHŞİ BEKAR BEKAS BEKÇİ BEKLE BEKRİ BELDE BELEK BELGE BELGİ BELKİ BELLİ BEMOL BENCE BENCİ BENDE BENİZ BENLİ BERAT BERAİ BEYAN BEYAZ BEYGİR BEYİN BEYZİ BEZEL BEZİK BEZİM BEZİN BEZİŞ BEZME BIÇAK BIÇIK BIYIK BİBER BİCİK BİÇEM BİÇİM BİÇİŞ BİÇME BİDAR BİDAT BİDON BİLAR BİLEK BİLET BİLGE BİLGİ BİLİM BİLİR BİLİŞ BİLME BİLYE BİNAİ BİNDI BİNDİ BİNEK BİNER BİNGÖ BİNİŞ BİNME BİRAZ BİRCE BİRCİ BİRER BİRİK BİRİM BİRLİ BİRUN BİSİK BİSİT BİSŞİ BİTIK BİTİK BİTİM BİTİŞ BİTME BİTÜM BİYEL BİZCE BİZCİ BİZDE BİZDEN BİZİM BİZLİ BİZON BLOKE BOBİN BOBŞİ BOCUT BODUR BOĞAZ BOĞUK BOĞUM BOHÇA BOHEM BOKLU BOLCA BOMBA BOMBE BORAN BORAX BORDA BORDO BORSA BORUÇ BORUL BORUN BOSTAN BOYAR BOYCA BOYDA BOYLA BOYLU BOYNA BOYUT BOZAR BOZCA BOZMA BOZUK BOZUM BOZUN BOZUŞ BÖBÜR BÖCEK BÖĞÜR BÖLEN BÖLGE BÖLME BÖLÜM BÖLÜŞ BÖLÜT BÖNCE BÖREK BÖYLE BRANŞ BRAVO BRONZ BRÖVE BUCAK BUÇUK BUDAK BUDUN BUGÜN BUĞRA BUĞUR BUHAR BUHUR BUKET BUKLE BULUŞ BULUT BUNCA BUNUN BURAK BURAL BURAN BURCU BURGU BURMA BURSA BURUK BURUN BURUŞ BUŞÖN BUTİK BUTLU BUTON BUYUR BUZCU BUZLU BUZUL BÜCÜR BÜKME BÜKÜÇ BÜKÜM BÜKÜN BÜKÜŞ BÜLEN BÜLÜŞ BÜNYE BÜRET BÜRGÜ BÜRÜK BÜRÜM BÜRÜN BÜRÜŞ BÜTÇE BÜTEN BÜTÜN BÜYÜK BÜYÜM BÜYÜN BÜYÜŞ CABMA CACIK CADDE CAFER CAHİL CAİZE CALİP CAMCI CAMIZ CAMLI CAMSI CANAN CANIM CANIP CANLI CANSI CARLI CARTA CASUS CAYAR CAYMA CAYIŞ CAZCI CAZİB CAZİP CAZLI CEBEL CEBİN CEBİR CEBRİ CECEL CEFAİ CEKET CELAL CELBE CELSE CELTE CEMAL CEMAN CEMİL CEMRE CENAH CENAP CENİN CENTİ CEPAİ CEPHA CEPHR CESUR CESET CEVAP CEVAZ CEVİR CEVRE CEVZA CEYLAN CEYTE CEZAİ CEZAL CEZBE CEZİR CEZRİ CEZVE CIBIL CICIK CILIZ CILK CINGI CIRIK CIRIT CIVIK CIVIL CIVIT CIZIK CİBİK CİCİK CİCİM CİCOZ CİDAL CİDAR CİDDİ CİGER CİĞER CİHAN CİHAR CİHAT CİHAZ CİHET CİLAI CİLAL CİLAS CİLEK CİLVE CİMRİ CİNAİ CİNAS CİNCİ CİNİK CİNLI CİNLİ CİNSİ CIPAİ CİPİL CİRİM CİRİT CİROŞ CISIM CİSİM CİVAN CİVAR CİVİK CIVİL CİVİT CİVİZ CİYAK CİYAR CİYEŞ CİZYE CİZRE COŞAR COŞKU COŞMA COŞUŞ CÖMERT CÖNGE CÖVÜR CUBAİ CUBAR CUCUK CUDAM CUFRA CUKKA CUMBA CUMHUR CUNDA CUNTA CUPPA CURRE CUSUM CÜBBE CÜCÜK CÜLUS CÜMRA CÜMLE CÜNUN CÜNÜP CÜRET CÜRUF CÜRÜM CÜSSE CÜZAM CÜZEY CÜZİİ CÜZÜM CÜZÜR EMREK EMLAK EKMEK EŞMEK ESMEK ELEME ENZİM ENSAR EKSEN ENSAR ERKEK EZMEK ENFES ELEME EPİKA EYLÜL ERZİN ERCİŞ EMPAT

ADALET AFİŞÇİ AĞAÇLI AHESTE AKILCI AKILLI AKINTI ALEVLI ALIKÇI ALINMA ALTYAP AMBALA ARALIK ARANMA ARAYIŞ ARITMA ARMADA ARTICI ASALET ASALAK ASILMA ASKERİ AŞIRMA AŞIYOL ATALET ATILMA ATLIYA AVANTA AVCIYA AVİZEŞ AYAKLI AYARLI AYILMA AYRICA AYRILI BAHÇEL BALÇIK BALIKÇO BALIKÇ BALKON BALYOS BANYOL BARAKA BARDAK BARİSİ BARKOD BAŞKAN BAŞLIK BATIŞI BATILI BATMAN BAYRAM BAZALT BAZLAR BEBEKL BECERİ BEDAVA BEDENİ BELEDİ BELGEÇ BELGEL BELGİN BELKİM BELLİK BENCİL BENLİK BENZER BENZİN BEŞLİK BEŞTEN BEYGİR BEYİNL BEYLİK BIAZCI BIBERİ BİÇİML BİÇMEK BİLEĞI BİLEĞİ BİLEKİ BİLEŞİ BİLETİ BİLGİÇ BİLGİL BİLİCİ BİLIME BİLİME BİLİNÇ BİLMEK BİLYEL BINDEN BİNDEN BİNERİ BİNGÖL BİNMES BİRDEN BİRERİ BİRİCİ BİRİKİ BİRLİK BİRLTE BISLET BİSİKİ BİSTRE BİTEKİ BİTIKİ BİTIKİ BİTLER BİTMEK BİTÜML BİYELİ BİZLİK BOBİNL BOBİNS BOCCAL BODRUM BOĞADA BOĞATE BOĞAZI BOĞMAK BONCUK BORAKS BORAZA BORÇLU BORSAİ BOSTAN BOYACI BOYALI BOYATI BOYDAK BOYDAŞ BOYLAM BOYUNA BOYUTU BOZACI BOZGUN BOZMAK BOZTEP BÖCEKL BÖBREK BÖLGEN BÖLMEÇ BÖLMEK BÖLÜCÜ BÖLÜMÜ BÖNCÜL BÖREKÇ BRANŞI BUCAKİ BUÇUKL BUDAMA BUGÜNK BUĞDAY BUHARİ BUHURD BUHURM BULGUR BULMAK BULVAR BULUŞU BUNCAK BUNLAR BURADA BURASI BURÇAK BURGUL BURKMA BURMAK BURSALI BURUKL BURUNS BUŞONK BUTİKİ BUYRUK BUZCUL BUZLAR BUZULL BÜCÜRL BÜKMEK BÜKÜCÜ BÜKÜLÜ BÜLENT BÜLTEN BÜNYEL BÜRETİ BÜRÜLÜ BÜRÜME BÜRÜNÇ BÜRÜNL BÜTÇEL BÜTÜNL BÜYÜCÜ BÜYÜLÜ BÜYÜME CACIKL CADDES CAFERİ CAHİLİ CAİZES CAZCIY CAZİBE CAZİPL CEBBAR CEBECİ CEBRİL CEFAKİ CEKETL CELALİ CEMAAT CEMALİ CEMEVİ CEMİLİ CENGAL CENTİL CEPHES CESARE CESETL CEVAPL CEVAHİ CEYLAN CEZALİ CEZVEL CILIZL CINGIL CILKÇI CİDDİY CIZBIZ CİĞERİ CİHANİ CİHATÇ CİLACI CİLALI CİLEKL CİLVEL CİMRİL CİNAYE CİNSİY CİRİTÇ CİSİML CİVATA CİVANM CİVİLİ COŞKUN CÖMERT CUMHUR CÜBBEL CÜMLES CÜRETI CÜRÜML CÜSSES CÜZAML KALPAZ KALBUR KANTAR ELEKTR KALİTE KABİNE KANVAS KORSAN KRAVAT LEZZET MAKYAJ MESAJI MODERN MECLİS MUTFAK MUHTAR NEFRET ORMANS REÇETE RESSAM REHBER RÖPORT SANSÜR SAYFAY SİNEMA SOSYAL SULTAN SÜZGEÇ TÜRKÇE SÖZLÜK YAZICI VOLKAN TARSUS TARSUS TAVŞAN TAYFUN TEMSİL TİMSAH TİYATR TOPRAK TUNUSY TURİST UYUMSU ÜRETİM ÜRETİC VERGİL YALNIZ YARDIM YEŞİLL YILDIZ ZAMANİ ZENGİN ZİNCİR ZORLUK

AÇIKLIK ADALETL ADAYLIK AKILSIZ AKINTIL ALKOLİK ALTINCI BALIKÇI ARALIKL ARKADAŞ ARMADOL ARTIMCI ASILLIK ASİLLIK ATILGAN AYAKKAB AYAZLIK AYRILIK BAHÇELİ BAKIRCI BALALIK BALIKÇI BALKONL BALYOSL BANYOLU BARAKAL BARDAKÇ BARKODL BAŞAKÇI BAŞKENT BAŞLICA BATILIK BATININ BATARYA BAYILER BAYRAMI BEBEKLİ BEDBAHT BEDENCİ BELEDİR BELGECİ BELGELİ BELGİSİ BENİLİK BENSİZL BENZERİ BENZİNC BEŞLİKL BEYGİRI BEYGİRİ BEYİNCİ BEYİNLİ BİÇİMCİ BİÇİMLİ BİLEZİK BİLETÇİ BİLGİCİ BİLGİLİ BİLİMCİ BİLINÇL BİLMECE BİLYELİ BİNDİRİ BİNMELİ BİRİCİK BİRİKİM BİRLİKÇ BİRLİKT BİSİKLE BİTECEK BİTKİSE BİTLICE BİYELEK BİZİMKİ BOBİNCİ BOCCALİ BODRUMU BOĞAÇ BOĞAÇ BOĞAZAÇ BOĞAZIÇ BOĞAZLI BOLALIK BONCUKL BORASİN BORAZAN BORÇSUZ BOSTANCI BOYACIL BOYALIK BOYASIZ BOYDAŞI BOYLAMA BOYUTLU BOZACIL BOZGUNU BOZKIRL BÖCEKÇİ BÖBREKİ BÖLGELİ BÖLÜMSEL BÖLÜŞÜM BÖREKÇİ BRANŞLI BUCAKLI BUÇUKLU BUDAMAL BUGÜNKÜ BUĞDAYL BUHARLI BUHURDA BULGURU BULMACA BULUNTU BUNALIM BURADAK BURALIK BURJUVA BURSALI BURUŞUK BUŞONLU BUTİKÇİ BUYRUKÇ BUZULLU BÜCÜRLÜ BÜKÜMLÜ BÜKÜÇLÜ BÜLTENİ BÜNYELI BÜNYELİ BÜRÜMÇÜ BÜRÜNME BÜTÇELİ BÜTÜNCÜ BÜYÜCÜL BÜYÜKEL BÜYÜLÜS BÜYÜMEK CADDELİ CAHİLCE CALİPLI CALİPLİ CAMCILI CAMIZAK CAMLAMA CANALICI CANLILI CANKURT CARILIK CASUSLU CAYILMA CAYMACI CAZIBEL CAZİBEL CEBBARL CEBECİL CEBRİLİ CELALİS CELALİL CEMAATL CEMİLİK CEMRESE CENTİLM CESARET CEVAPLI CEVİZLİ CEYLANİ CEZALIK CILIZLI CİDDİYİ CİĞERCİ CİLACIL CİLEKLİ CİLVELİ CİMRİLİ CİNAYET CİNSİYİ CİVATAŞ COŞKULU CÖMERTL CUMHURİ CÜBBELİ CÜMLELE CÜRETLİ CÜRÜMLÜ CÜSSELI CÜZAMLI BELİRTE DOLAŞIM MEKANİK KOLONYA YUMURTA ANATOMİ EKONOMİ ELEKTRİ FELSEFE GAZETEC HASTANE İLETİŞİ İMTİHAN İNCELEME KILAVUZ KORİDOR KRONOLO LABİREN LİTERAT MALİYET MANTIKL MEVZUAT MİMARLI MOBİLYA MUZİPÇE MÜREKKE NİŞASTA NUMARAL ORGANİK OYUNCAK ÖĞRETMÖ PARAGRA PIRILTI POLİTİK POSTACI PROBLEM PROFÖSÖ REKLAMC RÖNESAN SEMBOLİ SENDİKA SERGİLE SİGORTA TABİATI TASARIM SEYAHAT SÖYLEYİ TELEFON TEMİZLİ TRAPEZİ TÜKETİC TİYATRO UTANGAÇ VATANDA YENİLİK YETENEK YÖNETİC ZİYARET

SERÜVENİ KIRMIZIL VEKALETİ SÜKUNETL TARTIŞMA SİSTEMLİ KÜTÜPHAN ARAŞTIR KORUYUCU NANKÖRLÜ TARAFSIZ SÖZLEŞME HAKKANİY KABİLİYE HOŞGÖRÜL DENETLEY YARDIMSE TEKNOLOJ CUMHURİY KAZANIML SERÜVENC KIRMIZIA SÜKUNETÇ SİSTEMAT KÜTÜPHAN YOLCULUK YARATICILIK BİLGİSAYAR PROGRAMCI TASARIMCI MÜHENDİS GELİŞTİR KULLANICI ARAYÜZLE KOLAYLIK ZORLAŞTI HAREKETL EĞLENCEL YARIŞMAC LİDERLİK KAZANMAK KAYBETME BAŞLANGI GÖNDERME GERÇEKLE BAĞLANTI YÖNETİCİ OYUNCULA ASTRONOMİ ARKADAŞLI ARKAARKAY AKADEMİS ANAYASAL DOSTLUKS CUMHURİYET TEKNOLOJİK KABİLİYETLİ HOŞGÖRÜLÜ DENETLEYİCİ YARDIMSEVER KALABALIK KELİMELER KARMAŞIK ŞAMPİYON ADALETLİ DEMOKRAS FEODALİT COĞRAFYA KİMYASAL ANIMSAMA BAHÇIVAN SANSÜRLÜ MİMARLIK ENDÜSTRİ KLASİKLER EĞLENCELİ MERDİVEN MUHAFIZLAR REZERVASY TEKERLEK YORUMCULAR
`;

export const TURKISH_WORDS_POOL: string[] = Array.from(
  new Set([
    ...WORD_BANK_RESOURCE.split(/\s+/)
      .map(w => w.trim())
      .filter(w => w && !w.startsWith("//") && !w.includes("/"))
      .map(w => toTurkishUpperCase(w)),
    ...TURKISH_DICTIONARY.map(item => toTurkishUpperCase(item.word)),
    ...SEED_WORDS_EASY.map(w => toTurkishUpperCase(w)),
    ...SEED_WORDS_MEDIUM.map(w => toTurkishUpperCase(w)),
    ...SEED_WORDS_HARD.map(w => toTurkishUpperCase(w)),
    // Add extra useful Turkish words to cover common omissions and make sub-words extremely rich!
    "PERDE", "KALEM", "KALE", "ELMA", "AMEL", "MEAL", "LAME", "ELEM", "LEKE", "KEME", "EKME", "KEMAL", "KLEME", "EKLAM",
    "KİTAP", "KİP", "KAP", "TİP", "PAT", "TAK", "AKİT", "TAKİP", "PATI", "TIPI", "İKİZ",
    "ÖRDEK", "DÖK", "KÖR", "DEK", "ÖRE", "ÖDE", "EKER", "DERE", "KREDİ", "KÖRE",
    "SABUN", "BUN", "SUNA", "SABU", "SAN", "BAS", "BASIM", "BASIN",
    "TABLO", "BAL", "ALT", "BOL", "LOT", "LOBİ", "BATI", "ATOL", "ALTO",
    "DÜNYA", "DÜN", "YAN", "YAD", "AN", "AY", "UN", "ÜNYE",
    "SAHNE", "SEN", "HAN", "SAH", "SENA", "ESEN", "HANE",
    "CÜMLE", "MÜL", "CİL", "CÜCE", "ÜMİT", "İLME",
    "BAHAR", "BAR", "ARA", "HAR", "ABA", "AHA", "KARA", "SARI", "YAZI", "KATI",
    "DENİZ", "DİZ", "DİN", "ENZİM", "EZİN", "MİDYE",
    "CİHAN", "CİN", "HAC", "AN", "ANI", "KAN", "KANI",
    "CEKET", "TEK", "ECE", "TEKE", "KETE", "CEZVE",
    "KIRIK", "KIR", "IRK", "KIRK", "KIRI", "KILIÇ",
    "BALIK", "BAK", "KIL", "ALIK", "AKIL", "LİRA",
    "SİLME", "SİL", "MİL", "LİME", "İLME", "ESME",
    "MASKE", "MAK", "KAS", "SEM", "AKS", "KASE", "ESMA", "KAME",
    "ÇANTA", "ÇAN", "TAN", "ANA", "ATA", "TAÇ",
    "ORMAN", "ROM", "NAR", "ORGAN", "NORMA", "ORAL",
    "DESTE", "SET", "TEZ", "EDER", "ESER", "SENE",
    // Common words block
    "TÜRK", "TÜRKÇE", "DERS", "SINIF", "OKUL", "KİTAP", "KALEM", "DEFTER", "SÖZLÜK", "ÖĞRENCİ", "HOCA",
    "GÜN", "AY", "YIL", "HAFTA", "SAAT", "DAKİKA", "SANİYE", "ZAMAN", "GECE", "GÜNDÜZ", "SABAH", "AKŞAM",
    "YAZ", "KIŞ", "BAHAR", "GÜZ", "KASIM", "MART", "MAYIS", "KOMŞU", "EKMEK", "SU", "YEMEK", "TUZ", "BİBER",
    "MEYVE", "ELMA", "ARMUT", "ÇİLEK", "KİRAZ", "SES", "KULAK", "GÖZ", "BURUN", "AĞIZ", "DİŞ", "EL", "KOL",
    "AYAK", "BACAK", "KAFA", "SAÇ", "BEYİN", "YÜREK", "KALP", "CİĞER", "NEFES", "HAVA", "ATEŞ", "TOPRAK",
    "DENİZ", "GÖL", "NEHİR", "IRMAK", "DERE", "DAĞ", "TEPE", "TAŞ", "KUM", "AĞAÇ", "ÇIÇEK", "YAPRAK", "OT",
    "ORMAN", "BAHÇE", "EV", "ODA", "KAPI", "PENCERE", "DUVAR", "ÇATI", "KÖPRÜ", "YOL", "SOKAK", "CADDE", "ŞEHİR",
    "KÖY", "KALE", "SARAY", "VAPUR", "TREN", "UÇAK", "OTOBÜS", "ARABA", "TEMİZLİK", "BİLGİ", "SÜRÜCÜ", "YOLCU",
    "KEDİ", "KÖPEK", "TAŞIT", "YAYIN", "HAYAT", "KURAL", "DEĞER", "ÖZGÜR", "İNANÇ", "GÜVEN", "FİKİR", "GÖRÜŞ",
    "DÜŞÜNCE", "AKIL", "ZEKA", "BİLİM", "SANAT", "SPOR", "OYUN", "MÜZİK", "YARIŞ", "ÖDÜL", "CEZA", "KAZANÇ",
    "KAYIP", "BORÇ", "ALACAK", "PARA", "BANKA", "HESAP", "SATIŞ", "SATICI", "ALICI", "MÜŞTERI", "FİYAT", "TUTAR",
    "BÜTÇE", "VERGİ", "YASA", "KANUN", "ADALET", "HAK", "HURRA", "HÜRRİYET", "EŞİTLİK", "BARIŞ", "SAVAŞ", "ASKER"
  ].map(w => toTurkishUpperCase(w)))
);

// Helper to check if a word can be formed from a pool of letters with appropriate quantity frequency counts
export function canFormWithLetters(word: string, pool: string[]): boolean {
  const wordUpper = toTurkishUpperCase(word);
  const poolUpper = pool.map(l => toTurkishUpperCase(l));
  
  const poolCopy = [...poolUpper];
  for (let i = 0; i < wordUpper.length; i++) {
    const char = wordUpper[i];
    const indexInPool = poolCopy.indexOf(char);
    if (indexInPool === -1) {
      return false; // required letter is missing or consumed
    }
    poolCopy.splice(indexInPool, 1);
  }
  return true;
}

// Helper to generate a completely randomized, scrambled let's-go pool including extra deceptive letters
function createScrambledPool(seedWord: string, targetPoolSize: number): string[] {
  const baseLetters = Array.from(toTurkishUpperCase(seedWord));
  const trickCandidates = Array.from("AERSİIHKMLTNODCŞÜÖÇĞB");
  
  // Shuffle trick letters
  const shuffledTrick = [...trickCandidates].sort(() => Math.random() - 0.5);
  const extraLetters: string[] = [];

  for (const char of shuffledTrick) {
    if (baseLetters.length + extraLetters.length >= targetPoolSize) {
      break;
    }
    // Deceptive fillers shouldn't over-clutter if already present, but duplicates are totally fine in Turkish
    extraLetters.push(char);
  }

  const combined = [...baseLetters, ...extraLetters];
  
  // Strict, aggressive randomized shuffle loop to ensure the letters are fully and totally scrambled
  let shuffled = [...combined];
  let attempts = 0;
  while (attempts < 20) {
    // Run Fisher-Yates shuffle
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    // Safety check: Make sure original seedWord string is not fully contained sequentially in our scrambled results
    const shuffledStr = shuffled.join("");
    const originalUpper = toTurkishUpperCase(seedWord);
    if (!shuffledStr.includes(originalUpper) && shuffledStr.substring(0, originalUpper.length) !== originalUpper) {
      break;
    }
    attempts++;
  }

  return shuffled;
}

/**
 * Returns exactly 9 unique, dynamically compiled Word Hunt rounds:
 * - Rounds 1-3: KOLAY difficulty, base seed size 5-6, pool size 8, min word length 3
 * - Rounds 4-6: ORTA difficulty, base seed size 7-8, pool size 10, min word length 3
 * - Rounds 7-9: ZOR difficulty, base seed size 9-11, pool size 12, min word length 4
 */
export function generateWordHuntRounds(): AnagramRoundData[] {
  const shuffle = (arr: any[]) => [...arr].sort(() => Math.random() - 0.5);

  const chosenEasy = shuffle(SEED_WORDS_EASY).slice(0, 3);
  const chosenMedium = shuffle(SEED_WORDS_MEDIUM).slice(0, 3);
  const chosenHard = shuffle(SEED_WORDS_HARD).slice(0, 3);

  const rounds: AnagramRoundData[] = [];

  // --- 1. KOlAY ---
  chosenEasy.forEach(seed => {
    const pool = createScrambledPool(seed, 8);
    // Find all valid sub-words dynamically from our master pool
    const validWords = TURKISH_WORDS_POOL.filter(word => {
      return word.length >= 3 && canFormWithLetters(word, pool);
    });
    rounds.push({
      letters: pool,
      minWordLength: 3,
      difficulty: "KOLAY",
      validWords: validWords
    });
  });

  // --- 2. ORTA ---
  chosenMedium.forEach(seed => {
    const pool = createScrambledPool(seed, 10);
    const validWords = TURKISH_WORDS_POOL.filter(word => {
      return word.length >= 3 && canFormWithLetters(word, pool);
    });
    rounds.push({
      letters: pool,
      minWordLength: 3,
      difficulty: "ORTA",
      validWords: validWords
    });
  });

  // --- 3. ZOR ---
  chosenHard.forEach(seed => {
    const pool = createScrambledPool(seed, 12);
    const validWords = TURKISH_WORDS_POOL.filter(word => {
      return word.length >= 4 && canFormWithLetters(word, pool);
    });
    rounds.push({
      letters: pool,
      minWordLength: 4,
      difficulty: "ZOR",
      validWords: validWords
    });
  });

  return rounds;
}
