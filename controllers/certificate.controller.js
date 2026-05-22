import Course from "../models/course.model.js";
import Progress from "../models/progress.model.js";

export const generateCertificate = async (req, res) => {

  try {

    const { courseId } = req.params;

    const userId = req.user._id;

    // FIND COURSE

    const course = await Course.findById(courseId);

    if (!course) {

      return res.status(404).json({
        success: false,
        message: "Course not found",
      });

    }

    // FIND PROGRESS

    const progress = await Progress.findOne({
      user: userId,
      course: courseId,
    });

    if (!progress || !progress.isCompleted) {

      return res.status(403).json({
        success: false,
        message: "Course not completed",
      });

    }

    // GET STUDENT NAME

    const studentName =
      req.user.name || "Student";

    // HTML CERTIFICATE

    const certificateHTML = `
      <html>

        <head>

          <title>Certificate</title>

          <style>

            body {

              margin: 0;
              padding: 0;
              background: #06122b;
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;

            }

            .certificate {

              width: 1000px;
              padding: 70px;
              border: 12px solid #38bdf8;
              border-radius: 30px;
              text-align: center;
              color: white;
              background: linear-gradient(
                135deg,
                #081028,
                #0f172a
              );

            }

            h1 {

              font-size: 90px;
              margin-bottom: 30px;

            }

            .small {

              font-size: 28px;
              margin-bottom: 25px;

            }

            .name {

              font-size: 70px;
              font-weight: bold;
              margin: 40px 0;
              color: #38bdf8;

            }

            .course {

              font-size: 45px;
              font-weight: bold;
              margin-top: 40px;
              color: #22c55e;

            }

          </style>

        </head>

        <body>

          <div class="certificate">

            <h1>Certificate</h1>

            <div class="small">
              This certifies that
            </div>

            <div class="name">
              ${studentName}
            </div>

            <div class="small">
              has successfully completed the course
            </div>

            <div class="course">
              ${course.title}
            </div>

          </div>

        </body>

      </html>
    `;

    res.send(certificateHTML);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Certificate generation failed",
    });

  }

};