const apiUrl = process.env.NEXT_PUBLIC_API_URL;

const authBase = `${apiUrl}/auth`;
export const loginEndpoint = `${authBase}/login`;
export const signUpEndpoint = `${authBase}/sign-up`;
export const logoutEndpoint = `${authBase}/logout`;
export const refreshEndpoint = `${authBase}/refresh`;

const userBase = `${apiUrl}/users`;
export const meEndpoint = `${userBase}/me`;
export const userEndpoint = (userId: number) => `${userBase}/${userId}`;
export const myFullUserEndpoint = `${userBase}/me/full`;
export const updateMeEndpoint = `${userBase}/me`;
export const requestUploadAvatarEndpoint = `${userBase}/request-upload-image`;
export const removeAvatarEndpoint = `${userBase}/remove-image?imageType=avatar`;
export const notifyUploadAvatarEndpoint = `${userBase}/notify-upload-image?imageType=avatar`;
export const requestUploadBannerEndpoint = `${userBase}/request-upload-image`;
export const removeBannerEndpoint = `${userBase}/remove-image?imageType=banner`;
export const notifyUploadBannerEndpoint = `${userBase}/notify-upload-image?imageType=banner`
export const followsCountEndpoint = (userId: number) => `${userBase}/${userId}/follows-count`;
export const toggleFollowEndpoint = (userId: number) => `${userBase}/${userId}/follow`;
export const userFollowersEndpoint = (userId: number) => `${userBase}/${userId}/followers`;
export const userFollowingsEndpoint = (userId: number) => `${userBase}/${userId}/followings`;
export const recentUserActionsEndpoint = (userId: number) => `${userBase}/${userId}/recent`;
export const updatePasswordEndpoint = `${userBase}/me/password`;
export const searchUsersEndpoint = `${userBase}/search`;
export const trendingUsersEndpoint = `${userBase}/trending`;

export const feedEndpoint = `${apiUrl}/feed`;

const notificationsBase = `${apiUrl}/notifications`;
export const notificationsEndpoint = notificationsBase;
export const unreadNotificationsCountEndpoint = `${notificationsBase}/unread-count`;
export const markNotificationsReadEndpoint = `${notificationsBase}/read`;
export const markNotificationReadEndpoint = (notificationId: number) =>
        `${notificationsBase}/${notificationId}/read`;

const categoriesBase = `${apiUrl}/categories`;
export const searchCategoriesEndpoint = `${categoriesBase}`;

const tracksBase = `${apiUrl}/tracks`;
export const createTrackEndpoint = `${tracksBase}`;
export const requestUploadThumbnailEndpoint = (trackId: number) =>
        `${tracksBase}/request-upload-image/${trackId}`;
export const removeThumbnailEndpoint = (trackId: number) =>
        `${tracksBase}/remove-image/${trackId}`;
export const notifyUploadThumbnailEndpoint = (trackId: number) =>
        `${tracksBase}/notify-upload-image/${trackId}`;
export const trackEndpoint = (trackId: number) => `${tracksBase}/${trackId}`;
export const userTracksEndpoint = (userId: number) => `${tracksBase}/user/${userId}`;
export const userLikedTracksEndpoint = (userId: number) => `${tracksBase}/user/${userId}/liked`;
export const userListeningHistoryEndpoint = (userId: number) => `${tracksBase}/listening-history/${userId}`;
export const clearListeningHistoryEndpoint = `${tracksBase}/listening-history`;
export const updateTrackEndpoint = (trackId: number) => `${tracksBase}/${trackId}`;
export const deleteTrackEndpoint = (trackId: number) => `${tracksBase}/${trackId}`;
export const requestUploadTrackAudioEndpoint = (trackId: number) =>
        `${tracksBase}/request-upload-audio/${trackId}`;
export const notifyUploadTrackAudioEndpoint = (trackId: number) =>
        `${tracksBase}/notify-upload-audio/${trackId}`;
export const requestTrackPlayEndpoint = (trackId: number) => `${tracksBase}/${trackId}/play`;
export const banReasonEndpoint = (trackId: number) => `${tracksBase}/${trackId}/ban-reason`;
export const toggleTrackLikeEndpoint = (trackId: number) => `${tracksBase}/${trackId}/like`;
export const searchTracksEndpoint = `${tracksBase}/search`;
export const trendingTracksEndpoint = `${tracksBase}/trending`;
export const recommendedTracksEndpoint = `${tracksBase}/recommended`;

const commentsBase = `${apiUrl}/comments`;
export const createCommentEndpoint = `${commentsBase}`;
export const commentEndpoint = (commentId: number) => `${commentsBase}/${commentId}`;
export const toggleCommentLikeEndpoint = (commentId: number) => `${commentsBase}/${commentId}/like`;
export const trackCommentsEndpoint = (trackId: number) => `${commentsBase}/track/${trackId}`;
export const userCommentsEndpoint = (userId: number) => `${commentsBase}/user/${userId}`;

const reportsBase = `${apiUrl}/reports`;
export const createReportEndpoint = `${reportsBase}`;
export const reportsEndpoint = reportsBase;
export const myReportsEndpoint = `${reportsBase}/my-reports`;
export const cancelReportEndpoint = (reportId: number) => `${reportsBase}/${reportId}/cancel`;
export const approveReportEndpoint = (reportId: number) => `${reportsBase}/${reportId}/approve`;
export const dismissReportEndpoint = (reportId: number) => `${reportsBase}/${reportId}/dismiss`;

const playlistsBase = `${apiUrl}/playlists`;
export const createPlaylistEndpoint = `${playlistsBase}`;
export const userPlaylistsEndpoint = (userId: number) => `${playlistsBase}/user/${userId}`;
export const userLikedPlaylistsEndpoint = (userId: number) => `${playlistsBase}/user/${userId}/liked`;
export const playlistEndpoint = (playlistId: number) => `${playlistsBase}/${playlistId}`;
export const togglePlaylistTrackEndpoint = (playlistId: number) =>
        `${playlistsBase}/${playlistId}/tracks`;
export const playlistTracksEndpoint = (playlistId: number) => `${playlistsBase}/${playlistId}/tracks`;
export const requestPlaylistPlayEndpoint = (playlistId: number) => `${playlistsBase}/${playlistId}/play`;
export const togglePlaylistLikeEndpoint = (playlistId: number) =>
        `${playlistsBase}/${playlistId}/like`;
export const playlistsForTrackEndpoint = (trackId: number, searchToken: string) =>
        `${playlistsBase}/for-track/${trackId}?searchToken=${encodeURIComponent(searchToken)}`;
export const searchPlaylistsEndpoint = `${playlistsBase}/search`;
export const trendingPlaylistsEndpoint = `${playlistsBase}/trending`;
