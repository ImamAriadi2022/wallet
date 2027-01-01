# NexAI OS — Design System

> **Design Philosophy:** Calm, Clarity, Precision.
>
> **Design Direction:** Apple-like Minimalism  
> **Product Identity:** Personal Productivity Operating System  
> **Supported Platforms:** Mobile, Tablet, Desktop  
> **Supported Themes:** Light Mode, Dark Mode

---

# 1. Design Philosophy

NexAI OS menggunakan pendekatan Apple-like Minimalism yang mengutamakan kesederhanaan, keterbacaan, konsistensi, dan pengalaman pengguna yang intuitif.

NexAI bukan sekadar dashboard dengan banyak fitur. NexAI merupakan satu ekosistem yang menyatukan berbagai kebutuhan personal dalam satu workspace.

Desain harus memberikan kesan:

- Clean: Tidak ada elemen visual yang tidak memiliki tujuan.
- Minimal: Mengurangi dekorasi yang tidak diperlukan.
- Refined: Setiap detail memiliki ukuran, jarak, dan proporsi yang terukur.
- Consistent: Semua modul menggunakan bahasa visual yang sama.
- Intuitive: Pengguna memahami navigasi tanpa perlu mempelajarinya terlebih dahulu.
- Adaptive: Pengalaman optimal pada mobile, tablet, dan desktop.

## Core Principles

### 1.1 Content First

Konten merupakan elemen utama.

Jangan memenuhi halaman dengan card, border, ikon, statistik, atau dekorasi yang tidak diperlukan.

### 1.2 Visual Hierarchy

Gunakan perbedaan ukuran typography, spacing, weight, dan contrast untuk membangun hierarki.

Jangan menggunakan banyak warna untuk membedakan tingkat kepentingan.

### 1.3 Functional Minimalism

Setiap elemen harus memiliki fungsi.

Jika sebuah border, icon, shadow, atau dekorasi tidak memberikan nilai UX, pertimbangkan untuk menghilangkannya.

### 1.4 Consistency Over Creativity

Konsistensi antarmodul lebih penting daripada memberikan desain unik pada setiap fitur.

Finance, Produktif, Kolaborasi, Privasi, Travel, Wishlist, dan Agenda harus terasa sebagai bagian dari satu produk.

---

# 2. Visual Identity

## 2.1 Brand Personality

NexAI harus terlihat:

- Professional
- Modern
- Intelligent
- Trustworthy
- Minimalist
- Sophisticated

Hindari kesan:
- Gaming dashboard.
- Template admin dashboard generik.
- Landing page dengan terlalu banyak gradient.
- Glassmorphism berlebihan.
- Dashboard dengan terlalu banyak warna.
- UI yang menyerupai template WordPress.

## 2.2 Design Inspiration

Gunakan prinsip desain dari:

- Apple macOS: Window management, sidebar, spacing, typography.
- Apple iOS: Touch interaction, navigation, sheets, accessibility.
- Apple Settings: Grouped sections dan informasi yang terorganisasi.
- Linear: Konsistensi komponen dan produktivitas.
- Raycast: Efisiensi interaksi dan command interface.

Referensi tersebut merupakan inspirasi prinsip desain, bukan instruksi untuk menyalin tampilan atau identitas produk lain.

---

# 3. Color System

NexAI menggunakan dua tema resmi:

1. Light Mode
2. Dark Mode

Keduanya harus memiliki tingkat kualitas visual yang sama.

Jangan menjadikan Dark Mode sebagai tema utama dan Light Mode sebagai sekadar hasil inversi warna.

## 3.1 Light Mode Palette

| Token | Hex | Usage |
|---|---|---|
| Background | #F5F5F7 | Main background |
| Surface | #FFFFFF | Cards and panels |
| Surface Secondary | #F0F0F2 | Secondary sections |
| Surface Elevated | #FFFFFF | Dialog and popover |
| Text Primary | #1D1D1F | Main text |
| Text Secondary | #6E6E73 | Supporting text |
| Text Tertiary | #98989D | Muted information |
| Border | #E5E5EA | Dividers and borders |
| Separator | #D1D1D6 | Strong separators |
| Accent | #635BDB | Primary accent |
| Accent Hover | #5149C6 | Hover state |
| Accent Subtle | #EFEEFF | Accent background |
| Success | #248A55 | Success status |
| Warning | #B7791F | Warning status |
| Danger | #D93036 | Error and destructive status |
| Info | #2673C9 | Information status |

## 3.2 Dark Mode Palette

| Token | Hex | Usage |
|---|---|---|
| Background | #000000 | Main background |
| Surface | #1C1C1E | Cards and panels |
| Surface Secondary | #2C2C2E | Secondary sections |
| Surface Elevated | #3A3A3C | Dialog and popover |
| Text Primary | #F5F5F7 | Main text |
| Text Secondary | #AEAEB2 | Supporting text |
| Text Tertiary | #8E8E93 | Muted information |
| Border | #38383A | Dividers and borders |
| Separator | #48484A | Strong separators |
| Accent | #A49BFF | Primary accent |
| Accent Hover | #B9B2FF | Hover state |
| Accent Subtle | #292541 | Accent background |
| Success | #30D158 | Success status |
| Warning | #FFD60A | Warning status |
| Danger | #FF453A | Error and destructive status |
| Info | #64A8FF | Information status |

## 3.3 Color Rules

- Gunakan warna netral sebagai mayoritas tampilan.
- Accent hanya digunakan untuk interaksi dan elemen penting.
- Jangan memberikan warna berbeda pada setiap card.
- Jangan menggunakan gradient sebagai dekorasi default.
- Jangan menggunakan pure white untuk seluruh permukaan Dark Mode.
- Jangan menggunakan pure black pada semua permukaan Light Mode.
- Status warna harus tetap memiliki makna yang sama pada kedua tema.
- Pastikan kontras teks dan background dapat dibaca dengan baik.

---

# 4. Theme Architecture

Dark Mode dan Light Mode harus menggunakan satu sistem design token.

Jangan membuat dua implementasi komponen yang berbeda untuk setiap tema.

## 4.1 Theme Modes

Sediakan tiga pilihan pengaturan:

- Light
- Dark
- System

System mengikuti preferensi sistem operasi pengguna.

## 4.2 Theme Behavior

1. Theme harus diterapkan secara konsisten pada seluruh halaman.
2. Perubahan tema harus berlangsung tanpa reload halaman.
3. Preferensi pengguna harus tersimpan.
4. Pada pilihan System, perubahan preferensi OS harus dapat diikuti.
5. Hindari flash of incorrect theme saat initial rendering.
6. Semua komponen harus menggunakan semantic tokens.
7. Jangan melakukan hardcode warna tema pada komponen individual.

## 4.3 Semantic CSS Variables

Gunakan pendekatan CSS variables.

Contoh struktur:

```css
:root {
  color-scheme: light;

  --background: #F5F5F7;
  --surface: #FFFFFF;
  --surface-secondary: #F0F0F2;
  --surface-elevated: #FFFFFF;

  --text-primary: #1D1D1F;
  --text-secondary: #6E6E73;
  --text-tertiary: #98989D;

  --border: #E5E5EA;
  --separator: #D1D1D6;

  --accent: #635BDB;
  --accent-hover: #5149C6;
  --accent-subtle: #EFEEFF;

  --success: #248A55;
  --warning: #B7791F;
  --danger: #D93036;
  --info: #2673C9;
}

.dark {
  color-scheme: dark;

  --background: #000000;
  --surface: #1C1C1E;
  --surface-secondary: #2C2C2E;
  --surface-elevated: #3A3A3C;

  --text-primary: #F5F5F7;
  --text-secondary: #AEAEB2;
  --text-tertiary: #8E8E93;

  --border: #38383A;
  --separator: #48484A;

  --accent: #A49BFF;
  --accent-hover: #B9B2FF;
  --accent-subtle: #292541;

  --success: #30D158;
  --warning: #FFD60A;
  --danger: #FF453A;
  --info: #64A8FF;
}
```

Seluruh komponen harus menggunakan variabel tersebut, bukan nilai HEX secara langsung.

---

# 5. Typography System

Gunakan typography yang sederhana, modern, dan mudah dibaca.

## 5.1 Font Family

Prioritas:

```css
font-family:
  -apple-system,
  BlinkMacSystemFont,
  "SF Pro Display",
  "SF Pro Text",
  "Inter",
  sans-serif;
```

Gunakan font yang tersedia secara legal dan pastikan fallback berjalan pada Windows, Android, dan browser lain.

Jangan mengasumsikan SF Pro tersedia pada semua perangkat.

## 5.2 Typography Scale

| Style | Size | Weight |
|---|---:|---:|
| Display | 36px | 700 |
| H1 | 30px | 650 |
| H2 | 24px | 600 |
| H3 | 20px | 600 |
| H4 | 17px | 600 |
| Body Large | 16px | 400 |
| Body | 14px | 400 |
| Body Small | 13px | 400 |
| Caption | 12px | 400 |
| Micro | 11px | 500 |

## 5.3 Typography Rules

- Gunakan font weight secara proporsional.
- Jangan menggunakan bold pada semua elemen.
- Hindari terlalu banyak variasi font size dalam satu halaman.
- Gunakan line-height yang nyaman.
- Gunakan tabular numerals untuk data keuangan.
- Angka statistik harus mudah dipindai.
- Hindari teks abu-abu dengan kontras terlalu rendah.

---

# 6. Spacing & Layout System

Gunakan spacing scale yang konsisten.

| Token | Value |
|---|---:|
| 2XS | 4px |
| XS | 8px |
| SM | 12px |
| MD | 16px |
| LG | 24px |
| XL | 32px |
| 2XL | 40px |
| 3XL | 48px |
| 4XL | 64px |

## Layout Rules

- Gunakan whitespace untuk memisahkan kelompok informasi.
- Hindari card yang terlalu rapat.
- Hindari padding yang terlalu besar pada layar kecil.
- Gunakan max-width pada konten desktop.
- Jangan membuat seluruh halaman menjadi satu card besar.
- Gunakan alignment yang konsisten.

---

# 7. Shape, Border & Elevation

## 7.1 Border Radius

| Component | Radius |
|---|---:|
| Small Button | 8px |
| Input | 10px |
| Card | 14px |
| Modal | 18px |
| Sheet | 20px |
| Large Container | 20px |
| Pill | 999px |

Hindari membuat semua komponen berbentuk kapsul.

## 7.2 Border

Gunakan border tipis dan subtle.

Border harus membantu membedakan elemen, bukan menjadi dekorasi.

## 7.3 Shadow

Gunakan shadow secara minimal.

Light Mode:
- Shadow sangat halus.
- Hindari shadow gelap yang tebal.

Dark Mode:
- Prioritaskan perbedaan surface dan border.
- Jangan mengandalkan shadow untuk membedakan permukaan.

Hindari:
- Neon shadow.
- Colored shadow.
- Multiple shadow layers.
- Glow effects.

---

# 8. Component Design System

Seluruh komponen harus menggunakan sistem visual yang konsisten.

## 8.1 Buttons

Variants:

- Primary
- Secondary
- Tertiary
- Destructive
- Ghost
- Icon Button

Rules:
- Tinggi tombol konsisten.
- Label jelas.
- Icon hanya digunakan jika membantu pemahaman.
- Hover dan pressed state harus terlihat.
- Disabled state harus jelas.
- Loading state tidak boleh mengubah ukuran tombol secara drastis.

## 8.2 Cards

Gunakan card hanya jika ada kebutuhan untuk mengelompokkan informasi.

Jenis:

- Summary Card
- Data Card
- Feature Card
- Action Card
- Empty State Card

Rules:
- Hindari dekorasi berlebihan.
- Gunakan background surface.
- Border subtle.
- Shadow minimal.
- Gunakan spacing konsisten.
- Jangan memasukkan terlalu banyak informasi dalam satu card.

## 8.3 Forms

- Label harus jelas.
- Placeholder bukan pengganti label.
- Validation message muncul dekat field terkait.
- Error menggunakan warna danger.
- Focus state harus terlihat.
- Touch target nyaman untuk perangkat mobile.
- Input tidak boleh tertutup keyboard.

## 8.4 Dialog & Sheet

Desktop:
- Modal terpusat.
- Lebar sesuai kebutuhan konten.

Mobile:
- Gunakan bottom sheet jika sesuai dengan konteks.
- Perhatikan safe area.
- Pastikan konten dapat di-scroll.
- Tombol utama mudah dijangkau.

## 8.5 Tables

Desktop:
- Gunakan tabel dengan alignment konsisten.
- Header dapat dibedakan secara subtle.
- Angka rata kanan jika sesuai.

Mobile:
- Jangan memaksakan tabel desktop dalam layar kecil.
- Gunakan card list atau horizontal scrolling jika memang dibutuhkan.
- Jangan menghilangkan informasi penting.

---

# 9. Navigation System

NexAI menggunakan tiga kategori workspace:

- Marketing
- User Workspace
- Admin Workspace

Ketiganya harus memiliki identitas visual yang konsisten, tetapi navigasi disesuaikan dengan kebutuhan masing-masing.

## 9.1 User Category Navigation

Home merupakan Category Launcher.

Kategori:

1. Finance
2. Produktif
3. Kolaborasi
4. Privasi
5. Travel
6. Wishlist
7. Agenda

Home tidak boleh menampilkan semua subfitur secara bersamaan.

Setelah pengguna memilih kategori, tampilkan navigasi subkategori sesuai kategori yang sedang aktif.

## 9.2 Mobile Navigation

- Gunakan bottom navigation yang sederhana.
- Jangan menampilkan seluruh subfitur pada bottom navigation.
- Tampilkan navigasi subkategori setelah pengguna masuk ke kategori.
- Gunakan active indicator yang subtle.
- Pertahankan ruang untuk konten utama.

## 9.3 Tablet Navigation

- Gunakan navigation rail atau sidebar compact.
- Subkategori menggunakan tab atau menu sekunder.
- Jangan sekadar memperbesar layout mobile.
- Manfaatkan ruang layar secara proporsional.

## 9.4 Desktop Navigation

- Gunakan sidebar permanen atau collapsible.
- Konten utama memiliki max-width yang sesuai.
- Navbar berisi elemen yang benar-benar diperlukan.
- Jangan memenuhi header dengan terlalu banyak tombol.

---

# 10. Responsive Design

Gunakan pendekatan device-specific yang sudah diterapkan NexAI.

## Mobile

Fokus:
- Touch interaction.
- Reachability.
- Content priority.
- Vertical scrolling.
- Safe area.
- Bottom navigation.

## Tablet

Fokus:
- Adaptive navigation.
- Multi-column layout.
- Efficient screen utilization.
- Comfortable spacing.
- Landscape and portrait support.

## Desktop

Fokus:
- Information density.
- Workspace navigation.
- Multi-panel layout.
- Keyboard interaction.
- Efficient workflows.

Jangan membuat mobile, tablet, dan desktop terlihat seperti tiga aplikasi yang berbeda.

Ketiganya harus mempertahankan satu visual identity.

---

# 11. Motion & Interaction

Gunakan animasi yang subtle dan fungsional.

| Interaction | Duration |
|---|---:|
| Hover | 120ms |
| Button Press | 100ms |
| Dropdown | 160ms |
| Modal | 200ms |
| Page Transition | 200ms |

Rules:

- Gunakan easing yang natural.
- Hindari animasi berlebihan.
- Hindari parallax dekoratif.
- Jangan menggunakan animasi untuk elemen yang tidak memerlukannya.
- Hormati prefers-reduced-motion.
- Pastikan animasi tidak mengganggu interaksi.

---

# 12. Iconography

Gunakan Lucide Icons sebagai sistem ikon utama NexAI.

Rules:

- Gunakan stroke style yang konsisten.
- Default stroke width 1.75–2.
- Hindari mencampurkan banyak icon library.
- Jangan menggunakan emoji sebagai pengganti ikon UI.
- Gunakan ukuran ikon secara konsisten.
- Ikon harus mudah dikenali.

Ukuran:

| Usage | Size |
|---|---:|
| Small | 14px |
| Default | 18px |
| Medium | 20px |
| Large | 24px |
| Feature | 28px |

---

# 13. Category Visual Identity

Setiap kategori boleh memiliki accent identity pendukung, tetapi tetap menggunakan neutral surface dan primary accent NexAI.

| Category | Supporting Accent |
|---|---|
| Finance | Emerald |
| Produktif | Blue |
| Kolaborasi | Indigo |
| Privasi | Slate |
| Travel | Teal |
| Wishlist | Rose |
| Agenda | Amber |

Warna kategori hanya digunakan pada:
- Small icon indicator.
- Category label.
- Selected navigation state.
- Small contextual indicator.

Jangan mewarnai seluruh background halaman berdasarkan kategori.

---

# 14. Accessibility

Seluruh komponen harus memperhatikan:

- WCAG 2.2 AA sebagai target kontras.
- Keyboard navigation.
- Visible focus indicator.
- Semantic HTML.
- Accessible labels.
- Screen reader compatibility.
- Minimum touch target 44x44px sebagai standar desain.
- Reduced motion.
- Clear error feedback.

Jangan mengorbankan accessibility demi tampilan minimalis.

---

# 15. Implementation Rules

## 15.1 Single Design Language

Seluruh modul harus mengikuti design system yang sama.

Jangan membuat design token khusus pada setiap fitur tanpa alasan yang kuat.

## 15.2 Theme Consistency

Semua komponen wajib mendukung:

- Light Mode.
- Dark Mode.
- System Mode.

Tidak boleh ada komponen yang hanya berfungsi pada satu tema.

## 15.3 No Hardcoded Theme Colors

Jangan menggunakan warna hardcoded di komponen individual.

Gunakan semantic CSS variables atau token yang telah disediakan.

## 15.4 No Unnecessary Dependencies

Jangan menambahkan dependency UI baru jika kebutuhan dapat diselesaikan menggunakan komponen yang sudah tersedia.

## 15.5 Preserve Existing Architecture

Implementasi design system harus mengikuti arsitektur folder NexAI yang sudah ada.

Jangan memindahkan komponen, mengubah routing, atau mengubah business logic hanya demi menerapkan desain.

---

# 16. Anti-Patterns

Dilarang menggunakan pendekatan berikut sebagai default:

- Excessive glassmorphism.
- Excessive gradient.
- Neon effects.
- Heavy shadows.
- Excessive rounded cards.
- Excessive colored containers.
- Decorative illustrations tanpa fungsi.
- Excessive animations.
- Unnecessary borders.
- Too many dashboard widgets.
- Inconsistent typography.
- Inconsistent spacing.
- Different visual styles between modules.
- Overcrowded navigation.
- Low contrast text.

---

# 17. Design Quality Checklist

Sebelum menyelesaikan implementasi, pastikan:

## Visual

- [ ] Desain terlihat clean dan minimal.
- [ ] Typography konsisten.
- [ ] Spacing konsisten.
- [ ] Border dan shadow tidak berlebihan.
- [ ] Tidak ada dekorasi yang tidak diperlukan.

## Theme

- [ ] Light Mode berjalan dengan baik.
- [ ] Dark Mode berjalan dengan baik.
- [ ] System Mode berjalan dengan baik.
- [ ] Tidak ada warna hardcoded yang merusak tema.
- [ ] Tidak ada flash of incorrect theme.
- [ ] Semua dialog, dropdown, dan popover mendukung kedua tema.

## Responsive

- [ ] Mobile optimal.
- [ ] Tablet optimal.
- [ ] Desktop optimal.
- [ ] Tidak ada horizontal overflow yang tidak disengaja.
- [ ] Navigasi konsisten.
- [ ] Touch target nyaman.

## Interaction

- [ ] Hover state tersedia pada perangkat yang mendukung.
- [ ] Active state jelas.
- [ ] Focus state jelas.
- [ ] Disabled state jelas.
- [ ] Loading state konsisten.
- [ ] Error state mudah dipahami.

## Consistency

- [ ] Finance menggunakan design system yang sama.
- [ ] Produktif menggunakan design system yang sama.
- [ ] Kolaborasi menggunakan design system yang sama.
- [ ] Privasi menggunakan design system yang sama.
- [ ] Travel menggunakan design system yang sama.
- [ ] Wishlist menggunakan design system yang sama.
- [ ] Agenda menggunakan design system yang sama.

---

# 18. Final Design Direction

NexAI OS harus memiliki karakter visual:

**Minimal, Calm, Precise, Professional.**

Gunakan prinsip:

- Less decoration, more clarity.
- Less color, better hierarchy.
- Less complexity, better usability.
- Consistent components, unified experience.

Hasil akhir harus terasa seperti sebuah personal operating system modern yang dirancang dengan perhatian terhadap detail.

Bukan sekadar dashboard SaaS generik.

**NexAI OS — One workspace. Every part of life.**