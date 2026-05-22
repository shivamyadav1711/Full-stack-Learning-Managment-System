import { v2 as cloudinary } from "cloudinary";

console.log(
  "CLOUD NAME:",
  process.env.CLOUDINARY_CLOUD_NAME
);

console.log(
  "API KEY:",
  process.env.CLOUDINARY_API_KEY
);

console.log(
  "API SECRET:",
  process.env.CLOUDINARY_API_SECRET
);

cloudinary.config({
  cloud_name:
    process.env.CLOUDINARY_CLOUD_NAME,

  api_key:
    process.env.CLOUDINARY_API_KEY,

  api_secret:
    process.env.CLOUDINARY_API_SECRET,
});


// UPLOAD MEDIA
export const uploadMedia = async (
  filePath
) => {

  try {

    const result =
      await cloudinary.uploader.upload(
        filePath,
        {
          resource_type: "auto",
        }
      );

    return result;

  } catch (error) {

    console.log(
      "CLOUDINARY ERROR:",
      error
    );

    return null;
  }
};


// DELETE MEDIA
export const deleteMediaFromCloudinary =
  async (publicId) => {

    try {

      const result =
        await cloudinary.uploader.destroy(
          publicId
        );

      return result;

    } catch (error) {

      console.log(
        "DELETE CLOUDINARY ERROR:",
        error
      );

      return null;
    }
  };