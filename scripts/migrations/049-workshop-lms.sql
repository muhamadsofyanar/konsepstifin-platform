BEGIN;
LOCK TABLE learning_products IN SHARE MODE;
LOCK TABLE learning_lessons IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF (SELECT count(*) FROM learning_products WHERE source_product_key IN ('wsl1','wsl2','wst') AND state <> 'archived') <> 3 THEN
  RAISE EXCEPTION 'Periksa produk WSL 1, WSL 2 dan WST sebelum impor';
 END IF;
END $$;
WITH sessions(seq,key,module,title,body) AS (VALUES
(1,'wsl1','WSL 1','STIFIn sebagai Jalan Sukses Mulia','Dalam workshop ini, peserta akan diajak memahami konsep dasar STIFIn dan bagaimana potensi genetik serta lingkungan membentuk diri kita:
Faktor Utama Harus Ikut WSL 1 → alasan pentingnya mengikuti kelas ini sebagai langkah awal pengembangan diri.
Sukses Mulia is My Lifestyle dengan 4TA → mengenal prinsip hidup sukses dan bermanfaat.
Berbuat Mulia Lebih Mudah Saat Sukses → membangun keseimbangan antara pencapaian dan kontribusi.
Sudahkah Hidup Anda “Gue Banget”? → mengevaluasi keselarasan hidup dengan jati diri.
Ciri Hidup “Gue Banget” vs Tidak Gue Banget → membedakan tanda-tanda hidup sesuai potensi alami.
Hukum Mendel & The Law of the Vital View → memahami pengaruh Genetik 20% + Lingkungan 80% terhadap Fenotip dan pusat pengendali diri.
Strata Genetik Manusia → mengenali hirarki genetik yang memengaruhi kepribadian dan keputusan.
Kenali Pusat Pengendali Diri → memahami cara genetika mengarahkan perilaku.
Sejarah Konsep STIFIn → asal-usul dan perkembangan teori STIFIn.
STIFIn sebagai Penyempurna Teori Terdahulu → keunggulan metode STIFIn dibanding teori lain.
Mengapa Harus STIFIn → alasan memilih STIFIn sebagai panduan pengembangan diri.
STIFIn Tes vs Tes Kecerdasan Lain → perbedaan mendasar dalam mengukur potensi.
Teori STIFIn: Simple – Akurat – Aplikatif
Simple: mudah dipahami.
Akurat: hasil tes bisa diandalkan.
Aplikatif: langsung diterapkan dalam kehidupan sehari-hari.
Syukuri Kelebihan dengan Memaksimalkan Potensi → membangun mindset positif untuk pengembangan diri.
Fitrah Setiap Anak Istimewa → menghargai keunikan tiap individu.
Fokus pada Kekuatan = Bersyukur → mengoptimalkan kekuatan bawaan, bukan terjebak kelemahan.
Pahami Jenisnya, Sesuaikan Lingkungannya → menciptakan lingkungan yang mendukung perkembangan sesuai potensi alami.'),
(2,'wsl1','WSL 1','Konsep Dasar 5 Mesin Kecerdasan','Di workshop ini, peserta akan diajak memahami cara kerja otak dan pola kepribadian secara mendalam untuk menemukan jati diri dan memaksimalkan potensi:
Gambar Otak: Kanan – Kiri – Tengah – Atas – Bawah → mengenali fungsi setiap area otak dan pengaruhnya terhadap cara berpikir dan bertindak.
Sensing, Thinking, Intuiting, Feeling, Insting → memahami lima mekanisme kecerdasan dan karakter bawaan.
Intisari 5 MK → ringkasan mekanisme kunci yang membentuk kepribadian.
Persamaan & Perbedaan MK → membandingkan kecenderungan tiap mekanisme untuk mempermudah pengenalan diri.
Inhibisi dan Eksitasi Secara Keseluruhan → belajar bagaimana otak merespons rangsangan dan mengelola energi.
Respon Golongan Darah → mengenali karakteristik yang dipengaruhi oleh faktor biologis tertentu.
Sukses Perlu MENTOR-COACH dan GURU. Siapa yang Tepat? → menentukan pendamping yang sesuai untuk mendukung pertumbuhan diri.
Kemistri Pola Hubungan → memahami dinamika interpersonal berdasarkan tipe kepribadian.
Fokus 1 Hebat = Sukses → mempelajari pentingnya fokus pada kekuatan utama untuk meraih keberhasilan.
Indikator Sukses Sesuai Kemistri → mengenali tanda-tanda sukses yang sejalan dengan bakat alami.
Penemuan Jati Diri → langkah akhir untuk memahami diri secara utuh dan menetapkan arah hidup yang tepat.'),
(3,'wsl1','WSL 1','Konsep Dasar 9 Personaliti Genetik','Dalam workshop ini, peserta akan belajar bagaimana genetika dan kecerdasan memengaruhi pengambilan keputusan, perilaku, dan arah karier:
Strata Genetik Manusia sebagai Pengambilan Keputusan → memahami bagaimana bawaan genetik memengaruhi pilihan dan tindakan.
Sama MK-nya, Beda Sifatnya → membedakan karakter meski mekanisme kecerdasan sama.
Perbedaan Istilah Introvert-Ekstrovert di STIFIn dan Umumnya → klarifikasi istilah dalam konteks STIFIn.
Perbedaan Introvert dan Ekstrovert → mengenali ciri-ciri dasar kepribadian.
Sifat & Perilaku Khas PG → memahami keunggulan setiap personality genetik.
Sosok Inspiratif Berdasarkan PG → contoh figur yang sesuai dengan tipe genetik.
PG untuk Apa? → aplikasi personality genetik dalam kehidupan dan karier.
Menentukan Profesi → memilih pekerjaan sesuai bakat alami.
Fokus 1 Hebat → prinsip mengoptimalkan satu keunggulan utama.
Contoh Kartu Individual Role → alat visual untuk memahami peran dan potensi diri.
Quotient = Kesesuaian STIFIn dengan MI → mengukur kesesuaian potensi dengan kecerdasan majemuk.
Kelebihan Sesuai PG → memaksimalkan kekuatan bawaan.
Peran Sesuai PG → memahami posisi terbaik dalam pekerjaan atau tim.
Cara Belajar Sesuai PG → strategi belajar yang sesuai tipe genetik.
Kunci Keberhasilan Sesuai PG → pola tindakan untuk meraih sukses maksimal.
Arah Merek Sesuai PG → penyesuaian tujuan hidup atau karier.
Menjadi Orang Terbaik di Bidangnya → mencapai performa optimal dengan fokus pada keunggulan.
Matra Kecerdasan Manusia → mengenali tingkatan kecerdasan dan potensinya.
Manusia Terbaik adalah yang Naik Matra Kecerdasannya → prinsip pengembangan diri berkelanjutan.'),
(4,'wsl1','WSL 1','STIFIn Golden Rules','Workshop ini membekali peserta untuk memahami prinsip dasar STIFIn yang menjadi pedoman dalam pengembangan diri, serta langkah praktis penerapannya:
Menuliskan 5 Ciri MK dan PG → mengenali karakteristik utama mekanisme kecerdasan (MK) dan personality genetik (PG).
STIFIn Golden Rule ada 3 → prinsip dasar yang menjadi pedoman dalam menerapkan STIFIn.
Golden Rule 1 – Kelemahan Tidak Menjadi Pembenaran
Isi GR 1 → memahami bahwa setiap kelemahan bukan alasan untuk berhenti atau menyerah, melainkan bagian dari proses belajar dan pengembangan diri.
Golden Rule 2 – Tujuan STIFIn untuk Memudahkan & Menumbuhkan
Isi GR 2 → STIFIn dirancang untuk mempermudah pemahaman diri dan menumbuhkan potensi terbaik, bukan untuk menilai atau membatasi.
STIFIn Bukan Ramalan, tapi Peluang → menekankan bahwa STIFIn membantu melihat peluang, bukan meramalkan masa depan.
Golden Rule 3 – Label Positif
Isi GR 3 → setiap individu diberikan label positif sesuai potensi, untuk memotivasi pengembangan diri dan membangun rasa percaya diri.
Langkah Aplikasi STIFIn → panduan praktis bagaimana menggunakan hasil tes dan prinsip Golden Rules dalam kehidupan sehari-hari, karier, dan pendidikan.'),
(5,'wsl2','WSL 2','Review Mesin Kecerdasan dan Personaliti Genetik','Dalam workshop ini, peserta akan diajak mendalami konsep Mesin Kecerdasan (MK) dan Personality Genetik (PG) serta bagaimana keduanya berperan dalam membentuk perilaku, potensi, hingga arah kehidupan:
Jumlah 5 MK dan 9 PG → memahami struktur dasar STIFIn yang terdiri dari 5 Mesin Kecerdasan dan 9 Personality Genetik.
Perwakilan dengan 10 Jari → ilustrasi sederhana untuk memudahkan memahami MK dan PG.
Mengapa MK dan PG Genetik → menjelaskan dasar biologis dan keterkaitan dengan DNA.
Aligning Otak – Organ – DNA – sesuai MK → memahami keterhubungan tubuh dengan kecerdasan genetik.
Peradaban Negara sesuai Bentang Alam → melihat pengaruh lingkungan besar terhadap karakter kolektif.
Apakah MK dan PG bisa berubah? → menegaskan sifat genetik yang kekal serta perbedaan genetik herediter & unherediter.
Labeling, Sugesti & Alam Bawah Sadar → menempatkan pengaruh luar dibandingkan potensi genetik asli.
Apa itu Drive? → mengenal dorongan alami yang menggerakkan perilaku manusia.
Mengapa perlu pengkotak-kotakan → memahami fungsi klasifikasi dalam mengenali kecerdasan.
Konsep Aligning, Syukur & Daya Jalar → cara mengoptimalkan kekuatan bawaan agar berkembang maksimal.
Konsep Optimalisasi & Individual Roles → menemukan peran unik setiap individu dalam kehidupan.
Contoh Tokoh & Artis → inspirasi nyata dari laki-laki maupun perempuan sesuai PG.
Sebanyak Mungkin Myelin → pentingnya penguatan jalur saraf untuk kinerja otak optimal.
Workshop ini membantu peserta memahami fondasi biologis dan genetik dari STIFIn, sehingga mampu melihat keunikan diri maupun orang lain secara lebih ilmiah, terstruktur, dan aplikatif.'),
(6,'wsl2','WSL 2','Review Hubungan Segi Lima','Dalam workshop ini, peserta akan diajak memahami dinamika hubungan sosial dan peran kecerdasan genetik dalam membangun peradaban serta interaksi sehari-hari:
Persamaan & Per-saling-an → mengenali pola saling melengkapi antar individu, disertai contoh tokoh nyata.
Mentor, Pendaki, Coach, Lokomotif, Sparring → memahami berbagai peran pendamping dalam kehidupan, dilengkapi contoh artis sebagai ilustrasi.
Kestabilan Hubungan Sosial → menelaah konsep hubungan segilima berdasarkan Hadis Penciptaan Alam Semesta.
Memperkuat Ikatan & Aliran Energi → bagaimana relasi sosial dapat mempercepat tumbuhnya potensi diri.
Makna Tangan dalam Relasi → simbol tangan kanan, ringan tangan, cium tangan, angkat tangan, hingga jabat tangan sebagai bentuk ikatan segilima, disertai contoh.
Konsep Sial dalam Hubungan → bawa sial, setengah sial, anti sial, bebas sial, hingga buang sial, serta penerapannya dalam relasi segilima.
Dinamika Kebersamaan → memahami kejamaahan dan kekeluargaan, termasuk fenomena protagonis dan antagonis dalam satu lingkungan (misalnya adik-kakak dengan MK sama).
Kesyukuran & Kesabaran Sosial → belajar dari contoh lembaga seperti LAZNAS dalam mengelola harmoni sosial.
Peradaban yang Dipergilirkan → menelusuri konsep pergiliran peradaban pada masa Sahabat dan dalam sejarah negara-negara.
Sumber Daya dalam Kehidupan → memahami peran rizki, ilmu, dan energi sebagai modal utama membangun peradaban.
Workshop ini menuntun peserta untuk melihat bagaimana STIFIn bukan hanya tentang individu, tetapi juga tentang harmoni sosial dan peradaban, sehingga melahirkan kehidupan bersama yang lebih stabil, produktif, dan bermakna.'),
(7,'wsl2','WSL 2','Review Jenis Score','Dalam workshop ini, peserta akan mempelajari beragam skor dalam STIFIn yang menjadi panduan penting untuk memahami hubungan, peran, hingga kesehatan:
Score of Love → tabel dan keterangan skor cinta untuk memahami dinamika kasih sayang.
Score of Spouse → tabel dan penjelasan mengenai pasangan ideal dalam pernikahan.
Score of Friendship → tabel skor pertemanan untuk mengenali kecocokan relasi sosial.
Score of Sex → tabel skor hubungan seksual, dilengkapi contoh tabel postur pasangan.
Score of Leadership → tabel skor kepemimpinan untuk menilai kualitas seorang pemimpin.
Score of Managerialship → keterangan skor manajer dalam mengelola tim dan pekerjaan.
Score of Wellness → tabel aliran energi kesehatan dan cara menjaganya.
Score of Sickness → tabel aliran energi sakit untuk memahami potensi kerentanan tubuh.
Score of Service → keterangan skor pelayanan sebagai ukuran pengabdian kepada orang lain.
Workshop ini membantu peserta memahami peta skor kehidupan yang aplikatif, mulai dari cinta, pasangan, kepemimpinan, hingga kesehatan, sehingga dapat dijadikan panduan praktis untuk meningkatkan kualitas diri dan hubungan dengan orang lain.'),
(8,'wsl2','WSL 2','Review FAQ, Matra & Frekuensi','Dalam workshop ini, peserta akan diajak memperluas wawasan tentang ilmu, genetik, dan energi kehidupan dalam perspektif STIFIn:
Apakah STIFIn Pseudoscience? → meninjau penelitian STIFIn untuk memahami landasan ilmiahnya.
Cakrawala Ilmu → mempelajari tabel mazhab sebagai peta perkembangan ilmu pengetahuan.
Watak, Karakter, Personality & Perilaku → mengenal perbedaan keempat aspek ini melalui tabel traits dan contoh tokoh nyata.
Strata Genetik Manusia → memahami bagan strata genetik sebagai tingkatan dasar potensi manusia.
Matra Diri Menuju Level Terbaik → bagan proses naik level sebagai arah pengembangan diri.
Frekuensi Manusia → penjelasan dengan gambar gelombang tentang energi dan resonansi dalam diri manusia.
Nature vs Nurture → membandingkan peran genetik (nature) dan lingkungan (nurture) dalam membentuk manusia.
Pengulangan vs Potensi → memahami perbedaan pola kebiasaan dengan kekuatan genetik alami.
Energi dan Waktu → mengelola daya hidup dan waktu sebagai sumber daya utama manusia.
Keberkahan → memaknai keberkahan sebagai puncak tujuan pengembangan diri.
Workshop ini memperkaya pemahaman peserta bahwa STIFIn tidak hanya berbicara tentang tes atau tipologi, tetapi juga tentang ilmu, energi, dan perjalanan manusia menuju keberkahan hidup.'),
(9,'wsl2','WSL 2','Struktur Otak dan Tipologi Sebagai Dasar Identifikasi Kecerdasan dan Kepribadian Manusia','Dalam workshop ini, peserta akan diajak memahami keterhubungan antara DNA, otak, tubuh, dan faktor biologis lain yang menjadi fondasi teori STIFIn:
Hipotesa DNA/RNA → penjelasan dasar genetika disertai gambar untaian DNA dan RNA.
Bagian-Bagian Otak Manusia → mengenal fungsi otak untuk tipe Insting, Reptilian brain (CMPMCS), Mamalian brain (GiVGangPutAm HiThaHiHi), dan Neocortex brain (FrOxParTem), termasuk pemetaan EEG oleh Dario Nardi yang diframing dengan STIFIn.
Kapasitas Hardware → ilustrasi kapasitas otak manusia melalui contoh chess Grandmaster.
Sistem Operasi Otak → memahami ridge counting serta perbedaan psikometrik dan biometrik.
Sistem Organ Dominan → mempelajari tabel organ dominan yang terkait dengan kecerdasan.
Tipologi Badan → penjelasan dengan gambar tipologi bentuk tubuh.
Tipologi Wajah → contoh visual tipologi wajah untuk mengenali kecenderungan kepribadian.
Peran Golongan Darah → pemahaman diet dan pola hidup sesuai tabel golongan darah.
Psikologi Warna → bagan warna STIFIn untuk memahami pengaruh warna terhadap perilaku.
Workshop ini membuka wawasan peserta bahwa STIFIn berakar pada aspek biologis dan ilmiah, mulai dari DNA, otak, organ, hingga ekspresi tubuh, sehingga hasilnya bersifat aplikatif dan mudah dihubungkan dengan kehidupan sehari-hari.'),
(10,'wsl2','WSL 2','Kompilasi Teori Besar','Dalam workshop ini, peserta akan diajak menelusuri berbagai teori klasik hingga modern yang kemudian disintesiskan dalam kerangka STIFIn:
Triune Al-Ghazali → memahami konsep tiga bagian utama dalam diri menurut Al-Ghazali.
Lima Belahan Otak Al-Ghazali → pembagian kepala berdasarkan pemikiran Al-Ghazali.
Cuaca Tubuh & Angina → pemahaman keseimbangan tubuh dalam perspektif klasik.
Peran Alami menurut Al-Ghazali → bagaimana fitrah manusia diarahkan sesuai perannya.
Teori Cairan Hippocrates → empat cairan tubuh sebagai dasar tipologi kepribadian.
Teori DISC (John Geier) → mengenali Dominance, Influence, Steadiness, dan Compliance.
Teori Hexagonal (John Holland) → pemetaan kuadran berdasarkan STIFIn untuk pilihan karier.
Teori MBTI → perbandingan tipologi MBTI dengan STIFIn.
Konsekuensi Kedalaman STIFIn → implikasi teori STIFIn yang lebih sederhana namun mendalam.
Teori Masa Depan → hasil sintesa berbagai teori besar yang diperkaya dengan kerangka STIFIn.
Workshop ini membantu peserta melihat bahwa STIFIn bukanlah teori yang berdiri sendiri, melainkan penyempurnaan dan sintesa dari teori-teori besar sebelumnya, sehingga lebih mudah, akurat, dan aplikatif.'),
(11,'wsl2','WSL 2','Social Roles','Dalam workshop ini, peserta akan diajak memahami konsep Sosial Role (SR) dan aplikasinya dalam perjalanan hidup dan karier:
Tinggalkan Sosial Role → mengenali peran lama yang tidak lagi relevan untuk pertumbuhan diri.
Menuju Sosial Role → memetakan perjalanan menuju peran sosial yang optimal melalui bagan geraham indikator/Jalan Sukses STIFIn.
Gigit Kuat-Kuat hingga Mati → memahami jalan capaian dan momen hidayah dalam pengembangan diri.
Contoh SR per PG → ilustrasi sosial role berdasarkan Personality Genetik.
Selaraskan Keseluruhan → menyinkronkan berbagai aspek hidup agar peran sosial berjalan harmonis.
Investasi Masa Depan → membedakan angan-angan dengan cita-cita, serta menyiapkan peran jangka panjang.
Terus Bahagia dengan Kesibukan → bagan pemetaan kuadran STIFIn untuk menyeimbangkan aktivitas dan kebahagiaan.
Membeli Surge dengan SR → memanfaatkan peran sosial untuk memperoleh energi dan peluang positif.
SR yang Berubah → memahami dinamika perubahan sosial role sesuai perkembangan diri.
Jalan Kembali → cara menyesuaikan kembali peran sosial saat menghadapi perubahan atau tantangan.
Workshop ini menuntun peserta untuk memahami Sosial Role sebagai peta hidup, sehingga dapat mengoptimalkan potensi, membangun hubungan, dan meraih kesuksesan berkelanjutan.'),
(12,'wsl2','WSL 2','KKM (Kesungguhan dan Kebiasaan Sesuai Makaanat)','Dalam workshop ini, peserta akan diajak memahami Konsep KKM (Kekuatan Kecerdasan Minimal) dan aplikasinya dalam kehidupan pribadi, keluarga, dan bisnis:
Prosentase Dunia Menurut Assulami → menelaah hadis kesungguhan sebagai dasar memahami pengaruh usaha dan potensi.
Pilihan KKM → mengenali contoh KKM untuk berbagai aspek hidup.
KKM yang Cerdas → konsep 3K dan KKM terdesain untuk memaksimalkan hasil dengan cara efektif.
Hubungan KKM dengan Matra → penerapan KKM di personality, mentality, dan spirituality untuk keseimbangan diri.
Pilihan KKM Bisnis → memahami esensi bisnis serta perbedaan antara investor dan pengelola bisnis.
Myelin KKM → membiasakan KKM kecil agar terbentuk jalur saraf kuat; KKM besar memerlukan fokus lebih.
Buka Jalan by KKM → contoh berkat doa ulama sebagai manifestasi penerapan KKM.
KKM Keluarga → menerapkan KKM dalam family time dan keharmonisan keluarga.
Tarikan ke Kontra KKM → mengenali modus negatif setan, serta pentingnya rutin membaca Qur’an dengan pendampingan malaikat.
Istiqomah KKM → menekankan pentingnya konsistensi; istiqomah lebih bernilai daripada karomah.
Workshop ini menuntun peserta untuk memahami dan menerapkan KKM sebagai alat pengembangan diri, membangun keluarga, dan mengoptimalkan bisnis, sekaligus menjaga keseimbangan spiritual dan kehidupan sehari-hari.'),
(13,'wsl2','WSL 2','Misi Suci Sesi Privat','Dalam workshop ini, peserta akan diajak memahami strategi komunikasi dan pendampingan klien STIFIn secara efektif:
Persiapan Konten STIFIn → menyiapkan materi presentasi dan contoh yang relevan sebelum sesi bersama klien.
Mengenali Klien dengan Baik → memahami PG dan hasil tes 9PG; mempelajari lampiran hasil tes serta kata kunci penting untuk setiap klien.
Presentasi Pancingan → teknik membuka percakapan untuk menarik perhatian dan minat klien, disertai contoh.
Bangun Interaksi → cara menciptakan komunikasi dua arah yang hangat dan interaktif.
Jawab Sesuai Takaran → menjawab pertanyaan klien dengan tepat, jelas, dan proporsional.
Selesaikan Secara Terukur → menutup sesi secara sistematis dan sesuai tujuan.
Ikat di Soalan Penting → menekankan poin-poin kunci agar klien memahami inti materi.
Pelihara Keingintahuan Klien → menjaga rasa ingin tahu klien agar tetap tertarik dan terlibat.
Buat Nyaman dan Dekat → membangun kedekatan emosional untuk meningkatkan kepercayaan.
Pamitan yang Ditangisi → teknik menutup sesi agar klien merasa puas, dengan tips lanjutan dan contoh evaluasi feedback dari roleplay penjelasan hasil.
Workshop ini membantu peserta menguasai cara mendampingi klien secara profesional, hangat, dan efektif, sehingga hasil tes STIFIn dapat tersampaikan dengan maksimal dan klien merasa terlayani dengan baik.'),
(14,'wsl2','WSL 2','Pra Solving','Dalam workshop ini, peserta akan diajak memahami proses observasi, analisis, dan penyelesaian masalah klien secara sistematis:
Fakta Hasil Observasi → melakukan profiling klien dengan contoh penerapan di klinik solver.
Data Riwayat Klien → mengumpulkan dan memahami latar belakang serta sejarah klien.
Presentasi Ringkas → menyampaikan informasi dengan efektif, termasuk contoh cara duduk saat presentasi.
Masalah Versi Klien → memahami masalah dari perspektif klien, disertai contoh kasus.
Gali Sudut Masalah Lapis Kedua & Ketiga → pendalaman masalah untuk menemukan akar penyebab, dengan contoh praktis.
Rumusan Masalah Versi Promotor → menyusun ringkasan masalah secara profesional, disertai contoh.
Solving Awal → strategi awal penyelesaian masalah; membedakan sesi privat dan sesi awal.
Solving Substansial → langkah penyelesaian inti dengan contoh kasus nyata.
Solving Gimmick & Pamungkas → teknik kreatif dan final untuk memastikan masalah terselesaikan, disertai contoh.
Rawatan Tersolving → sikap dan langkah praktis untuk memastikan klien menerima solusi secara optimal.
Workshop ini menuntun peserta untuk menguasai metode solving klien secara terstruktur, mulai dari observasi hingga penyelesaian akhir, sehingga klien merasa didengar, dipahami, dan dibantu secara maksimal.'),
(15,'wsl2','WSL 2','Membangun Loyalitas Klien','Dalam workshop ini, peserta akan diajak memahami strategi membangun hubungan jangka panjang dengan klien melalui pendekatan transformasional:
Menghindari Transaksional → memahami bahaya pola transaksional dan membangun konsultasi seumur hidup.
Investasi Transformasional → menciptakan nilai jangka panjang dalam hubungan dengan klien, disertai contoh nyata.
Giving Terus → prinsip memberi terus-menerus berdasarkan hadis; memahami perbedaan musibah dan keberuntungan.
Atur Jarak Psikologis → menjaga batasan yang sehat dalam interaksi; disertai contoh negatif yang harus dihindari.
Interaksi Terus-Menerus → rutin memberikan info, update, dan memperhatikan keadaan klien.
Bikin Penasaran dengan STIFIn → belajar cara menjaga ketertarikan tanpa manipulasi.
Dampingi Kekhawatiran → membantu klien menghadapi masalah dan naik level potensi.
Bersahabatlah → mendengarkan dengan empati untuk membangun kedekatan.
Ajak Bisnis STIFIn → contoh bagaimana mengintegrasikan peluang bisnis dengan prinsip Sukses Mulia.
Terus di Sukses Mulia → memastikan klien tetap berada di jalur pengembangan diri dan kontribusi positif.
Workshop ini menuntun peserta untuk mengubah hubungan dengan klien menjadi kemitraan transformasional, sehingga tidak hanya berdampak pada keberhasilan klien, tetapi juga memperkuat reputasi dan keberlanjutan layanan STIFIn.'),
(16,'wsl2','WSL 2','Investasi Masa Depan','Dalam workshop ini, peserta akan diajak memahami langkah-langkah menjadi Promotor STIFIn berlisensi sekaligus mengembangkan karier dan bisnis:
Promotor Berlisensi → memahami persyaratan dan keuntungan menjadi promotor resmi STIFIn.
Sesi Privat Termahal → strategi menyelenggarakan sesi privat premium yang bernilai tinggi.
Pilihan STIFIn Tematik → memanfaatkan tema khusus untuk meningkatkan daya tarik layanan.
Wajib Solver → pentingnya menguasai teknik solving untuk mendampingi klien secara efektif.
Buka Klinik Solver → membangun pusat layanan STIFIn sebagai pusat konsultasi profesional.
Ikut WSL 4 Menjadi Konsultan → jalur lanjutan untuk memperoleh sertifikasi konsultan STIFIn.
Punya Kantor Konsultan → menyiapkan infrastruktur untuk layanan profesional dan bisnis.
Jalur Shortcut → strategi percepatan karier dan bisnis STIFIn.
Membangun Personal Brand → mengembangkan reputasi dan citra diri sebagai promotor/konsultan.
Bisnis Produk dan Jasa STIFIn → peluang monetisasi melalui produk edukasi dan jasa konsultasi STIFIn.
Workshop ini membantu peserta untuk menggabungkan keahlian STIFIn dengan strategi bisnis dan personal branding, sehingga mampu menjadi promotor berlisensi yang profesional dan sukses secara berkelanjutan.'),
(17,'wst','WST Health','Peserta memahami konsep sehat & sakit','Dalam sesi ini peserta akan mempelajari:
Sehat vs Sakit
Respons Positif vs Respons Negatif
Bagaimana tubuh merespons stres & stimulasi
Mengapa kita bisa sakit (faktor internal & eksternal)
Peran pikiran & emosi terhadap kesehatan
Peserta diajak membangun kesadaran bahwa kesehatan bukan sekadar kondisi fisik, tetapi hasil interaksi tubuh, pikiran, dan respons kehidupan.'),
(18,'wst','WST Health','Sistem Organ Tubuh Dominan','Konsep belahan otak & STIFIn Intelligence
Organ utama tiap Mesin Kecerdasan (Lambung, Ginjal, Liver, Paru, Jantung)
Karakteristik sistem organ dominan
Potensi gangguan kesehatan sesuai MK
Peserta memahami hubungan antara profil kecerdasan alami dan kecenderungan respons biologis tubuh.'),
(19,'wst','WST Health','Wellness & Weakness Energy','Konsep Wellness Energy
Konsep Weakness Energy
Teori Sirkulasi Energi STIFIn
Score of Wellness & Weakness
Dampak energi terhadap daya tahan tubuh
Peserta belajar mengenali energi pendukung & energi pelemah dalam interaksi kehidupan sehari-hari.'),
(20,'wst','WST Health','Aplikasi STIFIn Health','Strategi menjaga organ dominan
Harmonisasi & balancing energi
Mengelola stres berbasis MK
Meningkatkan Wellness Energy pribadi
Mencegah pelemahan energi & kesehatan
Peserta dibekali langkah praktis untuk menjaga stabilitas fisik, mental, dan energi kehidupan.'),
(21,'wst','WST Learning','Pentingnya Belajar','Dalam workshop ini, peserta akan diajak memahami pentingnya belajar dan strategi untuk menjadi pembelajar yang efektif:
Mengapa Belajar Itu Penting? → memahami alasan dan manfaat belajar dalam pengembangan diri dan pencapaian tujuan.
Hakikat Belajar → menelaah esensi belajar sebagai proses internal dan eksternal untuk berkembang.
Surga bagi Orang yang Belajar → menyadari nilai spiritual dan keutamaan belajar menurut perspektif agama.
Apa Itu Belajar? → memahami definisi, bentuk, dan dimensi pembelajaran.
Siklus Belajar → mengenali tahapan proses belajar agar lebih sistematis dan efektif.
Adab Pembelajar → menekankan etika, disiplin, dan sikap yang mendukung proses belajar.
Tantangan Saat Belajar → mengidentifikasi hambatan umum dalam belajar dan strategi mengatasinya.
Tantangan Belajar Sesuai MK → memahami hambatan yang muncul berdasarkan tipe Mesin Kecerdasan peserta.
Belajar di Era Digital → strategi belajar efektif dan adaptif di zaman teknologi dan informasi.
Workshop ini menuntun peserta untuk menjadi pembelajar yang sadar, adaptif, dan mampu mengoptimalkan potensi diri secara maksimal, sehingga proses belajar berjalan efektif, terstruktur, dan berdampak positif dalam kehidupan maupun karier.'),
(22,'wst','WST Learning','Tahapan Konsep STIFIn Learning','Dalam workshop ini, peserta akan diajak memahami konsep dan penerapan STIFIn Learning untuk proses belajar yang efektif:
Definisi STIFIn Learning → memahami makna, tujuan, dan prinsip dasar metode belajar berbasis STIFIn.
Alur Belajar Asyik → mempelajari tahapan belajar yang menyenangkan dan menyeluruh agar peserta tetap termotivasi.
Tahapan Belajar → mengenali langkah-langkah sistematis dalam proses belajar berbasis STIFIn.
Tahap 1 – Persiapan → membangun fondasi awal belajar untuk hasil maksimal.
Persiapan Internal Sesuai MK → menyesuaikan kesiapan mental, fokus, dan strategi belajar dengan tipe Mesin Kecerdasan peserta.
Persiapan Eksternal (Item Pendukung MK) → menyiapkan alat, materi, atau media belajar yang sesuai dengan MK.
Persiapan Eksternal (Lingkungan Pendukung MK) → menciptakan lingkungan belajar yang kondusif bagi tipe kecerdasan peserta.
Tabel Kuis Persiapan Belajar → praktik evaluasi awal untuk memastikan kesiapan belajar peserta.
Workshop ini membekali peserta untuk menjadi pembelajar yang terstruktur dan adaptif, mampu mengoptimalkan potensi diri, serta menjalani proses belajar yang efektif, aplikatif, dan menyenangkan.'),
(23,'wst','WST Learning','Tahap ke 2 dalam mengaplikasikan STIFIn Learning','Dalam workshop ini, peserta akan diajak memahami tahap pelaksanaan STIFIn Learning untuk belajar yang efektif dan terstruktur:
Tahap ke-2 – Pelaksanaan → menerapkan strategi belajar secara praktis sesuai metode STIFIn.
Tabel Pelaksanaan STIFIn Learning → panduan langkah-langkah belajar yang sistematis untuk semua peserta.
Tabel Pelaksanaan Sesuai PG → menyesuaikan proses belajar dengan Personality Genetik peserta.
Tabel Aktivasi Cara Belajar → teknik mengaktifkan pembelajaran agar lebih optimal dan sesuai tipe kecerdasan.
Penerapan Secara Rinci Proses Learning Sesuai PG → langkah-langkah konkret untuk memaksimalkan hasil belajar tiap tipe PG.
Praktik → latihan langsung untuk menginternalisasi metode dan strategi belajar berbasis STIFIn.
Workshop ini membekali peserta untuk menjadi pembelajar yang terampil dan adaptif, mampu menerapkan metode STIFIn Learning secara praktis, efektif, dan sesuai dengan karakter serta potensi masing-masing individu.'),
(24,'wst','WST Learning','Tahap Akhir (Tahap Ke 3) Penutup STIFIn Learning','Dalam workshop ini, peserta akan diajak memahami tahap evaluasi dalam STIFIn Learning untuk memastikan efektivitas proses belajar:
Tahap ke-3 – Evaluasi → meninjau kembali proses belajar untuk mengidentifikasi kemajuan dan hambatan.
Cara On Saat Belajar – Kalibrasi → memastikan fokus, energi, dan strategi belajar peserta selaras dengan metode STIFIn.
Evaluasi – Pahami Hambatan/Penyakit Saat Belajar → mengenali faktor yang menghambat proses belajar, baik internal maupun eksternal.
Cara Menghadapi “Penyakit” Belajar → strategi mengatasi tantangan dan memulihkan efektivitas belajar.
Diskusi – Taksonomi Bloom Sebagai Tolak Ukur / Review → menggunakan kerangka taksonomi Bloom untuk menilai sejauh mana pembelajaran telah tercapai.
Workshop ini membekali peserta untuk menjadi pembelajar yang reflektif dan adaptif, mampu mengenali hambatan belajar, mengevaluasi progres secara sistematis, dan meningkatkan kualitas belajar secara berkesinambungan.'),
(25,'wst','WST Tahfizh','Pentingnya Peran Pengajar/Guru','Dalam workshop ini, peserta akan diajak memahami keutamaan Al-Qur’an dan strategi menjadi penghafal yang istikamah melalui pendekatan dalil naqli dan aqli:
Dalil Naqli Keutamaan Al-Qur’an → memahami keutamaan Al-Qur’an sebagai kalamullah yang menjadi petunjuk dan rahmat bagi umat.
Dalil Naqli Membaca Al-Qur’an → mengenali pahala, keberkahan, dan keutamaan yang Allah janjikan bagi pembaca Al-Qur’an.
Dalil Naqli Menjadi Penghafal Al-Qur’an → mempelajari kedudukan istimewa huffaz di sisi Allah dan keutamaan yang diberikan di akhirat.
Dalil Aqli tentang Al-Qur’an sebagai Perisai Akhir Zaman → menelaah peran Al-Qur’an sebagai pelindung dan pedoman dalam menghadapi fitnah dunia.
Surga dan Neraka bagi Orang yang Hafal Qur’an → memahami balasan spiritual dan konsekuensi moral bagi penghafal Al-Qur’an yang menjaga atau melalaikannya.
Hukum Menghafal Al-Qur’an → mengetahui kedudukan hukum tahfidz Al-Qur’an dalam syariat Islam.
Penentu Keberhasilan Menghafal Al-Qur’an → mengidentifikasi faktor-faktor utama yang menentukan keberhasilan seorang hafidz dalam menjaga dan memperkuat hafalannya.
Workshop ini menuntun peserta untuk menjadi penghafal Al-Qur’an yang berilmu, berakhlak, dan berkomitmen menjadikan Al-Qur’an sebagai pedoman hidup, sehingga mampu menjaga diri, keluarga, dan masyarakat dengan cahaya Al-Qur’an.'),
(26,'wst','WST Tahfizh','Tahapan Konsep STIFIn Tahfizh','Dalam workshop ini, peserta akan diajak memahami adab, metode, dan persiapan penting dalam proses menghafal Al-Qur’an, sekaligus mempraktikkannya dengan pendekatan STIFIn:
Adab Menghafal Al-Qur’an (7 adab utama) → mempelajari tata krama ruhiyah, akhlak, dan sikap yang harus dijaga seorang penghafal Qur’an.
Jadikan Al-Qur’an sebagai Pedoman Hidup → menanamkan kesadaran bahwa Al-Qur’an bukan sekadar dihafal, tetapi diamalkan dalam keseharian.
Keunggulan Metode Menghafal berbasis STIFIn (4 poin utama) → memahami kelebihan pendekatan STIFIn yang menyesuaikan gaya menghafal dengan mesin kecerdasan (MK) masing-masing.
Persiapan Umum Menghafal Al-Qur’an → mengetahui langkah-langkah awal sebelum memulai hafalan, termasuk kesiapan niat, waktu, dan lingkungan.
Latihan Menghafal 3 Surat Pilihan → praktik awal untuk membiasakan diri dengan hafalan melalui surat-surat pendek.
Pemanasan → melatih fokus, artikulasi, dan kesiapan mental sebelum masuk ke hafalan utama.
Aktivitas Latihan Persiapan Menjadi Hafidz sesuai MK → menyesuaikan pola belajar dan strategi hafalan berdasarkan kecerdasan dominan.
Persiapan Tools yang Dibutuhkan Saat Menghafal Al-Qur’an → mengenali dan menyiapkan sarana yang mendukung proses tahfidz (mushaf, audio, catatan, dsb).
Workshop ini membekali peserta dengan pemahaman adab, metode, serta praktik langsung untuk menjadi penghafal Al-Qur’an yang terarah, aplikatif, dan sesuai fitrah kecerdasan, sehingga lebih mudah menjaga hafalan sekaligus mengamalkannya dalam kehidupan sehari-hari.'),
(27,'wst','WST Tahfizh','Tahapan Metode STIFIn Tahfizh','Dalam workshop ini, peserta akan diajak mendalami metode menghafal Al-Qur’an berbasis STIFIn, memahami konsepnya, serta mempraktikkannya sesuai dengan Mesin Kecerdasan (MK):
Metode Menghafal Sesuai MK (Versi 1 & 2) → mengenali dua pendekatan berbeda dalam menghafal yang disesuaikan dengan karakter masing-masing MK.
Pengertian dari Metode Tahfidz STIFIn → memahami konsep dasar metode ini, yang menyesuaikan cara kerja otak dan gaya belajar dengan fitrah kecerdasan.
Praktik Menghafal 10x Pertama → membiasakan diri dengan pola pengulangan hafalan tahap awal untuk memperkuat ingatan.
Praktik Menghafal 10x Kedua → melanjutkan pengulangan hafalan untuk memperdalam keterikatan dengan ayat yang dihafal.
Praktik Menghafal 10x Ketiga Sesuai MK → mengoptimalkan hafalan melalui strategi yang berbeda sesuai dengan tipe kecerdasan dominan peserta.
Workshop ini membimbing peserta untuk memahami dan mempraktikkan tahapan menghafal Al-Qur’an secara bertahap, sistematis, dan sesuai gaya kecerdasan, sehingga proses hafalan lebih cepat, kuat, dan mudah dijaga dalam jangka panjang.'),
(28,'wst','WST Tahfizh','Tahap akhir (tahap ke 3) penerapan STIFIn Tahfizh','Dalam workshop ini, peserta akan mempelajari lanjutan praktik menghafal Al-Qur’an dengan pendekatan bertahap:
Tahap 10x Keempat → memperkuat hafalan melalui pengulangan intensif pada tahap lanjutan, sehingga hafalan lebih melekat di memori jangka panjang.
Praktik Menghafal → mempraktikkan hafalan secara langsung dengan teknik khusus berbasis STIFIn, disesuaikan dengan karakter Mesin Kecerdasan (MK) masing-masing peserta.
Workshop ini membimbing peserta untuk melatih konsistensi, memperkokoh hafalan, serta menumbuhkan kebiasaan mengulang yang terstruktur, sehingga setiap ayat yang dihafal benar-benar terjaga dan siap dibawa ke tahap berikutnya.')
), missing AS (
 SELECT p.id, s.*, coalesce((SELECT max(position) FROM learning_lessons WHERE product_id=p.id),0) AS base
 FROM sessions s JOIN learning_products p ON p.source_product_key=s.key
 WHERE NOT EXISTS (SELECT FROM learning_lessons l WHERE l.product_id=p.id
 AND l.module=s.module AND (l.title=s.title OR l.body=s.body))
)
INSERT INTO learning_lessons(product_id,module,title,kind,body,position,state,required,preview)
SELECT id,module,title,'text',body,base+row_number() OVER(PARTITION BY id ORDER BY seq),'draft',true,false
FROM missing ORDER BY seq;
COMMIT;
