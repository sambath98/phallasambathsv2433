const express = require('express');
const PORT = 4000;
require('dotenv').config();
const axios = require('axios');
const app = express();
const path = require('path');
const bodyParser = require("body-parser");
const fs = require("fs");
const FormData = require("form-data");

//Data support with text UNICODE
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

//data suppport with text unicode
app.use(bodyParser.urlencoded({ extended: true }));

//Acess to folder public
app.use(express.static(path.join(__dirname, 'public')));

//Get Welcome to NodeJs
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

//Check verified BOT_TOKEN and CHAT_ID
if (!process.env.BOT_TOKEN && !process.env.CHAT_ID) {
  console.log("BOT_TOKEN and CHAT_ID ");
} else {
  console.log("BOT_TOKEN or CHAT_ID load sucessfully");
  console.log("BOT TOKEN:", process.env.BOT_TOKEN);
  console.log("CHAT ID:", process.env.CHAT_ID);
}

//Check connection to Telegram BOT
async function checkTelegram() {
  try {
    const respone = await axios.get(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/getMe`,
    );
    if (respone.data.ok) {
      console.log("Telegram Bot connected successfully");
      console.log("Bot Name:", respone.data.result.username);
    }
    axios
      .post(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
        chat_id: process.env.CHAT_ID,
        text: "Server is started and connected to Telegram Bot successfully!",
      })
      .then((res) => {
        console.log("Startup message sent to Telegram successfully!");
      })

  } catch (error) {
    console.error("Nodejs cannot connected to Telegram Bot");
  }
}

// 📸 Function to send image to Telegram (FIXED VERSION)
async function sendImageToTelegram(imagePath, caption = "") {
  try {
    // Get the absolute file path
    const absolutePath = path.join(__dirname, "public", imagePath);

    // Check if file exists
    if (!fs.existsSync(absolutePath)) {
      console.log("❌ Image file not found:", absolutePath);
      return { success: false, message: "Image file not found" };
    }


    // Create form data
    const formData = new FormData();
    formData.append("chat_id", process.env.CHAT_ID);
    formData.append("photo", fs.createReadStream(absolutePath));
    formData.append("caption", caption);

    // Send photo using multipart/form-data
    const response = await axios.post(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendPhoto`,
      formData,
      {
        headers: formData.getHeaders(),
      },
    );

    if (response.data.ok) {
      console.log("✅ Image sent to Telegram successfully!");
      return { success: true, message: "Image sent successfully" };
    } else {
      console.log("❌ Failed to send image:", response.data);
      return { success: false, message: "Failed to send image" };
    }
  } catch (error) {
    console.log(
      "❌ Error sending image:",
      error.response?.data || error.message,
    );
    return { success: false, message: "Failed to send image" };
  }
}
async function sendMultipleImagesToTelegram(images, caption = "") {
  try {
    const media = [];

    images.forEach((img, index) => {
      media.push({
        type: "photo",
        media: `attach://${img.name}`,
        caption: index === 0 ? caption : undefined,
      });
    });

    const formData = new FormData();
    formData.append("chat_id", process.env.CHAT_ID);
    formData.append("media", JSON.stringify(media));

    images.forEach((img) => {
      const absolutePath = path.join(__dirname, "public", img.path);
      formData.append(img.name, fs.createReadStream(absolutePath));
    });

    const response = await axios.post(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMediaGroup`,
      formData,
      { headers: formData.getHeaders() },
    );

    if (response.data.ok) {
      console.log("✅ Multiple images sent successfully!");
      return { success: true };
    } else {
      console.log("❌ Failed:", response.data);
      return { success: false };
    }
  } catch (error) {
    console.log("❌ Error:", error.response?.data || error.message);
    return { success: false };
  }
}


//Handle form submission
app.post("/sent", async (req, res) => {
  const {
    fullname,
    email,
    position,
    description
  } = req.body;
  const message = `
************SEND NOTIFICATION************
FullName:${fullname},
Email:${email},
Position:${position},
Description:${description}
******************************************
`;
  try {
    axios.post(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`
      ,
      {
        chat_id: process.env.CHAT_ID,
        text: message,
        parse_mode: "Markdown"
      }
    ).then(() => {
      console.log("Input text on form sent to telegram successfully!");
    });

    // //Create funtion sent text & images
    // await sendImageToTelegram(
    //     "/Images/9 Wacky Ad Posters _ Customizable Midjourney AI Art _ Includes Bonus Prompt Toolkit _ Instant Download _ Promotional Graphics.jpg",
    //     "Thanks for sent your images 🤗❤️"
    // );
    //Create funtion send text & images
    
    await sendMultipleImagesToTelegram(
      [
        { name: "Image1", path: "/Images/img1.jpg" },
        { name: "Image2", path: "/Images/img2.jpg" },
        { name: "Image3", path: "/Images/img3.jpg" },
      ],
      "Thanks for send multiple images to Telegram",
    );

    return res.send("Input text on form sent to telegram successfully!");
  } catch (error) {
    res.send("Message sent to Telegram Error!");
  }
});

//Call function checkTelegram
checkTelegram();

module.exports = app;
