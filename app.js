const express = require("express");
const app = express();
app.use(express.json());

let posts = [];
let users = [];
let nextPostId = 1;
let nextUserId = 1;

// USERS
app.post("/users", (req, res) => {
  const { username, email } = req.body;
  if (!username || !email)
    return res.status(400).json({ error: "username and email are required" });
  if (users.find((u) => u.username === username))
    return res.status(409).json({ error: "Username already taken" });
  const user = { id: nextUserId++, username, email };
  users.push(user);
  res.status(201).json(user);
});

app.get("/users", (req, res) => {
  res.json(users);
});

app.get("/users/:id", (req, res) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

app.delete("/users/:id", (req, res) => {
  const index = users.findIndex((u) => u.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "User not found" });
  const deleted = users.splice(index, 1)[0];
  res.status(200).json({ message: "User deleted", user: deleted });
});

app.get("/users/:id/posts", (req, res) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  const userPosts = posts.filter((p) => p.userId === parseInt(req.params.id));
  res.json(userPosts);
});

// POSTS
app.post("/posts", (req, res) => {
  const { title, content, userId } = req.body;
  if (!title || !content || !userId)
    return res.status(400).json({ error: "title, content and userId are required" });
  if (!users.find((u) => u.id === parseInt(userId)))
    return res.status(404).json({ error: "User not found" });
  const post = { id: nextPostId++, title, content, userId: parseInt(userId), likes: [] };
  posts.push(post);
  res.status(201).json(post);
});

app.get("/posts", (req, res) => {
  res.json(posts);
});

app.get("/posts/:id", (req, res) => {
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

app.put("/posts/:id", (req, res) => {
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });
  const { title, content } = req.body;
  if (title) post.title = title;
  if (content) post.content = content;
  res.json(post);
});

app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Post not found" });
  const deleted = posts.splice(index, 1)[0];
  res.status(200).json({ message: "Post deleted", post: deleted });
});

// LIKES
app.post("/posts/:id/like", (req, res) => {
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  if (post.likes.includes(parseInt(userId)))
    return res.status(409).json({ error: "User already liked this post" });
  post.likes.push(parseInt(userId));
  res.json({ message: "Post liked", likes: post.likes.length });
});

app.delete("/posts/:id/like", (req, res) => {
  const post = posts.find((p) => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: "Post not found" });
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  const likeIndex = post.likes.indexOf(parseInt(userId));
  if (likeIndex === -1)
    return res.status(404).json({ error: "User has not liked this post" });
  post.likes.splice(likeIndex, 1);
  res.json({ message: "Post unliked", likes: post.likes.length });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});