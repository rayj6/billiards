"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedType = exports.CommentStatus = exports.MediaType = exports.ReportStatus = exports.ReportTargetType = exports.NotificationType = exports.MessageType = exports.ConversationMemberRole = exports.ConversationType = exports.MarketplaceListingStatus = exports.MeetupStatus = exports.PostStatus = exports.PostVisibility = exports.UserRole = exports.UserStatus = exports.RANK_ORDER = exports.Rank = void 0;
var Rank;
(function (Rank) {
    Rank["K"] = "K";
    Rank["I"] = "I";
    Rank["H"] = "H";
    Rank["G"] = "G";
    Rank["F"] = "F";
    Rank["E"] = "E";
    Rank["D"] = "D";
    Rank["C"] = "C";
    Rank["B"] = "B";
    Rank["A"] = "A";
    Rank["CN"] = "CN";
})(Rank || (exports.Rank = Rank = {}));
exports.RANK_ORDER = [
    Rank.K,
    Rank.I,
    Rank.H,
    Rank.G,
    Rank.F,
    Rank.E,
    Rank.D,
    Rank.C,
    Rank.B,
    Rank.A,
    Rank.CN,
];
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "active";
    UserStatus["SUSPENDED"] = "suspended";
    UserStatus["BANNED"] = "banned";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["MODERATOR"] = "moderator";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
var PostVisibility;
(function (PostVisibility) {
    PostVisibility["PUBLIC"] = "public";
})(PostVisibility || (exports.PostVisibility = PostVisibility = {}));
var PostStatus;
(function (PostStatus) {
    PostStatus["ACTIVE"] = "active";
    PostStatus["HIDDEN"] = "hidden";
    PostStatus["REMOVED"] = "removed";
})(PostStatus || (exports.PostStatus = PostStatus = {}));
var MeetupStatus;
(function (MeetupStatus) {
    MeetupStatus["OPEN"] = "open";
    MeetupStatus["FULL"] = "full";
    MeetupStatus["CANCELLED"] = "cancelled";
    MeetupStatus["COMPLETED"] = "completed";
})(MeetupStatus || (exports.MeetupStatus = MeetupStatus = {}));
var MarketplaceListingStatus;
(function (MarketplaceListingStatus) {
    MarketplaceListingStatus["ACTIVE"] = "active";
    MarketplaceListingStatus["SOLD"] = "sold";
    MarketplaceListingStatus["REMOVED"] = "removed";
})(MarketplaceListingStatus || (exports.MarketplaceListingStatus = MarketplaceListingStatus = {}));
var ConversationType;
(function (ConversationType) {
    ConversationType["DIRECT"] = "direct";
    ConversationType["GROUP"] = "group";
    ConversationType["MEETUP"] = "meetup";
})(ConversationType || (exports.ConversationType = ConversationType = {}));
var ConversationMemberRole;
(function (ConversationMemberRole) {
    ConversationMemberRole["MEMBER"] = "member";
    ConversationMemberRole["ADMIN"] = "admin";
    ConversationMemberRole["OWNER"] = "owner";
})(ConversationMemberRole || (exports.ConversationMemberRole = ConversationMemberRole = {}));
var MessageType;
(function (MessageType) {
    MessageType["TEXT"] = "text";
    MessageType["IMAGE"] = "image";
    MessageType["VIDEO"] = "video";
    MessageType["FILE"] = "file";
    MessageType["VOICE"] = "voice";
    MessageType["SYSTEM"] = "system";
})(MessageType || (exports.MessageType = MessageType = {}));
var NotificationType;
(function (NotificationType) {
    NotificationType["MEETUP_NEARBY"] = "meetup_nearby";
    NotificationType["MEETUP_MISSING_PLAYER"] = "meetup_missing_player";
    NotificationType["MEETUP_USER_JOINED"] = "meetup_user_joined";
    NotificationType["MEETUP_USER_LEFT"] = "meetup_user_left";
    NotificationType["MEETUP_STARTS_SOON"] = "meetup_starts_soon";
    NotificationType["DIRECT_MESSAGE"] = "direct_message";
    NotificationType["GROUP_MESSAGE"] = "group_message";
    NotificationType["POST_LIKE"] = "post_like";
    NotificationType["POST_COMMENT"] = "post_comment";
    NotificationType["COMMENT_REPLY"] = "comment_reply";
    NotificationType["NEW_FOLLOWER"] = "new_follower";
    NotificationType["MARKETPLACE_MESSAGE"] = "marketplace_message";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
var ReportTargetType;
(function (ReportTargetType) {
    ReportTargetType["USER"] = "user";
    ReportTargetType["POST"] = "post";
    ReportTargetType["COMMENT"] = "comment";
    ReportTargetType["MEETUP"] = "meetup";
    ReportTargetType["MARKETPLACE"] = "marketplace";
    ReportTargetType["MESSAGE"] = "message";
})(ReportTargetType || (exports.ReportTargetType = ReportTargetType = {}));
var ReportStatus;
(function (ReportStatus) {
    ReportStatus["OPEN"] = "open";
    ReportStatus["REVIEWING"] = "reviewing";
    ReportStatus["RESOLVED"] = "resolved";
    ReportStatus["DISMISSED"] = "dismissed";
})(ReportStatus || (exports.ReportStatus = ReportStatus = {}));
var MediaType;
(function (MediaType) {
    MediaType["IMAGE"] = "image";
    MediaType["VIDEO"] = "video";
})(MediaType || (exports.MediaType = MediaType = {}));
var CommentStatus;
(function (CommentStatus) {
    CommentStatus["ACTIVE"] = "active";
    CommentStatus["HIDDEN"] = "hidden";
    CommentStatus["REMOVED"] = "removed";
})(CommentStatus || (exports.CommentStatus = CommentStatus = {}));
var FeedType;
(function (FeedType) {
    FeedType["FOR_YOU"] = "for_you";
    FeedType["FOLLOWING"] = "following";
    FeedType["NEARBY"] = "nearby";
})(FeedType || (exports.FeedType = FeedType = {}));
//# sourceMappingURL=enums.js.map