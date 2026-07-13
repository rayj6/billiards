# Firestore Schema

## Collections

| Collection | Purpose |
|------------|---------|
| `users` | User profiles |
| `usernames` | Username uniqueness (userId lookup) |
| `posts` | Social posts |
| `postLikes` | Like records `{userId}_{postId}` |
| `comments` | Post comments |
| `savedPosts` | Saved posts |
| `follows` | Follow relationships |
| `meetups` | Billiards meetups (Kèo) |
| `meetupMembers` | Meetup membership |
| `marketplaceListings` | Marketplace items |
| `savedListings` | Saved listings |
| `conversations` | Chat conversations |
| `conversationMembers` | Chat membership |
| `messages` | Chat messages |
| `notifications` | In-app notifications |
| `deviceTokens` | FCM device tokens |
| `reports` | User reports |
| `blocks` | Block relationships |
| `userSettings` | User preferences |
| `adminActions` | Moderation audit log |

## Key Indexes

Defined in `firebase/firestore.indexes.json`:

- posts by status + createdAt
- posts by authorId + status + createdAt
- meetups by status + startTime
- messages by conversationId + createdAt
- notifications by userId + createdAt

## Security

Firestore rules are secure-by-default (deny all). Server uses Admin SDK and enforces authorization in NestJS.
