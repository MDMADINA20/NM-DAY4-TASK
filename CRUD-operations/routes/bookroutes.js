const express = require("express");
const Book = require("../models/book");
const router = express.Router();


router.post("/seed", async (req, res) => {
  try {
    const books = await Book.insertMany(req.body);
    res.status(201).json(books);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.get("/", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});


router.get("/category/:category", async (req, res) => {
  const books = await Book.find({ category: req.params.category });
  res.json(books);
});


router.get("/after/2015", async (req, res) => {
  const books = await Book.find({ publishedYear: { $gt: 2015 } });
  res.json(books);
});


router.patch("/copies/:id", async (req, res) => {
  const { change } = req.body;

  const book = await Book.findById(req.params.id);
  if (!book)
    return res.status(404).json({ message: "Book not found" });

  if (book.availableCopies + change < 0)
    return res.status(400).json({ message: "Negative stock not allowed" });

  book.availableCopies += change;
  await book.save();

  res.json(book);
});


router.patch("/category/:id", async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { category: req.body.category },
    { new: true }
  );

  if (!book)
    return res.status(404).json({ message: "Book not found" });

  res.json(book);
});


router.delete("/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);

  if (!book)
    return res.status(404).json({ message: "Book not found" });

  if (book.availableCopies !== 0)
    return res.status(400).json({ message: "Cannot delete book with copies left" });

  await book.deleteOne();
  res.json({ message: "Book deleted" });
});

module.exports = router;