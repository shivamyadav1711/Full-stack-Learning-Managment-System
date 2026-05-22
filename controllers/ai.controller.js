export const askAI = async (req, res) => {

  try {

    const { message } = req.body;

    if (!message) {

      return res.status(400).json({
        message: "Message is required",
      });

    }

    const text =
      message.toLowerCase().trim();

    let answer = "";

    // =========================================
    // GREETINGS
    // =========================================

    if (
      text.includes("hello") ||
      text.includes("hi")
    ) {

      answer =
        "Hello 👋 How can I help you today?";

    }

    // =========================================
    // REACT
    // =========================================

    else if (
      text.includes("react")
    ) {

      answer =
        "React is a JavaScript library used to build user interfaces using reusable components.";

    }

    // =========================================
    // AXIOS
    // =========================================

    else if (
      text.includes("axios")
    ) {

      answer =
        "Axios is a JavaScript library used to make HTTP requests from frontend or backend.";

    }

    // =========================================
    // NODE
    // =========================================

    else if (
      text.includes("node")
    ) {

      answer =
        "Node.js allows JavaScript to run outside the browser on the server side.";

    }

    // =========================================
    // EXPRESS
    // =========================================

    else if (
      text.includes("express")
    ) {

      answer =
        "Express.js is a backend framework for Node.js used to create APIs and servers.";

    }

    // =========================================
    // MONGODB
    // =========================================

    else if (
      text.includes("mongodb")
    ) {

      answer =
        "MongoDB is a NoSQL database that stores data in flexible JSON-like documents.";

    }

    // =========================================
    // NEXT.JS
    // =========================================

    else if (
      text.includes("next")
    ) {

      answer =
        "Next.js is a React framework used for full-stack web development.";

    }

    // =========================================
    // JAVASCRIPT
    // =========================================

    else if (
      text.includes("javascript")
    ) {

      answer =
        "JavaScript is a programming language used for frontend and backend web development.";

    }

    // =========================================
    // HTML
    // =========================================

    else if (
      text.includes("html")
    ) {

      answer =
        "HTML stands for HyperText Markup Language and is used to structure web pages.";

    }

    // =========================================
    // CSS
    // =========================================

    else if (
      text.includes("css")
    ) {

      answer =
        "CSS is used to style and design web pages.";

    }

    // =========================================
    // API
    // =========================================

    else if (
      text.includes("api")
    ) {

      answer =
        "API stands for Application Programming Interface. It helps applications communicate with each other.";

    }

    // =========================================
    // DATABASE
    // =========================================

    else if (
      text.includes("database")
    ) {

      answer =
        "A database is used to store and manage application data.";

    }

    // =========================================
    // JWT
    // =========================================

    else if (
      text.includes("jwt")
    ) {

      answer =
        "JWT stands for JSON Web Token and is used for authentication.";

    }

    // =========================================
    // AUTHENTICATION
    // =========================================

    else if (
      text.includes("authentication")
    ) {

      answer =
        "Authentication verifies the identity of a user.";

    }

    // =========================================
    // CLOUDINARY
    // =========================================

    else if (
      text.includes("cloudinary")
    ) {

      answer =
        "Cloudinary is a cloud service used to store and manage images and videos.";

    }

    // =========================================
    // MULTER
    // =========================================

    else if (
      text.includes("multer")
    ) {

      answer =
        "Multer is middleware used in Node.js for handling file uploads.";

    }

    // =========================================
    // PYTHON
    // =========================================

    else if (
      text.includes("python")
    ) {

      answer =
        "Python is a popular programming language used in AI, web development, automation, and data science.";

    }

    // =========================================
    // AI
    // =========================================

    else if (
      text.includes("ai")
    ) {

      answer =
        "AI stands for Artificial Intelligence. It enables machines to mimic human intelligence.";

    }

    // =========================================
    // LMS
    // =========================================

    else if (
      text.includes("lms")
    ) {

      answer =
        "LMS stands for Learning Management System. It is used to manage courses, students, and learning content.";

    }

    // =========================================
    // DEFAULT
    // =========================================

    else {

      const randomReplies = [

        "Interesting question 🤔",

        "I am still learning this topic.",

        "Can you ask in another way?",

        "I currently do not have an answer for that.",

        "Try asking about React, Node.js, MongoDB, APIs, or JavaScript.",

      ];

      answer =
        randomReplies[
          Math.floor(
            Math.random() *
            randomReplies.length
          )
        ];

    }

    res.status(200).json({
      answer,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "AI failed",
    });

  }

};