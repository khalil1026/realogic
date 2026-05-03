# Open Thought MVP Roadmap

## Product Goal

做一个开放式思想发布平台，让用户可以发布:

- 长文
- 短想法
- 提问
- 讨论帖
- 主题化系列内容

目标不是一开始就变成“大而全社区”，而是先验证:

1. 用户愿不愿意公开表达想法
2. 其他人愿不愿意阅读、评论、点赞和继续讨论
3. 平台能不能在不失控的前提下保持开放

## Recommended Stack

- Frontend: `Next.js`
- Backend / DB / Auth / Storage: `Supabase`
- Deploy: `Vercel`

这套组合适合现阶段，因为它能把“写后端”的难度压低，让你先把产品跑起来。

## MVP Core Pages

第一阶段只盯住这 4 个页面:

1. 首页内容流
2. 帖子详情页
3. 个人主页
4. 发布页

如果这 4 个页面跑通，产品就已经有最小闭环了。

## MVP Feature Checklist

### Phase 1: Static Prototype

- [ ] 首页有清晰的平台定位
- [ ] 首页能展示不同内容类型的卡片
- [ ] 详情页有标题、正文、标签、互动区、评论区
- [ ] 个人主页有头像、简介、用户内容列表
- [ ] 发布页能区分长文 / 短想法 / 提问
- [ ] 手机版布局可用

### Phase 2: Functional MVP

- [ ] 用户注册
- [ ] 用户登录 / 退出
- [ ] 创建帖子
- [ ] 编辑自己的帖子
- [ ] 删除自己的帖子
- [ ] 浏览帖子列表
- [ ] 查看帖子详情
- [ ] 点赞帖子
- [ ] 评论帖子
- [ ] 标签分类
- [ ] 用户主页展示其内容

### Phase 3: Safety and Quality

- [ ] 举报功能
- [ ] 新用户限流
- [ ] 敏感词或垃圾广告基础过滤
- [ ] 内容状态字段: `published`, `hidden`, `reported`
- [ ] 管理员查看举报列表

### Phase 4: Growth

- [ ] 关注用户
- [ ] 通知
- [ ] 搜索
- [ ] 收藏
- [ ] 系列内容
- [ ] 推荐流

## Suggested Database Tables

### `profiles`

- `id`
- `username`
- `bio`
- `avatar_url`
- `created_at`

### `posts`

- `id`
- `author_id`
- `type` (`essay`, `thought`, `question`)
- `title`
- `content`
- `excerpt`
- `status`
- `view_count`
- `created_at`
- `updated_at`

### `tags`

- `id`
- `name`
- `slug`

### `post_tags`

- `post_id`
- `tag_id`

### `comments`

- `id`
- `post_id`
- `author_id`
- `content`
- `parent_comment_id`
- `created_at`

### `likes`

- `id`
- `post_id`
- `author_id`
- `created_at`

### `reports`

- `id`
- `post_id`
- `reporter_id`
- `reason`
- `created_at`

## Build Order

推荐严格按这个顺序做，不要跳:

1. 先完成静态页面
2. 接入 Supabase Auth
3. 创建 `posts` 表并实现发帖
4. 做帖子列表页和详情页
5. 做评论
6. 做点赞
7. 做标签
8. 做个人主页
9. 最后再做审核、搜索、通知

## 30-Day Execution Plan

### Week 1

- 学 `JavaScript` 基础
- 学 `React` 组件、状态、事件
- 搭建 `Next.js` 项目

### Week 2

- 学 `Supabase` 基础
- 跑通注册 / 登录
- 做首页静态布局迁移到 `Next.js`

### Week 3

- 实现发帖
- 实现帖子列表
- 实现帖子详情

### Week 4

- 实现评论、点赞、标签
- 做个人主页
- 部署到 `Vercel`

## Non-Negotiables

- 不要一开始就做推荐算法
- 不要一开始就做复杂富文本编辑器
- 不要等所有功能写完再部署
- 不要忽略审核和垃圾内容问题

## What To Build Next In This Workspace

当前工作区已经有静态原型首页、详情页、个人主页和发布页。下一步最合适的是:

1. 把这些静态页面迁移到 `Next.js`
2. 接入 `Supabase Auth`
3. 先跑通“注册 -> 发帖 -> 阅读 -> 评论”闭环

如果你要继续，我下一步可以直接把这套静态原型改成 `Next.js` 项目结构。
