#!/usr/bin/env python3
"""
Script untuk menghilangkan badge/subtitle kecil dari halaman InnerPage
Akan menghapus elemen <h5> dengan subTitleShape dan mengubah mt-5 jadi mt-0 pada h1
"""

import re
import os
from pathlib import Path

def remove_subtitle_badges(file_path):
    """Remove subtitle badge (h5 with subTitleShape) from a JSX file"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_content = content
    
    # Pattern untuk menghapus h5 dengan subTitleShape (multi-line)
    # Contoh yang akan dihapus:
    # <h5 className="...">
    #   <img ... src={subTitleShape} ... />
    #   SOME TEXT
    # </h5>
    
    pattern1 = r'<h5[^>]*?>\s*<img[^>]*?src=\{subTitleShape\}[^>]*?/>\s*[A-Z &]+\s*</h5>\s*'
    content = re.sub(pattern1, '', content, flags=re.DOTALL)
    
    # Juga hapus variasi dengan decoding async loading lazy
    pattern2 = r'<h5[^>]*?>\s*<img[^>]*?subTitleShape[^>]*?>\s*[A-Z &]+\s*</h5>\s*'
    content = re.sub(pattern2, '', content, flags=re.DOTALL)
    
    # Ubah mt-5 menjadi mt-0 atau hapus mt-5 pada h1 yang langsung setelah penghapusan h5
    content = re.sub(r'(<h1[^>]*?text-HeadingColor-0[^>]*?)\s+mt-5', r'\1', content)
    
    if content != original_content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    return False

def main():
    """Process all JSX files in InnerPage directory"""
    inner_page_dir = Path('src/Pages/InnerPage')
    
    # Exclude Ekosistem pages (Tanaman, Peternakan, Kelas)
    exclude_files = [
        'KoleksiTanaman.jsx',
        'KoleksiTernak.jsx', 
        'KoleksiKelas.jsx',
        'LayananGrid.jsx'  # Keep this one too
    ]
    
    modified_count = 0
    
    for jsx_file in inner_page_dir.rglob('*.jsx'):
        if jsx_file.name in exclude_files:
            print(f"⏭️  Skipped (Ekosistem): {jsx_file}")
            continue
            
        if remove_subtitle_badges(jsx_file):
            print(f"✅ Modified: {jsx_file}")
            modified_count += 1
        else:
            print(f"⚪ No changes: {jsx_file}")
    
    print(f"\n🎉 Modified {modified_count} files")

if __name__ == '__main__':
    main()
