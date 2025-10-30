import { Post } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <div className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold text-gray-900">{post.title}</h2>
        {post.published && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Published
          </span>
        )}
      </div>

      {post.content && (
        <p className="text-gray-600 mb-4 line-clamp-3">{post.content}</p>
      )}

      <div className="flex items-center justify-between text-sm text-gray-500">
        <div>
          <span>By {post.author.name || post.author.email}</span>
        </div>
        <div>
          <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
        </div>
      </div>
    </div>
  );
}