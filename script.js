// --- DEKLARASI VARIABEL UTAMA ---
const menuContainer = document.getElementById('menu-container');
const cartList = document.getElementById('cart-list');
const totalPriceElement = document.getElementById('total-price');

// Manajemen Meja
const mejaResto = ['D1', 'D2', 'D3', 'D4', 'D5'];
const mejaPantai = Array.from({length: 20}, (_, i) => 'P' + (i + 1));
const semuaMeja = [...mejaResto, ...mejaPantai];

let carts = {}; 
semuaMeja.forEach(m => carts[m] = []);

let mejaAktif = 'D1';
let dataMenuUtama = [];
let totalBelanjaSaatIni = 0;

// Elemen Navigasi Meja
const tableGrid = document.getElementById('table-grid');
const labelMejaAktif = document.getElementById('label-meja-aktif');

// Elemen Modal Pembayaran
const modal = document.getElementById('payment-modal');
const modalTotal = document.getElementById('modal-total');
const modalMeja = document.getElementById('modal-meja');
const areaCash = document.getElementById('area-cash');
const inputUang = document.getElementById('input-uang');
const teksKembalian = document.getElementById('teks-kembalian');
let metodePembayaran = 'QRIS';

// ==========================================
// 1. MANAJEMEN MEJA
// ==========================================
function renderMeja() {
    tableGrid.innerHTML = '';
    semuaMeja.forEach(meja => {
        const btn = document.createElement('button');
        btn.className = 'btn-meja';
        btn.innerText = meja;
        
        if (meja === mejaAktif) btn.classList.add('active');
        if (carts[meja].length > 0) btn.classList.add('terisi'); 

        btn.addEventListener('click', () => {
            mejaAktif = meja;
            labelMejaAktif.innerText = meja;
            renderMeja(); 
            updateKeranjangUI(); 
        });
        tableGrid.appendChild(btn);
    });
}

// ==========================================
// 2. FETCH & TAMPILKAN MENU
// ==========================================
function fetchMenu() {
    fetch('https://Etherveil.pythonanywhere.com/api/menu')
        .then(response => response.json())
        .then(menus => {
            menus.sort((a, b) => a.nama_menu.localeCompare(b.nama_menu));
            dataMenuUtama = menus; 
            tampilkanMenu(dataMenuUtama); 
        })
        .catch(error => console.error('Error:', error));
}

function tampilkanMenu(menus) {
    menuContainer.innerHTML = ''; 
    menus.forEach(menu => {
        const card = document.createElement('div');
        card.className = 'menu-card';
        card.innerHTML = `
            <h4>${menu.nama_menu}</h4>
            <p>Rp ${menu.harga.toLocaleString('id-ID')}</p>
        `;
        card.addEventListener('click', () => tambahkanKeKeranjang(menu));
        menuContainer.appendChild(card);
    });
}

function filterMenu(kategori) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (kategori === 'Semua') {
        tampilkanMenu(dataMenuUtama);
    } else {
        const filtered = dataMenuUtama.filter(m => m.kategori === kategori);
        tampilkanMenu(filtered);
    }
}

// ==========================================
// 3. LOGIKA KERANJANG PER MEJA
// ==========================================
function tambahkanKeKeranjang(menu) {
    const existing = carts[mejaAktif].find(item => item.id === menu.id);
    if (existing) {
        existing.jumlah += 1;
    } else {
        carts[mejaAktif].push({ ...menu, jumlah: 1 });
    }
    updateKeranjangUI();
    renderMeja();
}

function kurangiItem(id) {
    const idx = carts[mejaAktif].findIndex(item => item.id === id);
    if (idx > -1) {
        if (carts[mejaAktif][idx].jumlah > 1) {
            carts[mejaAktif][idx].jumlah -= 1;
        } else {
            carts[mejaAktif].splice(idx, 1);
        }
        updateKeranjangUI();
        renderMeja();
    }
}

function updateKeranjangUI() {
    cartList.innerHTML = '';
    let total = 0;

    carts[mejaAktif].forEach(item => {
        const subtotal = item.harga * item.jumlah;
        total += subtotal;

        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.nama_menu} (x${item.jumlah})</span>
            <div>
                <span>Rp ${subtotal.toLocaleString('id-ID')}</span>
                <button onclick="kurangiItem(${item.id})" style="margin-left:10px; color:white; background-color:#e74c3c; border:none; border-radius:3px; cursor:pointer; padding:2px 6px; font-weight:bold;">X</button>
            </div>
        `;
        cartList.appendChild(li);
    });
    totalPriceElement.innerText = total.toLocaleString('id-ID');
}

// ==========================================
// 4. MODAL & PEMBAYARAN
// ==========================================
document.getElementById('btn-bayar').addEventListener('click', () => {
    if (carts[mejaAktif].length === 0) {
        alert("Keranjang di meja ini masih kosong!"); return;
    }
    totalBelanjaSaatIni = carts[mejaAktif].reduce((sum, item) => sum + (item.harga * item.jumlah), 0);
    modalTotal.innerText = 'Rp ' + totalBelanjaSaatIni.toLocaleString('id-ID');
    modalMeja.innerText = mejaAktif;
    
    inputUang.value = ''; teksKembalian.innerText = 'Rp 0';
    pilihMetode('QRIS'); 
    modal.style.display = 'flex';
});

document.getElementById('btn-tutup-modal').addEventListener('click', () => {
    modal.style.display = 'none';
});

function pilihMetode(metode) {
    metodePembayaran = metode;
    document.querySelectorAll('.metode-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    areaCash.style.display = (metode === 'Cash') ? 'block' : 'none';
}

inputUang.addEventListener('input', () => {
    const uangMasuk = parseInt(inputUang.value) || 0;
    const kembalian = uangMasuk - totalBelanjaSaatIni;
    if (kembalian >= 0) {
        teksKembalian.innerText = 'Rp ' + kembalian.toLocaleString('id-ID');
        teksKembalian.style.color = 'green';
    } else {
        teksKembalian.innerText = 'Uang Kurang!';
        teksKembalian.style.color = 'red';
    }
});

document.getElementById('btn-cetak-bill').addEventListener('click', () => {
    cetakStrukThermal('BILL', carts[mejaAktif], 'BELUM LUNAS');
    modal.style.display = 'none';
});

document.getElementById('btn-lunas').addEventListener('click', () => {
    if (metodePembayaran === 'Cash') {
        const uangMasuk = parseInt(inputUang.value) || 0;
        if (uangMasuk < totalBelanjaSaatIni) {
            alert("Uang Cash kurang dari total tagihan!"); return;
        }
    }

    const dataKirim = { 
        keranjang: carts[mejaAktif], 
        metode: metodePembayaran,
        nomor_meja: mejaAktif 
    };

    fetch('https://Etherveil.pythonanywhere.com/api/bayar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataKirim)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "sukses") {
            const idUnik = "TRX-" + String(data.id_transaksi).padStart(4, '0');
            cetakStrukThermal(idUnik, carts[mejaAktif], 'LUNAS', metodePembayaran);
            
            carts[mejaAktif] = [];
            updateKeranjangUI();
            renderMeja(); 
            modal.style.display = 'none'; 
        }
    })
    .catch(error => alert("Gagal terhubung ke server kasir."));
});

// ==========================================
// 5. CETAK STRUK THERMAL
// ==========================================
function cetakStrukThermal(idTransaksi, keranjang, status, metode = '-') {
    const areaStruk = document.getElementById('area-struk');
    let htmlStruk = `
        <div class="struk-header">
            <h2>OEMAH ANGGREK</h2>
            <p>Japanese Food & Beach Vibes</p>
            <div class="struk-garis"></div>
            <p>Status: <strong>${status}</strong></p>
            <p>ID: ${idTransaksi}</p>
            <p>Meja: ${mejaAktif}</p>
            <p>Tgl: ${new Date().toLocaleString('id-ID')}</p>
            <div class="struk-garis"></div>
        </div>
    `;

    keranjang.forEach(item => {
        htmlStruk += `
            <div class="struk-item">
                <span>${item.nama_menu} x${item.jumlah}</span>
                <span>${(item.harga * item.jumlah).toLocaleString('id-ID')}</span>
            </div>
        `;
    });

    htmlStruk += `
        <div class="struk-garis"></div>
        <div class="struk-item" style="font-weight: bold;">
            <span>TOTAL</span>
            <span>Rp ${totalBelanjaSaatIni.toLocaleString('id-ID')}</span>
        </div>
        <div class="struk-item">
            <span>Metode</span>
            <span>${metode}</span>
        </div>
    `;

    if (metode === 'Cash' && status === 'LUNAS') {
        const uangMasuk = parseInt(inputUang.value) || 0;
        const kembalian = uangMasuk - totalBelanjaSaatIni;
        htmlStruk += `
            <div class="struk-item"><span>Tunai</span><span>Rp ${uangMasuk.toLocaleString('id-ID')}</span></div>
            <div class="struk-item"><span>Kembali</span><span>Rp ${kembalian.toLocaleString('id-ID')}</span></div>
        `;
    }

    htmlStruk += `
        <div class="struk-garis"></div>
        <div class="struk-footer">
            <p>Terima Kasih Atas Kunjungan Anda</p>
            <p>~ Arigatou Gozaimasu ~</p>
        </div>
    `;

    areaStruk.innerHTML = htmlStruk;
    areaStruk.style.display = 'block';
    window.print();
    areaStruk.style.display = 'none';
}

// ==========================================
// INISIALISASI AWAL
// ==========================================
renderMeja();
fetchMenu();