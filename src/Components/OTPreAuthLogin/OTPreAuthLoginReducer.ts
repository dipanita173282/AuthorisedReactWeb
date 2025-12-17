import { OTPREAUTH_LOGIN_AUTHENTICATION, OTPREAUTH_LOGIN_FORGETPASSWORD, OTPREAUTH_LOGIN_GETEMPNAMENEMAIL, OTPREAUTH_LOGIN_GETSCREENTEXT, OTPREAUTH_LOGIN_PAGERESET, OTPREAUTH_LOGIN_SETSTATE, OTPREAUTH_LOGIN_USERDETAILS } from "./OTPreAuthLoginActionType";
const windowObj = window as any;
const initialState = {
    LBL_LOGIN_HEADER: "OT Pre-Authorization",
    LBL_EMP_ID: "Employee ID",
    LBL_LOGIN: "LOGIN",
    LBL_ENTER_EMPID: "Enter Your Employee ID",
    LBL_ENTER_PASSWORD: "Enter Your Password",
    LBL_NAME: "Name",
    LBL_PASSWORD: "Password",
    LBL_CONTINUE: "Continue",
    LBL_LOGIN_BTN: "Log In",
    LBL_BACK: "Back",

    // user sign up, forgot password, change password
    LBL_NEWREG_TITLE: "Employee Self Registration",
    LGN_LBL_NEWREG: "User Sign Up",
    LGN_LBL_FPASSWRD: "Forgot Password",
    LGN_LBL_CHNGPSWRD: "Change Password",
    LBL_EMPID_MAND: "Please enter Employee ID",
    LBL_INVALID_EMPID: "Invalid Employee ID",

    applicationID: windowObj.APPLICATION_ID,
    iframeURL: windowObj.COMMON_USER_SIGNUP_WEB,
    iframeURLOpen: "",
    isOpenRegistrationPopup: false,
    employeeNameChngPswrd: "",
    isOpenForgetPswrdPopup: false,

    responseIsSuccess: false,
    responseMessage: "",
    loginEmpID: "",
    loginEmpIDErr: false,
    loginEmpIDHelperTxt: "",
    loginEmpName: "",
    loginEmpPassword: "",
    loginEmpPasswordErr: false,
    isAuthenticated: false,
    userAuthenticationDetails: null,
    isShowPassword: false,
    isDisabledForgotPassword: false,
    isDisabledChangePassword: false,

    // Success popup
    isSuccessPopupOpen: false,
    successPopupHeading: "Success",
    successPopupMessage: "",
    successPopupOkBtnTxt: "Ok",

    // Error popup
    isErrorPopupOpen: false,
    errorPopupHeading: "Error",
    errorPopupMessage: "",
    errorPopupOkBtnTxt: "Ok",

    // Warning popup
    isWarningPopupOpen: false,
    warningPopupHeading: "Warning",
    warningPopupMessage: "",
    warningPopupOkBtnTxt: "OK",

    // Info Popup
    isInfoPopupOpen: false,
    infoPopupHeading: "Information",
    infoPopupMessage: "",
    infoPopupOkBtnTxt: "OK",

    // Confirmation popup
    isConfirmationPopupOpen: false,
    confirmationPopupHeading: "Confirmation",
    confirmationPopupMessage: "",
    confirmationPopupYesBtnTxt: "Yes",
    confirmationPopupNoBtnTxt: "No",
    confirmationOpenedFrom: ""
};

export function OTPreAuthLoginReducer(state = initialState, action: any) {
    switch (action.type) {
        case OTPREAUTH_LOGIN_SETSTATE:
            return { ...state, [action.payload.key]: action.payload.value };
        case OTPREAUTH_LOGIN_GETSCREENTEXT:
            return {
                ...state,
                responseIsSuccess: action.payload.isSuccess,
                responseMessage: action.payload.message,
                LBL_LOGIN_HEADER: action.payload.screenTexts.LBL_LOGIN_HEADER,
                LBL_EMP_ID: action.payload.screenTexts.LBL_EMP_ID,
                LBL_LOGIN: action.payload.screenTexts.LBL_LOGIN,
                LBL_ENTER_EMPID: action.payload.screenTexts.LBL_ENTER_EMPID,
                LBL_ENTER_PASSWORD: action.payload.screenTexts.LBL_ENTER_PASSWORD,
                LBL_NAME: action.payload.screenTexts.LBL_NAME,
                LBL_PASSWORD: action.payload.screenTexts.LBL_PASSWORD,
                LBL_CONTINUE: action.payload.screenTexts.LBL_CONTINUE,
                LBL_LOGIN_BTN: action.payload.screenTexts.LBL_LOGIN_BTN,
                LBL_BACK: action.payload.screenTexts.LBL_BACK,
                LBL_NEWREG_TITLE: action.payload.screenTexts.LBL_NEWREG_TITLE,
                LGN_LBL_NEWREG: action.payload.screenTexts.LGN_LBL_NEWREG,
                LGN_LBL_FPASSWRD: action.payload.screenTexts.LGN_LBL_FPASSWRD,
                LGN_LBL_CHNGPSWRD: action.payload.screenTexts.LGN_LBL_CHNGPSWRD,
                LBL_EMPID_MAND: action.payload.screenTexts.LBL_EMPID_MAND,
                LBL_INVALID_EMPID: action.payload.screenTexts.LBL_INVALID_EMPID,
            }
        case OTPREAUTH_LOGIN_USERDETAILS:
            return {
                ...state,
                responseIsSuccess: action.payload.isSuccess,
                responseMessage: action.payload.message,
                isAuthenticated: action.payload.isSuccess,
                isDisabledForgotPassword: !action.payload.isSuccess,
                isDisabledChangePassword: !action.payload.isSuccess,
                userAuthenticationDetails: action.payload,
                loginEmpName: action.payload.userName,
                loginEmpPassword: action.payload.isPasswordRequired ? "" : "********",
                loginEmpPasswordErr: false,
            }
        case OTPREAUTH_LOGIN_AUTHENTICATION:
        case OTPREAUTH_LOGIN_FORGETPASSWORD:
            return {
                ...state,
                responseIsSuccess: action.payload.isSuccess,
                responseMessage: action.payload.message,
            }
        case OTPREAUTH_LOGIN_GETEMPNAMENEMAIL:
            return {
                ...state,
                responseIsSuccess: action.payload.isSuccess,
                responseMessage: action.payload.message,
                employeeNameChngPswrd: action.payload.isSuccess ? action.payload.name : "",
            }
        case OTPREAUTH_LOGIN_PAGERESET:
            return { ...initialState }
        default:
            return state;
    }
}