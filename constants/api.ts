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

const categoriesBase = '/api/categories';
export const searchCategoriesEndpoint = `${categoriesBase}`;

const musicBase = '/api/music';
export const createMusicEndpoint = `${musicBase}/`;
export const requestUploadThumbnailEndpoint = (musicId: number) =>
        `${musicBase}/request-upload-image/${musicId}`;
export const removeThumbnailEndpoint = (musicId: number) =>
        `${musicBase}/remove-image/${musicId}`;
export const notifyUploadThumbnailEndpoint = (musicId: number) =>
        `${musicBase}/notify-upload-image/${musicId}`;
export const musicEndpoint = (musicId: number) => `${musicBase}/${musicId}`;
export const userMusicEndpoint = (userId: number, pageNumber: number) =>
        `${musicBase}/user/${userId}?pageNumber=${pageNumber}`;
export const updateMusicEndpoint = (musicId: number) => `${musicBase}/${musicId}`;
export const deleteMusicEndpoint = (musicId: number) => `${musicBase}/${musicId}`;
export const requestUploadMusicAudioEndpoint = (musicId: number) =>
        `${musicBase}/request-upload-audio/${musicId}`;
export const notifyUploadMusicAudioEndpoint = (musicId: number) =>
        `${musicBase}/notify-upload-audio/${musicId}`;
export const requestMusicPlayEndpoint = (musicId: number) => `${musicBase}/${musicId}/play`;
export const toggleMusicLikeEndpoint = (musicId: number) => `${musicBase}/${musicId}/like`;

const commentsBase = '/api/comments';
export const createCommentEndpoint = `${commentsBase}/`;
export const commentEndpoint = (commentId: number) => `${commentsBase}/${commentId}`;
export const toggleCommentLikeEndpoint = (commentId: number) => `${commentsBase}/${commentId}/like`;
export const musicCommentsEndpoint = (musicId: number, pageNumber: number) =>
        `${commentsBase}/music/${musicId}?pageNumber=${pageNumber}`;
export const userCommentsEndpoint = (userId: number, pageNumber: number) =>
        `${commentsBase}/user/${userId}?pageNumber=${pageNumber}`;

const playlistsBase = '/api/playlists';
export const createPlaylistEndpoint = `${playlistsBase}/`;
export const userPlaylistsEndpoint = (userId: number, lastId?: number) =>
        `${playlistsBase}/user/${userId}${lastId === undefined ? '' : `?lastId=${lastId}`}`;
export const playlistEndpoint = (playlistId: number) => `${playlistsBase}/${playlistId}`;
export const togglePlaylistMusicEndpoint = (playlistId: number) =>
        `${playlistsBase}/${playlistId}/music`;
export const playlistMusicEndpoint = (playlistId: number, lastId?: number) =>
        `${playlistsBase}/${playlistId}/music${lastId === undefined ? '' : `?lastId=${lastId}`}`;
