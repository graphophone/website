export interface BasicUserData {
    userId: number;
    username: string;
    avatarUrl: string | null;
}

export interface AdminData {
    email: string;
}

export type AccountData =
    | { role: "user"; data: BasicUserData }
    | { role: "admin"; data: AdminData };

export interface FullUserData extends BasicUserData {
    bannerUrl: string | null;
    firstName: string | null;
    lastName: string | null;
    bio: string | null;
    country: string | null;
    city: string | null;
    email: string | null;
}

export interface FollowsCountData {
    followerCount: number;
    followingCount: number;
    isFollowed: boolean;
}

export interface UserFollowData {
    isFollowed: boolean;
}

export interface FollowData {
    user: BasicUserData;
    followsCount: FollowsCountData | null;
}

export interface FollowsPage {
    follows: FollowData[];
    lastId: number | null;
}