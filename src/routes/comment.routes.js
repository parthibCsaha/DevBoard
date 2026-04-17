import express from "express";
import { addComment, getComments, deleteComment } from "../controllers/comment.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router({ mergeParams: true }); 

router.use(protect);

router.route("/").get(getComments).post(addComment);
router.delete("/:commentId", deleteComment);

export default router;