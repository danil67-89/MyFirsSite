const http = require("http");
const fs = require("fs");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.mail.ru",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const server = http.createServer((req, res) => {

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET,POST,OPTIONS"
    );
    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
    );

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
                res.end("Сообщение слишком длинное! Максимум 1000 символов.");
                return;
            }

            console.log("Новое сообщение!");
            console.log("Имя:", name);
            console.log("Почта:", email);
            console.log("Текст:", message);

            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: process.env.EMAIL_USER,
                    replyTo: email,
                    subject: "Новое сообщение с сайта MyFirsSite",
                    text:`Имя: ${name}\nПочта:
                    ${email}\nСообщение: ${massage}`
                });
             console.log("Письмо успешно отправлено!");
                const text = `Имя: ${name}
              Почта: ${email}
             Сообщение: ${message}
              ---------------------
                `;

                fs.appendFile(
                    path.join(__dirname, "message.txt"),
                    text,
                    "utf8",
                    (err) => {
                        if (err) {
                            console.log("Ошибка сохранения:", err);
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
                console.log("Ошибка отправки письма:", err);

                res.writeHead(500, {
                    "Content-Type": "text/plain; charset=utf-8"
                });
                res.end("Не удалось отправить сообщение.");
            }
        });

    } else {
        res.writeHead(200, {
            "Content-Type": "text/plain; charset=utf-8"
        });
        res.end("Мой сервер работает!");
    }
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, "0.0.0.0", () => {
        console.log("Сервер запущен на порту" + PORT);
});
