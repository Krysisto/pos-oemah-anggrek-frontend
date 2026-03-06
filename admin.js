const angkaOmzet = document.getElementById('angka-omzet');
const angkaTrx = document.getElementById('angka-trx');
const filterBulan = document.getElementById('filter-bulan');
const ctxGrafik = document.getElementById('grafikTerlaris').getContext('2d');

let grafikBawaan = null;

function muatDasbor() {
    const bulanDipilih = filterBulan.value;
    const urlTambahan = bulanDipilih ? `?bulan=${bulanDipilih}` : '';

    // 1. Ambil Data Ringkasan
    fetch(`https://Etherveil.pythonanywhere.com/api/dasbor/ringkasan${urlTambahan}`)
        .then(response => response.json())
        .then(data => {
            angkaOmzet.innerText = 'Rp ' + data.total_omzet.toLocaleString('id-ID');
            angkaTrx.innerText = data.total_transaksi + ' Struk';
        })
        .catch(error => console.error('Error:', error));

    // 2. Ambil Data Grafik
    fetch(`https://Etherveil.pythonanywhere.com/api/dasbor/terlaris${urlTambahan}`)
        .then(response => response.json())
        .then(data => {
            const namaMenu = data.map(item => item.nama);
            const jumlahTerjual = data.map(item => item.terjual);

            if (grafikBawaan) {
                grafikBawaan.destroy();
            }

            grafikBawaan = new Chart(ctxGrafik, {
                type: 'bar',
                data: {
                    labels: namaMenu,
                    datasets: [{
                        label: 'Porsi Terjual',
                        data: jumlahTerjual,
                        backgroundColor: '#a5c8d9',
                        borderColor: '#7a9ebf',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    scales: { y: { beginAtZero: true } }
                }
            });
        })
        .catch(error => console.error('Error:', error));
}

filterBulan.addEventListener('change', muatDasbor);

muatDasbor();