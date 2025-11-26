var app = new Vue({
    el: '#app',
    data: {
        upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
        stok: [
            {
                kode: "EKMA4116",
                judul: "Pengantar Manajemen",
                kategori: "MK Wajib",
                upbjj: "Jakarta",
                lokasiRak: "R1-A3",
                harga: 65000,
                qty: 28,
                safety: 20,
                catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
            },
            {
                kode: "EKMA4115",
                judul: "Pengantar Akuntansi",
                kategori: "MK Wajib",
                upbjj: "Jakarta",
                lokasiRak: "R1-A4",
                harga: 60000,
                qty: 7,
                safety: 15,
                catatanHTML: "<strong>Cover baru</strong>"
            },
            {
                kode: "BIOL4201",
                judul: "Biologi Umum (Praktikum)",
                kategori: "Praktikum",
                upbjj: "Surabaya",
                lokasiRak: "R3-B2",
                harga: 80000,
                qty: 12,
                safety: 10,
                catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
            },
            {
                kode: "FISIP4001",
                judul: "Dasar-Dasar Sosiologi",
                kategori: "MK Pilihan",
                upbjj: "Makassar",
                lokasiRak: "R2-C1",
                harga: 55000,
                qty: 2,
                safety: 8,
                catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
            },
            {
                kode: "MATH4101",
                judul: "Kalkulus Dasar",
                kategori: "MK Wajib",
                upbjj: "Padang",
                lokasiRak: "R1-B1",
                harga: 70000,
                qty: 0,
                safety: 15,
                catatanHTML: "Stok habis, segera restock"
            },
            {
                kode: "PBIS4201",
                judul: "English for Business",
                kategori: "Problem-Based",
                upbjj: "Denpasar",
                lokasiRak: "R2-A5",
                harga: 75000,
                qty: 25,
                safety: 20,
                catatanHTML: "Edisi terbaru 2025"
            }
        ],
        // Filter variables
        filterUpbjj: '',
        filterKategori: '',
        filterReorder: false,
        sortBy: '',
        // For tracking filter changes
        previousFilterUpbjj: ''
    },
    computed: {
        // Dependent options: hanya tampilkan kategori yang tersedia untuk UPBJJ yang dipilih
        availableKategoriOptions() {
            if (!this.filterUpbjj) {
                return this.kategoriList;
            }
            // Ambil kategori unik dari stok yang sesuai dengan UPBJJ yang dipilih
            const categories = this.stok
                .filter(item => item.upbjj === this.filterUpbjj)
                .map(item => item.kategori);
            return [...new Set(categories)];
        },

        // Filtered dan sorted data
        filteredStok() {
            let result = [...this.stok];

            // Filter berdasarkan UPBJJ
            if (this.filterUpbjj) {
                result = result.filter(item => item.upbjj === this.filterUpbjj);
            }

            // Filter berdasarkan Kategori
            if (this.filterKategori) {
                result = result.filter(item => item.kategori === this.filterKategori);
            }

            // Filter Re-order (qty < safety atau qty === 0)
            if (this.filterReorder) {
                result = result.filter(item => item.qty < item.safety || item.qty === 0);
            }

            // Sorting
            if (this.sortBy) {
                const [field, order] = this.sortBy.split('-');
                result.sort((a, b) => {
                    let valA, valB;
                    
                    if (field === 'judul') {
                        valA = a.judul.toLowerCase();
                        valB = b.judul.toLowerCase();
                        return order === 'asc' 
                            ? valA.localeCompare(valB) 
                            : valB.localeCompare(valA);
                    } else {
                        valA = a[field];
                        valB = b[field];
                        return order === 'asc' 
                            ? valA - valB 
                            : valB - valA;
                    }
                });
            }

            return result;
        }
    },
    watch: {
        // Watcher 1: Reset kategori filter ketika UPBJJ berubah
        filterUpbjj(newVal, oldVal) {
            if (newVal !== oldVal && this.filterKategori) {
                // Cek apakah kategori yang dipilih masih tersedia di UPBJJ baru
                if (!this.availableKategoriOptions.includes(this.filterKategori)) {
                    this.filterKategori = '';
                    
                    if (newVal && oldVal) {
                        Swal.fire({
                            icon: 'info',
                            title: 'Filter Kategori Direset',
                            text: 'Kategori yang dipilih tidak tersedia di UT ' + newVal,
                            toast: true,
                            position: 'top-end',
                            showConfirmButton: false,
                            timer: 3000
                        });
                    }
                }
            }
        },

        // Watcher 2: Monitor perubahan filter reorder
        filterReorder(newVal) {
            if (newVal) {
                const count = this.filteredStok.length;
                Swal.fire({
                    icon: 'warning',
                    title: 'Filter Re-Order Aktif',
                    text: `Menampilkan ${count} bahan ajar yang perlu direorder`,
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2500
                });
            }
        }
    },
    methods: {
        // Get status stok
        getStatus(item) {
            if (item.qty === 0) return 'kosong';
            if (item.qty < item.safety) return 'menipis';
            return 'aman';
        },

        // Get status text
        getStatusText(item) {
            const status = this.getStatus(item);
            if (status === 'kosong') return 'Kosong';
            if (status === 'menipis') return 'Menipis';
            return 'Aman';
        },

        // Get status icon
        getStatusIcon(item) {
            const status = this.getStatus(item);
            if (status === 'kosong') return 'fas fa-times-circle';
            if (status === 'menipis') return 'fas fa-exclamation-triangle';
            return 'fas fa-check-circle';
        },

        // Format rupiah
        formatRupiah(angka) {
            return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        },

        // Count by status
        countByStatus(status) {
            return this.filteredStok.filter(item => this.getStatus(item) === status).length;
        },

        // Reset filter
        resetFilter() {
            this.filterUpbjj = '';
            this.filterKategori = '';
            this.filterReorder = false;
            this.sortBy = '';

            Swal.fire({
                icon: 'success',
                title: 'Filter Direset',
                text: 'Semua filter telah dikembalikan ke pengaturan awal',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000
            });
        },

        // Show add form
        showAddForm() {
            Swal.fire({
                title: 'Tambah Bahan Ajar Baru',
                html: `
                    <div style="text-align: left;">
                        <div class="form-group">
                            <label>Kode Mata Kuliah *</label>
                            <input type="text" id="kode" class="swal2-input" placeholder="Contoh: EKMA4117" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Nama Mata Kuliah *</label>
                            <input type="text" id="judul" class="swal2-input" placeholder="Contoh: Sistem Informasi Manajemen" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Kategori *</label>
                            <select id="kategori" class="swal2-input" style="width: 90%;">
                                <option value="">-- Pilih Kategori --</option>
                                ${this.kategoriList.map(k => `<option value="${k}">${k}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>UT Daerah *</label>
                            <select id="upbjj" class="swal2-input" style="width: 90%;">
                                <option value="">-- Pilih UT Daerah --</option>
                                ${this.upbjjList.map(u => `<option value="${u}">${u}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Lokasi Rak *</label>
                            <input type="text" id="lokasiRak" class="swal2-input" placeholder="Contoh: R1-A5" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Harga *</label>
                            <input type="number" id="harga" class="swal2-input" placeholder="Contoh: 65000" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Jumlah Stok *</label>
                            <input type="number" id="qty" class="swal2-input" placeholder="Contoh: 20" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Safety Stock *</label>
                            <input type="number" id="safety" class="swal2-input" placeholder="Contoh: 15" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Catatan</label>
                            <input type="text" id="catatanHTML" class="swal2-input" placeholder="Catatan opsional" style="width: 90%;">
                        </div>
                    </div>
                `,
                width: 600,
                showCancelButton: true,
                confirmButtonText: 'Simpan',
                cancelButtonText: 'Batal',
                confirmButtonColor: '#2193b0',
                preConfirm: () => {
                    const kode = document.getElementById('kode').value.trim();
                    const judul = document.getElementById('judul').value.trim();
                    const kategori = document.getElementById('kategori').value;
                    const upbjj = document.getElementById('upbjj').value;
                    const lokasiRak = document.getElementById('lokasiRak').value.trim();
                    const harga = parseInt(document.getElementById('harga').value);
                    const qty = parseInt(document.getElementById('qty').value);
                    const safety = parseInt(document.getElementById('safety').value);
                    const catatanHTML = document.getElementById('catatanHTML').value.trim();

                    // Validasi
                    if (!kode) {
                        Swal.showValidationMessage('Kode Mata Kuliah harus diisi');
                        return false;
                    }
                    if (!judul) {
                        Swal.showValidationMessage('Nama Mata Kuliah harus diisi');
                        return false;
                    }
                    if (!kategori) {
                        Swal.showValidationMessage('Kategori harus dipilih');
                        return false;
                    }
                    if (!upbjj) {
                        Swal.showValidationMessage('UT Daerah harus dipilih');
                        return false;
                    }
                    if (!lokasiRak) {
                        Swal.showValidationMessage('Lokasi Rak harus diisi');
                        return false;
                    }
                    if (isNaN(harga) || harga <= 0) {
                        Swal.showValidationMessage('Harga harus berupa angka positif');
                        return false;
                    }
                    if (isNaN(qty) || qty < 0) {
                        Swal.showValidationMessage('Jumlah Stok harus berupa angka >= 0');
                        return false;
                    }
                    if (isNaN(safety) || safety <= 0) {
                        Swal.showValidationMessage('Safety Stock harus berupa angka positif');
                        return false;
                    }

                    // Cek duplikat kode
                    if (this.stok.find(item => item.kode === kode)) {
                        Swal.showValidationMessage('Kode Mata Kuliah sudah ada');
                        return false;
                    }

                    return { kode, judul, kategori, upbjj, lokasiRak, harga, qty, safety, catatanHTML };
                }
            }).then((result) => {
                if (result.isConfirmed) {
                    this.stok.push(result.value);
                    
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil!',
                        text: 'Bahan ajar baru berhasil ditambahkan',
                        confirmButtonColor: '#2193b0'
                    });
                }
            });
        },

        // Edit item
        editItem(item) {
            const index = this.stok.findIndex(s => s.kode === item.kode);
            
            Swal.fire({
                title: 'Edit Bahan Ajar',
                html: `
                    <div style="text-align: left;">
                        <div class="form-group">
                            <label>Kode Mata Kuliah</label>
                            <input type="text" id="kode" class="swal2-input" value="${item.kode}" disabled style="width: 90%; background: #f0f0f0;">
                        </div>
                        <div class="form-group">
                            <label>Nama Mata Kuliah *</label>
                            <input type="text" id="judul" class="swal2-input" value="${item.judul}" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Kategori *</label>
                            <select id="kategori" class="swal2-input" style="width: 90%;">
                                ${this.kategoriList.map(k => `<option value="${k}" ${k === item.kategori ? 'selected' : ''}>${k}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>UT Daerah *</label>
                            <select id="upbjj" class="swal2-input" style="width: 90%;">
                                ${this.upbjjList.map(u => `<option value="${u}" ${u === item.upbjj ? 'selected' : ''}>${u}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Lokasi Rak *</label>
                            <input type="text" id="lokasiRak" class="swal2-input" value="${item.lokasiRak}" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Harga *</label>
                            <input type="number" id="harga" class="swal2-input" value="${item.harga}" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Jumlah Stok *</label>
                            <input type="number" id="qty" class="swal2-input" value="${item.qty}" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Safety Stock *</label>
                            <input type="number" id="safety" class="swal2-input" value="${item.safety}" style="width: 90%;">
                        </div>
                        <div class="form-group">
                            <label>Catatan</label>
                            <input type="text" id="catatanHTML" class="swal2-input" value="${item.catatanHTML.replace(/"/g, '&quot;')}" style="width: 90%;">
                        </div>
                    </div>
                `,
                width: 600,
                showCancelButton: true,
                confirmButtonText: 'Simpan Perubahan',
                cancelButtonText: 'Batal',
                confirmButtonColor: '#2193b0',
                preConfirm: () => {
                    const judul = document.getElementById('judul').value.trim();
                    const kategori = document.getElementById('kategori').value;
                    const upbjj = document.getElementById('upbjj').value;
                    const lokasiRak = document.getElementById('lokasiRak').value.trim();
                    const harga = parseInt(document.getElementById('harga').value);
                    const qty = parseInt(document.getElementById('qty').value);
                    const safety = parseInt(document.getElementById('safety').value);
                    const catatanHTML = document.getElementById('catatanHTML').value.trim();

                    // Validasi
                    if (!judul) {
                        Swal.showValidationMessage('Nama Mata Kuliah harus diisi');
                        return false;
                    }
                    if (!lokasiRak) {
                        Swal.showValidationMessage('Lokasi Rak harus diisi');
                        return false;
                    }
                    if (isNaN(harga) || harga <= 0) {
                        Swal.showValidationMessage('Harga harus berupa angka positif');
                        return false;
                    }
                    if (isNaN(qty) || qty < 0) {
                        Swal.showValidationMessage('Jumlah Stok harus berupa angka >= 0');
                        return false;
                    }
                    if (isNaN(safety) || safety <= 0) {
                        Swal.showValidationMessage('Safety Stock harus berupa angka positif');
                        return false;
                    }

                    return { judul, kategori, upbjj, lokasiRak, harga, qty, safety, catatanHTML };
                }
            }).then((result) => {
                if (result.isConfirmed) {
                    // Update item
                    this.stok[index] = {
                        ...this.stok[index],
                        ...result.value
                    };
                    
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil!',
                        text: 'Data bahan ajar berhasil diperbarui',
                        confirmButtonColor: '#2193b0'
                    });
                }
            });
        }
    }
});
