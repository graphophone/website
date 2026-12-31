"use client"

import { loginEndpoint, logoutEndpoint, meEndpoint, refreshEndpoint, signUpEndpoint } from "@/constants/api";
import { isRequestError } from "@/lib/error";
import { LoginForm, SignUpForm } from "@/types/auth/forms";
import { AccountData, AdminData, BasicUserData } from "@/types/user/profile";
import React, { createContext, useEffect, useEffectEvent, useRef, useState } from "react";

const refreshDelayMs = (Number(process.env.NEXT_PUBLIC_ACCESS_TOKEN_EXPIRATION_SECONDS) - 60) * 1000;

const isRefreshDue = (refreshAt: number) => Date.now() >= refreshAt;

const getRefreshAt = () => Date.now() + refreshDelayMs;

export interface IUserContext {
    user: BasicUserData | null;
    admin: AdminData | null;
    isLoading: boolean;
    login: (data: LoginForm) => Promise<number>,
    signUp: (data: SignUpForm) => Promise<number>,
    logout: () => Promise<number>;
    deleteAccount: () => Promise<number>;
    refreshTokens: () => Promise<number>;
    refreshAccount: () => Promise<void>;
    protectedFetch: (
        input: string | URL | Request,
        init?: RequestInit,
    ) => Promise<Response>;
}

export const UserContext = createContext<IUserContext>({
    user: null,
    admin: null,
    isLoading: false,
    login: function (data: LoginForm): Promise<number> {
        throw new Error("Function not implemented.");
    },
    signUp: function (data: SignUpForm): Promise<number> {
        throw new Error("Function not implemented.");
    },
    logout: function (): Promise<number> {
        throw new Error("Function not implemented.");
    },
    deleteAccount: function (): Promise<number> {
        throw new Error("Function not implemented.");
    },
    refreshTokens: function (): Promise<number> {
        throw new Error("Function not implemented.");
    },
    refreshAccount: function (): Promise<void> {
        throw new Error("Function not implemented.");
    },
    protectedFetch: function (input: string | URL | Request, init?: RequestInit): Promise<Response> {
        throw new Error("Function not implemented.");
    }
})

export function UserContextProvider({ children }: { children: React.ReactNode }) {
    const [account, setAccount] = useState<AccountData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const refreshAtRef = useRef<number | null>(null);
    const refreshRequestRef = useRef<Promise<number> | null>(null);
    const user = account?.role === "user" ? account.data : null;
    const admin = account?.role === "admin" ? account.data : null;

    const cancelRefresh = () => {
        if (refreshTimerRef.current !== null) {
            clearTimeout(refreshTimerRef.current);
        }
        refreshTimerRef.current = null;
        refreshAtRef.current = null;
    };

    const scheduleRefresh = () => {
        cancelRefresh();
        if (!(refreshDelayMs > 0)) {
            return;
        }
        refreshAtRef.current = getRefreshAt();
        refreshTimerRef.current = setTimeout(() => void refreshTokens(), refreshDelayMs);
    };

    const login = async (data: LoginForm) => {
        const res = await fetch(loginEndpoint, {
            method: "POST",
            credentials: "include",
            body: JSON.stringify(data),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!isRequestError(res)) {
            scheduleRefresh();
            await loadUser();
        }
        return res.status;
    };

    const signUp = async (data: SignUpForm) => {
        const res = await fetch(signUpEndpoint, {
            method: "POST",
            credentials: "include",
            body: JSON.stringify({
                username: data.username,
                email: data.email,
                password: data.password,
                firstName: data.firstName,
                lastName: data.lastName,
            }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!isRequestError(res)) {
            scheduleRefresh();
            await loadUser();
        }
        console.log({ headers: res.headers });
        return res.status;
    }

    const logout = async () => {
        const res = await fetch(logoutEndpoint, {
            method: "DELETE",
            credentials: "include",
        });
        
        if (!isRequestError(res)) {
            cancelRefresh();
            setAccount(null);
        }
        return res.status;
    }

    const deleteAccount = async () => {
        const res = await protectedFetch(meEndpoint, {
            method: "DELETE",
        });

        if (!isRequestError(res)) {
            await logout();
            setAccount(null);
        }
        return res.status;
    }

    const requestRefresh = async () => {
        const res = await fetch(refreshEndpoint, {
            method: "PATCH",
            credentials: "include",
        });

        if (!isRequestError(res)) {
            scheduleRefresh();
        } else if (res.status === 401) {
            cancelRefresh();
            setAccount(null);
        }
        return res.status;
    }

    const refreshTokens = () => {
        if (refreshRequestRef.current === null) {
            refreshRequestRef.current = requestRefresh().finally(() => {
                refreshRequestRef.current = null;
            });
        }
        return refreshRequestRef.current;
    }

    const protectedFetch = async (
        input: string | URL | Request,
        init?: RequestInit,
    ) => {
        const res = await fetch(input, {
            ...init,
            credentials: "include",
        });
        if (res.status !== 401) {
            return res;
        }
        const refreshStatus = await refreshTokens();
        if (refreshStatus === 401) {
            return res;
        }
        return await fetch(input, {
            ...init,
            credentials: "include",
        });
    }

    const loadUser = async () => {
        setIsLoading(true);

        const res = await protectedFetch(meEndpoint, {
            method: "GET",
            credentials: "include",
        });
        
        if (isRequestError(res)) {
            setAccount(null);
        } else {
            const account: AccountData = await res.json();
            setAccount(account);
        }

        setIsLoading(false);
    }

    const refreshAccount = async () => {
        const res = await protectedFetch(meEndpoint, {
            method: "GET",
        });

        if (!isRequestError(res)) {
            const account: AccountData = await res.json();
            setAccount(account);
        }
    }

    const onVisibilityChange = useEffectEvent(() => {
        if (document.visibilityState !== "visible" || refreshAtRef.current === null) {
            return;
        }
        if (isRefreshDue(refreshAtRef.current)) {
            void refreshTokens();
        }
    });

    useEffect(() => {
        void refreshTokens().then(refreshStatus => {
            if (refreshStatus === 401) {
                setIsLoading(false);
                return;
            }
            return loadUser();
        });
        const handleVisibilityChange = () => onVisibilityChange();
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, []);

    return (
        <UserContext.Provider value={{
            user,
            admin,
            isLoading,
            login,
            signUp,
            logout,
            deleteAccount,
            refreshTokens,
            refreshAccount,
            protectedFetch,
        }}>
            {children}
        </UserContext.Provider>
    )
}