import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Get all posts
router.get('/', async (req, res, next) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

// Get single post
router.get('/:id', async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!post) {
      throw createError('Post not found', 404);
    }

    res.json({ post });
  } catch (error) {
    next(error);
  }
});

// Create post
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { title, content, published } = req.body;
    const authorId = (req as any).user.id;

    if (!title) {
      throw createError('Title is required', 400);
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        published: published || false,
        authorId
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
});

// Update post
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { title, content, published } = req.body;
    const userId = (req as any).user.id;

    const existingPost = await prisma.post.findUnique({
      where: { id: req.params.id }
    });

    if (!existingPost) {
      throw createError('Post not found', 404);
    }

    if (existingPost.authorId !== userId) {
      throw createError('Not authorized to update this post', 403);
    }

    const post = await prisma.post.update({
      where: { id: req.params.id },
      data: {
        title,
        content,
        published
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json({ post });
  } catch (error) {
    next(error);
  }
});

// Delete post
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const userId = (req as any).user.id;

    const existingPost = await prisma.post.findUnique({
      where: { id: req.params.id }
    });

    if (!existingPost) {
      throw createError('Post not found', 404);
    }

    if (existingPost.authorId !== userId) {
      throw createError('Not authorized to delete this post', 403);
    }

    await prisma.post.delete({
      where: { id: req.params.id }
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export { router as postRoutes };