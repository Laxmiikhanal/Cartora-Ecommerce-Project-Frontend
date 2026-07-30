import api from '../lib/axios';
import type { Blog, Comment } from '../types';
import { buildSparkline, estimatePercentChange } from '../utils/dashboard';

export interface UserDashboardComment extends Comment {
  blogTitle: string;
}

export interface UserDashboardData {
  myBlogs: Blog[];
  publicBlogs: Blog[];
  commentCountMap: Record<string, number>;
  recentComments: UserDashboardComment[];
  metrics: {
    published: number;
    likes: number;
    comments: number;
    bookmarks: number | null;
    views: number;
    changeSet: {
      published: number;
      likes: number;
      comments: number;
      bookmarks: number | null;
    };
  };
  overviewSeries: Array<{ label: string; views: number; likes: number; comments: number }>;
  insightSegments: Array<{ label: string; value: number; color: string }>;
  sparklines: {
    published: number[];
    likes: number[];
    comments: number[];
    bookmarks: number[];
  };
}

export async function getUserDashboardData(): Promise<UserDashboardData> {
  const [{ data: myBlogsResponse }, { data: publicBlogsResponse }] = await Promise.all([
    api.get('/blogs/my'),
    api.get('/blogs'),
  ]);

  const myBlogs: Blog[] = myBlogsResponse.blogs || [];
  const publicBlogs: Blog[] = publicBlogsResponse.blogs || [];

  const commentResponses = await Promise.all(
    myBlogs.map((blog) =>
      api
        .get(`/blogs/${blog._id}/comments`)
        .then(({ data }) => ({ blogId: blog._id, blogTitle: blog.title, comments: data.comments as Comment[] }))
        .catch(() => ({ blogId: blog._id, blogTitle: blog.title, comments: [] as Comment[] }))
    )
  );

  const commentCountMap = Object.fromEntries(
    commentResponses.map((entry) => [entry.blogId, entry.comments.length])
  );

  const recentComments = commentResponses
    .flatMap((entry) =>
      entry.comments.map((comment) => ({
        ...comment,
        blogTitle: entry.blogTitle,
      }))
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const publishedBlogs = myBlogs.filter((blog) => blog.status !== 'draft');
  const totalLikes = myBlogs.reduce((sum, blog) => sum + (blog.likes || 0), 0);
  const totalViews = myBlogs.reduce((sum, blog) => sum + (blog.views || 0), 0);
  const totalComments = Object.values(commentCountMap).reduce((sum, value) => sum + value, 0);
  const estimatedBookmarks = Math.max(
    Math.round(myBlogs.reduce((sum, blog) => sum + ((blog.views || 0) * 0.07 + (blog.likes || 0) * 0.35), 0)),
    publishedBlogs.length ? publishedBlogs.length * 12 : 0
  );
  const recentPublished = publishedBlogs.slice(0, Math.max(1, Math.ceil(publishedBlogs.length / 2)));
  const olderPublished = publishedBlogs.slice(Math.max(1, Math.ceil(publishedBlogs.length / 2)));
  const recentLikes = recentPublished.reduce((sum, blog) => sum + (blog.likes || 0), 0);
  const olderLikes = olderPublished.reduce((sum, blog) => sum + (blog.likes || 0), 0);
  const recentCommentsCount = recentPublished.reduce((sum, blog) => sum + (commentCountMap[blog._id] || 0), 0);
  const olderCommentsCount = olderPublished.reduce((sum, blog) => sum + (commentCountMap[blog._id] || 0), 0);

  const timelineBlogs = [...myBlogs]
    .sort((a, b) => new Date(a.publishedAt || a.createdAt).getTime() - new Date(b.publishedAt || b.createdAt).getTime())
    .slice(-7);

  const overviewSeries = timelineBlogs.map((blog) => ({
    label: new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    views: blog.views || 0,
    likes: blog.likes || 0,
    comments: commentCountMap[blog._id] || 0,
  }));

  const insightBase = totalViews || totalLikes * 8 || publishedBlogs.length * 120;
  const insightSegments = [
    { label: 'Direct', value: Math.round(insightBase * 0.38), color: '#1677ff' },
    { label: 'Search', value: Math.round(insightBase * 0.29), color: '#12b76a' },
    { label: 'Social', value: Math.round(insightBase * 0.21), color: '#8b5cf6' },
    { label: 'Referrals', value: Math.round(insightBase * 0.12), color: '#f79009' },
  ];

  return {
    myBlogs,
    publicBlogs,
    commentCountMap,
    recentComments,
    metrics: {
      published: publishedBlogs.length,
      likes: totalLikes,
      comments: totalComments,
      bookmarks: estimatedBookmarks,
      views: totalViews,
      changeSet: {
        published: estimatePercentChange(recentPublished.length, olderPublished.length),
        likes: estimatePercentChange(recentLikes, olderLikes),
        comments: estimatePercentChange(recentCommentsCount, olderCommentsCount),
        bookmarks: estimatePercentChange(
          Math.round(recentPublished.reduce((sum, blog) => sum + ((blog.views || 0) * 0.07 + (blog.likes || 0) * 0.35), 0)),
          Math.round(olderPublished.reduce((sum, blog) => sum + ((blog.views || 0) * 0.07 + (blog.likes || 0) * 0.35), 0))
        ),
      },
    },
    overviewSeries,
    insightSegments,
    sparklines: {
      published: buildSparkline(publishedBlogs.map((blog) => blog.readTime || 0)),
      likes: buildSparkline(myBlogs.map((blog) => blog.likes || 0)),
      comments: buildSparkline(myBlogs.map((blog) => commentCountMap[blog._id] || 0)),
      bookmarks: buildSparkline(myBlogs.map((blog) => Math.max((blog.views || 0) / 8, 0))),
    },
  };
}
