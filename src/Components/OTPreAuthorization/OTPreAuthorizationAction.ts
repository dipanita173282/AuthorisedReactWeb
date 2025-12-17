import { OTPREAUTH_LOGIN_GETSCREENTEXT } from "../OTPreAuthLogin/OTPreAuthLoginActionType";
import { OTPREAUTH_GET_EMP_DETAILS_FETCH, OTPREAUTH_GET_PRINT_CONTENT, OTPREAUTH_GETOTPREAUTHORIZATIONDATA, OTPREAUTH_GETSCREENTEXT, OTPREAUTH_UPDATE_OTPREAUTH_DATA } from "./OTPreAuthorizationActionType";

const apiConfig = window as any;

const BASE_API_URL = apiConfig.BASE_API_URL.charAt(apiConfig.BASE_API_URL.length - 1) === "/"
    ? apiConfig.BASE_API_URL.substring(0, apiConfig.BASE_API_URL.length - 1)
    : apiConfig.BASE_API_URL;

const COMMON_UTILITY_BASE_API_URL = apiConfig.COMMON_UTILITY_BASE_API_URL.charAt(apiConfig.COMMON_UTILITY_BASE_API_URL.length - 1) === "/"
    ? apiConfig.COMMON_UTILITY_BASE_API_URL.substring(0, apiConfig.COMMON_UTILITY_BASE_API_URL.length - 1)
    : apiConfig.COMMON_UTILITY_BASE_API_URL;

const BasicAuthentication = apiConfig.BasicAuthentication;

const getAuthorizedHeaders = {
    "accept": "application/json",
    "Authorization": "Basic " + btoa(BasicAuthentication),
};

const postAuthorizedHeaders = {
    "Content-Type": "application/json",
    "Authorization": "Basic " + btoa(BasicAuthentication),
};

const GetScreenTextActionType = (param: any) => {
    let actionType = "";
    if (param.screenId === 1) {
        actionType = OTPREAUTH_LOGIN_GETSCREENTEXT;
    }
    else {
        actionType = OTPREAUTH_GETSCREENTEXT;
    }
    return actionType;
}

export const GetScreenTextValues = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            COMMON_UTILITY_BASE_API_URL + '/GetScreenTextValues?applicationAbbreviation=' + param.applicationAbbreviation + "&languageId=" + param.languageId + "&screenId=" + param.screenId,
            {
                method: 'GET',
                headers: getAuthorizedHeaders,
            }
        )
        const actionType = GetScreenTextActionType(param);
        const data = await response.json();
        return dispatch({
            type: actionType,
            payload: data,
        });
    } catch (err) {
        console.error("Error in OTPreAuthorizationAction.ts > GetScreenTextValues: " + err);
    }
};

export const GetOTPreAuthorizationData = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_API_URL + "/GetOTPreAuthorizationData",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = param.calledFrom === "EMP_DETAILS_FETCH" ? OTPREAUTH_GET_EMP_DETAILS_FETCH : OTPREAUTH_GETOTPREAUTHORIZATIONDATA;
        return dispatch({
            type: actionType,
            payload: { ...data, ...param }
        });
    } catch (err) {
        console.error("Error in OTPreAuthorizationAction.ts > GetOTPreAuthorizationData: " + err);
    }
};

export const UpdateOTPreAuthorizationData = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_API_URL + "/UpdateOTPreAuthorizationData",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = OTPREAUTH_UPDATE_OTPREAUTH_DATA;
        return dispatch({
            type: actionType,
            payload: data
        });
    } catch (err) {
        console.error("Error in OTPreAuthorizationAction.ts > GetOTPreAuthorizationData: " + err);
    }
};

export const GetOTPreAuthPrintContent = (param: any) => async (dispatch: any) => {
    try {
        const response = await fetch(
            BASE_API_URL + "/GetOTPreAuthPrintContent",
            {
                method: "POST",
                headers: postAuthorizedHeaders,
                body: JSON.stringify(param)
            }
        );
        const data = await response.json();
        const actionType = OTPREAUTH_GET_PRINT_CONTENT;
        return dispatch({
            type: actionType,
            payload: data
        });
    } catch (err) {
        console.error("Error in OTPreAuthorizationAction.ts > GetPrintContent: " + err);
    }
};