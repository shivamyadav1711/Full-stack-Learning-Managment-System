export const addLecture = async (
  req,
  res
) => {
  try {
    res.status(200).json({
      success: true,
      message:
        "Lecture route working",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getCourseLectures =
  async (req, res) => {
    try {
      res.status(200).json({
        success: true,
        lectures: [],
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };