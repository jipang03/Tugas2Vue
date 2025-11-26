var app = new Vue({
    el: '#app',
    data: {
        pengirimanList: [
            { kode: "JNE-REG", nama: "JNE Regular (3-5 hari)" },
            { kode: "JNE-EXP", nama: "JNE Express (1-2 hari)" }
        ],
        paket: [
            { 
                kode: "PAKET-UT-001", 
                nama: "PAKET IPS Dasar", 
                isi: ["EKMA4116 - Pengantar Manajemen", "EKMA4115 - Pengantar Akuntansi"], 
                harga: 120000 
            },
            { 
                kode: "PAKET-UT-002", 
                nama: "PAKET IPA Dasar", 
                isi: ["BIOL4201 - Biologi Umum", "FISIP4001 - Dasar-Dasar Sosiologi"], 
                harga: 140000 
            },
            { 
                kode: "PAKET-UT-003", 
                nama: "PAKET Matematika", 
                isi: ["MATH4101 - Kalkulus Dasar", "MATH4102 - Aljabar Linear"], 
                harga: 135000 
            }
        ],
        tracking: {
            "DO2025-0001": {
                nim: "123456789",
                nama: "Rina Wulandari",
                status: "Dalam Perjalanan",
                ekspedisi: "JNE Regular",
                tanggalKirim: "2025-08-25",
                paket: "PAKET-UT-001",
                total: 120000,
                perjalanan: [
                    { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
                    { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
                    { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
                ]
            },
            "DO2025-0002": {
                nim: "987654321",
                nama: "Budi Santoso",
                status: "Terkirim",
                ekspedisi: "JNE Express",
                tanggalKirim: "2025-08-20",
                paket: "PAKET-UT-002",
                total: 140000,
                perjalanan: [
                    { waktu: "2025-08-20 09:00:00", keterangan: "Penerimaan di Loket: JAKARTA" },
                    { waktu: "2025-08-20 15:30:00", keterangan: "Tiba di Hub: SURABAYA" },
                    { waktu: "2025-08-21 10:15:00", keterangan: "Paket diterima oleh penerima" }
                ]
            }
        },
        // Form data
        formDO: {
            nomorDO: '',
            nim: '',
            nama: '',
            ekspedisi: '',
            paketKode: '',
            tanggalKirim: ''
        },
        // Validation errors
        errors: {}
    },
    computed: {
        // Generate nomor DO otomatis
        nextNomorDO() {
            const year = new Date().getFullYear();
            const existingDOs = Object.keys(this.tracking);
            
            if (existingDOs.length === 0) {
                return `DO${year}-0001`;
            }
            
            // Ambil nomor terakhir
            const lastDO = existingDOs[existingDOs.length - 1];
            const lastNumber = parseInt(lastDO.split('-')[1]);
            const nextNumber = (lastNumber + 1).toString().padStart(4, '0');
            
            return `DO${year}-${nextNumber}`;
        },

        // Get selected paket details
        selectedPaket() {
            if (!this.formDO.paketKode) return null;
            return this.paket.find(p => p.kode === this.formDO.paketKode);
        }
    },
    watch: {
        // Watcher 1: Update nomor DO otomatis ketika tracking berubah
        tracking: {
            handler(newVal) {
                this.formDO.nomorDO = this.nextNomorDO;
            },
            deep: true
        },

        // Watcher 2: Reset errors ketika user mengubah input
        'formDO.nim'(newVal) {
            if (this.errors.nim && newVal) {
                delete this.errors.nim;
            }
        },
        'formDO.nama'(newVal) {
            if (this.errors.nama && newVal) {
                delete this.errors.nama;
            }
        },
        'formDO.ekspedisi'(newVal) {
            if (this.errors.ekspedisi && newVal) {
                delete this.errors.ekspedisi;
            }
        },
        'formDO.paketKode'(newVal) {
            if (this.errors.paketKode && newVal) {
                delete this.errors.paketKode;
            }
        },
        'formDO.tanggalKirim'(newVal) {
            if (this.errors.tanggalKirim && newVal) {
                delete this.errors.tanggalKirim;
            }
        }
    },
    methods: {
        // Format rupiah
        formatRupiah(angka) {
            return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        },

        // Format tanggal
        formatTanggal(tanggal) {
            const date = new Date(tanggal);
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return date.toLocaleDateString('id-ID', options);
        },

        // Validate form
        validateForm() {
            this.errors = {};
            let isValid = true;

            // Validasi NIM
            if (!this.formDO.nim) {
                this.errors.nim = 'NIM harus diisi';
                isValid = false;
            } else if (!/^\d{9}$/.test(this.formDO.nim)) {
                this.errors.nim = 'NIM harus 9 digit angka';
                isValid = false;
            }

            // Validasi Nama
            if (!this.formDO.nama) {
                this.errors.nama = 'Nama harus diisi';
                isValid = false;
            } else if (this.formDO.nama.length < 3) {
                this.errors.nama = 'Nama minimal 3 karakter';
                isValid = false;
            }

            // Validasi Ekspedisi
            if (!this.formDO.ekspedisi) {
                this.errors.ekspedisi = 'Ekspedisi harus dipilih';
                isValid = false;
            }

            // Validasi Paket
            if (!this.formDO.paketKode) {
                this.errors.paketKode = 'Paket bahan ajar harus dipilih';
                isValid = false;
            }

            // Validasi Tanggal Kirim
            if (!this.formDO.tanggalKirim) {
                this.errors.tanggalKirim = 'Tanggal kirim harus diisi';
                isValid = false;
            } else {
                const selectedDate = new Date(this.formDO.tanggalKirim);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                if (selectedDate < today) {
                    this.errors.tanggalKirim = 'Tanggal kirim tidak boleh kurang dari hari ini';
                    isValid = false;
                }
            }

            return isValid;
        },

        // Submit DO
        submitDO() {
            // Validate
            if (!this.validateForm()) {
                Swal.fire({
                    icon: 'error',
                    title: 'Validasi Gagal',
                    text: 'Mohon lengkapi semua field yang diperlukan dengan benar',
                    confirmButtonColor: '#dc3545'
                });
                return;
            }

            // Get ekspedisi name
            const ekspedisiObj = this.pengirimanList.find(e => e.kode === this.formDO.ekspedisi);
            const ekspedisiNama = ekspedisiObj ? ekspedisiObj.nama : this.formDO.ekspedisi;

            // Get paket info
            const paketObj = this.paket.find(p => p.kode === this.formDO.paketKode);

            // Create new DO
            const newDO = {
                nim: this.formDO.nim,
                nama: this.formDO.nama,
                status: "Diproses",
                ekspedisi: ekspedisiNama,
                tanggalKirim: this.formDO.tanggalKirim,
                paket: this.formDO.paketKode,
                total: paketObj.harga,
                perjalanan: [
                    {
                        waktu: new Date().toISOString().slice(0, 19).replace('T', ' '),
                        keterangan: `Pesanan dibuat - Menunggu konfirmasi`
                    }
                ]
            };

            // Add to tracking
            const nomorDO = this.nextNomorDO;
            
            // Use Vue.set to ensure reactivity
            this.$set(this.tracking, nomorDO, newDO);

            // Show success message
            Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                html: `
                    <div style="text-align: left; padding: 10px;">
                        <p style="margin-bottom: 15px;">Delivery Order berhasil dibuat dengan detail:</p>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr style="border-bottom: 1px solid #e0e0e0;">
                                <td style="padding: 8px; font-weight: 600;">Nomor DO</td>
                                <td style="padding: 8px;">${nomorDO}</td>
                            </tr>
                            <tr style="border-bottom: 1px solid #e0e0e0;">
                                <td style="padding: 8px; font-weight: 600;">NIM</td>
                                <td style="padding: 8px;">${newDO.nim}</td>
                            </tr>
                            <tr style="border-bottom: 1px solid #e0e0e0;">
                                <td style="padding: 8px; font-weight: 600;">Nama</td>
                                <td style="padding: 8px;">${newDO.nama}</td>
                            </tr>
                            <tr style="border-bottom: 1px solid #e0e0e0;">
                                <td style="padding: 8px; font-weight: 600;">Paket</td>
                                <td style="padding: 8px;">${paketObj.nama}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; font-weight: 600;">Total</td>
                                <td style="padding: 8px; color: #28a745; font-weight: 600;">Rp ${this.formatRupiah(newDO.total)}</td>
                            </tr>
                        </table>
                    </div>
                `,
                confirmButtonColor: '#2193b0',
                confirmButtonText: 'OK'
            });

            // Reset form
            this.resetForm();
        },

        // Reset form
        resetForm() {
            this.formDO = {
                nomorDO: this.nextNomorDO,
                nim: '',
                nama: '',
                ekspedisi: '',
                paketKode: '',
                tanggalKirim: ''
            };
            this.errors = {};
        },

        // Set today as default date
        setTodayDate() {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
    },
    mounted() {
        // Initialize nomor DO
        this.formDO.nomorDO = this.nextNomorDO;
        
        // Set default tanggal kirim ke hari ini
        this.formDO.tanggalKirim = this.setTodayDate();
        
        // Show welcome message
        Swal.fire({
            icon: 'info',
            title: 'Selamat Datang!',
            text: 'Silakan tambahkan delivery order baru atau lihat tracking DO yang sudah ada',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    }
});
