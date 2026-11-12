#!/usr/bin/env python3
"""
Script untuk menambahkan padding top pada SEMUA halaman non-Ekosistem
dengan menambahkan wrapper div.page-top-spacing
"""
import re
import os

# Daftar file yang HARUS diupdate (NON-Ekosistem)
FILES_TO_FIX = [
    'src/Pages/InnerPage/AboutInner/AboutInner.jsx',
    'src/Pages/InnerPage/ServiceInner/ServiceInner.jsx',
    'src/Pages/InnerPage/ContactInner/ContactInner.jsx',
    'src/Pages/InnerPage/BlogGrid/BlogGrid.jsx',
    'src/Pages/InnerPage/BlogList/BlogList.jsx',
    'src/Pages/InnerPage/BlogDetails/BlogDetails.jsx',
    'src/Pages/InnerPage/EventInner/EventInner.jsx',
    'src/Pages/InnerPage/EventDetails/EventDetails.jsx',
    'src/Pages/InnerPage/GaleriFull/GaleriFull.jsx',
    'src/Pages/InnerPage/CekTanaman/CekTanaman.jsx',
    'src/Pages/InnerPage/DonationInner/DonationInner.jsx',
    'src/Pages/InnerPage/KubusAlfilaha/KubusAlfilaha.jsx',
    'src/Pages/InnerPage/PesanTempat/PesanTempatBaru.jsx',
    'src/Pages/InnerPage/PaketWisata/PaketWisata.jsx',
    'src/Pages/InnerPage/ServiceDetails/ServiceDetails.jsx',
    'src/Pages/InnerPage/ServiceDetails/ServiceDetails2.jsx',
    'src/Pages/InnerPage/ServiceDetails/ServiceDetails3.jsx',
    'src/Pages/InnerPage/ServiceDetails/ServiceDetails4.jsx',
    'src/Pages/InnerPage/ServiceDetails/ServiceDetails5.jsx',
    'src/Pages/InnerPage/ServiceDetails/ServiceDetails6.jsx',
    'src/Pages/InnerPage/ServiceDetails/DynamicServiceDetails.jsx',
    'src/Pages/InnerPage/ProjectInner/ProjectInner.jsx',
    'src/Pages/InnerPage/ProjectDetails/ProjectDetails.jsx',
    'src/Pages/InnerPage/TeamInner/TeamInner.jsx',
    'src/Pages/InnerPage/PricingInner/PricingInner.jsx',
    'src/Pages/InnerPage/Appointment/AppointmentInner.jsx',
    'src/Pages/InnerPage/TestimonialInner/TestimonialInner.jsx',
    'src/Pages/InnerPage/Faq/Accordion/FaqInner.jsx',
    'src/Pages/InnerPage/Search/Search.jsx',
]

def fix_spacing(file_path):
    """Tambahkan wrapper div.page-top-spacing jika belum ada"""
    if not os.path.exists(file_path):
        print(f"❌ File tidak ada: {file_path}")
        return False
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Cek apakah sudah ada page-top-spacing
    if 'page-top-spacing' in content:
        # Pastikan sudah di posisi yang benar (setelah return (<>)
        if re.search(r'return\s*\(\s*<>\s*<div className="page-top-spacing">', content):
            print(f"✅ Sudah OK: {file_path}")
            return False
    
    # Pattern: return ( <> ... </> );
    # Kita akan wrap semua konten antara <> dan </> dengan div.page-top-spacing
    pattern = r'(return\s*\(\s*<>\s*)(.*?)(</>\s*\);)'
    
    def replacer(match):
        prefix = match.group(1)
        body = match.group(2).strip()
        suffix = match.group(3)
        
        # Skip jika sudah ada wrapper
        if '<div className="page-top-spacing">' in body:
            return match.group(0)
        
        # Tambahkan wrapper
        return f'{prefix}\n      <div className="page-top-spacing">\n        {body}\n      </div>\n      {suffix}'
    
    new_content = re.sub(pattern, replacer, content, flags=re.DOTALL)
    
    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"✅ FIXED: {file_path}")
        return True
    else:
        print(f"⚠️  Tidak berubah: {file_path}")
        return False

def main():
    os.chdir('/home/fauzan/alfilaha-react')
    
    print("=" * 70)
    print("FIXING PADDING TOP - MENAMBAHKAN WRAPPER DIV")
    print("=" * 70)
    
    fixed = 0
    for fpath in FILES_TO_FIX:
        if fix_spacing(fpath):
            fixed += 1
    
    print("\n" + "=" * 70)
    print(f"✅ Total diperbaiki: {fixed} file")
    print("=" * 70)

if __name__ == "__main__":
    main()
