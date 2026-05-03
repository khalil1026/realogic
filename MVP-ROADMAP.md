# REALOGIC MVP Roadmap

## Vision

REALOGIC is an open thought publishing platform for:

- essays
- short thoughts
- questions
- discussion threads
- themed series

The goal is not to launch a giant community on day one. The first goal is to validate three things:

1. People are willing to publish ideas in public.
2. Other people are willing to read, reply, and continue the conversation.
3. The platform can stay open without becoming chaotic.

## Recommended stack

- `Next.js`
- `Supabase`
- `Vercel`

This stack keeps the first version simple enough to build while still leaving room for real authentication, storage,
and deployment.

## Phase 1: static prototype

Focus on four screens first:

1. Home feed
2. Post detail page
3. Profile page
4. Compose page

If these four screens are coherent, the product already has a basic user journey.

### Phase 1 checklist

- [ ] Clear platform positioning on the home page
- [ ] Distinct card styles for different content types
- [ ] Post detail page with title, body, tags, actions, and discussion area
- [ ] Profile page with identity, post slots, and theme structure
- [ ] Compose page with essay, thought, and question modes
- [ ] Mobile-friendly layout

## Phase 2: working product

Build the smallest real loop:

- [ ] User sign up
- [ ] User sign in and sign out
- [ ] Create a post
- [ ] Edit your own post
- [ ] Delete your own post
- [ ] Browse a list of posts
- [ ] Open a post detail page
- [ ] Comment on a post
- [ ] React to a post
- [ ] Organize posts by tags
- [ ] Show posts on a public profile page

## Phase 3: safety and moderation

Launch safety systems early:

- [ ] Report flow
- [ ] Rate limiting for new users
- [ ] Basic spam and abuse filtering
- [ ] Content states such as `published`, `hidden`, and `reported`
- [ ] Moderator review view

## Phase 4: community depth

Add deeper social features after the core loop works:

- [ ] Follow creators
- [ ] Notifications
- [ ] Search
- [ ] Bookmarks
- [ ] Series
- [ ] Recommendation feed

## Suggested data model

### `users`

- `id`
- `username`
- `bio`
- `avatar_url`
- `created_at`

### `posts`

- `id`
- `author_id`
- `title`
- `summary`
- `body`
- `post_type`
- `status`
- `created_at`
- `updated_at`

### `comments`

- `id`
- `post_id`
- `author_id`
- `body`
- `created_at`

### `likes`

- `id`
- `post_id`
- `user_id`

### `tags`

- `id`
- `name`

### `post_tags`

- `post_id`
- `tag_id`

## Build order

Follow this order as strictly as possible:

1. Finish the static pages.
2. Connect `Supabase Auth`.
3. Create the `posts` table and publishing flow.
4. Build the post list and post detail pages.
5. Add comments.
6. Add reactions.
7. Add tags.
8. Add the profile page.
9. Add moderation, search, and notifications last.

## Sample 30-day path

### Week 1

- Learn basic `JavaScript`
- Learn core `React` concepts
- Create the `Next.js` project
- Move the static layouts into reusable components

### Week 2

- Learn `Supabase` basics
- Complete sign up and sign in
- Connect the static home page to the new app structure

### Week 3

- Build publishing
- Build the post list
- Build the post detail page

### Week 4

- Add comments, reactions, and tags
- Build the profile page
- Deploy to `Vercel`

## What not to do yet

- Do not start with a recommendation algorithm.
- Do not start with a complex rich text editor.
- Do not wait until every feature is done before deploying.
- Do not ignore moderation and spam controls.

## Current status

This workspace already contains a static prototype for the home page, post page, profile page, and compose page.

The next best move is:

1. migrate the prototype into `Next.js`
2. connect `Supabase Auth`
3. complete the first loop: sign up -> publish -> read -> reply
