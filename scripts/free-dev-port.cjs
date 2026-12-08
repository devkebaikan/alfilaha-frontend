#!/usr/bin/env node
/**
 * Bebaskan port dev server dari proses `vite` lama milik proyek ini.
 *
 * Latar belakang: vite.config.js memakai `strictPort: true`, jadi kalau port
 * masih dipegang dev server lama, `npm run dev` langsung gagal dengan
 * "Port 5173 is already in use" padahal prosesnya cuma tertinggal.
 *
 * Script ini SENGAJA hanya menghentikan proses yang:
 *   1. sedang LISTEN di port tersebut, DAN
 *   2. command line-nya mengandung "vite", DAN
 *   3. working directory-nya berada di dalam folder proyek ini.
 *
 * Proses lain (mis. aplikasi lain yang kebetulan memakai port sama) tidak
 * disentuh; script akan berhenti dengan pesan yang jelas.
 *
 * Tanpa dependensi eksternal: memakai /proc (Linux).
 */
const fs = require('fs')
const path = require('path')

const projectRoot = (() => {
  const resolved = path.resolve(__dirname, '..')
  try {
    return fs.realpathSync(resolved) // samakan dengan /proc/<pid>/cwd yang sudah realpath
  } catch {
    return resolved
  }
})()
const port = Number(process.argv[2] || process.env.PORT || 5173)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Kumpulan inode socket yang sedang LISTEN di port tertentu. */
function listeningInodes(targetPort) {
  const inodes = new Set()
  for (const file of ['/proc/net/tcp', '/proc/net/tcp6']) {
    let data
    try {
      data = fs.readFileSync(file, 'utf8')
    } catch {
      continue // bukan Linux / /proc tidak tersedia
    }
    for (const line of data.split('\n').slice(1)) {
      const cols = line.trim().split(/\s+/)
      if (cols.length < 10) continue
      const localPort = parseInt(cols[1].split(':')[1], 16)
      // cols[3] === '0A' artinya socket dalam status LISTEN.
      if (localPort === targetPort && cols[3] === '0A') inodes.add(cols[9])
    }
  }
  return inodes
}

/** Cari PID pemilik inode socket. */
function pidsForInodes(inodes) {
  const pids = new Set()
  if (inodes.size === 0) return pids

  let entries
  try {
    entries = fs.readdirSync('/proc')
  } catch {
    return pids
  }

  for (const pid of entries) {
    if (!/^\d+$/.test(pid)) continue
    let fds
    try {
      fds = fs.readdirSync(`/proc/${pid}/fd`)
    } catch {
      continue // proses milik user lain / sudah selesai
    }
    for (const fd of fds) {
      let link
      try {
        link = fs.readlinkSync(`/proc/${pid}/fd/${fd}`)
      } catch {
        continue
      }
      const match = link.match(/^socket:\[(\d+)\]$/)
      if (match && inodes.has(match[1])) {
        pids.add(Number(pid))
        break
      }
    }
  }
  return pids
}

function cmdline(pid) {
  try {
    return fs
      .readFileSync(`/proc/${pid}/cmdline`, 'utf8')
      .split('\0')
      .filter(Boolean)
      .join(' ')
  } catch {
    return ''
  }
}

function isProjectVite(pid) {
  const cmd = cmdline(pid)
  if (!/vite/i.test(cmd)) return false
  try {
    const cwd = fs.readlinkSync(`/proc/${pid}/cwd`)
    if (cwd === projectRoot || cwd.startsWith(projectRoot + path.sep)) return true
  } catch {
    // fallback ke command line di bawah
  }
  return cmd.includes(projectRoot)
}

function portInUse(targetPort) {
  return pidsForInodes(listeningInodes(targetPort)).size > 0
}

async function waitUntilFree(targetPort, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (!portInUse(targetPort)) return true
    await sleep(100)
  }
  return !portInUse(targetPort)
}

async function main() {
  const inodes = listeningInodes(port)
  if (inodes.size === 0) return // port bebas, lanjut start vite

  const pids = [...pidsForInodes(inodes)]
  if (pids.length === 0) return // tidak bisa memetakan PID; biar vite yang menangani

  const own = pids.filter(isProjectVite)
  const foreign = pids.filter((pid) => !own.includes(pid))

  for (const pid of own) {
    console.log(
      `[dev] Port ${port} masih dipakai dev server lama (PID ${pid}). Menghentikannya...`,
    )
    try {
      process.kill(pid, 'SIGTERM')
    } catch {
      // sudah berhenti
    }
  }

  if (own.length > 0) {
    const free = await waitUntilFree(port, 3000)
    if (!free) {
      for (const pid of own) {
        try {
          process.kill(pid, 'SIGKILL')
        } catch {
          // sudah berhenti
        }
      }
      await waitUntilFree(port, 2000)
    }
    console.log(`[dev] Port ${port} sudah dibebaskan.`)
  }

  if (foreign.length > 0) {
    console.error(`[dev] Port ${port} dipakai proses lain (bukan dev server proyek ini):`)
    for (const pid of foreign) console.error(`  PID ${pid}: ${cmdline(pid) || '(tidak diketahui)'}`)
    console.error(
      `[dev] Hentikan proses tersebut, atau jalankan di port lain: npm run dev -- --port ${port + 1}`,
    )
    process.exit(1)
  }
}

main().catch((error) => {
  // Kegagalan di sini tidak boleh menghalangi dev server; biarkan vite
  // melaporkan sendiri kalau port memang tidak bisa dipakai.
  console.warn(`[dev] Pemeriksaan port dilewati: ${error.message}`)
})
