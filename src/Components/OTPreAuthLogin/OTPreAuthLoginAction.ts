import { OTPREAUTH_LOGIN_AUTHENTICATION, OTPREAUTH_LOGIN_FORGETPASSWORD, OTPREAUTH_LOGIN_GETEMPNAMENEMAIL, OTPREAUTH_LOGIN_USERDETAILS } from "./OTPreAuthLoginActionType";

const apiConfig = window as any;

const BASE_API_URL = apiConfig.BASE_API_URL.charAt(apiConfig.BASE_API_URL.length - 1) === "/"
    ? apiConfig.BASE_API_URL.substring(0, apiConfig.BASE_API_URL.length - 1)
    : apiConfig.BASE_API_URL;

const BASE_USER_REGISTRATION_API_URL = apiConfig.BASE_USER_REGISTRATION_API_URL.charAt(apiConfig.BASE_USER_REGISTRATION_API_URL.length - 1) === "/"
    ? apiConfig.BASE_USER_REGISTRATION_API_URL.substring(0, apiConfig.BASE_USER_REGISTRATION_API_URL.length - 1)
    : apiConfig.BASE_USER_REGISTRATION_API_URL;

const BasicAuthentication = apiConfig.BasicAuthentication;

const postAuthorizedHeaders = {
    "Content-Type": "application/json",
    "Authorization": "Basic " + btoa(BasicAuthentication),
};

export const GetOTPreAuthorizationUserDetails = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_API_URL + "/GetOTPreAuthorizationUserDetails",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = OTPREAUTH_LOGIN_USERDETAILS;
        return dispatch({
            type: actionType,
            payload: data
        });
    } catch (err) {
        console.error("Error in OTPreAuthLoginAction.ts > GetOTPreAuthorizationUserDetails: " + err);
    }
};

export const OTPreAuthorizationLogin = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_API_URL + "/OTPreAuthorizationLogin",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = OTPREAUTH_LOGIN_AUTHENTICATION;
        return dispatch({
            type: actionType,
            payload: data
        });
    } catch (err) {
        console.error("Error in OTPreAuthLoginAction.ts > OTPreAuthorizationLogin: " + err);
    }
};

export const GetEmpNameNEmail = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_USER_REGISTRATION_API_URL + "/GetEmpNameNEmailV2",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = OTPREAUTH_LOGIN_GETEMPNAMENEMAIL;
        return dispatch({
            type: actionType,
            payload: data
        });
    } catch (err) {
        console.error("Error in OTPreAuthLoginAction.ts > GetEmpNameNEmail: " + err);
    }
};

export const ForgetPassword = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_USER_REGISTRATION_API_URL + "/ForgetPasswordV2",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = OTPREAUTH_LOGIN_FORGETPASSWORD;
        return dispatch({
            type: actionType,
            payload: data
        });
    } catch (err) {
        console.error("Error in OTPreAuthLoginAction.ts > ForgetPassword: " + err);
    }
};