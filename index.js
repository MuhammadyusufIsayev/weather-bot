const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const TELEGRAM_TOKEN = '8018721484:AAEW8cg_baUnvt1P41UYRf73-_-Ev1ZoxyQ';
const WEATHERBIT_API = '9fccdc5490dc46aeab60454a2bc4f24b';

const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

// Shahar ro'yxati (xohlasang kengaytirib beraman)
const cities = ['Tashkent', 'Samarkand', 'Bukhara', 'Andijan', 'Fergana', 'Namangan', 'Qarshi', 'Nukus', 'Jizzakh'];

// AQI status funksiyasi
function getAQIStatus(aqi) {
    if (aqi <= 50) return "🟢 Yaxshi — havo toza.";
    if (aqi <= 100) return "🟡 O‘rtacha — sezuvchanlar ehtiyot bo‘lsin.";
    if (aqi <= 150) return "🟠 Noqulay — astmatiklar uchun xavfli.";
    if (aqi <= 200) return "🔴 Yomon — ochiq havoda kamroq bo‘ling.";
    if (aqi <= 300) return "🟣 Juda yomon — tashqariga chiqish tavsiya etilmaydi.";
    return "🟤 Xavfli — sog‘liq uchun zararli.";
}

// /start komandasi
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;

    const keyboard = cities.map(city => [{ text: city, callback_data: city }]);

    bot.sendMessage(chatId, '🌍 Shaharingizni tanlang:', {
        reply_markup: {
            inline_keyboard: keyboard
        }
    });
});

// Tugma bosilganda
bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const city = query.data;

    try {
        const weatherRes = await axios.get(
            `https://api.weatherbit.io/v2.0/current?city=${encodeURIComponent(city)}&key=${WEATHERBIT_API}&include=air_quality`
        );

        if (!weatherRes.data.data.length) {
            return bot.sendMessage(chatId, '❌ Shahar topilmadi. Boshqatdan tanlang.');
        }

        const w = weatherRes.data.data[0];
        const aqi = w.aqi;
        const aqiStatus = getAQIStatus(aqi);

        const message = `
🌆 *Shahar:* ${w.city_name}, ${w.country_code}

🌡 *Harorat:* ${w.temp}°C  
🤔 *Sezilishi:* ${w.app_temp}°C  
🌤 *Ob-havo:* ${w.weather.description}

💧 *Namlik:* ${w.rh}%  
💨 *Shamol:* ${w.wind_spd} m/s  
☁️ *Bulutlilik:* ${w.clouds}%

🌫 *Ko‘rinish masofasi:* ${w.vis} km  
🔽 *Bosim:* ${w.pres} mb  
🔆 *UV indeksi:* ${w.uv}

🌅 *Quyosh chiqishi:* ${w.sunrise}  
🌇 *Quyosh botishi:* ${w.sunset}

🌫 *Havo sifati (AQI):* ${aqi}  
${aqiStatus}
        `;

        bot.sendMessage(chatId, message, { parse_mode: "Markdown" });

    } catch (err) {
        console.error(err.response ? err.response.data : err);
        bot.sendMessage(chatId, '⚠️ Xatolik yuz berdi. Qaytadan urinib ko‘ring.');
    }
});
