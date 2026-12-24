import { generatedSchema, type Generated } from "./ai-shared";
import type { WorldId } from "./quests";
import type { ToolSlug } from "./schema";

/** Soal: pilihan pertama selalu jawaban benar; urutan tampil diputar oleh `optionOrder`. */
export type Question = { q: string; options: [string, string, string]; why: string };
export type Lesson = {
  id: string;
  world: WorldId;
  emoji: string;
  title: string;
  hook: string;
  cards: [title: string, body: string][];
  quiz: Question[];
  tool: ToolSlug;
};

const L = (id: string, world: WorldId, emoji: string, title: string, hook: string, tool: ToolSlug, cards: Lesson["cards"], quiz: [string, string, string, string, string][]): Lesson => ({
  id, world, emoji, title, hook, tool, cards,
  quiz: quiz.map(([q, a, b, c, why]) => ({ q, options: [a, b, c], why })),
});

export const LESSONS: Lesson[] = [
  // ---- Hutan Pikiran ----
  L("brain-loop", "brain", "🔁", "Kenapa jempol susah berhenti?", "Pahami lingkaran pemicu, aksi, dan hadiah.", "trigger-journal", [
    ["Tiga bagian kebiasaan", "Banyak kebiasaan bisa dibaca sebagai tiga bagian: pemicu (bosan, notifikasi), aksi (buka aplikasi), dan hadiah (hiburan, rasa terhubung)."],
    ["Hadiah yang tak pasti", "Kadang isi feed seru, kadang tidak. Hadiah yang tidak bisa ditebak membuat kita cenderung mengecek lagi dan lagi."],
    ["Tanpa ujung", "Gulir tanpa batas dan putar otomatis menghapus tanda berhenti alami, seperti akhir halaman atau akhir episode."],
    ["Mulai dari pemicu", "Saat tangan bergerak ke ponsel, tanya: barusan aku merasa apa? Jawabannya memberi ruang untuk memilih."],
  ], [
    ["Apa contoh pemicu?", "Rasa bosan saat menunggu", "Menonton video lucu", "Merasa terhibur", "Pemicu datang sebelum aksi. Menonton adalah aksi, rasa terhibur adalah hadiah."],
    ["Fitur mana yang menghapus tanda berhenti?", "Gulir tanpa batas", "Tombol keluar", "Mode gelap", "Tanpa akhir halaman, tidak ada momen alami untuk bertanya mau lanjut atau tidak."],
    ["Langkah pertama yang masuk akal?", "Mengenali pemicunya", "Menyalahkan diri", "Menghapus semua akun", "Mengenali lebih mudah dijalani dan memberi informasi untuk langkah berikutnya."],
  ]),
  L("brain-friction", "brain", "🧱", "Bikin yang otomatis jadi agak repot", "Ubah lingkungan, jangan cuma andalkan niat.", "boundaries", [
    ["Niat cepat lelah", "Menahan diri terus-menerus itu berat. Mengatur lingkungan bekerja bahkan saat kamu capek."],
    ["Tambah gesekan", "Keluarkan aplikasi dari layar utama, matikan notifikasi yang tidak penting, atau logout setelah dipakai."],
    ["Permudah penggantinya", "Taruh buku, alat gambar, atau botol minum di tempat ponselmu biasanya berada."],
    ["Satu batas dulu", "Pilih satu batas kecil dan coba beberapa hari. Kalau tidak cocok, ganti. Itu bagian dari percobaan."],
  ], [
    ["Mana contoh menambah gesekan?", "Logout setelah dipakai", "Menambah widget aplikasi", "Menyalakan semua notifikasi", "Satu langkah ekstra memberi jeda sebelum kebiasaan berjalan otomatis."],
    ["Kenapa mengatur lingkungan membantu?", "Tidak bergantung penuh pada tekad", "Membuat internet lambat", "Menghapus rasa bosan", "Lingkungan tetap bekerja saat tekad sedang rendah."],
    ["Berapa batas untuk memulai?", "Satu yang kecil", "Sebanyak mungkin", "Nol layar seharian", "Kecil lebih mungkin dijalani dan mudah dievaluasi."],
  ]),
  L("brain-urge", "brain", "🌊", "Menunggangi gelombang dorongan", "Dorongan naik, memuncak, lalu bisa turun.", "urge-pause", [
    ["Dorongan bukan perintah", "Ingin membuka ponsel adalah sensasi. Kamu boleh merasakannya tanpa langsung menurutinya."],
    ["Amati seperti ombak", "Perhatikan di mana terasa: jari gatal, dada gelisah, pikiran berulang. Biasanya intensitasnya berubah-ubah."],
    ["Jeda pendek", "Tarik napas, hitung sampai sepuluh, atau berdiri sebentar. Jeda kecil membuka kesempatan memilih."],
    ["Boleh tetap membuka", "Tujuannya sadar, bukan melarang. Kalau setelah jeda masih mau, bukalah dengan tujuan yang jelas."],
  ], [
    ["Dorongan sebaiknya dipandang sebagai?", "Sensasi yang bisa diamati", "Perintah yang harus diikuti", "Tanda kamu gagal", "Mengamati memberi jarak antara rasa ingin dan tindakan."],
    ["Apa tujuan jeda?", "Memberi ruang untuk memilih", "Menghukum diri", "Menghilangkan ponsel selamanya", "Membuka setelah jeda dengan sadar juga hasil yang baik."],
    ["Contoh jeda kecil?", "Menarik napas dan menghitung", "Membuka dua aplikasi", "Menaikkan kecerahan", "Tindakan singkat sudah cukup memutus jalur otomatis."],
  ]),
  L("brain-compare", "brain", "🪞", "Jebakan membandingkan diri", "Feed adalah cuplikan, bukan keseluruhan hidup.", "weekly-reflection", [
    ["Cuplikan terbaik", "Yang diunggah orang sering sudah dipilih, diedit, dan diberi sudut terbaik."],
    ["Cek rasamu", "Setelah menggulir, kamu merasa lebih bersemangat, biasa saja, atau mengecil? Itu data yang berguna."],
    ["Kurasi feed", "Bisukan akun yang sering membuatmu merasa kurang. Ikuti yang membuatmu belajar atau tertawa."],
    ["Bandingkan dengan dirimu", "Lihat kemajuanmu dari bulan lalu. Itu pembanding yang lebih adil."],
  ], [
    ["Unggahan orang lain biasanya?", "Cuplikan yang dipilih", "Catatan hidup lengkap", "Selalu palsu", "Tidak harus palsu, tetapi jelas tidak lengkap."],
    ["Akun membuatmu sering merasa kurang. Apa opsi sehat?", "Membisukannya", "Mengecek lebih sering", "Meniru semuanya", "Kamu berhak mengatur apa yang masuk ke perhatianmu."],
    ["Pembanding yang lebih adil?", "Dirimu yang dulu", "Orang paling populer", "Rata-rata unggahan", "Titik mulai dan keadaan tiap orang berbeda."],
  ]),
  // ---- Kerajaan Fokus ----
  L("focus-switch", "focus", "🔀", "Multitasking itu mahal", "Berpindah tugas punya biaya tersembunyi.", "distraction-journal", [
    ["Berpindah, bukan bersamaan", "Untuk tugas yang butuh berpikir, otak umumnya bergantian dengan cepat, bukan mengerjakan keduanya sekaligus."],
    ["Biaya pindah", "Setiap pindah, perlu waktu untuk mengingat lagi tadi sampai mana. Kesalahan juga lebih mudah muncul."],
    ["Parkir gangguan", "Muncul ide atau urusan lain? Tulis di kertas, lalu kembali. Tidak perlu dikerjakan sekarang."],
    ["Satu jendela", "Tutup tab yang tidak dipakai dan taruh ponsel di luar jangkauan selama satu sesi."],
  ], [
    ["Yang biasanya terjadi saat multitasking tugas berat?", "Perhatian bergantian", "Dua tugas berjalan penuh", "Kerja jadi dua kali cepat", "Pergantian itu memakan waktu dan ketelitian."],
    ["Teringat balas pesan saat belajar. Pilihan terbaik?", "Catat lalu lanjut", "Balas semua sekarang", "Berhenti belajar", "Catatan membuat urusan itu aman tanpa memutus sesi."],
    ["Di mana ponsel saat sesi fokus?", "Di luar jangkauan", "Di atas buku", "Di tangan", "Jarak menambah gesekan untuk mengecek."],
  ]),
  L("focus-start", "focus", "🚀", "Mengalahkan susah mulai", "Kecilkan langkah pertama sampai terasa mudah.", "task-breakdown", [
    ["Menunda sering soal rasa", "Tugas yang terasa membingungkan atau menakutkan mudah dihindari. Itu bukan otomatis berarti malas."],
    ["Langkah dua menit", "Ubah 'kerjakan makalah' menjadi 'buka dokumen dan tulis tiga poin'."],
    ["Jelas dan terlihat", "Langkah yang baik bisa kamu bayangkan sedang dilakukan: buka, tulis, hitung, baca halaman 12."],
    ["Izin untuk jelek", "Draf pertama tidak harus bagus. Lebih mudah memperbaiki yang ada daripada halaman kosong."],
  ], [
    ["Langkah pertama terbaik?", "Buka dokumen, tulis tiga poin", "Selesaikan skripsi", "Jadi lebih rajin", "Spesifik, kecil, dan bisa langsung dilakukan."],
    ["Menunda sering terkait?", "Perasaan terhadap tugas", "Tanggal lahir", "Warna buku", "Mengecilkan tugas menurunkan rasa berat itu."],
    ["Draf pertama sebaiknya?", "Boleh belum bagus", "Harus sempurna", "Dilewati saja", "Yang sudah ada bisa direvisi."],
  ]),
  L("focus-ifthen", "focus", "🧭", "Rencana Jika-Maka", "Putuskan sekarang, supaya nanti tinggal jalan.", "intention", [
    ["Bentuknya sederhana", "Jika situasi X terjadi, maka aku melakukan Y. Contoh: jika selesai makan malam, maka aku buka catatan 15 menit."],
    ["Pemicu yang pasti", "Pakai waktu, tempat, atau kejadian yang memang rutin, bukan 'kalau sempat'."],
    ["Siapkan rintangan", "Jika aku ingin mengecek ponsel, maka aku tulis dulu di kertas apa yang mau dicek."],
    ["Riset mendukung", "Kajian tentang niat implementasi menunjukkan rencana seperti ini sering membantu menindaklanjuti tujuan."],
  ], [
    ["Mana rencana Jika-Maka yang baik?", "Jika jam 19.00, maka baca 2 halaman", "Aku mau lebih fokus", "Kalau sempat, belajar", "Ada pemicu jelas dan tindakan jelas."],
    ["Pemicu yang baik itu?", "Rutin dan mudah dikenali", "Tidak menentu", "Menunggu mood", "Pemicu pasti membuat rencana lebih sering terpanggil."],
    ["Rencana untuk rintangan berguna karena?", "Responsnya sudah dipilih", "Rintangan jadi hilang", "Tidak perlu mulai", "Kamu tidak perlu berpikir dari nol saat godaan datang."],
  ]),
  L("focus-break", "focus", "⏳", "Sesi dan istirahat", "Fokus lentur lebih awet daripada memaksa.", "focus-timer", [
    ["Pilih durasi nyata", "25 menit bukan aturan wajib. Mulai dari 10 menit kalau itu yang realistis."],
    ["Tujuan satu kalimat", "Sebelum mulai, tulis hasil sesi ini: misalnya 'mengerjakan soal 1 sampai 3'."],
    ["Istirahat sungguhan", "Berdiri, minum, lihat jauh. Membuka feed sering membuat istirahat memanjang."],
    ["Tandai titik lanjut", "Sebelum berhenti, tulis langkah berikutnya supaya mudah masuk lagi."],
  ], [
    ["Durasi fokus yang tepat?", "Yang realistis untukmu", "Harus 3 jam", "Harus persis 25 menit", "Sesuaikan dan naikkan pelan-pelan kalau cocok."],
    ["Istirahat yang menyegarkan?", "Berdiri dan minum", "Menggulir tanpa batas", "Mengerjakan tugas lain", "Istirahat tanpa arus informasi baru lebih mudah diakhiri."],
    ["Sebelum berhenti, lakukan?", "Tulis langkah berikutnya", "Hapus catatan", "Tutup tanpa melihat", "Titik lanjut yang jelas mengurangi susah mulai lagi."],
  ]),
  // ---- Negeri Istirahat ----
  L("dream-rhythm", "dream", "🌅", "Jam dalam tubuh", "Ritme yang teratur membantu kantuk datang.", "sleep-diary", [
    ["Ritme sirkadian", "Tubuh punya pola sekitar 24 jam yang ikut mengatur kapan kita segar dan mengantuk."],
    ["Cahaya pagi", "Cahaya terang di pagi hari adalah sinyal kuat untuk menyetel ritme itu."],
    ["Jam bangun konsisten", "Menjaga jam bangun yang mirip setiap hari, termasuk akhir pekan, membantu ritme stabil."],
    ["Kebutuhan tidur", "Remaja umumnya disarankan tidur 8 sampai 10 jam, orang dewasa setidaknya 7 jam."],
  ], [
    ["Sinyal kuat penyetel ritme?", "Cahaya pagi", "Warna bantal", "Camilan malam", "Cahaya memberi tahu tubuh bahwa hari dimulai."],
    ["Yang membantu ritme stabil?", "Jam bangun konsisten", "Bangun acak", "Begadang lalu balas", "Konsistensi membuat tubuh bisa memperkirakan."],
    ["Anjuran tidur orang dewasa?", "Setidaknya 7 jam", "4 jam", "Tidak penting", "Kebutuhan tiap orang bervariasi, tetapi 7 jam adalah batas anjuran umum."],
  ]),
  L("dream-caffeine", "dream", "☕", "Kafein yang tinggal lama", "Kopi sore bisa masih bekerja saat malam.", "caffeine-log", [
    ["Cara kerja singkat", "Kafein menghambat sinyal adenosin, zat yang berperan dalam rasa kantuk."],
    ["Turunnya pelan", "Separuh kafein bisa masih ada sekitar lima jam kemudian, dan angkanya beda-beda tiap orang."],
    ["Sumber tersembunyi", "Selain kopi: teh, minuman energi, soda cola, dan cokelat juga bisa mengandung kafein."],
    ["Coba batas jam", "Pilih jam terakhir kafein, misalnya setelah makan siang, lalu amati tidurmu seminggu."],
  ], [
    ["Kafein memengaruhi sinyal?", "Adenosin", "Vitamin D", "Kalsium", "Adenosin berperan dalam menumpuknya rasa kantuk."],
    ["Mana yang bisa mengandung kafein?", "Teh", "Air putih", "Nasi", "Teh mengandung kafein walau sering lebih sedikit daripada kopi."],
    ["Cara mengenali batasmu?", "Catat dan amati", "Tebak sekali", "Minum lebih banyak", "Sensitivitas berbeda, catatan memberi gambaran pribadimu."],
  ]),
  L("dream-winddown", "dream", "🛏️", "Landasan sebelum tidur", "Beri otak aba-aba bahwa hari selesai.", "sleep-routine", [
    ["Rutinitas pendek", "Pilih dua atau tiga hal tenang dengan urutan sama: cuci muka, redupkan lampu, baca."],
    ["Layar dan isi layar", "Cahaya layar berpengaruh, dan konten yang seru atau memicu cemas juga membuat susah berhenti."],
    ["Kamar mendukung", "Gelap, tenang, dan sejuk sejauh yang memungkinkan."],
    ["Kalau tak kunjung tidur", "Lama terjaga? Bangun sebentar, lakukan hal tenang di cahaya redup, kembali saat mengantuk. Kalau sering terjadi, bicarakan dengan tenaga kesehatan."],
  ], [
    ["Ciri rutinitas yang membantu?", "Tenang dan berurutan", "Penuh kejutan", "Olahraga berat di kasur", "Urutan yang sama menjadi tanda peralihan."],
    ["Selain cahaya, apa dari layar yang mengganggu?", "Konten yang memicu", "Ukuran casing", "Merek ponsel", "Konten yang merangsang membuat pikiran tetap aktif."],
    ["Susah tidur berlangsung lama, sebaiknya?", "Bicara dengan tenaga kesehatan", "Diam saja", "Menambah kopi", "Kesulitan tidur yang menetap layak diperiksa."],
  ]),
  L("dream-mind", "dream", "📝", "Kepala penuh saat malam", "Pindahkan pikiran ke kertas.", "mind-unload", [
    ["Pikiran minta diingat", "Urusan yang belum selesai sering muncul lagi saat suasana sepi."],
    ["Tulis besok", "Buat daftar singkat hal yang perlu dilakukan dan langkah pertamanya."],
    ["Bukan menyelesaikan", "Malam bukan waktu memecahkan semuanya. Cukup diparkir."],
    ["Napas pelan", "Embusan yang lebih panjang dari tarikan bisa membantu tubuh terasa lebih tenang."],
  ], [
    ["Tujuan menulis sebelum tidur?", "Memarkir pikiran", "Menyelesaikan semua", "Menambah tugas", "Tertulis berarti tidak perlu dijaga terus di kepala."],
    ["Pola napas menenangkan?", "Embusan lebih panjang", "Tahan selama mungkin", "Secepat mungkin", "Pelan dan nyaman, jangan dipaksakan."],
    ["Kapan urusan muncul lagi?", "Saat suasana sepi", "Hanya saat olahraga", "Tidak pernah", "Tanpa distraksi, hal tertunda lebih terasa."],
  ]),
  // ---- Akademi Pengetahuan ----
  L("academy-recall", "academy", "🧠", "Tes diri mengalahkan baca ulang", "Mengingat aktif memperkuat ingatan.", "flashcard-create", [
    ["Terasa hafal", "Membaca ulang membuat materi terasa akrab, padahal belum tentu bisa diingat tanpa melihat."],
    ["Tutup lalu sebutkan", "Tutup buku, tulis atau ucapkan apa yang kamu ingat, lalu cocokkan."],
    ["Salah itu berguna", "Bagian yang gagal diingat menunjukkan persis apa yang perlu dipelajari."],
    ["Bukti riset", "Latihan mengingat termasuk teknik yang dinilai sangat berguna dalam kajian Dunlosky dkk. (2013)."],
  ], [
    ["Teknik yang lebih kuat?", "Mengingat tanpa melihat", "Menstabilo semuanya", "Baca ulang sepuluh kali", "Usaha mengambil ingatan itu sendiri adalah latihan."],
    ["Gagal mengingat berarti?", "Tahu bagian yang perlu diulang", "Kamu tidak berbakat", "Harus berhenti", "Itu umpan balik, bukan vonis."],
    ["Rasa akrab terhadap materi?", "Belum tentu hafal", "Pasti hafal", "Tanda nilai A", "Mengenali lebih mudah daripada mengingat."],
  ]),
  L("academy-space", "academy", "📅", "Sebar, jangan dikebut", "Pengulangan berjarak bikin awet.", "study-planner", [
    ["Lupa itu wajar", "Ingatan memudar kalau tidak dipakai. Mengulang sebelum hilang total memperkuatnya."],
    ["Beri jarak", "Contoh: hari ini, besok, tiga hari lagi, lalu seminggu lagi."],
    ["Total waktu mirip", "Empat sesi 20 menit biasanya lebih awet diingat daripada satu sesi 80 menit."],
    ["Tidur ikut bantu", "Tidur berperan dalam memantapkan ingatan, jadi begadang punya harga."],
  ], [
    ["Jadwal mana yang berjarak?", "Hari 1, 2, 5, 12", "Semua malam sebelum ujian", "Sekali sebulan", "Jarak melebar seiring ingatan menguat."],
    ["Yang membantu memantapkan ingatan?", "Tidur cukup", "Begadang", "Multitasking", "Tidur bagian dari proses belajar."],
    ["Sistem kebut semalam cenderung?", "Cepat lupa setelahnya", "Paling awet", "Tanpa efek", "Bisa lolos besok, lemah untuk jangka panjang."],
  ]),
  L("academy-teach", "academy", "🗣️", "Jelaskan seperti ke teman", "Lubang pemahaman langsung kelihatan.", "teach-mascot", [
    ["Bahasa sederhana", "Jelaskan konsep tanpa istilah sulit, seolah ke adik kelas."],
    ["Cari yang tersendat", "Saat kalimatmu macet, di situ pemahaman masih bolong."],
    ["Beri contoh sendiri", "Buat contoh dari keseharianmu. Kalau bisa, berarti kamu tak sekadar menghafal."],
    ["Tanya mengapa", "Kenapa ini benar? Apa hubungannya dengan yang sudah kamu tahu?"],
  ], [
    ["Tanda ada lubang pemahaman?", "Penjelasan tersendat", "Catatan rapi", "Buku tebal", "Macet menunjukkan bagian yang perlu dibuka lagi."],
    ["Penjelasan yang baik?", "Sederhana dengan contoh", "Penuh istilah", "Hafalan persis", "Menyederhanakan butuh pemahaman."],
    ["Pertanyaan yang memperdalam?", "Kenapa ini benar?", "Halaman berapa?", "Berapa lama lagi?", "Mencari alasan menghubungkan pengetahuan."],
  ]),
  L("academy-mix", "academy", "🎲", "Campur soal", "Latihan campuran mengasah memilih cara.", "flashcard-review", [
    ["Blok itu nyaman", "Sepuluh soal sejenis berturut-turut terasa lancar karena caranya sudah ketahuan."],
    ["Campuran itu menantang", "Kalau jenisnya diacak, kamu harus mengenali dulu cara mana yang dipakai."],
    ["Lebih sulit, sering lebih berguna", "Terutama untuk matematika dan soal penerapan yang mirip-mirip."],
    ["Mulai setelah paham dasar", "Pahami tiap jenis dulu, baru campur."],
  ], [
    ["Keuntungan latihan campuran?", "Berlatih memilih strategi", "Terasa selalu mudah", "Tak perlu paham dasar", "Ujian jarang memberi tahu cara mana yang dipakai."],
    ["Kapan mulai mencampur?", "Setelah paham dasarnya", "Sebelum pernah belajar", "Tidak pernah", "Fondasi dulu, variasi kemudian."],
    ["Latihan yang terasa sulit?", "Bisa tetap bermanfaat", "Pasti sia-sia", "Harus dihindari", "Usaha yang pas sering bagian dari belajar."],
  ]),
  // ---- Pulau Kompas Hidup ----
  L("compass-values", "compass", "💎", "Nilai bukan target", "Nilai adalah arah, target adalah halte.", "values-explorer", [
    ["Bedanya", "'Lulus ujian' bisa dicentang. 'Terus belajar' adalah arah yang tidak pernah habis."],
    ["Pilihanmu sendiri", "Bedakan yang benar-benar penting bagimu dari yang cuma ingin dilihat orang."],
    ["Lihat tindakan", "Nilai terlihat dari hal kecil yang kamu beri waktu."],
    ["Boleh berubah", "Meninjau ulang nilai itu wajar saat hidupmu berubah."],
  ], [
    ["Mana yang merupakan nilai?", "Peduli pada teman", "Dapat nilai 90 Jumat ini", "Beli laptop", "Peduli adalah arah yang terus dijalani."],
    ["Cara melihat nilaimu?", "Perhatikan apa yang kamu beri waktu", "Hitung pengikut", "Tanya zodiak", "Tindakan memberi petunjuk nyata."],
    ["Nilai berubah seiring waktu?", "Wajar", "Tanda gagal", "Dilarang", "Kamu bertumbuh, prioritas bisa bergeser."],
  ]),
  L("compass-think", "compass", "🌀", "Pikiran yang berputar", "Bedakan memecahkan masalah dan mengunyah cemas.", "overthinking-decoder", [
    ["Dua jenis berpikir", "Memecahkan masalah bergerak ke langkah. Memutar cemas kembali ke pertanyaan yang sama."],
    ["Bisa kukendalikan?", "Pisahkan bagian yang bisa kamu pengaruhi dan yang tidak."],
    ["Satu langkah", "Untuk yang bisa: pilih tindakan kecil. Untuk yang tidak: akui, lalu alihkan perhatian dengan lembut."],
    ["Jangan sendirian", "Kalau cemas sering mengganggu hari atau tidurmu, ceritakan ke orang tepercaya atau profesional."],
  ], [
    ["Ciri memutar cemas?", "Pertanyaan sama berulang", "Muncul langkah baru", "Masalah selesai", "Berputar tanpa bergerak adalah tandanya."],
    ["Pertanyaan yang membantu?", "Bagian mana bisa kupengaruhi?", "Kenapa aku begini terus?", "Bagaimana kalau semua gagal?", "Fokus ke kendali membuka langkah."],
    ["Cemas sering mengganggu harimu?", "Cari dukungan", "Sembunyikan", "Tunggu selamanya", "Bantuan adalah langkah yang masuk akal."],
  ]),
  L("compass-decide", "compass", "⚖️", "Memutuskan tanpa beku", "Tak perlu yakin penuh untuk mencoba.", "decision-room", [
    ["Tulis pilihannya", "Di kepala semuanya campur. Di kertas bisa dibandingkan."],
    ["Pilih kriteria dulu", "Tentukan dua atau tiga hal yang penting, baru nilai pilihannya."],
    ["Bisa dibalik?", "Keputusan yang mudah dibatalkan boleh diputuskan cepat. Yang sulit dibalik layak digali lebih dalam."],
    ["Uji kecil", "Ragu soal jurusan atau hobi? Coba versi mini: kelas gratis, ngobrol dengan yang menjalani."],
  ], [
    ["Sebelum menilai pilihan?", "Tentukan kriteria", "Lempar koin", "Tanya semua orang", "Kriteria mencegah penilaian berubah-ubah."],
    ["Keputusan mudah dibalik sebaiknya?", "Diputuskan lebih cepat", "Dipikirkan setahun", "Dihindari", "Biaya salahnya kecil, pengalamannya berharga."],
    ["Contoh uji kecil?", "Ikut satu kelas gratis", "Langsung daftar 4 tahun", "Menunggu yakin 100%", "Pengalaman kecil memberi informasi nyata."],
  ]),
  L("compass-wins", "compass", "🏅", "Catat kemenangan kecil", "Kemajuan yang terlihat memberi tenaga.", "small-wins", [
    ["Mudah terlewat", "Kita cepat mengingat yang gagal dan lupa yang sudah jalan."],
    ["Kecil itu sah", "Membalas satu email yang ditunda juga kemenangan."],
    ["Sebut usahamu", "Tulis apa yang kamu lakukan, bukan hanya hasilnya."],
    ["Baca lagi saat lesu", "Catatan lama jadi bukti bahwa kamu pernah bergerak."],
  ], [
    ["Mana yang layak dicatat?", "Membalas email yang tertunda", "Hanya juara lomba", "Tidak ada", "Langkah kecil tetap kemajuan."],
    ["Selain hasil, catat?", "Usahamu", "Kekurangan orang lain", "Harga barang", "Usaha adalah bagian yang bisa kamu kendalikan."],
    ["Kegunaan catatan lama?", "Bukti kamu pernah bergerak", "Bahan menyalahkan diri", "Tak ada", "Berguna saat ingatan hanya menyorot kegagalan."],
  ]),
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsOfWorld = (w: WorldId) => LESSONS.filter((l) => l.world === w);

/** Urutan tampil pilihan (stabil): posisi jawaban benar tidak selalu sama. */
export function optionOrder(question: string): number[] {
  const shift = [...question].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  return [0, 1, 2].map((i) => (i + shift) % 3);
}

// ---- Materi buatan AI ----

export const AI_LESSON_KEY = "bloom:ai-lessons:v1";
export type AiLesson = Generated & { id: string };

export function parseAiLessons(raw: string | unknown): AiLesson[] {
  try {
    const value: unknown = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(value)) return [];
    return value.slice(0, 30).flatMap((item) => {
      const id = (item as { id?: unknown } | null)?.id;
      const lesson = generatedSchema.safeParse(item);
      return lesson.success && typeof id === "string" && id.startsWith("ai-") ? [{ id, ...lesson.data }] : [];
    });
  } catch {
    return [];
  }
}

export const toLesson = (a: AiLesson): Lesson => ({
  id: a.id,
  world: "academy",
  emoji: a.emoji,
  title: a.title,
  hook: a.hook,
  tool: "teach-mascot",
  cards: a.cards.map((c) => [c.title, c.body]),
  quiz: a.quiz.map((q) => ({ q: q.q, options: [q.correct, q.wrong[0], q.wrong[1]], why: q.why })),
});

// ---- Progres ----

export const LESSON_KEY = "bloom:lessons:v1";
export const REVIEW_DAYS = 3;
export type LessonProgress = Record<string, { at: string; score: number }>;

export function parseProgress(raw: string | unknown): LessonProgress {
  try {
    const value: unknown = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).filter(([id, v]) => {
        const p = v as { at?: unknown; score?: unknown } | null;
        return (!!lessonById(id) || id.startsWith("ai-")) && typeof p?.at === "string" && Number.isFinite(Date.parse(p.at)) && typeof p.score === "number" && p.score >= 0 && p.score <= 3;
      }),
    ) as LessonProgress;
  } catch {
    return {};
  }
}

export const isDue = (at: string, now: Date) => now.getTime() - Date.parse(at) >= REVIEW_DAYS * 86_400_000;

/** Ulangan yang jatuh tempo didahulukan, lalu pelajaran yang belum pernah. */
export function nextLesson(progress: LessonProgress, now: Date): Lesson | null {
  return LESSONS.find((l) => progress[l.id] && isDue(progress[l.id].at, now)) ?? LESSONS.find((l) => !progress[l.id]) ?? null;
}
