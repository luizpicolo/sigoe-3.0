import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestWaWebVersion } from "@whiskeysockets/baileys"
import qrcode from "qrcode-terminal"
import { padronize_phone_number } from "./helpers" 

let socket
let tentativas = 0

async function obterVersaoWhatsApp() {
  try {
    const { version, isLatest } = await fetchLatestWaWebVersion()
    console.log(`Versão do WhatsApp Web: ${version.join(".")} (mais recente: ${isLatest})`)
    return version
  } catch (err) {
    console.warn("Não foi possível obter a versão do WhatsApp Web; usando a padrão do Baileys.", err)
    return undefined
  }
}

export async function iniciarWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState("./auth_info")
  const version = await obterVersaoWhatsApp()

  socket = makeWASocket({ auth: state, ...(version && { version }) })
  socket.ev.on("creds.update", saveCreds)

  socket.ev.on("connection.update", ({ connection, qr, lastDisconnect }) => {
    if (qr) {
      qrcode.generate(qr, { small: true })
    }

    if (connection === "open") {
      tentativas = 0
      console.log("WhatsApp conectado.")
    }

    if (connection === "close") {
      const erro = lastDisconnect?.error
      const codigo = erro?.output?.statusCode
      console.error(`Conexão encerrada (código ${codigo}): ${erro?.message}`, erro?.data ?? "")

      if (codigo === DisconnectReason.loggedOut) {
        console.error("Sessão encerrada pelo WhatsApp. Apague a pasta auth_info e leia o QR code novamente.")
        return
      }

      tentativas += 1
      const espera = Math.min(1000 * 2 ** tentativas, 60000)
      console.log(`Reconectando em ${espera / 1000}s (tentativa ${tentativas})...`)
      setTimeout(iniciarWhatsApp, espera)
    }
  })
}

export async function enviarMensagem(to, message) {
  return socket.sendMessage(`${padronize_phone_number(to)}@s.whatsapp.net`, { text: message })
}