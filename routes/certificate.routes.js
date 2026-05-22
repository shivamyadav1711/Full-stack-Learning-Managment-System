import express from "express";

const router = express.Router();

router.get("/:courseId", async (req, res) => {

  try {

    const { courseId } = req.params;

    res.send(`
      <html>
        <head>
          <title>Certificate</title>
          <style>
            body{
              font-family: Arial;
              display:flex;
              justify-content:center;
              align-items:center;
              height:100vh;
              background:#0f172a;
              color:white;
            }

            .certificate{
              width:800px;
              padding:50px;
              border:10px solid #38bdf8;
              text-align:center;
              background:#111827;
              border-radius:20px;
            }

            h1{
              font-size:60px;
              margin-bottom:20px;
            }

            h2{
              font-size:40px;
              margin-top:30px;
            }

            p{
              font-size:22px;
            }
          </style>
        </head>

        <body>

          <div class="certificate">

            <h1>Certificate</h1>

            <p>This certifies that</p>

            <h2>Student</h2>

            <p>has successfully completed the course</p>

            <h2>${courseId}</h2>

          </div>

        </body>
      </html>
    `);

  } catch (error) {

    res.status(500).json({
      status: "error",
      message: error.message,
    });

  }

});

export default router;