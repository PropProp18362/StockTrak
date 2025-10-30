import request from 'supertest';
import { app } from '../index';

describe('Posts API', () => {
  describe('GET /api/posts', () => {
    it('should return posts list', async () => {
      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body).toHaveProperty('posts');
      expect(Array.isArray(response.body.posts)).toBe(true);
    });
  });

  describe('GET /api/posts/:id', () => {
    it('should return a single post', async () => {
      const response = await request(app)
        .get('/api/posts/test-id')
        .expect(200);

      expect(response.body).toHaveProperty('post');
    });
  });

  describe('POST /api/posts', () => {
    it('should create a new post', async () => {
      const postData = {
        title: 'Test Post',
        content: 'This is a test post',
        published: true,
      };

      const response = await request(app)
        .post('/api/posts')
        .send(postData)
        .expect(201);

      expect(response.body).toHaveProperty('post');
      expect(response.body.post.title).toBe(postData.title);
    });

    it('should return 400 for missing title', async () => {
      const postData = {
        content: 'This is a test post',
        published: true,
      };

      await request(app)
        .post('/api/posts')
        .send(postData)
        .expect(400);
    });
  });
});