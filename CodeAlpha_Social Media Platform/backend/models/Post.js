import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    username: String,
    text: String
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    text: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    author: { type: String, required: true },
    likes: [String],
    comments: [commentSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Post', postSchema);