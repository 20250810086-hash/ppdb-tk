const K='ppdb62v2',$=s=>document.querySelector(s);
let S=JSON.parse(localStorage.getItem(K)||'null')||structuredClone(SEED);
let me=JSON.parse(sessionStorage.getItem('me')||'null'),view='',tab='masuk',editId=null,q='',fs='';
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S));return true}catch(e){return false}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cnt=f=>S.apps.filter(f).length,cls=s=>'b'+ST.indexOf(s);
const inp=(n,l,v='',t='text',r=1)=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${r?'required':''}></label>`;
const sel=(n,l,o,v='')=>`<label>${l}<select name="${n}">${o.map(i=>`<option ${i===v?'selected':''}>${i}</option>`).join('')}</select></label>`;
const umur=t=>{const a=new Date(S.cfg.acuan),d=new Date(t);let y=a.getUTCFullYear()-d.getUTCFullYear();if(a.getUTCMonth()<d.getUTCMonth()||(a.getUTCMonth()===d.getUTCMonth()&&a.getUTCDate()<d.getUTCDate()))y--;return y};
const kel=t=>({4:'A',5:'B'}[umur(t)]||'');
const baca=f=>new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>ok(r.result);r.readAsDataURL(f)});
async function berkas(f){
 if(f.type==='application/pdf'){if(f.size>400*1024)throw `${f.name}: PDF maksimal 400 KB.`;return{nama:f.name,tipe:f.type,data:await baca(f)}}
 if(!f.type.startsWith('image/'))throw `${f.name}: gunakan foto (JPG/PNG) atau PDF.`;
 const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(f)}).catch(()=>{throw `${f.name}: foto tidak bisa dibaca, coba format JPG atau PNG.`});
 const z=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*z;c.height=img.height*z;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 return{nama:f.name,tipe:'image/jpeg',data:c.toDataURL('image/jpeg',.65)}}
function buka(id,k){const b=S.apps.find(x=>x.id===id).berkas[k],bin=atob(b.data.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);window.open(URL.createObjectURL(new Blob([u],{type:b.tipe})),'_blank')}

function loginView(){const m=tab==='masuk';return `<section class="login"><div class="hero"><h1>TK Kemala Bhayangkari 62</h1><p>Penerimaan Peserta Didik Baru ${S.cfg.tahun}</p><p>Kec. Talaga, Kab. Majalengka, Jawa Barat</p><p class="st ${S.cfg.buka?'':'no'}">${S.cfg.buka?'Pendaftaran dibuka':'Pendaftaran ditutup'}</p></div>
<div class="box"><div class="tabs"><button data-a="tab" data-v="masuk" class="${m?'on':''}">Masuk</button><button data-a="tab" data-v="daftar" class="${m?'':'on'}">Buat akun orang tua</button></div>
<form id="${m?'fLogin':'fReg'}">${m?inp('u','Nama pengguna')+inp('p','Kata sandi','','password')+'<button class="pri">Masuk</button><p class="hint">Akun contoh: admin / admin123, kepsek / kepsek123, ortu / ortu123</p>':inp('nama','Nama lengkap orang tua')+inp('u','Nama pengguna')+inp('p','Kata sandi (minimal 6 karakter)','','password')+'<button class="pri">Buat akun</button>'}<p id="msg" class="msg"></p></form></div></section>`}

function render(){const r=$('#app');if(!me){r.innerHTML=loginView();return}
 const nav={admin:[['dash','Ringkasan'],['list','Pendaftar'],['akun','Akun orang tua'],['set','Pengaturan']],kepsek:[['dash','Ringkasan'],['putus','Keputusan']],ortu:[['anak','Pendaftaran anak']]}[me.role];
 if(view!=='form'&&!nav.some(n=>n[0]===view))view=nav[0][0];
 r.innerHTML=`<header class="top"><div><b>TK Kemala Bhayangkari 62 Talaga</b><span>PPDB ${S.cfg.tahun}</span></div><nav>${nav.map(n=>`<button data-a="nav" data-v="${n[0]}" class="${n[0]===view?'on':''}">${n[1]}</button>`).join('')}</nav><div class="who">${esc(me.nama)} <button class="ghost" data-a="out">Keluar</button></div></header><main>${({dash,list:()=>pg('Data pendaftar',1),putus:()=>pg('Keputusan penerimaan',0),set:setelan,akun,anak,form})[view]()}</main>`}

const tbl=l=>l.length?`<div class="tw"><table><thead><tr><th>No. daftar</th><th>Nama anak</th><th>Kel.</th><th>Orang tua</th><th>Status</th><th></th></tr></thead><tbody>${l.map(a=>`<tr><td>${a.id}</td><td>${esc(a.nama)}</td><td>${a.kel}</td><td>${esc(a.ayah)} / ${esc(a.ibu)}</td><td><span class="bd ${cls(a.status)}">${a.status}</span></td><td><button class="ghost" data-a="open" data-id="${a.id}">Buka</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Tidak ada data yang cocok.</p>';
const flt=()=>S.apps.filter(a=>(!fs||a.status===fs)&&(!q||(a.nama+a.id).toLowerCase().includes(q.toLowerCase())));
const pg=(t,adm)=>{const src=adm?flt:()=>S.apps.filter(a=>['Terverifikasi','Diterima','Cadangan','Tidak Diterima'].includes(a.status)&&(!fs||a.status===fs)&&(!q||a.nama.toLowerCase().includes(q.toLowerCase())));window._src=src;
 return `<h2>${t}</h2><div class="bar2"><input id="q" placeholder="Cari nama atau no. daftar" value="${esc(q)}"><select id="fs"><option value="">Semua status</option>${ST.map(s=>`<option ${s===fs?'selected':''}>${s}</option>`).join('')}</select><button class="ghost" data-a="csv">Unduh CSV</button></div><div id="tb">${tbl(src())}</div>`};

function dash(){const c=S.cfg;return `<h2>Ringkasan PPDB ${c.tahun}</h2><p>${S.apps.length} pendaftar · pendaftaran ${c.buka?'dibuka':'ditutup'}</p><div class="stats">${ST.map(s=>`<div class="stat"><b>${cnt(a=>a.status===s)}</b><span>${s}</span></div>`).join('')}</div><h3>Kuota per kelompok</h3>${['A','B'].map(x=>{const n=cnt(a=>a.kel===x&&a.status==='Diterima');return `<div class="kb"><b>Kelompok ${x}</b><div class="bar"><i style="width:${Math.min(100,n/c.kuota[x]*100)}%"></i></div><span>${n} diterima dari kuota ${c.kuota[x]} · ${cnt(a=>a.kel===x)} pendaftar</span></div>`}).join('')}<h3>Tenaga pendidik</h3><ul class="guru">${S.guru.map(g=>`<li>${g[0]} <span>${g[1]}</span></li>`).join('')}</ul>`}

function setelan(){const c=S.cfg;return `<h2>Pengaturan PPDB</h2><form id="fSet" class="panel grid">${inp('tahun','Tahun ajaran',c.tahun)}${inp('acuan','Tanggal acuan usia (A: 4 tahun, B: 5 tahun)',c.acuan,'date')}<div class="g2">${inp('kA','Kuota Kelompok A',c.kuota.A,'number')}${inp('kB','Kuota Kelompok B',c.kuota.B,'number')}</div><label><span><input type="checkbox" name="buka" ${c.buka?'checked':''} style="width:auto"> Pendaftaran dibuka untuk orang tua</span></label><div class="acts"><button>Simpan pengaturan</button><button type="button" class="ghost" data-a="reset">Reset data demo</button></div><p id="msg" class="hint"></p></form>`}

function akun(){const l=S.users.filter(u=>u.role==='ortu');return `<h2>Akun orang tua</h2><p class="hint">Akun hasil impor memakai kata sandi tanggal lahir anak (ddmmyyyy). Tampilan kata sandi ini khusus demo.</p><div class="tw"><table><thead><tr><th>Nama pengguna</th><th>Kata sandi</th><th>Orang tua</th><th>Anak</th></tr></thead><tbody>${l.map(u=>`<tr><td>${esc(u.u)}</td><td>${esc(u.p)}</td><td>${esc(u.nama)}</td><td>${esc(S.apps.filter(a=>a.owner===u.u).map(a=>a.nama).join(', ')||'-')}</td></tr>`).join('')}</tbody></table></div>`}

function anak(){const l=S.apps.filter(a=>a.owner===me.u);return `<h2>Pendaftaran anak</h2>${S.cfg.buka?'<button data-a="new">Daftarkan anak</button>':'<p class="note">Pendaftaran sedang ditutup.</p>'}<h3>Anak yang didaftarkan</h3>${l.map(a=>`<div class="card"><div class="row"><b>${esc(a.nama)}</b><span class="bd ${cls(a.status)}">${a.status}</span></div><span>${a.id} · Kelompok ${a.kel}</span><span class="hint">Berkas: KK ${a.berkas?.kk?'sudah':'belum'} diunggah, akta ${a.berkas?.akte?'sudah':'belum'} diunggah</span>${a.catatan?`<p class="note">Catatan sekolah: ${esc(a.catatan)}</p>`:''}<div class="acts"><button class="ghost" data-a="open" data-id="${a.id}">Lihat &amp; cetak bukti</button>${['Menunggu Verifikasi','Perlu Perbaikan'].includes(a.status)?`<button data-a="edit" data-id="${a.id}">Ubah data</button>`:''}</div></div>`).join('')||'<p class="empty">Belum ada anak yang didaftarkan.</p>'}`}

function form(){const a=S.apps.find(x=>x.id===editId)||{};return `<h2>${a.id?'Ubah data pendaftaran':'Formulir pendaftaran'}</h2><form id="fApp" class="panel grid"><h3>Data anak</h3><div class="g2">${inp('nama','Nama lengkap',a.nama)}${sel('jk','Jenis kelamin',['L','P'],a.jk)}${inp('tempat','Tempat lahir',a.tempat)}${inp('tgl','Tanggal lahir',a.tgl,'date')}${inp('nik','NIK anak (16 digit)',a.nik)}${sel('agama','Agama',['Islam','Kristen','Katolik','Hindu','Buddha','Konghucu'],a.agama)}</div><p class="hint" id="kinfo">Kelompok ditentukan otomatis dari usia pada ${S.cfg.acuan}.</p>
<h3>Alamat</h3>${inp('alamat','Alamat jalan / blok',a.alamat)}<div class="g2">${inp('rt','RT',a.rt)}${inp('rw','RW',a.rw)}${inp('desa','Desa / kelurahan',a.desa)}${inp('kec','Kecamatan',a.kec||'Talaga')}</div>
<h3>Orang tua</h3><div class="g2">${inp('ayah','Nama ayah',a.ayah)}${sel('kerja_ayah','Pekerjaan ayah',PEKERJAAN,a.kerja_ayah)}${inp('ibu','Nama ibu',a.ibu)}${sel('kerja_ibu','Pekerjaan ibu',PEKERJAAN,a.kerja_ibu)}${sel('gaji','Penghasilan orang tua',PENGHASILAN,a.gaji)}${inp('hp','No. HP / WhatsApp',a.hp,'tel')}</div>
<h3>Berkas</h3><div class="g2"><label>Kartu Keluarga (KK)<input type="file" name="f_kk" accept="image/*,application/pdf" ${a.berkas?.kk?'':'required'}></label><label>Akta kelahiran<input type="file" name="f_akte" accept="image/*,application/pdf" ${a.berkas?.akte?'':'required'}></label></div><p class="hint">Foto (JPG/PNG) atau PDF maksimal 400 KB. Foto dikecilkan otomatis. ${a.berkas?.kk||a.berkas?.akte?'Kosongkan kolom jika tidak ingin mengganti berkas.':''} Bawa dokumen asli saat verifikasi di sekolah.</p><div class="acts"><button>Kirim pendaftaran</button><button type="button" class="ghost" data-a="nav" data-v="anak">Batal</button></div><p id="msg" class="msg"></p></form>`}

function detail(id){const a=S.apps.find(x=>x.id===id),R=me.role;
 const rows=[['No. daftar',a.id],['Nama',a.nama],['Jenis kelamin',a.jk==='L'?'Laki-laki':'Perempuan'],['Tempat, tgl lahir',`${a.tempat}, ${a.tgl}`],['NIK',a.nik],['Kelompok',a.kel],['Alamat',`${a.alamat} RT ${a.rt}/RW ${a.rw}, ${a.desa}, ${a.kec}`],['Ayah',`${a.ayah} (${a.kerja_ayah})`],['Ibu',`${a.ibu} (${a.kerja_ibu})`],['Penghasilan',a.gaji],['No. HP',a.hp],['Status',a.status]];
 const b=(to,c,t)=>`<button class="${c}" data-a="set" data-id="${id}" data-to="${to}">${t}</button>`;
 const brk=[['kk','Kartu Keluarga'],['akte','Akta kelahiran']].map(([k,l])=>{const x=a.berkas&&a.berkas[k];return `<li>${l}: ${x?`${esc(x.nama)} <button class="ghost noprint" style="padding:.15rem .6rem" data-a="berkas" data-id="${id}" data-k="${k}">Lihat</button>`:'belum diunggah'}</li>`}).join('');
 let act='';
 if(R==='admin'&&a.status!=='Diterima'&&a.status!=='Cadangan'&&a.status!=='Tidak Diterima')act=`<label>Catatan untuk orang tua<textarea id="cat" rows="2">${esc(a.catatan)}</textarea></label><div class="acts noprint">${b('Terverifikasi','ok','Verifikasi berkas')}${b('Perlu Perbaikan','wr','Minta perbaikan')}</div>`;
 if(R==='kepsek'&&['Terverifikasi','Diterima','Cadangan','Tidak Diterima'].includes(a.status))act=`<div class="acts noprint">${b('Diterima','ok','Terima')}${b('Cadangan','wr','Cadangan')}${b('Tidak Diterima','bad','Tidak diterima')}</div>`;
 $('#dlg').innerHTML=`<h2>Data pendaftar</h2><dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>${a.catatan?`<p class="note">Catatan: ${esc(a.catatan)}</p>`:''}<h3>Berkas</h3><ul class="tl">${brk}</ul><h3>Riwayat</h3><ul class="tl">${a.riwayat.map(h=>`<li>${h.t}: ${h.s} (${esc(h.by)})</li>`).join('')}</ul>${act}<div class="acts noprint"><button class="ghost" onclick="print()">Cetak</button><button class="ghost" data-a="close">Tutup</button></div>`;
 $('#dlg').showModal()}

function setStatus(id,to){const a=S.apps.find(x=>x.id===id),cat=$('#cat');
 if(cat){a.catatan=cat.value.trim();if(to==='Perlu Perbaikan'&&!a.catatan)return alert('Isi catatan perbaikan untuk orang tua.')}
 if(to==='Terverifikasi'&&!(a.berkas?.kk&&a.berkas?.akte)&&!confirm('Berkas KK atau akta belum lengkap. Tetap verifikasi?'))return;
 if(to==='Diterima'&&a.status!=='Diterima'&&cnt(x=>x.kel===a.kel&&x.status==='Diterima')>=S.cfg.kuota[a.kel]&&!confirm(`Kuota Kelompok ${a.kel} sudah penuh. Tetap terima?`))return;
 a.status=to;a.riwayat.push({t:new Date().toLocaleDateString('id-ID'),s:to,by:me.nama});save();$('#dlg').close();render()}

function csv(){const h=['No','Nama','JK','Tempat','Tgl Lahir','NIK','Kelompok','Alamat','Ayah','Pekerjaan Ayah','Ibu','Pekerjaan Ibu','Penghasilan','HP','Status'];
 const r=window._src().map(a=>[a.id,a.nama,a.jk,a.tempat,a.tgl,"'"+a.nik,a.kel,`${a.alamat} RT ${a.rt}/${a.rw} ${a.desa} ${a.kec}`,a.ayah,a.kerja_ayah,a.ibu,a.kerja_ibu,a.gaji,a.hp,a.status]);
 const t=[h,...r].map(x=>x.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n'),l=document.createElement('a');
 l.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));l.download='ppdb-tk-kemala-bhayangkari-62.csv';l.click()}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,v,id,to,k}=b.dataset;
 if(a==='tab'){tab=v;render()}
 else if(a==='nav'){view=v;editId=null;q=fs='';render()}
 else if(a==='out'){me=null;sessionStorage.removeItem('me');render()}
 else if(a==='new'){editId=null;view='form';render()}
 else if(a==='edit'){editId=id;view='form';render()}
 else if(a==='open')detail(id);
 else if(a==='close')$('#dlg').close();
 else if(a==='set')setStatus(id,to);
 else if(a==='berkas')buka(id,k);
 else if(a==='csv')csv();
 else if(a==='reset'&&confirm('Hapus semua data dan kembalikan ke data demo?')){localStorage.removeItem(K);location.reload()}});

document.addEventListener('input',e=>{if(e.target.id==='q'||e.target.id==='fs'){q=$('#q').value;fs=$('#fs').value;$('#tb').innerHTML=tbl(window._src())}
 if(e.target.name==='tgl'){const k=kel(e.target.value);$('#kinfo').textContent=k?`Usia memenuhi syarat: Kelompok ${k}.`:`Usia ${umur(e.target.value)} tahun pada ${S.cfg.acuan}. Syarat usia Kelompok A 4 tahun dan Kelompok B 5 tahun.`}});

document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),m=t=>$('#msg').textContent=t;
 if(f.id==='fLogin'){const u=S.users.find(x=>x.u===d.u.trim()&&x.p===d.p);if(!u)return m('Nama pengguna atau kata sandi salah.');me=u;sessionStorage.setItem('me',JSON.stringify(u));view='';render()}
 if(f.id==='fReg'){d.u=d.u.trim();if(d.p.length<6)return m('Kata sandi minimal 6 karakter.');if(S.users.some(x=>x.u===d.u))return m('Nama pengguna sudah dipakai, pilih yang lain.');
  S.users.push({u:d.u,p:d.p,role:'ortu',nama:d.nama.trim()});save();tab='masuk';render();$('#msg').style.color='var(--ok)';m('Akun dibuat. Silakan masuk.')}
 if(f.id==='fSet'){S.cfg={tahun:d.tahun,acuan:d.acuan,buka:!!d.buka,kuota:{A:+d.kA,B:+d.kB}};save();m('Pengaturan tersimpan.')}
 if(f.id==='fApp'){if(!/^\d{16}$/.test(d.nik))return m('NIK harus 16 digit angka.');const k=kel(d.tgl);if(!k)return m(`Usia anak ${umur(d.tgl)} tahun pada ${S.cfg.acuan}. Pendaftaran hanya untuk usia 4 tahun (Kelompok A) atau 5 tahun (Kelompok B).`);
  const t=new Date().toLocaleDateString('id-ID');let a=S.apps.find(x=>x.id===editId),nb={};const bk=structuredClone(S);
  try{for(const j of ['kk','akte']){const fl=d['f_'+j];if(fl&&fl.size)nb[j]=await berkas(fl)}}catch(x){return m(String(x))}
  delete d.f_kk;delete d.f_akte;
  if(a)Object.assign(a,d,{kel:k,status:'Menunggu Verifikasi'});else{a={...d,id:`PPDB-${S.cfg.tahun.slice(0,4)}-${String(S.apps.length+1).padStart(3,'0')}`,owner:me.u,kel:k,status:'Menunggu Verifikasi',catatan:'',riwayat:[]};S.apps.push(a)}
  a.berkas={...(a.berkas||{}),...nb};a.riwayat.push({t,s:'Menunggu Verifikasi',by:me.nama});if(!save()){S=bk;return m('Penyimpanan browser penuh. Perkecil ukuran berkas atau hapus data lama.')}view='anak';editId=null;render()}});

render();