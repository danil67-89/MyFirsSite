const http = require("http");
const fs = require("fs");
const path = require("path");
const envResult = 
require("dotenv").config({
    path: path.join(__dirname, ".env") 
});
console.log("Путь к .env:",
    path.join(__dirname, ".env"));
    console.log("Ошибка dotenv:",
   envResult.error );
   console.log("RESEND_API_KEY найден:", !!
  process.env.RESEND_API_KEY );
console.log("RESEND_API_KEY найден:", !! process.env.RESEND_API_KEY);
const { Resend } = require("resend");
const resend = new Resend(process.env.RESEND_API_KEY);
const server = http.createServer((req, res) => {
res.setHeader("Access-Control-Allow-Origin", "*");
res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
res.setHeader("Access-Control-Allow-Headers", "Content-Type");
if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
}

if (req.method === "POST" && req.url === "/contact") {
    let body = "";

    req.on("data", (chunk) => {
        body += chunk;
    });

    req.on("end", async () => {
        const data = new URLSearchParams(body);

        const name = data.get("name");
        const email = data.get("email");
        const message = data.get("message");

        if (!name || !email || !message) {
            res.writeHead(400, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            res.end("Заполни все поля!");
            return;
        }

        if (message.length > 1000) {
            res.writeHead(400, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            res.end("Сообщение слишком длинное!");
            return;
        }

        const text = `Имя: ${name}
Почта: ${email}
Сообщение: ${message}
`;
        try {
            const { data: emailData, error } = await resend.emails.send({
                from: "My Future <onboarding@resend.dev>",
                to: [process.env.EMAIL_USER],
                replyTo: email,
                subject: "Новое сообщение с сайта MyFirsSite",
                text: text
            });

            if (error) {
                console.error("Resend error:", error);
                res.writeHead(500, {
                    "Content-Type": "text/plain; charset=utf-8"
                });
                res.end("Ошибка отправки письма.");
                return;
            }

            console.log("Письмо отправлено через Resend:", emailData?.id);

            fs.appendFile(
                path.join(__dirname, "message.txt"),
                text,
                "utf8",
                (err) => {
                    if (err) {
                        console.log("Ошибка записи в файл:", err);
                    } else {
                        console.log("Сообщение сохранено в файл!");
                    }
                }
            );

            res.writeHead(200, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            res.end("Сообщение получено сервером!");

        } catch (err) {
            console.error("Ошибка сервера:", err);

            res.writeHead(500, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            res.end("Ошибка сервера при отправке сообщения.");
        }
    });

} else {
    res.writeHead(200, {
        "Content-Type": "text/plain; charset=utf-8"
    });
    res.end("Мой сайт работает успешно.");
}
});
server.listen(process.env.PORT || 3000, () => {
console.log("Сервер запущен!");
});
