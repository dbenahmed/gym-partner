import React, { useEffect, useState, useContext } from "react";
import { defaultUrl } from "@/constants/constants";
import axios from "axios";
import { handleError } from "@/lib/handleError";
import { Alert, Platform } from "react-native";
import * as SecureStore from 'expo-secure-store';





const AuthContext = React.createContext();


const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

export const getTokenMobile = async () => {
    if (!isNative) {
        return null;
    }
    const token = await SecureStore.getItemAsync('access-token');
    if (token) {
        return token;
    } else {
        return null;
    }
}

export const AuthProvider = ({ children }) => {

    const [userId, setUserId] = useState(null);
    const [splashLoading, setSplashLoading] = useState(true);
    const [authenticated, setAuthenticated] = useState(null);



    const register = async (username, password, firstname, lastname) => {
        try {
            const { data } = await axios.post(`${defaultUrl}/auth/register`, {
                username, password, firstname, lastname
            })
            if (data.success) {
                return {
                    success: true,
                    message: data.message,
                }
            } else {
                return {
                    success: false,
                    message: data.message,
                }
            }

        } catch (e) {
            const errorResponse = handleError(e);
            return errorResponse
        }
    }
    const login = async (username, password) => {
        try {
            const { data } = await axios.post(`${defaultUrl}/auth/login`, {
                username, password
            }, {
                withCredentials: true
            })
            if (data.success) {
                // settings up the user id and the access token into the cookie ( web ) happens automatically on the backend. or async storage ( mobile )
                if (isNative) {
                    await SecureStore.setItemAsync('user-id', JSON.stringify(data.data.id));
                    await SecureStore.setItemAsync('access-token', data.data.accessToken);
                }
                setUserId(data.data.id)
                setAuthenticated(data.data.accessToken);
                return {
                    success: true, message: data.message
                }
            } else {
                return {
                    success: false,
                    message: data.message || "Login failed",
                }
            }
        } catch (e) {
            const errorResponse = handleError(e);
            return errorResponse
        }
    }
    const logout = async () => {
        try {
            const token = await getTokenMobile();
            await axios.post(
                `${defaultUrl}/auth/logout`,
                {},
                {
                    withCredentials: true,
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                },
            )
            return { success: true };
        } catch (e) {
            const errorResponse = handleError(e);
            return errorResponse
        } finally {
            setAuthenticated(null);
            setUserId(null);
            if (isNative) {
                await SecureStore.deleteItemAsync('user-id').catch(() => {});
                await SecureStore.deleteItemAsync('access-token').catch(() => {});
            }
        }
    }
    const isLoggedIn = async () => {
        try {
            let header = {}
            let token = null;
            if (isNative) {
                token = await getTokenMobile();
                if (!token) {
                    return {
                        success: false,
                        message: "No token found",
                    };
                }
                header = {
                    Authorization: `Bearer ${token}`
                }
            }
            const { data } = await axios.get(`${defaultUrl}/auth/check`, {
                timeout: 5000, // 5 seconds timeout 
                withCredentials: true,
                headers: header,
            });
            if (data.success) {
                let storedUserId = null;
                if (isNative) {
                    const rawUserId = await SecureStore.getItemAsync('user-id');
                    storedUserId = rawUserId ? parseInt(rawUserId, 10) : null;
                }
                setUserId(storedUserId);
                setAuthenticated(token || data.accessToken || true);
                return {
                    success: true,
                    message: data.message,
                };
            } else {
                return {
                    success: false,
                    message: data.message || "Not authenticated",
                };
            }
        } catch (e) {
            const errorResponse = handleError(e);
            return errorResponse
        }
    }


    useEffect(() => {
        let isMounted = true;
        const run = async () => {
            try {
                const loggedIn = await isLoggedIn();
                if (!isMounted) return;
                if (loggedIn?.success) {
                    setSplashLoading(false);
                } else if (loggedIn?.status === 408) {
                    Alert.alert(
                        "Session Timeout",
                        "Your session has timed out. Please try again or sign in.",
                        [
                            {
                                text: "Sign In",
                                onPress: () => {
                                    if (isMounted) setSplashLoading(false);
                                },
                            },
                            {
                                text: "Retry",
                                onPress: () => {
                                    if (isMounted) run();
                                },
                            },
                        ],
                    );
                } else {
                    setSplashLoading(false);
                }
            } catch {
                if (isMounted) setSplashLoading(false);
            }
        }
        run();
        return () => {
            isMounted = false;
        };
    }, []);



    return (
        <AuthContext.Provider value={{ splashLoading, authenticated, setAuthenticated, setSplashLoading, register, login, isLoggedIn, logout, userId, setUserId }}>{children}</AuthContext.Provider>
    )
}

export default function useAuth() { return useContext(AuthContext) }