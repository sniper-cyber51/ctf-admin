export default async function handler(req, res) {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.status(200).end();

    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

    try {
        const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates`);
        const data = await response.json();
        res.status(200).json(data);
    } catch (error) {
        console.error('Erreur updates.js:', error);
        res.status(500).json({ error: 'Impossible de lire Telegram' });
    }
}
