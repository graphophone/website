export const withCursor = (path: string, lastId?: number) =>
        `${path}${lastId === undefined ? '' : `?lastId=${lastId}`}`;

const withSearch = (path: string, searchToken: string, limit: number, lastId?: number) =>
        `${path}?searchToken=${encodeURIComponent(searchToken)}&limit=${limit}${lastId === undefined ? '' : `&lastId=${lastId}`}`;

const authBase = '/api/auth';
export const loginEndpoint = `${authBase}/login`;
export const signUpEndpoint = `${authBase}/sign-up`;
export const logoutEndpoint = `${authBase}/logout`;
export const refreshEndpoint = `${authBase}/refresh`;

const userBase = '/api/users';
export const meEndpoint = `${userBase}/me`;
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
export const userFollowersEndpoint = (userId: number, pageNumber: number) =>
        `${userBase}/${userId}/followers?pageNumber=${pageNumber}`;
export const userFollowingsEndpoint = (userId: number, pageNumber: number) =>
        `${userBase}/${userId}/followings?pageNumber=${pageNumber}`;
export const updatePasswordEndpoint = `${userBase}/me/password`;
export const searchUsersEndpoint = (searchToken: string, limit: number, lastId?: number) =>
        withSearch(`${userBase}/search`, searchToken, limit, lastId);

const categoriesBase = '/api/categories';
export const searchCategoriesEndpoint = `${categoriesBase}`;

const tracksBase = '/api/tracks';
export const createTrackEndpoint = `${tracksBase}/`;
export const requestUploadThumbnailEndpoint = (trackId: number) =>
        `${tracksBase}/request-upload-image/${trackId}`;
export const removeThumbnailEndpoint = (trackId: number) =>
        `${tracksBase}/remove-image/${trackId}`;
export const notifyUploadThumbnailEndpoint = (trackId: number) =>
        `${tracksBase}/notify-upload-image/${trackId}`;
export const trackEndpoint = (trackId: number) => `${tracksBase}/${trackId}`;
export const userTracksEndpoint = (userId: number, lastId?: number) =>
        withCursor(`${tracksBase}/user/${userId}`, lastId);
export const userLikedTracksEndpoint = (userId: number, lastId?: number) =>
        withCursor(`${tracksBase}/user/${userId}/liked`, lastId);
export const userListeningHistoryEndpoint = (userId: number, lastId?: number) =>
        withCursor(`${tracksBase}/listening-history/${userId}`, lastId);
export const clearListeningHistoryEndpoint = `${tracksBase}/listening-history`;
export const updateTrackEndpoint = (trackId: number) => `${tracksBase}/${trackId}`;
export const deleteTrackEndpoint = (trackId: number) => `${tracksBase}/${trackId}`;
export const requestUploadTrackAudioEndpoint = (trackId: number) =>
        `${tracksBase}/request-upload-audio/${trackId}`;
export const notifyUploadTrackAudioEndpoint = (trackId: number) =>
        `${tracksBase}/notify-upload-audio/${trackId}`;
export const requestTrackPlayEndpoint = (trackId: number) => `${tracksBase}/${trackId}/play`;
export const toggleTrackLikeEndpoint = (trackId: number) => `${tracksBase}/${trackId}/like`;
export const searchTracksEndpoint = (searchToken: string, limit: number, lastId?: number) =>
        withSearch(`${tracksBase}/search`, searchToken, limit, lastId);

const commentsBase = '/api/comments';
export const createCommentEndpoint = `${commentsBase}/`;
export const commentEndpoint = (commentId: number) => `${commentsBase}/${commentId}`;
export const toggleCommentLikeEndpoint = (commentId: number) => `${commentsBase}/${commentId}/like`;
export const trackCommentsEndpoint = (trackId: number, pageNumber: number) =>
        `${commentsBase}/track/${trackId}?pageNumber=${pageNumber}`;
export const userCommentsEndpoint = (userId: number, pageNumber: number) =>
        `${commentsBase}/user/${userId}?pageNumber=${pageNumber}`;

const playlistsBase = '/api/playlists';
export const createPlaylistEndpoint = `${playlistsBase}/`;
export const userPlaylistsEndpoint = (userId: number, lastId?: number) =>
        withCursor(`${playlistsBase}/user/${userId}`, lastId);
export const userLikedPlaylistsEndpoint = (userId: number, lastId?: number) =>
        withCursor(`${playlistsBase}/user/${userId}/liked`, lastId);
export const playlistEndpoint = (playlistId: number) => `${playlistsBase}/${playlistId}`;
export const togglePlaylistTrackEndpoint = (playlistId: number) =>
        `${playlistsBase}/${playlistId}/tracks`;
export const playlistTracksEndpoint = (playlistId: number, lastId?: number) =>
        withCursor(`${playlistsBase}/${playlistId}/tracks`, lastId);
export const togglePlaylistLikeEndpoint = (playlistId: number) =>
        `${playlistsBase}/${playlistId}/like`;
export const playlistsForTrackEndpoint = (trackId: number, searchToken: string) =>
        `${playlistsBase}/for-track/${trackId}?searchToken=${encodeURIComponent(searchToken)}`;
export const searchPlaylistsEndpoint = (searchToken: string, limit: number, lastId?: number) =>
        withSearch(`${playlistsBase}/search`, searchToken, limit, lastId);
