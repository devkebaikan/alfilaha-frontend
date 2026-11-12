#!/usr/bin/env python3
import re

# Read file
with open('src/Pages/AlfilahaAdmin/AlfilahaAdmin.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add FiHeart import
content = re.sub(
    r'(  FiMoon,\n)',
    r'\1  FiHeart,\n',
    content,
    count=1
)

# 2. Add DonasiManager lazy import after LokasiManager
content = re.sub(
    r'(const LokasiManager = lazy\(\(\) => import\("\.\/Tabs\/LokasiManager\/LokasiManager"\)\);)\n',
    r'\1\nconst LayananUsahaManager = lazy(() => import("./Tabs/LayananUsaha/LayananUsahaManager"));\nconst DonasiManager = lazy(() => import("./Tabs/Donasi/DonasiManager"));\nconst InventarisManager = lazy(() => import("./Tabs/Inventaris/InventarisManager"));\n',
    content,
    count=1
)

# 3. Add donasi & inventaris to NAMA_TAB
content = re.sub(
    r'(  users: "Akun Internal",)\n(\};)',
    r'\1\n  donasi: "Manajemen Donasi",\n  inventaris: "Inventaris",\n\2',
    content,
    count=1
)

# 4. Add Donasi menu item in sidebar (after Pendaftaran)
sidebar_insert = '''          <SidebarItem
            collapsed={isSidebarCollapsed}
            Icon={FiHeart}
            label="Donasi"
            active={activeTab === "donasi"}
            onClick={() => onTabChange("donasi")}
          />
'''

content = re.sub(
    r'(          <SidebarItem\n            collapsed=\{isSidebarCollapsed\}\n            Icon=\{FiUsers\}\n            label="Pendaftaran"\n            active=\{activeTab === "pendaftaran"\}\n            onClick=\{\(\) => onTabChange\("pendaftaran"\)\}\n          />\n)',
    r'\1' + sidebar_insert,
    content,
    count=1
)

# 5. Add breadcrumb title
content = re.sub(
    r'(\{activeTab === "pendaftaran" && "Pendaftaran Santri"\})\n',
    r'\1\n                {activeTab === "donasi" && "Manajemen Donasi"}\n',
    content,
    count=1
)

# 6. Add routing
content = re.sub(
    r'(\{activeTab === "pendaftaran" && <PendaftaranManager />\})\n',
    r'\1\n            {activeTab === "donasi" && <DonasiManager />}\n',
    content,
    count=1
)

# Write back
with open('src/Pages/AlfilahaAdmin/AlfilahaAdmin.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ File berhasil diupdate!")
