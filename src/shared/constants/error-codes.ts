export const ERROR_CODES = {
  ANILIST_USER_NOT_FOUND: {
    code: "ANILIST_USER_NOT_FOUND",
    status: 404,
  },
  ANILIST_PRIVATE_LIBRARY: {
    code: "ANILIST_PRIVATE_LIBRARY",
    status: 403,
  },
  USER_NOT_FOUND: {
    code: "USER_NOT_FOUND",
    status: 404,
  },
  IMAGE_TYPE_NOT_SUPPORTED: {
    code: "IMAGE_TYPE_NOT_SUPPORTED",
    status: 415,
  },
  FAILED_TO_UPLOAD_IMAGE: {
    code: "FAILED_TO_UPLOAD_IMAGE",
    status: 400,
  },
  STORAGE_QUOTA_EXCEEDED: {
    code: "STORAGE_QUOTA_EXCEEDED",
    status: 507,
  },
  RATE_LIMIT_EXCEEDED: {
    code: "RATE_LIMIT_EXCEEDED",
    status: 429,
  },
  IGDB_SERVICE_UNAVAILABLE: {
    code: "GAME_SERVICE_UNAVAILABLE",
    status: 503,
  },
  IGDB_GAME_NOT_FOUND: {
    code: "IGDB_GAME_NOT_FOUND",
    status: 404,
  },
  GAME_NOT_FOUND: {
    code: "GAME_NOT_FOUND",
    status: 404,
  },
  GAME_ALREADY_REFRESHED: {
    code: "GAME_ALREADY_REFRESHED",
    status: 409,
  },
  INVALID_VIDEO_URL: {
    code: "INVALID_VIDEO_URL",
    status: 400,
  },
  INTERNAL_SERVER_ERROR: {
    code: "INTERNAL_SERVER_ERROR",
    status: 500,
  },
  NOT_FOUND: {
    code: "NOT_FOUND",
    status: 404,
  },
  DATABASE_CONFLICT: {
    code: "DATABASE_CONFLICT",
    status: 409,
  },
  DATABASE_ITEM_NOT_FOUND: {
    code: "DATABASE_ITEM_NOT_FOUND",
    status: 404,
  },
  DATABASE_VALIDATION_ERROR: {
    code: "DATABASE_VALIDATION_ERROR",
    status: 422,
  },
  CONFLICT: {
    code: "CONFLICT",
    status: 409,
  },
  UNAUTHORIZED: {
    code: "UNAUTHORIZED",
    status: 401,
  },
  UNPROCESSABLE_ENTITY: {
    code: "UNPROCESSABLE_ENTITY",
    status: 422,
  },
  PROFILE_NOT_FOUND: {
    code: "PROFILE_NOT_FOUND",
    status: 404,
  },
  COMMENT_NOT_FOUND: {
    code: "COMMENT_NOT_FOUND",
    status: 404,
  },
  POST_NOT_FOUND: {
    code: "POST_NOT_FOUND",
    status: 404,
  },
  REACTION_NOT_FOUND: {
    code: "REACTION_NOT_FOUND",
    status: 404,
  },
  NOTIFICATION_NOT_FOUND: {
    code: "NOTIFICATION_NOT_FOUND",
    status: 404,
  },
  TMDB_SERVICE_UNAVAILABLE: {
    code: "TMDB_SERVICE_UNAVAILABLE",
    status: 503,
  },
  USER_CANNOT_FOLLOW_SELF: {
    code: "USER_CANNOT_FOLLOW_SELF",
    status: 400,
  },
  USER_ALREADY_FOLLOWING: {
    code: "USER_ALREADY_FOLLOWING",
    status: 400,
  },
  USER_NOT_FOLLOWING: {
    code: "USER_NOT_FOLLOWING",
    status: 400,
  },
  INVALID_BOOK_COVER: {
    code: "INVALID_BOOK_COVER",
    status: 422,
  },
  BOOK_NOT_FOUND: {
    code: "BOOK_NOT_FOUND",
    status: 404,
  },
  TV_SHOW_NOT_FOUND: {
    code: "TVSHOW_NOT_FOUND",
    status: 404,
  },
  TV_SHOW_ALREADY_REFRESHED: {
    code: "TV_SHOW_ALREADY_REFRESHED",
    status: 409,
  },
  MOVIE_NOT_FOUND: {
    code: "MOVIE_NOT_FOUND",
    status: 404,
  },
  MOVIE_ALREADY_REFRESHED: {
    code: "MOVIE_ALREADY_REFRESHED",
    status: 409,
  },
  MOVIE_FRANCHISE_NOT_FOUND: {
    code: "MOVIE_FRANCHISE_NOT_FOUND",
    status: 404,
  },
  GAME_FRANCHISE_NOT_FOUND: {
    code: "GAME_FRANCHISE_NOT_FOUND",
    status: 404,
  },
  BOOK_FRANCHISE_NOT_FOUND: {
    code: "BOOK_FRANCHISE_NOT_FOUND",
    status: 404,
  },
  PERSON_NOT_FOUND: {
    code: "PERSON_NOT_FOUND",
    status: 404,
  },
  COMPANY_NOT_FOUND: {
    code: "COMPANY_NOT_FOUND",
    status: 404,
  },
  MANGA_NOT_FOUND: {
    code: "MANGA_NOT_FOUND",
    status: 404,
  },
  ANIME_NOT_FOUND: {
    code: "ANIME_NOT_FOUND",
    status: 404,
  },
  TENRAI_SERVICE_UNAVAILABLE: {
    code: "TENRAI_SERVICE_UNAVAILABLE",
    status: 503,
  },
  ANILIST_SERVICE_UNAVAILABLE: {
    code: "ANILIST_SERVICE_UNAVAILABLE",
    status: 503,
  },
  PSN_SERVICE_UNAVAILABLE: {
    code: "PSN_SERVICE_UNAVAILABLE",
    status: 503,
  },
  PSN_INVALID_NPSSO: {
    code: "PSN_INVALID_NPSSO",
    status: 400,
  },
  PSN_ACCOUNT_NOT_LINKED: {
    code: "PSN_ACCOUNT_NOT_LINKED",
    status: 404,
  },
  PSN_TROPHIES_ALREADY_REFRESHED: {
    code: "PSN_TROPHIES_ALREADY_REFRESHED",
    status: 409,
  },
  ANIME_ALREADY_REFRESHED: {
    code: "ANIME_ALREADY_REFRESHED",
    status: 409,
  },
  BOOK_ALREADY_REFRESHED: {
    code: "BOOK_ALREADY_REFRESHED",
    status: 409,
  },
  MANGA_ALREADY_REFRESHED: {
    code: "MANGA_ALREADY_REFRESHED",
    status: 409,
  },
  HARDCOVER_SERVICE_UNAVAILABLE: {
    code: "HARDCOVER_SERVICE_UNAVAILABLE",
    status: 503,
  },
  HARDCOVER_BOOK_NOT_FOUND: {
    code: "HARDCOVER_BOOK_NOT_FOUND",
    status: 404,
  },
  FAVORITE_ALREADY_EXISTS: {
    code: "FAVORITE_ALREADY_EXISTS",
    status: 409,
  },
  FAVORITE_NOT_FOUND: {
    code: "FAVORITE_NOT_FOUND",
    status: 404,
  },
  FEED_EVENT_NOT_FOUND: {
    code: "FEED_EVENT_NOT_FOUND",
    status: 404,
  },
  LIST_ALREADY_EXISTS: {
    code: "LIST_ALREADY_EXISTS",
    status: 409,
  },
  LIST_NOT_FOUND: {
    code: "LIST_NOT_FOUND",
    status: 404,
  },
  LIST_ITEM_ALREADY_EXISTS: {
    code: "LIST_ITEM_ALREADY_EXISTS",
    status: 409,
  },
  LIST_ITEM_NOT_FOUND: {
    code: "LIST_ITEM_NOT_FOUND",
    status: 404,
  },
  SETUP_PHOTO_NOT_FOUND: {
    code: "SETUP_PHOTO_NOT_FOUND",
    status: 404,
  },
  SETUP_ITEM_NOT_FOUND: {
    code: "SETUP_ITEM_NOT_FOUND",
    status: 404,
  },
  SETUP_PHOTO_LIMIT_REACHED: {
    code: "SETUP_PHOTO_LIMIT_REACHED",
    status: 409,
  },
  SETUP_ITEM_LIMIT_REACHED: {
    code: "SETUP_ITEM_LIMIT_REACHED",
    status: 409,
  },
  PROFILE_LINK_NOT_FOUND: {
    code: "PROFILE_LINK_NOT_FOUND",
    status: 404,
  },
  PROFILE_LINK_LIMIT_REACHED: {
    code: "PROFILE_LINK_LIMIT_REACHED",
    status: 409,
  },
  WATCH_LINK_NOT_FOUND: {
    code: "WATCH_LINK_NOT_FOUND",
    status: 404,
  },
  WATCH_LINK_LIMIT_REACHED: {
    code: "WATCH_LINK_LIMIT_REACHED",
    status: 409,
  },
  REVIEW_NOT_FOUND: {
    code: "REVIEW_NOT_FOUND",
    status: 404,
  },
  REVIEW_ALREADY_EXISTS: {
    code: "REVIEW_ALREADY_EXISTS",
    status: 409,
  },
  PROGRESS_NOT_FOUND: {
    code: "PROGRESS_NOT_FOUND",
    status: 404,
  },
  MEDIA_NOT_RELEASED: {
    code: "MEDIA_NOT_RELEASED",
    status: 409,
  },
  INVALID_GAME_PLATFORMS: {
    code: "INVALID_GAME_PLATFORMS",
    status: 400,
  },
  INVALID_CHAPTERS_READ: {
    code: "INVALID_CHAPTERS_READ",
    status: 400,
  },
  INVALID_PAGES_READ: {
    code: "INVALID_PAGES_READ",
    status: 400,
  },
  INVALID_EPISODES_WATCHED: {
    code: "INVALID_EPISODES_WATCHED",
    status: 400,
  },
  ANIME_EPISODES_NOT_FOUND: {
    code: "ANIME_EPISODES_NOT_FOUND",
    status: 404,
  },
  EPISODE_NOT_FOUND: {
    code: "EPISODE_NOT_FOUND",
    status: 404,
  },
  TV_SHOW_SEASONS_NOT_FOUND: {
    code: "TV_SHOW_SEASONS_NOT_FOUND",
    status: 404,
  },
  STRIPE_NOT_CONFIGURED: {
    code: "STRIPE_NOT_CONFIGURED",
    status: 503,
  },
  STRIPE_WEBHOOK_ERROR: {
    code: "STRIPE_WEBHOOK_ERROR",
    status: 400,
  },
  STRIPE_DONATE_PRODUCT_NOT_FOUND: {
    code: "STRIPE_DONATE_PRODUCT_NOT_FOUND",
    status: 404,
  },
  STRIPE_PRODUCT_NOT_FOUND: {
    code: "STRIPE_PRODUCT_NOT_FOUND",
    status: 404,
  },
  STRIPE_PRICE_NOT_FOUND: {
    code: "STRIPE_PRICE_NOT_FOUND",
    status: 404,
  },
  STRIPE_SUBSCRIPTION_NOT_FOUND: {
    code: "STRIPE_SUBSCRIPTION_NOT_FOUND",
    status: 404,
  },
  PAYMENT_NOT_FOUND: {
    code: "PAYMENT_NOT_FOUND",
    status: 404,
  },
  STRIPE_SUBSCRIPTION_NO_UPGRADE: {
    code: "STRIPE_SUBSCRIPTION_NO_UPGRADE",
    status: 400,
  },
  ACTIVE_SUBSCRIPTION_EXISTS: {
    code: "ACTIVE_SUBSCRIPTION_EXISTS",
    status: 400,
  },
  INVALID_CURRENCY: {
    code: "INVALID_CURRENCY",
    status: 400,
  },
  USER_CANNOT_UNFOLLOW_SELF: {
    code: "USER_CANNOT_UNFOLLOW_SELF",
    status: 400,
  },
  USER_USERNAME_ALREADY_EXISTS: {
    code: "USER_USERNAME_ALREADY_EXISTS",
    status: 409,
  },
  COSMETIC_NOT_FOUND: {
    code: "COSMETIC_NOT_FOUND",
    status: 404,
  },
  COSMETIC_LOCKED: {
    code: "COSMETIC_LOCKED",
    status: 403,
  },
  COSMETIC_NOT_PURCHASABLE: {
    code: "COSMETIC_NOT_PURCHASABLE",
    status: 400,
  },
  COSMETIC_ALREADY_OWNED: {
    code: "COSMETIC_ALREADY_OWNED",
    status: 409,
  },
  INSUFFICIENT_BALANCE: {
    code: "INSUFFICIENT_BALANCE",
    status: 409,
  },
  MISSION_NOT_FOUND: {
    code: "MISSION_NOT_FOUND",
    status: 404,
  },
  MISSION_KEY_ALREADY_EXISTS: {
    code: "MISSION_KEY_ALREADY_EXISTS",
    status: 409,
  },
  FORBIDDEN_ROLE: {
    code: "FORBIDDEN_ROLE",
    status: 403,
  },
  CHAT_NOT_FRIENDS: {
    code: "CHAT_NOT_FRIENDS",
    status: 403,
  },
  CONVERSATION_NOT_FOUND: {
    code: "CONVERSATION_NOT_FOUND",
    status: 404,
  },
  MESSAGE_NOT_FOUND: {
    code: "MESSAGE_NOT_FOUND",
    status: 404,
  },
  MESSAGE_ALREADY_DELETED: {
    code: "MESSAGE_ALREADY_DELETED",
    status: 409,
  },
  REPORT_NOT_FOUND: {
    code: "REPORT_NOT_FOUND",
    status: 404,
  },
  REPORT_ALREADY_EXISTS: {
    code: "REPORT_ALREADY_EXISTS",
    status: 409,
  },
  CANNOT_REPORT_SELF: {
    code: "CANNOT_REPORT_SELF",
    status: 400,
  },
  USER_CANNOT_CHANGE_OWN_ROLE: {
    code: "USER_CANNOT_CHANGE_OWN_ROLE",
    status: 400,
  },
} as const;
