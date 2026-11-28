export default async function handler(req, res) {
    // CORS — autoriser les sites CTF à appeler ce proxy
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(200).end();

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Méthode non autorisée' });
    }

    // Secrets lus depuis les variables d'environnement (jamais exposés)
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID  = process.env.TELEGRAM_CHAT_ID;

    try {
        const { step, ip, alias, whatsapp, flag } = req.body;

        // Construire le message envoyé au bot Telegram
        const lines = [
            `TRACK|${ip}|${step}`,
            ``,
            `🏁 *CTF Signal reçu*`,
            `📍 Étape : *${step}*`,
            `🌐 IP : \`${ip}\``,
        ];
        if (alias)    lines.push(`🕵️ Pseudo : *${alias}*`);
        if (whatsapp)  lines.push(`📱 WhatsApp : ${whatsapp}`);
        if (flag)      lines.push(`🔑 Flag : \`${flag}\``);
        lines.push(`⏱️ Heure : ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Abidjan' })}`);

        const text = lines.join('\n');

        const tgResponse = await fetch(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: CHAT_ID,
                    text: text,
                    parse_mode: 'Markdown'
                })
            }
        );

        const tgData = await tgResponse.json();
        res.status(200).json({ ok: true, telegram: tgData });
    } catch (error) {
        console.error('Erreur track.js:', error);
        res.status(500).json({ error: 'Erreur serveur proxy' });
    }
}
