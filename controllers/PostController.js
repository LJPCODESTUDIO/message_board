const Mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// Utility Methods
function GetPostResponse(P) {
  return {
        _id: P._id,
        Title: P.Title,
        Content: P.Content,
        Likes: P.Likes,
        Dislikes: P.Dislikes,
        Poster: {
          _id: P.Poster._id,
          Username: P.Poster.Username,
          Role: P.Poster.Role
        },
        CreationDate: P.CreationDate,
        LastEdited: P.LastEdited,
        IsDeleted: P.IsDeleted
      }
}

// GET methods
module.exports.GetPostById = async (req, res) => {
  try {
    const Id = req.params.Id;
    const FoundPost = await Post.findById(Id).populate('Poster');
    if (FoundPost) {
      const ForClient = GetPostResponse(FoundPost);
      res.json(ForClient);
    }
    else {
      res.status(404).json({ message: 'Post with that ID does not exist' });
    }
  }
  catch (Err) {
    res.status(500).json({ message: Err.message });
  }
}

module.exports.GetPosts = async (req, res) => {
  try {
    let filter = {};

    if (req.query.Poster) {
      filter = { Poster: req.query.Poster };
    }

    const Posts = await Post.find(filter).sort({ CreationDate: 'desc' }).populate('Poster');
    const PostsForClient = Posts.map(P => { return GetPostResponse(P); });

    res.json(PostsForClient);
  }
  catch (Err) {
    console.error(Err);
    res.status(500).json({ message: Err.message });
  }
}

// Permission levels for frontend display
// 0 - No permissions
// 1 - Delete post
// 2 - Delete post and edit post
module.exports.GetUserPermissionLevel = async (req, res) => {
  try {
    const Id = req.params.Id;
    const FoundPost = await Post.findById(Id).populate('Poster');
    if (FoundPost) {
      if (FoundPost.IsDeleted) {
        return res.json({ Level: 0 });
      }
      if (res.CurrUser._id.equals(FoundPost.Poster._id)) {
        return res.json({ Level: 2 });
      }

      if (res.CurrUser.Role === 'admin') {
        return res.json({ Level: 1 })
      }

      return res.json({ Level: 0 });
    }
    else {
      res.status(404).json({ message: 'Post with that ID does not exist' });
    }
  }
  catch (Err) {
    res.status(500).json({ message: Err.message });
  }
}

// POST methods
module.exports.CreatePost = async (req, res) => {
  try {
    if (res.CurrUser.Username === 'anonymous') {
      return res.status(401).json({ message: 'Only users that are logged in are allowed to create posts' });
    }

    const PostData = {
      Title: req.body.Title,
      Content: req.body.Content,
      Poster: res.CurrUser._id
    }
    const NewPost = await Post.create(PostData);
    res.status(201).json(NewPost);
  }
  catch (Err) {
    res.status(400).json({ message: Err.message });
  }
}

// PUT methods
module.exports.UpdatePost = async (req, res) => {
  try {
    const Id = req.params.Id;
    const PostToUpdate = await Post.findById(Id);

    if (!PostToUpdate) {
      return res.status(404).json({ message: 'Post does not exist' });
    }
    if (PostToUpdate.IsDeleted) {
      return res.status(403).json({ message: 'This post has been deleted' });
    }
    if (!res.CurrUser._id.equals(PostToUpdate.Poster._id)) {
      return res.status(401).json({ message: 'Only the original poster can edit a post' });
    }
    
    const NewData = {
      Title: req.body.Title,
      Content: req.body.Content,
      LastEdited: Date.now()
    }
    const UpdatedPost = await Post.findByIdAndUpdate(Id, NewData, { returnDocument: 'after' });
    res.json(UpdatedPost);
  }
  catch(Err) {
    res.status(400).json({ message: Err.message });
  }
}

module.exports.AddLikeToPost = async (req, res) => {
  try {
    const Id = req.params.Id;
    const PostToUpdate = await Post.findById(Id);
    let LikedPosts = req.cookies.LikedPosts || [];

    if (!PostToUpdate) {
      return res.status(404).json({ message: 'Post does not exist' });
    }
    if (PostToUpdate.IsDeleted) {
      return res.status(403).json({ message: 'This post has been deleted' });
    }
    if (LikedPosts.includes(Id)) {
      return res.status(400).json({ message: 'You have already liked this post', success: false });
    }

    await Post.findByIdAndUpdate(Id, { Likes: PostToUpdate.Likes + 1 });

    LikedPosts = [...LikedPosts, Id];
    res.cookie('LikedPosts', LikedPosts);
    res.json({ message: 'Added like to post', success: true });
  }
  catch(Err) {
    console.error(Err);
    res.status(400).json({ message: Err.message });
  }
}

module.exports.RemoveLikeFromPost = async (req, res) => {
  try {
    const Id = req.params.Id;
    const PostToUpdate = await Post.findById(Id);
    let LikedPosts = req.cookies.LikedPosts || [];

    if (!PostToUpdate) {
      return res.status(404).json({ message: 'Post does not exist' });
    }
    if (PostToUpdate.IsDeleted) {
      return res.status(403).json({ message: 'This post has been deleted' });
    }
    if (!LikedPosts.includes(Id)) {
      return res.status(400).json({ message: 'You have not liked this post', success: false });
    }
    
    if (PostToUpdate.Likes < 0) {
      return res.status(400).json({ message: 'Likes cannot go lower than 0', success: false });
    }

    await Post.findByIdAndUpdate(Id, { Likes: PostToUpdate.Likes - 1 });

    LikedPosts = LikedPosts.filter(P => P !== Id);
    res.cookie('LikedPosts', LikedPosts);
    res.json({ message: 'Removed like from post', success: true });
  }
  catch(Err) {
    console.error(Err);
    res.status(400).json({ message: Err.message });
  }
}

module.exports.AddDislikeToPost = async (req, res) => {
  try {
    const Id = req.params.Id;
    const PostToUpdate = await Post.findById(Id);
    let DislikedPosts = req.cookies.DislikedPosts || [];

    if (!PostToUpdate) {
      return res.status(404).json({ message: 'Post does not exist' });
    }
    if (PostToUpdate.IsDeleted) {
      return res.status(403).json({ message: 'This post has been deleted' });
    }
    if (DislikedPosts.includes(Id)) {
      return res.status(400).json({ message: 'You have already disliked this post', success: false });
    }

    await Post.findByIdAndUpdate(Id, { Dislikes: PostToUpdate.Dislikes + 1 });

    DislikedPosts = [...DislikedPosts, Id];
    res.cookie('DislikedPosts', DislikedPosts);
    res.json({ message: 'added dislike to post', success: true });
  }
  catch(Err) {
    console.error(Err);
    res.status(400).json({ message: Err.message });
  }
}

module.exports.RemoveDislikeFromPost = async (req, res) => {
  try {
    const Id = req.params.Id;
    const PostToUpdate = await Post.findById(Id);
    let DislikedPosts = req.cookies.DislikedPosts || [];

    if (!PostToUpdate) {
      return res.status(404).json({ message: 'Post does not exist' });
    }
    if (PostToUpdate.IsDeleted) {
      return res.status(403).json({ message: 'This post has been deleted' });
    }
    if (!DislikedPosts.includes(Id)) {
      return res.status(400).json({ message: 'You have not disliked this post', success: false });
    }
    
    if (PostToUpdate.Dislikes < 0) {
      return res.status(400).json({ message: 'Dislikes cannot go lower than 0', success: false });
    }

    await Post.findByIdAndUpdate(Id, { Dislikes: PostToUpdate.Dislikes - 1 });

    DislikedPosts = DislikedPosts.filter(P => P !== Id);
    res.cookie('DislikedPosts', DislikedPosts);
    res.json({ message: 'Removed dislike from post', success: true });
  }
  catch(Err) {
    console.error(Err);
    res.status(400).json({ message: Err.message });
  }
}

// DELETE methods
module.exports.DeletePost = async (req, res) => {
    try {
        const Id = req.params.Id;
        const PostToDelete = await Post.findById(Id);
      
        if (!PostToDelete) {
            return res.status(404).json({
                message: 'Post does not exist'
            });
        }
      
        const HasPermission = res.CurrUser._id.equals(PostToDelete.Poster) || res.CurrUser.Role === 'admin';
        if (!HasPermission) {
          return res.status(401).json({ message: 'You do not have permission to delete this post.' });
        }

        const AnonymousUser = await User.findOne({ Username: 'anonymous' });
        await Post.findByIdAndUpdate(req.params.Id, {
          Poster: AnonymousUser._id,
          Title: "[ Deleted ]",
          Content: "[ Deleted ]",
          LastEdited: Date.now(),
          IsDeleted: true
        });
        // Comment.DeleteComments(PostToDelete);
        // await Post.findByIdAndDelete(Id);

        res.json({
            message: 'Post deleted successfully'
        });
    }
    catch (Err) {
        res.status(400).json({
            message: Err.message
        });
    }
};